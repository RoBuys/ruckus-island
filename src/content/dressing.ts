// Set dressing shared by the scenes: the small things that make a place look lived in.
// Everything is made here in code (no extra downloads), with seeded randomness so a scene
// looks the same on every visit.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneRuntime } from '../engine/runtime';
import type { Vec3 } from '../engine/types';

/** Deterministic random numbers. */
export function rng(seed: number) {
  let s = Math.max(1, Math.floor(seed * 9301 + 49297) % 233280);
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const hex = (c: THREE.Color) => `#${c.getHexString()}`;

// ───────── Beaches ─────────

/**
 * Sand for the top of a round island: ripples and specks, with darker wet sand towards the
 * edge. The cap of a cylinder maps its UVs radially, so the edge of the texture is the shore.
 */
export function sandTexture(color: number, seed = 1) {
  return canvas(1024, 1024, (ctx) => {
    const r = rng(seed);
    const base = new THREE.Color(color);
    ctx.fillStyle = hex(base);
    ctx.fillRect(0, 0, 1024, 1024);
    // Soft patches of lighter and darker sand
    for (let i = 0; i < 70; i++) {
      const c = base.clone().offsetHSL(0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08);
      const x = r() * 1024;
      const y = r() * 1024;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 40 + r() * 140);
      g.addColorStop(0, `${hex(c)}aa`);
      g.addColorStop(1, `${hex(c)}00`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 1024);
    }
    // Wind ripples
    for (let i = 0; i < 180; i++) {
      const y = r() * 1024;
      const x = r() * 1024;
      const len = 60 + r() * 160;
      ctx.strokeStyle = `rgba(90,60,30,${0.05 + r() * 0.07})`;
      ctx.lineWidth = 1 + r() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + len / 3, y - 6, x + (2 * len) / 3, y + 6, x + len, y);
      ctx.stroke();
    }
    // Specks
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = r() > 0.5 ? `rgba(255,250,235,${r() * 0.35})` : `rgba(70,50,30,${r() * 0.25})`;
      ctx.fillRect(r() * 1024, r() * 1024, 1 + r() * 1.5, 1 + r() * 1.5);
    }
    // Wet sand at the edge, and a bright line where the water just left
    const wet = base.clone().offsetHSL(0.01, -0.1, -0.2);
    const g = ctx.createRadialGradient(512, 512, 380, 512, 512, 512);
    g.addColorStop(0, `${hex(wet)}00`);
    g.addColorStop(0.55, `${hex(wet)}00`);
    g.addColorStop(0.8, `${hex(wet)}cc`);
    g.addColorStop(1, `${hex(wet.clone().offsetHSL(0, 0, -0.06))}ff`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(512, 512, 470, 0, Math.PI * 2);
    ctx.stroke();
  });
}

function foamTexture(seed: number) {
  const tex = canvas(512, 512, (ctx) => {
    const r = rng(seed);
    // The ring covers radius 0.8..1 of the texture: draw broken foam there
    for (let i = 0; i < 2600; i++) {
      const a = r() * Math.PI * 2;
      const d = 0.82 + Math.pow(r(), 1.6) * 0.17;
      const x = 256 + Math.cos(a) * d * 256;
      const y = 256 + Math.sin(a) * d * 256;
      ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5 * (1 - (d - 0.82) / 0.18)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 1 + r() * 4, 1 + r() * 2, a, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Surf around an oval island, breathing in and out. */
export function surf(rt: SceneRuntime, opts: { width: number; depth: number; z: number; y: number; radius?: number }) {
  const r0 = opts.radius ?? 1.15;
  for (const [k, phase] of [
    [0, 0],
    [1, Math.PI],
  ]) {
    const mat = new THREE.MeshBasicMaterial({ map: foamTexture(7 + k), transparent: true, depthWrite: false, opacity: 0.8 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(r0 * 0.96, r0 * 1.2, 128, 1), mat);
    // RingGeometry UVs are planar over its outer radius: match the texture's 0.8..1 band
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, opts.y + 0.02 + k * 0.005, opts.z);
    rt.add(ring);
    rt.onUpdate((_, t) => {
      const s = 1 + 0.035 * Math.sin(t * 0.8 + phase);
      ring.scale.set((opts.width / 2) * s, (opts.depth / 2) * s, 1);
      mat.opacity = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.8 + phase + 1.2));
    });
  }
}

type Avoid = [number, number, number][];

/** A random point on an oval island, between two fractions of its radius, clear of the given circles. */
function spot(r: () => number, w: number, d: number, z: number, min: number, max: number, avoid: Avoid, front = true): [number, number] | null {
  for (let tries = 0; tries < 30; tries++) {
    const a = r() * Math.PI * 2;
    const k = min + (max - min) * Math.sqrt(r());
    const x = Math.cos(a) * k * (w / 2);
    const zz = z + Math.sin(a) * k * (d / 2);
    if (!front && zz > z + d * 0.2) continue;
    if (avoid.some(([ax, az, ar]) => (x - ax) ** 2 + (zz - az) ** 2 < ar * ar)) continue;
    return [x, zz];
  }
  return null;
}

function instanced(rt: SceneRuntime, geometry: THREE.BufferGeometry, material: THREE.Material, mats: THREE.Matrix4[], colors?: THREE.Color[]) {
  if (mats.length === 0) return;
  const mesh = new THREE.InstancedMesh(geometry, material, mats.length);
  mats.forEach((m, i) => mesh.setMatrixAt(i, m));
  if (colors) colors.forEach((c, i) => mesh.setColorAt(i, c));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  rt.add(mesh);
}

function grassTuft(height = 0.45) {
  const blades: THREE.BufferGeometry[] = [];
  const r = rng(5);
  for (let i = 0; i < 7; i++) {
    const h = height * (0.6 + r() * 0.6);
    const b = new THREE.ConeGeometry(0.025, h, 3, 1);
    b.translate(0, h / 2, 0);
    b.rotateZ((r() - 0.5) * 0.7);
    b.rotateY(r() * Math.PI * 2);
    b.translate((r() - 0.5) * 0.14, 0, (r() - 0.5) * 0.14);
    blades.push(b);
  }
  return mergeGeometries(blades)!;
}

function starfishGeometry() {
  const s = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const rr = i % 2 ? 0.05 : 0.14;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/**
 * Scatters shells, pebbles, starfish, driftwood and tufts of beach grass over an oval island.
 * `avoid` keeps them clear of the things that matter: [x, z, radius].
 */
export function scatterBeach(
  rt: SceneRuntime,
  opts: { width: number; depth: number; z: number; seed?: number; avoid?: Avoid; grass?: number; shells?: number; driftwood?: number; grassColor?: number },
) {
  const r = rng(opts.seed ?? 3);
  const { width: w, depth: d, z } = opts;
  const avoid = opts.avoid ?? [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const place = (x: number, y: number, zz: number, s: number, rotY: number, tilt = 0) =>
    m.clone().compose(new THREE.Vector3(x, y, zz), q.clone().setFromEuler(new THREE.Euler(tilt, rotY, 0)), new THREE.Vector3(s, s, s));

  // Grass: in clumps towards the back and the sides, where nobody walks
  const tufts: THREE.Matrix4[] = [];
  const tuftColors: THREE.Color[] = [];
  const grass = new THREE.Color(opts.grassColor ?? 0x7a9a48);
  for (let c = 0; c < (opts.grass ?? 9); c++) {
    const p = spot(r, w, d, z, 0.55, 0.9, avoid, false);
    if (!p) continue;
    for (let i = 0; i < 6 + r() * 6; i++) {
      tufts.push(place(p[0] + (r() - 0.5) * 1.4, 0, p[1] + (r() - 0.5) * 0.9, 0.7 + r() * 0.8, r() * 6));
      tuftColors.push(grass.clone().offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.12));
    }
  }
  instanced(rt, grassTuft(), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), tufts, tuftColors);

  // Shells and pebbles: mostly near the waterline
  const shells: THREE.Matrix4[] = [];
  const shellColors: THREE.Color[] = [];
  const pebbles: THREE.Matrix4[] = [];
  const pebbleColors: THREE.Color[] = [];
  for (let i = 0; i < (opts.shells ?? 40); i++) {
    const p = spot(r, w, d, z, 0.6, 0.97, avoid);
    if (!p) continue;
    if (r() < 0.55) {
      shells.push(place(p[0], 0.01, p[1], 0.6 + r() * 0.8, r() * 6, -0.2));
      shellColors.push(new THREE.Color([0xfff4e0, 0xf8d8c8, 0xf0c0b0, 0xe8e0d0][Math.floor(r() * 4)]));
    } else {
      pebbles.push(place(p[0], 0.0, p[1], 0.5 + r() * 1.2, r() * 6));
      pebbleColors.push(new THREE.Color(0x8a8478).offsetHSL(0, 0, (r() - 0.5) * 0.2));
    }
  }
  const shell = new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  shell.scale(1, 0.5, 1.2);
  instanced(rt, shell, new THREE.MeshStandardMaterial({ roughness: 0.5 }), shells, shellColors);
  const pebble = new THREE.DodecahedronGeometry(0.07, 0);
  pebble.scale(1.2, 0.6, 1);
  instanced(rt, pebble, new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true }), pebbles, pebbleColors);

  // A few starfish
  const stars: THREE.Matrix4[] = [];
  for (let i = 0; i < 4; i++) {
    const p = spot(r, w, d, z, 0.75, 0.95, avoid);
    if (p) stars.push(place(p[0], 0.005, p[1], 0.8 + r() * 0.5, r() * 6));
  }
  instanced(rt, starfishGeometry(), new THREE.MeshStandardMaterial({ color: 0xe8743a, roughness: 0.7 }), stars);

  // Driftwood, bleached by the sun
  const wood = rt.mat(0xb8a890, { roughness: 1 });
  for (let i = 0; i < (opts.driftwood ?? 2); i++) {
    const p = spot(r, w, d, z, 0.7, 0.92, avoid);
    if (!p) continue;
    const log = rt.cylinder(0.07, 0.1, 1.2 + r() * 0.8, [p[0], 0.06, p[1]], wood, { segments: 7 });
    log.rotation.set(0, r() * Math.PI, Math.PI / 2 + (r() - 0.5) * 0.1);
    const branch = rt.cylinder(0.03, 0.05, 0.5, [p[0] + 0.2, 0.12, p[1] + 0.1], wood, { segments: 5 });
    branch.rotation.set(0.4, r() * Math.PI, 1.1);
  }
  void up;
}

/** Low islands on the horizon, so the sea doesn't end at nothing. */
export function distantIslands(rt: SceneRuntime, seed = 1, color = 0x8aa89a, seaLevel = -0.6) {
  const r = rng(seed);
  const land = rt.mat(color, { roughness: 1, flatShading: true });
  const sand = rt.mat(0xc8b890, { roughness: 1 });
  for (let i = 0; i < 4; i++) {
    const x = (r() - 0.5) * 700;
    const z = -320 - r() * 200;
    const w = 14 + r() * 26;
    const h = 3 + r() * 6;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), land);
    hill.scale.set(w, h, w * 0.45);
    hill.position.set(x, seaLevel - 0.2, z);
    rt.add(hill);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 1, 24), sand);
    rim.scale.set(w * 1.08, 0.8, w * 0.5);
    rim.position.set(x, seaLevel - 0.3, z);
    rt.add(rim);
  }
}

// ───────── Gardens ─────────

/** A plane of grass that runs out to the horizon. */
export function grassTexture(color: number, repeat: number, seed = 4) {
  const tex = canvas(512, 512, (ctx) => {
    const r = rng(seed);
    const base = new THREE.Color(color);
    ctx.fillStyle = hex(base);
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      const c = base.clone().offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.1);
      const x = r() * 512;
      const y = r() * 512;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 30 + r() * 90);
      g.addColorStop(0, `${hex(c)}aa`);
      g.addColorStop(1, `${hex(c)}00`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
    }
    for (let i = 0; i < 7000; i++) {
      const c = base.clone().offsetHSL((r() - 0.5) * 0.05, 0, (r() - 0.5) * 0.25);
      ctx.strokeStyle = hex(c);
      ctx.lineWidth = 1;
      const x = r() * 512;
      const y = r() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 5);
      ctx.stroke();
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/** A bed of little flowers. */
export function flowers(rt: SceneRuntime, at: Vec3, spread: [number, number], count: number, colors: number[], seed = 2) {
  const r = rng(seed);
  const stems: THREE.Matrix4[] = [];
  const heads: THREE.Matrix4[] = [];
  const headColors: THREE.Color[] = [];
  for (let i = 0; i < count; i++) {
    const x = at[0] + (r() - 0.5) * spread[0];
    const z = at[2] + (r() - 0.5) * spread[1];
    const h = 0.2 + r() * 0.25;
    stems.push(new THREE.Matrix4().compose(new THREE.Vector3(x, at[1] + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(1, h / 0.3, 1)));
    heads.push(new THREE.Matrix4().compose(new THREE.Vector3(x, at[1] + h, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.6, 1).multiplyScalar(0.8 + r() * 0.5)));
    headColors.push(new THREE.Color(colors[Math.floor(r() * colors.length)]));
  }
  instanced(rt, new THREE.CylinderGeometry(0.008, 0.01, 0.3, 4), rt.mat(0x3a6a2a), stems);
  instanced(rt, new THREE.IcosahedronGeometry(0.075, 0), new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }), heads, headColors);
  instanced(rt, grassTuft(0.25), new THREE.MeshStandardMaterial({ color: 0x4a7a32, roughness: 0.9 }), stems.filter((_, i) => i % 3 === 0));
}

/** A low picket fence from one point to another. */
export function fence(rt: SceneRuntime, from: Vec3, to: Vec3, color = 0xf0ece0) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const n = Math.max(2, Math.round(len / 0.32));
  const mat = rt.mat(color, { roughness: 0.8 });
  const g = new THREE.Group();
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.04), mat);
    picket.position.set(p.x, 0.35, p.z);
    picket.castShadow = true;
    g.add(picket);
  }
  for (const y of [0.2, 0.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.03), mat);
    rail.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
    rail.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    rail.castShadow = true;
    g.add(rail);
  }
  rt.add(g);
  return g;
}

// ───────── Festive things ─────────

function sag(a: THREE.Vector3, b: THREE.Vector3, t: number, droop: number) {
  return a.clone().lerp(b, t).add(new THREE.Vector3(0, -droop * 4 * t * (1 - t), 0));
}

/** A string of triangular flags, fluttering. */
export function bunting(rt: SceneRuntime, from: Vec3, to: Vec3, colors = [0xc83a3a, 0xf0c040, 0x3a7ac8, 0xf4f0e0], droop = 0.6) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const n = Math.max(3, Math.round(a.distanceTo(b) / 0.45));
  const pts = Array.from({ length: 24 }, (_, i) => sag(a, b, i / 23, droop));
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4), rt.mat(0x3a2a1a));
  rt.add(line);
  const flag = new THREE.BufferGeometry();
  flag.setAttribute('position', new THREE.Float32BufferAttribute([-0.16, 0, 0, 0.16, 0, 0, 0, -0.32, 0], 3));
  flag.computeVertexNormals();
  const dir = Math.atan2(-(b.z - a.z), b.x - a.x);
  for (let i = 1; i < n; i++) {
    const p = sag(a, b, i / n, droop);
    const f = new THREE.Mesh(flag, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, roughness: 0.8 }));
    f.position.copy(p);
    f.rotation.y = dir;
    f.castShadow = true;
    rt.add(f);
    const seed = i * 1.7;
    rt.onUpdate((_, t) => (f.rotation.x = 0.15 * Math.sin(t * 2.2 + seed)));
  }
}

/** A string of little glowing bulbs; `lights` adds that many real lights along it. */
export function stringLights(rt: SceneRuntime, from: Vec3, to: Vec3, opts: { color?: number; droop?: number; lights?: number; intensity?: number } = {}) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const color = opts.color ?? 0xffc878;
  const droop = opts.droop ?? 0.5;
  const pts = Array.from({ length: 24 }, (_, i) => sag(a, b, i / 23, droop));
  rt.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.01, 4), rt.mat(0x1a1410)));
  const n = Math.max(4, Math.round(a.distanceTo(b) / 0.5));
  const bulbs: THREE.Matrix4[] = [];
  for (let i = 1; i < n; i++) {
    const p = sag(a, b, i / n, droop).add(new THREE.Vector3(0, -0.06, 0));
    bulbs.push(new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
  }
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 8, 6),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 4 }),
    bulbs.length,
  );
  bulbs.forEach((m, i) => mesh.setMatrixAt(i, m));
  rt.add(mesh);
  for (let i = 1; i <= (opts.lights ?? 0); i++) {
    const p = sag(a, b, i / ((opts.lights ?? 0) + 1), droop);
    rt.pointLight(color, opts.intensity ?? 3, 7, [p.x, p.y - 0.2, p.z]);
  }
}

/** A burning torch on a pole. */
export function torch(rt: SceneRuntime, at: Vec3, height = 1.8) {
  rt.cylinder(0.04, 0.05, height, [at[0], at[1] + height / 2, at[2]], rt.mat(0x4a3020), { segments: 6 });
  rt.cylinder(0.09, 0.06, 0.18, [at[0], at[1] + height, at[2]], rt.mat(0x2a1a10), { segments: 8 });
  rt.particles([at[0], at[1] + height + 0.1, at[2]], { count: 26, spread: [0.12, 0.05, 0.12], color: 0xff8a30, size: 0.28, rise: 0.9, life: 0.6, additive: true });
  rt.pointLight(0xff9a40, 5, 8, [at[0], at[1] + height + 0.3, at[2]], { flicker: true, glow: 0.7 });
}

// ───────── Interiors ─────────

/** A rug with a border, lying on the floor. */
export function rug(rt: SceneRuntime, at: Vec3, size: [number, number], colors: { field: string; border: string; pattern: string }, rotY = 0) {
  const tex = canvas(512, Math.round((512 * size[1]) / size[0]), (ctx) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.fillStyle = colors.border;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = colors.field;
    ctx.fillRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = colors.pattern;
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeRect(40, 40, w - 80, h - 80);
    ctx.fillStyle = colors.pattern;
    const cx = w / 2;
    const cy = h / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.25);
    ctx.lineTo(cx + w * 0.18, cy);
    ctx.lineTo(cx, cy + h * 0.25);
    ctx.lineTo(cx - w * 0.18, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors.field;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.06, 0, Math.PI * 2);
    ctx.fill();
    const r = rng(9);
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.12})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  mesh.rotation.set(-Math.PI / 2, 0, rotY);
  mesh.position.set(at[0], at[1] + 0.012, at[2]);
  mesh.receiveShadow = true;
  rt.add(mesh);
  return mesh;
}

/** A framed picture on a wall: a little painted seascape, sunset or portrait blob. */
export function painting(rt: SceneRuntime, at: Vec3, size: [number, number], opts: { rotY?: number; frame?: number; kind?: 'sea' | 'sunset' | 'ship'; seed?: number } = {}) {
  const kind = opts.kind ?? 'sea';
  const tex = canvas(256, Math.round((256 * size[1]) / size[0]), (ctx) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const r = rng(opts.seed ?? 4);
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, kind === 'sunset' ? '#5a3a7a' : '#7ab0d8');
    sky.addColorStop(1, kind === 'sunset' ? '#f0a060' : '#d8e8f0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (kind === 'sunset') {
      ctx.fillStyle = '#ffd890';
      ctx.beginPath();
      ctx.arc(w * 0.6, h * 0.58, w * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = kind === 'sunset' ? '#3a3a6a' : '#2a6a9a';
    ctx.fillRect(0, h * 0.58, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r() * 0.4})`;
      ctx.fillRect(r() * w, h * 0.6 + r() * h * 0.4, 6 + r() * 14, 1.5);
    }
    if (kind === 'ship') {
      ctx.fillStyle = '#3a2414';
      ctx.fillRect(w * 0.3, h * 0.5, w * 0.4, h * 0.08);
      ctx.fillStyle = '#f4ecd8';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.18);
      ctx.lineTo(w * 0.66, h * 0.48);
      ctx.lineTo(w * 0.34, h * 0.48);
      ctx.fill();
    } else {
      ctx.fillStyle = '#3a5a2a';
      ctx.beginPath();
      ctx.ellipse(w * 0.25, h * 0.6, w * 0.2, h * 0.07, 0, Math.PI, 0);
      ctx.fill();
    }
  });
  const g = new THREE.Group();
  const frame = rt.mat(opts.frame ?? 0xb08a3a, { metalness: 0.6, roughness: 0.4 });
  const t = 0.07;
  for (const [w, h, x, y] of [
    [size[0] + t * 2, t, 0, size[1] / 2 + t / 2],
    [size[0] + t * 2, t, 0, -size[1] / 2 - t / 2],
    [t, size[1], -size[0] / 2 - t / 2, 0],
    [t, size[1], size[0] / 2 + t / 2, 0],
  ] as const)
    rt.box([w, h, 0.06], [x, y, 0.02], frame, { parent: g });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  pic.position.z = 0.01;
  g.add(pic);
  g.position.set(...at);
  g.rotation.y = opts.rotY ?? 0;
  rt.add(g);
  return g;
}

/** A plant in a pot. */
export function pottedPlant(rt: SceneRuntime, at: Vec3, scale = 1, pot = 0xa85a3a) {
  const g = new THREE.Group();
  rt.cylinder(0.22, 0.16, 0.4, [0, 0.2, 0], rt.mat(pot, { roughness: 0.8 }), { parent: g });
  rt.cylinder(0.2, 0.2, 0.02, [0, 0.39, 0], rt.mat(0x3a2414), { parent: g });
  const leaf = rt.mat(0x3a7a3a, { roughness: 0.7, side: THREE.DoubleSide });
  const r = rng(Math.round(at[0] * 10 + at[2] * 3));
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), leaf);
    l.scale.set(0.45, 0.12, 1.4);
    const a = (i / 9) * Math.PI * 2;
    l.position.set(Math.cos(a) * 0.16, 0.55 + r() * 0.35, Math.sin(a) * 0.16);
    l.rotation.set(0.6 * Math.cos(a), -a + Math.PI / 2, 0.6 * Math.sin(a));
    l.rotation.order = 'YXZ';
    l.rotation.y = -a + Math.PI / 2;
    l.rotation.x = -0.7;
    l.castShadow = true;
    g.add(l);
  }
  g.position.set(...at);
  g.scale.setScalar(scale);
  rt.add(g);
  return g;
}

/** A soft beam of light through a window or hatch, with dust drifting in it. */
export function lightShaft(rt: SceneRuntime, from: Vec3, to: Vec3, width: number, color = 0xffe8c0, strength = 0.18) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const tex = canvas(64, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    const s = ctx.createLinearGradient(0, 0, 64, 0);
    s.addColorStop(0, 'rgba(0,0,0,1)');
    s.addColorStop(0.3, 'rgba(0,0,0,0)');
    s.addColorStop(0.7, 'rgba(0,0,0,0)');
    s.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, 64, 256);
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: strength, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const geo = new THREE.CylinderGeometry(width * 0.5, width * 0.8, len, 16, 1, true);
  geo.translate(0, -len / 2, 0);
  const beam = new THREE.Mesh(geo, mat);
  beam.position.copy(a);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  rt.add(beam);
  const mid = a.clone().lerp(b, 0.5);
  rt.particles([mid.x, b.y + 0.2, mid.z], { count: 30, spread: [width, len * 0.6, width], color, size: 0.04, rise: 0.05, life: 8, additive: true });
  return beam;
}

/** Skirting board and cornice along the walls of a box room. */
export function trim(rt: SceneRuntime, room: { width: number; depth: number; height: number; z?: number }, color: number, cornice = true) {
  const { width: w, depth: d, height: h } = room;
  const z0 = (room.z ?? 0.5) - d / 2;
  const mat = rt.mat(color, { roughness: 0.6 });
  const strips: [number, number][] = [[0.18, 0.09]];
  if (cornice) strips.push([h - 0.08, 0.16]);
  for (const [y, size] of strips) {
    rt.box([w, size, 0.06], [0, y, z0 + 0.03], mat);
    for (const s of [-1, 1]) rt.box([0.06, size, d], [s * (w / 2 - 0.03), y, z0 + d / 2], mat);
  }
}

// ───────── Island props ─────────

/** A worn, tilted gravestone. */
export function gravestone(rt: SceneRuntime, at: Vec3, rotY = 0, tilt = 0.08) {
  const stone = rt.mat(0x7a7888, { roughness: 1 });
  const g = new THREE.Group();
  rt.box([0.6, 0.7, 0.14], [0, 0.35, 0], stone, { parent: g });
  const top = rt.cylinder(0.3, 0.3, 0.14, [0, 0.7, 0], stone, { parent: g, segments: 16 });
  top.rotation.x = Math.PI / 2;
  rt.box([0.36, 0.04, 0.02], [0, 0.55, 0.08], rt.mat(0x4a4858), { parent: g });
  rt.box([0.04, 0.24, 0.02], [0, 0.55, 0.08], rt.mat(0x4a4858), { parent: g });
  g.position.set(...at);
  g.rotation.set(tilt, rotY, tilt * 0.5);
  rt.add(g);
  return g;
}

/** A bare, twisted tree. */
export function deadTree(rt: SceneRuntime, at: Vec3, scale = 1, color = 0x3a3238) {
  const bark = rt.mat(color, { roughness: 1 });
  const g = new THREE.Group();
  const limb = (from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r, len, 6), bark);
    c.position.copy(from).addScaledVector(dir, len / 2);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    c.castShadow = true;
    g.add(c);
    if (depth === 0) return;
    const end = from.clone().addScaledVector(dir, len);
    for (const s of [-1, 1]) {
      const d = dir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), s * (0.5 + depth * 0.1)).applyAxisAngle(new THREE.Vector3(0, 1, 0), s * 0.8 + depth);
      limb(end, d.normalize(), len * 0.68, r * 0.6, depth - 1);
    }
  };
  limb(new THREE.Vector3(), new THREE.Vector3(0.1, 1, 0).normalize(), 1.6, 0.16, 3);
  g.position.set(...at);
  g.scale.setScalar(scale);
  rt.add(g);
  return g;
}

/** A ghostly blue flame in a stone bowl. */
export function ghostLamp(rt: SceneRuntime, at: Vec3) {
  rt.cylinder(0.08, 0.1, 0.9, [at[0], 0.45, at[2]], rt.mat(0x5a5868), { segments: 8 });
  rt.cylinder(0.2, 0.12, 0.14, [at[0], 0.95, at[2]], rt.mat(0x5a5868), { segments: 10 });
  rt.particles([at[0], 1.05, at[2]], { count: 24, spread: [0.14, 0.05, 0.14], color: 0x80c8ff, size: 0.26, rise: 0.6, life: 0.8, additive: true });
  rt.pointLight(0x80b8ff, 3, 6, [at[0], 1.3, at[2]], { flicker: true, glow: 0.6 });
}

/** A forgotten umbrella, open or closed. */
export function umbrella(rt: SceneRuntime, at: Vec3, color: number, open = true, rotY = 0) {
  const g = new THREE.Group();
  const cloth = rt.mat(color, { roughness: 0.7, side: THREE.DoubleSide });
  if (open) {
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 8, 1, true), cloth);
    canopy.position.y = 0.15;
    canopy.castShadow = true;
    g.add(canopy);
    rt.cylinder(0.012, 0.012, 0.8, [0, 0.3, 0], rt.mat(0x2a2a2a), { parent: g, segments: 4 });
    g.rotation.set(1.2, rotY, 0.3);
    g.position.set(at[0], at[1] + 0.3, at[2]);
  } else {
    const furled = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.7, 8), cloth);
    furled.position.y = 0.35;
    g.add(furled);
    rt.cylinder(0.012, 0.012, 0.95, [0, 0.45, 0], rt.mat(0x2a2a2a), { parent: g, segments: 4 });
    g.rotation.set(0, rotY, 1.45);
    g.position.set(at[0], at[1] + 0.06, at[2]);
  }
  rt.add(g);
  return g;
}

/** An old suitcase with straps. */
export function suitcase(rt: SceneRuntime, at: Vec3, color: number, rotY = 0, size: Vec3 = [0.7, 0.45, 0.25]) {
  const g = new THREE.Group();
  rt.box(size, [0, size[1] / 2, 0], rt.mat(color, { roughness: 0.7 }), { parent: g });
  for (const x of [-size[0] / 4, size[0] / 4]) rt.box([0.05, size[1] + 0.01, size[2] + 0.01], [x, size[1] / 2, 0], rt.mat(0x3a2414), { parent: g });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), rt.mat(0x2a1a10));
  handle.position.y = size[1];
  g.add(handle);
  g.position.set(...at);
  g.rotation.y = rotY;
  rt.add(g);
  return g;
}

/** A craggy rock with layers of colour: a displaced, faceted ball. */
export function crag(rt: SceneRuntime, at: Vec3, scale: Vec3, colors: [number, number] = [0x8a8078, 0xa89a88], seed = 1, detail = 2) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const cs: number[] = [];
  const a = new THREE.Color(colors[0]);
  const b = new THREE.Color(colors[1]);
  const moss = new THREE.Color(0x6a7a48);
  // Displacement from position only, so the faces that share a corner stay joined
  const n = (x: number, y: number, z: number) =>
    Math.sin(x * 4.9 + seed) * Math.cos(y * 4.1 - seed) * 0.5 +
    Math.abs(Math.sin(z * 6.3 + x * 2.7 + seed * 2)) * 0.45 +
    Math.sin(y * 11.1 + z * 3.3) * 0.18;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const d = 0.85 + n(v.x, v.y, v.z) * 0.4;
    v.multiplyScalar(d);
    if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // One colour per face: layered strata, with moss on the faces that look up
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const band = 0.5 + 0.5 * Math.sin(y * 9 + seed);
    const c = a.clone().lerp(b, band);
    const e1 = new THREE.Vector3().fromBufferAttribute(pos, i + 1).sub(new THREE.Vector3().fromBufferAttribute(pos, i));
    const e2 = new THREE.Vector3().fromBufferAttribute(pos, i + 2).sub(new THREE.Vector3().fromBufferAttribute(pos, i));
    const up = e1.cross(e2).normalize().y;
    if (up > 0.75 && y > 0.2) c.lerp(moss, 0.6);
    for (let k = 0; k < 3; k++) cs.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  mesh.scale.set(...scale);
  mesh.position.set(...at);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  rt.add(mesh);
  return mesh;
}

// ───────── Harbour props ─────────

/** A coil of rope lying on the planks. */
export function ropeCoil(rt: SceneRuntime, at: Vec3, scale = 1) {
  const rope = rt.mat(0xc8a878, { roughness: 1 });
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - i * 0.04, 0.045, 6, 20), rope);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.045 + i * 0.07;
    ring.castShadow = true;
    g.add(ring);
  }
  g.position.set(...at);
  g.scale.setScalar(scale);
  rt.add(g);
  return g;
}

/** An iron mooring post. */
export function bollard(rt: SceneRuntime, at: Vec3) {
  const iron = rt.mat(0x2a2a2e, { metalness: 0.6, roughness: 0.5 });
  const g = new THREE.Group();
  rt.cylinder(0.16, 0.2, 0.5, [0, 0.25, 0], iron, { parent: g, segments: 12 });
  rt.cylinder(0.24, 0.2, 0.1, [0, 0.55, 0], iron, { parent: g, segments: 12 });
  g.position.set(...at);
  rt.add(g);
  return g;
}

/** A wooden crate. */
export function crate(rt: SceneRuntime, at: Vec3, size = 0.7, rotY = 0, color = 0x9a7444) {
  const g = new THREE.Group();
  const wood = rt.mat(color, { roughness: 0.9 });
  const dark = rt.mat(new THREE.Color(color).offsetHSL(0, 0, -0.12).getHex(), { roughness: 0.9 });
  rt.box([size, size, size], [0, size / 2, 0], wood, { parent: g });
  const e = 0.06;
  for (const y of [e / 2, size - e / 2])
    for (const z of [-1, 1]) rt.box([size + 0.01, e, e], [0, y, (z * size) / 2], dark, { parent: g });
  for (const x of [-1, 1]) for (const z of [-1, 1]) rt.box([e, size, e], [(x * size) / 2, size / 2, (z * size) / 2], dark, { parent: g });
  const slat = rt.box([size * 1.3, e, 0.01], [0, size / 2, size / 2 + 0.005], dark, { parent: g });
  slat.rotation.z = Math.PI / 4;
  g.position.set(...at);
  g.rotation.y = rotY;
  rt.add(g);
  return g;
}

/** A round wicker lobster pot. */
export function lobsterPot(rt: SceneRuntime, at: Vec3, rotY = 0) {
  const wicker = rt.mat(0x8a6a3a, { roughness: 1, wireframe: false });
  const g = new THREE.Group();
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12, 3, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, wireframe: true }));
  cage.rotation.z = Math.PI / 2;
  cage.position.y = 0.01;
  g.add(cage);
  rt.box([0.6, 0.03, 0.6], [0, 0.015, 0], wicker, { parent: g });
  g.position.set(...at);
  g.rotation.y = rotY;
  rt.add(g);
  return g;
}

// ───────── Night sky ─────────

/** Stars and a moon, for night scenes. */
export function starsAndMoon(rt: SceneRuntime, moonAt: Vec3 = [-180, 160, -600], seed = 12) {
  const r = rng(seed);
  const n = 900;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const e = Math.asin(0.04 + r() * 0.96);
    pos[i * 3] = Math.cos(a) * Math.cos(e) * 1500;
    pos[i * 3 + 1] = Math.sin(e) * 1500;
    pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 1500;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe8eeff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  rt.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d8, fog: false }));
  moon.position.set(...moonAt);
  moon.lookAt(0, 0, 0);
  rt.add(moon);
  const halo = canvas(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,240,210,0.5)');
    g.addColorStop(1, 'rgba(255,240,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.copy(moon.position);
  glow.scale.setScalar(200);
  rt.add(glow);
}

/** Weathered sailcloth: seams, patches, and the Second Wind's swirl. */
export function sailTexture() {
  return canvas(512, 448, (ctx) => {
    const r = rng(17);
    ctx.fillStyle = '#e4d6b8';
    ctx.fillRect(0, 0, 512, 448);
    for (let i = 0; i < 30; i++) {
      const x = r() * 512;
      const y = r() * 448;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 40 + r() * 120);
      g.addColorStop(0, `rgba(120,90,50,${0.05 + r() * 0.08})`);
      g.addColorStop(1, 'rgba(120,90,50,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 448);
    }
    ctx.strokeStyle = 'rgba(110,80,50,0.35)';
    ctx.lineWidth = 2;
    for (let x = 64; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 448);
      ctx.stroke();
    }
    // Patches
    for (const [x, y, w, h, c] of [
      [70, 300, 60, 50, '#c8b088'],
      [380, 90, 50, 44, '#d8c8a0'],
    ] as const) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(80,60,40,0.6)';
      ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
      ctx.setLineDash([]);
    }
    // A big wind swirl
    ctx.strokeStyle = '#2c4a7a';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let t = 0; t < 4.6 * Math.PI; t += 0.05) {
      const rr = 8 + t * 9;
      const x = 256 + Math.cos(t) * rr;
      const y = 224 + Math.sin(t) * rr * 0.8;
      if (t === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(150, 360);
    ctx.bezierCurveTo(220, 330, 300, 390, 380, 350);
    ctx.stroke();
    // Edge tape
    ctx.strokeStyle = 'rgba(90,60,30,0.6)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 440);
  });
}
