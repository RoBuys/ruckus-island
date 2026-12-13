import * as THREE from 'three';
import { planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { ALDO, ALDO_CHAR, MOPSY, MOPSY_CHAR, PARROT, QUILL_CHAR, YSALINE, YSALINE_CHAR } from '../characters';
import { crumb, crumbSpot, DAY, makeParrot, seaAndSky } from '../sets';
import { sail } from './voyage';
import { sailTexture } from '../dressing';

interface Destination {
  label: string;
  /** Where the caption says we're sailing to (defaults to the label). */
  place?: string;
  /** Already done there: Mopsy says so before setting sail. */
  done?: (g: Game) => boolean;
  when: (g: Game) => boolean;
  go: (g: Game) => Promise<void>;
}

const ISLAND_ARRIVAL = { x: -8.4, z: 2.2 };
const ISLAND_FACE = { x: 0, z: 1 };

const island = (id: string, name: string, piece: string): Destination => ({
  label: name,
  when: (g) => !!g.flags.crewReady && (!g.flags.robbed || !!g.flags.actThreeDone),
  done: (g) => !!g.flags[piece],
  go: (g) => g.goto(id, ISLAND_ARRIVAL, ISLAND_FACE),
});

const DESTINATIONS: Destination[] = [
  island('sighs', 'the Isle of Sighs', 'gotInk'),
  island('noonday', 'Noonday Isle', 'gotDie'),
  island('counter', 'Counter Rock', 'gotInstructions'),
  island('echo', 'Echo Reef', 'gotInkpad'),
  island('lostprop', 'Lost Property Atoll', 'gotOath'),
  {
    label: 'The Eternal Palms Club',
    place: 'the Eternal Palms Club',
    when: (g) => !!g.flags.actThreeDone,
    go: (g) => g.goto('club', { x: -8.6, z: 1.6 }, { x: 0, z: 1.6 }),
  },
  {
    label: "Smarm's floating showroom",
    place: "Smarm's showroom",
    when: (g) => !!g.flags.actThreeDone && !g.flags.actFourDone,
    go: (g) => startActFour(g),
  },
  {
    label: 'The volcano',
    place: 'the volcano',
    when: (g) => !!g.flags.knowsArchive && !g.flags.actVDone,
    go: async (g) => {
      if (!g.has('decaf') && !g.flags.shrunk) {
        await g.sayAs(MOPSY, "Aunt Ursula said you'd need to feel small in there, Captain. Did you get the clerk's decaf?");
      }
      await g.goto('archive', { x: -4.6, z: 2.6 }, { x: 0, z: 0 });
    },
  },
  {
    label: 'Port Ruckus',
    when: () => true,
    go: (g) => g.goto('quay', { x: -7.6, z: 1.6 }, { x: 0, z: 2 }),
  },
];

/** The Second Wind at sea: Mopsy at the helm, the chart table picks the destination. */
export const deck: Scene = {
  id: 'deck',
  title: 'Aboard the Second Wind',
  camera: { position: [0, 4.6, 11.5], target: [0, 1.4, -2], fov: 48, follow: 0.25 },
  walkArea: [
    { x: -6.2, z: -1.6 },
    { x: 6.2, z: -1.6 },
    { x: 5.6, z: 3.4 },
    { x: -5.6, z: 3.4 },
  ],

  build(rt) {
    seaAndSky(rt, { ...DAY, sunAzimuth: 140 }, [-10, 10, -8, 6], -1.8);

    // Hull and deck
    const planks = new THREE.MeshStandardMaterial({ map: planksTexture('#9a6a3a', [6, 3], 51), roughness: 0.8 });
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1, 32, 1, false, 0, Math.PI * 2), rt.mat(0x4a2a16, { roughness: 0.7 }));
    hull.scale.set(8, 2.2, 3.6);
    hull.position.set(0, -1.1, 0.4);
    hull.receiveShadow = true;
    rt.add(hull);
    const deckTop = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.1, 32), planks);
    deckTop.scale.set(7.8, 1, 3.5);
    deckTop.position.set(0, -0.05, 0.4);
    deckTop.receiveShadow = true;
    rt.add(deckTop);
    // Rail
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      if (Math.sin(a) > 0.55) continue; // keep the front open towards the camera
      rt.cylinder(0.04, 0.04, 0.8, [Math.cos(a) * 7.6, 0.4, 0.4 + Math.sin(a) * 3.4], rt.mat(0x6a4426), { segments: 6 });
    }

    // Mast and sails
    rt.cylinder(0.22, 0.28, 11, [0.6, 5.5, -1.8], rt.mat(0x6a4426));
    const sailMat = new THREE.MeshStandardMaterial({ map: sailTexture(), side: THREE.DoubleSide, roughness: 1 });
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.4, 10, 6), sailMat);
    sail.position.set(0.6, 6.4, -1.6);
    rt.add(sail);
    const pos = sail.geometry.attributes.position as THREE.BufferAttribute;
    const base = Float32Array.from(pos.array as Float32Array);
    rt.onUpdate((_, t) => {
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const y = base[i * 3 + 1];
        pos.setZ(i, (1 - (x * x) / 6.25) * (0.5 + Math.sin(t * 1.3 + y) * 0.08));
      }
      pos.needsUpdate = true;
      sail.geometry.computeVertexNormals();
    });
    rt.cylinder(0.08, 0.08, 5.4, [0.6, 8.8, -1.55], rt.mat(0x5a3a22)).rotation.z = Math.PI / 2;

    // Wheel at the stern (right)
    const wheel = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 24), rt.mat(0x6a4426));
    wheel.add(ring);
    for (let i = 0; i < 8; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4), rt.mat(0x6a4426));
      spoke.rotation.z = (i / 8) * Math.PI;
      wheel.add(spoke);
    }
    wheel.position.set(5.2, 1.4, -0.8);
    wheel.rotation.y = -1.2;
    rt.add(wheel);
    rt.cylinder(0.12, 0.16, 1.2, [5.4, 0.6, -0.8], rt.mat(0x4a2a16));
    rt.onUpdate((_, t) => (ring.parent!.rotation.z = Math.sin(t * 0.4) * 0.4));

    // Beach Deck: sand and the potted palm, for Mopsy
    const sand = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), rt.mat(0xe2c890, { roughness: 1 }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(4.4, 0.02, 0.2);
    sand.scale.set(1, 0.7, 1);
    rt.add(sand);
    const pot = new THREE.Group();
    rt.cylinder(0.25, 0.18, 0.4, [0, 0.2, 0], rt.mat(0xb05a32), { parent: pot });
    pot.position.set(3.4, 0, -1.2);
    rt.add(pot);
    rt.model('Environment_PalmTree_2', [3.4, 0.3, -1.2], { scale: 0.45 });

    // Chart table (choose a destination)
    const table = new THREE.Group();
    rt.box([1.6, 0.08, 1.0], [0, 0.95, 0], rt.mat(0x6a4426), { parent: table });
    rt.box([1.2, 0.9, 0.7], [0, 0.45, 0], rt.mat(0x4a2a16), { parent: table });
    const chart = rt.box([1.4, 0.01, 0.85], [0, 1.0, 0], new THREE.MeshStandardMaterial({ color: 0xe8d8a8, roughness: 1 }), { parent: table });
    chart.castShadow = false;
    for (const [x, z] of [[-0.4, -0.2], [0.1, 0.25], [0.5, -0.15], [-0.15, 0.05], [0.35, 0.3]]) {
      rt.cylinder(0.04, 0.04, 0.02, [x, 1.02, z], rt.mat(0xc83a2a), { parent: table });
    }
    table.position.set(-2.2, 0, -0.6);
    rt.add(table);
    rt.tag('chart', table);

    // Cannon with Aldo, stove with Quill
    rt.model('Prop_Cannon', [-5.2, 0, 0.6], { rotY: Math.PI / 2 + 0.2, scale: 1.2 });
    rt.actor('aldo', ALDO_CHAR, { x: -4.6, z: -0.8 }, { x: 0, z: 4 });
    rt.actor('mopsy', MOPSY_CHAR, { x: 5.0, z: 0.1 }, { x: 5.2, z: -0.8 });
    const stove = new THREE.Group();
    rt.box([0.8, 0.8, 0.6], [0, 0.4, 0], rt.mat(0x2a2a2a, { metalness: 0.6 }), { parent: stove });
    rt.cylinder(0.08, 0.08, 1.2, [0.25, 1.3, -0.1], rt.mat(0x2a2a2a), { parent: stove });
    stove.position.set(-0.8, 0, -2.0);
    rt.add(stove);
    rt.particles([-0.55, 2.0, -2.1], { count: 20, spread: [0.1, 0.1, 0.1], color: 0xaaaaaa, size: 0.5, rise: 0.8, life: 2.5 });
    rt.actor('quill', QUILL_CHAR, { x: -0.2, z: -1.4 }, { x: 0, z: 4 });

    // Ysaline (once freed) and the parrot (once it joins)
    rt.actor('ysaline', YSALINE_CHAR, { x: 2.0, z: 0.8 }, { x: -2, z: 4 });
    const parrot = makeParrot();
    parrot.position.set(6.6, 0.85, 1.6);
    parrot.rotation.y = -2.2;
    rt.add(parrot);
    rt.tag('parrot', parrot);
    rt.onUpdate((_, t) => (parrot.rotation.z = Math.sin(t * 2) * 0.1));

    crumb(rt, 'crumbD1', [-3.4, 0, 2.6]);
    crumb(rt, 'crumbD2', [2.8, 0, -1.3]);
  },

  update(g, rt) {
    const ys = rt.actors.get('ysaline');
    if (ys && g.heroId !== 'ysaline') ys.root.visible = !!g.flags.ysalineFree && !g.flags.canSwitch;
    const parrot = rt.get('parrot');
    if (parrot) parrot.visible = !!g.flags.parrotJoined;
  },

  onEnter: async (g) => {
    if (!g.flags.firstSail) {
      g.flags.firstSail = true;
      await g.sayAs(MOPSY, 'Sand underfoot, palm overhead... I could navigate to the end of the world, Captain.');
      await g.sayAs(MOPSY, 'Five islands, five pieces. Pick one on the chart table and I\'ll take us there.');
    }
  },

  hotspots: [
    {
      id: 'chart',
      name: 'chart table',
      walkTo: { x: -2.2, z: 0.6 },
      verbs: {
        look: (g) => g.say('The chart of the archipelago. Five islands circled in red, and Port Ruckus, home.'),
        use: (g) => sailTo(g),
        open: (g) => sailTo(g),
      },
    },
    {
      id: 'mopsy',
      name: 'Mopsy',
      walkTo: { x: 3.8, z: 1.2 },
      verbs: {
        look: (g) => g.say("Mopsy at the helm, barefoot in the sand. She hasn't looked at the sea once. That's how she navigates."),
        talk: (g) => hint(g),
      },
    },
    {
      id: 'aldo',
      name: 'Big Aldo',
      walkTo: { x: -4.0, z: 0.6 },
      verbs: {
        look: (g) => g.say('Big Aldo, polishing his cannon and apologising to it.'),
        talk: async (g) => {
          await g.sayAs(ALDO, "Ready when you need something unfeeling knocked down, Captain. A wall. A tower. A tax office.");
          await g.say('Noted. Use you on whatever needs knocking down.');
        },
      },
    },
    {
      id: 'quill',
      name: 'Quill',
      walkTo: { x: -0.2, z: -0.2 },
      verbs: {
        look: (g) => g.say('Quill, cooking a silent soup. It tastes of nothing, beautifully.'),
        talk: async (g) => {
          await g.narrate('Quill mimes a bowl of soup, then a question mark, then you. Lunch?');
          await g.say("Later, Quill. If I need someone to talk without words, I'll use you.");
        },
      },
    },
    {
      id: 'ysaline',
      name: 'Ysaline',
      walkTo: { x: 1.2, z: 1.4 },
      visible: (g) => !!g.flags.ysalineFree && !g.flags.canSwitch && g.heroId !== 'ysaline',
      verbs: {
        look: (g) => g.say('Ysaline. Governor, wife, and the only person on this ship who reads a contract before signing it.'),
        talk: async (g) => {
          if (!g.flags.actFourDone) {
            await g.sayAs(YSALINE, "Smarm keeps his secrets in the safe of his floating showroom. I'll go upstairs as a billionaire.");
            await g.sayAs(YSALINE, 'You go below deck. As luggage. Pick the showroom on the chart.');
          } else if (!g.flags.actVDone) {
            await g.sayAs(YSALINE, "The archive under the volcano. Get Quibble's decaf from the Bureau and go and feel small, darling.");
          } else {
            await g.sayAs(YSALINE, 'The ceremony is tonight in the square. Smarm\'s copy is valid until midnight. Let\'s go home.');
          }
        },
      },
    },
    {
      id: 'parrot',
      name: 'parrot',
      walkTo: { x: 5.4, z: 2.4 },
      visible: (g) => !!g.flags.parrotJoined,
      verbs: {
        look: (g) => g.say('The parrot. A member of the crew. My nose disagrees.'),
        talk: async (g) => {
          await g.sayAs(PARROT, 'SQUAWK! Read the small print! Read the small print!');
          await g.say('...ACHOO. Wise bird.');
        },
      },
    },
    crumbSpot('crumbD1', [-3.4, 0, 2.6]),
    crumbSpot('crumbD2', [2.8, 0, -1.3]),
  ],
};

async function sailTo(g: Game) {
  const options = DESTINATIONS.filter((d) => d.when(g));
  const pieces: Record<string, string> = {
    'the Isle of Sighs': 'gotInk',
    'Noonday Isle': 'gotDie',
    'Counter Rock': 'gotInstructions',
    'Echo Reef': 'gotInkpad',
    'Lost Property Atoll': 'gotOath',
  };
  const labels = options.map((d) => (pieces[d.label] && g.flags[pieces[d.label]] ? `${d.label} ✓` : d.label));
  const pick = await g.choose([...labels, 'Stay on deck']);
  if (pick >= options.length) return;
  const dest = options[pick];
  if (dest.done?.(g)) await g.sayAs(MOPSY, `${dest.label} again? We've got what we came for there, Captain. But aye, aye.`);
  else await g.sayAs(MOPSY, 'Aye aye! Hold on to something that isn\'t the sea.');
  await sail(g, dest.place ?? dest.label);
  await dest.go(g);
}

/** Mopsy knows where to go next. */
async function hint(g: Game) {
  const f = g.flags;
  let line: string;
  if (!f.robbed) {
    const left = [
      !f.gotInk && 'Isle of Sighs: an octopus poet who cannot cry',
      !f.gotDie && 'Noonday Isle: always noon, everyone asleep',
      !f.gotInstructions && "Counter Rock: a ghost's ticket counter",
      !f.gotInkpad && 'Echo Reef: monks and echoes',
      !f.gotOath && "Lost Property Atoll: everything anyone's ever lost",
    ].filter(Boolean);
    line = left.length ? `Still to find: ${left.join('; ')}.` : 'We have all five pieces! Back to Port Ruckus, Captain.';
  } else if (!f.actFourDone) line = "Smarm's floating showroom is on the chart now, Captain. With you and the Governor, it's a two-person job.";
  else if (!f.knowsArchive) line = "Show Aunt Ursula that family tree, Captain. She'll know what it means.";
  else if (!f.actVDone) line = "The volcano, Captain. With the clerk's decaf. I'll wait here. Volcanoes aren't beaches.";
  else line = 'Home to Port Ruckus for the ceremony. Midnight, the square. Mind your manners: it\'s a politeness duel.';
  await g.sayAs(MOPSY, line);
}

async function startActFour(g: Game) {
  await g.narrate('Act IV: the floating showroom\n\nYsaline goes upstairs as a billionaire buyer. Barnaby goes below deck, packed as luggage.');
  g.flags.canSwitch = true;
  g.placeHero('ysaline', 'showroom', { x: -4.4, z: 2.4 }, Math.PI / 2);
  await g.goto('hold', { x: -3.6, z: 2.2 }, { x: 0, z: 0 });
  await g.narrate('Use the ⇄ button to switch between Barnaby (in the hold) and Ysaline (in the showroom).');
}
