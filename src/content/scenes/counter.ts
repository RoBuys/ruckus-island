import * as THREE from 'three';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { MORVAN, MORVAN_CHAR, SLEEPER_CHAR } from '../characters';

const QUEUER = { id: 'queue', color: '#b8d8ff' };
import { flyerHotspot, flyerPost } from '../lore';
import { chinOption } from '../quests';
import { deadTree, ghostLamp, gravestone } from '../dressing';
import { boatHotspot, crumb, crumbSpot, DUSK, ghostify, island, ISLAND_CAMERA, ISLAND_WALK, pieceFound } from '../sets';

const GHOST = 0xb0e0ff;
const QUEUE = [
  [6.6, 1.2],
  [5.6, 0.4],
  [4.6, -0.3],
  [3.6, -0.9],
];

/** Counter Rock: the ghost of Morvan the Pettifogger runs a ticket counter. You need a ticket to reach the ticket dispenser. */
export const counter: Scene = {
  id: 'counter',
  title: 'Counter Rock',
  camera: ISLAND_CAMERA,
  walkArea: ISLAND_WALK,

  build(rt) {
    island(rt, { ...DUSK, sunColor: 0xd0a0ff, fog: 0x8a80a8, fogDensity: 0.006, hemiSky: 0x9a90d0, exposure: 0.6 }, {
      sand: 0x9a9088,
      rocks: [[-5, 0, -6], [7.5, 0, -6], [-2, 0, -8], [8.6, 0, 1.4]],
      grass: 4,
      grassColor: 0x6a6a58,
      seed: 5,
    });
    // A graveyard at the back, ghost lamps and a dead tree: a fitting place for a queue
    for (const [x, z, r] of [[-6.6, -4.2, 0.3], [-5.4, -5.0, -0.2], [-7.6, -3.0, 0.5], [3.6, -5.6, 0.1], [5.0, -5.0, -0.4], [6.4, -4.4, 0.2]])
      gravestone(rt, [x, 0, z], r, ((x * 7) % 3) * 0.05);
    deadTree(rt, [-3.4, 0, -6.4], 1.1);
    deadTree(rt, [9.4, 0, -2.6], 0.8);
    for (const [x, z] of [[-3.0, -1.6], [4.0, -2.2], [-8.0, -0.8]]) ghostLamp(rt, [x, 0, z]);

    // The counter, of grey stone, with a window and a lamp
    const counterGroup = new THREE.Group();
    rt.box([3.4, 1.2, 1], [0, 0.6, 0], rt.mat(0x6a6a78, { roughness: 0.9 }), { parent: counterGroup });
    rt.box([3.4, 3.2, 0.2], [0, 1.6, -1.5], rt.mat(0x5a5a68), { parent: counterGroup });
    counterGroup.position.set(1.0, 0, -3.6);
    rt.add(counterGroup);
    rt.tag('counter', counterGroup);
    rt.sign(['COUNTER', 'Take a ticket'], 2.2, [1.0, 2.75, -4.98], { bg: '#2c3e70', fg: '#e8c070' });
    const morvan = rt.actor('morvan', MORVAN_CHAR, { x: 1.0, z: -4.4 }, { x: 0, z: 6 });
    morvan.root.position.y = 0.3;
    ghostify(morvan, GHOST);
    rt.pointLight(0xb0e0ff, 5, 8, [1.0, 2.6, -3.2], { glow: 0.6 });

    // The ticket dispenser, beside the counter, at the head of the queue
    const dispenser = new THREE.Group();
    rt.cylinder(0.08, 0.08, 1.2, [0, 0.6, 0], rt.mat(0x8a2a2a), { parent: dispenser });
    rt.box([0.4, 0.5, 0.3], [0, 1.4, 0], rt.mat(0xc83a2a), { parent: dispenser });
    dispenser.position.set(3.2, 0, -2.6);
    rt.add(dispenser);
    rt.tag('dispenser', dispenser);
    rt.sign(['Tickets are dispensed at the front of the queue.', 'Please queue for a ticket.'], 2.6, [5.6, 1.9, -2.6], { bg: '#f4efe0', fg: '#2a1a10' });

    // The queue of ghosts, winding away towards the sea
    const queue = new THREE.Group();
    QUEUE.forEach(([x, z], i) => {
      const ghost = rt.actor(`ghost${i}`, SLEEPER_CHAR, { x, z }, { x: 3.2, z: -2.6 });
      ghostify(ghost, GHOST);
      queue.add(ghost.root);
    });
    rt.add(queue);
    rt.tag('queue', queue);

    crumb(rt, 'crumbC1', [-2.6, 0, 3.4]);
    flyerPost(rt, [-4.6, 0, 3.2]);
    crumb(rt, 'crumbC2', [-6.2, 0, -0.8]);
  },

  onEnter: async (g) => {
    if (g.flags.visitedCounter) return;
    g.flags.visitedCounter = true;
    await g.say('Counter Rock. A ghost, a counter, and a queue that has been waiting since before queues were invented.');
  },

  hotspots: [
    {
      id: 'morvan',
      name: 'Morvan the Pettifogger',
      walkTo: { x: 0.6, z: -1.6 },
      verbs: {
        look: (g) => g.say('The ghost of Morvan the Pettifogger, inventor of the Great Stamp. He looks like a form that has been rejected many times.'),
        talk: (g) =>
          g.dialogue('morvan', [
            {
              text: "I'm looking for the instructions of the Great Stamp.",
              when: (g) => !g.flags.gotInstructions,
              run: async (g) => {
                await g.sayAs(MORVAN, 'Ticket.');
                await g.say('Sorry?');
                await g.sayAs(MORVAN, 'No ticket, no service. The dispenser is at the front of the queue. The queue is for tickets.');
                await g.say("So I need a ticket to get to the tickets.");
                await g.sayAs(MORVAN, 'Correct. It is a very fair system. Nobody has ever been served.');
                g.flags.knowsQueue = true;
              },
            },
            {
              text: 'Why did you make the Great Stamp?',
              once: true,
              run: (g) => g.sayAs(MORVAN, '...That is a personal matter. It involved a hedge. Next question.'),
            },
            chinOption('morvan', MORVAN, 'A chin should be filed, not displayed. Reduce it to a footnote.'),
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(MORVAN, 'Please queue to leave.');
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'queue',
      name: 'queue of ghosts',
      walkTo: { x: 7.4, z: 2.2 },
      verbs: {
        look: (g) => g.say('A queue of ghosts. The ghost at the back joined in 1612. The one at the front has forgotten why he came.'),
        talk: (g) => talkQueue(g),
        walk: (g) => joinQueue(g),
        use: (g) => joinQueue(g),
      },
    },
    {
      id: 'dispenser',
      name: 'ticket dispenser',
      walkTo: { x: 3.2, z: -1.4 },
      verbs: {
        look: (g) => g.say('A ticket dispenser. Number 1 is sticking out. It has been sticking out since 1612.'),
        pickup: (g) => g.say('"OI! NO PUSHING IN!" Four hundred years of ghosts glare at me. I step back.'),
        use: (g) => g.say('"OI! NO PUSHING IN!" Four hundred years of ghosts glare at me. I step back.'),
      },
    },
    {
      id: 'counter',
      name: 'counter',
      walkTo: { x: 0.6, z: -1.6 },
      verbs: { look: (g) => g.say("A counter of solid granite. Ghosts don't need furniture. They need procedure.") },
    },
    flyerHotspot('counter', [-4.6, 0, 3.2]),
    boatHotspot(),
    crumbSpot('crumbC1', [-2.6, 0, 3.4]),
    crumbSpot('crumbC2', [-6.2, 0, -0.8]),
  ],
};

async function joinQueue(g: Game) {
  if (g.flags.gotInstructions) {
    await g.say("I've been served. I never want to queue again.");
    return;
  }
  if (!g.flags.wearingMoustache) {
    await g.say("I could join the queue. At the back. Behind four hundred years of ghosts who know every face in it.");
    await g.say('If only they thought I was someone who had already been in it for ages... and was just leaving.');
    return;
  }
  await g.say('Right. Moustache from 1887: check. Now, the trick is to join the queue... backwards.');
  await g.walk({ x: 3.4, z: -1.2 });
  await g.narrate('Barnaby walks backwards into the queue, from the front, tipping his hat as if leaving.');
  await g.say("Well! That's me done. Ninety years in the queue. Lovely queue. Excuse me, coming through, on my way out...");
  await g.narrate('"Ah, old Bartholomew from 1887! Leaving already? After you!" The ghosts politely pass him along... to the front.');
  await g.say('Oh, would you look at that. A ticket. Number 1. Must be mine.');
  await g.sayAs(MORVAN, 'Number 1! NUMBER ONE! In four hundred years... somebody has a ticket!');
  await g.walk({ x: 0.6, z: -1.6 });
  await g.sayAs(MORVAN, 'How may I serve you? Please. Let me serve you. I have been practising.');
  await g.say('The instructions for the Great Stamp, please.');
  await g.sayAs(MORVAN, 'Of course. Here. They are short. They have to be read, though. Everything has to be read.');
  g.addItem('instructions');
  await g.sayAs(MORVAN, 'Remember this: the Stamp only obeys someone who has read the whole document. Every page. Every footnote.');
  await g.sayAs(MORVAN, 'My great-grandson never could. He never read a thing in his life. Disgraceful.');
  g.flags.knowsSecret = true;
  await pieceFound(g, 'gotInstructions');
}

/** Every ghost in the queue has a reason to be there. None of them good. */
async function talkQueue(g: Game) {
  for (;;) {
    const pick = await g.choose(['The ghost at the back', 'The ghost in the middle', 'The ghost at the front', 'Leave them to it']);
    if (pick === 0) {
      await g.sayAs(QUEUER, "I'm here to complain about the queue.");
      await g.say('How long have you been waiting?');
      await g.sayAs(QUEUER, 'Since 1612. The complaint gets stronger every year. Like cheese.');
    } else if (pick === 1) {
      await g.sayAs(QUEUER, 'I came to register my own death. Then I died of old age in the queue.');
      await g.sayAs(QUEUER, 'Now I need two forms. One each.');
      await g.say('I know how you feel. Roughly the opposite way.');
    } else if (pick === 2) {
      await g.sayAs(QUEUER, "I've forgotten why I came. But I'm not giving up my place now. Not after four hundred years.");
      await g.say('You could just take a ticket.');
      await g.sayAs(QUEUER, 'And lose my place? Are you MAD?');
    } else {
      await g.say('"Shh. No pushing in." They know every face in this queue. A new face goes to the back.');
      return;
    }
  }
}
