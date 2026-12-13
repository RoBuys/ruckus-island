import * as THREE from 'three';
import type { Actor } from '../engine/actor';
import { planksTexture } from '../engine/assets';
import type { Game } from '../engine/game';
import type { SceneRuntime } from '../engine/runtime';
import type { Hotspot, Point, Vec3 } from '../engine/types';
import { distantIslands, sandTexture, scatterBeach, surf } from './dressing';
import { createWater } from '../engine/water';

/** Reusable pieces for building places quickly. */

export interface SkyMood {
  sunElevation: number;
  sunAzimuth: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity?: number;
  fog: number;
  fogDensity: number;
  exposure: number;
  clouds?: number;
  turbidity?: number;
  rayleigh?: number;
}

export const DAY: SkyMood = {
  sunElevation: 38,
  sunAzimuth: 120,
  sunColor: 0xfff0d8,
  sunIntensity: 2.6,
  hemiSky: 0xa8c8ff,
  hemiGround: 0x8a7050,
  hemiIntensity: 0.9,
  fog: 0xa8c8e8,
  fogDensity: 0.0012,
  exposure: 0.5,
  clouds: 0.25,
  turbidity: 3,
  rayleigh: 1.6,
};

export const NOON: SkyMood = { ...DAY, sunElevation: 70, sunIntensity: 3, exposure: 0.46, clouds: 0.15, fogDensity: 0.001 };

export const DUSK: SkyMood = {
  sunElevation: 9,
  sunAzimuth: 128,
  sunColor: 0xffb880,
  sunIntensity: 2.3,
  hemiSky: 0xa8bcff,
  hemiGround: 0x7a5030,
  hemiIntensity: 0.9,
  fog: 0xc89a80,
  fogDensity: 0.0035,
  exposure: 0.55,
  clouds: 0.4,
};

export const NIGHT: SkyMood = {
  sunElevation: -4,
  sunAzimuth: 128,
  sunColor: 0x8090ff,
  sunIntensity: 0.6,
  hemiSky: 0x3a4a8a,
  hemiGround: 0x1a1420,
  hemiIntensity: 0.7,
  fog: 0x1a2038,
  fogDensity: 0.006,
  exposure: 0.9,
  clouds: 0.3,
};

/** Sky, light and sea. Returns the sun direction. */
export function seaAndSky(rt: SceneRuntime, mood: SkyMood, shadowBox: [number, number, number, number] = [-14, 14, -10, 8], seaLevel = -0.6) {
  const sun = rt.outdoor({ ...mood, shadowBox });
  // Sunlit sand is bright: only let the really bright things glow
  if (mood.sunElevation > 20) rt.bloom = { strength: 0.18, threshold: 1.8 };
  const water = createWater({
    size: 900,
    deep: 0x0e3a5c,
    shallow: 0x2f8aa0,
    sky: mood.sunElevation > 20 ? 0x9ac8f0 : mood.sunElevation > 0 ? 0xf0a070 : 0x203050,
    sunColor: mood.sunColor,
    sunDirection: sun,
  });
  water.mesh.position.set(0, seaLevel, -200);
  rt.add(water.mesh);
  rt.onUpdate((_, t) => water.update(t));
  return sun;
}

/** A sandy island: a beach with wet edges and surf, shells, grass and driftwood, palms and rocks. */
export function beach(
  rt: SceneRuntime,
  opts: { width: number; depth: number; z?: number; color?: number; palms?: Vec3[]; rocks?: Vec3[]; seed?: number; avoid?: [number, number, number][]; grass?: number; grassColor?: number },
) {
  const color = opts.color ?? 0xe2c890;
  const z = opts.z ?? -2;
  const top = new THREE.MeshStandardMaterial({ map: sandTexture(color, opts.seed ?? 1), roughness: 1 });
  const side = rt.mat(new THREE.Color(color).offsetHSL(0.01, -0.08, -0.1).getHex(), { roughness: 0.9 });
  const g = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.15, 1, 96), [side, top, side]);
  g.scale.set(opts.width / 2, 0.6, opts.depth / 2);
  g.position.set(0, -0.3, z);
  g.receiveShadow = true;
  rt.add(g);
  surf(rt, { width: opts.width, depth: opts.depth, z, y: -0.6 });
  scatterBeach(rt, { width: opts.width, depth: opts.depth, z, seed: opts.seed, avoid: opts.avoid, grass: opts.grass, grassColor: opts.grassColor });
  distantIslands(rt, opts.seed ?? 1);
  for (const [x, y, z] of opts.palms ?? []) rt.model(x > 0 ? 'Environment_PalmTree_1' : 'Environment_PalmTree_2', [x, y, z], { rotY: x * 1.7, scale: 1.3 });
  for (const [x, y, z] of opts.rocks ?? []) rt.model('Environment_Rock_2', [x, y, z], { rotY: z * 2.1, scale: 1.1 });
}

/** A wooden jetty running out to sea at the front-left, with the Second Wind moored beside it. */
export function jetty(rt: SceneRuntime, at: Vec3 = [-9, 0, 3]) {
  const planks = new THREE.MeshStandardMaterial({ map: planksTexture('#8a5a32', [1, 3]), roughness: 0.85 });
  rt.box([2.2, 0.2, 7], [at[0], at[1] - 0.1, at[2] - 1], planks);
  for (const dz of [-4, -1, 2]) {
    for (const dx of [-1, 1]) rt.cylinder(0.12, 0.14, 1.6, [at[0] + dx, -0.7, at[2] + dz], rt.mat(0x4a2e18), { segments: 8 });
  }
  const ship = rt.model('Ship_Large', [at[0] - 6, -1.1, at[2] - 9], { rotY: Math.PI / 2 + 0.3, scale: 0.75, tag: 'boat' });
  rt.onUpdate((_, t) => {
    ship.rotation.z = Math.sin(t * 0.7) * 0.025;
    ship.position.y = -1.1 + Math.sin(t * 0.9) * 0.06;
  });
}

/** The hotspot that takes you back aboard the Second Wind. */
export function boatHotspot(at: Point = { x: -8.6, z: 1.5 }): Hotspot {
  return {
    id: 'boat',
    name: 'the Second Wind',
    walkTo: at,
    verbs: {
      look: (g) => g.say('The Second Wind, waiting for me. Rented by the half hour. From myself. Long story.'),
      walk: (g) => g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 }),
      open: (g) => g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 }),
      use: (g) => g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 }),
    },
  };
}

/** A small hut: plaster walls, a pyramid roof and a door. */
export function hut(rt: SceneRuntime, at: Vec3, opts: { w?: number; d?: number; h?: number; wall?: number; roof?: number; rotY?: number; tag?: string } = {}) {
  const { w = 4, d = 3.5, h = 2.8 } = opts;
  const g = new THREE.Group();
  rt.box([w, h, d], [0, h / 2, 0], rt.mat(opts.wall ?? 0xe8dcc0, { roughness: 0.95 }), { parent: g });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.6, 4), rt.mat(opts.roof ?? 0xa85a3a, { roughness: 0.8, flatShading: true }));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.position.y = h + h * 0.3;
  roof.castShadow = true;
  g.add(roof);
  rt.box([0.9, 1.9, 0.08], [0, 0.95, d / 2 + 0.04], rt.mat(0x5a3a22), { parent: g });
  for (const x of [-w / 3, w / 3]) rt.box([0.6, 0.6, 0.06], [x, h * 0.6, d / 2 + 0.03], rt.mat(0x2a3a5a, { emissive: 0x101820 }), { parent: g });
  g.position.set(...at);
  g.rotation.y = opts.rotY ?? 0;
  rt.add(g);
  if (opts.tag) rt.tag(opts.tag, g);
  return g;
}

/** Turns an actor into a pale, glowing, see-through ghost. */
export function ghostify(actor: Actor, color = 0x9ad8ff) {
  actor.root.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.hotspot) {
      mesh.material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      mesh.castShadow = false;
    }
  });
}

/** Gives an actor a single colour (robes, uniforms...). */
export function recolor(actor: Actor, color: number) {
  actor.root.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.hotspot) mesh.material = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  });
}

// ───────────────────────── Creatures built from shapes ─────────────────────────

/** Gustave, the sworn crab notary. */
export function makeCrab(): THREE.Group {
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0xd8442a, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), shell);
  body.scale.set(1.3, 0.55, 1);
  body.position.y = 0.16;
  g.add(body);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.22, 6), shell);
      leg.position.set((i - 1) * 0.12, 0.08, s * 0.2);
      leg.rotation.x = s * 0.9;
      g.add(leg);
    }
    const claw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), shell);
    claw.scale.set(1.4, 0.8, 0.8);
    claw.position.set(0.32, 0.2, s * 0.16);
    claw.name = s > 0 ? 'clawL' : 'clawR';
    g.add(claw);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), shell);
    stalk.position.set(0.18, 0.3, s * 0.06);
    g.add(stalk);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    eye.position.set(0.18, 0.37, s * 0.06);
    g.add(eye);
  }
  // A tiny notary's hat
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0x1a1a1a }));
  hat.position.set(0, 0.32, 0);
  g.add(hat);
  g.traverse((c) => ((c as THREE.Mesh).castShadow = true));
  return g;
}

export function animateCrab(crab: THREE.Object3D, t: number) {
  const l = crab.getObjectByName('clawL');
  const r = crab.getObjectByName('clawR');
  if (l) l.rotation.z = Math.sin(t * 3) * 0.3;
  if (r) r.rotation.z = Math.sin(t * 3 + 1) * 0.3;
}

/** A green parrot. */
export function makeParrot(): THREE.Group {
  const g = new THREE.Group();
  const green = new THREE.MeshStandardMaterial({ color: 0x2ec44a, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.16, 4, 10), green);
  body.position.y = 0.2;
  body.rotation.z = 0.3;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe8d030 }));
  head.position.set(0.04, 0.36, 0);
  g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0x333333 }));
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.13, 0.35, 0);
  g.add(beak);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0xd8342a }));
  tail.rotation.z = 2.6;
  tail.position.set(-0.12, 0.06, 0);
  g.add(tail);
  g.name = 'parrot';
  g.traverse((c) => ((c as THREE.Mesh).castShadow = true));
  return g;
}

/** Basil, the giant octopus poet. Tentacles are named 'tentacle' so they can wave. */
export function makeOctopus(): THREE.Group {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x9a4ad0, roughness: 0.45 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 20), skin);
  head.scale.set(1, 1.25, 1);
  head.position.y = 2.2;
  g.add(head);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    eye.position.set(s * 0.45, 2.1, 1.0);
    g.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    pupil.position.set(s * 0.45, 2.08, 1.24);
    pupil.name = 'pupil';
    g.add(pupil);
  }
  // A beret, for the poetry
  const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.18, 24), new THREE.MeshStandardMaterial({ color: 0x1a1a2a }));
  beret.position.set(0.2, 3.65, 0);
  beret.rotation.z = 0.25;
  g.add(beret);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const t = new THREE.Group();
    t.name = 'tentacle';
    t.userData.phase = i * 0.8;
    t.position.set(Math.cos(a) * 0.8, 1.2, Math.sin(a) * 0.8);
    t.rotation.y = -a;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.8, -0.6, 0),
      new THREE.Vector3(1.6, -0.8, 0.3),
      new THREE.Vector3(2.3, -0.5, 0),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.2, 10), skin);
    t.add(tube);
    g.add(t);
  }
  g.traverse((c) => ((c as THREE.Mesh).castShadow = true));
  return g;
}

export function animateOctopus(o: THREE.Object3D, t: number, calm = 1) {
  o.traverse((c) => {
    if (c.name === 'tentacle') c.rotation.z = Math.sin(t * 1.5 * calm + c.userData.phase) * 0.18;
  });
  o.position.y = Math.sin(t * 0.8) * 0.08;
}

// ───────────────────────── Gustave's crumbs (side quest) ─────────────────────────

/** A rare crumb lying somewhere. Flag 'crumb:<id>' once picked up. */
export function crumb(rt: SceneRuntime, id: string, at: Vec3) {
  const m = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.07),
    new THREE.MeshStandardMaterial({ color: 0xe8b860, emissive: 0x6a4a10, roughness: 0.6, flatShading: true }),
  );
  m.position.set(at[0], at[1] + 0.05, at[2]);
  m.castShadow = true;
  rt.add(m);
  rt.tag(id, m);
  rt.onUpdate((_, t) => (m.rotation.y = t));
}

export const CRUMB_TOTAL = 30;

/** The hotspot for a crumb created with crumb(). The click box is larger than the crumb. */
export function crumbSpot(id: string, at: Vec3, label = 'rare crumb'): Hotspot {
  return {
    id,
    name: label,
    box: { center: [at[0], at[1] + 0.15, at[2]], size: [0.5, 0.4, 0.5] },
    walkTo: { x: at[0], z: at[2] + 0.7 },
    visible: (g) => !g.flags[`crumb:${id}`],
    verbs: {
      look: (g) => g.say('A crumb. A rare one, by the look of it. Gustave would want this.'),
      pickup: (g) => takeCrumb(g, id),
    },
  };
}

async function takeCrumb(g: Game, id: string) {
  g.flags[`crumb:${id}`] = true;
  const n = g.count('crumb:');
  if (!g.has('crumbs')) g.addItem('crumbs');
  await g.say(n === CRUMB_TOTAL ? `That's the last one! ${CRUMB_TOTAL} rare crumbs. Gustave will be thrilled.` : `A rare crumb. That makes ${n} of ${CRUMB_TOTAL}.`);
}

/** The usual island layout: sky, sea, a beach, the jetty and the Second Wind on the left. */
export function island(
  rt: SceneRuntime,
  mood: SkyMood,
  opts: { sand?: number; palms?: Vec3[]; rocks?: Vec3[]; seed?: number; avoid?: [number, number, number][]; grass?: number; grassColor?: number } = {},
) {
  seaAndSky(rt, mood);
  // Keep the jetty end and the walk to it clear
  const avoid: [number, number, number][] = [[-9, 2, 2.2], ...(opts.avoid ?? [])];
  beach(rt, { width: 26, depth: 13, z: -2, color: opts.sand, palms: opts.palms, rocks: opts.rocks, seed: opts.seed, avoid, grass: opts.grass, grassColor: opts.grassColor });
  jetty(rt);
}

export const ISLAND_CAMERA = { position: [0, 4.4, 13.5] as Vec3, target: [0, 1.4, -2] as Vec3, fov: 46, follow: 0.3 };
export const ISLAND_WALK: Point[] = [
  { x: -9.4, z: -1.4 },
  { x: 9, z: -1.4 },
  { x: 9, z: 4 },
  { x: -9.4, z: 4 },
];

const PIECES = ['gotInk', 'gotDie', 'gotInstructions', 'gotInkpad', 'gotOath'];

/** Marks one piece of the Great Stamp as found; with all five, it's time to sail home. */
export async function pieceFound(g: Game, flag: string) {
  g.flags[flag] = true;
  const n = PIECES.filter((p) => g.flags[p]).length;
  if (n < PIECES.length) {
    await g.narrate(`Piece ${n} of 5 of the Great Stamp.`);
    return;
  }
  g.flags.allPieces = true;
  await g.narrate('All five pieces of the Great Stamp!\n\nTime to sail home to Port Ruckus.');
}
