import type { Game } from '../engine/game';
import type { DialogueOption, Speaker } from '../engine/types';
import { CONSTABLE } from './characters';

/** Side quest: the statue's chin. Five opinions, then clay. */
export const CHIN_NEEDED = 5;

export function chinCount(g: Game) {
  return g.count('chin:');
}

/** A dialogue line asking someone's opinion of the statue's chin. */
export function chinOption(who: string, speaker: Speaker, opinion: string): DialogueOption {
  return {
    text: "What do you think of my statue's chin?",
    when: (g) => !!g.flags.sawStatue && !g.flags[`chin:${who}`] && !g.flags.bigChin,
    run: async (g) => {
      await g.sayAs(speaker, opinion);
      g.flags[`chin:${who}`] = true;
      const n = chinCount(g);
      await g.say(n >= CHIN_NEEDED ? 'Five opinions on the chin. All wrong, all useful. Now I need something to sculpt with.' : `Opinion ${n} of ${CHIN_NEEDED} on the chin. Noted.`);
    },
  };
}

/** Side quest: the constable's digestion. Seven dishes, seven framed fines. */
export const DISHES: Record<string, { fine: string }> = {
  soup: { fine: 'Excessive spiciness in a public place' },
  herring: { fine: 'Loitering with intent to pickle' },
  crepe: { fine: 'Folding without a licence' },
  lunchbox: { fine: 'Possession of a vintage sandwich' },
  ricecake: { fine: 'Disturbing the silence (crunchily)' },
  canape: { fine: 'Being all-inclusive in a restricted area' },
  petitfour: { fine: 'Conspicuous luxury' },
};
export const DISH_TOTAL = Object.keys(DISHES).length;

export function dishCount(g: Game) {
  return g.count('dish:');
}

/** The constable eats a dish and, digesting, writes Barnaby a fine to frame. */
export async function feedConstable(g: Game, dish: string) {
  if (g.flags[`dish:${dish}`]) {
    await g.sayAs(CONSTABLE, "I've had that one, sir. A constable never digests the same evidence twice.");
    return;
  }
  g.removeItem(dish);
  g.flags[`dish:${dish}`] = true;
  await g.sayAs(CONSTABLE, '*munch* Oh. Oh, that is regulation-grade.');
  await g.sayAs(CONSTABLE, `...And I feel a fine coming on. "${DISHES[dish].fine}". Here you go, sir. For your wall.`);
  const n = dishCount(g);
  if (n === DISH_TOTAL) {
    await g.sayAs(CONSTABLE, "Seven dishes, seven fines. That's a full set, sir. I've never been so legally satisfied.");
    await g.say("Seven framed fines! They'll hang them in the Bureau. Proof I've been very, very alive.");
  } else {
    await g.say(`Framed fine ${n} of ${DISH_TOTAL}. My wall of shame is coming along nicely.`);
  }
}

/** giveWith handlers for every dish, for the constable. */
export function dishHandlers() {
  const out: Record<string, (g: Game) => Promise<void>> = {};
  for (const dish of Object.keys(DISHES)) if (dish !== 'soup') out[dish] = (g) => feedConstable(g, dish);
  return out;
}

/** Act VI: the politeness duel. Comebacks are learned along the way (flags cb1..cb4). */
export const COMEBACKS = [
  { flag: 'cb1', attack: 'What a joy to have you back among us!', comeback: "And what a joy that you couldn't stop it." },
  { flag: 'cb2', attack: "I love your hat, it's clearly lived.", comeback: 'Take it, you could use a life.' },
  { flag: 'cb3', attack: 'You did all this on your own? Bravo.', comeback: 'Thank you. You pay people to fail for you.' },
  { flag: 'cb4', attack: "I'll keep a little place for you in my heart.", comeback: 'Gladly, there must be plenty of room.' },
];

/** The final duel's new attacks: each is answered by adapting one learned comeback. */
export const NEW_ATTACKS = [
  {
    from: 'cb1',
    attack: 'What a pleasure to see you still standing!',
    right: "And what a pleasure that you couldn't knock me down.",
    wrong: "And what a joy that you couldn't stop it.",
  },
  {
    from: 'cb2',
    attack: "I adore your coat, it's clearly been through a lot.",
    right: 'Take it, you could use the experience.',
    wrong: 'Take it, you could use a life.',
  },
  {
    from: 'cb4',
    attack: "I'll always save you a seat at my table.",
    right: 'Gladly, there must be plenty of empty chairs.',
    wrong: 'Gladly, there must be plenty of room.',
  },
];

export const FILLERS = ['Oh yeah? Well... your boat is ugly!', 'Thank you, that is very kind.', "I'm not listening, la la la."];
