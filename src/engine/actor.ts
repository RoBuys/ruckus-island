import * as THREE from 'three';
import { clips, instance } from './assets';
import { angleTo } from './geometry';
import type { CharacterSpec, Point } from './types';

const WALK_SPEED = 1.7; // metres per second

/** Top of the skull for each model, as a fraction of its height, and how far forward it is (m). */
/** Top of each model's head, as a fraction of its height; how far forward it is; and how much it slopes. */
const HEAD_TOP: Record<string, [number, number, number?]> = {
  Characters_Captain_Barbarossa: [0.89, 0],
  Characters_Anne: [0.99, 0],
  Characters_Henry: [0.98, 0],
  Characters_Mako: [0.95, 0],
  // The shark costume's head rises towards the snout: the hat sits on the slope
  Characters_Sharky: [0.935, 0.12, -0.45],
};
const TURN_SPEED = 10; // radians per second

/** An animated 3D character: walks, turns, plays gestures. */
export class Actor {
  readonly root = new THREE.Group();
  readonly height: number;
  private mixer: THREE.AnimationMixer;
  private actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private target: Point | null = null;
  private onArrive: (() => void) | null = null;
  private heading = 0;
  private wantedHeading = 0;
  private gesturing = false;
  private frozen = false;

  constructor(
    readonly id: string,
    spec: CharacterSpec,
  ) {
    this.height = spec.height;
    const model = instance(spec.model);
    const box = new THREE.Box3().setFromObject(model);
    const scale = spec.height / Math.max(0.01, box.max.y - box.min.y);
    model.scale.multiplyScalar(scale);
    model.position.y -= box.min.y * scale;
    // The kit's characters come armed (and one with a parrot): hide that unless asked for
    model.traverse((c) => {
      if ((c.name.startsWith('Weapon_') || c.name === 'Ernest') && !spec.keep?.includes(c.name)) c.visible = false;
    });
    if (spec.girth) {
      model.scale.x *= spec.girth;
      model.scale.z *= spec.girth;
    }
    if (spec.tint !== undefined) {
      const tint = new THREE.Color(spec.tint);
      model.traverse((c) => {
        const mesh = c as THREE.Mesh;
        if (mesh.isMesh) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.color.multiply(tint);
          mesh.material = mat;
        }
      });
    }
    this.root.add(model);
    this.root.userData.actor = this;
    if (spec.wear) this.dress(model, spec);

    this.mixer = new THREE.AnimationMixer(model);
    for (const clip of clips(spec.model)) this.actions.set(clip.name, this.mixer.clipAction(clip));
    this.mixer.addEventListener('finished', () => {
      if (this.gesturing) {
        this.gesturing = false;
        this.play(this.target ? 'Walk' : 'Idle');
      }
    });
    this.play('Idle', 0);
  }

  /** Puts the spec's headwear on the head bone, so it follows the head as it moves. */
  private dress(model: THREE.Object3D, spec: CharacterSpec) {
    const head = model.getObjectByName('Head');
    if (!head) return;
    const [top, front, slope = 0] = HEAD_TOP[spec.model] ?? [0.96, 0];
    const item = spec.wear!();
    const k = spec.height / 1.8;
    item.scale.multiplyScalar(k);
    item.position.set(0, top * spec.height, front * k);
    item.rotation.x = slope;
    this.root.add(item);
    this.root.updateMatrixWorld(true);
    head.attach(item);
    item.traverse((o) => {
      o.castShadow = true;
    });
  }

  get position(): Point {
    return { x: this.root.position.x, z: this.root.position.z };
  }

  get moving(): boolean {
    return this.target !== null;
  }

  setPosition(p: Point) {
    this.root.position.set(p.x, 0, p.z);
    this.target = null;
  }

  /** Turns instantly (snap) or smoothly towards an angle, in radians (0 = facing the camera's +z). */
  setHeading(angle: number, snap = false) {
    this.wantedHeading = angle;
    if (snap) {
      this.heading = angle;
      this.root.rotation.y = angle;
    }
  }

  getHeading(): number {
    return this.wantedHeading;
  }

  faceTowards(p: Point, snap = false) {
    this.setHeading(angleTo(this.position, p), snap);
  }

  play(name: string, fade = 0.25) {
    const next = this.actions.get(name);
    if (!next || next === this.current) return;
    next.reset();
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
    next.enabled = true;
    next.timeScale = name === 'Walk' ? 1.15 : 1;
    if (this.current && fade > 0) next.crossFadeFrom(this.current, fade, false);
    next.play();
    this.current = next;
  }

  /** Plays an animation once, then goes back to idle. */
  gesture(name: string): Promise<void> {
    const action = this.actions.get(name);
    if (!action || this.frozen) return Promise.resolve();
    return new Promise((resolve) => {
      action.reset();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.timeScale = 1;
      if (this.current) action.crossFadeFrom(this.current, 0.2, false);
      action.play();
      this.current = action;
      this.gesturing = true;
      const done = () => {
        this.mixer.removeEventListener('finished', done);
        resolve();
      };
      this.mixer.addEventListener('finished', done);
    });
  }

  /** Undoes pose(): the character stands up and idles again. */
  release() {
    if (!this.frozen) return;
    this.frozen = false;
    this.mixer.stopAllAction();
    this.current = null;
    this.play('Idle', 0);
  }

  /** Freezes the character in one frame of an animation (sitting, statues...). */
  pose(name: string, time: number) {
    const action = this.actions.get(name);
    if (!action) return;
    this.mixer.stopAllAction();
    action.reset();
    action.play();
    action.paused = true;
    action.time = time;
    this.mixer.update(0);
    this.current = action;
    this.frozen = true;
  }

  moveTo(p: Point): Promise<void> {
    this.onArrive?.();
    const d = Math.hypot(p.x - this.root.position.x, p.z - this.root.position.z);
    if (d < 0.05) {
      this.target = null;
      this.onArrive = null;
      return Promise.resolve();
    }
    this.target = p;
    if (!this.gesturing) this.play('Walk');
    return new Promise((resolve) => (this.onArrive = resolve));
  }

  stop() {
    this.target = null;
    const cb = this.onArrive;
    this.onArrive = null;
    if (!this.gesturing && !this.frozen) this.play('Idle');
    cb?.();
  }

  /** World position just above the head, for speech text. */
  headPosition(out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(this.root.position.x, this.root.position.y + this.height + 0.25, this.root.position.z);
  }

  update(dt: number) {
    if (this.target) {
      const dx = this.target.x - this.root.position.x;
      const dz = this.target.z - this.root.position.z;
      const dist = Math.hypot(dx, dz);
      const step = WALK_SPEED * dt;
      this.wantedHeading = Math.atan2(dx, dz);
      if (dist <= step) {
        this.root.position.x = this.target.x;
        this.root.position.z = this.target.z;
        this.stop();
      } else {
        this.root.position.x += (dx / dist) * step;
        this.root.position.z += (dz / dist) * step;
      }
    }
    // Smooth turning along the shortest way round
    let diff = this.wantedHeading - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const turn = Math.sign(diff) * Math.min(Math.abs(diff), TURN_SPEED * dt);
    this.heading += turn;
    this.root.rotation.y = this.heading;
    if (!this.frozen) this.mixer.update(dt);
  }
}
