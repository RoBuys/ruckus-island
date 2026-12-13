import * as THREE from 'three';
import { signTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { ALDO, CREPE, CREPE_CHAR, VILLAGER, VILLAGER_CHAR } from '../characters';
import { flyerHotspot, flyerPost, sundial } from '../lore';
import { chinOption } from '../quests';
import { bunting, flowers, pottedPlant } from '../dressing';
import { boatHotspot, crumb, crumbSpot, hut, island, ISLAND_CAMERA, ISLAND_WALK, NOON, pieceFound } from '../sets';

/** Noonday Isle: it is always noon and everyone is napping. The die of the Great Stamp is a crêpe griddle. */
export const noonday: Scene = {
  id: 'noonday',
  title: 'Noonday Isle',
  camera: ISLAND_CAMERA,
  walkArea: ISLAND_WALK,

  build(rt) {
    island(rt, NOON, { palms: [[8.2, 0, -4.5], [-3.6, 0, -7]], rocks: [[-6.5, 0, -5.5]], seed: 4, avoid: [[-4.2, -5.2, 2.6], [6.8, -6.4, 2.6], [1.8, -1.8, 1.6]] });
    // Flower beds and plants by the houses, bunting from the clock tower
    flowers(rt, [-4.2, 0, -3.1], [3.2, 0.5], 40, [0xf05a5a, 0xf0d040, 0xffffff, 0xf08ac0], 3);
    flowers(rt, [6.6, 0, -4.4], [2.6, 0.5], 30, [0xf0d040, 0xff8a3a, 0xffffff], 4);
    pottedPlant(rt, [-6.6, 0, -3.2], 1.1);
    pottedPlant(rt, [4.6, 0, -4.6], 1.0, 0x3a6ac8);
    bunting(rt, [1.8, 5.4, -1.8], [-4.2, 3.4, -3.6], undefined, 0.6);
    bunting(rt, [1.8, 5.4, -1.8], [6.8, 3.4, -4.6], undefined, 0.6);
    hut(rt, [-4.2, 0, -5.2], { wall: 0xf0d8b0, roof: 0xc86a3a });
    hut(rt, [6.8, 0, -6.4], { wall: 0xe8e0c8, roof: 0x8a5a3a, rotY: -0.3 });

    // The clock tower, stopped at noon, with a gong hanging under the clock
    const tower = new THREE.Group();
    rt.box([1.8, 6, 1.8], [0, 3, 0], rt.mat(0xd8c8a8, { roughness: 0.95 }), { parent: tower });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.6, 4), rt.mat(0x8a3a2a, { flatShading: true }));
    roof.position.y = 6.8;
    roof.rotation.y = Math.PI / 4;
    tower.add(roof);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), new THREE.MeshStandardMaterial({ map: signTexture(['XII'], { bg: '#f4efe0', fg: '#2a1a10' }).texture }));
    face.position.set(0, 4.9, 0.91);
    tower.add(face);
    tower.position.set(1.2, 0, -5.4);
    rt.add(tower);
    rt.tag('tower', tower);
    const gong = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 32), rt.mat(0xd4a838, { metalness: 0.9, roughness: 0.25 }));
    disc.rotation.x = Math.PI / 2;
    gong.add(disc);
    gong.position.set(1.2, 3.3, -4.4);
    rt.add(gong);
    rt.tag('gong', gong);

    // Crêpe stall with the griddle (the die)
    rt.box([2.2, 0.95, 0.9], [-1.4, 0.47, -2.6], rt.mat(0xc8a070));
    const griddle = new THREE.Group();
    rt.cylinder(0.4, 0.4, 0.05, [0, 0, 0], rt.mat(0x3a3a3a, { metalness: 0.8, roughness: 0.35 }), { parent: griddle });
    rt.cylinder(0.08, 0.1, 0.3, [0, -0.15, 0], rt.mat(0x3a3a3a), { parent: griddle });
    griddle.position.set(-1.6, 1.0, -2.5);
    rt.add(griddle);
    rt.tag('griddle', griddle);
    rt.sign(["CRÊPES", 'Open at noon (always)'], 1.8, [-1.4, 2.2, -3.05], { bg: '#f8e0a0', fg: '#7a3a1a' });
    const awning = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), new THREE.MeshStandardMaterial({ color: 0xe84a3a, side: THREE.DoubleSide }));
    awning.position.set(-1.4, 2.7, -2.4);
    awning.rotation.x = -1.1;
    rt.add(awning);

    const crepe = rt.actor('crepe', CREPE_CHAR, { x: -1.4, z: -3.5 }, { x: 0, z: 6 });
    crepe.pose('Duck', 0.5);
    for (const [x, z] of [[4.2, -1.6], [6.4, -0.4]]) {
      const v = rt.actor(x < 5 ? 'villager' : 'villager2', VILLAGER_CHAR, { x, z }, { x: 0, z: 6 });
      v.pose('Duck', 0.5);
    }

    crumb(rt, 'crumbN1', [-3.2, 0, 3.2]);
    flyerPost(rt, [7.6, 0, 3.0]);
    sundial(rt, [-5.8, 0, 0.8]);
    crumb(rt, 'crumbN2', [4.8, 0, 2.2]);
  },

  update(g, rt) {
    const gong = rt.get('gong');
    if (gong) {
      if (g.flags.noonAwake) {
        gong.position.set(2.6, 0.06, -3.2);
        gong.rotation.x = -Math.PI / 2;
      }
      gong.visible = !g.flags.tookGong;
    }
    for (const id of ['crepe', 'villager', 'villager2']) {
      const a = rt.actors.get(id);
      if (a && g.flags.noonAwake && !a.root.userData.awake) {
        a.root.userData.awake = true;
        a.release();
      }
    }
  },

  onEnter: async (g) => {
    if (g.flags.visitedNoon) return;
    g.flags.visitedNoon = true;
    await g.say("Noonday Isle. It's been noon here for eleven years. Everyone's having a nap. A permanent one. A siesta with tenure.");
  },

  hotspots: [
    {
      id: 'tower',
      name: 'clock tower',
      box: { center: [1.2, 3, -5.4], size: [2, 6, 2] },
      walkTo: { x: 1.2, z: -1.4 },
      verbs: {
        look: (g) =>
          g.flags.noonAwake
            ? g.say('The clock is ticking again. It says five past twelve. The island is furious about it.')
            : g.say('The clock tower. Stopped at noon. A gong hangs beneath the clock, jammed. As long as it never strikes, nobody wakes up.'),
        use: (g) => g.say('I could climb it. I could also not. I choose not.'),
      },
      useWith: {
        aldo: async (g) => {
          if (g.flags.noonAwake) return g.say('No need, the island is awake. Very awake. Too awake.');
          await g.sayAs(ALDO, 'A clock tower? Does it have feelings, Captain?');
          await g.say("Doc Wobble's note covers all masonry. It's in the small print.");
          await g.sayAs(ALDO, 'Then forgive me, tower. *sniff* FIRE!');
          await g.narrate('BOOM. The cannonball clips the clock. The hands spin. The gong drops, rolls, and strikes a rock.\n\nBONNNNNNG.');
          g.flags.noonAwake = true;
          await g.sayAs(VILLAGER, "WHAT TIME IS IT?! WHO DID THAT?! I WAS IN THE MIDDLE OF A NAP. FOR ELEVEN YEARS!");
          await g.sayAs(CREPE, 'MY CRÊPES! Who woke me in the middle of a crêpe?!');
        },
      },
    },
    {
      id: 'gong',
      name: 'gong',
      walkTo: { x: 1.4, z: -1.6 },
      visible: (g) => !g.flags.noonAwake,
      verbs: {
        look: (g) => g.say('A brass gong, jammed under the clock. As long as it never rings, nobody wakes up.'),
        pickup: (g) => g.say("It's three metres up. I'm one metre eighty. The maths isn't on my side."),
      },
    },
    {
      id: 'fallenGong',
      name: 'gong',
      box: { center: [2.6, 0.2, -3.2], size: [1.3, 0.4, 1.3] },
      walkTo: { x: 2.6, z: -1.6 },
      visible: (g) => !!g.flags.noonAwake && !g.flags.tookGong,
      verbs: {
        look: (g) => (g.flags.noonAwake ? g.say('The gong. Flat, heavy, heat-proof.') : g.say('A brass gong, jammed under the clock. Out of reach.')),
        pickup: async (g) => {
          if (!g.flags.noonAwake) return g.say("It's three metres up. I'm one metre eighty. The maths isn't on my side.");
          g.flags.tookGong = true;
          g.addItem('gong');
          await g.say('I take the gong. Nobody objects. Nobody wants it to ring ever again.');
        },
      },
    },
    {
      id: 'griddle',
      name: 'griddle',
      walkTo: { x: -1.6, z: -1.4 },
      verbs: {
        look: (g) =>
          g.flags.gotDie
            ? g.say('The gong, now a griddle. It sizzles with relief.')
            : g.say("A crêpe griddle, engraved backwards with tiny letters: 'CERTIFIED'... It's the die of the Great Stamp!"),
        pickup: (g) =>
          g.flags.gotDie
            ? g.say("That's her griddle now. Fair's fair.")
            : g.flags.noonAwake
              ? g.sayAs(CREPE, "Hands off my griddle! It's the only one on the island. Without it, no crêpes. Without crêpes, riots.")
              : g.say('She is asleep on the handle. Snoring into the batter.'),
      },
    },
    {
      id: 'crepe',
      name: 'crêpe maker',
      walkTo: { x: -0.4, z: -1.4 },
      verbs: {
        look: (g) =>
          g.flags.noonAwake
            ? g.say('The crêpe maker, wide awake and angrier than a burnt pancake.')
            : g.say('The crêpe maker, asleep at her stall. She snores in the shape of a crêpe.'),
        talk: (g) => (g.flags.noonAwake ? talkCrepe(g) : g.say('"Zzz... crêpe... zzz... one more minute... zzz."')),
      },
      giveWith: {
        gong: async (g) => {
          g.removeItem('gong');
          await g.sayAs(CREPE, 'A gong? Flat... heavy... heat-proof... It\'s a BETTER griddle! And it won\'t ring if I\'m cooking on it.');
          await g.sayAs(CREPE, 'Swap? Take the old one. It always wrote things on my crêpes. "CERTIFIED". Who wants a certified crêpe?');
          g.addItem('die');
          g.addItem('crepe');
          await g.sayAs(CREPE, "And a crêpe for your trouble. It's the last one cooked on the old griddle. It's legally binding.");
          await pieceFound(g, 'gotDie');
        },
      },
    },
    {
      id: 'villager',
      name: 'napping islander',
      walkTo: { x: 4.2, z: -0.4 },
      verbs: {
        look: (g) => g.say(g.flags.noonAwake ? 'An islander, glaring at the clock tower.' : 'An islander, napping on the sand. He has a tan in the shape of a hammock.'),
        talk: (g) =>
          g.flags.noonAwake
            ? g.sayAs(VILLAGER, "Eleven years of noon! Now I've got to do the afternoon! I don't even know how afternoons go!")
            : sleepTalk(g),
      },
    },
    flyerHotspot('noonday', [7.6, 0, 3.0]),
    {
      id: 'sundial',
      name: 'sundial',
      box: { center: [-5.8, 0.6, 0.8], size: [1.1, 1.2, 1.1] },
      walkTo: { x: -5.0, z: 1.8 },
      verbs: {
        look: (g) => g.say("A sundial. The shadow points straight down. It's been noon so long the sundial has given up and become a table."),
        use: (g) => g.say("I'd adjust it, but it's not the sundial that's wrong. It's everybody else."),
      },
    },
    boatHotspot(),
    crumbSpot('crumbN1', [-3.2, 0, 3.2]),
    crumbSpot('crumbN2', [4.8, 0, 2.2]),
  ],
};

const DREAMS = [
  '"Zzz... no, Mr Smarm, I don\'t want a lunch break that lasts forever... zzz... where do I sign..."',
  '"Zzz... the gong goes BONG at noon... and then it\'s noon... again... zzz..."',
  '"Zzz... five more minutes, Mum... eleven more years... zzz..."',
  '"Zzz... who ordered the crêpes... I ordered the crêpes... in 2014..."',
];

/** The islanders talk in their sleep: a different dream each time. */
async function sleepTalk(g: Game) {
  const n = g.count('dream:') % DREAMS.length;
  g.flags[`dream:${n}`] = true;
  if (n === DREAMS.length - 1) for (let i = 0; i < DREAMS.length; i++) delete g.flags[`dream:${i}`];
  await g.say(DREAMS[n]);
  if (!g.flags.heardDreams) await g.say('He talks in his sleep. Like everyone on this island, probably. For eleven years.');
  g.flags.heardDreams = true;
}

async function talkCrepe(g: Game) {
  await g.dialogue('crepe', [
    {
      text: 'Lovely morning! Afternoon! Whatever it is now!',
      once: true,
      run: async (g) => {
        await g.sayAs(CREPE, "Don't you lovely-afternoon me. I love your hat, by the way. It's clearly lived.");
        await g.say('Thank you! ...Wait.');
        await g.sayAs(CREPE, "Ha! Got you. Island politeness, love. We insult with a smile. You're supposed to say:");
        await g.sayAs(CREPE, '"Take it, you could use a life."');
        await g.say("Ooh. I'm keeping that one for Smarm.");
        g.flags.cb2 = true;
      },
    },
    {
      text: 'How did the eternal noon start?',
      once: true,
      run: async (g) => {
        await g.sayAs(CREPE, 'A nice man in a cream suit sold us an Eternal Lunch Break. First month free.');
        await g.sayAs(CREPE, 'Everyone lay down for a nap at noon. Then he took the bell-ringer to "a seminar". Nobody rang one o\'clock.');
        await g.say('And nobody woke up to cancel the subscription.');
        await g.sayAs(CREPE, "Except me. I'm a crêpe maker. We don't sleep. We flip.");
      },
    },
    {
      text: 'About your griddle...',
      when: (g) => !g.flags.gotDie,
      run: async (g) => {
        await g.sayAs(CREPE, "My griddle stays with me. Unless someone finds me a better one. Flat, heavy, heat-proof. And quiet.");
      },
    },
    chinOption('crepe', CREPE, "The chin? Fold it in half, love, like a crêpe. Half the chin, twice the charm."),
    {
      text: 'Bye!',
      run: async (g) => {
        await g.sayAs(CREPE, 'Bye. Mind the batter on your way out. And the angry islanders.');
        return 'exit';
      },
    },
  ]);
}
