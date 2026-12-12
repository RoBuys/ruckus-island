import * as THREE from 'three';
import { planksTexture, signTexture } from '../../engine/assets';
import type { SceneRuntime } from '../../engine/runtime';
import type { Scene } from '../../engine/types';
import { MEG, MEG_CHAR } from '../characters';
import { lantern, makeChair, makeTable } from '../props';

/** Floor, back wall and side walls of an interior, with ceiling beams. */
export function room(
  rt: SceneRuntime,
  opts: { width: number; depth: number; height: number; floor: THREE.Material; wall: THREE.Material; beams?: THREE.Material },
) {
  const { width: w, depth: d, height: h } = opts;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), opts.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 0.5;
  floor.receiveShadow = true;
  rt.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opts.wall);
  back.position.set(0, h / 2, 0.5 - d / 2);
  back.receiveShadow = true;
  rt.add(back);
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), opts.wall);
    wall.position.set((side * w) / 2, h / 2, 0.5);
    wall.rotation.y = -side * (Math.PI / 2);
    wall.receiveShadow = true;
    rt.add(wall);
  }
  if (opts.beams) {
    for (let x = -w / 2 + 1; x < w / 2; x += 2.6) rt.box([0.3, 0.35, d], [x, h - 0.2, 0.5], opts.beams);
    rt.box([w, 0.3, 0.35], [0, h - 0.6, 0.5 - d / 2 + 0.2], opts.beams);
  }
}

/** Inside the Touchy Herring tavern. */
export const tavern: Scene = {
  id: 'tavern',
  title: 'The Touchy Herring',
  camera: { position: [0, 3.3, 10], target: [0, 1.5, -1], fov: 46, follow: 0.25 },
  walkArea: [
    { x: -6.1, z: -1.5 },
    { x: 6.2, z: -1.5 },
    { x: 6.2, z: 3.6 },
    { x: -6.1, z: 3.6 },
  ],

  build(rt) {
    rt.interior({ background: 0x0c0806, ambient: 0x5a3a2a, ambientIntensity: 0.55, exposure: 1.05 });
    const beams = rt.mat(0x2e1a0e);
    room(rt, {
      width: 14,
      depth: 10,
      height: 4.6,
      floor: new THREE.MeshStandardMaterial({ map: planksTexture('#6a4426', [5, 4], 13), roughness: 0.8 }),
      wall: new THREE.MeshStandardMaterial({ map: planksTexture('#4a2c18', [4, 2], 17), roughness: 0.9 }),
      beams,
    });
    for (const x of [-4.4, 1.4]) rt.box([0.3, 4.6, 0.3], [x, 2.3, -4.3], beams);

    // Window with the sunset, and the warm light it throws on the floor
    const sunset = signTexture([''], { bg: '#f09060' }).texture;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ map: sunset, color: 0xffc090 }));
    glass.position.set(-1.6, 2.5, -4.48);
    rt.add(glass);
    for (const [w, h, x, y] of [[2.0, 0.12, -1.6, 3.2], [2.0, 0.12, -1.6, 1.8], [0.12, 1.4, -2.55, 2.5], [0.12, 1.4, -0.65, 2.5], [0.08, 1.3, -1.6, 2.5]]) {
      rt.box([w, h, 0.12], [x, y, -4.42], beams);
    }
    const windowLight = new THREE.SpotLight(0xffa060, 60, 16, 0.6, 0.7, 1.2);
    windowLight.position.set(-1.6, 3.4, -5.5);
    windowLight.target.position.set(0, 0, 1.5);
    windowLight.castShadow = true;
    windowLight.shadow.mapSize.set(2048, 2048);
    windowLight.shadow.bias = -0.001;
    rt.add(windowLight);
    rt.add(windowLight.target);
    rt.particles([-0.5, 0.5, -1], { count: 60, spread: [5, 3, 5], color: 0xffd8a0, size: 0.04, rise: 0.04, life: 12, additive: true });

    // Bar counter, Meg behind it, bottles on the shelf
    const counterWood = new THREE.MeshStandardMaterial({ map: planksTexture('#5a3418', [2, 1], 5), roughness: 0.75 });
    rt.box([4.8, 1.1, 0.7], [4.4, 0.55, -2.4], counterWood);
    rt.box([5.0, 0.1, 0.95], [4.4, 1.15, -2.4], rt.mat(0x6a3e1c, { roughness: 0.4 }));
    // Meg stands on a raised floor behind the bar so she shows above it
    rt.box([4.8, 0.4, 1.4], [4.4, 0.2, -3.5], rt.mat(0x3a2414));
    rt.actor('meg', MEG_CHAR, { x: 4.6, z: -3.3 }, { x: 0, z: 8 }).root.position.y = 0.4;
    rt.box([4.2, 0.08, 0.4], [4.4, 2.1, -4.25], beams);
    rt.box([4.2, 0.08, 0.4], [4.4, 2.9, -4.25], beams);
    let i = 0;
    for (let x = 2.7; x <= 6.1; x += 0.42) {
      rt.model(i % 2 ? 'Prop_Bottle_1' : 'Prop_Bottle_2', [x, 2.14, -4.25], { rotY: i, scale: 0.6 });
      if (i % 3 === 0) rt.model('Prop_Bottle_2', [x + 0.2, 2.94, -4.25], { rotY: i, scale: 0.6 });
      i++;
    }
    rt.model('Prop_Barrel', [6.4, 0, -3.6], { rotY: 0.5 });
    rt.model('Prop_Barrel', [6.4, 0.65, -3.6], { rotY: 1.1 });
    const sign = rt.sign(['NO SPITTING'], 1.6, [4.4, 3.6, -4.45], { bg: '#2a1a0e', fg: '#e8c070', border: '#7a5a2a' });
    sign.castShadow = false;

    // Cauldron of chili over a fire
    const cauldron = new THREE.Group();
    cauldron.position.set(-4.9, 0, -2.7);
    const iron = rt.mat(0x1c1a1a, { metalness: 0.6, roughness: 0.45 });
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), iron);
    pot.position.y = 0.95;
    cauldron.add(pot);
    const chili = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 24),
      new THREE.MeshStandardMaterial({ color: 0xc0381a, emissive: 0x8a1a08, emissiveIntensity: 0.8, roughness: 0.3 }),
    );
    chili.rotation.x = -Math.PI / 2;
    chili.position.y = 1.28;
    cauldron.add(chili);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18), rt.mat(0x5a5650, { flatShading: true }));
      stone.position.set(Math.cos(a) * 0.65, 0.12, Math.sin(a) * 0.65);
      cauldron.add(stone);
    }
    for (const a of [0.3, 2.4, 4.4]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7), iron);
      leg.position.set(Math.cos(a) * 0.45, 0.35, Math.sin(a) * 0.45);
      cauldron.add(leg);
    }
    cauldron.traverse((c) => ((c as THREE.Mesh).castShadow = true));
    rt.add(cauldron);
    rt.tag('cauldron', cauldron);
    rt.pointLight(0xff7a30, 14, 9, [-4.9, 0.35, -2.2], { flicker: true, glow: 1.4 });
    rt.particles([-4.9, 0.3, -2.7], { count: 40, spread: [0.6, 0.3, 0.6], color: 0xff8a30, size: 0.06, rise: 0.8, life: 1.6 });
    rt.particles([-4.9, 1.3, -2.7], { count: 25, spread: [0.5, 0.2, 0.5], color: 0xffffff, size: 0.35, rise: 0.35, life: 3, additive: false });

    // Tables, stools and the wobbly chair
    makeTable(rt, [-1.6, 0, 0.0]);
    rt.model('Prop_Bottle_1', [-1.9, 0.82, 0.1], { scale: 0.5 });
    makeTable(rt, [2.4, 0, 1.4], [1.2, 1.2]);
    rt.model('Prop_Barrel', [3.4, 0, 1.6], { rotY: 0.2, scale: 0.75 });
    rt.model('Prop_Barrel', [1.4, 0, 1.2], { rotY: 0.9, scale: 0.75 });
    const chair = new THREE.Group();
    const intact = makeChair(rt, false);
    intact.name = 'intact';
    const broken = makeChair(rt, true);
    broken.name = 'broken';
    chair.add(intact, broken);
    chair.position.set(-0.4, 0, 0.2);
    chair.rotation.y = Math.PI;
    rt.add(chair);
    rt.tag('chair', chair);
    rt.onUpdate((_, t) => {
      intact.rotation.z = Math.sin(t * 3) * 0.02;
    });

    // Lanterns
    lantern(rt, [-2.2, 3.4, 0.2], 7, true);
    lantern(rt, [3.6, 3.4, -1.0], 6);

    // Door to the square, on the left wall
    const door = new THREE.Group();
    rt.box([0.14, 2.4, 1.3], [0, 1.2, 0], new THREE.MeshStandardMaterial({ map: planksTexture('#5a3a22', [1, 1], 7) }), { parent: door });
    rt.box([0.2, 0.2, 1.6], [0, 2.5, 0], beams, { parent: door });
    const knob = rt.cylinder(0.05, 0.05, 0.08, [0.1, 1.1, 0.45], rt.mat(0xd4af37, { metalness: 0.9, roughness: 0.3 }), { parent: door });
    knob.rotation.z = Math.PI / 2;
    door.position.set(-6.95, 0, 1.4);
    rt.add(door);
    rt.tag('door', door);
  },

  update(g, rt) {
    const chair = rt.get('chair');
    if (!chair) return;
    chair.getObjectByName('intact')!.visible = !g.flags.chairBroken;
    chair.getObjectByName('broken')!.visible = !!g.flags.chairBroken;
  },

  hotspots: [
    {
      id: 'cauldron',
      name: 'cauldron',
      walkTo: { x: -4.4, z: -1.2 },
      verbs: {
        look: (g) => g.say('A cauldron of chili soup, bubbling like a small, angry volcano.'),
        pickup: (g) => g.say('Too hot. Also too big. Also too much like a crime against my eyebrows.'),
        use: (g) => g.say("I'd need a bowl. And permission. Mostly a bowl."),
      },
    },
    {
      id: 'chair',
      name: 'wobbly chair',
      walkTo: { x: -0.2, z: 1.2 },
      verbs: {
        look: (g) =>
          g.flags.chairBroken
            ? g.say("It's a pile of firewood with ambitions.")
            : g.say('A wobbly chair. One leg is clearly considering a career change.'),
        pickup: async (g) => {
          if (g.flags.chairBroken) {
            await g.say("There's nothing useful left. Unless I need splinters.");
            return;
          }
          await g.gesture('hero', 'Duck');
          g.flags.chairBroken = true;
          g.addItem('chairleg');
          await g.say('I give the loose leg a gentle tug...');
          await g.say('The chair collapses with a sigh of relief.');
          await g.sayAs(MEG, "OI! That's coming out of your funeral fund!");
        },
        use: (g) => g.say('Sit on it? It would end badly for both of us.'),
      },
    },
    {
      id: 'meg',
      name: 'Touchy Meg',
      walkTo: { x: 3.3, z: -1.2 },
      faceTo: { x: 4.6, z: -3.3 },
      verbs: {
        look: (g) => g.say('Touchy Meg, owner of the Touchy Herring. Rumour says she once punched a storm. The storm apologised.'),
        talk: (g) =>
          g.dialogue('meg', [
            {
              text: 'A bowl of chili soup, please.',
              when: (g) => !g.has('soup'),
              run: async (g) => {
                if (g.flags.gotSoup) {
                  await g.sayAs(MEG, "Another one? You're a hungry ghost. Fine. Here.");
                  g.addItem('soup');
                  return;
                }
                await g.sayAs(MEG, "That'll be two doubloons.");
                await g.say('Ah. My accounts are frozen.');
                await g.sayAs(MEG, 'Then so is your soup.');
                g.flags.askedSoup = true;
              },
            },
            {
              text: 'What if I told you I was dead?',
              when: (g) => !!g.flags.askedSoup && !g.flags.gotSoup,
              run: async (g) => {
                await g.sayAs(MEG, "Dead? Ooh. Why didn't you say so?");
                await g.sayAs(MEG, "Ghosts eat free at the Herring. It's tradition. Very bad luck otherwise.");
                await g.sayAs(MEG, 'Here. Extra spicy. Not that you can taste it, poor thing.');
                g.flags.gotSoup = true;
                g.addItem('soup');
                await g.say("Being dead has its perks. I'll stop as soon as possible.");
              },
            },
            {
              text: "Why is it called the 'Touchy' Herring?",
              once: true,
              run: async (g) => {
                await g.gesture('meg', 'Punch');
                await g.sayAs(MEG, "WHAT'S THAT SUPPOSED TO MEAN?!");
                await g.say('Nothing! Lovely name! Very... herring.');
              },
            },
            {
              text: 'Have you seen my wife?',
              once: true,
              run: async (g) => {
                await g.sayAs(MEG, 'The Governor? She stormed past an hour ago. Said something about Smarm and a cannon.');
                await g.sayAs(MEG, "I'd hate to be Smarm. Well. I'd hate it more than usual.");
              },
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(MEG, 'Wipe your feet on the way out. Ghost or not.');
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'door',
      name: 'door',
      walkTo: { x: -6.0, z: 1.4 },
      exitTo: { scene: 'square', at: { x: 8.6, z: -0.6 }, faceTo: { x: 8.6, z: 4 } },
    },
  ],
};
