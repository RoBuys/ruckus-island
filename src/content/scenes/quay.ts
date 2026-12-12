import * as THREE from 'three';
import { Actor } from '../../engine/actor';
import { planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { createWater } from '../../engine/water';
import { GAFFER, GAFFER_CHAR, GOAT, STATUE_CHAR, YSALINE, YSALINE_CHAR } from '../characters';
import { animateGoat, lampPost, makeGoat, makeParasol } from '../props';

const DOCK_FRONT = 5.2;
const DOCK_BACK = -2.4;

/** Port Ruckus quay at sunset: the prologue and the start of Act I. */
export const quay: Scene = {
  id: 'quay',
  title: 'Port Ruckus quay',
  camera: { position: [0, 3.4, 12.5], target: [0, 1.3, 0], fov: 38, follow: 0.35 },
  walkArea: [
    { x: -10, z: 0.2 },
    { x: 10.6, z: 0.2 },
    { x: 10.6, z: 4.4 },
    { x: -10, z: 4.4 },
  ],

  build(rt) {
    const sunDir = rt.outdoor({
      // Low sun off to the right, out of frame: warm side light and long shadows without glare.
      sunElevation: 9,
      sunAzimuth: 128,
      sunColor: 0xffb880,
      sunIntensity: 2.3,
      hemiSky: 0xa8bcff,
      hemiGround: 0x7a5030,
      hemiIntensity: 0.9,
      fog: 0xc89a80,
      fogDensity: 0.0035,
      exposure: 0.55,
      turbidity: 7,
      rayleigh: 2.8,
      clouds: 0.4,
      shadowBox: [-14, 14, -10, 8],
    });

    // Sea
    const water = createWater({ size: 900, deep: 0x123a5c, shallow: 0x2f7a9a, sky: 0xf0a070, sunColor: 0xffc080, sunDirection: sunDir });
    water.mesh.position.set(0, -0.9, -200);
    rt.add(water.mesh);
    rt.onUpdate((_, t) => water.update(t));

    // Dock: planks on posts
    const planks = new THREE.MeshStandardMaterial({ map: planksTexture('#8a5a32', [6, 2]), roughness: 0.85 });
    rt.box([26, 0.3, DOCK_FRONT - DOCK_BACK], [0, -0.15, (DOCK_FRONT + DOCK_BACK) / 2], planks);
    const post = rt.mat(0x4a2e18);
    for (let x = -12.5; x <= 12.5; x += 2.5) {
      rt.cylinder(0.16, 0.18, 2.4, [x, -0.8, DOCK_BACK + 0.1], post, { segments: 10 });
      rt.cylinder(0.16, 0.18, 2.4, [x, -0.8, DOCK_FRONT - 0.1], post, { segments: 10 });
    }
    // Bollards with a rope along the back edge
    const iron = rt.mat(0x2a2624, { metalness: 0.5, roughness: 0.5 });
    for (const x of [-7.5, -2.5, 4.5]) {
      rt.cylinder(0.14, 0.18, 0.5, [x, 0.25, DOCK_BACK + 0.4], iron, { segments: 12 });
      rt.cylinder(0.2, 0.2, 0.08, [x, 0.52, DOCK_BACK + 0.4], iron, { segments: 12 });
    }

    // Sand and palms where the dock meets the town
    rt.box([12, 0.3, 14], [17.5, -0.2, 1], rt.mat(0xd8b884, { roughness: 1 }));
    rt.model('Environment_PalmTree_1', [12.6, 0, -1.4], { rotY: 0.6, scale: 1.4 });
    rt.model('Environment_PalmTree_2', [14.5, 0, 2.5], { rotY: 2.1, scale: 1.2 });
    rt.model('Environment_Rock_2', [12, 0, 4.2], { rotY: 1, scale: 1.2 });

    // The Second Wind, rocking at her mooring
    const ship = rt.model('Ship_Large', [-9.5, -1.1, -7.5], { rotY: Math.PI / 2 + 0.25, scale: 0.85, tag: 'ship' });
    rt.onUpdate((_, t) => {
      ship.rotation.z = Math.sin(t * 0.7) * 0.025;
      ship.position.y = -1.1 + Math.sin(t * 0.9) * 0.06;
    });

    // A distant island on the horizon
    const island = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), rt.mat(0x3a5a3a, { flatShading: true }));
    island.scale.set(60, 12, 30);
    island.position.set(70, -6, -260);
    rt.add(island);
    for (const [x, s] of [[60, 6], [78, 5], [70, 7]]) rt.model('Environment_PalmTree_1', [x, 4, -250], { scale: s, rotY: x });

    // Props
    rt.model('Prop_Cannon', [8.8, 0, -1.2], { rotY: Math.PI * 0.85 });
    for (const [x, z, r] of [[-8.4, -1.4, 0], [-7.7, -1.8, 1], [-8.0, -0.8, 2.2]]) rt.model('Prop_Barrel', [x, 0, z], { rotY: r });
    rt.model('Prop_Barrel', [-7.9, 0.62, -1.35], { rotY: 0.4 });
    rt.model('Prop_Bucket_Fishes', [2.2, 0, -1.6], { rotY: -0.4 });
    rt.model('Prop_Anchor', [-3.8, 0, -1.6], { rotY: 0.3 });
    rt.model('Prop_Chest_Closed', [9.6, 0, 1.6], { rotY: -1.2 });
    lampPost(rt, [-4.5, 0, -1.9]);
    lampPost(rt, [5.5, 0, -1.9]);

    // Memorial statue on its pedestal
    const statueGroup = new THREE.Group();
    const stone = rt.mat(0x9a968e, { roughness: 0.95 });
    rt.box([1.6, 1.1, 1.6], [0, 0.55, 0], stone, { parent: statueGroup });
    rt.box([1.9, 0.18, 1.9], [0, 1.15, 0], stone, { parent: statueGroup });
    const plaque = rt.box([0.9, 0.4, 0.04], [0, 0.6, 0.81], rt.mat(0xb08a3a, { metalness: 0.8, roughness: 0.35 }));
    statueGroup.add(plaque);
    const statue = new Actor('statueFigure', STATUE_CHAR);
    statue.root.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = new THREE.MeshStandardMaterial({ color: 0xb6b2a8, roughness: 0.9 });
    });
    statue.root.position.y = 1.24;
    statue.pose('Sword', 0.45);
    statueGroup.add(statue.root);
    statueGroup.position.set(0.4, 0, -1.1);
    rt.add(statueGroup);
    rt.tag('statue', statueGroup);

    // Flattened mailbox
    const mailbox = new THREE.Group();
    rt.box([0.55, 0.12, 0.8], [0, 0.06, 0], rt.mat(0x2c4a8a, { metalness: 0.4, roughness: 0.5 }), { parent: mailbox });
    rt.box([0.04, 0.35, 0.12], [0.3, 0.18, 0.2], rt.mat(0xc0392b), { parent: mailbox }).rotation.z = -0.4;
    rt.cylinder(0.04, 0.04, 0.25, [0, 0.13, -0.5], rt.mat(0x4a2e18), { parent: mailbox }).rotation.x = 1.3;
    mailbox.position.set(-2.2, 0, 0.6);
    mailbox.rotation.y = 0.3;
    rt.add(mailbox);
    rt.tag('mailbox', mailbox);

    // Parasol and brochure stand
    rt.tag('parasol', rt.add(makeParasol(rt, [3.6, 0, -1.0])));
    const stand = new THREE.Group();
    rt.box([0.7, 0.9, 0.4], [0, 0.45, 0], new THREE.MeshStandardMaterial({ map: planksTexture('#6a4426', [1, 1], 4) }), { parent: stand });
    for (const x of [-0.18, 0.18]) {
      rt.box([0.24, 0.32, 0.04], [x, 1.02, 0.05], rt.mat(0x3a8fd0), { parent: stand }).rotation.x = -0.25;
    }
    stand.position.set(4.6, 0, -0.6);
    stand.rotation.y = -0.35;
    rt.add(stand);
    rt.tag('stand', stand);

    // The goat, tied to a bollard
    const goat = makeGoat();
    goat.position.set(-6.2, 0, 0.4);
    goat.rotation.y = 0.5;
    rt.add(goat);
    rt.tag('goat', goat);
    const rope = rt.cylinder(0.015, 0.015, 1.4, [-6.9, 0.45, -0.3], rt.mat(0xc8b080), { segments: 4 });
    rope.rotation.set(0.9, 0, 0.9);
    rt.onUpdate((_, t) => animateGoat(goat, t));

    // Old Gaffer on his barrel, spyglass in hand
    rt.model('Prop_Barrel', [7.2, 0, -0.2], { rotY: 0.3 });
    const gaffer = rt.actor('sailor', GAFFER_CHAR, { x: 7.2, z: 0.05 }, { x: 0, z: 6 });
    gaffer.root.position.y = 0.42;
    gaffer.pose('Duck', 0.5);
    const spyglass = rt.cylinder(0.02, 0.03, 0.28, [7.45, 0.95, 0.35], rt.mat(0xb08a3a, { metalness: 0.6, roughness: 0.45 }), { segments: 10 });
    spyglass.rotation.set(0.3, 0, 1.2);
    rt.tag('spyglassProp', spyglass);

    // Ysaline (only during the prologue)
    rt.actor('ysaline', YSALINE_CHAR, { x: -1.2, z: 2.6 }, { x: -3, z: 2.6 });
  },

  update(g, rt) {
    const goat = rt.get('goat');
    goat?.getObjectByName('brochure')?.traverse((c) => (c.visible = !g.flags.goatFed));
    const spyglass = rt.get('spyglassProp');
    if (spyglass) spyglass.visible = !g.flags.sailorFixed;
  },

  hotspots: [
    {
      id: 'ship',
      name: 'the Second Wind',
      walkTo: { x: -8.5, z: 0.6 },
      verbs: {
        look: (g) => g.say('My ship, the Second Wind. She survived the cannonball better than my mailbox did.'),
        open: (g) => g.say('Not now. I have an island to get back first. Mine, specifically.'),
        use: (g) => g.say("I'm not leaving. They've only just declared me dead; I want to know why."),
      },
    },
    {
      id: 'sea',
      name: 'sea',
      box: { center: [6, -0.6, -20], size: [80, 1, 30] },
      walkTo: { x: 1, z: 0.4 },
      verbs: {
        look: (g) => g.say("The sea. Smarm hasn't sold it yet. Give him time."),
        pickup: (g) => g.say('It keeps slipping through my fingers.'),
      },
    },
    {
      id: 'statue',
      name: 'memorial statue',
      walkTo: { x: 0.6, z: 1.2 },
      faceTo: { x: 0.4, z: -1.1 },
      verbs: {
        look: async (g) => {
          await g.say('A memorial statue of me. Great likeness. Except the chin. The chin is much improved.');
          await g.say("The plaque says: 'Captain Barnaby Shortrope. Tragically deceased. Certified by O. Smarm.'");
          await g.say('Deceased?! I was on my honeymoon!');
          g.flags.sawStatue = true;
        },
        talk: (g) => g.say('Hello, handsome.'),
        pickup: (g) => g.say("It's heavier than me. And better looking, apparently."),
      },
    },
    {
      id: 'mailbox',
      name: 'mailbox',
      walkTo: { x: -2.0, z: 1.6 },
      verbs: {
        look: (g) => g.say('My mailbox. Well. My mail-pancake.'),
        open: async (g) => {
          await g.say("There's a letter inside, slightly flattened.");
          await g.say("'Dear Mr Shortrope (deceased), your house has been sold. Kind regards, O. Smarm.'");
          await g.say('Charming. Ysaline is going to love this.');
        },
        pickup: (g) => g.say("It's part of the dock now."),
      },
    },
    {
      id: 'parasol',
      name: 'advertising parasol',
      walkTo: { x: 3.4, z: 0.8 },
      verbs: {
        look: (g) =>
          g.say("'Ruckus Waves Residence. Live forever, pay forever.' There's a cannonball-shaped dent in it. My work."),
        pickup: (g) => g.say("It's bolted down. Smarm bolts everything down. Except the truth."),
        use: (g) => g.say('One cannonball per day is my limit.'),
      },
    },
    {
      id: 'stand',
      name: 'brochure stand',
      walkTo: { x: 4.5, z: 0.7 },
      verbs: {
        look: (g) => g.say('A stand full of timeshare brochures. Help yourself, says the sign. Help, says my wallet.'),
        pickup: async (g) => {
          if (g.has('brochure')) {
            await g.say('One is enough. One is already too many.');
            return;
          }
          g.addItem('brochure');
          await g.say('I take a brochure. Know your enemy.');
        },
      },
    },
    {
      id: 'goat',
      name: 'goat',
      walkTo: { x: -5.1, z: 1.4 },
      visible: (g) => !g.has('goat') && !g.flags.goatParked,
      verbs: {
        look: (g) =>
          g.flags.goatFed
            ? g.say('The goat is gazing at me with total devotion. Or at my pockets.')
            : g.say('A goat, chewing a timeshare brochure with deep satisfaction.'),
        talk: async (g) => {
          await g.sayAs(GOAT, 'Meeeh.');
          await g.say('My thoughts exactly.');
        },
        pickup: async (g) => {
          if (!g.flags.goatFed) {
            await g.say("She won't budge. She's hungry, and she's eyeing my hat.");
            return;
          }
          g.addItem('goat');
          await g.say('I tuck the goat under my arm. Pirates have done stranger things. Probably.');
        },
      },
      giveWith: {
        brochure: async (g) => {
          g.removeItem('brochure');
          g.flags.goatFed = true;
          await g.say('She swallows the whole brochure, including the small print.');
          await g.sayAs(GOAT, 'Meeeeh!');
          await g.say("I think she'd follow me anywhere now.");
        },
      },
      useWith: {
        brochure: (g) => g.say('Maybe I should just give it to her.'),
      },
    },
    {
      id: 'sailor',
      name: 'old sailor',
      walkTo: { x: 5.6, z: 1.7 },
      verbs: {
        look: (g) =>
          g.flags.sailorFixed
            ? g.say('Old Gaffer, proudly sitting on his new oak leg. He could stand now. He just prefers not to.')
            : g.say("An old sailor with a wooden leg and a lovely brass spyglass. The leg looks... hungry? No. Eaten."),
        talk: (g) =>
          g.dialogue('gaffer', [
            {
              text: "Ahoy! It's me, Barnaby Shortrope!",
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, "Shortrope? Can't be. I went to your funeral. Lovely do. Free sandwiches.");
                await g.say("I'm not dead!");
                await g.sayAs(GAFFER, "That's what they all say. At first.");
              },
            },
            {
              text: 'What happened while I was away?',
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, 'Fellow called Smarm. Teeth like a lighthouse. Bought the harbour, the houses, the gulls.');
                await g.sayAs(GAFFER, 'Then he waved your death certificate about. Stamped and everything.');
                await g.sayAs(GAFFER, "Governor Ysaline's been 'temporarily retired'. By him.");
              },
            },
            {
              text: 'Can I borrow your spyglass?',
              when: (g) => !g.flags.sailorFixed,
              run: async (g) => {
                await g.sayAs(GAFFER, "Can't hand it over without getting up. And I can't get up.");
                await g.sayAs(GAFFER, "Termites got into me leg. One step and I'm kindling.");
                g.flags.knowsLeg = true;
              },
            },
            {
              text: "How do I prove I'm alive?",
              when: (g) => !!g.flags.sawStatue,
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, 'Bureau of the Living and Similar, on the square. They know about these things.');
                await g.sayAs(GAFFER, "Bring a sandwich. The queue's been known to outlive people.");
              },
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(GAFFER, 'Mind the termites.');
                return 'exit';
              },
            },
          ]),
      },
      useWith: { chairleg: (g) => swapLeg(g) },
      giveWith: { chairleg: (g) => swapLeg(g) },
    },
    {
      id: 'ysaline',
      name: 'Ysaline',
      visible: (g) => !g.flags.ysalineLeft,
      verbs: {
        look: (g) => g.say('My wife, Ysaline. Governor of Ruckus Island and the finest sword in the archipelago.'),
      },
    },
    {
      id: 'toSquare',
      name: 'Town square',
      box: { center: [11.4, 1.5, 2.2], size: [1.6, 3, 5] },
      walkTo: { x: 10.6, z: 2.4 },
      exitTo: { scene: 'square', at: { x: -10.4, z: 2.2 }, faceTo: { x: 0, z: 2.2 } },
    },
  ],

  onEnter: async (g) => {
    if (g.flags.introDone) return;
    await g.narrate('Escape from Ruckus Island\n\nPrologue: home from the honeymoon');
    await g.narrate("Three months after the wedding, the Shortropes' ship docks at Port Ruckus. A cannon fires at them.");
    await g.narrate("It's the new doorman of the 'Ruckus Waves Residence'. He doesn't like visitors.");
    await g.narrate('Barnaby flips an advertising parasol, bounces the cannonball back... and flattens his own mailbox.');
    await g.sayAs(YSALINE, 'Nice shot, darling. Your mailbox will never recover.');
    await g.say('It had a good life.');
    await g.sayAs(YSALINE, "Something's wrong. Nobody has saluted me since we docked. I'm going to the governor's office.");
    await g.sayAs(YSALINE, 'Try not to get into trouble. Or killed.');
    const ysaline = g.actor('ysaline');
    if (ysaline) {
      await ysaline.moveTo({ x: 4, z: 3.6 });
      await ysaline.moveTo({ x: 13, z: 3.4 });
    }
    g.flags.ysalineLeft = true;
    g.flags.introDone = true;
    await g.say("Killed? Me? I'm Barnaby Shortrope, terror of the seven seas!");
    await g.say('Hm. Was that statue there before?');
  },
};

async function swapLeg(g: Game) {
  g.removeItem('chairleg');
  g.flags.sailorFixed = true;
  await g.say('Here. Try this leg. Barely used.');
  await g.sayAs(GAFFER, 'A chair leg? Oak! Termite-proof!');
  await g.sayAs(GAFFER, "...It fits! I can stand! I haven't stood since the Battle of the Soggy Biscuit!");
  await g.sayAs(GAFFER, "Here, take the spyglass. Can't stand AND look at things, at my age.");
  g.addItem('spyglass');
}
