// Hats, glasses and beards built from simple shapes, so the cast doesn't all look alike.
// Everything is in metres around the top of a 1.8 m character's skull: y up, z towards the face.

import * as THREE from 'three';

const mats = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: number, opts: { metal?: boolean; rough?: number } = {}) {
  const key = `${color}-${opts.metal}-${opts.rough}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.75, metalness: opts.metal ? 0.8 : 0 });
    mats.set(key, m);
  }
  return m;
}

function mesh(geo: THREE.BufferGeometry, color: number, pos: [number, number, number] = [0, 0, 0], opts?: { metal?: boolean; rough?: number }) {
  const m = new THREE.Mesh(geo, mat(color, opts));
  m.position.set(...pos);
  return m;
}

const cyl = (r: number, h: number, rTop = r) => new THREE.CylinderGeometry(rTop, r, h, 24);

// ───────── Hats ─────────

export function topHat(color = 0x1c1c22, band = 0x8a1c1c) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.34, 0.025), color, [0, -0.03, 0]));
  g.add(mesh(cyl(0.2, 0.38, 0.21), color, [0, 0.16, 0]));
  g.add(mesh(cyl(0.205, 0.06), band, [0, 0.02, 0]));
  return g;
}

export function bowler(color = 0x2a2420) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.3, 0.02), color, [0, -0.04, 0]));
  const dome = mesh(new THREE.SphereGeometry(0.21, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), color, [0, -0.04, 0]);
  dome.scale.y = 1.05;
  g.add(dome);
  return g;
}

export function bobbyHelmet(color = 0x1a2340) {
  const g = new THREE.Group();
  const dome = mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), color, [0, -0.08, 0]);
  dome.scale.y = 1.9;
  g.add(dome);
  g.add(mesh(cyl(0.27, 0.03), color, [0, -0.08, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.035), 0xc8c8d0, [0, 0.39, 0], { metal: true }));
  g.add(mesh(new THREE.CircleGeometry(0.06, 6), 0xd8c070, [0, 0.12, 0.215], { metal: true }));
  return g;
}

export function chefHat() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.22, 0.16), 0xf6f6f0, [0, 0.02, 0]));
  for (const [x, z] of [
    [0, 0],
    [0.12, 0.06],
    [-0.12, 0.06],
    [0.06, -0.11],
    [-0.08, -0.1],
  ]) {
    g.add(mesh(new THREE.SphereGeometry(0.15, 16, 12), 0xf6f6f0, [x, 0.2, z]));
  }
  return g;
}

export function beret(color = 0x1c1c22) {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.25, 20, 10), color, [0.04, 0, 0]);
  b.scale.set(1, 0.3, 1);
  b.rotation.z = -0.25;
  g.add(b);
  g.add(mesh(cyl(0.015, 0.06), color, [0.05, 0.08, 0]));
  return g;
}

export function cap(color = 0x1c2a50, peak = 0x111111, badge?: number) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.25, 0.14, 0.27), color, [0, 0.0, 0]));
  g.add(mesh(cyl(0.27, 0.03), 0xf0f0f0, [0, 0.08, 0]));
  const p = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), peak, [0, -0.06, 0.12]);
  p.rotation.x = 0.15;
  g.add(p);
  if (badge !== undefined) g.add(mesh(new THREE.CircleGeometry(0.04, 12), badge, [0, 0.01, 0.255], { metal: true }));
  return g;
}

export function wideHat(color = 0xe8c890, band = 0xd04070, brim = 0.5) {
  const g = new THREE.Group();
  g.add(mesh(cyl(brim, 0.02), color, [0, -0.05, 0]));
  g.add(mesh(cyl(0.22, 0.16, 0.2), color, [0, 0.03, 0]));
  g.add(mesh(cyl(0.225, 0.05), band, [0, -0.02, 0]));
  return g;
}

export function pillbox(color = 0xb02030, trim = 0xe0b040) {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.18, 0.13), color, [0, 0.0, 0.02]));
  g.add(mesh(cyl(0.185, 0.03), trim, [0, -0.05, 0.02], { metal: true }));
  g.rotation.z = 0.15;
  return g;
}

export function nightcap(color = 0x8090c0) {
  const g = new THREE.Group();
  const cone = mesh(new THREE.ConeGeometry(0.24, 0.5, 20), color, [0.05, 0.15, -0.05]);
  cone.rotation.z = -0.6;
  g.add(cone);
  g.add(mesh(new THREE.SphereGeometry(0.05), 0xffffff, [0.28, 0.27, -0.05]));
  g.add(mesh(cyl(0.25, 0.06), 0xffffff, [0, -0.06, 0]));
  return g;
}

/** A monk's cowl: open at the front for the face, pointed at the back, falling onto the shoulders. */
export function hood(color = 0xc07020) {
  const g = new THREE.Group();
  const gap = 1.2;
  const cowl = mesh(new THREE.SphereGeometry(0.4, 28, 16, Math.PI / 2 + gap / 2, Math.PI * 2 - gap, 0, Math.PI * 0.72), color, [0, -0.32, -0.06]);
  cowl.scale.set(1, 1.08, 1.08);
  // Seen from inside too: its own copy of the (shared) material, so other clothes stay single-sided
  const cloth = (cowl.material as THREE.MeshStandardMaterial).clone();
  cloth.side = THREE.DoubleSide;
  cowl.material = cloth;
  g.add(cowl);
  // The rim round the face opening, slightly darker
  const rim = mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 24), new THREE.Color(color).multiplyScalar(0.75).getHex(), [0, -0.33, 0.27]);
  rim.scale.set(0.95, 1.15, 1);
  g.add(rim);
  const tip = mesh(new THREE.ConeGeometry(0.12, 0.3, 12), color, [0, 0.02, -0.32]);
  tip.rotation.x = -1.9;
  g.add(tip);
  const collar = mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.3, 24, 1, true), color, [0, -0.72, -0.04]);
  collar.material = cloth;
  g.add(collar);
  return g;
}

export function headscarf(color = 0xc03030) {
  const g = new THREE.Group();
  const s = mesh(new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), color, [0, -0.1, 0]);
  g.add(s);
  const knot = mesh(new THREE.SphereGeometry(0.06), color, [0, -0.07, -0.26]);
  g.add(knot);
  return g;
}

export function flowerCrown(colors = [0xff8ac0, 0xffe070, 0xffffff, 0xa0d0ff]) {
  const g = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), colors[i % colors.length], [Math.sin(a) * 0.25, -0.06, Math.cos(a) * 0.25]));
  }
  return g;
}

export function flowerInHair(color = 0xff6aa8) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), color, [0.24 + Math.cos(a) * 0.05, -0.08 + Math.sin(a) * 0.05, 0.05]));
  }
  g.add(mesh(new THREE.SphereGeometry(0.035), 0xffe060, [0.26, -0.08, 0.07]));
  return g;
}

export function bun(color = 0xb8b8c0) {
  return mesh(new THREE.SphereGeometry(0.13, 16, 12), color, [0, -0.06, -0.24]);
}

/** A doctor's head mirror on a headband. */
export function headMirror() {
  const g = new THREE.Group();
  const band = mesh(new THREE.TorusGeometry(0.27, 0.02, 8, 32), 0x303030, [0, -0.12, 0]);
  band.rotation.x = Math.PI / 2;
  g.add(band);
  const m = mesh(cyl(0.08, 0.015), 0xe8e8f0, [0, -0.06, 0.27], { metal: true, rough: 0.2 });
  m.rotation.x = Math.PI / 2 - 0.3;
  g.add(m);
  return g;
}

export function eyeshade(color = 0x2a8a50) {
  const v = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 24, 1, false, -Math.PI / 2.6, Math.PI / 1.3), color, [0, -0.12, 0.05]);
  v.rotation.x = 0.25;
  (v.material as THREE.MeshStandardMaterial).transparent = true;
  (v.material as THREE.MeshStandardMaterial).opacity = 0.85;
  return v;
}

// ───────── Faces ─────────

/** Round glasses at eye height; dark lenses make sunglasses. */
export function glasses(y = -0.3, z = 0.3, opts: { dark?: boolean; frame?: number; mono?: boolean } = {}) {
  const g = new THREE.Group();
  const frame = opts.frame ?? 0x202020;
  const sides = opts.mono ? [0.1] : [-0.1, 0.1];
  for (const x of sides) {
    const ring = mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 20), frame, [x, y, z], { metal: !!opts.mono });
    g.add(ring);
    if (opts.dark) g.add(mesh(new THREE.CircleGeometry(0.062, 20), 0x101018, [x, y, z - 0.002], { rough: 0.1 }));
  }
  if (!opts.mono) g.add(mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), frame, [0, y, z]));
  else g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.25), 0xd8c070, [0.16, y - 0.13, z - 0.02], { metal: true }));
  return g;
}

export function moustache(color = 0x3a2418, y = -0.44, z = 0.3, curly = false) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const m = mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 8), color, [s * 0.07, y, z]);
    m.rotation.z = s * (curly ? 1.2 : 1.45);
    g.add(m);
    if (curly) g.add(mesh(new THREE.SphereGeometry(0.03), color, [s * 0.14, y + 0.04, z - 0.01]));
  }
  return g;
}

export function beard(color = 0xe8e8e8, y = -0.55, z = 0.24) {
  const b = mesh(new THREE.SphereGeometry(0.2, 16, 12), color, [0, y, z]);
  b.scale.set(1.05, 1.0, 0.55);
  return b;
}

/** A garland of flowers round the neck. */
export function lei(y = -0.72) {
  const g = new THREE.Group();
  const colors = [0xff5a8a, 0xffd040, 0xff8a30, 0xffffff];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.add(mesh(new THREE.SphereGeometry(0.055, 8, 6), colors[i % 4], [Math.sin(a) * 0.3, y - Math.cos(a) * 0.05, Math.cos(a) * 0.24]));
  }
  return g;
}

/** Several pieces worn together. */
export function outfit(...parts: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  for (const p of parts) g.add(p);
  return g;
}
