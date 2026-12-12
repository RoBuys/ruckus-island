import * as THREE from 'three';
import { planksTexture, stripesTexture } from '../engine/assets';
import type { SceneRuntime } from '../engine/runtime';
import type { Vec3 } from '../engine/types';

/** Objects the Pirate Kit doesn't have, built from simple shapes. */

function shadowed<T extends THREE.Object3D>(o: T): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) c.castShadow = c.receiveShadow = true;
  });
  return o;
}

/** A small white goat. The head is named 'head' so scenes can animate it. */
export function makeGoat(): THREE.Group {
  const goat = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5a4a3c, roughness: 0.8 });
  const horn = new THREE.MeshStandardMaterial({ color: 0x9a8a72, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 6, 12), fur);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.55;
  goat.add(body);
  for (const [x, z] of [[-0.25, -0.12], [-0.25, 0.12], [0.25, -0.12], [0.25, 0.12]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 8), fur);
    leg.position.set(x, 0.21, z);
    goat.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 8), dark);
    hoof.position.set(x, 0.03, z);
    goat.add(hoof);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 6), fur);
  tail.position.set(-0.5, 0.7, 0);
  tail.rotation.z = 0.9;
  goat.add(tail);

  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0.45, 0.8, 0);
  goat.add(head);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.18), fur);
  skull.position.x = 0.08;
  skull.rotation.z = -0.5;
  head.add(skull);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), fur);
  snout.position.set(0.2, -0.08, 0);
  head.add(snout);
  for (const z of [-0.06, 0.06]) {
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 6), horn);
    h.position.set(-0.02, 0.15, z);
    h.rotation.z = 0.6;
    head.add(h);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.06), fur);
    ear.position.set(-0.02, 0.04, z * 2.6);
    ear.rotation.x = z > 0 ? 0.5 : -0.5;
    head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshStandardMaterial({ color: 0x1a120a }));
    eye.position.set(0.12, 0.03, z * 1.5);
    head.add(eye);
  }
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), fur);
  beard.position.set(0.22, -0.2, 0);
  beard.rotation.z = Math.PI;
  head.add(beard);
  const brochure = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.09), new THREE.MeshStandardMaterial({ color: 0x3a8fd0 }));
  brochure.name = 'brochure';
  brochure.position.set(0.3, -0.12, 0.04);
  brochure.rotation.y = 0.4;
  head.add(brochure);
  return shadowed(goat);
}

/** Nods the goat's head as it chews. */
export function animateGoat(goat: THREE.Object3D, t: number) {
  const head = goat.getObjectByName('head');
  if (head) head.rotation.z = Math.sin(t * 5) * 0.08 - 0.05;
}

/** A striped beach parasol. */
export function makeParasol(rt: SceneRuntime, at: Vec3): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...at);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), rt.mat(0xe8e0d0, { metalness: 0.3 }));
  pole.position.y = 1.3;
  g.add(pole);
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 0.55, 16, 1, true),
    new THREE.MeshStandardMaterial({ map: stripesTexture('#2a8ad0', '#f6f0e0', 16), side: THREE.DoubleSide, roughness: 0.8 }),
  );
  canopy.position.y = 2.55;
  canopy.rotation.z = 0.12; // the dent from the cannonball
  g.add(canopy);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), rt.mat(0xd4af37, { metalness: 0.8, roughness: 0.3 }));
  knob.position.y = 2.85;
  g.add(knob);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.1, 16), rt.mat(0x444444));
  base.position.y = 0.05;
  g.add(base);
  return shadowed(g);
}

/** A wooden chair; 'legLoose' is the one Barnaby pulls off. */
export function makeChair(rt: SceneRuntime, broken: boolean): THREE.Group {
  const g = new THREE.Group();
  const wood = rt.mat(0x8a5a30);
  const dark = rt.mat(0x6a4220);
  if (broken) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), wood);
    seat.position.set(0, 0.06, 0);
    seat.rotation.z = 0.15;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.44), wood);
    back.position.set(-0.32, 0.08, 0.1);
    back.rotation.z = Math.PI / 2.4;
    g.add(back);
    for (const [x, z, r] of [[0.3, 0.3, 1.2], [-0.1, -0.35, 1.5], [0.4, -0.2, 0.3]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), dark);
      leg.position.set(x, 0.03, z);
      leg.rotation.set(Math.PI / 2, 0, r);
      g.add(leg);
    }
    return shadowed(g);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), wood);
  seat.position.y = 0.48;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.44), wood);
  back.position.set(-0.21, 0.78, 0);
  g.add(back);
  for (const [x, z] of [[-0.2, -0.19], [-0.2, 0.19], [0.2, -0.19], [0.2, 0.19]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05), dark);
    leg.position.set(x, 0.23, z);
    if (x > 0 && z > 0) {
      leg.name = 'legLoose';
      leg.rotation.x = 0.12;
    }
    g.add(leg);
  }
  return shadowed(g);
}

/** A simple wooden table. */
export function makeTable(rt: SceneRuntime, at: Vec3, size: [number, number] = [1.4, 0.9]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...at);
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], 0.08, size[1]),
    new THREE.MeshStandardMaterial({ map: planksTexture('#7a4a26', [1, 1], 8), roughness: 0.8 }),
  );
  top.position.y = 0.78;
  g.add(top);
  for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), rt.mat(0x4a2a14));
    leg.position.set((x * (size[0] - 0.2)) / 2, 0.38, (z * (size[1] - 0.2)) / 2);
    g.add(leg);
  }
  rt.add(g);
  return shadowed(g);
}

/** A street lamp with a warm flickering light. */
export function lampPost(rt: SceneRuntime, at: Vec3, height = 3) {
  const g = new THREE.Group();
  g.position.set(...at);
  const iron = rt.mat(0x1e1a18, { metalness: 0.6, roughness: 0.5 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, height, 8), iron);
  post.position.y = height / 2;
  g.add(post);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.35, 6), new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffa040, emissiveIntensity: 2.5 }));
  cage.position.y = height + 0.15;
  g.add(cage);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 6), iron);
  cap.position.y = height + 0.42;
  g.add(cap);
  rt.add(shadowed(g));
  cage.castShadow = false;
  rt.pointLight(0xffb060, 6, 9, [at[0], at[1] + height + 0.1, at[2]], { flicker: true, glow: 1.2 });
}

/** A hanging oil lantern for interiors. */
export function lantern(rt: SceneRuntime, at: Vec3, intensity = 5, shadow = false) {
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.1, 0.28, 6),
    new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xff9a30, emissiveIntensity: 3 }),
  );
  glass.position.set(...at);
  rt.add(glass);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.5, 4), rt.mat(0x222222));
  chain.position.set(at[0], at[1] + 0.9, at[2]);
  rt.add(chain);
  rt.pointLight(0xffa850, intensity, 8, [at[0], at[1] - 0.05, at[2]], { flicker: true, shadow, glow: 0.9 });
}
