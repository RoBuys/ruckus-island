import * as THREE from 'three';
import { planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { YSALINE } from '../characters';
import { animateGoat, lantern, makeGoat } from '../props';
import { crumb, crumbSpot } from '../sets';
import { room } from './tavern';
import { crate, lightShaft, ropeCoil } from '../dressing';

/** Below deck on the floating showroom: Barnaby, packed as luggage, makes chaos upstairs. */
export const hold: Scene = {
  id: 'hold',
  title: 'The showroom hold',
  camera: { position: [0, 3.0, 9.2], target: [0, 1.3, -1], fov: 48, follow: 0.25 },
  walkArea: [
    { x: -5.4, z: -1.2 },
    { x: 5.4, z: -1.2 },
    { x: 5.4, z: 3.4 },
    { x: -5.4, z: 3.4 },
  ],

  build(rt) {
    rt.interior({ background: 0x060406, ambient: 0x7a6050, ambientIntensity: 0.75, exposure: 1.2 });
    const wood = new THREE.MeshStandardMaterial({ map: planksTexture('#4a3020', [4, 2], 61), roughness: 0.9 });
    room(rt, { width: 12, depth: 9, height: 3.4, floor: wood, wall: wood, beams: rt.mat(0x2a1a0e) });

    // Luggage, including the trunk Barnaby arrived in
    const trunk = new THREE.Group();
    rt.box([1.2, 0.7, 0.7], [0, 0.35, 0], rt.mat(0x6a3a1a), { parent: trunk });
    rt.box([1.24, 0.08, 0.74], [0, 0.7, 0], rt.mat(0xd4af37, { metalness: 0.7 }), { parent: trunk });
    trunk.position.set(-4.0, 0, 1.0);
    trunk.rotation.y = 0.3;
    rt.add(trunk);
    rt.tag('trunk', trunk);
    for (const [x, z, s] of [[-4.6, -3.2, 1], [-3.4, -3.4, 0.8], [4.6, -3.0, 1.1]]) rt.model('Prop_Chest_Closed', [x, 0, z], { scale: s, rotY: x });

    // Crates
    const crateMat = new THREE.MeshStandardMaterial({ map: planksTexture('#8a6a3a', [1, 1], 63), roughness: 0.9 });
    const sardines = rt.box([0.9, 0.7, 0.7], [-1.6, 0.35, -3.2], crateMat);
    rt.tag('sardineCrate', sardines);
    rt.sign(['SARDINES'], 0.8, [-1.6, 0.4, -2.84], { bg: '#8a6a3a', fg: '#1a0f08' });
    const goatCrate = rt.box([1.3, 1.1, 1.0], [1.4, 0.55, -3.0], crateMat);
    rt.tag('goatCrate', goatCrate);
    rt.sign(['LIVESTOCK', 'DO NOT OPEN'], 1.0, [1.4, 0.7, -2.48], { bg: '#8a6a3a', fg: '#a83a2a' });
    const goat = makeGoat();
    goat.position.set(2.8, 0, -1.6);
    goat.getObjectByName('brochure')?.traverse((c) => (c.visible = false));
    rt.add(goat);
    rt.tag('goat', goat);
    rt.onUpdate((_, t) => animateGoat(goat, t));

    // Pipes going up: the sauna vent, the dumbwaiter, the speaking tube
    const brass = rt.mat(0xc89a3a, { metalness: 0.85, roughness: 0.3 });
    const vent = new THREE.Group();
    rt.cylinder(0.25, 0.25, 3.0, [0, 1.9, 0], rt.mat(0x6a6a70, { metalness: 0.6 }), { parent: vent });
    rt.box([0.7, 0.5, 0.3], [0, 0.6, 0.2], rt.mat(0x6a6a70, { metalness: 0.6 }), { parent: vent });
    vent.position.set(4.6, 0, -1.2);
    rt.add(vent);
    rt.tag('vent', vent);
    rt.sign(['SAUNA VENT'], 0.8, [4.6, 1.1, -0.78], { bg: '#3a3a40', fg: '#ffffff' });
    const dumb = new THREE.Group();
    rt.box([1.0, 1.2, 0.8], [0, 1.0, 0], rt.mat(0x3a3a40, { metalness: 0.4 }), { parent: dumb });
    rt.box([0.8, 0.9, 0.05], [0, 1.0, 0.41], rt.mat(0x1a1a1a), { parent: dumb });
    dumb.position.set(-0.2, 0, -3.9);
    rt.add(dumb);
    rt.tag('dumbwaiter', dumb);
    rt.sign(['TO MODEL KITCHEN'], 1.0, [-0.2, 1.85, -3.48], { bg: '#3a3a40', fg: '#ffffff' });
    const tube = new THREE.Group();
    rt.cylinder(0.04, 0.04, 2.0, [0, 2.2, 0], brass, { parent: tube });
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 16, 1, true), brass);
    horn.rotation.x = -Math.PI / 2;
    horn.position.set(0, 1.25, 0.12);
    tube.add(horn);
    tube.position.set(-2.6, 0, -4.2);
    rt.add(tube);
    rt.tag('tube', tube);

    // Porthole with seagulls circling outside
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshStandardMaterial({ color: 0x8ac8f0, emissive: 0x3a6a8a }));
    port.position.set(-5.96, 1.8, -0.6);
    port.rotation.y = Math.PI / 2;
    rt.add(port);
    rt.tag('porthole', port);

    lantern(rt, [0, 3.0, -0.5], 9, true);
    lantern(rt, [-4, 2.8, -1.5], 6);
    // Daylight through the deck hatch, ropes, barrels and crates
    rt.box([1.4, 0.06, 1.0], [2.2, 3.38, 1.4], new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xfff0d0, emissiveIntensity: 1.6 }));
    lightShaft(rt, [2.2, 3.36, 1.4], [2.6, 0, 2.0], 1.2, 0xfff0d0, 0.14);
    rt.pointLight(0xfff0d8, 4, 5, [2.4, 1.2, 1.8]);
    ropeCoil(rt, [5.0, 0, 1.8], 1.0);
    rt.model('Prop_Barrel', [5.3, 0, 0.2], { rotY: 0.4 });
    rt.model('Prop_Barrel', [5.0, 0, -0.6], { rotY: 1.4, scale: 0.9 });
    crate(rt, [-5.3, 0, -1.4], 0.7, 0.2);
    crate(rt, [-5.2, 0.7, -1.4], 0.5, -0.3, 0x8a6a3a);

    crumb(rt, 'crumbY1', [3.6, 0, 2.6]);
    crumb(rt, 'crumbY2', [-2.8, 0, -1.0]);
  },

  update(g, rt) {
    const goat = rt.get('goat');
    if (goat) goat.visible = !!g.flags.goatOut && !g.flags.goatInKitchen && !g.has('goat');
  },

  onEnter: async (g) => {
    if (g.flags.holdIntro || g.heroId !== 'barnaby') return;
    g.flags.holdIntro = true;
    await g.narrate('Barnaby climbs out of a trunk labelled "FRAGILE: BILLIONAIRE\'S SHOES".');
    await g.say('Right. Below deck. Ysaline is upstairs charming Smarm. My job: chaos. Quiet chaos. Luggage chaos.');
  },

  hotspots: [
    {
      id: 'trunk',
      name: 'trunk',
      walkTo: { x: -3.4, z: 1.8 },
      verbs: {
        look: (g) => g.say("The trunk I came in. 'FRAGILE: BILLIONAIRE'S SHOES'. I was the shoes."),
        open: (g) => g.say('I am not getting back in there. There was a shoehorn.'),
      },
    },
    {
      id: 'sardineCrate',
      name: 'crate of sardines',
      walkTo: { x: -1.6, z: -1.2 },
      verbs: {
        look: (g) => g.say('A crate of sardines in olive oil. Every seagull in the archipelago dreams of this crate.'),
        open: (g) => takeSardines(g),
        pickup: (g) => takeSardines(g),
      },
    },
    {
      id: 'goatCrate',
      name: 'livestock crate',
      walkTo: { x: 1.4, z: -1.2 },
      verbs: {
        look: (g) => g.say("'LIVESTOCK. DO NOT OPEN.' Something inside is chewing the label from the other side."),
        open: async (g) => {
          if (g.flags.goatOut) return g.say("It's empty. Apart from bits of label.");
          g.flags.goatOut = true;
          await g.narrate('The crate bursts open. A goat trots out, chewing a timeshare contract.');
          await g.say("MY goat! She followed me aboard! She has excellent taste in paperwork.");
        },
      },
    },
    {
      id: 'goat',
      name: 'goat',
      walkTo: { x: 2.4, z: -0.4 },
      visible: (g) => !!g.flags.goatOut && !g.flags.goatInKitchen && !g.has('goat'),
      verbs: {
        look: (g) => g.say('My goat. She looks at the ceiling with the face of someone who smells a kitchen.'),
        talk: (g) => g.say('Who\'s a good goat? Who\'s going to ruin a model kitchen? Yes you are.'),
        pickup: async (g) => {
          g.addItem('goat');
          await g.say('I pick up the goat. She allows it. For now.');
        },
      },
    },
    {
      id: 'vent',
      name: 'sauna vent',
      walkTo: { x: 4.4, z: -0.2 },
      verbs: { look: (g) => g.say('The vent goes straight up to the sauna. The porthole is open. Seagulls are circling outside. Hmm.') },
      useWith: {
        sardines: async (g) => {
          if (!g.flags.smarmTrusts) return g.say("Not yet. I'll wait for Ysaline's signal. Too early and Smarm gets suspicious.");
          g.removeItem('sardines');
          g.flags.gullsInSauna = true;
          await g.narrate('Barnaby stuffs the sardines into the vent and opens the porthole wide. Every seagull for miles follows the smell... up into the sauna.');
          await g.narrate('Upstairs, a scream. Smarm\'s voice: "WHO LET THE SEAGULLS INTO THE SAUNA?!"');
          await doneCheck(g);
        },
      },
    },
    {
      id: 'dumbwaiter',
      name: 'dumbwaiter',
      walkTo: { x: -0.2, z: -1.2 },
      verbs: {
        look: (g) => g.say('A dumbwaiter to the model kitchen. Just big enough for a cake. Or a medium goat.'),
        use: (g) => g.say("It goes up to the kitchen. I'm not a cake. I need to send up something more... disruptive."),
      },
      useWith: {
        goat: async (g) => {
          if (!g.flags.smarmTrusts) return g.say("Not yet. I'll wait for Ysaline's signal.");
          g.removeItem('goat');
          g.flags.goatInKitchen = true;
          await g.narrate('Barnaby loads the goat into the dumbwaiter and hauls the rope. Ding! Model kitchen.');
          await g.narrate('Upstairs, a crash, then the investor: "THE OVEN! SHE\'S EATING THE DISPLAY OVEN!"');
          await doneCheck(g);
        },
      },
    },
    {
      id: 'tube',
      name: 'speaking tube',
      walkTo: { x: -2.6, z: -1.2 },
      verbs: {
        look: (g) => g.say('A brass speaking tube. It goes up to the showroom. Smarm uses it to shout at the staff.'),
        talk: async (g) => {
          if (!g.flags.smarmTrusts) {
            await g.say('Ysaline? ...I can hear her upstairs, being charming. I\'ll wait until she needs me.');
            return;
          }
          if (g.flags.toldPrice) return g.say('Ysaline? ...She knows the number. Now she needs the room empty.');
          await g.say("(whispering) Ysaline! The safe combination: the price of my house. 7,350 doubloons. It's burned into my memory.");
          await g.sayAs(YSALINE, '(from the tube) 7,350. Got it, darling. Now get them out of this room.');
          g.flags.toldPrice = true;
        },
        use: (g) => g.say('I could talk into it. That is how tubes work.'),
      },
    },
    {
      id: 'porthole',
      name: 'porthole',
      walkTo: { x: -5.0, z: -0.6 },
      verbs: { look: (g) => g.say('Seagulls, circling outside. Hungry. Organised. Waiting for an opportunity. Like Smarm, but with feathers.') },
    },
    crumbSpot('crumbY1', [3.6, 0, 2.6]),
    crumbSpot('crumbY2', [-2.8, 0, -1.0]),
  ],
};

async function takeSardines(g: Game) {
  if (g.has('sardines') || g.flags.gullsInSauna) return g.say("I've got all the sardines I need. Which, today, is a lot.");
  g.addItem('sardines');
  await g.say('A tin of sardines. Seagulls would sell their mothers for this.');
}

async function doneCheck(g: Game) {
  if (g.flags.gullsInSauna && g.flags.goatInKitchen) {
    await g.say("Seagulls in the sauna, goat in the kitchen. The room upstairs should be empty. Over to you, Ysaline.");
  }
}
