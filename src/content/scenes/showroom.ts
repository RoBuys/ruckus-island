import * as THREE from 'three';
import { plasterTexture, tilesTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { INVESTOR, INVESTOR_CHAR, SMARM, SMARM_CHAR } from '../characters';
import { crumb, crumbSpot } from '../sets';
import { room } from './tavern';
import { painting, pottedPlant, rug, trim } from '../dressing';

const FLATS = [
  {
    pitch: "The Moat Suite! Pink marble bathroom, surrounded by a moat. There's a drawbridge to the toilet.",
    praise: 'Exquisite. A moat says: I bathe alone.',
    others: ['A drawbridge?! To the... pfff... HAHAHA!', 'Does the moat come with a crocodile? For the guests?'],
  },
  {
    pitch: 'The Sea-View Cupboard! One square metre, a porthole, and a sea view if you stand on the shelf.',
    praise: 'Cosy. Intimate. Minimalism is the new luxury.',
    others: ['A cupb... *snort* ...a CUPBOARD? Hahaha!', 'Do I have to stand on the shelf to sleep too?'],
  },
  {
    pitch: 'The Lighthouse Penthouse! Twelve floors, no stairs. Residents are delivered by catapult.',
    praise: 'Finally, a home that keeps out the poor. And the guests.',
    others: ['By CATAPULT?! *wheeze* I c-can\'t...', 'And how does one leave? By a second catapult?'],
  },
];

/** Smarm's floating showroom, upstairs. Ysaline poses as a billionaire buyer. */
export const showroom: Scene = {
  id: 'showroom',
  title: "Smarm's floating showroom",
  camera: { position: [0, 3.4, 10], target: [0, 1.6, -1], fov: 46, follow: 0.25 },
  walkArea: [
    { x: -5.8, z: -1.2 },
    { x: 5.8, z: -1.2 },
    { x: 5.8, z: 3.6 },
    { x: -5.8, z: 3.6 },
  ],

  build(rt) {
    rt.interior({ background: 0x100a14, ambient: 0xffe8f0, ambientIntensity: 0.8, exposure: 1.0 });
    room(rt, {
      width: 13,
      depth: 10,
      height: 4.4,
      floor: new THREE.MeshStandardMaterial({ map: tilesTexture('#f4f0f4', '#e8c8d8', [8, 6]), roughness: 0.15, metalness: 0.1 }),
      wall: new THREE.MeshStandardMaterial({ map: plasterTexture('#f0d8e4', [3, 1]), roughness: 0.6 }),
    });
    rt.sign(['SMARM LUXURY LIVING', 'You deserve better. Sign here.'], 4.6, [0, 3.6, -4.44], { bg: '#fff4d8', fg: '#a83a2a', border: '#d4af37' });
    // Gold everywhere, a chandelier, a plush rug, palms in pots and a spotlight on each model
    trim(rt, { width: 13, depth: 10, height: 4.4 }, 0xd4af37);
    rug(rt, [0, 0, 1.2], [5.4, 3.2], { field: '#c84a7a', border: '#7a1a3a', pattern: '#f0d070' });
    painting(rt, [-6.46, 2.5, 0.4], [1.4, 1.0], { rotY: Math.PI / 2, kind: 'sunset', seed: 11, frame: 0xd4af37 });
    pottedPlant(rt, [-6.0, 0, -3.9], 1.3, 0xf0f0f0);
    pottedPlant(rt, [5.9, 0, -3.9], 1.3, 0xf0f0f0);
    const chandelier = new THREE.Group();
    const gold = rt.mat(0xd4af37, { metalness: 0.9, roughness: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 32), gold);
    ring.rotation.x = Math.PI / 2;
    chandelier.add(ring);
    rt.cylinder(0.02, 0.02, 0.8, [0, 0.4, 0], gold, { parent: chandelier });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffe0b0, emissiveIntensity: 1.4 }));
      bulb.position.set(Math.cos(a) * 0.7, 0.08, Math.sin(a) * 0.7);
      chandelier.add(bulb);
    }
    chandelier.position.set(0, 3.5, 0.2);
    rt.add(chandelier);
    rt.pointLight(0xffe8c8, 4, 8, [0, 3.2, 0.2]);
    rt.bloom = { strength: 0.22, threshold: 1.2 };
    for (const x of [-4.2, -1.6, 3.8]) rt.pointLight(0xfff4e0, 3, 3, [x, 2.6, -3.0]);

    // Three hideous model flats on plinths
    const models: [number, number][] = [
      [-4.2, 0xf0a8c8],
      [-1.6, 0x8a8a90],
      [3.8, 0xffffff],
    ];
    models.forEach(([x, c], i) => {
      rt.box([1.4, 0.9, 1.0], [x, 0.45, -3.6], rt.mat(0xffffff, { roughness: 0.3 }));
      const g = new THREE.Group();
      if (i === 0) {
        rt.box([0.9, 0.3, 0.6], [0, 0.15, 0], rt.mat(c), { parent: g });
        const moat = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 6, 24), rt.mat(0x3ab8e0));
        moat.rotation.x = Math.PI / 2;
        moat.scale.set(1, 0.75, 1);
        g.add(moat);
      } else if (i === 1) {
        rt.box([0.3, 0.8, 0.3], [0, 0.4, 0], rt.mat(c), { parent: g });
        rt.cylinder(0.06, 0.06, 0.02, [0, 0.55, 0.16], rt.mat(0x3ab8e0), { parent: g }).rotation.x = Math.PI / 2;
      } else {
        rt.cylinder(0.18, 0.24, 1.1, [0, 0.55, 0], rt.mat(c), { parent: g });
        rt.cylinder(0.26, 0.26, 0.18, [0, 1.2, 0], rt.mat(0xc83a2a), { parent: g });
      }
      g.position.set(x, 0.9, -3.6);
      rt.add(g);
      rt.tag(`flat${i}`, g);
    });

    // Smarm's portrait, hiding the safe
    const portrait = new THREE.Group();
    rt.box([1.3, 1.6, 0.08], [0, 0, 0], rt.mat(0xd4af37, { metalness: 0.8, roughness: 0.3 }), { parent: portrait });
    rt.box([1.1, 1.4, 0.02], [0, 0, 0.05], rt.mat(0xfff0d8), { parent: portrait });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), rt.mat(0xf0c8a0));
    face.position.set(0, 0.2, 0.07);
    portrait.add(face);
    const grin = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.06), rt.mat(0xffffff));
    grin.position.set(0, 0.08, 0.08);
    portrait.add(grin);
    portrait.position.set(1.2, 2.2, -4.4);
    rt.add(portrait);
    rt.tag('portrait', portrait);
    const safe = rt.box([0.8, 0.8, 0.1], [1.2, 2.2, -4.46], rt.mat(0x4a4a50, { metalness: 0.8, roughness: 0.3 }));
    rt.tag('safe', safe);

    // Buffet of petits fours
    rt.box([1.6, 0.9, 0.7], [-5.0, 0.45, -1.4], rt.mat(0xffffff));
    for (let i = 0; i < 5; i++) rt.box([0.12, 0.08, 0.12], [-5.5 + i * 0.25, 0.94, -1.4], rt.mat([0xf0a8c8, 0xa8e0c8, 0xfff0a0][i % 3]));
    rt.tag('petitfours', rt.box([1.6, 0.3, 0.7], [-5.0, 1.0, -1.4], new THREE.MeshBasicMaterial({ visible: false })));

    // Doors to the sauna and the model kitchen
    const sauna = rt.box([0.12, 2.4, 1.2], [6.44, 1.2, -1.0], rt.mat(0xa87a4a));
    rt.tag('sauna', sauna);
    const kitchen = rt.box([1.2, 2.4, 0.12], [-2.8, 1.2, -4.4], rt.mat(0xd8d8e0));
    rt.tag('kitchen', kitchen);
    const sSign = rt.sign(['SAUNA'], 0.9, [6.4, 2.65, -1.0], { bg: '#a87a4a', fg: '#ffffff' });
    sSign.rotation.y = -Math.PI / 2;
    rt.sign(['MODEL KITCHEN'], 1.2, [-2.8, 2.65, -4.36], { bg: '#ffffff', fg: '#2a2a2a' });

    rt.actor('smarm', SMARM_CHAR, { x: 0.4, z: -1.8 }, { x: 0, z: 6 });
    rt.actor('investor', INVESTOR_CHAR, { x: -2.2, z: -2.0 }, { x: 2, z: 4 });

    for (const x of [-3, 3]) rt.pointLight(0xfff0f8, 9, 10, [x, 3.8, 0], { shadow: x > 0, glow: 0.5 });

    crumb(rt, 'crumbW1', [-3.6, 0, 3.0]);
    crumb(rt, 'crumbW2', [4.6, 0, 1.2]);
  },

  update(g, rt) {
    const smarm = rt.actors.get('smarm');
    if (smarm) smarm.root.visible = !g.flags.gullsInSauna;
    const inv = rt.actors.get('investor');
    if (inv) inv.root.visible = !g.flags.goatInKitchen;
    const portrait = rt.get('portrait');
    if (portrait) portrait.position.x = g.flags.portraitMoved ? 2.6 : 1.2;
  },

  onEnter: async (g) => {
    if (g.heroId !== 'ysaline') return;
    if (!g.flags.showroomIntro) {
      g.flags.showroomIntro = true;
      await g.say('Fur coat, sunglasses, a bored expression. I am a billionaire. Smarm only ever looks at wallets.');
      await g.sayAs(SMARM, 'Madame! Welcome aboard! A buyer of taste, I can tell. Let me show you our flats.');
      return;
    }
    if (g.flags.gullsInSauna && !g.flags.sawGulls) {
      g.flags.sawGulls = true;
      await g.narrate('A shriek from the sauna: SEAGULLS! Hundreds of them! Smarm runs in waving a brochure.');
    }
    if (g.flags.goatInKitchen && !g.flags.sawGoat) {
      g.flags.sawGoat = true;
      await g.narrate("A crash from the model kitchen: a goat is eating the display oven. The investor runs after it, shouting about returns.");
    }
  },

  hotspots: [
    {
      id: 'smarm',
      name: 'Smarm',
      walkTo: { x: 0.4, z: -0.6 },
      visible: (g) => !g.flags.gullsInSauna,
      verbs: {
        look: (g) => g.say('Octave Smarm. Teeth like a piano, eyes like a cash register. He has never once looked me in the face.'),
        talk: (g) => praiseDuel(g),
      },
    },
    {
      id: 'investor',
      name: 'investor',
      walkTo: { x: -2.0, z: -0.8 },
      visible: (g) => !g.flags.goatInKitchen,
      verbs: {
        look: (g) => g.say("An investor. He's been looking at the portrait for ten minutes. He'll never leave this room unless something dramatic happens."),
        talk: (g) => g.sayAs(INVESTOR, "Returns, madame. Returns. I don't care what the flats look like. I just don't like surprises. Or animals."),
      },
    },
    ...FLATS.map((_, i) => ({
      id: `flat${i}`,
      name: ['the Moat Suite', 'the Sea-View Cupboard', 'the Lighthouse Penthouse'][i],
      walkTo: { x: [-4.2, -1.6, 3.8][i], z: -1.0 },
      verbs: { look: (g: Game) => g.say(`A model of ${['a pink bathroom with a moat', 'a cupboard with a porthole', 'a lighthouse with no stairs'][i]}. I must not laugh. I must not laugh.`) },
    })),
    {
      id: 'portrait',
      name: "Smarm's portrait",
      walkTo: { x: 1.2, z: -1.0 },
      verbs: {
        look: (g) => g.say("A portrait of Smarm, by Smarm. The grin is life-size."),
        open: (g) => movePortrait(g),
        pickup: (g) => movePortrait(g),
      },
    },
    {
      id: 'safe',
      name: 'safe',
      walkTo: { x: 1.2, z: -1.0 },
      visible: (g) => !!g.flags.portraitMoved,
      verbs: {
        look: (g) => g.say('A wall safe with a four-digit dial. The price of his last little acquisition...'),
        open: (g) => openSafe(g),
        use: (g) => openSafe(g),
      },
    },
    {
      id: 'petitfours',
      name: 'petits fours',
      walkTo: { x: -5.0, z: -0.4 },
      verbs: {
        look: (g) => g.say('Petits fours, each with a tiny gold leaf. They cost more than a house. Not our house. A small house.'),
        pickup: async (g) => {
          if (g.has('petitfour') || g.flags['dish:petitfour']) return g.say('One is elegant. Two is greedy. Three is a billionaire. I am being one, but subtly.');
          g.addItem('petitfour');
          await g.say('I take one. Billionaires never pay for snacks.');
        },
      },
    },
    {
      id: 'sauna',
      name: 'sauna door',
      walkTo: { x: 5.6, z: -0.6 },
      verbs: {
        look: (g) => (g.flags.gullsInSauna ? g.say('Behind the door: shrieks, feathers and Smarm.') : g.say('The sauna. Heated by a vent from below deck.')),
        open: (g) => g.say("I'd rather not be steamed. It's bad for the fur."),
      },
    },
    {
      id: 'kitchen',
      name: 'model kitchen',
      walkTo: { x: -2.8, z: -0.8 },
      verbs: {
        look: (g) => (g.flags.goatInKitchen ? g.say('From the kitchen: chewing sounds and an investor in despair.') : g.say('The model kitchen. The dumbwaiter from the hold opens into it.')),
        open: (g) => g.say('A kitchen. I have people for that.'),
      },
    },
    crumbSpot('crumbW1', [-3.6, 0, 3.0]),
    crumbSpot('crumbW2', [4.6, 0, 1.2]),
  ],
};

async function praiseDuel(g: Game) {
  if (g.heroId !== 'ysaline') return;
  if (g.flags.smarmTrusts) {
    await g.sayAs(SMARM, "Madame, the deeds are in my safe whenever you're ready. The combination is the price of my latest acquisition. Ha!");
    return;
  }
  await g.sayAs(SMARM, 'Madame, allow me to present our three finest properties.');
  for (const flat of FLATS) {
    await g.sayAs(SMARM, flat.pitch);
    const options = [flat.praise, ...flat.others].sort(() => Math.random() - 0.5);
    const pick = await g.choose(options);
    await g.say(options[pick]);
    if (options[pick] !== flat.praise) {
      await g.sayAs(SMARM, "...Madame? Was that a laugh? Billionaires don't laugh at property. They laugh at tenants.");
      await g.say('(I must keep a straight face. Let me try again in a moment.)');
      return;
    }
    await g.sayAs(SMARM, 'Precisely! Madame understands luxury.');
  }
  g.flags.smarmTrusts = true;
  await g.sayAs(SMARM, 'A true connoisseur! The deeds are in my safe, behind my portrait. The combination? Something dear to me.');
  await g.sayAs(SMARM, 'The price of my last little acquisition. A house with a sea view and a goat. Ha! The owner is dead, you see.');
  await g.say("(Barnaby's house! And Barnaby knows the price. I'll need him on the speaking tube.)");
  await g.say("(And Smarm and his investor have to leave this room. Barnaby's below deck. Barnaby, darling: chaos, please.)");
}

async function movePortrait(g: Game) {
  if (g.flags.portraitMoved) return g.say("I've already moved it. The grin follows me anyway.");
  if (!g.flags.gullsInSauna || !g.flags.goatInKitchen) {
    await g.say('Not with Smarm and the investor watching. I need them both out of the room.');
    return;
  }
  g.flags.portraitMoved = true;
  await g.say('I slide the portrait aside. A safe. How original.');
}

async function openSafe(g: Game) {
  if (!g.flags.toldPrice) {
    await g.say("The price of Barnaby's house. I never knew it. Barnaby does: he read Smarm's letter. The speaking tube goes down to the hold.");
    return;
  }
  const options = ['7350', '1234', '0000', '1812'].sort(() => Math.random() - 0.5);
  const pick = await g.choose(options.map((o) => `Dial ${o}`));
  if (options[pick] !== '7350') {
    await g.say('*click click* Nothing. Not that.');
    return;
  }
  await g.say('7... 3... 5... 0. *CLUNK*');
  await g.narrate('Inside the safe: a pile of deeds, a lot of cash, and a framed family tree.');
  g.addItem('familyTree');
  await g.say("'Smarm, son of Smarm... great-grandson of MORVAN THE PETTIFOGGER. Disinherited for never filling in a form.'");
  await g.say('So that\'s why he wants the Stamp. Barnaby! I\'m coming down!');
  g.flags.actFourDone = true;
  g.flags.canSwitch = false;
  await g.switchHero('barnaby');
  await g.say("Ysaline's got the family tree! Aunt Ursula will know what to make of it.");
  await g.narrate('They slip off the floating showroom while Smarm is still fighting the seagulls.');
  await g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 });
}

