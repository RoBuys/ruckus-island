import { SMALL_FONT, outlinedText, rect } from '../../engine/draw';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { CLERK, CLERK_LOOK, drawNpc } from '../characters';

/** The Bureau of the Living and Similar. Act I ends here. */
export const bureau: Scene = {
  id: 'bureau',
  walkArea: [
    { x: 20, y: 110 },
    { x: 300, y: 110 },
    { x: 316, y: 138 },
    { x: 4, y: 138 },
  ],
  depthScale: [0.9, 1.05],

  drawBackground(ctx, g) {
    rect(ctx, '#9a9a8a', 0, 0, 320, 110);
    rect(ctx, '#8a8a7a', 0, 60, 320, 50);
    rect(ctx, '#6a6a5a', 0, 58, 320, 2);
    // Floor tiles
    rect(ctx, '#b8b0a0', 0, 106, 320, 34);
    for (let x = 0; x < 320; x += 16) rect(ctx, '#a09888', x, 106, 1, 34);
    for (let y = 112; y < 140; y += 8) rect(ctx, '#a09888', 0, y, 320, 1);
    // Filing cabinets
    for (let x = 10; x < 90; x += 22) {
      rect(ctx, '#6a6a72', x, 40, 20, 66);
      for (let y = 44; y < 100; y += 14) {
        rect(ctx, '#5a5a62', x + 2, y, 16, 12);
        rect(ctx, '#c0c0c8', x + 8, y + 5, 4, 1);
      }
    }
    // Clock, stopped
    ctx.fillStyle = '#f4f0e0';
    ctx.beginPath();
    ctx.arc(250, 24, 9, 0, Math.PI * 2);
    ctx.fill();
    rect(ctx, '#111', 250, 17, 1, 8);
    rect(ctx, '#111', 250, 24, 5, 1);
    // Signs above the windows
    ctx.font = SMALL_FONT;
    rect(ctx, '#2c3e70', 104, 12, 112, 22);
    outlinedText(ctx, 'COMPLAINTS FROM THE DECEASED', 160, 15, '#f4f0e0');
    outlinedText(ctx, 'NOT ACCEPTED', 160, 23, '#f2a63a');
    // Clerk behind the counter
    drawNpc(ctx, g, CLERK, CLERK_LOOK, 160, 88, 'right');
    // Counter and glass
    rect(ctx, 'rgba(200,230,240,0.25)', 108, 40, 104, 36);
    rect(ctx, '#6a5a4a', 104, 74, 112, 34);
    rect(ctx, '#7a6a5a', 100, 72, 120, 4);
    ctx.font = SMALL_FONT;
    outlinedText(ctx, 'WINDOW 2', 160, 80, '#e8c070');
    // Stamp on the counter
    rect(ctx, '#3b2412', 194, 66, 3, 6);
    rect(ctx, '#111', 191, 71, 9, 2);
    // Benches with the queue that never moves
    rect(ctx, '#5a3418', 232, 94, 60, 4);
    rect(ctx, '#3b2412', 236, 98, 3, 8);
    rect(ctx, '#3b2412', 286, 98, 3, 8);
    const snore = Math.floor(g.time) % 2;
    rect(ctx, '#e8e0d0', 244, 82, 10, 12);
    rect(ctx, '#d8d0c0', 245, 75, 8, 7);
    rect(ctx, '#e8e0d0', 270, 82, 10, 12);
    rect(ctx, '#d8d0c0', 271, 75, 8, 7);
    if (snore) outlinedText(ctx, 'z', 282, 66, '#ffffff');
  },

  hotspots: [
    {
      id: 'cabinets',
      name: 'filing cabinets',
      rect: { x: 8, y: 40, w: 86, h: 66 },
      walkTo: { x: 50, y: 116 },
      verbs: {
        look: (g) => g.say("Cabinets labelled 'Alive', 'Dead', 'Undecided' and 'Lunch'."),
        open: (g) => g.say("Locked. Even the drawer marked 'Keys'."),
      },
    },
    {
      id: 'queue',
      name: 'people in the queue',
      rect: { x: 236, y: 70, w: 50, h: 30 },
      walkTo: { x: 260, y: 116 },
      verbs: {
        look: (g) => g.say("They're waiting for Window 1. Window 1 has been closed since the last century. Nobody's told them."),
        talk: (g) => g.say("They're asleep. Or deceased. Either way, they've lost their place."),
      },
    },
    {
      id: 'clock',
      name: 'clock',
      rect: { x: 240, y: 14, w: 20, h: 20 },
      verbs: {
        look: (g) => g.say("Stopped at twelve. Lunch break is permanent here."),
      },
    },
    {
      id: 'stamp',
      name: 'rubber stamp',
      rect: { x: 188, y: 62, w: 14, h: 12 },
      walkTo: { x: 194, y: 116 },
      verbs: {
        look: (g) => g.say("An ordinary rubber stamp. Not THE Great Stamp, just one of its distant, less important cousins."),
        pickup: (g) => g.sayAs(CLERK, "Touch the stamp and I'll stamp you."),
      },
    },
    {
      id: 'clerk',
      name: 'clerk',
      rect: { x: 150, y: 54, w: 20, h: 20 },
      walkTo: { x: 160, y: 118 },
      face: 'right',
      verbs: {
        look: (g) => g.say("A clerk so grey he blends into the filing cabinets. His name tag says 'Quibble'."),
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
              when: (g) => !!g.flags.complained,
              once: true,
              run: async (g) => {
                await g.sayAs(CLERK, 'Self-pinching is not admissible. Anyone can pinch a corpse.');
              },
            },
            {
              text: '♪ Yo ho ho, I am alive! ♪',
              when: (g) => !!g.flags.complained,
              once: true,
              run: async (g) => {
                await g.sayAs(CLERK, 'Singing proves nothing. Parrots sing. Kettles sing.');
              },
            },
            {
              text: "I'll bite this counter!",
              when: (g) => !!g.flags.complained && !g.flags.knowsFineRule,
              run: async (g) => {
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
              when: (g) => !!g.flags.knowsFineRule && !g.has('fine'),
              run: async (g) => {
                await g.sayAs(CLERK, 'A fine, issued by a constable, in your name. Article 27-B. Next.');
              },
            },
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
      rect: { x: 292, y: 50, w: 26, h: 60 },
      walkTo: { x: 306, y: 122 },
      exitTo: { scene: 'square', at: { x: 58, y: 110 }, facing: 'right' },
      depth: 0,
      draw: (ctx) => {
        rect(ctx, '#4a3a2a', 292, 50, 26, 60);
        rect(ctx, '#5a4a3a', 295, 53, 20, 54);
        rect(ctx, '#d4af37', 296, 80, 2, 2);
      },
    },
  ],
};

async function finale(g: Game) {
  g.removeItem('fine');
  await g.say('I would like to pay this fine, please.');
  await g.sayAs(CLERK, 'A fine. In the name of... Shortrope. Issued today. By a constable.');
  await g.wait(0.6);
  await g.sayAs(CLERK, 'Only the living can be fined. Article 27-B. Very well.');
  await g.sayAs(CLERK, '*STAMP*');
  await g.sayAs(CLERK, 'You are officially alive, Mr Shortrope. Welcome back.');
  await g.say('Ha! You hear that, world? ALIVE!');
  await g.sayAs(CLERK, 'However.');
  await g.sayAs(CLERK, 'Your death certificate bears the Great Stamp. It cannot be cancelled. It remains valid.');
  await g.sayAs(CLERK, 'You are therefore dead AND alive. Please pay both taxes at Window 3.');
  await g.say('...Both?');
  await g.sayAs(CLERK, 'Next.');
  g.flags.actOneDone = true;
  await g.narrate(
    "Later, Aunt Ursula the archivist explains: only the Great Stamp can cancel its own documents. Smarm only has the handle.",
  );
  await g.narrate('The ink, the die, the ink pad, the oath and the instructions are scattered across five islands.');
  await g.narrate('End of the prototype: Prologue and Act I.\n\nThanks for playing! Act II, the five islands, is coming.');
}
