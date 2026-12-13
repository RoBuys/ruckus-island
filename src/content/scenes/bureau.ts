import * as THREE from 'three';
import { planksTexture, plasterTexture, signTexture, tilesTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { CLERK, CLERK_CHAR, SLEEPER_CHAR } from '../characters';
import { chinOption } from '../quests';
import { crumb, crumbSpot } from '../sets';
import { room } from './tavern';
import { painting, pottedPlant, rug, trim } from '../dressing';

/** The Bureau of the Living and Similar. Act I ends here. */
export const bureau: Scene = {
  id: 'bureau',
  title: 'Bureau of the Living and Similar',
  camera: { position: [0, 3.2, 9.6], target: [0, 1.6, -1], fov: 46, follow: 0.25 },
  walkArea: [
    { x: -5.6, z: -0.9 },
    { x: 5.8, z: -0.9 },
    { x: 5.8, z: 3.6 },
    { x: -5.6, z: 3.6 },
  ],

  build(rt) {
    rt.interior({ background: 0x0a0c10, ambient: 0x9aa4b0, ambientIntensity: 1.0, exposure: 1.2 });
    rt.grade = { ...rt.grade, tint: [0.98, 1.0, 1.04] };
    room(rt, {
      width: 13,
      depth: 10,
      height: 4.4,
      floor: new THREE.MeshStandardMaterial({ map: tilesTexture('#b8b0a0', '#8c8678', [7, 5]), roughness: 0.35, metalness: 0.05 }),
      wall: new THREE.MeshStandardMaterial({ map: plasterTexture('#8f9a8a', [3, 1]), roughness: 0.95 }),
    });
    rt.box([13, 1.1, 0.08], [0, 0.55, -4.45], new THREE.MeshStandardMaterial({ map: planksTexture('#4a3a2a', [3, 1], 31) }));

    // Counter with glass, the clerk behind it
    const counter = new THREE.MeshStandardMaterial({ map: planksTexture('#5a4632', [2, 1], 33), roughness: 0.7 });
    rt.box([6.4, 1.1, 0.7], [0, 0.55, -2.0], counter);
    rt.box([6.6, 0.08, 0.85], [0, 1.14, -2.0], rt.mat(0x3a2a1c, { roughness: 0.35 }));
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: 0.05, transparent: true, opacity: 0.18 });
    for (const x of [-2.15, 2.15]) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), glass);
      pane.position.set(x, 1.9, -2.2);
      rt.add(pane);
    }
    for (const x of [-3.2, -1.1, 1.1, 3.2]) rt.box([0.08, 1.5, 0.08], [x, 1.9, -2.2], rt.mat(0x2a2018));
    rt.box([6.5, 0.08, 0.1], [0, 2.62, -2.2], rt.mat(0x2a2018));
    rt.box([3, 0.35, 1.4], [0, 0.175, -3.0], rt.mat(0x3a2a1c));
    rt.actor('clerk', CLERK_CHAR, { x: 0, z: -2.9 }, { x: 0, z: 8 }).root.position.y = 0.35;
    rt.sign(['WINDOW 2'], 0.9, [0, 0.85, -1.64], { bg: '#2c3e70', fg: '#e8c070' });

    // Rubber stamp on the counter
    const stamp = new THREE.Group();
    rt.cylinder(0.05, 0.06, 0.18, [0, 0.12, 0], rt.mat(0x5a2a14), { parent: stamp });
    rt.cylinder(0.08, 0.08, 0.04, [0, 0.24, 0], rt.mat(0x5a2a14), { parent: stamp });
    rt.box([0.16, 0.04, 0.1], [0, 0.02, 0], rt.mat(0x111111), { parent: stamp });
    stamp.position.set(1.4, 1.18, -1.85);
    rt.add(stamp);
    rt.tag('stamp', stamp);

    rt.sign(['COMPLAINTS FROM THE DECEASED', 'NOT ACCEPTED'], 4.6, [0, 3.45, -4.44], { bg: '#2c3e70', border: '#d4af37' });
    // A worn runner up to the counter, a cornice, pictures and plants: a bureau that tries
    trim(rt, { width: 13, depth: 10, height: 4.4 }, 0x3a2a1c);
    rug(rt, [0, 0, 1.4], [2.2, 4.6], { field: '#6a2a2a', border: '#2a1414', pattern: '#c8a050' });
    painting(rt, [-6.46, 2.4, -0.6], [1.4, 1.0], { rotY: Math.PI / 2, kind: 'sea', seed: 2 });
    painting(rt, [6.46, 2.4, 0.4], [1.2, 0.9], { rotY: -Math.PI / 2, kind: 'ship', seed: 3 });
    pottedPlant(rt, [-6.0, 0, -1.8], 1.1);
    pottedPlant(rt, [6.0, 0, -2.4], 1.0, 0x5a6a7a);

    // Filing cabinets
    const cabinets = new THREE.Group();
    const steel = rt.mat(0x5e646c, { metalness: 0.5, roughness: 0.45 });
    const handle = rt.mat(0xc8c8d0, { metalness: 0.9, roughness: 0.2 });
    for (let k = 0; k < 3; k++) {
      const x = k * 0.95;
      rt.box([0.9, 2.2, 0.7], [x, 1.1, 0], steel, { parent: cabinets });
      for (let d = 0; d < 4; d++) {
        rt.box([0.8, 0.02, 0.02], [x, 0.5 + d * 0.5, 0.36], rt.mat(0x3a3e44), { parent: cabinets });
        rt.box([0.22, 0.04, 0.04], [x, 0.3 + d * 0.5, 0.37], handle, { parent: cabinets });
      }
    }
    cabinets.position.set(-5.6, 0, -3.9);
    rt.add(cabinets);
    rt.tag('cabinets', cabinets);

    // Clock, stopped at noon
    const clockFace = signTexture(['XII'], { bg: '#f4efe0', fg: '#2a1a10' }).texture;
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 32), [
      rt.mat(0x3a2414),
      new THREE.MeshStandardMaterial({ map: clockFace }),
      rt.mat(0x3a2414),
    ]);
    clock.rotation.x = Math.PI / 2;
    clock.position.set(4.2, 3.4, -4.4);
    rt.add(clock);
    rt.tag('clock', clock);

    // The queue that never moves: two sleepers on a bench
    rt.box([2.8, 0.08, 0.6], [4.4, 0.5, -3.7], new THREE.MeshStandardMaterial({ map: planksTexture('#6a4426', [1, 1], 35) }));
    for (const x of [3.2, 5.6]) rt.box([0.08, 0.5, 0.5], [x, 0.25, -3.7], rt.mat(0x3a2414));
    const queue = new THREE.Group();
    for (const [x, rot] of [[3.8, 0.1], [5.0, -0.25]]) {
      const sleeper = rt.actor(`sleeper${x}`, SLEEPER_CHAR, { x, z: -3.55 }, { x: x + rot * 10, z: 6 });
      sleeper.root.position.y = 0.1;
      sleeper.pose('Duck', 0.55);
      queue.add(sleeper.root);
    }
    rt.add(queue);
    rt.tag('queue', queue);

    // Ceiling lamps
    for (const x of [-3, 2.5]) {
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.4, 0.3, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x2a4a3a, side: THREE.DoubleSide, metalness: 0.4 }),
      );
      shade.position.set(x, 3.6, -0.6);
      rt.add(shade);
      rt.cylinder(0.01, 0.01, 0.8, [x, 4.0, -0.6], rt.mat(0x111111));
      rt.pointLight(0xfff0d0, 13, 11, [x, 3.45, -0.6], { shadow: x < 0, glow: 0.6 });
    }

    // Door back to the square, on the right wall
    const door = new THREE.Group();
    rt.box([0.14, 2.4, 1.3], [0, 1.2, 0], new THREE.MeshStandardMaterial({ map: planksTexture('#4a3a2a', [1, 1], 37) }), { parent: door });
    rt.box([0.2, 0.2, 1.6], [0, 2.5, 0], rt.mat(0x2a2018), { parent: door });
    door.position.set(6.45, 0, 1.6);
    rt.add(door);
    rt.tag('door', door);

    crumb(rt, 'crumbB1', [-3.4, 0, 2.9]);
    crumb(rt, 'crumbB2', [3.6, 0, -0.7]);
  },

  hotspots: [
    {
      id: 'cabinets',
      name: 'filing cabinets',
      walkTo: { x: -4.6, z: -0.6 },
      verbs: {
        look: (g) => g.say("Cabinets labelled 'Alive', 'Dead', 'Undecided' and 'Lunch'."),
        open: (g) => g.say("Locked. Even the drawer marked 'Keys'."),
      },
    },
    {
      id: 'queue',
      name: 'people in the queue',
      walkTo: { x: 4.4, z: -0.6 },
      verbs: {
        look: (g) => g.say("They're waiting for Window 1. Window 1 has been closed since the last century. Nobody's told them."),
        talk: (g) => g.say("They're asleep. Or deceased. Either way, they've lost their place."),
      },
    },
    {
      id: 'clock',
      name: 'clock',
      verbs: { look: (g) => g.say('Stopped at twelve. Lunch break is permanent here.') },
    },
    {
      id: 'stamp',
      name: 'rubber stamp',
      walkTo: { x: 1.4, z: -0.9 },
      verbs: {
        look: (g) => g.say('An ordinary rubber stamp. Not THE Great Stamp, just one of its distant, less important cousins.'),
        pickup: (g) => g.sayAs(CLERK, "Touch the stamp and I'll stamp you."),
      },
    },
    {
      id: 'clerk',
      name: 'clerk',
      walkTo: { x: 0, z: -0.9 },
      verbs: {
        look: (g) => g.say("A clerk with the smile of a shark and the patience of a filing cabinet. His name tag says 'Quibble'."),
        talk: (g) =>
          g.dialogue('clerk', [
            {
              text: "I'd like to report that I'm alive.",
              when: (g) => !g.flags.complained,
              run: async (g) => {
                await g.sayAs(CLERK, 'Name?');
                await g.say('Barnaby Shortrope.');
                await g.sayAs(CLERK, 'Shortrope... Shortrope... Ah. Deceased. Certified. Stamped.');
                await g.sayAs(CLERK, 'Complaints from the deceased are not accepted. See sign. Next.');
                g.flags.complained = true;
              },
            },
            {
              text: "Look! I'm pinching myself! Ow!",
              when: (g) => !!g.flags.complained && !g.flags.actOneDone,
              once: true,
              run: (g) => g.sayAs(CLERK, 'Self-pinching is not admissible. Anyone can pinch a corpse.'),
            },
            {
              text: '♪ Yo ho ho, I am alive! ♪',
              when: (g) => !!g.flags.complained && !g.flags.actOneDone,
              once: true,
              run: (g) => g.sayAs(CLERK, 'Singing proves nothing. Parrots sing. Kettles sing.'),
            },
            {
              text: "I'll bite this counter!",
              when: (g) => !!g.flags.complained && !g.flags.knowsFineRule,
              run: async (g) => {
                await g.gesture('hero', 'Punch');
                await g.say('*CHOMP*');
                await g.sayAs(CLERK, 'Damage to public property. Normally, that would earn you a fine.');
                await g.sayAs(CLERK, 'But you cannot fine the dead.');
                await g.say("You can't?");
                await g.sayAs(CLERK, 'Certainly not. Only the living can be fined. Article 27-B: a fine is official proof of life.');
                g.flags.knowsFineRule = true;
                await g.say('So if I get a fine, I am alive. I just need to break the law. Politely.');
              },
            },
            {
              text: 'About that fine thing again...',
              when: (g) => !!g.flags.knowsFineRule && !g.has('fine') && !g.flags.actOneDone,
              run: (g) => g.sayAs(CLERK, 'A fine, issued by a constable, in your name. Article 27-B. Next.'),
            },
            {
              text: 'Any advice for a man who is dead and alive?',
              when: (g) => !!g.flags.actOneDone && !g.flags.cb1,
              run: async (g) => {
                await g.sayAs(CLERK, 'Politeness, Mr Shortrope. Smarm wins every argument with a smile and a knife in the sentence.');
                await g.sayAs(CLERK, 'Watch. "What a joy to have you back among us!"');
                await g.say("Oh, that's nice of y... wait. That stung.");
                await g.sayAs(CLERK, 'The correct reply is: "And what a joy that you couldn\'t stop it."');
                await g.say("Oooh. Noted. I'll keep that one for Smarm.");
                g.flags.cb1 = true;
              },
            },
            {
              text: "I need to feel small. Very small. Smaller than small print.",
              when: (g) => !!g.flags.needDecaf && !g.has('decaf') && !g.flags.shrunk,
              run: async (g) => {
                await g.sayAs(CLERK, 'Then you need my decaf. Fifty years of Window 2 brewed into one cup.');
                await g.sayAs(CLERK, 'One sip and you feel like a form nobody will ever read. Here. Next.');
                g.addItem('decaf');
              },
            },
            chinOption('clerk', CLERK, 'The chin is non-compliant. It exceeds the regulation chin by forty percent. Reduce it.'),
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(CLERK, 'Next.');
                return 'exit';
              },
            },
          ]),
      },
      giveWith: { fine: (g) => finale(g) },
      useWith: { fine: (g) => finale(g) },
    },
    {
      id: 'door',
      name: 'door',
      walkTo: { x: 5.7, z: 1.6 },
      exitTo: { scene: 'square', at: { x: -8.2, z: -0.6 }, faceTo: { x: -8.2, z: 4 } },
    },
    crumbSpot('crumbB1', [-3.4, 0, 2.9]),
    crumbSpot('crumbB2', [3.6, 0, -0.7]),
  ],
};

async function finale(g: Game) {
  g.removeItem('fine');
  await g.say('I would like to pay this fine, please.');
  await g.sayAs(CLERK, 'A fine. In the name of... Shortrope. Issued today. By a constable.');
  await g.wait(0.6);
  await g.sayAs(CLERK, 'Only the living can be fined. Article 27-B. Very well.');
  await g.gesture('clerk', 'Punch');
  await g.sayAs(CLERK, '*STAMP*');
  await g.sayAs(CLERK, 'You are officially alive, Mr Shortrope. Welcome back.');
  await g.gesture('hero', 'Jump');
  await g.say('Ha! You hear that, world? ALIVE!');
  await g.sayAs(CLERK, 'However.');
  await g.sayAs(CLERK, 'Your death certificate bears the Great Stamp. It cannot be cancelled. It remains valid.');
  await g.sayAs(CLERK, 'You are therefore dead AND alive. Please pay both taxes at Window 3.');
  await g.say('...Both?');
  await g.sayAs(CLERK, 'Next.');
  g.flags.actOneDone = true;
  g.addItem('certificate');
  await g.sayAs(CLERK, 'Your death certificate, for your records. Do not lose it. It is the most valid thing about you.');
  await g.say('Dead and alive. I need a second opinion. And Aunt Ursula, at the town hall: she files everything.');
  await g.narrate('Interlude: a crew\n\nThe town hall is open again. Aunt Ursula, the archivist, knows everything that was ever written down.');
}
