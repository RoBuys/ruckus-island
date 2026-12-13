import * as THREE from 'three';
import { plasterTexture, tilesTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { MORVAN, MORVAN_CHAR, THISTLE, THISTLE_CHAR } from '../characters';
import { lantern } from '../props';
import { crumb, crumbSpot, DUSK, ghostify, hut, seaAndSky } from '../sets';
import { room } from './tavern';
import { fence, flowers, grassTexture, trim } from '../dressing';

/** Act V, part 1: the Corridor of Small Print, beneath the volcano. */
export const archive: Scene = {
  id: 'archive',
  title: 'Corridor of Small Print',
  camera: { position: [0, 3.0, 9.4], target: [0, 1.4, -1], fov: 46, follow: 0.25 },
  walkArea: [
    { x: -5.6, z: -1.0 },
    { x: 5.6, z: -1.0 },
    { x: 5.6, z: 3.4 },
    { x: -5.6, z: 3.4 },
  ],

  build(rt) {
    rt.interior({ background: 0x0a0604, ambient: 0x8a6a50, ambientIntensity: 0.45, exposure: 1.1 });
    room(rt, {
      width: 12,
      depth: 9,
      height: 4.2,
      floor: new THREE.MeshStandardMaterial({ map: tilesTexture('#3a2a22', '#2a1e18', [6, 4]), roughness: 0.9 }),
      wall: new THREE.MeshStandardMaterial({ map: plasterTexture('#4a3428', [3, 1]), roughness: 1 }),
    });
    trim(rt, { width: 12, depth: 9, height: 4.2 }, 0x2a1a10);
    // A wall of small print, top to bottom
    const lines: string[] = [];
    for (let i = 0; i < 14; i++) lines.push('*subject to terms · not valid on weekdays · conditions apply · see overleaf · void where read ·');
    const print = rt.sign(lines, 9, [0, 2.2, -3.94], { bg: '#e8dcc0', fg: '#3a2a1a' });
    rt.tag('smallprint', print);
    // The tiny gap at the bottom
    const gap = rt.box([0.5, 0.5, 0.1], [0.4, 0.25, -3.9], new THREE.MeshStandardMaterial({ color: 0x000000 }));
    rt.tag('gap', gap);
    rt.pointLight(0xff7a30, 5, 9, [-3, 0.4, -2], { flicker: true, glow: 0.2 });
    lantern(rt, [3, 3.2, -1], 6, true);
    // Back to the boat (left)
    const door = rt.box([0.14, 2.6, 1.4], [-5.95, 1.3, 2.0], rt.mat(0x3a2414));
    rt.tag('exit', door);
  },

  onEnter: async (g) => {
    if (g.flags.archiveIntro) return;
    g.flags.archiveIntro = true;
    await g.say('The Archive of Unread Things. The air smells of footnotes. The only way on is a gap at the bottom of a wall of small print.');
  },

  hotspots: [
    {
      id: 'smallprint',
      name: 'wall of small print',
      walkTo: { x: 0, z: -0.8 },
      verbs: {
        look: (g) => g.say("Small print, floor to ceiling. 'Conditions apply'. 'Void where read'. Nobody has ever read this far up."),
        talk: (g) => g.say('I could read it all, but the gap is what interests me.'),
      },
    },
    {
      id: 'gap',
      name: 'tiny gap',
      walkTo: { x: 0.4, z: -0.8 },
      verbs: {
        look: (g) => g.say('A gap at the bottom of the wall, half a metre high. The size of an asterisk. Something beyond is glowing.'),
        walk: (g) => crawl(g),
        use: (g) => crawl(g),
        open: (g) => crawl(g),
      },
    },
    {
      id: 'exit',
      name: 'way back to the boat',
      walkTo: { x: -5.4, z: 2.0 },
      verbs: { walk: (g) => g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 }), look: (g) => g.say('The way back to the Second Wind.') },
    },
  ],
};

async function crawl(g: Game) {
  if (!g.flags.shrunk || (g.actor('hero')?.root.scale.x ?? 1) > 0.6) {
    g.flags.shrunk = false;
    await g.say("I'm too big. Not in a vain way. In a 'my head won't fit' way. I need to feel very, very small.");
    if (!g.has('decaf')) await g.say("Quibble's decaf would do it. It's at the Bureau.");
    return;
  }
  await g.narrate('A very small Barnaby squeezes through the gap, between two asterisks.');
  await g.goto('banners', { x: -4.6, z: 2.4 }, { x: 0, z: 0 });
}

/** Act V, part 2: the Hall of Cookie Banners. The exit is a tiny grey word. */
export const banners: Scene = {
  id: 'banners',
  title: 'Hall of Cookie Banners',
  camera: { position: [0, 3.2, 9.6], target: [0, 1.7, -1], fov: 48, follow: 0.25 },
  walkArea: [
    { x: -5.6, z: -1.0 },
    { x: 5.6, z: -1.0 },
    { x: 5.6, z: 3.4 },
    { x: -5.6, z: 3.4 },
  ],

  build(rt) {
    rt.interior({ background: 0x080a10, ambient: 0xc8d0e8, ambientIntensity: 0.7, exposure: 1.0 });
    room(rt, {
      width: 12,
      depth: 9,
      height: 4.6,
      floor: new THREE.MeshStandardMaterial({ map: tilesTexture('#2a2e3a', '#22252e', [6, 4]), roughness: 0.6 }),
      wall: new THREE.MeshStandardMaterial({ color: 0x1a1e28, roughness: 0.9 }),
    });
    trim(rt, { width: 12, depth: 9, height: 4.6 }, 0x2a2a3a);
    // Giant banners
    rt.sign(['WE VALUE YOUR PRIVACY', 'We and our 4,012 partners would like to', 'store cookies on your soul.'], 6.6, [0, 3.0, -3.94], {
      bg: '#ffffff',
      fg: '#1a1a2a',
      border: '#3a6ae8',
    });
    const accept = rt.box([3.2, 0.9, 0.2], [-1.4, 1.2, -3.8], rt.mat(0x3ac86a, { emissive: 0x0a4a1a }));
    rt.tag('accept', accept);
    rt.sign(['ACCEPT ALL'], 2.6, [-1.4, 1.2, -3.68], { bg: '#3ac86a', fg: '#ffffff' });
    const manage = rt.box([1.8, 0.6, 0.2], [2.4, 1.2, -3.8], rt.mat(0x3a6ae8, { emissive: 0x0a1a4a }));
    rt.tag('manage', manage);
    rt.sign(['MANAGE PREFERENCES'], 1.6, [2.4, 1.2, -3.68], { bg: '#3a6ae8', fg: '#ffffff' });
    // The tiny grey word, in the bottom corner
    const word = rt.sign(['leave'], 0.22, [4.5, 0.25, -3.9], { bg: '#ffffff', fg: '#b8b8b8' });
    rt.tag('leaveWord', word);
    // Side banners
    for (const side of [-1, 1]) {
      const b = rt.sign(['ACCEPT ALL?', 'Are you sure?', 'Really sure?'], 3, [side * 5.94, 2.4, -0.6], { bg: '#ffffff', fg: '#1a1a2a', border: '#3ac86a' });
      b.rotation.y = -side * (Math.PI / 2);
    }
    for (const x of [-3, 3]) rt.pointLight(0xe8f0ff, 8, 10, [x, 4.0, 0], { glow: 0.3, shadow: x < 0 });

    crumb(rt, 'crumbX1', [-3.6, 0, 3.0]);
    crumb(rt, 'crumbX2', [3.0, 0, 0.4]);
  },

  onEnter: async (g) => {
    if (g.flags.bannersIntro) return;
    g.flags.bannersIntro = true;
    await g.say('The decaf wore off. Normal size again. And now... the Hall of Cookie Banners. Where the brave go to click "accept".');
  },

  hotspots: [
    {
      id: 'accept',
      name: 'ACCEPT ALL button',
      walkTo: { x: -1.4, z: -0.8 },
      verbs: {
        look: (g) => g.say('A big, friendly, green ACCEPT ALL button. It wants me so much.'),
        use: (g) => acceptAll(g),
        pickup: (g) => acceptAll(g),
      },
    },
    {
      id: 'manage',
      name: 'MANAGE PREFERENCES button',
      walkTo: { x: 2.4, z: -0.8 },
      verbs: {
        look: (g) => g.say('MANAGE PREFERENCES. Smaller. Bluer. Sadder.'),
        use: async (g) => {
          await g.readDocument('Manage your preferences', [
            'Strictly necessary cookies: ON (cannot be disabled)\n\nFunctional cookies: ON\n\nAnalytical cookies: ON\n\nCookies that remember your grandmother: ON',
            'Legitimate interest: 4,012 partners.\n\nTo object to each one, please write to each one, by post, in triplicate.',
            'Thank you for managing your preferences.\n\nYour preferences have been set to: ACCEPT ALL.',
          ]);
          await g.say('That was a trap with a scroll bar.');
        },
      },
    },
    {
      id: 'leaveWord',
      name: 'tiny grey word',
      box: { center: [4.5, 0.25, -3.85], size: [0.6, 0.4, 0.4] },
      walkTo: { x: 4.5, z: -0.8 },
      verbs: {
        look: (g) => g.say("In the bottom corner, in light grey on white, a tiny word: 'leave'. They really hoped nobody would see it."),
        use: (g) => leaveHall(g),
        walk: (g) => leaveHall(g),
        open: (g) => leaveHall(g),
      },
    },
    crumbSpot('crumbX1', [-3.6, 0, 3.0]),
    crumbSpot('crumbX2', [3.0, 0, 0.4]),
  ],
};

async function acceptAll(g: Game) {
  await g.narrate('Barnaby presses ACCEPT ALL. 4,012 partners cheer. A small cake is stored on his soul.');
  await g.say("I feel... tracked. And still here. That button doesn't lead anywhere. It never does.");
}

async function leaveHall(g: Game) {
  await g.say("I press the tiny grey 'leave'. It resists. It has never been pressed before.");
  await g.narrate('...click.\n\nThe banners fold away like deckchairs. Behind them: a memory.');
  await g.goto('memory', { x: -4.6, z: 2.4 }, { x: 0, z: 0 });
}

/** Act V, part 3: Morvan's memory. The Great Stamp was made to win a quarrel about a hedge. */
export const memory: Scene = {
  id: 'memory',
  title: "Morvan's memory",
  camera: { position: [0, 4, 12.5], target: [0, 1.4, -2], fov: 46, follow: 0.3 },
  walkArea: [
    { x: -7.6, z: -1.2 },
    { x: 7.6, z: -1.2 },
    { x: 7.6, z: 3.6 },
    { x: -7.6, z: 3.6 },
  ],

  build(rt) {
    seaAndSky(rt, { ...DUSK, sunElevation: 18, fog: 0xd8c8e0, fogDensity: 0.006, exposure: 0.9, sunColor: 0xfff0d8, hemiIntensity: 1.2 }, [-12, 12, -10, 8]);
    // A memory: soft, hazy and a little faded at the edges
    rt.grade = { contrast: 0.04, saturation: 0.9, vignette: 0.5, tint: [1.06, 1.0, 1.06] };
    rt.bloom = { strength: 0.25, threshold: 1.1 };
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ map: grassTexture(0x7aaa5a, 60), roughness: 1 }));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.z = -60;
    lawn.receiveShadow = true;
    rt.add(lawn);
    // Two cottages: Morvan's by his forge, Thistle's among her flowers
    hut(rt, [-6.4, 0, -8.6], { w: 4.4, d: 3.2, wall: 0xd8d0c0, roof: 0x5a5a6a });
    hut(rt, [6.4, 0, -8.6], { w: 4.4, d: 3.2, wall: 0xf0e0c8, roof: 0xb86a4a });
    flowers(rt, [4.6, 0, -4.8], [4.4, 1.8], 70, [0xf08ac0, 0xffffff, 0xf0d040, 0xc06ad0], 21);
    flowers(rt, [6.8, 0, -6.6], [3.6, 1.2], 40, [0xf05a5a, 0xffffff, 0xf0d040], 22);
    fence(rt, [2.4, 0, -6.9], [9.8, 0, -6.9]);
    fence(rt, [-9.8, 0, -6.9], [-2.4, 0, -6.9], 0x8a7a6a);
    rt.particles([0, 0.5, -2], { count: 80, spread: [18, 4, 10], color: 0xfff0c8, size: 0.08, rise: 0.08, life: 9, additive: true });

    // The hedge between the two gardens
    const hedge = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), rt.mat(0x2e6a2e, { roughness: 1 }));
      b.position.set(0, 1.1 + (i % 2) * 0.3, -6 + i * 0.75);
      b.scale.set(0.8, 1.6, 1);
      b.castShadow = true;
      hedge.add(b);
    }
    hedge.position.set(0, 0, 0);
    rt.add(hedge);
    rt.tag('hedge', hedge);
    // The trimmed hedge: an arch
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.4, 10, 24, Math.PI), rt.mat(0x2e6a2e, { roughness: 1 }));
    arch.position.set(0, 0.2, -3.2);
    arch.rotation.y = Math.PI / 2;
    arch.castShadow = true;
    rt.add(arch);
    rt.tag('arch', arch);

    // The forge, on Morvan's side
    rt.box([1.4, 1.0, 1.2], [-4.6, 0.5, -3.2], rt.mat(0x4a4a4a, { roughness: 1 }));
    rt.particles([-4.6, 1.1, -3.2], { count: 30, spread: [0.4, 0.1, 0.3], color: 0xff7a30, size: 0.25, rise: 0.8, life: 1.2, additive: true });
    rt.pointLight(0xff8a40, 6, 7, [-4.6, 1.4, -3.0], { flicker: true, glow: 0.4 });
    const anvil = rt.box([0.6, 0.5, 0.3], [-3.0, 0.5, -2.6], rt.mat(0x2a2a2e, { metalness: 0.7 }));
    rt.tag('forge', anvil);

    const morvan = rt.actor('morvan', MORVAN_CHAR, { x: -2.2, z: -2.4 }, { x: 0, z: -3 });
    ghostify(morvan, 0xb0e0ff);
    const thistle = rt.actor('thistle', THISTLE_CHAR, { x: 2.2, z: -2.4 }, { x: 0, z: -3 });
    ghostify(thistle, 0xc8ffa8);
  },

  update(g, rt) {
    const hedge = rt.get('hedge');
    if (hedge) hedge.visible = !g.flags.hedgeSettled;
    const arch = rt.get('arch');
    if (arch) arch.visible = !!g.flags.hedgeSettled;
  },

  onEnter: async (g) => {
    if (g.flags.memoryIntro) return;
    g.flags.memoryIntro = true;
    await g.narrate("Morvan's memory. A summer evening, centuries ago. Two neighbours, one hedge, and a forge.");
    await g.sayAs(MORVAN, "THIRTY CENTIMETRES, Thistle! Your hedge is thirty centimetres on MY side!");
    await g.sayAs(THISTLE, "And your forge smokes on MY washing! The hedge stays!");
  },

  hotspots: [
    {
      id: 'hedge',
      name: 'hedge',
      box: { center: [0, 1.2, -3.6], size: [1.6, 2.6, 5.6] },
      walkTo: { x: 0.2, z: -0.6 },
      visible: (g) => !g.flags.hedgeSettled,
      verbs: { look: (g) => g.say('The hedge. The cause of everything. Four centuries of paperwork because of thirty centimetres of shrub.') },
      useWith: { scissors: (g) => trimHedge(g) },
    },
    {
      id: 'arch',
      name: 'hedge arch',
      box: { center: [0, 1.2, -3.2], size: [1.2, 2.6, 3.0] },
      walkTo: { x: 0.2, z: -0.6 },
      visible: (g) => !!g.flags.hedgeSettled,
      verbs: { look: (g) => g.say('A hedge arch. Half on each side. A gate between two gardens. Shared, at last.') },
    },
    {
      id: 'forge',
      name: 'forge',
      walkTo: { x: -3.0, z: -1.2 },
      verbs: {
        look: (g) => g.say('The forge where the Great Stamp was made. Morvan forged it to win the hedge quarrel: one stamp, and the boundary would be official.'),
      },
    },
    {
      id: 'morvan',
      name: 'young Morvan',
      walkTo: { x: -1.6, z: -0.8 },
      verbs: {
        look: (g) => g.say('Morvan the Pettifogger, younger, angrier, with more hair and less patience.'),
        talk: async (g) => {
          if (g.flags.hedgeSettled) {
            await g.sayAs(MORVAN, 'Thank you, stranger. Four hundred years of paperwork, solved by gardening.');
            return;
          }
          await g.sayAs(MORVAN, "This Stamp will make it official! The hedge is on my land! Once it's stamped, nobody can argue!");
          await g.say("Morvan, I've seen the future. Your Stamp ruins everyone. Your great-grandson uses it to sell islands.");
          await g.sayAs(MORVAN, "My great-grandson? Did he fill in his forms?");
          await g.say('Never.');
          await g.sayAs(MORVAN, '...I knew it. But the hedge, stranger! The HEDGE! Settle the hedge and I\'ll put the Stamp down.');
        },
      },
      giveWith: {
        greatStamp: (g) => g.sayAs(MORVAN, "Put that away! While this hedge stands, I won't release it. It obeys me. Only me. For now."),
      },
    },
    {
      id: 'thistle',
      name: 'Thistle',
      walkTo: { x: 1.8, z: -0.8 },
      verbs: {
        look: (g) => g.say("Thistle, the neighbour. He's holding a watering can like a sword."),
        talk: async (g) => {
          if (g.flags.hedgeSettled) {
            await g.sayAs(THISTLE, 'An arch! Morvan can come round for tea. Through the hedge. Like a civilised neighbour.');
            return;
          }
          await g.sayAs(THISTLE, "That hedge blocks my sun in the morning and his forge smokes in the afternoon. I want the hedge gone.");
          await g.sayAs(MORVAN, 'And I want the hedge MOVED.');
          await g.say("So one of you wants it gone and the other wants it elsewhere. What if it were... both? A bit of each?");
        },
      },
    },
  ],
};

async function trimHedge(g: Game) {
  await g.say("Meg's scissors. For herbs and arguments. This is both.");
  await g.narrate('Snip. Snip. Snip snip snip. Barnaby carves a great arch through the middle of the hedge: half on each side, and a way through.');
  g.flags.hedgeSettled = true;
  await g.sayAs(THISTLE, 'The sun! The morning sun, through the arch!');
  await g.sayAs(MORVAN, "And the smoke goes out the other side... It's... it's a shared hedge.");
  await g.sayAs(MORVAN, 'Four hundred years. Four hundred years of forms. For an arch.');
  await g.sayAs(MORVAN, "Very well. I release the Great Stamp. Let it obey whoever reads. Truly reads. Unlike my great-grandson.");
  g.flags.stampFree = true;
  g.flags.actVDone = true;
  await g.narrate('In Barnaby\'s pocket, the Great Stamp grows warm. It hums. It is awake.');
  await g.narrate("Act VI: the politeness duel\n\nTonight at midnight, in the square, Smarm signs the archipelago over to himself, with his copy of the Stamp. His copy is valid until midnight.\n\nSail home to Port Ruckus and walk to the square.");
  await g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 });
}

