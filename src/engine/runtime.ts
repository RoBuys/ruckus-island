import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Actor } from './actor';
import { glowTexture, instance, signTexture } from './assets';
import type { CharacterSpec, Hotspot, Point, Scene, Vec3 } from './types';

const HIDDEN = new THREE.MeshBasicMaterial({ visible: false });
let glow: THREE.Texture | null = null;

/** One scene's 3D set, built from its definition: objects, lights, actors and click areas. */
export class SceneRuntime {
  readonly three = new THREE.Scene();
  readonly tags = new Map<string, THREE.Object3D>();
  readonly actors = new Map<string, Actor>();
  readonly proxies: THREE.Mesh[] = [];
  exposure = 1;
  /** Glow around bright things: strength and the brightness it starts at. */
  bloom = { strength: 0.35, threshold: 0.88 };
  /** Colour grade: contrast curve, saturation, vignette and a colour tint. */
  grade = { contrast: 0.12, saturation: 1.12, vignette: 0.32, tint: [1.04, 1.0, 0.95] as [number, number, number] };
  private updaters: ((dt: number, time: number) => void)[] = [];

  constructor(
    readonly def: Scene,
    private renderer: THREE.WebGLRenderer,
  ) {}

  // ───────── Registry ─────────

  tag<T extends THREE.Object3D>(id: string, obj: T): T {
    this.tags.set(id, obj);
    return obj;
  }

  get(id: string): THREE.Object3D | undefined {
    return this.tags.get(id);
  }

  add<T extends THREE.Object3D>(obj: T): T {
    this.three.add(obj);
    return obj;
  }

  onUpdate(fn: (dt: number, time: number) => void) {
    this.updaters.push(fn);
  }

  update(dt: number, time: number) {
    for (const a of this.actors.values()) a.update(dt);
    for (const fn of this.updaters) fn(dt, time);
  }

  // ───────── Building blocks ─────────

  model(name: string, at: Vec3, opts: { rotY?: number; scale?: number; tag?: string } = {}): THREE.Object3D {
    const obj = instance(name);
    obj.position.set(...at);
    obj.rotation.y = opts.rotY ?? 0;
    if (opts.scale) obj.scale.multiplyScalar(opts.scale);
    if (opts.tag) this.tag(opts.tag, obj);
    return this.add(obj);
  }

  actor(id: string, spec: CharacterSpec, at: Point, faceTo?: Point): Actor {
    const a = new Actor(id, spec);
    a.setPosition(at);
    if (faceTo) a.faceTowards(faceTo, true);
    this.actors.set(id, a);
    this.tag(id, a.root);
    this.add(a.root);
    return a;
  }

  mat(color: number | string, opts: THREE.MeshStandardMaterialParameters = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });
  }

  box(size: Vec3, at: Vec3, material: THREE.Material, opts: { rotY?: number; tag?: string; parent?: THREE.Object3D } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...at);
    mesh.rotation.y = opts.rotY ?? 0;
    mesh.castShadow = mesh.receiveShadow = true;
    if (opts.tag) this.tag(opts.tag, mesh);
    (opts.parent ?? this.three).add(mesh);
    return mesh;
  }

  cylinder(rTop: number, rBottom: number, h: number, at: Vec3, material: THREE.Material, opts: { segments?: number; parent?: THREE.Object3D } = {}) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, opts.segments ?? 20), material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    (opts.parent ?? this.three).add(mesh);
    return mesh;
  }

  /** A painted sign, `width` metres wide, facing +z unless rotated. */
  sign(lines: string[], width: number, at: Vec3, opts: { rotY?: number; bg?: string; fg?: string; border?: string } = {}) {
    const { texture, aspect } = signTexture(lines, opts);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / aspect),
      new THREE.MeshStandardMaterial({ map: texture, transparent: !opts.bg, roughness: 0.9 }),
    );
    mesh.position.set(...at);
    mesh.rotation.y = opts.rotY ?? 0;
    mesh.castShadow = !!opts.bg;
    return this.add(mesh);
  }

  pointLight(color: number, intensity: number, distance: number, at: Vec3, opts: { flicker?: boolean; shadow?: boolean; glow?: number } = {}) {
    const light = new THREE.PointLight(color, intensity, distance, 1.6);
    light.position.set(...at);
    if (opts.shadow) {
      light.castShadow = true;
      light.shadow.mapSize.set(1024, 1024);
      light.shadow.bias = -0.002;
    }
    this.add(light);
    if (opts.glow) {
      glow ??= glowTexture();
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glow, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      );
      sprite.scale.setScalar(opts.glow);
      sprite.position.set(...at);
      this.add(sprite);
    }
    if (opts.flicker) {
      const seed = Math.random() * 100;
      this.onUpdate((_, t) => {
        light.intensity = intensity * (0.85 + 0.1 * Math.sin(t * 9 + seed) + 0.06 * Math.sin(t * 23 + seed * 2));
      });
    }
    return light;
  }

  /** Rising sparks or floating dust. */
  particles(at: Vec3, opts: { count: number; spread: Vec3; color: number; size: number; rise: number; life: number; additive?: boolean }) {
    glow ??= glowTexture();
    const positions = new Float32Array(opts.count * 3);
    const ages = new Float32Array(opts.count);
    const reset = (i: number, age: number) => {
      positions[i * 3] = at[0] + (Math.random() - 0.5) * opts.spread[0];
      positions[i * 3 + 1] = at[1] + Math.random() * opts.spread[1];
      positions[i * 3 + 2] = at[2] + (Math.random() - 0.5) * opts.spread[2];
      ages[i] = age;
    };
    for (let i = 0; i < opts.count; i++) reset(i, Math.random() * opts.life);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        map: glow,
        color: opts.color,
        size: opts.size,
        transparent: true,
        depthWrite: false,
        blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
        opacity: 0.8,
      }),
    );
    this.add(points);
    this.onUpdate((dt, t) => {
      for (let i = 0; i < opts.count; i++) {
        ages[i] += dt;
        if (ages[i] > opts.life) reset(i, 0);
        positions[i * 3 + 1] += opts.rise * dt;
        positions[i * 3] += Math.sin(t * 1.3 + i) * 0.05 * dt;
      }
      geometry.attributes.position.needsUpdate = true;
    });
    return points;
  }

  // ───────── Lighting presets ─────────

  /** Open air: physical sky with clouds, sun with soft shadows, matching fog and reflections. */
  outdoor(opts: {
    sunElevation: number;
    sunAzimuth: number;
    sunColor: number;
    sunIntensity: number;
    hemiSky: number;
    hemiGround: number;
    /** Fill light from sky and ground (default 0.6). */
    hemiIntensity?: number;
    fog: number;
    fogDensity: number;
    exposure: number;
    turbidity?: number;
    rayleigh?: number;
    clouds?: number;
    /** Haze glowing around the sun (default 0.006). */
    mie?: number;
    shadowBox: [number, number, number, number];
  }): THREE.Vector3 {
    const sunDir = new THREE.Vector3().setFromSphericalCoords(
      1,
      THREE.MathUtils.degToRad(90 - opts.sunElevation),
      THREE.MathUtils.degToRad(opts.sunAzimuth),
    );
    const makeSky = () => {
      const sky = new Sky();
      sky.scale.setScalar(4000);
      const u = sky.material.uniforms;
      u.turbidity.value = opts.turbidity ?? 6;
      u.rayleigh.value = opts.rayleigh ?? 2.5;
      u.mieCoefficient.value = opts.mie ?? 0.006;
      u.mieDirectionalG.value = 0.85;
      u.sunPosition.value.copy(sunDir);
      u.cloudCoverage.value = opts.clouds ?? 0.45;
      u.cloudDensity.value = 0.5;
      // Soft-clip the sky's HDR output so the low sun glows instead of flooding the bloom pass.
      sky.material.fragmentShader = sky.material.fragmentShader.replace(
        'gl_FragColor = vec4( texColor, 1.0 );',
        'gl_FragColor = vec4( texColor / ( 1.0 + max( max( texColor.r, texColor.g ), texColor.b ) / 2.5 ), 1.0 );',
      );
      return sky;
    };
    const sky = this.add(makeSky());
    this.onUpdate((_, t) => (sky.material.uniforms.time.value = t));

    // Image-based lighting from the same sky, so models pick up its colours
    const envScene = new THREE.Scene();
    envScene.add(makeSky());
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.three.environment = pmrem.fromScene(envScene, 0.02).texture;
    this.three.environmentIntensity = 0.55;
    pmrem.dispose();

    this.three.fog = new THREE.FogExp2(opts.fog, opts.fogDensity);
    this.exposure = opts.exposure;

    const sun = new THREE.DirectionalLight(opts.sunColor, opts.sunIntensity);
    const [minX, maxX, minZ, maxZ] = opts.shadowBox;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    sun.position.set(cx + sunDir.x * 40, Math.max(6, sunDir.y * 40), cz + sunDir.z * 40);
    sun.target.position.set(cx, 0, cz);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    const half = Math.max(maxX - minX, maxZ - minZ) * 0.75;
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 120 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    this.add(sun);
    this.add(sun.target);
    this.add(new THREE.HemisphereLight(opts.hemiSky, opts.hemiGround, opts.hemiIntensity ?? 0.6));
    return sunDir;
  }

  /** Indoors: dim room reflections, a dark background and soft fog; add point lights yourself. */
  interior(opts: { background: number; ambient: number; ambientIntensity: number; exposure: number }) {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.three.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.three.environmentIntensity = 0.25;
    pmrem.dispose();
    this.three.background = new THREE.Color(opts.background);
    this.three.fog = new THREE.Fog(opts.background, 14, 30);
    this.add(new THREE.AmbientLight(opts.ambient, opts.ambientIntensity));
    this.exposure = opts.exposure;
  }

  // ───────── Click areas ─────────

  /** Creates the invisible boxes the mouse is tested against. Called by the engine after build(). */
  buildProxies(hotspots: Hotspot[]) {
    for (const h of hotspots) {
      let proxy: THREE.Mesh | null = null;
      if (h.box) {
        proxy = new THREE.Mesh(new THREE.BoxGeometry(...h.box.size), HIDDEN);
        proxy.position.set(...h.box.center);
        this.three.add(proxy);
      } else {
        const obj = this.tags.get(h.id);
        if (!obj) {
          console.warn(`Hotspot ${h.id} has neither a box nor a tagged object`);
          continue;
        }
        const actor = this.actors.get(h.id);
        if (actor) {
          proxy = new THREE.Mesh(new THREE.BoxGeometry(0.9, actor.height, 0.9), HIDDEN);
          proxy.position.y = actor.height / 2;
          actor.root.add(proxy);
        } else {
          obj.updateWorldMatrix(true, true);
          const box = new THREE.Box3().setFromObject(obj);
          const size = box.getSize(new THREE.Vector3());
          proxy = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), HIDDEN);
          box.getCenter(proxy.position);
          this.three.add(proxy);
        }
      }
      proxy.userData.hotspot = h.id;
      this.proxies.push(proxy);
    }
  }

  /** World-space centre of a hotspot, for turning towards it. */
  hotspotCenter(id: string): THREE.Vector3 | null {
    const proxy = this.proxies.find((p) => p.userData.hotspot === id);
    return proxy ? proxy.getWorldPosition(new THREE.Vector3()) : null;
  }
}
