import * as THREE from 'three';
import { planksTexture, plasterTexture, tilesTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Hotspot, Scene } from '../../engine/types';
import { URSULA, URSULA_CHAR } from '../characters';
import { lantern } from '../props';
import { chinOption } from '../quests';
import { crumb, crumbSpot } from '../sets';
import { room } from './tavern';
import { painting, pottedPlant, rug, trim } from '../dressing';

const MOODS = [
  { id: 'grumpy', label: 'GRUMPY', file: 'fileGrumpy', color: '#a83a2a', x: -4.6 },
  { id: 'wistful', label: 'WISTFUL', file: 'fileWistful', color: '#3a5aa8', x: -3.3 },
  { id: 'giddy', label: 'GIDDY', file: 'fileGiddy', color: '#b8962a', x: -2.0 },
];

/** Where each misfiled file lies, for Aunt Ursula's side quest. */
const LOOSE = [
  { file: 'fileGrumpy', at: [3.1, 0.84, -1.9] as [number, number, number], where: 'on the reading table' },
  { file: 'fileWistful', at: [-0.9, 0.05, 2.6] as [number, number, number], where: 'on the floor' },
  { file: 'fileGiddy', at: [5.4, 1.85, -3.7] as [number, number, number], where: 'on top of the plant shelf' },
];

/** The town hall archive, kept by Aunt Ursula, who files everything by mood. */
export const townhall: Scene = {
  id: 'townhall',
  title: 'Town hall archive',
  camera: { position: [0, 3.3, 9.8], target: [0, 1.6, -1], fov: 46, follow: 0.25 },
  walkArea: [
    { x: -5.8, z: -1.4 },
    { x: 5.8, z: -1.4 },
    { x: 5.8, z: 3.6 },
    { x: -5.8, z: 3.6 },
  ],

  build(rt) {
    rt.interior({ background: 0x0c0a08, ambient: 0x9a8a78, ambientIntensity: 0.7, exposure: 1.0 });
    room(rt, {
      width: 13,
      depth: 10,
      height: 4.6,
      floor: new THREE.MeshStandardMaterial({ map: tilesTexture('#7a2e22', '#c8b898', [8, 6]), roughness: 0.5 }),
      wall: new THREE.MeshStandardMaterial({ map: plasterTexture('#d8c8a0', [3, 1]), roughness: 0.95 }),
      beams: rt.mat(0x3a2414),
    });

    // Ursula's desk, piled with paper
    const desk = new THREE.MeshStandardMaterial({ map: planksTexture('#6a4426', [2, 1], 41), roughness: 0.7 });
    rt.box([3.2, 0.9, 1.0], [0, 0.45, -2.0], desk);
    for (let i = 0; i < 6; i++) rt.box([0.36, 0.05 + i * 0.04, 0.28], [-1.2 + i * 0.45, 0.93 + i * 0.02, -1.9], rt.mat(0xf4ecd8));
    rt.box([2.4, 0.3, 1.2], [0, 0.15, -3.0], rt.mat(0x3a2414));
    rt.actor('ursula', URSULA_CHAR, { x: 0, z: -2.9 }, { x: 0, z: 8 }).root.position.y = 0.3;
    rt.sign(['ARCHIVE', 'Filed by mood since 1812'], 4, [0, 3.6, -4.44], { bg: '#5a2a1a', border: '#d4af37' });

    // Mood cabinets
    for (const m of MOODS) {
      const cab = new THREE.Group();
      rt.box([1.1, 2.4, 0.7], [0, 1.2, 0], rt.mat(0x5a3a22, { roughness: 0.6 }), { parent: cab });
      for (let d = 0; d < 4; d++) rt.box([0.9, 0.42, 0.04], [0, 0.4 + d * 0.55, 0.36], rt.mat(0x6a4a2a), { parent: cab });
      cab.position.set(m.x, 0, -4.0);
      rt.add(cab);
      rt.tag(`cab_${m.id}`, cab);
      rt.sign([m.label], 0.95, [m.x, 2.65, -3.6], { bg: m.color, fg: '#f4ecd8' });
    }

    // Plant shelf ("Plants, cheerful") with a potted palm
    rt.box([2.2, 0.08, 0.6], [4.6, 1.0, -3.9], rt.mat(0x5a3a22));
    rt.box([2.2, 0.08, 0.6], [4.6, 1.8, -3.9], rt.mat(0x5a3a22));
    for (const x of [3.55, 5.65]) rt.box([0.08, 1.9, 0.6], [x, 0.95, -3.9], rt.mat(0x3a2414));
    const palm = new THREE.Group();
    rt.cylinder(0.18, 0.13, 0.3, [0, 0.15, 0], rt.mat(0xb05a32), { parent: palm });
    rt.cylinder(0.03, 0.04, 0.6, [0, 0.55, 0], rt.mat(0x7a5a30), { parent: palm });
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 4), rt.mat(0x3a9a3a));
      leaf.position.set(Math.cos(i) * 0.2, 0.85, Math.sin(i) * 0.2);
      leaf.rotation.set(Math.sin(i) * 1.2, 0, -Math.cos(i) * 1.2);
      palm.add(leaf);
    }
    palm.position.set(4.2, 1.04, -3.85);
    rt.add(palm);
    rt.tag('palm', palm);
    rt.sign(['Plants, cheerful'], 1.6, [4.6, 2.3, -3.58], { bg: '#3a6a3a', fg: '#f4ecd8' });

    // Reading table
    rt.box([1.6, 0.06, 1.0], [3.1, 0.8, -1.9], desk);
    for (const [dx, dz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) rt.box([0.07, 0.8, 0.07], [3.1 + dx, 0.4, -1.9 + dz], rt.mat(0x3a2414));

    // The three misfiled folders
    for (const l of LOOSE) {
      const folder = rt.box([0.38, 0.06, 0.28], l.at, new THREE.MeshStandardMaterial({ color: MOODS.find((m) => m.file === l.file)!.color }));
      rt.tag(l.file, folder);
    }

    for (const x of [-3, 3]) {
      lantern(rt, [x, 3.6, -0.5], 9, x < 0);
    }
    trim(rt, { width: 13, depth: 10, height: 4.6 }, 0x3a2414);
    rug(rt, [0, 0, 1.3], [4.2, 3.0], { field: '#2a4a3a', border: '#1a2a20', pattern: '#d4af37' });
    painting(rt, [-6.46, 2.6, 0.2], [1.3, 1.0], { rotY: Math.PI / 2, kind: 'sunset', seed: 5 });
    painting(rt, [6.46, 2.6, 1.0], [1.0, 1.3], { rotY: -Math.PI / 2, kind: 'ship', seed: 6 });
    pottedPlant(rt, [6.0, 0, -1.2], 1.1);

    // Door back to the square
    const door = new THREE.Group();
    rt.box([0.14, 2.6, 1.4], [0, 1.3, 0], new THREE.MeshStandardMaterial({ map: planksTexture('#5a3a22', [1, 1], 43) }), { parent: door });
    door.position.set(-6.45, 0, 2.2);
    rt.add(door);
    rt.tag('door', door);

    crumb(rt, 'crumbH1', [-4.2, 0, 3.2]);
    crumb(rt, 'crumbH2', [1.9, 0, -0.9]);
  },

  update(g, rt) {
    for (const l of LOOSE) {
      const f = rt.get(l.file);
      if (f) f.visible = !g.flags[`took:${l.file}`];
    }
    const palm = rt.get('palm');
    if (palm) palm.visible = !g.flags.tookPalm;
  },

  hotspots: [
    {
      id: 'ursula',
      name: 'Aunt Ursula',
      walkTo: { x: 0, z: -0.9 },
      verbs: {
        look: (g) => g.say('Aunt Ursula, archivist. She has filed every document on the island since before paper. By mood.'),
        talk: (g) => talkUrsula(g),
      },
      giveWith: {
        familyTree: (g) => actFiveLead(g),
        fileGrumpy: (g) => g.sayAs(URSULA, 'Not to me, dear. To the right cabinet. Feel the mood.'),
        fileWistful: (g) => g.sayAs(URSULA, 'Not to me, dear. To the right cabinet. Feel the mood.'),
        fileGiddy: (g) => g.sayAs(URSULA, 'Not to me, dear. To the right cabinet. Feel the mood.'),
      },
    },
    ...MOODS.map(
      (m): Hotspot => ({
        id: `cab_${m.id}`,
        name: `${m.label.toLowerCase()} cabinet`,
        walkTo: { x: m.x, z: -1.3 },
        verbs: {
          look: (g) => g.say(`A cabinet for ${m.label.toLowerCase()} documents.`),
          open: (g) => g.say('Stuffed. If I open it, the mood gets out.'),
        },
        useWith: Object.fromEntries(MOODS.map((other) => [other.file, (g: Game) => fileIt(g, other.file, m.file)])),
      }),
    ),
    ...LOOSE.map(
      (l): Hotspot => ({
        id: l.file,
        name: 'folder',
        walkTo: { x: Math.max(-5.6, Math.min(5.6, l.at[0])), z: Math.max(-1.3, l.at[2] + 0.8) },
        visible: (g) => !g.flags[`took:${l.file}`],
        verbs: {
          look: (g) => g.say(`A folder lying ${l.where}. Misfiled, or just resting?`),
          pickup: async (g) => {
            if (!g.flags.helpingUrsula) {
              await g.sayAs(URSULA, "Don't touch that, dear! It's on holiday. Ask me first.");
              return;
            }
            g.flags[`took:${l.file}`] = true;
            g.addItem(l.file);
            await g.say('I pick up the folder. It has a definite mood.');
          },
        },
      }),
    ),
    {
      id: 'palm',
      name: 'potted palm',
      walkTo: { x: 4.2, z: -1.3 },
      visible: (g) => !g.flags.tookPalm,
      verbs: {
        look: (g) => g.say("A potted palm, filed under 'Plants, cheerful'."),
        pickup: async (g) => {
          if (!g.flags.knowsMopsy) {
            await g.say("It's very cheerful where it is.");
            return;
          }
          await g.sayAs(URSULA, 'Take it, dear. It needs sun. It has been filed under cheerful for years without proof.');
          g.flags.tookPalm = true;
          g.addItem('palm');
        },
      },
    },
    {
      id: 'door',
      name: 'door',
      walkTo: { x: -5.8, z: 2.2 },
      exitTo: { scene: 'square', at: { x: 0.4, z: 0.2 }, faceTo: { x: 0.4, z: 4 } },
    },
    crumbSpot('crumbH1', [-4.2, 0, 3.2]),
    crumbSpot('crumbH2', [1.9, 0, -0.9]),
  ],
};

async function fileIt(g: Game, file: string, cabinetFile: string) {
  if (file !== cabinetFile) {
    await g.sayAs(URSULA, 'NOT THERE! Can you not feel it? That folder is in a completely different mood!');
    return;
  }
  g.removeItem(file);
  g.flags[`filed:${file}`] = true;
  await g.say('Filed. The cabinet sighs with relief.');
  if (MOODS.every((m) => g.flags[`filed:${m.file}`])) {
    g.flags.ursulaSorted = true;
    await g.sayAs(URSULA, 'All in the right mood! Oh, you dear boy. Let me find you something...');
    await g.sayAs(URSULA, "Here: 'Romantic, slightly ridiculous'. The day you met Ysaline.");
    await g.narrate(
      'Twenty years ago, Barnaby tried to sell Ysaline a map to a treasure. She pointed out that the treasure was her island, and that the map was upside down.\n\nShe hired him on the spot, as the worst pirate she had ever met. They married a week later.',
    );
    await g.say("I'd forgotten the map was upside down. I'd remembered it as 'strategic'.");
  }
}

async function talkUrsula(g: Game) {
  if (!g.flags.metUrsula) {
    g.flags.metUrsula = true;
    await g.sayAs(URSULA, "Barnaby! Dead again? I've got you filed under 'Tragic, temporary'.");
    await g.say("Aunt Ursula, I'm dead AND alive. The certificate has the Great Stamp. Nothing can cancel it.");
    await g.sayAs(URSULA, 'Nothing except the Great Stamp itself. Smarm only has the handle, dear. The rest was hidden centuries ago.');
    await g.sayAs(URSULA, 'The ink, the die, the ink pad, the oath and the instructions. Five islands. Five pieces.');
    await g.sayAs(URSULA, "You'll need a boat and a crew of three. Harbour rules. Try Mopsy, Big Aldo and Quill. All on the waterfront, all unemployed, all difficult.");
    if (!g.has('certificate')) {
      g.addItem('certificate');
      await g.sayAs(URSULA, "And here's a copy of your death certificate. Keep it. It's the most valid thing about you.");
    }
    return;
  }
  await g.dialogue('ursula', [
    {
      text: 'Do you have a file on Smarm?',
      when: (g) => !g.flags.gotKeyring,
      run: async (g) => {
        await g.sayAs(URSULA, "Smarm, Smarm... under 'Smug', of course. Just a brochure, a contract and... this keyring.");
        await g.sayAs(URSULA, "'One week a year in YOUR timeshare'. The key doesn't fit anything. It never did. Take it.");
        g.flags.gotKeyring = true;
        g.addItem('keyring');
      },
    },
    {
      text: 'Who should I recruit again?',
      when: (g) => !g.flags.crewReady,
      run: async (g) => {
        await g.sayAs(URSULA, 'Mopsy the navigator: seasick, sits on the sand on the quay. Big Aldo the gunner: pacifist, also on the quay.');
        await g.sayAs(URSULA, 'Quill the cook: a mime now, in the Touchy Herring kitchen. You argue with him using objects. Never words.');
      },
    },
    {
      text: 'Can I help with your archive?',
      when: (g) => !g.flags.helpingUrsula,
      run: async (g) => {
        g.flags.helpingUrsula = true;
        await g.sayAs(URSULA, 'Three folders have wandered off: one grumpy, one wistful, one giddy. Put each in the right cabinet.');
        await g.sayAs(URSULA, 'Read their labels if you must. But really, dear, you should FEEL it.');
      },
    },
    {
      text: 'Where could the Great Stamp have been made?',
      when: (g) => !!g.flags.actFourDone && !g.flags.knowsArchive,
      run: (g) => g.sayAs(URSULA, 'Show me something about Smarm. Anything personal. Family is always the key, dear.'),
    },
    {
      text: 'Smarm has flyers on every island. He wants the whole archipelago!',
      when: (g) => !!g.flags.smarmPlanSeen,
      once: true,
      run: async (g) => {
        await g.sayAs(URSULA, "Under 'Smug', sub-file 'Greedy', sub-sub-file 'Thorough'. Yes, dear. I know.");
        await g.sayAs(URSULA, "But islands can't be sold. Not without a stamp on the deed. The Great Stamp, to be exact.");
        await g.say("So that's why he wants it. With the Stamp, he can make anything official.");
        await g.sayAs(URSULA, "Anything. Including you, dead. And everyone else, his tenants. One week a year, for ever.");
        g.flags.knowsSmarmPlan = true;
      },
    },
    chinOption('ursula', URSULA, "I filed your chin under 'Optimistic'. I'd make it smaller, dear. Or file it under 'Hubris'."),
    {
      text: 'Goodbye, Aunt Ursula.',
      run: async (g) => {
        await g.sayAs(URSULA, "Goodbye, dear. I'll file this conversation under 'Pleasant, rather long'.");
        return 'exit';
      },
    },
  ]);
}

async function actFiveLead(g: Game) {
  g.removeItem('familyTree');
  await g.sayAs(URSULA, 'A family tree... Smarm, son of Smarm, grandson of... MORVAN the Pettifogger!');
  await g.sayAs(URSULA, "Disinherited for never filling in a form. Ha! That's why he wants the Stamp. It's the family silver.");
  await g.sayAs(URSULA, "Morvan made the Stamp in the Archive of Unread Things, beneath the volcano. Only he can free it.");
  await g.sayAs(URSULA, "But the way in is the Corridor of Small Print. You'll have to feel very, very small.");
  await g.say('Small... Quibble, the clerk at the Bureau, has a decaf that makes people feel insignificant.');
  g.flags.knowsArchive = true;
  g.flags.needDecaf = true;
  await g.narrate('Act V: the Archive of Unread Things\n\nGet the decaf from the Bureau, then sail to the volcano.');
}
