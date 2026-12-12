import { SMALL_FONT, outlinedText, rect } from '../../engine/draw';
import type { Scene } from '../../engine/types';
import { MEG, MEG_LOOK, drawNpc } from '../characters';

/** Inside the Touchy Herring tavern. */
export const tavern: Scene = {
  id: 'tavern',
  walkArea: [
    { x: 12, y: 108 },
    { x: 300, y: 108 },
    { x: 316, y: 138 },
    { x: 4, y: 138 },
  ],
  depthScale: [0.9, 1.05],

  drawBackground(ctx, g) {
    rect(ctx, '#4a2c18', 0, 0, 320, 108);
    for (let x = 0; x < 320; x += 14) rect(ctx, '#3e2414', x, 0, 1, 108);
    rect(ctx, '#2e1a0c', 0, 0, 320, 8);
    for (let x = 30; x < 320; x += 80) rect(ctx, '#2e1a0c', x, 8, 6, 100);
    // Floor
    rect(ctx, '#6a4a2a', 0, 104, 320, 36);
    for (let y = 108; y < 140; y += 6) rect(ctx, '#5a3c20', 0, y, 320, 1);
    // Window with the sea
    rect(ctx, '#2a1a0a', 110, 24, 40, 30);
    rect(ctx, '#e08a5a', 112, 26, 36, 14);
    rect(ctx, '#1f4f78', 112, 40, 36, 12);
    rect(ctx, '#2a1a0a', 129, 24, 2, 30);
    // Shelf with bottles
    rect(ctx, '#2e1a0c', 222, 30, 90, 3);
    const bottles = ['#2f6b4f', '#7a2f5a', '#d4af37', '#3a8fd0', '#2f6b4f', '#b3262d'];
    bottles.forEach((c, i) => {
      rect(ctx, c, 228 + i * 14, 20, 5, 10);
      rect(ctx, c, 229 + i * 14, 17, 3, 3);
    });
    // Sign
    ctx.font = SMALL_FONT;
    rect(ctx, '#2e1a0c', 170, 14, 46, 12);
    outlinedText(ctx, 'NO SPITTING', 193, 17, '#e8c070');
    // Meg behind the counter
    drawNpc(ctx, g, MEG, MEG_LOOK, 250, 82, 'left');
    // Counter
    rect(ctx, '#5a3418', 204, 72, 110, 34);
    rect(ctx, '#7a4a2a', 200, 70, 118, 4);
    for (let x = 212; x < 314; x += 20) rect(ctx, '#4a2810', x, 76, 1, 30);
    // A table
    rect(ctx, '#5a3418', 70, 98, 40, 4);
    rect(ctx, '#3b2412', 74, 102, 3, 8);
    rect(ctx, '#3b2412', 103, 102, 3, 8);
    rect(ctx, '#d4af37', 84, 93, 4, 5);
  },

  hotspots: [
    {
      id: 'cauldron',
      name: 'cauldron',
      rect: { x: 26, y: 78, w: 36, h: 30 },
      walkTo: { x: 58, y: 118 },
      face: 'left',
      draw: (ctx, g) => {
        const flicker = Math.floor(g.time * 8) % 2;
        rect(ctx, '#f2a63a', 34, 102 - flicker, 18, 4 + flicker);
        rect(ctx, '#e8562a', 38, 103, 10, 3);
        rect(ctx, '#222', 28, 86, 30, 16);
        rect(ctx, '#333', 26, 84, 34, 3);
        rect(ctx, '#c2461f', 29, 85, 28, 2);
        const bubble = Math.floor(g.time * 4) % 3;
        rect(ctx, '#e8562a', 34 + bubble * 7, 83, 3, 2);
        rect(ctx, '#888', 38, 74 - bubble, 1, 4);
        rect(ctx, '#888', 46, 72 - bubble, 1, 4);
      },
      verbs: {
        look: (g) => g.say('A cauldron of chili soup, bubbling like a small, angry volcano.'),
        pickup: (g) => g.say('Too hot. Also too big. Also too much like a crime against my eyebrows.'),
        use: (g) => g.say("I'd need a bowl. And permission. Mostly a bowl."),
      },
    },
    {
      id: 'chair',
      name: 'wobbly chair',
      rect: { x: 128, y: 90, w: 16, h: 22 },
      walkTo: { x: 124, y: 120 },
      face: 'right',
      draw: (ctx, g) => {
        if (g.flags.chairBroken) {
          rect(ctx, '#7a4a2a', 128, 106, 16, 3);
          rect(ctx, '#6b4420', 132, 108, 3, 4);
          rect(ctx, '#7a4a2a', 140, 102, 3, 8);
          return;
        }
        const wobble = Math.floor(g.time * 2) % 2;
        rect(ctx, '#7a4a2a', 141, 88, 3, 14);
        rect(ctx, '#7a4a2a', 129, 101 + wobble, 15, 3);
        rect(ctx, '#6b4420', 130, 104, 2, 8);
        rect(ctx, '#6b4420', 141, 104, 2, 8);
        rect(ctx, '#8a5a2a', 135, 104 + wobble, 2, 7);
      },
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
          g.flags.chairBroken = true;
          g.addItem('chairleg');
          await g.say('I give the loose leg a gentle tug...');
          await g.say('The chair collapses with a sigh of relief.');
          await g.sayAs(MEG, "OI! That's coming out of your funeral fund!");
        },
        use: (g) => g.say("Sit on it? It would end badly for both of us."),
      },
    },
    {
      id: 'meg',
      name: 'Touchy Meg',
      rect: { x: 242, y: 46, w: 18, h: 26 },
      walkTo: { x: 232, y: 114 },
      face: 'right',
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
                await g.sayAs(MEG, "Wipe your feet on the way out. Ghost or not.");
                return 'exit';
              },
            },
          ]),
      },
    },
    {
      id: 'door',
      name: 'door',
      rect: { x: 2, y: 50, w: 24, h: 58 },
      walkTo: { x: 14, y: 120 },
      exitTo: { scene: 'square', at: { x: 272, y: 110 }, facing: 'left' },
      draw: (ctx) => {
        rect(ctx, '#2e1a0c', 2, 50, 24, 58);
        rect(ctx, '#e08a5a', 5, 54, 18, 50);
        rect(ctx, '#7c7468', 5, 92, 18, 12);
      },
      depth: 0,
    },
  ],
};
