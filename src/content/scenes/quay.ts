import { drawPerson, rect } from '../../engine/draw';
import type { Game } from '../../engine/game';
import type { Scene } from '../../engine/types';
import { GAFFER, GAFFER_LOOK, GOAT, YSALINE, YSALINE_LOOK, drawNpc } from '../characters';

/** Port Ruckus quay: the prologue and the start of Act I. */
export const quay: Scene = {
  id: 'quay',
  walkArea: [
    { x: 4, y: 100 },
    { x: 316, y: 100 },
    { x: 319, y: 138 },
    { x: 1, y: 138 },
  ],
  depthScale: [0.85, 1],

  drawBackground(ctx, g) {
    const sky = ctx.createLinearGradient(0, 0, 0, 60);
    sky.addColorStop(0, '#2b1d4a');
    sky.addColorStop(0.7, '#d9694a');
    sky.addColorStop(1, '#f6b26b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 60);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(272, 52, 13, 0, Math.PI * 2);
    ctx.fill();
    // Distant island
    ctx.fillStyle = '#3a2a5a';
    ctx.beginPath();
    ctx.moveTo(170, 60);
    ctx.lineTo(195, 50);
    ctx.lineTo(215, 54);
    ctx.lineTo(240, 47);
    ctx.lineTo(262, 60);
    ctx.fill();
    // Sea with drifting glints
    rect(ctx, '#1f4f78', 0, 58, 320, 40);
    for (let i = 0; i < 7; i++) {
      const y = 62 + i * 5;
      const off = (g.time * (6 + i) + i * 37) % 60;
      for (let x = -60; x < 320; x += 60) rect(ctx, '#3f7fae', x + off, y, 14, 1);
    }
    rect(ctx, '#f6b26b', 262, 60, 20, 1);
    rect(ctx, '#f6b26b', 266, 64, 12, 1);
    // Dock
    rect(ctx, '#7a5230', 0, 94, 320, 46);
    for (let x = 0; x < 320; x += 9) rect(ctx, '#5e3d22', x, 94, 1, 46);
    rect(ctx, '#4a2f18', 0, 94, 320, 2);
    // Ship (the Second Wind)
    rect(ctx, '#3b2412', 34, 4, 3, 72);
    ctx.fillStyle = '#efe4c8';
    ctx.beginPath();
    ctx.moveTo(38, 10);
    ctx.lineTo(70, 18);
    ctx.lineTo(68, 52);
    ctx.lineTo(38, 56);
    ctx.fill();
    rect(ctx, '#d8c8a0', 50, 28, 8, 7);
    rect(ctx, '#b3262d', 37, 4, 10, 5);
    ctx.fillStyle = '#5a3418';
    ctx.beginPath();
    ctx.moveTo(-6, 70);
    ctx.lineTo(82, 70);
    ctx.lineTo(70, 94);
    ctx.lineTo(4, 94);
    ctx.fill();
    rect(ctx, '#3b2412', -6, 70, 88, 3);
    rect(ctx, '#d4af37', 8, 78, 58, 1);
    for (let x = 14; x < 64; x += 12) rect(ctx, '#1a1a1a', x, 82, 4, 4);
    // Bollards
    rect(ctx, '#3b3b3b', 28, 104, 5, 8);
    rect(ctx, '#555', 27, 103, 7, 2);
  },

  drawForeground(ctx) {
    // Front edge of the dock
    rect(ctx, '#4a2f18', 0, 137, 320, 3);
  },

  hotspots: [
    {
      id: 'ship',
      name: 'the Second Wind',
      rect: { x: 0, y: 4, w: 80, h: 90 },
      walkTo: { x: 60, y: 104 },
      face: 'left',
      verbs: {
        look: (g) => g.say('My ship, the Second Wind. She survived the cannonball better than my mailbox did.'),
        open: (g) => g.say("Not now. I have an island to get back first. Mine, specifically."),
        use: (g) => g.say("I'm not leaving. They've only just declared me dead; I want to know why."),
      },
    },
    {
      id: 'sea',
      name: 'sea',
      rect: { x: 80, y: 58, w: 240, h: 36 },
      verbs: {
        look: (g) => g.say('The sea. Smarm hasn\'t sold it yet. Give him time.'),
        pickup: (g) => g.say('It keeps slipping through my fingers.'),
      },
    },
    {
      id: 'statue',
      name: 'memorial statue',
      rect: { x: 138, y: 38, w: 26, h: 62 },
      walkTo: { x: 151, y: 106 },
      face: 'right',
      draw: (ctx, g) => {
        rect(ctx, '#77777f', 138, 80, 26, 20);
        rect(ctx, '#8a8a92', 136, 78, 30, 3);
        rect(ctx, '#4a3a20', 144, 86, 14, 7);
        drawPerson(
          ctx,
          151,
          78,
          1.15,
          { skin: '#a0a0a8', coat: '#90909a', pants: '#80808a', beard: '#a8a8b0', hat: 'tricorn', hatColor: '#8a8a92' },
          { facing: 'right', walk: null, talking: false, time: g.time },
        );
        rect(ctx, '#b0b0b8', 151, 47, 9, 7); // the chin, much improved
      },
      verbs: {
        look: async (g) => {
          await g.say('A memorial statue of me. Great likeness. Except the chin. The chin is much improved.');
          await g.say("The plaque says: 'Captain Barnaby Shortrope. Tragically deceased. Certified by O. Smarm.'");
          await g.say('Deceased?! I was on my honeymoon!');
          g.flags.sawStatue = true;
        },
        talk: (g) => g.say('Hello, handsome.'),
        pickup: (g) => g.say("It's heavier than me. And better looking, apparently."),
      },
    },
    {
      id: 'mailbox',
      name: 'mailbox',
      rect: { x: 110, y: 96, w: 18, h: 9 },
      walkTo: { x: 119, y: 110 },
      draw: (ctx) => {
        rect(ctx, '#2c3e70', 110, 101, 18, 3);
        rect(ctx, '#1e2a50', 112, 99, 14, 2);
        rect(ctx, '#5e3d22', 117, 103, 3, 2);
        rect(ctx, '#c0392b', 125, 96, 1, 5);
      },
      verbs: {
        look: (g) => g.say('My mailbox. Well. My mail-pancake.'),
        open: async (g) => {
          await g.say("There's a letter inside, slightly flattened.");
          await g.say("'Dear Mr Shortrope (deceased), your house has been sold. Kind regards, O. Smarm.'");
          await g.say('Charming. Ysaline is going to love this.');
        },
        pickup: (g) => g.say("It's part of the dock now."),
      },
    },
    {
      id: 'parasol',
      name: 'advertising parasol',
      rect: { x: 188, y: 50, w: 36, h: 30 },
      walkTo: { x: 205, y: 108 },
      depth: 100,
      draw: (ctx) => {
        rect(ctx, '#ddd', 205, 56, 1, 44);
        for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? '#3a8fd0' : '#f4f0e0', 189 + i * 6, 58, 6, 5);
        ctx.fillStyle = '#3a8fd0';
        ctx.beginPath();
        ctx.moveTo(189, 58);
        ctx.lineTo(205, 50);
        ctx.lineTo(225, 58);
        ctx.fill();
        rect(ctx, '#2a6fa0', 214, 57, 4, 2); // the dent
      },
      verbs: {
        look: (g) =>
          g.say("'Ruckus Waves Residence. Live forever, pay forever.' There's a cannonball-shaped dent in it. My work."),
        pickup: (g) => g.say("It's bolted down. Smarm bolts everything down. Except the truth."),
        use: (g) => g.say("One cannonball per day is my limit."),
      },
    },
    {
      id: 'stand',
      name: 'brochure stand',
      rect: { x: 196, y: 82, w: 18, h: 18 },
      walkTo: { x: 205, y: 108 },
      draw: (ctx) => {
        rect(ctx, '#5e3d22', 197, 86, 16, 14);
        rect(ctx, '#f4f0e0', 199, 82, 5, 6);
        rect(ctx, '#3a8fd0', 199, 82, 5, 2);
        rect(ctx, '#f4f0e0', 206, 82, 5, 6);
        rect(ctx, '#3a8fd0', 206, 82, 5, 2);
      },
      verbs: {
        look: (g) => g.say('A stand full of timeshare brochures. Help yourself, says the sign. Help, says my wallet.'),
        pickup: async (g) => {
          if (g.has('brochure')) {
            await g.say("One is enough. One is already too many.");
            return;
          }
          g.addItem('brochure');
          await g.say('I take a brochure. Know your enemy.');
        },
      },
    },
    {
      id: 'goat',
      name: 'goat',
      rect: { x: 34, y: 98, w: 24, h: 16 },
      walkTo: { x: 66, y: 116 },
      face: 'left',
      visible: (g) => !g.has('goat') && !g.flags.goatParked,
      draw: (ctx, g) => {
        const chew = Math.floor(g.time * 3) % 2;
        rect(ctx, '#999', 33, 107, 6, 1); // rope to the bollard
        rect(ctx, '#e8e4dc', 40, 103, 14, 7);
        rect(ctx, '#e8e4dc', 36, 99 + chew, 6, 6);
        rect(ctx, '#777', 38, 97 + chew, 1, 3);
        rect(ctx, '#111', 37, 101 + chew, 1, 1);
        rect(ctx, '#555', 41, 110, 2, 4);
        rect(ctx, '#555', 50, 110, 2, 4);
        if (!g.flags.goatFed) rect(ctx, '#3a8fd0', 34, 104 + chew, 3, 2);
      },
      verbs: {
        look: (g) =>
          g.flags.goatFed
            ? g.say('The goat is gazing at me with total devotion. Or at my pockets.')
            : g.say('A goat, chewing a timeshare brochure with deep satisfaction.'),
        talk: async (g) => {
          await g.sayAs(GOAT, 'Meeeh.');
          await g.say('My thoughts exactly.');
        },
        pickup: async (g) => {
          if (!g.flags.goatFed) {
            await g.say("She won't budge. She's hungry, and she's eyeing my hat.");
            return;
          }
          g.addItem('goat');
          await g.say('I tuck the goat under my arm. Pirates have done stranger things. Probably.');
        },
      },
      giveWith: {
        brochure: async (g) => {
          g.removeItem('brochure');
          g.flags.goatFed = true;
          await g.say('She swallows the whole brochure, including the small print.');
          await g.sayAs(GOAT, 'Meeeeh!');
          await g.say("I think she'd follow me anywhere now.");
        },
      },
      useWith: {
        brochure: (g) => g.say('Maybe I should just give it to her.'),
      },
    },
    {
      id: 'sailor',
      name: 'old sailor',
      rect: { x: 236, y: 70, w: 26, h: 34 },
      walkTo: { x: 226, y: 114 },
      face: 'right',
      draw: (ctx, g) => {
        // Bollard he sits on
        rect(ctx, '#3b3b3b', 244, 94, 10, 10);
        rect(ctx, '#555', 243, 93, 12, 2);
        // Seated old Gaffer: torso and head from the generic person, legs drawn by hand
        ctx.save();
        ctx.beginPath();
        ctx.rect(230, 60, 40, 34);
        ctx.clip();
        drawNpc(ctx, g, GAFFER, GAFFER_LOOK, 249, 104, 'left');
        ctx.restore();
        rect(ctx, '#5a4a3a', 240, 90, 10, 4);
        rect(ctx, '#5a4a3a', 240, 94, 3, 8);
        rect(ctx, '#2a1a10', 239, 101, 5, 2);
        const leg = g.flags.sailorFixed ? '#8a5a2a' : '#a07850';
        rect(ctx, leg, 246, 94, 2, 9);
        if (!g.flags.sailorFixed) {
          rect(ctx, '#3a2a1e', 246, 96, 1, 1);
          rect(ctx, '#3a2a1e', 247, 99, 1, 1);
          rect(ctx, '#d4af37', 236, 80, 8, 2); // spyglass in his hand
        }
      },
      verbs: {
        look: (g) =>
          g.flags.sailorFixed
            ? g.say('Old Gaffer, proudly standing on an oak chair leg. Well, sitting. But he could stand.')
            : g.say("An old sailor with a wooden leg and a lovely brass spyglass. The leg looks... hungry? No. Eaten."),
        talk: (g) =>
          g.dialogue('gaffer', [
            {
              text: "Ahoy! It's me, Barnaby Shortrope!",
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, "Shortrope? Can't be. I went to your funeral. Lovely do. Free sandwiches.");
                await g.say("I'm not dead!");
                await g.sayAs(GAFFER, "That's what they all say. At first.");
              },
            },
            {
              text: 'What happened while I was away?',
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, "Fellow called Smarm. Teeth like a lighthouse. Bought the harbour, the houses, the gulls.");
                await g.sayAs(GAFFER, 'Then he waved your death certificate about. Stamped and everything.');
                await g.sayAs(GAFFER, "Governor Ysaline's been 'temporarily retired'. By him.");
              },
            },
            {
              text: 'Can I borrow your spyglass?',
              when: (g) => !g.flags.sailorFixed,
              run: async (g) => {
                await g.sayAs(GAFFER, "Can't hand it over without getting up. And I can't get up.");
                await g.sayAs(GAFFER, "Termites got into me leg. One step and I'm kindling.");
                g.flags.knowsLeg = true;
              },
            },
            {
              text: 'How do I prove I\'m alive?',
              when: (g) => !!g.flags.sawStatue,
              once: true,
              run: async (g) => {
                await g.sayAs(GAFFER, "Bureau of the Living and Similar, on the square. They know about these things.");
                await g.sayAs(GAFFER, "Bring a sandwich. The queue's been known to outlive people.");
              },
            },
            {
              text: 'Goodbye.',
              run: async (g) => {
                await g.sayAs(GAFFER, 'Mind the termites.');
                return 'exit';
              },
            },
          ]),
      },
      useWith: {
        chairleg: (g) => swapLeg(g),
      },
      giveWith: {
        chairleg: (g) => swapLeg(g),
      },
    },
    {
      id: 'ysaline',
      name: 'Ysaline',
      rect: { x: 120, y: 90, w: 16, h: 34 },
      visible: (g) => !g.flags.ysalineLeft,
      draw: (ctx, g) => drawNpc(ctx, g, YSALINE, YSALINE_LOOK, 128, 124, 'left'),
    },
    {
      id: 'toSquare',
      name: 'Town square',
      rect: { x: 300, y: 70, w: 20, h: 70 },
      walkTo: { x: 318, y: 120 },
      exitTo: { scene: 'square', at: { x: 14, y: 122 }, facing: 'right' },
    },
  ],

  onEnter: async (g) => {
    if (g.flags.introDone) return;
    await g.narrate('Escape from Ruckus Island\n\nPrologue: home from the honeymoon');
    await g.narrate("Three months after the wedding, the Shortropes' ship docks at Port Ruckus. A cannon fires at them.");
    await g.narrate("It's the new doorman of the 'Ruckus Waves Residence'. He doesn't like visitors.");
    await g.narrate('Barnaby flips an advertising parasol, bounces the cannonball back... and flattens his own mailbox.');
    await g.sayAs(YSALINE, 'Nice shot, darling. Your mailbox will never recover.');
    await g.say('It had a good life.');
    await g.sayAs(YSALINE, "Something's wrong. Nobody has saluted me since we docked. I'm going to the governor's office.");
    await g.sayAs(YSALINE, "Try not to get into trouble. Or killed.");
    g.flags.ysalineLeft = true;
    g.flags.introDone = true;
    await g.wait(0.4);
    await g.say("Killed? Me? I'm Barnaby Shortrope, terror of the seven seas!");
    await g.say('Hm. Was that statue there before?');
  },
};

async function swapLeg(g: Game) {
  g.removeItem('chairleg');
  g.flags.sailorFixed = true;
  await g.say('Here. Try this leg. Barely used.');
  await g.sayAs(GAFFER, 'A chair leg? Oak! Termite-proof!');
  await g.sayAs(GAFFER, "...It fits! I can stand! I haven't stood since the Battle of the Soggy Biscuit!");
  await g.sayAs(GAFFER, "Here, take the spyglass. Can't stand AND look at things, at my age.");
  g.addItem('spyglass');
}
