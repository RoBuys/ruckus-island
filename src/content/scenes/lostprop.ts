import * as THREE from 'three';
import type { Scene } from '../../engine/types';
import { LOSTCLERK, LOSTCLERK_CHAR } from '../characters';
import type { Game } from '../../engine/game';
import { flyerHotspot, flyerPost, lectern, LOST_REGISTER } from '../lore';
import { bunting, suitcase, umbrella } from '../dressing';
import { boatHotspot, crumb, crumbSpot, DAY, hut, island, ISLAND_CAMERA, ISLAND_WALK, pieceFound } from '../sets';

/** Lost Property Atoll: everything anyone ever lost, including the oath of the Great Stamp (on an odd sock). */
export const lostprop: Scene = {
  id: 'lostprop',
  title: 'Lost Property Atoll',
  camera: ISLAND_CAMERA,
  walkArea: ISLAND_WALK,

  build(rt) {
    island(rt, { ...DAY, sunAzimuth: 160 }, { palms: [[8, 0, -3.6], [-6.8, 0, -5]], seed: 9 })
    // Lost things, everywhere
    umbrella(rt, [-7.8, 0, -1.6], 0xc83a5a, true, 0.4);
    umbrella(rt, [6.2, 0, -2.4], 0x3a5ac8, false, 1.1);
    umbrella(rt, [-2.8, 0, 2.6], 0x2a2a2a, false, -0.6);
    umbrella(rt, [9.0, 0, 0.8], 0xf0c040, true, -1.2);
    suitcase(rt, [-4.8, 0, -4.4], 0x8a4a2a, 0.3);
    suitcase(rt, [-4.6, 0.45, -4.3], 0x3a6a4a, 0.1, [0.55, 0.35, 0.22]);
    suitcase(rt, [5.2, 0, -4.6], 0x6a3a6a, -0.5);
    rt.cylinder(0.04, 0.05, 2.4, [-5.6, 1.2, -5.4], rt.mat(0x6a4426), { segments: 6 });
    rt.cylinder(0.04, 0.05, 2.4, [-2.6, 1.2, -6.6], rt.mat(0x6a4426), { segments: 6 });
    // A washing line of lost socks
    bunting(rt, [-5.6, 2.2, -5.4], [-2.6, 2.2, -6.6], [0xe8e0d0, 0xc83a3a, 0x3a6ac8, 0x9a9a9a, 0x3a9a5a], 0.4);;
    hut(rt, [0.4, 0, -6.4], { w: 7, d: 3, h: 3.4, wall: 0xd8e0e8, roof: 0x4a6a8a });
    rt.sign(['LOST PROPERTY', 'Est. since things got lost'], 3.4, [0.4, 2.9, -4.85], { bg: '#2c4e70', fg: '#f4ecd8', border: '#d4af37' });

    // Counter and clerk
    rt.box([3, 1.1, 0.7], [0.4, 0.55, -3.8], rt.mat(0x6a4426));
    rt.actor('lostclerk', LOSTCLERK_CHAR, { x: 0.4, z: -4.5 }, { x: 0, z: 6 });

    // Mountains of lost things: umbrellas, hats, boots, single gloves
    const pile = new THREE.Group();
    const colors = [0xc83a2a, 0x3a6ac8, 0xe8c83a, 0x3aa86a, 0x8a3ac8, 0xf0f0f0, 0x2a2a2a];
    for (let i = 0; i < 60; i++) {
      const c = colors[i % colors.length];
      const shape = i % 3 === 0 ? new THREE.ConeGeometry(0.25, 0.3, 8) : i % 3 === 1 ? new THREE.BoxGeometry(0.35, 0.2, 0.25) : new THREE.SphereGeometry(0.18, 8, 6);
      const m = new THREE.Mesh(shape, rt.mat(c, { roughness: 0.8 }));
      const a = i * 2.4;
      const r = Math.sqrt(i / 60) * 1.6;
      m.position.set(Math.cos(a) * r, 1.3 - r * 0.75 + Math.random() * 0.15, Math.sin(a) * r * 0.6);
      m.rotation.set(i, i * 1.3, i * 0.7);
      m.castShadow = true;
      pile.add(m);
    }
    pile.position.set(5.2, 0, -3.0);
    rt.add(pile);
    rt.tag('pile', pile);

    // Shelf with a lunchbox
    rt.box([1.6, 0.08, 0.5], [-3.8, 1.0, -3.6], rt.mat(0x6a4426));
    for (const x of [-0.7, 0.7]) rt.box([0.08, 1.0, 0.5], [-3.8 + x, 0.5, -3.6], rt.mat(0x3a2414));
    const lunchbox = rt.box([0.4, 0.25, 0.28], [-4.1, 1.17, -3.6], rt.mat(0xc8382a));
    rt.tag('lunchbox', lunchbox);
    rt.sign(['Lost 1962'], 0.5, [-4.1, 1.42, -3.45], { bg: '#f4efe0', fg: '#2a1a10' });

    crumb(rt, 'crumbL1', [-1.8, 0, 3.2]);
    flyerPost(rt, [7.6, 0, 3.0]);
    lectern(rt, [-6.0, 0, 0.4]);
    crumb(rt, 'crumbL2', [3.2, 0, 1.4]);
  },

  update(g, rt) {
    const lb = rt.get('lunchbox');
    if (lb) lb.visible = !g.flags.tookLunchbox;
  },

  onEnter: async (g) => {
    if (g.flags.visitedLost) return;
    g.flags.visitedLost = true;
    await g.say('Lost Property Atoll. Everything anyone has ever lost ends up here. Odd socks, umbrellas, keys, tempers.');
  },

  hotspots: [
    {
      id: 'lostclerk',
      name: 'lost property clerk',
      walkTo: { x: 0.4, z: -2.6 },
      verbs: {
        look: (g) => g.say('The lost property clerk. He has the calm of a man who has found everything, but been thanked for nothing.'),
        talk: (g) =>
          g.dialogue('lostclerk', [
            {
              text: "I'm looking for an oath. The oath of the Great Stamp.",
              when: (g) => !g.flags.gotOath,
              run: async (g) => {
                await g.sayAs(LOSTCLERK, 'Item 1. One odd sock, with half an oath written inside. Lost a long time ago.');
                await g.sayAs(LOSTCLERK, 'Rules are rules: to claim lost property, present the matching item. The other sock.');
                await g.say('The other sock... where would anyone find the other half of an ancient sock?');
                g.flags.needSock = true;
              },
            },
            {
              text: 'Has anything of mine been handed in?',
              once: true,
              run: async (g) => {
                await g.sayAs(LOSTCLERK, 'Shortrope... yes. Your dignity. Ticket 4,012. Handed in the day you were declared dead.');
                await g.say('Wonderful! I claim it!');
                await g.sayAs(LOSTCLERK, 'Claiming fee: one dignity.');
                await g.say("...I see the problem. Keep it. It's safer with you.");
              },
            },
            {
              text: 'Any disguises? Something old-fashioned?',
              when: (g) => !g.has('moustache') && !g.flags.gotMoustache,
              run: async (g) => {
                await g.sayAs(LOSTCLERK, 'One fake moustache, lost in 1887 at a masked ball. Owner never came back. Probably didn\'t recognise himself.');
                g.flags.gotMoustache = true;
                g.addItem('moustache');
                await g.say('A moustache from 1887. Very distinguished. Very... queue-friendly.');
              },
            },
            {
              text: 'Any parrot feathers?',
              when: (g) => !!g.flags.knowsTherapy && !g.flags.gotFeather,
              run: async (g) => {
                await g.sayAs(LOSTCLERK, 'Feathers, feathers... one parrot feather, lost by a parrot, in a sneeze. Here.');
                g.flags.gotFeather = true;
                g.addItem('feather');
                await g.say('Ah... ah... not now, nose.');
              },
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(LOSTCLERK, "Goodbye. If you lose yourself, I'll keep you on the shelf.");
                return 'exit';
              },
            },
          ]),
      },
      giveWith: {
        sock: async (g) => {
          g.removeItem('sock');
          await g.sayAs(LOSTCLERK, 'Hmm. Same wool. Same hole. Same smell, unfortunately. A match!');
          await g.sayAs(LOSTCLERK, 'Put together, the two halves read... the oath of the Great Stamp. Item 1 is yours. Sign here.');
          await g.say('The whole oath. On a pair of socks. I wore half of it to my own funeral.');
          g.addItem('oath');
          await pieceFound(g, 'gotOath');
        },
      },
    },
    {
      id: 'pile',
      name: 'pile of lost things',
      walkTo: { x: 4.2, z: -1.2 },
      verbs: {
        look: (g) => g.say('Umbrellas, single gloves, a lot of hats. Somewhere in there, my youth.'),
        pickup: (g) => g.sayAs(LOSTCLERK, "Hands off the pile! It's in a very delicate order. Nobody knows which."),
      },
    },
    {
      id: 'lunchbox',
      name: 'lunchbox',
      walkTo: { x: -3.8, z: -1.6 },
      visible: (g) => !g.flags.tookLunchbox,
      verbs: {
        look: (g) => g.say('A red lunchbox. "Lost 1962". The sandwich inside has achieved sentience.'),
        pickup: async (g) => {
          g.flags.tookLunchbox = true;
          g.addItem('lunchbox');
          await g.sayAs(LOSTCLERK, "Take it, please. It's started leaving on its own.");
        },
      },
    },
    flyerHotspot('lostprop', [7.6, 0, 3.0]),
    {
      id: 'register',
      name: 'register of lost things',
      box: { center: [-6.0, 0.8, 0.4], size: [0.9, 1.4, 0.8] },
      walkTo: { x: -5.6, z: 1.6 },
      verbs: {
        look: (g) => g.say('The register of lost things. Thousands of pages. Every one of them sad, in a very orderly way.'),
        open: (g) => readRegister(g),
        pickup: (g) => g.sayAs(LOSTCLERK, "The register stays on its stand. If it got lost, where would we write it down?"),
      },
    },
    boatHotspot(),
    crumbSpot('crumbL1', [-1.8, 0, 3.2]),
    crumbSpot('crumbL2', [3.2, 0, 1.4]),
  ],
};

async function readRegister(g: Game) {
  const read = await g.readDocument('Register of lost things', LOST_REGISTER);
  if (read && !g.flags.readRegister) {
    g.flags.readRegister = true;
    await g.say("My honeymoon's in here. 'Slightly used'. I won't tell Ysaline.");
    await g.sayAs(LOSTCLERK, "And Mr Smarm's conscience. Nobody's ever come for it. I dust it on Sundays.");
  }
}
