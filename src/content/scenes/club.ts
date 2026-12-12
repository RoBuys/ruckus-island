import * as THREE from 'three';
import { tilesTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import {
  DOORMAN,
  DOORMAN_CHAR,
  ENTERTAINER,
  ENTERTAINER_CHAR,
  PENSIONER,
  PENSIONER2,
  PENSIONER2_CHAR,
  PENSIONER_CHAR,
  YSALINE,
  YSALINE_CHAR,
} from '../characters';
import { makeParasol } from '../props';
import { chinOption } from '../quests';
import { beach, crumb, crumbSpot, DAY, hut, seaAndSky } from '../sets';

/** The Eternal Palms Club, an all-inclusive resort nobody ever leaves. Act III. */
export const club: Scene = {
  id: 'club',
  title: 'The Eternal Palms Club',
  camera: { position: [0, 4.6, 14], target: [0, 1.4, -2], fov: 46, follow: 0.3 },
  walkArea: [
    { x: -9.6, z: -1.0 },
    { x: 9.4, z: -1.0 },
    { x: 9.4, z: 4 },
    { x: -9.6, z: 4 },
  ],

  build(rt) {
    seaAndSky(rt, { ...DAY, sunAzimuth: 150, sunElevation: 45 });
    beach(rt, { width: 30, depth: 14, z: -2, color: 0xf0dcb0, palms: [[-7.6, 0, -5.4], [9.6, 0, -4.4], [-2.2, 0, -7.4]] });

    // Pool with a tiled edge
    const tiles = new THREE.MeshStandardMaterial({ map: tilesTexture('#f4f4f0', '#9ad0e8', [8, 3]), roughness: 0.4 });
    rt.box([8.4, 0.12, 4.0], [0.6, 0.0, -4.4], tiles);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.2), new THREE.MeshStandardMaterial({ color: 0x3ab8e0, roughness: 0.05, metalness: 0.1, emissive: 0x0a3a50 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0.6, 0.08, -4.4);
    rt.add(water);
    rt.tag('pool', water);

    // The pedalo (swan-ish)
    const pedalo = new THREE.Group();
    rt.box([1.2, 0.35, 0.7], [0, 0.18, 0], rt.mat(0xffffff), { parent: pedalo });
    const neck = rt.cylinder(0.08, 0.1, 0.8, [0.55, 0.6, 0], rt.mat(0xffffff), { parent: pedalo });
    neck.rotation.z = -0.3;
    rt.cylinder(0.12, 0.12, 0.14, [0.68, 1.0, 0], rt.mat(0xffffff), { parent: pedalo });
    pedalo.position.set(2.6, 0.08, -4.6);
    rt.add(pedalo);
    rt.tag('pedalo', pedalo);
    rt.onUpdate((_, t) => (pedalo.position.y = 0.08 + Math.sin(t * 1.4) * 0.03));

    // Loungers with pensioners
    for (const [x, id, spec] of [
      [-3.6, 'pensioner', PENSIONER_CHAR],
      [-1.4, 'pensioner2', PENSIONER2_CHAR],
    ] as const) {
      rt.box([0.7, 0.3, 1.8], [x, 0.3, -1.4], rt.mat(0xf4f4f4));
      const p = rt.actor(id, spec, { x, z: -1.6 }, { x, z: 6 });
      p.root.position.y = 0.3;
      p.pose('Duck', 0.55);
      makeParasol(rt, [x + 0.7, 0, -2.4]);
    }

    // Reception with the doorman and the rule book
    rt.box([2.4, 1.1, 0.8], [-6.4, 0.55, -2.6], rt.mat(0xd8b088));
    rt.sign(['RECEPTION', 'Smile! You live here now.'], 2.4, [-6.4, 2.6, -3.2], { bg: '#f8e8c0', fg: '#a8382a', border: '#d4af37' });
    rt.actor('doorman', DOORMAN_CHAR, { x: -6.4, z: -3.4 }, { x: 0, z: 6 });
    const rules = rt.box([0.4, 0.12, 0.3], [-5.8, 1.16, -2.5], rt.mat(0x2a5aa8));
    rt.tag('rules', rules);

    // The exit gate
    const gate = new THREE.Group();
    for (const z of [-0.9, 0.9]) rt.box([0.2, 2.8, 0.2], [0, 1.4, z], rt.mat(0xffffff), { parent: gate });
    rt.box([0.3, 0.3, 2.1], [0, 2.9, 0], rt.mat(0xe85a8a), { parent: gate });
    rt.box([0.06, 1.6, 1.6], [0, 0.8, 0], rt.mat(0xe8e8e8, { metalness: 0.5 }), { parent: gate });
    gate.position.set(-9.8, 0, 1.6);
    rt.add(gate);
    rt.tag('gate', gate);
    const gateSign = rt.sign(['EXIT', 'when your package ends'], 1.8, [-9.6, 3.5, 1.6], { bg: '#e85a8a', fg: '#ffffff' });
    gateSign.rotation.y = Math.PI / 2;

    // Buffet
    rt.box([2.0, 0.9, 0.8], [5.6, 0.45, -0.6], rt.mat(0xffffff));
    for (let i = 0; i < 6; i++) rt.cylinder(0.05, 0.05, 0.08, [4.9 + i * 0.28, 0.94, -0.6], rt.mat([0xe8c83a, 0xc83a2a, 0x3aa86a][i % 3]));
    rt.tag('buffet', rt.box([2.0, 0.2, 0.8], [5.6, 1.0, -0.6], new THREE.MeshBasicMaterial({ visible: false })));

    // Entertainer by the pool
    rt.actor('entertainer', ENTERTAINER_CHAR, { x: 4.4, z: -2.0 }, { x: 0, z: 6 });

    // Sand-pit for beach volleyball, with a spade
    const pit = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), rt.mat(0xe8cc90, { roughness: 1 }));
    pit.rotation.x = -Math.PI / 2;
    pit.position.set(-6.8, 0.03, 2.4);
    rt.add(pit);
    rt.tag('sandpit', pit);
    const spade = new THREE.Group();
    rt.box([0.05, 0.6, 0.05], [0, 0.3, 0], rt.mat(0xe8c83a), { parent: spade });
    rt.box([0.22, 0.22, 0.04], [0, 0.04, 0], rt.mat(0xc83a2a), { parent: spade });
    spade.position.set(-6.0, 0.05, 3.0);
    spade.rotation.z = 0.4;
    rt.add(spade);
    rt.tag('spade', spade);

    // Gift shop and the pottery tent
    hut(rt, [7.8, 0, -7.2], { w: 3.4, d: 2.6, h: 2.6, wall: 0xf8d0e0, roof: 0xe85a8a, tag: 'giftshop' });
    rt.sign(['GIFT SHOP'], 1.6, [7.8, 2.3, -5.85], { bg: '#ffffff', fg: '#e85a8a' });
    const tent = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.8, 6, 1, true), new THREE.MeshStandardMaterial({ color: 0xf4e8c8, side: THREE.DoubleSide, roughness: 0.9 }));
    tent.position.set(8.4, 1.4, -1.2);
    rt.add(tent);
    rt.sign(['POTTERY CLASS', '(under new management)'], 1.8, [8.0, 2.4, 0.4], { bg: '#8a4a2a', fg: '#f4e8c8' });
    rt.box([1.0, 0.7, 0.7], [7.6, 0.35, -0.6], rt.mat(0x8a5a3a));
    const clay = rt.box([0.4, 0.25, 0.3], [7.6, 0.82, -0.6], rt.mat(0x9a5a3a, { roughness: 1 }));
    rt.tag('clay', clay);
    rt.actor('ysaline', YSALINE_CHAR, { x: 8.6, z: -1.4 }, { x: 0, z: 6 });

    crumb(rt, 'crumbK1', [-2.4, 0, 3.4]);
    crumb(rt, 'crumbK2', [3.6, 0, 1.2]);
  },

  update(g, rt) {
    const spade = rt.get('spade');
    if (spade) spade.visible = !g.flags.tookSpade;
    const clay = rt.get('clay');
    if (clay) clay.visible = !g.flags.tookClay;
    const rules = rt.get('rules');
    if (rules) rules.visible = !g.has('rules');
    const ys = rt.actors.get('ysaline');
    if (ys) ys.root.visible = !g.flags.actThreeDone;
  },

  onEnter: async (g) => {
    if (g.flags.clubIntro) return;
    g.flags.clubIntro = true;
    await g.wait(0.6);
    await g.say('Ugh. Where... why is there a flower necklace around my neck?');
    await g.sayAs(DOORMAN, 'Welcome to the Eternal Palms Club, valued guest! Your all-inclusive package has been paid for. By a friend.');
    await g.say('Let me guess. A friend with a lot of teeth?');
    await g.sayAs(DOORMAN, 'Mr Smarm is very generous. Enjoy your stay. It lasts until the package ends. Packages here do not end.');
    await g.say("He stole the pieces of the Stamp and parked me in a resort. I have to get out of here. And find Ysaline.");
  },

  hotspots: [
    {
      id: 'doorman',
      name: 'doorman',
      walkTo: { x: -6.4, z: -1.2 },
      verbs: {
        look: (g) => g.say('The doorman. He smiles with his mouth and guards the gate with everything else.'),
        talk: (g) =>
          g.dialogue('doorman', [
            {
              text: 'I want to leave.',
              run: async (g) => {
                await g.sayAs(DOORMAN, 'Leave? Why? Everything is included!');
                await g.sayAs(DOORMAN, 'Guests may leave when their package ends, as described in the club rules. Nobody has ever read them.');
              },
            },
            {
              text: 'I want to speak to the manager.',
              once: true,
              run: async (g) => {
                await g.sayAs(DOORMAN, "The manager is on holiday, sir. Here, actually. Lounger 7. He hasn't been seen for three years.");
              },
            },
            {
              text: 'Can I read the club rules?',
              when: (g) => !g.has('rules'),
              run: async (g) => {
                await g.sayAs(DOORMAN, 'Of course! Here. 47 pages. Nobody gets past the first one. It has a lot of exclamation marks.');
                g.addItem('rules');
              },
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(DOORMAN, 'Enjoy the buffet! It never ends either!');
                return 'exit';
              },
            },
          ]),
      },
      giveWith: { certificate: (g) => showCertificate(g) },
      useWith: { certificate: (g) => showCertificate(g) },
    },
    {
      id: 'rules',
      name: 'club rules',
      walkTo: { x: -5.8, z: -1.2 },
      visible: (g) => !g.has('rules'),
      verbs: {
        look: (g) => g.say('A thick blue binder: "Club Rules". It is the only thing here nobody touches.'),
        pickup: async (g) => {
          g.addItem('rules');
          await g.say('I take the rule book. The doorman watches me with pity.');
        },
      },
    },
    {
      id: 'gate',
      name: 'exit gate',
      walkTo: { x: -9.2, z: 1.6 },
      verbs: {
        look: (g) => g.say("The exit. 'Guests may leave when their package ends.'"),
        walk: (g) => leave(g),
        open: (g) => leave(g),
        use: (g) => leave(g),
      },
      useWith: {
        costume: async (g) => {
          g.flags.escape3 = true;
          await g.say('In the Fun Squad costume, I stroll to the gate like a member of staff...');
          await g.sayAs(DOORMAN, 'Fun Squad! Finally! The aqua-gym class has been waiting for an hour!');
          await g.narrate('Three hours of aqua-gym later.');
          await g.say("I am exhausted, chlorinated and still inside. Escape attempt three: failed. Also, I'm good at aqua-gym. That's worse.");
          g.removeItem('costume');
        },
      },
    },
    {
      id: 'sandpit',
      name: 'sand-pit',
      walkTo: { x: -6.8, z: 1.4 },
      verbs: { look: (g) => g.say('A beach volleyball pit. Soft sand. Ideal for digging. Escape tunnels, for example.') },
      useWith: {
        spade: async (g) => {
          if (g.flags.escape1) return g.say("I've dug enough tunnels for one holiday.");
          g.flags.escape1 = true;
          await g.say('I dig. And dig. Freedom is just under the sand...');
          await g.narrate('An hour later, Barnaby breaks through. Into the gift shop.');
          await g.say('"Exit through the gift shop." The gift shop exits into the club. Escape attempt one: failed.');
          await g.sayAs(PENSIONER, 'You did all this on your own? Bravo.');
          await g.say('Thank... wait, was that a compliment?');
          await g.sayAs(PENSIONER, 'Ha! Smarm says that one all the time. Answer: "Thank you. You pay people to fail for you."');
          g.flags.cb3 = true;
          await g.say("That's a good one. I'm keeping that.");
        },
      },
    },
    {
      id: 'spade',
      name: 'spade',
      walkTo: { x: -6.0, z: 2.4 },
      visible: (g) => !g.flags.tookSpade,
      verbs: {
        look: (g) => g.say('A plastic beach spade. Red and yellow. Full of escape potential.'),
        pickup: async (g) => {
          g.flags.tookSpade = true;
          g.addItem('spade');
          await g.say('A spade. Every great escape starts with a spade.');
        },
      },
    },
    {
      id: 'pedalo',
      name: 'pedalo',
      walkTo: { x: 2.6, z: -1.2 },
      verbs: {
        look: (g) => g.say('A swan pedalo. It has the eyes of something that has seen terrible things.'),
        use: async (g) => {
          if (g.flags.escape2) return g.say('Never again.');
          g.flags.escape2 = true;
          await g.narrate('Barnaby pedals furiously across the pool, towards the sea channel.');
          await g.narrate('Halfway across, another pedalo pulls up beside him. A man in a tie leans over: "Have you considered owning this pedalo? One week a year."');
          await g.say('A pedalo TIMESHARE. I pedalled back so fast I left a wake. Escape attempt two: failed.');
        },
      },
    },
    {
      id: 'pensioner',
      name: 'pensioner',
      walkTo: { x: -3.6, z: -0.4 },
      verbs: {
        look: (g) => g.say('A pensioner, roasting gently. He has been here since the package was invented.'),
        talk: (g) =>
          g.dialogue('pensioner', [
            {
              text: 'How long have you been here?',
              once: true,
              run: (g) => g.sayAs(PENSIONER, "Thirty years. I came for a weekend. Then I read the first page of the rules and fell asleep."),
            },
            {
              text: 'Any advice on leaving?',
              run: (g) => g.sayAs(PENSIONER, 'Read the rules, they say. Nobody has. Rumour is, page 32 has a prize.'),
            },
            chinOption('pensioner', PENSIONER, "Your statue? I've seen it on the postcards. That chin could open tins."),
            {
              text: 'Enjoy the sun.',
              run: async (g) => {
                await g.sayAs(PENSIONER, 'No choice, sonny. It\'s included.');
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'pensioner2',
      name: 'pensioner',
      walkTo: { x: -1.4, z: -0.4 },
      verbs: {
        look: (g) => g.say('A pensioner in a magnificent hat. She looks like she wins every argument by smiling.'),
        talk: (g) =>
          g.dialogue('pensioner2', [
            {
              text: 'Lovely hat!',
              when: (g) => !g.flags.cb4,
              run: async (g) => {
                await g.sayAs(PENSIONER2, "Thank you, dear. And when you leave, I'll keep a little place for you in my heart.");
                await g.say("Oh, that's sw... hang on. That's an insult wearing a cardigan.");
                await g.sayAs(PENSIONER2, 'Clever boy. The answer is: "Gladly, there must be plenty of room." Smarm taught me that one. By accident.');
                g.flags.cb4 = true;
              },
            },
            {
              text: 'Have you seen a woman in a governor\'s sash?',
              once: true,
              run: (g) => g.sayAs(PENSIONER2, 'The pottery lady? She took over the class on Tuesday. Nobody has dared make a vase since.'),
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(PENSIONER2, 'Goodbye, dear.');
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'entertainer',
      name: 'entertainer',
      walkTo: { x: 4.4, z: -0.6 },
      verbs: {
        look: (g) => g.say('A club entertainer, sequinned and terrifying. Enthusiasm leaks from him like steam.'),
        talk: async (g) => {
          if (g.has('costume') || g.flags.escape3) {
            await g.sayAs(ENTERTAINER, 'Fun Squad forever! Aqua-gym at three! And four! And five!');
            return;
          }
          await g.sayAs(ENTERTAINER, "Hey hey HEY! You look like Fun Squad material! Here's a costume! Staff go everywhere! Even near the exit!");
          g.addItem('costume');
          await g.say("Staff go near the exit... that's almost useful.");
        },
      },
    },
    {
      id: 'buffet',
      name: 'buffet',
      walkTo: { x: 5.6, z: 0.6 },
      verbs: {
        look: (g) => g.say('The all-inclusive buffet. It includes everything, especially regret.'),
        pickup: async (g) => {
          if (g.has('canape') || g.flags['dish:canape']) return g.say("I've had enough canapés for one life. And I've had two lives.");
          g.addItem('canape');
          await g.say('A canapé. Free. Well. Paid for by my kidnapping.');
        },
      },
    },
    {
      id: 'giftshop',
      name: 'gift shop',
      walkTo: { x: 7.0, z: -1.0 },
      verbs: { look: (g) => g.say("The gift shop. It sells snow globes of the club. You shake them and nothing changes. Very accurate.") },
    },
    {
      id: 'ysaline',
      name: 'Ysaline',
      walkTo: { x: 7.2, z: 0.6 },
      faceTo: { x: 8.6, z: -1.4 },
      visible: (g) => !g.flags.actThreeDone,
      verbs: {
        look: (g) => g.say('YSALINE! In a pottery apron, standing on a kiln like a general on a hill.'),
        talk: (g) => talkYsaline(g),
      },
    },
    {
      id: 'clay',
      name: 'lump of clay',
      walkTo: { x: 7.4, z: 0.6 },
      visible: (g) => !g.flags.tookClay && !!g.flags.metYsalineClub,
      verbs: {
        look: (g) => g.say('Clay. Ideal for vases, ashtrays, and chins.'),
        pickup: async (g) => {
          g.flags.tookClay = true;
          g.addItem('clay');
          await g.sayAs(YSALINE, 'Take it, darling. The class only uses clay for barricades now.');
        },
      },
    },
    crumbSpot('crumbK1', [-2.4, 0, 3.4]),
    crumbSpot('crumbK2', [3.6, 0, 1.2]),
  ],
};

async function talkYsaline(g: Game) {
  if (!g.flags.metYsalineClub) {
    g.flags.metYsalineClub = true;
    await g.say('Ysaline!');
    await g.sayAs(YSALINE, "Barnaby! They kidnapped you too? Smarm's men brought me here on Tuesday. I've been leading a pottery class mutiny since.");
    await g.sayAs(YSALINE, "We've taken the kiln. Also, I followed the men who robbed you. I took back every piece of the Stamp.");
    await g.sayAs(YSALINE, "Here. I even put it together. It won't stamp, though. It just sits there, sulking. Like you on a Monday.");
    g.addItem('greatStamp');
    await g.say("The Great Stamp! You're wonderful. Now let's get out of here.");
    await g.sayAs(YSALINE, "I'm on a pottery course, not the package. I can leave whenever I like. You're the one who's stuck.");
    await g.sayAs(YSALINE, 'Find a legal way out. Read something, darling. For once.');
    return;
  }
  if (g.flags.clubFree && !g.flags.ysalineFree) {
    g.flags.ysalineFree = true;
    await g.say("I'm free! My package ended. Because I'm dead.");
    await g.sayAs(YSALINE, 'I knew being dead would come in handy eventually. Class dismissed! Long live the kiln!');
    await g.sayAs(YSALINE, "Smarm's floating showroom is anchored off the reef. His secrets are in there. Let's go.");
    return;
  }
  if (g.flags.ysalineFree) {
    await g.sayAs(YSALINE, 'To the gate, darling. Before someone offers us a loyalty card.');
    return;
  }
  await g.sayAs(YSALINE, 'Find a legal way out, Barnaby. The club runs on rules. Someone must have read them.');
}

async function showCertificate(g: Game) {
  if (!g.flags.readRules) {
    await g.sayAs(DOORMAN, "A death certificate? My condolences, sir. It doesn't change your package. Enjoy the buffet!");
    return;
  }
  if (g.flags.clubFree) return g.sayAs(DOORMAN, "Yes, yes, sir. You're dead. You're free. Please stop showing me that.");
  await g.say('Article 47: "The All-Inclusive Package ends upon the death of the guest."');
  await g.say("Here's my death certificate. Bearing the Great Stamp. Still valid.");
  await g.sayAs(DOORMAN, '...Nobody has ever read as far as Article 47.');
  await g.sayAs(DOORMAN, 'Very well. I regret to inform you that your package has ended, sir. Please vacate your lounger.');
  g.flags.clubFree = true;
  await g.say('Dead and free. Now, Ysaline.');
}

async function leave(g: Game) {
  if (!g.flags.clubFree) {
    await g.sayAs(DOORMAN, 'Leaving already? Your package has not ended, sir! Back to the pool!');
    return;
  }
  if (!g.flags.ysalineFree) {
    await g.say('Not without Ysaline. She\'s in the pottery tent.');
    return;
  }
  g.flags.actThreeDone = true;
  await g.narrate('Barnaby and Ysaline walk out of the Eternal Palms Club, the first guests ever to do so. The doorman waves, bewildered.');
  await g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 });
}

/** The 47-page club rules. The gag is on page 32; the way out is on page 47. */
export function clubRules(): string[] {
  const filler = [
    'Smiling is mandatory between 8 a.m. and 8 p.m. Outside those hours, smiling is strongly encouraged.',
    'Towels may be placed on loungers from 5 a.m. Towels placed at 4:59 a.m. will be confiscated and pitied.',
    'The buffet is all-inclusive. Including the dishes. Guests must not eat the dishes.',
    'Guests must not swim during the aqua-gym class. Guests must swim during the aqua-gym class.',
    'Complaints may be submitted in writing, in the shredder by reception.',
    'The sea is decorative.',
    'Any guest found reading these rules will be offered a cocktail, to stop.',
    'Guests are reminded that the sun is included. The rain is extra.',
    'Fun is compulsory. The Fun Squad will check.',
    'Pedalos must be returned. Pedalos always come back. Pedalos know where you live.',
  ];
  const pages: string[] = [];
  for (let n = 1; n <= 47; n++) {
    let text: string;
    if (n === 1) text = 'WELCOME TO THE ETERNAL PALMS CLUB!!!\n\nArticle 1. These rules are binding! Fun is binding! Everything is binding!!';
    else if (n === 32)
      text = 'Article 32. Congratulations! You are the first guest ever to reach page 32.\n\nPlease collect your prize at reception: a slightly larger towel.\n\n(Do not tell the others. They will want to read.)';
    else if (n === 47)
      text = 'Article 47. End of the Package.\n\nThe All-Inclusive Package ends upon the death of the guest. Deceased guests must vacate their lounger and may leave by the main gate.\n\nThe club accepts no liability for guests who are dead and alive.';
    else text = `Article ${n}. ${filler[n % filler.length]}`;
    pages.push(text);
  }
  return pages;
}

export async function readRules(g: Game) {
  const finished = await g.readDocument('Eternal Palms Club: Rules', clubRules());
  if (!finished) {
    await g.say('I stopped reading. Like everyone. There must be something useful further on.');
    return;
  }
  g.flags.readRules = true;
  await g.say("Page 32: a larger towel. Page 47... 'The package ends upon the death of the guest.' Ha!");
  await g.say("I am, officially, dead. I just need to show someone the paperwork.");
}
