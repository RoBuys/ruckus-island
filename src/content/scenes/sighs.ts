import * as THREE from 'three';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { BASIL } from '../characters';
import { BASIL_POEMS, bottle, readFlyer } from '../lore';
import { chinOption } from '../quests';
import { flowers } from '../dressing';
import { animateOctopus, boatHotspot, crumb, crumbSpot, DAY, island, ISLAND_CAMERA, ISLAND_WALK, makeOctopus, pieceFound } from '../sets';

/** Isle of Sighs: Basil, a giant octopus poet who cannot cry. The ink of the Great Stamp. */
export const sighs: Scene = {
  id: 'sighs',
  title: 'Isle of Sighs',
  camera: ISLAND_CAMERA,
  walkArea: ISLAND_WALK,

  build(rt) {
    island(rt, { ...DAY, fog: 0xc8b8e8, fogDensity: 0.0018, hemiSky: 0xc0a8ff, sunColor: 0xffe0f0 }, {
      palms: [[7.5, 0, -5], [-4.5, 0, -6.5]],
      rocks: [[8.5, 0, 0.5]],
      seed: 2,
      avoid: [[1.2, -3.4, 4.5]],
      grassColor: 0x8aa058,
    });
    flowers(rt, [-3.2, 0, -5.6], [2.4, 1.2], 26, [0xf08ac0, 0xffffff, 0xc06ad0], 6);
    flowers(rt, [6.4, 0, -4.2], [2.0, 1.4], 22, [0xf08ac0, 0xffc0d8, 0xc06ad0], 7);

    // A lagoon at the back, with Basil
    const lagoon = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshStandardMaterial({ color: 0x2a6a8a, roughness: 0.15, metalness: 0.2 }));
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.set(2.6, 0.02, -5.6);
    lagoon.scale.set(1.3, 1, 1);
    rt.add(lagoon);
    const basil = makeOctopus();
    basil.position.set(2.6, 0, -6.2);
    basil.scale.setScalar(0.8);
    rt.add(basil);
    rt.tag('basil', basil);
    rt.onUpdate((_, t) => animateOctopus(basil, t));

    // A writing desk on the shore: the poet's tools
    rt.box([1.2, 0.06, 0.7], [-1.8, 0.75, -3.4], rt.mat(0x6a4426));
    for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) rt.box([0.06, 0.75, 0.06], [-1.8 + dx, 0.37, -3.4 + dz], rt.mat(0x3a2414));
    for (let i = 0; i < 5; i++) rt.box([0.2, 0.01, 0.28], [-2.2 + i * 0.2, 0.79 + i * 0.002, -3.4], rt.mat(0xf4ecd8));

    // Smarm's billboard
    const board = new THREE.Group();
    for (const x of [-1.2, 1.2]) rt.box([0.12, 2.6, 0.12], [x, 1.3, 0], rt.mat(0x4a2a16), { parent: board });
    board.position.set(-5.2, 0, -2.6);
    board.rotation.y = 0.35;
    rt.add(board);
    rt.tag('billboard', board);
    const poster = rt.sign(['SMARM TIMESHARES', 'You deserve better.', 'So do we. Sign here.'], 2.6, [-5.2, 2.1, -2.5], { bg: '#fff4d8', fg: '#a83a2a', border: '#d4af37' });
    poster.rotation.y = 0.35;
    rt.tag('poster', poster);

    crumb(rt, 'crumbI1', [-1.0, 0, 3.4]);
    bottle(rt, [4.2, 0, 3.4]);
    crumb(rt, 'crumbI2', [6.2, 0, -0.8]);
  },

  update(g, rt) {
    const poster = rt.get('poster');
    if (poster) poster.visible = !g.flags.tookPoster;
  },

  onEnter: async (g) => {
    if (g.flags.visitedSighs) return;
    g.flags.visitedSighs = true;
    await g.sayAs(BASIL, 'O sea! O salt! O... other sea! Why can I not weep?');
  },

  hotspots: [
    {
      id: 'basil',
      name: 'Basil the octopus',
      box: { center: [2.6, 2.0, -6.2], size: [3.4, 4, 2.4] },
      walkTo: { x: 2.4, z: -1.2 },
      verbs: {
        look: (g) => g.say('Basil, a giant octopus in a beret. Eight arms, all of them gesturing dramatically.'),
        talk: (g) =>
          g.dialogue('basil', [
            {
              text: 'Why so sad?',
              run: async (g) => {
                await g.sayAs(BASIL, 'I am a poet! Poets must weep! But everyone here loves my poems. Praise is so... dry.');
                await g.sayAs(BASIL, 'If only someone wrote me a truly savage review. Then I could finally cry. Ink, buckets of it.');
                g.flags.basilWantsReview = true;
              },
            },
            {
              text: 'Recite me a poem.',
              once: true,
              run: async (g) => {
                await g.sayAs(BASIL, '"Ode to a Wet Rock". Ahem. O rock. You are wet. Why? Because. The end.');
                await g.say('Wow. That was... brief.');
                await g.sayAs(BASIL, 'Brief! Thank you! Another compliment! I am DRY with compliments!');
              },
            },
            {
              text: "That ink of yours... it wouldn't be the ink of the Great Stamp?",
              when: (g) => !g.flags.gotInk,
              run: (g) => g.sayAs(BASIL, 'Legend says my great-great-great-grandmother swallowed it. It runs in the family. Behind the eyes.'),
            },
            chinOption('basil', BASIL, 'The chin! A chin like a cliff! Make it bigger, I say! Art must be excessive!'),
            {
              text: 'Who broke your heart, Basil?',
              once: true,
              run: async (g) => {
                await g.sayAs(BASIL, 'A lighthouse. She blinked at me every night for nine years.');
                await g.sayAs(BASIL, 'Then I learned she blinks at everyone. It is her job.');
                await g.say("That's... actually quite sad.");
                await g.sayAs(BASIL, 'YES! And still I cannot cry! I am dry, Captain. Dry as a ship\'s biscuit.');
              },
            },
            {
              text: 'Goodbye, Basil.',
              run: async (g) => {
                await g.sayAs(BASIL, 'Farewell! Your departure is a sonnet. A dry one.');
                return 'exit';
              },
            },
          ]),
      },
      useWith: { review: (g) => readReview(g) },
      giveWith: { review: (g) => readReview(g), poster: (g) => g.sayAs(BASIL, 'An advert? I cannot weep at an advert. I can only shudder.') },
    },
    {
      id: 'billboard',
      name: 'billboard',
      walkTo: { x: -4.6, z: -1.2 },
      verbs: {
        look: async (g) => {
          await g.say("One of Smarm's billboards. He has one on every island. Even the ones nobody lives on.");
          await readFlyer(g, 'sighs');
        },
        open: (g) => readFlyer(g, 'sighs'),
      },
    },
    {
      id: 'poster',
      name: 'poster',
      walkTo: { x: -4.6, z: -1.2 },
      visible: (g) => !g.flags.tookPoster,
      verbs: {
        look: (g) => g.say("'SMARM TIMESHARES. You deserve better. So do we. Sign here.' Full of big, nasty words in small print."),
        pickup: async (g) => {
          g.flags.tookPoster = true;
          g.addItem('poster');
          await g.say("I rip the poster down. It's the most satisfying thing I've done since dying.");
        },
      },
    },
    {
      id: 'desk',
      name: "poet's desk",
      box: { center: [-1.8, 0.8, -3.4], size: [1.3, 0.4, 0.8] },
      walkTo: { x: -1.8, z: -1.4 },
      verbs: { look: (g) => g.say("Basil's poems, written in ink he can't produce. In pencil. Smudged by eight elbows.") },
    },
    {
      id: 'bottle',
      name: 'message in a bottle',
      box: { center: [4.3, 0.15, 3.4], size: [0.7, 0.4, 0.4] },
      walkTo: { x: 3.6, z: 3.0 },
      verbs: {
        look: (g) => g.say('A bottle, washed up on the sand. There are papers rolled up inside.'),
        open: (g) => readPoems(g),
        pickup: (g) => readPoems(g),
      },
    },
    boatHotspot(),
    crumbSpot('crumbI1', [-1.0, 0, 3.4]),
    crumbSpot('crumbI2', [6.2, 0, -0.8]),
  ],
};

async function readPoems(g: Game) {
  await g.say('I fish out the papers. Poems. "Rejected", it says on the first page, in a very proud hand.');
  const read = await g.readDocument("Basil's rejected poems", BASIL_POEMS);
  if (read && !g.flags.readPoems) {
    g.flags.readPoems = true;
    await g.say('Not good. Not bad either. That is exactly his problem, I suppose. Nobody hates them.');
  }
}

async function readReview(g: Game) {
  g.removeItem('review');
  await g.say('Ahem. A review of your collected poems.');
  await g.say('"DISAPPOINTING. OVERPRICED. TEDIOUS. Not worth one week a year. AVOID. Terms and conditions apply."');
  await g.sayAs(BASIL, '...');
  await g.sayAs(BASIL, 'Terms... and... CONDITIONS?!');
  await g.sayAs(BASIL, 'WAAAAAAAHHH!');
  await g.narrate('Basil weeps a magnificent jet of ink. Barnaby holds out his hat. It fills to the brim.');
  g.addItem('ink');
  await g.sayAs(BASIL, 'Thank you, cruel stranger! That was the most beautiful thing anyone has ever said to me!');
  await g.say('The ink of the Great Stamp. In my hat. My hat will never be the same.');
  await pieceFound(g, 'gotInk');
}
