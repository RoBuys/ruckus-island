import * as THREE from 'three';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { MONK_CHAR, MONKS } from '../characters';
import { ECHO_RULES, flyerHotspot, flyerPost, lectern } from '../lore';
import { bunting, crag, pottedPlant } from '../dressing';
import { boatHotspot, crumb, crumbSpot, DAY, island, ISLAND_CAMERA, ISLAND_WALK, pieceFound, recolor } from '../sets';

const WORDS = ['jarOpen', 'jarDoor', 'jarNow'];

/** Echo Reef: three deaf monks who think they are one, and a door that opens to the right words, in order. */
export const echo: Scene = {
  id: 'echo',
  title: 'Echo Reef',
  camera: ISLAND_CAMERA,
  walkArea: ISLAND_WALK,

  build(rt) {
    island(rt, { ...DAY, sunAzimuth: 100, hemiSky: 0xb0d8ff, fog: 0xc0e0e8 }, { sand: 0xd0b888, palms: [[-6, 0, -6.5]], rocks: [[-8.6, 0, -3.4], [3.2, 0, -7.2]], seed: 7, avoid: [[6, 1, 3]] })
    // The monks' prayer flags, strung from the cliff to a pole, and their lanterns
    rt.cylinder(0.05, 0.06, 3.2, [-7.6, 1.6, -1.8], rt.mat(0x6a4426), { segments: 6 });
    rt.cylinder(0.05, 0.06, 3.2, [-1.6, 1.6, -5.2], rt.mat(0x6a4426), { segments: 6 });
    bunting(rt, [-7.6, 3.1, -1.8], [-1.6, 3.1, -5.2], [0x3a6ac8, 0xf4f0e0, 0xc83a3a, 0x3a9a5a, 0xf0c040], 0.5);
    bunting(rt, [-1.6, 3.1, -5.2], [5.2, 3.6, -4.4], [0x3a6ac8, 0xf4f0e0, 0xc83a3a, 0x3a9a5a, 0xf0c040], 0.7);
    pottedPlant(rt, [-2.6, 0, -4.4], 1.1, 0x6a6a72);

    // Temple with a great stone door
    const stone = rt.mat(0xb8a888, { roughness: 1 });
    const temple = new THREE.Group();
    rt.box([6, 4.4, 2.4], [0, 2.2, 0], stone, { parent: temple });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.8, 4), rt.mat(0x8a5a2a, { flatShading: true }));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.55);
    roof.position.y = 5.3;
    temple.add(roof);
    // Columns either side of the door, and steps up to it
    for (const x of [-1.7, 1.7]) {
      rt.cylinder(0.28, 0.32, 3.6, [x, 1.8, 1.4], stone, { parent: temple, segments: 12 });
      rt.box([0.8, 0.25, 0.8], [x, 3.7, 1.4], stone, { parent: temple });
      rt.box([0.8, 0.2, 0.8], [x, 0.1, 1.4], stone, { parent: temple });
    }
    rt.box([5.2, 0.3, 0.4], [0, 3.95, 1.4], stone, { parent: temple });
    for (let i = 0; i < 2; i++) rt.box([3.2 - i * 0.4, 0.14, 0.5], [0, 0.07 + i * 0.14, 1.45 - i * 0.2], rt.mat(0xa89878, { roughness: 1 }), { parent: temple });
    temple.position.set(0.6, 0, -6.2);
    rt.add(temple);
    const door = rt.box([1.8, 2.8, 0.2], [0.6, 1.4, -4.9], rt.mat(0x7a6a50, { roughness: 1 }));
    rt.tag('door', door);
    rt.sign(['OPEN  ·  DOOR  ·  NOW', '(in that order)'], 2.6, [0.6, 3.4, -4.95], { bg: '#5a4a30', fg: '#f0d890' });
    rt.pointLight(0xffc070, 4, 6, [0.6, 1.6, -5.6], { glow: 0.4 });

    // Inside: the ink pad on an altar, seen through the open door
    rt.box([0.8, 0.8, 0.6], [0.6, 0.4, -5.6], stone);
    const pad = rt.box([0.5, 0.12, 0.35], [0.6, 0.86, -5.6], rt.mat(0x2a4aa8, { roughness: 0.9 }));
    rt.tag('inkpad', pad);

    // The echo cliff on the right
    const cliff = crag(rt, [7.6, 0.4, -4.8], [3.0, 4.6, 2.4], [0x7a7068, 0xa8987e], 3, 3);
    rt.tag('cliff', cliff);
    crag(rt, [5.0, 0.1, -3.2], [0.9, 0.7, 0.8], [0x8a8078, 0xa89a88], 5, 1);
    crag(rt, [10.0, 0.1, -2.4], [1.2, 1.0, 1.0], [0x8a8078, 0xa89a88], 8, 1);
    crag(rt, [9.0, 0.0, -1.6], [0.5, 0.4, 0.5], [0x8a8078, 0xa89a88], 11, 1);

    // The three monks, in a row, perfectly in step
    const monks = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const m = rt.actor(`monk${i}`, MONK_CHAR, { x: -4.6 + i * 0.9, z: -2.6 }, { x: 0, z: 6 });
      recolor(m, 0xe8902a);
      monks.add(m.root);
    }
    rt.add(monks);
    rt.tag('monks', monks);
    rt.onUpdate((_, t) => monks.children.forEach((m) => (m.position.y = Math.abs(Math.sin(t * 1.5)) * 0.05)));

    // Shelf with jars and an offering bowl
    rt.box([1.6, 0.08, 0.5], [3.6, 0.9, -3.4], rt.mat(0x6a4426));
    for (const x of [-0.6, 0.6]) rt.box([0.08, 0.9, 0.5], [3.6 + x, 0.45, -3.4], rt.mat(0x3a2414));
    const jars = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.28, 16), new THREE.MeshPhysicalMaterial({ color: 0xd8f0e8, roughness: 0.1, transmission: 0.6, thickness: 0.1 }));
      jar.position.set(i * 0.26, 0, 0);
      jars.add(jar);
    }
    jars.position.set(3.0, 1.08, -3.4);
    rt.add(jars);
    rt.tag('jars', jars);
    const bowl = new THREE.Group();
    rt.cylinder(0.22, 0.12, 0.12, [0, 0, 0], rt.mat(0x8a4a2a), { parent: bowl });
    for (let i = 0; i < 3; i++) rt.cylinder(0.07, 0.07, 0.03, [(i - 1) * 0.09, 0.08, 0], rt.mat(0xf0e8d0), { parent: bowl });
    bowl.position.set(4.1, 1.0, -3.4);
    rt.add(bowl);
    rt.tag('offerings', bowl);

    crumb(rt, 'crumbE1', [-2.0, 0, 3.4]);
    flyerPost(rt, [-6.2, 0, 3.0]);
    lectern(rt, [-5.4, 0, -0.6], 0x8a5020);
    crumb(rt, 'crumbE2', [6.4, 0, 2.0]);
  },

  update(g, rt) {
    const door = rt.get('door');
    if (door) door.position.y = g.flags.echoDoorOpen ? 4.3 : 1.4;
    const pad = rt.get('inkpad');
    if (pad) pad.visible = !g.flags.gotInkpad;
    const jars = rt.get('jars');
    if (jars) jars.visible = !g.flags.tookJars;
    const bowl = rt.get('offerings');
    if (bowl) bowl.visible = !g.flags.tookRiceCake;
  },

  onEnter: async (g) => {
    if (g.flags.visitedEcho) return;
    g.flags.visitedEcho = true;
    await g.sayAs(MONKS, 'WE ARE ONE. ONE IS WELCOME. ONE CANNOT HEAR YOU.');
  },

  hotspots: [
    {
      id: 'monks',
      name: 'monks',
      walkTo: { x: -3.7, z: -1.2 },
      verbs: {
        look: (g) => g.say('Three monks. They are deaf, they move in perfect unison, and they are convinced they are one monk.'),
        talk: async (g) => {
          await g.say('Excuse me! Could you open the door?');
          await g.sayAs(MONKS, 'ONE SEES YOUR MOUTH MOVE. ONE APPROVES. ONE HEARS NOTHING.');
        },
      },
      useWith: {
        quill: async (g) => {
          if (g.flags.monksShouted) return g.say("They've said their words. The cliff remembers them. Echoes keep for ages in this air.");
          await g.narrate('Quill steps forward and mimes. A door. Opening. Now. Three times, with feeling.');
          await g.sayAs(MONKS, 'ONE UNDERSTANDS! ONE SHALL SAY THE SACRED WORDS!');
          await g.sayAs(MONKS, 'OPEN! DOOR! NOW!');
          await g.narrate('The words bounce off the cliff and hang in the air: ...open... door... now... open... door... now...');
          await g.sayAs(MONKS, 'ONE IS EXHAUSTED. ONE WILL NOW BE SILENT FOR A DECADE.');
          g.flags.monksShouted = true;
          await g.say('The echo is still going! I need something to catch it in.');
        },
      },
    },
    {
      id: 'cliff',
      name: 'echo cliff',
      box: { center: [7.6, 2.2, -4.6], size: [5, 4.4, 4] },
      walkTo: { x: 6.6, z: -1.2 },
      verbs: {
        look: (g) => (g.flags.monksShouted ? g.say('The cliff is still murmuring: ...open... door... now...') : g.say('A great hollow cliff. Everything said near it comes back. Like a bad debt.')),
        talk: (g) => shoutAtCliff(g),
      },
      useWith: {
        jars: async (g) => {
          if (!g.flags.monksShouted) return g.say("I hold out a jar. I catch my own sigh. Not useful. I need the monks' sacred words in the air first.");
          g.removeItem('jars');
          for (const w of WORDS) g.addItem(w);
          await g.say("Pop... pop... pop. Three jars, three echoes. 'OPEN', 'DOOR' and 'NOW', corked and labelled.");
        },
      },
    },
    {
      id: 'jars',
      name: 'empty jars',
      walkTo: { x: 3.2, z: -1.4 },
      visible: (g) => !g.flags.tookJars,
      verbs: {
        look: (g) => g.say('Three empty jars. Excellent acoustics.'),
        pickup: async (g) => {
          g.flags.tookJars = true;
          g.addItem('jars');
          await g.sayAs(MONKS, 'ONE SEES YOU TAKE THE JARS. ONE DOES NOT MIND. ONE IS VERY RELAXED.');
        },
      },
    },
    {
      id: 'offerings',
      name: 'offering bowl',
      walkTo: { x: 4.1, z: -1.4 },
      visible: (g) => !g.flags.tookRiceCake,
      verbs: {
        look: (g) => g.say('An offering bowl with rice cakes. For the gods, or for whoever is hungriest.'),
        pickup: async (g) => {
          g.flags.tookRiceCake = true;
          g.addItem('ricecake');
          await g.say("I take a rice cake. The gods won't mind. They're probably on a diet.");
        },
      },
    },
    {
      id: 'door',
      name: 'temple door',
      walkTo: { x: 0.6, z: -1.4 },
      visible: (g) => !g.flags.echoDoorOpen,
      verbs: {
        look: (g) =>
          g.flags.echoDoorOpen
            ? g.say('The door is open. The ink pad rests on the altar inside.')
            : g.say("A stone door. Carved: 'OPEN · DOOR · NOW (in that order)'. It has no handle, only ears."),
        open: (g) => (g.flags.echoDoorOpen ? g.say("It's open.") : g.say("I push. I say 'open'. It wants it said properly. By a choir, ideally.")),
        talk: (g) => g.say("Open, door, now! ...Nothing. My voice isn't sacred enough. It's barely legal."),
      },
      useWith: Object.fromEntries(WORDS.map((w) => [w, (g: Game) => uncork(g, w)])),
    },
    {
      id: 'inkpad',
      name: 'ink pad',
      box: { center: [0.6, 1.0, -4.8], size: [1.0, 0.8, 0.6] },
      walkTo: { x: 0.6, z: -1.6 },
      visible: (g) => !!g.flags.echoDoorOpen && !g.flags.gotInkpad,
      verbs: {
        look: (g) => g.say('The ink pad of the Great Stamp. The monks have been using it as a meditation cushion.'),
        pickup: async (g) => {
          g.addItem('inkpad');
          await g.sayAs(MONKS, 'ONE GIVES THE CUSHION. ONE WILL SIT ON THE FLOOR. ONE IS ENLIGHTENED ANYWAY.');
          await pieceFound(g, 'gotInkpad');
        },
      },
    },
    flyerHotspot('echo', [-6.2, 0, 3.0]),
    {
      id: 'lectern',
      name: 'rule book',
      box: { center: [-5.4, 0.8, -0.6], size: [0.9, 1.4, 0.8] },
      walkTo: { x: -5.0, z: 0.6 },
      verbs: {
        look: (g) => g.say('A lectern with a big book on it: the rules of the monks. It is open at "Rule 1".'),
        open: (g) => g.readDocument('The Rule of the Order of the Echo', ECHO_RULES).then(() => undefined),
        pickup: (g) => g.say('Stealing from monks? On an island where everything I say comes back to me? No.'),
      },
    },
    boatHotspot(),
    crumbSpot('crumbE1', [-2.0, 0, 3.4]),
    crumbSpot('crumbE2', [6.4, 0, 2.0]),
  ],
};

async function uncork(g: Game, word: string) {
  if (g.flags.echoDoorOpen) return g.say("It's already open.");
  const done = WORDS.filter((w) => g.flags[`echo:${w}`]).length;
  const label = word.replace('jar', '').toUpperCase();
  if (WORDS[done] !== word) {
    for (const w of WORDS) g.flags[`echo:${w}`] = false;
    await g.say(`*pop* "...${label}..."`);
    await g.say('The door rumbles, offended. Wrong order. I quickly cork the echo back up. Start again.');
    return;
  }
  g.flags[`echo:${word}`] = true;
  await g.say(`*pop* "...${label}... ${label.toLowerCase()}..."`);
  if (done + 1 < WORDS.length) {
    await g.say('The door hums. So far so good.');
    return;
  }
  for (const w of WORDS) g.removeItem(w);
  g.flags.echoDoorOpen = true;
  await g.narrate('OPEN... DOOR... NOW... The stone door grinds upwards.');
}

/** The cliff answers back. Rudely. */
async function shoutAtCliff(g: Game) {
  const pick = await g.choose(['"HELLO!"', '"IS ANYONE THERE?"', '"I\'M ALIVE!"', 'Say nothing']);
  if (pick === 0) {
    await g.say('HELLO!');
    await g.say('...hello... hello... yellow... jello... that was rude... rude...');
  } else if (pick === 1) {
    await g.say('IS ANYONE THERE?');
    await g.say('...there... where... nowhere... mind your own business... business...');
  } else if (pick === 2) {
    await g.say("I'M ALIVE!");
    await g.say('...alive... a live... a lie... a lie... a lie...');
    await g.say('Even the cliff has doubts.');
  }
}
