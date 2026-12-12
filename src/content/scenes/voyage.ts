import * as THREE from 'three';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { DAY, seaAndSky } from '../sets';

/** The Second Wind under sail between two places: a short cut-scene, skipped with a click. */
export const voyage: Scene = {
  id: 'voyage',
  title: 'At sea',
  transient: true,
  camera: { position: [0, 3.2, 17], target: [0, 2.6, 0], fov: 40, follow: 0 },
  walkArea: [
    { x: -1, z: -1 },
    { x: 1, z: -1 },
    { x: 1, z: 1 },
    { x: -1, z: 1 },
  ],

  build(rt) {
    seaAndSky(rt, { ...DAY, sunAzimuth: 200, sunElevation: 30 }, [-12, 12, -8, 8], -0.6);

    // The ship rides the swell, heading right
    // Turned a little towards the camera, so the sails show
    const ship = rt.model('Ship_Large', [0, -1.2, 0], { rotY: Math.PI - 0.5, scale: 0.85 });
    rt.onUpdate((_, t) => {
      ship.rotation.z = Math.sin(t * 0.8) * 0.04;
      ship.rotation.x = Math.sin(t * 0.6 + 1) * 0.02;
      ship.position.y = -1.2 + Math.sin(t * 1.1) * 0.12;
    });

    // Foam at the bow and in the wake
    rt.particles([4.8, -0.4, 2.6], { count: 40, spread: [0.6, 0.1, 1.4], color: 0xffffff, size: 0.6, rise: 0.25, life: 1.0 });
    rt.particles([-5.5, -0.45, -2.2], { count: 60, spread: [3, 0.05, 1.2], color: 0xe8f4ff, size: 0.7, rise: 0.05, life: 2.2 });

    // Islands, rocks and gulls drift past (the ship stays put, the world moves)
    const drift = new THREE.Group();
    rt.add(drift);
    const sand = rt.mat(0xe2c890, { roughness: 1 });
    const rock = rt.mat(0x6a6a70, { roughness: 1 });
    const items: { obj: THREE.Object3D; speed: number }[] = [];
    const addIsle = (x: number, z: number, size: number, palms: number) => {
      const g = new THREE.Group();
      const isle = new THREE.Mesh(new THREE.CylinderGeometry(size, size * 1.2, 1, 32), sand);
      isle.position.y = -0.55;
      isle.scale.y = 0.6;
      g.add(isle);
      for (let i = 0; i < palms; i++) {
        const p = rt.model(i % 2 ? 'Environment_PalmTree_1' : 'Environment_PalmTree_2', [(i - palms / 2) * size * 0.5, -0.3, 0], { scale: 1.2, rotY: i * 2 });
        p.removeFromParent();
        g.add(p);
      }
      g.position.set(x, 0, z);
      drift.add(g);
      items.push({ obj: g, speed: 2.2 });
    };
    addIsle(-30, -60, 7, 2);
    addIsle(25, -45, 4, 1);
    addIsle(70, -80, 10, 3);
    for (const [x, z, s] of [
      [10, -14, 1.2],
      [-22, -20, 1.6],
      [45, -24, 1],
    ]) {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rock);
      r.position.set(x, -0.3, z);
      r.rotation.set(x, z, 0);
      drift.add(r);
      items.push({ obj: r, speed: 4 });
    }
    // Gulls: two wings each, flapping
    const wingMat = rt.mat(0xf4f4f4);
    const gulls: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const gull = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.18), wingMat);
        w.position.x = s * 0.3;
        w.name = s < 0 ? 'L' : 'R';
        gull.add(w);
      }
      gull.position.set(-8 + i * 7, 6 + i * 0.8, -3 - i * 2);
      rt.add(gull);
      gulls.push(gull);
    }
    rt.onUpdate((dt, t) => {
      for (const it of items) {
        it.obj.position.x -= it.speed * dt;
        if (it.obj.position.x < -90) it.obj.position.x += 180;
      }
      gulls.forEach((g, i) => {
        const flap = Math.sin(t * 6 + i) * 0.5;
        g.getObjectByName('L')!.rotation.z = -flap;
        g.getObjectByName('R')!.rotation.z = flap;
        g.position.x += dt * (0.6 + i * 0.2);
        g.position.y += Math.sin(t * 1.3 + i) * 0.004;
        if (g.position.x > 14) g.position.x = -14;
      });
    });
  },

  hotspots: [],
};

/** Sails the Second Wind towards a place, with a caption. A click skips it. */
export async function sail(g: Game, place: string) {
  await g.goto('voyage', { x: 0, z: 0 });
  await g.pause(4.5, `Sailing to ${place}…`);
}
