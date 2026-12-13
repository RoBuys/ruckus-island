import * as THREE from 'three';
import { cobbleTexture, planksTexture } from '../../engine/assets';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import {
  CONSTABLE,
  CONSTABLE_CHAR,
  GUSTAVE,
  SMARM,
  SMARM_CHAR,
  URSULA,
  URSULA_CHAR,
  VILLAGER_CHAR,
  YSALINE,
  YSALINE_CHAR,
} from '../characters';
import { lampPost } from '../props';
import { COMEBACKS, DISH_TOTAL, dishCount, FILLERS, NEW_ATTACKS } from '../quests';
import { bunting, starsAndMoon, stringLights, torch } from '../dressing';
import { animateCrab, CRUMB_TOTAL, makeCrab, NIGHT } from '../sets';
import { placeBuilding } from './square';

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

/** Act VI: the square at night. Smarm's signing ceremony, the politeness duel, and the ending. */
export const ceremony: Scene = {
  id: 'ceremony',
  title: 'The square, at midnight',
  camera: { position: [0, 4.2, 14.5], target: [0, 2.2, -2], fov: 46, follow: 0.3 },
  walkArea: [
    { x: -11, z: -0.6 },
    { x: 10, z: -0.6 },
    { x: 10, z: 4.6 },
    { x: -11, z: 4.6 },
  ],

  build(rt) {
    rt.outdoor({ ...NIGHT, hemiIntensity: 1.1, exposure: 1.05, shadowBox: [-16, 16, -10, 8] });
    starsAndMoon(rt);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 90),
      new THREE.MeshStandardMaterial({ map: cobbleTexture([40, 22]), color: 0xb8b0c8, roughness: 0.9 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -20;
    ground.receiveShadow = true;
    rt.add(ground);
    placeBuilding(rt, 'Environment_House2', -8.2, -3.6, 1.05);
    placeBuilding(rt, 'Environment_House3', 0, -4.0, 1.0);
    placeBuilding(rt, 'Environment_House1', 11.8, -3.6, 0.95);

    // The stage, the lectern and the 600-page contract
    const planks = new THREE.MeshStandardMaterial({ map: planksTexture('#7a4a26', [3, 1], 71), roughness: 0.8 });
    rt.box([7, 0.6, 2.4], [0, 0.3, -2.4], planks);
    rt.sign(['SMARM DAY', 'Everything you see is mine (from midnight)'], 5, [0, 3.8, -3.5], { bg: '#fff4d8', fg: '#a83a2a', border: '#d4af37' });
    rt.box([0.7, 1.1, 0.5], [1.4, 1.15, -2.0], rt.mat(0x4a2a16));
    const contract = new THREE.Group();
    for (let i = 0; i < 12; i++) rt.box([0.42, 0.05, 0.3], [0, i * 0.05, 0], rt.mat(i % 2 ? 0xf4ecd8 : 0xe8dcc0), { parent: contract });
    contract.position.set(1.4, 1.73, -2.0);
    rt.add(contract);
    rt.tag('contract', contract);
    rt.sign(['11:52'], 1.0, [-2.6, 3.0, -3.4], { bg: '#1a1a2a', fg: '#ff6a6a' });

    const smarm = rt.actor('smarm', SMARM_CHAR, { x: -0.4, z: -2.2 }, { x: 0, z: 6 });
    smarm.root.position.y = 0.6;
    rt.actor('ursula', URSULA_CHAR, { x: -5.6, z: -0.8 }, { x: 0, z: 2 });
    rt.actor('ysaline', YSALINE_CHAR, { x: -3.6, z: 0.4 }, { x: 0, z: -2 });
    rt.actor('constable', CONSTABLE_CHAR, { x: 5.6, z: -1.0 }, { x: 0, z: 2 });
    for (const [x, z] of [[3.0, 1.0], [-1.6, 1.6], [7.2, 1.2]]) rt.actor(`crowd${x}`, VILLAGER_CHAR, { x, z }, { x: 0, z: -2.4 });
    const crab = makeCrab();
    crab.position.set(4.2, 0, 2.4);
    crab.rotation.y = 2.4;
    rt.add(crab);
    rt.tag('gustave', crab);
    rt.onUpdate((_, t) => animateCrab(crab, t));

    for (const x of [-6, 6]) lampPost(rt, [x, 0, -0.2]);
    rt.pointLight(0xffe0a0, 18, 14, [0, 4.5, 0], { shadow: true, glow: 0.4 });
    // A party for the wrong reasons: string lights, bunting and torches round the stage
    stringLights(rt, [-6, 3.2, -0.2], [0, 4.4, -3.4], { droop: 0.6, lights: 1, intensity: 4 });
    stringLights(rt, [0, 4.4, -3.4], [6, 3.2, -0.2], { droop: 0.6, lights: 1, intensity: 4 });
    stringLights(rt, [-10, 4.2, -3.4], [-6, 3.2, -0.2], { droop: 0.4 });
    stringLights(rt, [6, 3.2, -0.2], [10, 4.2, -3.4], { droop: 0.4 });
    bunting(rt, [-3.5, 0.6, -1.18], [3.5, 0.6, -1.18], [0xd4af37, 0xa83a2a, 0xfff4d8], 0.05);
    for (const x of [-3.9, 3.9]) torch(rt, [x, 0, -1.4]);
  },

  update(g, rt) {
    const c = rt.get('contract');
    if (c) c.visible = !!g.flags.duelWon;
  },

  onEnter: async (g) => {
    if (g.flags.ceremonyIntro) return;
    g.flags.ceremonyIntro = true;
    await g.sayAs(SMARM, 'Ladies and gentlemen! At midnight, with my copy of the Great Stamp, the archipelago becomes... mine!');
    await g.sayAs(SMARM, 'Ah! The late Mr Shortrope. What a joy to have you back among us!');
    await g.say('(A politeness duel. In front of everyone. I need my best comebacks.)');
  },

  hotspots: [
    {
      id: 'smarm',
      name: 'Smarm',
      walkTo: { x: -0.4, z: -0.4 },
      verbs: {
        look: (g) => g.say("Octave Smarm, on his stage, holding a shiny copy of the Great Stamp. Valid until midnight. He doesn't know that I know."),
        talk: (g) => talkSmarm(g),
      },
    },
    {
      id: 'contract',
      name: 'the contract',
      walkTo: { x: 1.4, z: -0.4 },
      visible: (g) => !!g.flags.duelWon,
      verbs: {
        look: (g) =>
          g.flags.smarmStamped
            ? g.say('The contract, stamped. 600 pages. Plus page 601.')
            : g.say("The contract handing the archipelago to Smarm. 600 pages. Smarm hasn't read any of them. He never reads."),
        open: (g) => readContract(g),
        use: (g) => readContract(g),
        pickup: (g) => g.sayAs(SMARM, 'Hands off the paperwork, Shortrope!'),
      },
      useWith: { clause: (g) => slipPage(g) },
    },
    {
      id: 'ursula',
      name: 'Aunt Ursula',
      walkTo: { x: -4.8, z: 0.2 },
      verbs: {
        look: (g) => g.say('Aunt Ursula, with a folder under her arm labelled "Revenge, delightful".'),
        talk: async (g) => {
          if (!g.has('clause') && !g.flags.clauseSlipped) {
            await g.sayAs(URSULA, "Barnaby, dear. I've drafted something. One extra page. Smarm never reads past the first line.");
            await g.sayAs(URSULA, "'The signatory shall pay the maintenance of the whole archipelago, roofs included, for life.' Slip it into his contract.");
            g.addItem('clause');
            return;
          }
          if (!g.flags.duelWon) await g.sayAs(URSULA, 'Beat him at manners first, dear. Then he\'ll put the contract down to show off.');
          else if (!g.flags.clauseSlipped) await g.sayAs(URSULA, "The contract's on the lectern. Page 601, dear. Discreetly.");
          else await g.sayAs(URSULA, "Now read it, Barnaby. All of it. You're the only one who ever will.");
        },
      },
    },
    {
      id: 'ysaline',
      name: 'Ysaline',
      walkTo: { x: -2.8, z: 1.2 },
      verbs: {
        look: (g) => g.say('Ysaline, in her Governor\'s sash again. She looks like a woman about to win a vote.'),
        talk: async (g) => {
          const missing = COMEBACKS.filter((c) => !g.flags[c.flag]).length;
          if (missing) await g.sayAs(YSALINE, `You're missing ${missing} comeback${missing > 1 ? 's' : ''}, darling. The clerk, the crêpe maker, the pensioners at the club: they all fight with manners.`);
          else if (!g.flags.duelWon) await g.sayAs(YSALINE, "Go on. Smile at him. It's the only thing that frightens him.");
          else if (!g.flags.readContract) await g.sayAs(YSALINE, 'Remember what Morvan said: the Stamp obeys someone who has read the whole document.');
          else await g.sayAs(YSALINE, 'You read all of it? Darling, I could kiss you. Use the Stamp. On your certificate.');
        },
      },
    },
    {
      id: 'constable',
      name: 'constable',
      walkTo: { x: 5.0, z: 0.2 },
      verbs: {
        look: (g) => g.say('Constable Bramble, on duty. He is digesting something official.'),
        talk: (g) => g.sayAs(CONSTABLE, "Evening, sir. Lovely ceremony. I've been told to arrest anyone impolite. So far that's nobody."),
      },
    },
    {
      id: 'gustave',
      name: 'Gustave the crab',
      walkTo: { x: 4.0, z: 3.2 },
      verbs: {
        look: (g) => g.say('Gustave, witnessing everything. *click*'),
        talk: (g) => g.sayAs(GUSTAVE, `*click* Witnessing. Your crumbs: ${g.count('crumb:')} of ${CRUMB_TOTAL}. Bring them to me on the quay.`),
      },
    },
    {
      id: 'toQuay',
      name: 'the quay',
      box: { center: [-12.2, 1.5, 2], size: [1.6, 3, 6] },
      walkTo: { x: -11, z: 2.2 },
      exitTo: { scene: 'quay', at: { x: 10.2, z: 2.4 }, faceTo: { x: 0, z: 2.4 } },
    },
  ],
};

async function talkSmarm(g: Game) {
  if (g.flags.smarmStamped) {
    await g.sayAs(SMARM, 'The roofs... the jetties... the STATUES... for LIFE?');
    return;
  }
  if (g.flags.duelWon) {
    await g.sayAs(SMARM, 'Eight minutes to midnight, Shortrope. Then I stamp, and you can be dead on MY island.');
    return;
  }
  const missing = COMEBACKS.filter((c) => !g.flags[c.flag]);
  if (missing.length) {
    await g.sayAs(SMARM, 'What a joy to have you back among us!');
    await g.say("(I don't have enough comebacks yet. If he starts, I'll just stand there and say 'thank you'.)");
    await g.say('(The clerk at the Bureau, the crêpe maker on Noonday Isle, the pensioners at the club. They fight with manners.)');
    return;
  }
  await g.narrate('A politeness duel. The crowd falls silent. Somebody passes round biscuits.');
  for (const c of shuffle(COMEBACKS)) {
    await g.sayAs(SMARM, c.attack);
    const options = shuffle([...COMEBACKS.map((x) => x.comeback), FILLERS[Math.floor(Math.random() * FILLERS.length)]]);
    const pick = await g.choose(options);
    await g.say(options[pick]);
    if (options[pick] !== c.comeback) return lose(g);
    await g.narrate('The crowd: "Ooooh."');
  }
  await g.sayAs(SMARM, 'Hmph. You have learned some manners. But I have NEW ones.');
  for (const a of NEW_ATTACKS) {
    await g.sayAs(SMARM, a.attack);
    const options = shuffle([a.right, a.wrong, FILLERS[Math.floor(Math.random() * FILLERS.length)]]);
    const pick = await g.choose(options);
    await g.say(options[pick]);
    if (options[pick] !== a.right) return lose(g);
    await g.narrate('The crowd: "OOOOOH!"');
  }
  g.flags.duelWon = true;
  await g.sayAs(SMARM, '...');
  await g.sayAs(SMARM, 'ENOUGH! Manners are for people without a Stamp! Notary! The contract!');
  await g.narrate('Smarm slams the 600-page contract on the lectern and turns to wave at the crowd, who do not wave back.');
}

async function lose(g: Game) {
  await g.sayAs(SMARM, "Ha! You see? He hasn't got the manners for it. Off you pop, Shortrope.");
  await g.narrate('The crowd: "Awww." Somebody takes back their biscuit.');
  await g.say("(I adapted the wrong line. A comeback has to fit the insult. Let me get my breath back and try again.)");
}

async function slipPage(g: Game) {
  if (g.flags.clauseSlipped) return;
  g.removeItem('clause');
  g.flags.clauseSlipped = true;
  await g.narrate("While Smarm waves at the crowd, Barnaby slips Ursula's page into the contract. Page 601.");
  await g.sayAs(SMARM, 'And now, at two minutes to midnight, without further ado...');
  await g.say('Are you sure you don\'t want to read it first?');
  g.audio.sfx('stamp');
  await g.sayAs(SMARM, "Read it? I've never read anything in my life! That's what notaries are for. *STAMP*");
  await g.gesture('smarm', 'Punch');
  await g.sayAs(SMARM, 'The archipelago is MINE!');
  await g.sayAs(URSULA, 'Including page 601, Octave dear? "The signatory shall pay the maintenance of the whole archipelago, roofs included, for life."');
  await g.sayAs(SMARM, '...The what?');
  await g.narrate('BONG. BONG. Midnight. In Smarm\'s hand, the copy of the Stamp crumbles to dust. The stamp on the contract stays: it was made before midnight.');
  await g.sayAs(SMARM, 'The roofs... the jetties... the STATUES...');
  g.flags.smarmStamped = true;
  await g.say("And now the real Stamp. Morvan said it obeys someone who has read the whole document. Every page.");
}

/** The contract, 600 pages, 25 to a click. Reading it all is what makes the true Stamp obey. */
async function readContract(g: Game) {
  if (!g.flags.smarmStamped) {
    await g.say("Not while Smarm's right there, guarding it with his teeth.");
    return;
  }
  if (g.flags.readContract) return g.say("I've read all of it. I'm the only person who ever has. I feel... thorough.");
  const pages: string[] = [];
  const bits = [
    'definitions of the word "definition"',
    'the history of the comma, with examples',
    "a list of every rock in the archipelago, by mood (Ursula's influence)",
    'clauses about clauses',
    'forty pages on the word "hereinafter"',
    'a recipe for chili, accidentally included',
    'a strongly worded paragraph about seagulls',
    "Smarm's signature, practised 300 times",
  ];
  for (let i = 0; i < 24; i++) {
    const from = i * 25 + 1;
    pages.push(`Pages ${from} to ${from + 24}\n\n${bits[i % bits.length][0].toUpperCase()}${bits[i % bits.length].slice(1)}.\n\n(You read every word. Your eyes sting with integrity.)`);
  }
  pages.push('Page 601 (Annex)\n\nThe signatory shall pay the maintenance of the whole archipelago, roofs, jetties and statues included, for life.\n\n— Drafted by U., Archivist (mood: delighted).\n\nTHE END.');
  const finished = await g.readDocument('The Contract (601 pages)', pages);
  if (!finished) {
    await g.say('I stopped. Like Smarm. No: I must read it all. Every page.');
    return;
  }
  g.flags.readContract = true;
  await g.say('...and page 601. Done. I have read an entire contract. The first person in history.');
  await g.say('In my pocket, the Great Stamp is purring.');
}

/** The ending: using the true Great Stamp on the death certificate. */
export async function stampTheCertificate(g: Game) {
  if (!g.flags.stampFree) {
    await g.say("The Stamp just sits there, sulking. Something, or someone, still has a hold on it.");
    return;
  }
  if (g.sceneId !== 'ceremony' || g.flags.gameWon) {
    await g.say(g.flags.gameWon ? "I'm alive. Once is enough." : 'Not here. I want witnesses. The whole island. The square, at midnight.');
    return;
  }
  if (!g.flags.readContract) {
    await g.say("I press... nothing happens. 'The Stamp only obeys someone who has read the whole document.'");
    await g.say(g.flags.smarmStamped ? "The contract. I have to read the whole contract. Every page." : 'I need a document worth reading. Smarm has one.');
    return;
  }
  await finale(g);
}

async function finale(g: Game) {
  await g.say('Great Stamp, I have read every word. Please cancel my death.');
  g.audio.sfx('stamp');
  await g.narrate('Barnaby presses the Great Stamp onto his death certificate.\n\nThe square goes silent. A light. A hum. A single word appears in red: CANCELLED.');
  g.removeItem('certificate');
  await g.gesture('hero', 'Jump');
  await g.say("I'M ALIVE! Officially! Only alive! One tax!");
  await g.sayAs(YSALINE, 'Welcome back, darling. You read a whole contract. I married well after all.');
  await g.sayAs(CONSTABLE, "That's the most legal thing I've ever seen, sir.");
  g.flags.gameWon = true;

  await g.narrate('EPILOGUE');
  await g.narrate('Ysaline returned to office, elected by everyone who had ever read anything, and several who promised to start.');
  await g.narrate('Smarm now works at the complaints counter of the Bureau of the Living and Similar. Window 1. It is open, finally. He pays for the roofs.');
  await g.narrate(
    g.flags.bigChin
      ? 'The statue stayed on the quay, for the chin. The new, magnificently larger chin. Five people wrote to complain. All were fined.'
      : 'The statue stayed on the quay. For the chin.',
  );
  if (g.flags.parrotJoined) await g.narrate('The parrot stayed in the crew. Barnaby still sneezes. They have agreed to call it a relationship.');
  if (dishCount(g) >= DISH_TOTAL) await g.narrate('Seven framed fines hang in the Bureau now, under a sign: "Proof of Life".');
  if (g.flags.ursulaSorted) await g.narrate("Aunt Ursula filed the whole adventure under 'Ridiculous, ended well'.");
  await g.narrate('ESCAPE FROM RUCKUS ISLAND\n\nThank you for playing.');
  await g.narrate('After the credits...');
  await g.sayAs(GUSTAVE, '*click click* My invoice. For witnessing everything. Absolutely everything.');
  await g.narrate('Gustave holds up a tiny invoice. It is already stamped. With the Great Stamp. Nobody knows how.');
  if (g.flags.secondEnding) {
    await g.narrate(
      "SECOND ENDING, as notarised by Gustave\n\nThe next morning, Barnaby and Ysaline set sail on the Second Wind to finish their honeymoon. Mopsy navigates from a deckchair. Aldo apologises to the waves. Quill says nothing, beautifully.\n\nThey do not come back for a month. Nobody declares them dead.",
    );
  }
  await g.narrate('THE END\n\nYou can keep exploring the islands. Your progress is saved.');
}

