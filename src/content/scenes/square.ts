import * as THREE from 'three';
import { cobbleTexture, planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { SceneRuntime } from '../../engine/runtime';
import type { Scene } from '../../engine/types';
import { CONSTABLE, CONSTABLE_CHAR, PARKED_GOAT } from '../characters';
import { animateGoat, lampPost, makeGoat } from '../props';
import { chinOption, dishCount, dishHandlers, DISH_TOTAL, feedConstable } from '../quests';
import { bunting, crate, pottedPlant } from '../dressing';
import { crumb, crumbSpot } from '../sets';

/** Places a model with its base on the ground and its front face at z = front. Returns its bounds. */
export function placeBuilding(rt: SceneRuntime, name: string, x: number, front: number, scale = 1) {
  const obj = rt.model(name, [0, 0, 0], { scale });
  const box = new THREE.Box3().setFromObject(obj);
  obj.position.set(x - (box.min.x + box.max.x) / 2, -box.min.y, front - box.max.z);
  return new THREE.Box3().setFromObject(obj);
}

function door(rt: SceneRuntime, x: number, z: number, w: number, h: number, color: number) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: planksTexture('#5a3a22', [1, 1], 7), color, roughness: 0.8 });
  rt.box([w, h, 0.12], [0, h / 2, 0], wood, { parent: g });
  rt.box([w + 0.25, 0.18, 0.2], [0, h + 0.09, 0], rt.mat(0x3a2414), { parent: g });
  const knob = rt.cylinder(0.05, 0.05, 0.06, [w * 0.32, h * 0.48, 0.08], rt.mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { parent: g });
  knob.rotation.x = Math.PI / 2;
  g.position.set(x, 0, z + 0.07);
  rt.add(g);
  return g;
}

/** Port Ruckus town square: the Bureau, the town hall and the Touchy Herring. */
export const square: Scene = {
  id: 'square',
  title: 'Town square',
  camera: { position: [0, 4.2, 14.5], target: [0, 2.6, -2], fov: 46, follow: 0.3 },
  walkArea: [
    { x: -11, z: -1.2 },
    { x: 11.5, z: -1.2 },
    { x: 11.5, z: 4.6 },
    { x: -11, z: 4.6 },
  ],

  build(rt) {
    rt.outdoor({
      sunElevation: 4,
      sunAzimuth: 135,
      sunColor: 0xffae80,
      sunIntensity: 2.8,
      hemiSky: 0x8a90ff,
      hemiGround: 0x5a3a2a,
      hemiIntensity: 1.05,
      fog: 0x7a6670,
      fogDensity: 0.006,
      exposure: 0.74,
      turbidity: 4,
      rayleigh: 2.4,
      mie: 0.0025,
      clouds: 0.5,
      shadowBox: [-16, 16, -10, 8],
    });
    rt.bloom = { strength: 0.25, threshold: 1.2 };

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 90),
      new THREE.MeshStandardMaterial({ map: cobbleTexture([40, 22]), color: 0xe8d8c0, roughness: 0.9 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -20;
    ground.receiveShadow = true;
    rt.add(ground);

    // Buildings along the back of the square
    const front = -3.6;
    const bureau = placeBuilding(rt, 'Environment_House2', -8.2, front, 1.05);
    const hall = placeBuilding(rt, 'Environment_House3', 0, front - 0.4, 1.0);
    const tavern = placeBuilding(rt, 'Environment_House1', 11.8, front, 0.95);

    // Doors and signs, placed against each facade
    rt.tag('bureauDoor', door(rt, -8.2, bureau.max.z, 1.2, 2.2, 0xffffff));
    rt.sign(['BUREAU OF THE LIVING', '& SIMILAR'], 3.6, [-8.2, 3.0, bureau.max.z + 0.12], { bg: '#2c3e70', border: '#d4af37' });
    rt.tag('hallDoor', door(rt, 0, hall.max.z, 1.8, 2.6, 0xd8c0a0));
    rt.sign(['TOWN HALL'], 3.2, [0, 3.35, hall.max.z + 0.12], { bg: '#5a1a14', border: '#d4af37' });
    rt.sign(['Closed for the funeral', "of the Governor's husband"], 1.4, [1.6, 1.5, hall.max.z + 0.14], { bg: '#f3ead2', fg: '#2a1a10' });
    rt.tag('tavernDoor', door(rt, 8.6, tavern.max.z, 1.3, 2.3, 0xc89060));
    rt.sign(['THE TOUCHY', 'HERRING'], 2.8, [8.6, 3.1, tavern.max.z + 0.12], { bg: '#2a4a3a', border: '#c9a44a' });

    // Flag on the town hall
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8, 12, 4), rt.mat(0xb3262d, { side: THREE.DoubleSide }));
    rt.cylinder(0.04, 0.04, 3.2, [0, hall.max.y + 1.4, hall.min.z + 1.5], rt.mat(0x3a2412));
    flag.position.set(0.72, hall.max.y + 2.5, hall.min.z + 1.5);
    rt.add(flag);
    const base = (flag.geometry.attributes.position.array as Float32Array).slice();
    rt.onUpdate((_, t) => {
      const pos = flag.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3] + 0.7;
        pos.setZ(i, Math.sin(x * 4 - t * 5) * 0.08 * x);
      }
      pos.needsUpdate = true;
      flag.geometry.computeVertexNormals();
    });

    // No-parking zone and sign in front of the town hall
    const lines = new THREE.Group();
    const paint = rt.mat(0xf4f0e0, { roughness: 0.6 });
    for (const [w, d, x, z] of [[3.4, 0.08, 0, -0.85], [3.4, 0.08, 0, 0.85], [0.08, 1.78, -1.7, 0], [0.08, 1.78, 1.7, 0]]) {
      rt.box([w, 0.01, d], [x, 0.006, z], paint, { parent: lines });
    }
    for (let i = -1.4; i <= 1.4; i += 0.4) rt.box([0.08, 0.01, 1.9], [i, 0.006, 0], paint, { parent: lines }).rotation.y = 0.6;
    lines.position.set(-0.4, 0, -1.2);
    rt.add(lines);
    rt.tag('spot', lines);
    const signPole = rt.cylinder(0.04, 0.04, 2.2, [2.2, 1.1, -2.4], rt.mat(0x666666, { metalness: 0.6 }));
    const disk = rt.cylinder(0.32, 0.32, 0.04, [2.2, 2.2, -2.36], rt.mat(0xc0392b));
    disk.rotation.x = Math.PI / 2;
    const bar = rt.box([0.42, 0.1, 0.02], [2.2, 2.2, -2.33], rt.mat(0xf4f0e0));
    const signGroup = new THREE.Group();
    signGroup.add(signPole, disk, bar);
    rt.add(signGroup);
    rt.tag('sign', signGroup);

    // Parked goat (appears once Barnaby parks her)
    const goat = makeGoat();
    goat.position.set(-0.4, 0, -1.2);
    goat.rotation.y = -0.3;
    goat.getObjectByName('brochure')!.visible = false;
    rt.add(goat);
    rt.tag('parkedGoat', goat);
    const hazard = rt.pointLight(0xffa020, 0, 3, [-0.4, 0.9, -1.2]);
    rt.onUpdate((_, t) => {
      animateGoat(goat, t);
      hazard.intensity = goat.visible && Math.floor(t * 1.6) % 2 === 0 ? 3 : 0;
    });

    // Constable Bramble on duty
    rt.actor('constable', CONSTABLE_CHAR, { x: 3.4, z: -1.6 }, { x: 0, z: 6 });

    // Life on the square
    // Bunting across the square, flowers by the doors, a few crates
    bunting(rt, [-4.6, 3.3, -2.6], [5.4, 3.3, -2.6], undefined, 0.9);
    bunting(rt, [-10.4, 4.4, -3.8], [-4.6, 3.3, -2.6], [0xf4f0e0, 0x3a7ac8], 0.5);
    bunting(rt, [5.4, 3.3, -2.6], [9.0, 4.6, -3.8], [0xc83a3a, 0xf0c040], 0.5);
    pottedPlant(rt, [-6.6, 0, -3.0], 1.0);
    pottedPlant(rt, [2.2, 0, -3.4], 0.9, 0x3a6ac8);
    pottedPlant(rt, [-2.2, 0, -3.4], 0.9, 0x3a6ac8);
    pottedPlant(rt, [9.6, 0, -3.0], 1.1);
    crate(rt, [7.6, 0, -2.6], 0.6, 0.4);
    crate(rt, [-10.2, 0, -2.4], 0.7, -0.2);
    lampPost(rt, [-4.6, 0, -2.6], 3.2);
    lampPost(rt, [5.4, 0, -2.6], 3.2);
    rt.model('Environment_PalmTree_1', [-12.5, 0, 1], { rotY: 1.1, scale: 1.5 });
    rt.model('Environment_PalmTree_2', [13.4, 0, 3.6], { rotY: 0.4, scale: 1.3 });
    for (const [x, z, r] of [[6.3, -2.8, 0.2], [6.9, -2.4, 1.4]]) rt.model('Prop_Barrel', [x, 0, z], { rotY: r });
    rt.model('Prop_Chest_Closed', [-5.9, 0, -2.8], { rotY: 0.3 });
    const bench = new THREE.MeshStandardMaterial({ map: planksTexture('#7a4a26', [1, 1], 2) });
    rt.box([1.8, 0.08, 0.5], [-3.2, 0.45, -2.6], bench);
    for (const x of [-3.9, -2.5]) rt.box([0.08, 0.45, 0.45], [x, 0.22, -2.6], rt.mat(0x3a2414));

    // A low garden wall with a loose brick (the interlude)
    const wall = new THREE.Group();
    const stone = rt.mat(0xb8a890, { roughness: 1 });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) rt.box([0.48, 0.22, 0.3], [i * 0.5 + (j % 2) * 0.25, 0.12 + j * 0.24, 0], stone, { parent: wall });
    wall.position.set(4.6, 0, -2.4);
    rt.add(wall);
    rt.tag('wall', wall);
    const brick = rt.box([0.46, 0.2, 0.3], [5.85, 0.84, -2.4], rt.mat(0xa85a3a, { roughness: 1 }));
    rt.tag('looseBrick', brick);

    crumb(rt, 'crumbS1', [-5.2, 0, 3.6]);
    crumb(rt, 'crumbS2', [6.6, 0, 4.1]);
  },

  hotspots: [
    {
      id: 'bureauBuilding',
      name: 'Bureau of the Living and Similar',
      box: { center: [-8.2, 4.5, -4.5], size: [4.2, 6, 1] },
      walkTo: { x: -8.2, z: 0.2 },
      verbs: {
        look: (g) => g.say("The Bureau of the Living and Similar. If anyone can un-kill me, it's the paperwork."),
      },
    },
    {
      id: 'townhall',
      name: 'town hall',
      box: { center: [0, 5, -5], size: [8, 8, 1] },
      walkTo: { x: 0.5, z: 0 },
      verbs: {
        look: (g) =>
          g.flags.actOneDone
            ? g.say('The town hall, open again. Aunt Ursula keeps the archive in there. She files things by mood.')
            : g.say("The town hall. 'Closed for the funeral of the Governor's husband'. My funeral. They didn't even wait for me."),
        open: (g) => enterHall(g),
      },
    },
    {
      id: 'hallDoor',
      name: 'town hall door',
      walkTo: { x: 0.4, z: -0.6 },
      verbs: {
        look: (g) => g.say('A big official door with a big official lock.'),
        open: (g) => enterHall(g),
        walk: (g) => enterHall(g),
      },
    },
    {
      id: 'wall',
      name: 'garden wall',
      walkTo: { x: 5.4, z: -1.0 },
      verbs: {
        look: (g) => g.say('A garden wall. It looks unbothered. Possibly heartless.'),
        talk: (g) => g.say('Hello, wall? ...No reply. Cold.'),
      },
    },
    {
      id: 'looseBrick',
      name: 'loose brick',
      walkTo: { x: 5.8, z: -1.0 },
      visible: (g) => !g.flags.tookBrick,
      verbs: {
        look: (g) => g.say('A loose brick on top of the wall.'),
        pickup: async (g) => {
          if (!g.flags.knowsAldo) {
            await g.say("Why would I steal a brick? I'm dead, not a builder.");
            return;
          }
          g.flags.tookBrick = true;
          g.addItem('brick');
          await g.say('A sample of wall, for medical analysis. Doc Wobble will need to examine the patient.');
        },
      },
    },
    {
      id: 'sign',
      name: 'no-parking sign',
      walkTo: { x: 2.0, z: -0.6 },
      verbs: {
        look: (g) => g.say("'NO PARKING. Strictly enforced. By order of the Constable.' Nobody has ever dared."),
        pickup: (g) => g.say("Stealing a sign would be a crime. Unfortunately not one he'd notice."),
      },
    },
    {
      id: 'spot',
      name: 'no-parking zone',
      walkTo: { x: -0.4, z: 0.5 },
      faceTo: { x: -0.4, z: -1.2 },
      verbs: {
        look: (g) => g.say('A freshly painted no-parking zone, right in front of the town hall. So tempting.'),
      },
      useWith: { goat: (g) => parkGoat(g) },
      giveWith: { goat: (g) => parkGoat(g) },
    },
    {
      id: 'parkedGoat',
      name: 'double-parked goat',
      walkTo: { x: -0.4, z: 0.5 },
      visible: (g) => !!g.flags.goatParked,
      verbs: {
        look: (g) => g.say('My goat, parked with criminal elegance. She even has hazard lights.'),
        talk: (g) => g.sayAs(PARKED_GOAT, 'Meeeh.'),
        pickup: (g) => g.say("She's doing important work. Leave her."),
      },
    },
    {
      id: 'constable',
      name: 'constable',
      walkTo: { x: 3.2, z: -0.3 },
      verbs: {
        look: (g) =>
          g.flags.digesting
            ? g.say('Constable Bramble, purring like a contented kettle. His pen is twitching.')
            : g.say('Constable Bramble. A ticket book in one hand, a pen in the other, and a stomach that rumbles like distant thunder.'),
        talk: (g) =>
          g.dialogue('constable', [
            {
              text: 'Evening, constable!',
              once: true,
              run: async (g) => {
                await g.sayAs(CONSTABLE, "Evening. Shortrope, isn't it? My condolences.");
                await g.say('For what?');
                await g.sayAs(CONSTABLE, 'For your death, sir. Sad business. Lovely statue though.');
              },
            },
            {
              text: 'Arrest me! Fine me! Anything!',
              when: (g) => !!g.flags.knowsFineRule && !g.has('fine') && !g.flags.actOneDone,
              run: async (g) => {
                if (g.flags.digesting) {
                  await g.sayAs(CONSTABLE, "Gladly, sir! What for? You'll have to actually break a rule, you know.");
                  return;
                }
                await g.sayAs(CONSTABLE, 'Not now, sir. Never on an empty...');
                await g.sayAs(CONSTABLE, 'Never mind. Police secret.');
              },
            },
            {
              text: 'Do you write many tickets?',
              once: true,
              run: async (g) => {
                await g.sayAs(CONSTABLE, 'Hundreds, sir. In theory. In practice, the timing has to be right.');
                await g.say('The timing?');
                await g.sayAs(CONSTABLE, "It's all in my notebook. Which you can't read. It's far too far away.");
              },
            },
            {
              text: 'How is the digestion, constable?',
              when: (g) => !!g.flags.actOneDone,
              run: async (g) => {
                const n = dishCount(g);
                if (n >= DISH_TOTAL) await g.sayAs(CONSTABLE, 'Perfect, sir. Seven dishes, seven fines. I have never been so just.');
                else {
                  await g.sayAs(CONSTABLE, `Excellent, sir. I've had ${n} of the seven great dishes of the archipelago.`);
                  await g.sayAs(CONSTABLE, 'Soup, herring, crêpe, a vintage sandwich, a rice cake, a canapé and a petit four. Each one, a fine. For you, sir. As a souvenir.');
                }
              },
            },
            chinOption('constable', CONSTABLE, 'The chin, sir? It obstructs the public highway. I would fine it, if it ate anything.'),
            {
              text: 'Carry on.',
              run: async (g) => {
                await g.sayAs(CONSTABLE, 'Always do, sir.');
                return 'exit';
              },
            },
          ]),
      },
      useWith: {
        spyglass: async (g) => {
          await g.say('I discreetly point the spyglass at his notebook.');
          await g.say("Page one, underlined three times: 'RULE No. 1. Never write a ticket on an empty stomach. Digestion is justice.'");
          await g.say('So he only fines people when he is digesting. Interesting.');
          g.flags.knowsDigestion = true;
        },
        goat: (g) => g.say("He doesn't want a goat. He wants a reason to fine one."),
      },
      giveWith: {
        soup: async (g) => {
          if (!g.flags.knowsDigestion) {
            await g.say("Feed the constable? Out of kindness? I'm a pirate, not a soup kitchen.");
            return;
          }
          if (g.flags.actOneDone) {
            await feedConstable(g, 'soup');
            return;
          }
          g.removeItem('soup');
          g.flags['dish:soup'] = true;
          await g.say('A little something from the Touchy Herring, constable. On the house.');
          await g.sayAs(CONSTABLE, 'Chili? On duty? Well... just a spoonful.');
          await g.sayAs(CONSTABLE, '...');
          await g.gesture('constable', 'Yes');
          await g.sayAs(CONSTABLE, 'Ooh. I feel... legally alert.');
          g.flags.digesting = true;
          if (g.flags.goatParked) await writeFine(g);
        },
        brochure: (g) => g.sayAs(CONSTABLE, 'I already have a timeshare, sir. Tuesdays, every other leap year.'),
        ...dishHandlers(),
      },
    },
    {
      id: 'bureauDoor',
      name: 'Bureau door',
      walkTo: { x: -8.2, z: -0.6 },
      exitTo: { scene: 'bureau', at: { x: 5.2, z: 1.6 }, faceTo: { x: 0, z: 1.6 } },
      verbs: { look: (g) => g.say("A sign on the door: 'Open. Theoretically.'") },
    },
    {
      id: 'tavernDoor',
      name: 'the Touchy Herring',
      walkTo: { x: 8.6, z: -0.6 },
      exitTo: { scene: 'tavern', at: { x: -5.4, z: 1.4 }, faceTo: { x: 0, z: 1.4 } },
      verbs: { look: (g) => g.say("The Touchy Herring. Best chili on the island. Don't ask about the name.") },
    },
    {
      id: 'toQuay',
      name: 'the quay',
      box: { center: [-12.2, 1.5, 2], size: [1.6, 3, 6] },
      walkTo: { x: -11, z: 2.2 },
      exitTo: { scene: 'quay', at: { x: 10.2, z: 2.4 }, faceTo: { x: 0, z: 2.4 } },
    },
    crumbSpot('crumbS1', [-5.2, 0, 3.6]),
    crumbSpot('crumbS2', [6.6, 0, 4.1]),
  ],
};

async function enterHall(g: Game) {
  if (!g.flags.actOneDone) {
    await g.say('Locked. Probably still grieving.');
    return;
  }
  await g.goto('townhall', { x: 0, z: 3 }, { x: 0, z: -2 });
}

async function parkGoat(g: Game) {
  if (!g.flags.knowsFineRule) {
    await g.say("Why would I park a goat illegally? I'm a pirate, not a farmer.");
    return;
  }
  g.removeItem('goat');
  g.flags.goatParked = true;
  await g.say('There. Double-parked, right in front of the town hall. A masterpiece of incivility.');
  if (g.flags.digesting) {
    await writeFine(g);
    return;
  }
  await g.sayAs(CONSTABLE, 'Nice goat, sir.');
  await g.say("Nice goat? Aren't you going to fine me?");
  await g.sayAs(CONSTABLE, 'Not right now, sir. Regulations.');
}

async function writeFine(g: Game) {
  await g.sayAs(CONSTABLE, 'Hold on! A goat! Double-parked! In front of the town hall!');
  await g.sayAs(CONSTABLE, 'Whose animal is this?');
  await g.say('Mine! Barnaby Shortrope! S-H-O-R-T-R-O-P-E!');
  await g.sayAs(CONSTABLE, "Shortrope? Aren't you dead?");
  await g.say('Do I look dead?');
  await g.sayAs(CONSTABLE, 'You look... digested. Like me. Fine it is.');
  await g.gesture('constable', 'Punch');
  await g.sayAs(CONSTABLE, 'One fine, in the name of Shortrope. Payable at the Bureau.');
  g.addItem('fine');
  await g.say('My first fine! I could cry.');
}
