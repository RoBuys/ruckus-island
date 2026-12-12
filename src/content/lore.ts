// Optional story on the Act II islands: Smarm's sales flyers (one per island, a thread that ties
// them together), and props with something to read. None of it is needed to finish the game.

import * as THREE from 'three';
import type { Game } from '../engine/game';
import type { SceneRuntime } from '../engine/runtime';
import type { Hotspot, Vec3 } from '../engine/types';

export const FLYER_ISLANDS = ['sighs', 'noonday', 'counter', 'echo', 'lostprop'] as const;
type Island = (typeof FLYER_ISLANDS)[number];

const FLYERS: Record<Island, string> = {
  sighs: "'ISLE OF SMILES. Coming soon. All sighs removed at the owner's expense. The owner is you.'",
  noonday: "'NOONDAY ISLE, now with the ETERNAL LUNCH BREAK. Renews daily at noon. It is always noon.'",
  counter: "'COUNTER ROCK: luxury afterlife apartments. Skip the queue! Skip-the-queue passes from window 2. Please queue.'",
  echo: "'ECHO REEF: a silent retreat for the discerning guest. Monks included. Monks not informed.'",
  lostprop: "'LOST PROPERTY ATOLL: come and find yourself! Anything found becomes the property of Smarm Luxury Living.'",
};

/** Reads one of Smarm's flyers; the fifth one makes the penny drop. */
export async function readFlyer(g: Game, island: Island) {
  await g.say(FLYERS[island]);
  if (g.flags[`flyer:${island}`]) return;
  g.flags[`flyer:${island}`] = true;
  const n = g.count('flyer:');
  if (n < FLYER_ISLANDS.length) {
    await g.say(n === 1 ? 'Smarm, again. I wonder how many islands he has flyers on.' : `That's Smarm's flyer on ${n} islands now.`);
    return;
  }
  g.flags.smarmPlanSeen = true;
  await g.say("Five islands, five flyers. He's not selling one timeshare. He's buying the whole archipelago, one 'week a year' at a time.");
  await g.say('Aunt Ursula should hear about this.');
}

/** A post with one of Smarm's flyers nailed to it, and the hotspot to read it. */
export function flyerPost(rt: SceneRuntime, at: Vec3) {
  rt.cylinder(0.06, 0.07, 1.8, [at[0], 0.9, at[2]], rt.mat(0x6a4a2a));
  const sign = rt.sign(['SMARM', 'LUXURY LIVING', 'coming soon'], 0.8, [at[0], 1.45, at[2] + 0.08], { bg: '#fff6c0', fg: '#8a1c1c' });
  sign.rotation.z = 0.06;
}

export function flyerHotspot(island: Island, at: Vec3): Hotspot {
  return {
    id: 'flyer',
    name: "Smarm's flyer",
    box: { center: [at[0], 1.2, at[2]], size: [1, 2.2, 0.6] },
    walkTo: { x: at[0] - 0.4, z: at[2] + 1.0 },
    faceTo: { x: at[0], z: at[2] },
    verbs: {
      look: (g) => readFlyer(g, island),
      open: (g) => readFlyer(g, island),
      pickup: (g) => g.say("It's nailed down. Smarm nails everything down. Including, eventually, you."),
    },
  };
}

// ───────── Props ─────────

export function bottle(rt: SceneRuntime, at: Vec3) {
  const glass = new THREE.MeshStandardMaterial({ color: 0x5aa870, roughness: 0.15, transparent: true, opacity: 0.75 });
  const b = rt.cylinder(0.09, 0.09, 0.4, [at[0], 0.09, at[2]], glass);
  b.rotation.z = Math.PI / 2 - 0.15;
  const neck = rt.cylinder(0.035, 0.05, 0.14, [at[0] + 0.26, 0.12, at[2]], glass);
  neck.rotation.z = Math.PI / 2 - 0.15;
  rt.cylinder(0.05, 0.05, 0.3, [at[0], 0.09, at[2]], rt.mat(0xf0e6c8)).rotation.z = Math.PI / 2;
}

export function lectern(rt: SceneRuntime, at: Vec3, color = 0x6a4426) {
  rt.box([0.5, 1.0, 0.4], [at[0], 0.5, at[2]], rt.mat(color));
  const top = rt.box([0.7, 0.06, 0.5], [at[0], 1.05, at[2]], rt.mat(color));
  top.rotation.x = -0.3;
  const book = rt.box([0.5, 0.06, 0.36], [at[0], 1.1, at[2]], rt.mat(0xe8dcb8));
  book.rotation.x = -0.3;
}

export function sundial(rt: SceneRuntime, at: Vec3) {
  rt.cylinder(0.3, 0.36, 0.7, [at[0], 0.35, at[2]], rt.mat(0xc8c0b0));
  rt.cylinder(0.5, 0.5, 0.06, [at[0], 0.73, at[2]], rt.mat(0xd8d0c0));
  const gnomon = rt.box([0.04, 0.3, 0.4], [at[0], 0.88, at[2]], rt.mat(0x8a7040, { metalness: 0.6 }));
  gnomon.rotation.x = 0.5;
}

// ───────── Things to read ─────────

export const BASIL_POEMS = [
  'ODE TO A BUCKET\n\nO bucket. You hold things.\nMostly water. Sometimes fish.\nOnce, a boot.\nI do not wish to talk about the boot.',
  'SONNET FOR A LIGHTHOUSE (unfinished)\n\nYou blink. I blink. You blink again.\nI have three hearts. You have a lamp.\nThis is why it did not work out.',
  "HAIKU, ATTEMPT 41\n\nEight arms, one pencil.\nI write with all of them. The\npencil breaks. The end.\n\nEditor's note: 'Lovely!' (This is the problem.)",
];

export const ECHO_RULES = [
  'THE RULE OF THE ORDER OF THE ECHO\n\nRule 1. One is many. Many is one.\nRule 2. One does not shout. Except at the cliff.',
  'Rule 3. Whatever one says to the cliff, the cliff says back. The cliff is therefore also a monk.\nRule 4. The cliff may not join the choir. It always comes in late.',
  'Rule 9. One may speak once every ten years, if it is important.\nRule 10. It is never important.\n\nRule 11. Visitors who need a door opened should bring a mime.',
];

export const LOST_REGISTER = [
  'REGISTER OF LOST THINGS\n\nItem 1: one umbrella (open).\nItem 2: one umbrella (closed, sulking).\nItem 3: the plot. Lost by a playwright, 1891. Never found.',
  "Item 4,011: one honeymoon, slightly used. Owner: B. Shortrope.\nItem 4,012: B. Shortrope's dignity. See ticket.\nItem 4,013: B. Shortrope's patience. Still arriving.",
  "Item 6,550: Mr O. Smarm's conscience.\nUnclaimed since birth. Condition: as new.\n\nItem 6,551: one sock. Its partner is in Item 6,552, which is lost.",
];
