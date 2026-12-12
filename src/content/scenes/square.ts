import { SMALL_FONT, outlinedText, rect } from '../../engine/draw';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { CONSTABLE, CONSTABLE_LOOK, GOAT, drawNpc } from '../characters';

/** Port Ruckus town square: the Bureau, the town hall and the Touchy Herring. */
export const square: Scene = {
  id: 'square',
  walkArea: [
    { x: 0, y: 104 },
    { x: 320, y: 104 },
    { x: 320, y: 138 },
    { x: 0, y: 138 },
  ],
  depthScale: [0.88, 1],

  drawBackground(ctx, g) {
    const sky = ctx.createLinearGradient(0, 0, 0, 70);
    sky.addColorStop(0, '#3a2a6a');
    sky.addColorStop(1, '#e08a5a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 104);

    // Bureau of the Living and Similar
    rect(ctx, '#8c8478', 8, 26, 100, 78);
    rect(ctx, '#6e665c', 4, 22, 108, 6);
    for (const x of [18, 82]) {
      rect(ctx, '#3a4a6a', x, 44, 14, 18);
      rect(ctx, '#e8c070', x + 2, 46, 10, 14);
      rect(ctx, '#6e665c', x + 6, 44, 2, 18);
    }
    rect(ctx, '#4a3a2a', 46, 68, 24, 36);
    rect(ctx, '#d4af37', 64, 86, 2, 2);
    ctx.font = SMALL_FONT;
    outlinedText(ctx, 'BUREAU OF THE LIVING', 58, 30, '#f3e6c0');
    outlinedText(ctx, '& SIMILAR', 58, 36, '#f3e6c0');

    // Town hall
    rect(ctx, '#d8cbb0', 122, 28, 96, 76);
    ctx.fillStyle = '#c2b496';
    ctx.beginPath();
    ctx.moveTo(116, 30);
    ctx.lineTo(170, 10);
    ctx.lineTo(224, 30);
    ctx.fill();
    for (let x = 128; x < 216; x += 16) rect(ctx, '#efe6d2', x, 36, 6, 68);
    rect(ctx, '#5a3a22', 160, 70, 20, 34);
    rect(ctx, '#3b2412', 169, 2, 1, 12);
    const wave = Math.floor(g.time * 3) % 2;
    rect(ctx, '#b3262d', 170, 2 + wave, 10, 6);
    outlinedText(ctx, 'TOWN HALL', 170, 22, '#3b2412');
    // No parking sign
    rect(ctx, '#555', 206, 76, 1, 28);
    rect(ctx, '#c0392b', 201, 70, 11, 11);
    rect(ctx, '#f4f0e0', 202, 71, 9, 9);
    rect(ctx, '#c0392b', 203, 74, 7, 3);

    // The Touchy Herring
    rect(ctx, '#7a4a2a', 236, 38, 84, 66);
    ctx.fillStyle = '#5a2a1a';
    ctx.beginPath();
    ctx.moveTo(230, 40);
    ctx.lineTo(278, 18);
    ctx.lineTo(326, 40);
    ctx.fill();
    rect(ctx, '#3a2010', 262, 68, 20, 36);
    rect(ctx, '#e8c070', 244, 54, 12, 10);
    rect(ctx, '#e8c070', 292, 54, 12, 10);
    rect(ctx, '#3b2412', 284, 58, 16, 1);
    rect(ctx, '#c0c8d0', 288, 60, 12, 6); // herring sign
    rect(ctx, '#c0c8d0', 286, 61, 2, 4);
    rect(ctx, '#111', 298, 62, 1, 1);

    // Cobblestones and parking spot
    rect(ctx, '#7c7468', 0, 100, 320, 40);
    for (let y = 102; y < 140; y += 5) {
      for (let x = (y % 10) * 1.5; x < 320; x += 12) rect(ctx, '#6a6258', x, y, 9, 1);
    }
    for (let x = 152; x < 194; x += 6) {
      rect(ctx, '#f4f0e0', x, 106, 3, 1);
      rect(ctx, '#f4f0e0', x, 118, 3, 1);
    }
    rect(ctx, '#f4f0e0', 151, 106, 1, 13);
    rect(ctx, '#f4f0e0', 194, 106, 1, 13);
  },

  hotspots: [
    {
      id: 'bureau',
      name: 'Bureau of the Living and Similar',
      rect: { x: 8, y: 22, w: 100, h: 46 },
      verbs: {
        look: (g) => g.say("The Bureau of the Living and Similar. If anyone can un-kill me, it's the paperwork."),
      },
    },
    {
      id: 'townhall',
      name: 'town hall',
      rect: { x: 118, y: 10, w: 104, h: 94 },
      walkTo: { x: 170, y: 108 },
      verbs: {
        look: (g) => g.say("The town hall. There's a 'Closed for the funeral of the Governor's husband' sign. My funeral. They didn't even wait for me."),
        open: (g) => g.say("Locked. Probably still grieving."),
      },
    },
    {
      id: 'sign',
      name: 'no-parking sign',
      rect: { x: 200, y: 68, w: 14, h: 14 },
      walkTo: { x: 200, y: 110 },
      verbs: {
        look: (g) => g.say("'NO PARKING. Strictly enforced. By order of the Constable.' Nobody has ever dared."),
        pickup: (g) => g.say("Stealing a sign would be a crime. Unfortunately not one he'd notice."),
      },
    },
    {
      id: 'spot',
      name: 'no-parking zone',
      rect: { x: 150, y: 104, w: 46, h: 16 },
      walkTo: { x: 172, y: 124 },
      face: 'left',
      verbs: {
        look: (g) => g.say('A freshly painted no-parking zone, right in front of the town hall. So tempting.'),
      },
      useWith: { goat: (g) => parkGoat(g) },
      giveWith: { goat: (g) => parkGoat(g) },
    },
    {
      id: 'parkedGoat',
      name: 'double-parked goat',
      rect: { x: 158, y: 98, w: 28, h: 18 },
      walkTo: { x: 172, y: 124 },
      visible: (g) => !!g.flags.goatParked,
      draw: (ctx, g) => {
        const chew = Math.floor(g.time * 3) % 2;
        rect(ctx, '#e8e4dc', 164, 104, 14, 7);
        rect(ctx, '#e8e4dc', 176, 100 + chew, 6, 6);
        rect(ctx, '#777', 179, 98 + chew, 1, 3);
        rect(ctx, '#111', 180, 102 + chew, 1, 1);
        rect(ctx, '#555', 165, 111, 2, 4);
        rect(ctx, '#555', 175, 111, 2, 4);
        if (Math.floor(g.time * 1.5) % 2 === 0) rect(ctx, '#f2a63a', 162, 104, 2, 2); // hazard lights
      },
      verbs: {
        look: (g) => g.say('My goat, parked with criminal elegance.'),
        talk: (g) => g.sayAs(GOAT, 'Meeeh.'),
        pickup: (g) => g.say("She's doing important work. Leave her."),
      },
    },
    {
      id: 'constable',
      name: 'constable',
      rect: { x: 214, y: 78, w: 16, h: 36 },
      walkTo: { x: 202, y: 124 },
      face: 'right',
      draw: (ctx, g) => {
        drawNpc(ctx, g, CONSTABLE, CONSTABLE_LOOK, 222, 114, 'left');
        rect(ctx, '#f4f0e0', 213, 96, 4, 5); // ticket book
      },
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
                await g.say("For what?");
                await g.sayAs(CONSTABLE, 'For your death, sir. Sad business. Lovely statue though.');
              },
            },
            {
              text: 'Arrest me! Fine me! Anything!',
              when: (g) => !!g.flags.knowsFineRule && !g.has('fine'),
              run: async (g) => {
                if (g.flags.digesting) {
                  await g.sayAs(CONSTABLE, "Gladly, sir! What for? You'll have to actually break a rule, you know.");
                  return;
                }
                await g.sayAs(CONSTABLE, "Not now, sir. Never on an empty...");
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
              text: 'Carry on.',
              run: async (g) => {
                await g.sayAs(CONSTABLE, "Always do, sir.");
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
          g.removeItem('soup');
          await g.say('A little something from the Touchy Herring, constable. On the house.');
          await g.sayAs(CONSTABLE, 'Chili? On duty? Well... just a spoonful.');
          await g.sayAs(CONSTABLE, '...');
          await g.sayAs(CONSTABLE, 'Ooh. I feel... legally alert.');
          g.flags.digesting = true;
          if (g.flags.goatParked) await writeFine(g);
        },
        brochure: (g) => g.sayAs(CONSTABLE, "I already have a timeshare, sir. Tuesdays, every other leap year."),
      },
    },
    {
      id: 'bureauDoor',
      name: 'Bureau door',
      rect: { x: 46, y: 68, w: 24, h: 36 },
      walkTo: { x: 58, y: 108 },
      exitTo: { scene: 'bureau', at: { x: 292, y: 124 }, facing: 'left' },
      verbs: { look: (g) => g.say("A sign on the door: 'Open. Theoretically.'") },
    },
    {
      id: 'tavernDoor',
      name: 'the Touchy Herring',
      rect: { x: 256, y: 50, w: 32, h: 54 },
      walkTo: { x: 272, y: 108 },
      exitTo: { scene: 'tavern', at: { x: 30, y: 124 }, facing: 'right' },
      verbs: { look: (g) => g.say("The Touchy Herring. Best chili on the island. Don't ask about the name.") },
    },
    {
      id: 'toQuay',
      name: 'the quay',
      rect: { x: 0, y: 60, w: 12, h: 80 },
      walkTo: { x: 1, y: 122 },
      exitTo: { scene: 'quay', at: { x: 300, y: 120 }, facing: 'left' },
    },
  ],
};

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
  await g.sayAs(CONSTABLE, 'One fine, in the name of Shortrope. Payable at the Bureau.');
  g.addItem('fine');
  await g.say('My first fine! I could cry.');
}
