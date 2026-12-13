import * as THREE from 'three';
import { Actor } from '../../engine/actor';
import { planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { createWater } from '../../engine/water';
import { ALDO, ALDO_CHAR, GAFFER, GAFFER_CHAR, GOAT, GUSTAVE, MOPSY, MOPSY_CHAR, STATUE_CHAR, YSALINE, YSALINE_CHAR } from '../characters';
import { animateGoat, lampPost, makeGoat, makeParasol } from '../props';
import { bollard, crate, lobsterPot, ropeCoil, stringLights } from '../dressing';
import { animateCrab, crumb, crumbSpot, CRUMB_TOTAL, makeCrab } from '../sets';
import { chinCount, CHIN_NEEDED } from '../quests';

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
      sunColor: 0xffc49a,
      sunIntensity: 1.9,
      hemiSky: 0x9cb0ff,
      hemiGround: 0x6a4630,
      hemiIntensity: 0.85,
      fog: 0x8a7a8e,
      fogDensity: 0.0014,
      exposure: 0.46,
      turbidity: 4,
      rayleigh: 2.2,
      mie: 0.003,
      clouds: 0.45,
      shadowBox: [-14, 14, -10, 8],
    });
    // A gentle glow on lamps only, not on the whole sky
    rt.bloom = { strength: 0.2, threshold: 1.4 };

    // Sea
    const water = createWater({ size: 900, deep: 0x0f3352, shallow: 0x266a8a, sky: 0x9a7a90, sunColor: 0xc08a60, sunDirection: sunDir });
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
    rt.model('Prop_Bucket_Fishes', [2.2, 0, -1.6], { rotY: -0.4, tag: 'fishBucket' });
    rt.model('Prop_Anchor', [-3.8, 0, -1.6], { rotY: 0.3 });
    rt.model('Prop_Chest_Closed', [9.6, 0, 1.6], { rotY: -1.2 });
    // The front edge of the quay: mooring posts, coiled ropes, crates and pots
    for (const x of [-6.2, 0.8, 7.4]) bollard(rt, [x, 0, DOCK_FRONT - 0.35]);
    ropeCoil(rt, [-5.4, 0, DOCK_FRONT - 0.45], 1.1);
    ropeCoil(rt, [1.6, 0, DOCK_FRONT - 0.4], 0.9);
    crate(rt, [4.6, 0, DOCK_FRONT - 0.5], 0.7, 0.2);
    crate(rt, [5.3, 0, DOCK_FRONT - 0.45], 0.55, -0.3, 0x8a6a3a);
    crate(rt, [4.8, 0.7, DOCK_FRONT - 0.5], 0.5, 0.6, 0xa88a5a);
    lobsterPot(rt, [-2.6, 0, DOCK_FRONT - 0.5], 0.3);
    lobsterPot(rt, [-1.9, 0, DOCK_FRONT - 0.4], -0.5);
    stringLights(rt, [-4.5, 3.1, -1.9], [5.5, 3.1, -1.9], { droop: 0.9, lights: 0 });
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

    // Interlude: a heap of sand delivered for Smarm's beach volleyball, and Mopsy sitting on it
    const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), rt.mat(0xe2c890, { roughness: 1 }));
    heap.scale.set(1.1, 0.45, 0.9);
    heap.position.set(-6.4, 0, -1.3);
    heap.castShadow = heap.receiveShadow = true;
    rt.add(heap);
    rt.tag('sandHeap', heap);
    const mopsy = rt.actor('mopsy', MOPSY_CHAR, { x: -6.4, z: -1.1 }, { x: -2, z: 6 });
    mopsy.root.position.y = 0.3;
    mopsy.pose('Duck', 0.5);
    rt.actor('aldo', ALDO_CHAR, { x: 9.8, z: -0.4 }, { x: 4, z: 6 });

    // Gustave, sworn crab and notary
    const crab = makeCrab();
    crab.position.set(1.7, 0, 0.4);
    crab.rotation.y = -1.2;
    rt.add(crab);
    rt.tag('gustave', crab);
    rt.onUpdate((_, t) => animateCrab(crab, t));

    // The statue's improved chin (side quest)
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0xb6b2a8, roughness: 0.9 }));
    chin.scale.set(1.2, 0.9, 1.1);
    chin.position.set(0.4, 3.0, -0.72);
    rt.add(chin);
    rt.tag('bigChin', chin);

    crumb(rt, 'crumbQ1', [-1.0, 0, 3.7]);
    crumb(rt, 'crumbQ2', [6.0, 0, 3.9]);
  },

  update(g, rt) {
    const chin = rt.get('bigChin');
    if (chin) chin.visible = !!g.flags.bigChin;
    const bucket = rt.get('fishBucket');
    if (bucket) bucket.visible = !g.flags.tookBucket;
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
        look: (g) =>
          g.flags.deckSand && g.flags.deckPalm
            ? g.say('The Second Wind, now with a beach on deck. Every sailor\'s dream. Every sailor\'s nightmare, too.')
            : g.say('My ship, the Second Wind. She survived the cannonball better than my mailbox did.'),
        open: (g) => sail(g),
        use: (g) => sail(g),
        walk: (g) => sail(g),
      },
      useWith: {
        sandBucket: async (g) => {
          g.removeItem('sandBucket');
          g.flags.deckSand = true;
          await g.say('I spread the sand all over the deck. Very convincing. If you squint. And are seasick.');
        },
        palm: async (g) => {
          g.removeItem('palm');
          g.flags.deckPalm = true;
          await g.say('And a potted palm by the wheel. Welcome to Beach Deck.');
        },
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
          if (g.flags.actOneDone && !g.flags.bigChin) await g.say('Everyone has an opinion on that chin. I should collect them. Then ignore them.');
        },
        talk: (g) => g.say('Hello, handsome.'),
        pickup: (g) => g.say("It's heavier than me. And better looking, apparently."),
      },
      useWith: {
        clay: (g) => sculpt(g),
      },
      giveWith: {
        clay: (g) => sculpt(g),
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
          await g.say("'Dear Mr Shortrope (deceased), your house has been sold for 7,350 doubloons. Kind regards, O. Smarm.'");
          await g.say('7,350! For a house with a sea view and a goat! Ysaline is going to love this.');
          g.flags.knowsPrice = true;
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
              text: "What do you think of my statue's chin?",
              when: (g) => !!g.flags.sawStatue && !g.flags['chin:gaffer'] && !g.flags.bigChin,
              run: async (g) => {
                await g.sayAs(GAFFER, "Seen bigger. On a whale. Trim it, Captain, it'll scare the fish.");
                g.flags['chin:gaffer'] = true;
                await g.say(`Opinion ${g.count('chin:')} on the chin. Noted.`);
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
      id: 'fishBucket',
      name: 'bucket of fish',
      walkTo: { x: 2.2, z: 0.4 },
      visible: (g) => !g.flags.tookBucket,
      verbs: {
        look: (g) => g.say('A bucket of herrings, abandoned by a fisherman who has bought a timeshare.'),
        pickup: async (g) => {
          g.flags.tookBucket = true;
          g.addItem('bucketFish');
          await g.say('A bucket of fish. Smells like opportunity. And fish.');
        },
      },
    },
    {
      id: 'sandHeap',
      name: 'heap of sand',
      walkTo: { x: -5.6, z: 0.7 },
      visible: (g) => !!g.flags.actOneDone,
      verbs: {
        look: (g) => g.say("A heap of sand, delivered for Smarm's beach volleyball court. The only dry land Mopsy trusts."),
        pickup: (g) => g.say('With my bare hands? I need something to carry it in.'),
      },
      useWith: {
        bucket: async (g) => {
          g.removeItem('bucket');
          g.addItem('sandBucket');
          await g.say('I fill the bucket with sand. A beach to go.');
        },
        bucketFish: (g) => g.say('The bucket is full of fish. Sand and herrings would make a very regional dish.'),
      },
    },
    {
      id: 'mopsy',
      name: 'Mopsy',
      walkTo: { x: -5.4, z: 0.9 },
      visible: (g) => !!g.flags.actOneDone && !g.flags.crewMopsy,
      verbs: {
        look: (g) => g.say('Mopsy, navigator. Best charts in the archipelago, worst stomach. She only reads maps on dry land.'),
        talk: (g) =>
          g.dialogue('mopsy', [
            {
              text: 'Fancy a voyage? Five islands, one Great Stamp, no refunds.',
              when: (g) => !(g.flags.deckSand && g.flags.deckPalm),
              run: async (g) => {
                await g.sayAs(MOPSY, 'A voyage? On a boat? On the WATER?');
                await g.sayAs(MOPSY, "I only read maps on dry land. The moment it moves, I'm green and the map's in the sea.");
                await g.sayAs(MOPSY, 'Find me a boat that feels like a beach, Captain, and I\'ll navigate you to the moon.');
                g.flags.knowsMopsy = true;
              },
            },
            {
              text: "Come and see the Second Wind. She's... a beach now.",
              when: (g) => !!(g.flags.deckSand && g.flags.deckPalm),
              run: async (g) => {
                await g.sayAs(MOPSY, 'Sand underfoot... a palm... the gentle sound of... is that the sea?');
                await g.say("It's a seashell. Hold it to your ear. Don't look over the side.");
                await g.sayAs(MOPSY, "Captain, it's a beach. I'm in! Navigator Mopsy, reporting for dry duty.");
                g.flags.crewMopsy = true;
                await crewCheck(g);
                return 'exit';
              },
            },
            {
              text: 'Bye, Mopsy.',
              run: async (g) => {
                await g.sayAs(MOPSY, 'Mind the edge of the dock. It moves when you look at it.');
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'aldo',
      name: 'Big Aldo',
      walkTo: { x: 8.9, z: 0.8 },
      visible: (g) => !!g.flags.actOneDone && !g.flags.crewAldo,
      verbs: {
        look: (g) => g.say('Big Aldo, the finest gunner in the archipelago. He has never fired a shot. He has feelings about it.'),
        talk: (g) =>
          g.dialogue('aldo', [
            {
              text: 'Aldo! Join my crew. We may need to blow up the odd wall.',
              run: async (g) => {
                await g.sayAs(ALDO, "I don't fire at things with feelings, Captain.");
                await g.say("Walls don't have feelings.");
                await g.sayAs(ALDO, "That's what they said about the lighthouse. It cried for a week. Well, it leaked.");
                await g.sayAs(ALDO, "Bring me a doctor's note. Signed. Stating that a wall has no feelings. Then I'm yours.");
                g.flags.knowsAldo = true;
              },
            },
            {
              text: "Who's a doctor around here?",
              when: (g) => !!g.flags.knowsAldo,
              run: (g) => g.sayAs(ALDO, "Doc Wobble, at the Touchy Herring. Ship's surgeon. Retired. Mostly from medicine."),
            },
            {
              text: 'See you, Aldo.',
              run: async (g) => {
                await g.sayAs(ALDO, 'Be gentle with the bollards. They\'ve been through a lot.');
                return 'exit';
              },
            },
          ]),
      },
      giveWith: {
        wallNote: async (g) => {
          g.removeItem('wallNote');
          await g.sayAs(ALDO, "'This wall has no feelings.' Signed and everything!");
          await g.sayAs(ALDO, 'Oh, the poor thing. Imagine having no feelings. Right. I\'m in, Captain.');
          await g.sayAs(ALDO, "Call me when there's a heartless wall to knock down. I'll be on board, crying quietly.");
          g.flags.crewAldo = true;
          g.addItem('aldo');
          await crewCheck(g);
        },
      },
    },
    {
      id: 'gustave',
      name: 'Gustave the crab',
      walkTo: { x: 1.4, z: 1.6 },
      visible: (g) => !!g.flags.actOneDone,
      verbs: {
        look: (g) => g.say('Gustave, sworn crab. Notary, witness to everything, paid in crumbs. He has a tiny hat. It is very official.'),
        talk: (g) =>
          g.dialogue('gustave', [
            {
              text: 'Who are you?',
              once: true,
              run: async (g) => {
                await g.sayAs(GUSTAVE, '*click click* Gustave. Sworn notary. I witness everything. Absolutely everything.');
                await g.sayAs(GUSTAVE, 'My fee is crumbs. Rare ones. Thirty of them, and I will notarise anything you like.');
                await g.say('Anything?');
                await g.sayAs(GUSTAVE, 'Your right to a second ending, for instance. Very popular with heroes.');
                g.flags.metGustave = true;
              },
            },
            {
              text: 'Where do I find rare crumbs?',
              when: (g) => !!g.flags.metGustave,
              run: (g) => g.sayAs(GUSTAVE, `Everywhere people eat and nobody sweeps. Two per place, roughly. You have ${g.count('crumb:')} of ${CRUMB_TOTAL}.`),
            },
            {
              text: 'Goodbye, Gustave.',
              run: async (g) => {
                await g.sayAs(GUSTAVE, 'Witnessed. *click*');
                return 'exit';
              },
            },
          ]),
      },
      giveWith: {
        crumbs: async (g) => {
          const n = g.count('crumb:');
          if (n < CRUMB_TOTAL) {
            await g.sayAs(GUSTAVE, `${n} crumbs? My fee is ${CRUMB_TOTAL}. A notary who works for less is a hobbyist.`);
            return;
          }
          g.removeItem('crumbs');
          g.flags.secondEnding = true;
          await g.sayAs(GUSTAVE, '*munch* Thirty rare crumbs. Exquisite. Especially the one from the hold.');
          await g.sayAs(GUSTAVE, 'I hereby notarise your right to a second ending. *click* Witnessed.');
        },
      },
    },
    crumbSpot('crumbQ1', [-1.0, 0, 3.7]),
    crumbSpot('crumbQ2', [6.0, 0, 3.9]),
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
      verbs: {
        walk: (g) =>
          g.flags.actVDone && !g.flags.gameWon
            ? g.goto('ceremony', { x: -10.4, z: 2.2 }, { x: 0, z: 2.2 })
            : g.goto('square', { x: -10.4, z: 2.2 }, { x: 0, z: 2.2 }),
      },
    },
  ],

  onEnter: async (g) => {
    if (g.flags.allPieces && !g.flags.robbed) {
      await robbery(g);
      return;
    }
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

async function sail(g: Game) {
  if (!g.flags.actOneDone) {
    await g.say("I'm not leaving. They've only just declared me dead; I want to know why.");
    return;
  }
  if (!g.flags.crewReady) {
    const missing = [!g.flags.crewMopsy && 'a navigator', !g.flags.crewAldo && 'a gunner', !g.flags.crewQuill && 'a cook'].filter(Boolean);
    await g.say(`No boat leaves port with fewer than three crew. I still need ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`);
    return;
  }
  await g.goto('deck', { x: 0, z: 2 }, { x: 0, z: -4 });
}

/** Called when someone joins: once the three are aboard, the boat can sail. */
export async function crewCheck(g: Game) {
  if (g.flags.crewMopsy && g.flags.crewAldo && g.flags.crewQuill && !g.flags.crewReady) {
    g.flags.crewReady = true;
    await g.narrate('A navigator, a gunner and a cook. The Second Wind has a crew.\n\nBoard her on the quay to sail to the five islands.');
  }
}

/** Act III opening: back home with the five pieces, Barnaby is robbed and wakes up at the club. */
async function robbery(g: Game) {
  g.flags.robbed = true;
  await g.say('Home! Five pieces of the Great Stamp, safe in my pockets. Nothing can go wrong now.');
  await g.narrate('Something goes wrong.\n\nA sack. A smell of sun cream. A voice: "Welcome, valued guest!"');
  for (const piece of ['ink', 'die', 'instructions', 'inkpad', 'oath']) g.removeItem(piece);
  await g.narrate('Act III: the escape');
  await g.goto('club', { x: -2, z: 2.6 }, { x: 0, z: 0 });
}


/** Side quest: after five opinions on the chin, the clay makes it bigger. */
async function sculpt(g: Game) {
  if (chinCount(g) < CHIN_NEEDED) {
    await g.say(`Art is a democracy. I need more opinions on the chin first: ${chinCount(g)} of ${CHIN_NEEDED}.`);
    return;
  }
  g.removeItem('clay');
  g.flags.bigChin = true;
  await g.say('Five opinions, all unanimous: "less chin". So, naturally...');
  await g.say('...MORE chin. There. Now it looks like me on a good day. A very good day.');
}
