import type { Action, Item } from '../engine/types';
import { readRules } from './scenes/club';
import { stampTheCertificate } from './scenes/ceremony';

type Ctx = CanvasRenderingContext2D;

function shape(ctx: Ctx, fill: string | CanvasGradient, path: (ctx: Ctx) => void, stroke = '#1a0f08') {
  ctx.beginPath();
  path(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function vgrad(ctx: Ctx, y0: number, y1: number, a: string, b: string) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}

/** A simple icon: an emoji on a soft parchment disc. */
function emoji(symbol: string, tint = '#e8d8b0') {
  return (ctx: Ctx) => {
    const g = ctx.createRadialGradient(60, 40, 4, 60, 40, 40);
    g.addColorStop(0, tint);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 120, 80);
    ctx.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 60, 44);
  };
}

const simple = (id: string, name: string, symbol: string, look: Item['look'], tint?: string): Item => ({ id, name, look, icon: emoji(symbol, tint) });

export const ITEMS: Item[] = [
  {
    id: 'brochure',
    name: 'timeshare brochure',
    look: "'Ruckus Waves Residence. Live forever, pay forever.' It smells faintly of goat food.",
    icon: (ctx) => {
      ctx.save();
      ctx.translate(60, 40);
      ctx.rotate(-0.12);
      shape(ctx, '#f6f0dc', (c) => c.rect(-26, -30, 52, 60));
      shape(ctx, vgrad(ctx, -28, 0, '#5bb6f0', '#2a76b8'), (c) => c.rect(-22, -26, 44, 26), '#1a3a5a');
      shape(ctx, '#ffd65a', (c) => c.arc(10, -18, 6, 0, Math.PI * 2), '#a07820');
      shape(ctx, '#2f8a4a', (c) => {
        c.moveTo(-22, 0);
        c.lineTo(-8, -10);
        c.lineTo(4, 0);
      }, '#1a4a2a');
      ctx.fillStyle = '#8a8070';
      for (let i = 0; i < 4; i++) ctx.fillRect(-20, 6 + i * 6, 40 - (i % 2) * 12, 2.5);
      ctx.restore();
    },
  },
  {
    id: 'chairleg',
    name: 'chair leg',
    look: "A sturdy oak chair leg. 'Termite-proof', says the label. Who labels chair legs?",
    icon: (ctx) => {
      ctx.save();
      ctx.translate(60, 40);
      ctx.rotate(-0.7);
      const g = ctx.createLinearGradient(0, -6, 0, 6);
      g.addColorStop(0, '#c08a50');
      g.addColorStop(1, '#6e4220');
      shape(ctx, g, (c) => c.roundRect(-38, -6, 76, 12, 4));
      shape(ctx, '#7a4a24', (c) => c.roundRect(-20, -8, 8, 16, 2));
      shape(ctx, '#7a4a24', (c) => c.roundRect(10, -8, 8, 16, 2));
      ctx.restore();
    },
  },
  {
    id: 'spyglass',
    name: 'spyglass',
    look: 'A brass spyglass. It makes far things near and near things awkward.',
    icon: (ctx) => {
      ctx.save();
      ctx.translate(60, 40);
      ctx.rotate(-0.3);
      const brass = (y0: number, y1: number) => vgrad(ctx, y0, y1, '#ffe28a', '#9a6a18');
      shape(ctx, brass(-6, 6), (c) => c.roundRect(-44, -6, 30, 12, 3));
      shape(ctx, vgrad(ctx, -8, 8, '#6a3a1a', '#3a1e0c'), (c) => c.roundRect(-16, -8, 26, 16, 3));
      shape(ctx, brass(-11, 11), (c) => c.roundRect(8, -11, 34, 22, 4));
      shape(ctx, '#9fdcff', (c) => c.ellipse(42, 0, 3, 9, 0, 0, Math.PI * 2), '#3a5a6a');
      ctx.restore();
    },
  },
  {
    id: 'soup',
    name: 'chili soup',
    look: "A bowl of the Touchy Herring's chili soup. I think it's glaring at me.",
    icon: (ctx) => {
      shape(ctx, vgrad(ctx, 36, 70, '#f4efe4', '#b8ad98'), (c) => {
        c.moveTo(22, 38);
        c.quadraticCurveTo(60, 88, 98, 38);
        c.closePath();
      });
      shape(ctx, vgrad(ctx, 32, 44, '#e8562a', '#a02810'), (c) => c.ellipse(60, 38, 38, 8, 0, 0, Math.PI * 2), '#5a1a08');
      ctx.fillStyle = '#ffb04a';
      for (const [x, y] of [[48, 37], [64, 35], [74, 39], [56, 40]]) ctx.fillRect(x, y, 4, 3);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2.5;
      for (const x of [46, 60, 74]) {
        ctx.beginPath();
        ctx.moveTo(x, 28);
        ctx.bezierCurveTo(x - 6, 22, x + 6, 16, x, 8);
        ctx.stroke();
      }
    },
  },
  {
    id: 'goat',
    name: 'goat',
    look: "A goat. Under my arm. She seems fine with it. She's eating my sleeve.",
    icon: (ctx) => {
      const fur = vgrad(ctx, 20, 60, '#ffffff', '#cfc8bc');
      for (const x of [36, 46, 72, 82]) shape(ctx, '#6a5a4a', (c) => c.roundRect(x, 50, 6, 22, 2));
      shape(ctx, fur, (c) => c.ellipse(58, 44, 30, 16, 0, 0, Math.PI * 2));
      shape(ctx, fur, (c) => c.ellipse(90, 28, 11, 13, 0.3, 0, Math.PI * 2));
      shape(ctx, '#8a7a6a', (c) => {
        c.moveTo(86, 16);
        c.quadraticCurveTo(80, 2, 72, 6);
        c.quadraticCurveTo(78, 8, 82, 18);
      });
      shape(ctx, '#e8e2d6', (c) => c.ellipse(97, 44, 3, 7, 0, 0, Math.PI * 2));
      ctx.fillStyle = '#1a0f08';
      ctx.fillRect(93, 25, 3, 3);
    },
  },
  {
    id: 'fine',
    name: 'parking fine',
    look: "A parking fine in the name of Barnaby Shortrope. It's the most beautiful document I've ever held.",
    icon: (ctx) => {
      ctx.save();
      ctx.translate(60, 40);
      ctx.rotate(0.08);
      shape(ctx, '#fff7d0', (c) => c.rect(-24, -34, 48, 68));
      shape(ctx, '#c0392b', (c) => c.rect(-20, -30, 40, 12), '#6a1a10');
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText('FINE', 0, -21);
      ctx.fillStyle = '#7a7060';
      for (let i = 0; i < 4; i++) ctx.fillRect(-18, -10 + i * 7, 36 - (i % 2) * 10, 2.5);
      ctx.strokeStyle = '#2c3e70';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 24);
      ctx.bezierCurveTo(-8, 16, 0, 30, 14, 20);
      ctx.stroke();
      ctx.restore();
    },
  },
  // ───────── Acts I–VI ─────────
  simple('certificate', 'death certificate', '📜', "My death certificate. Stamped with the Great Stamp. It's the most valid thing about me."),
  simple('keyring', "Smarm's keyring", '🔑', "A keyring from Smarm: 'One week a year in YOUR timeshare!' The key doesn't fit anything. That's the point."),
  simple('crumbs', 'bag of rare crumbs', '🥖', (g) => `Rare crumbs for Gustave: ${g.count('crumb:')} of 30.`),
  simple('bucketFish', 'bucket of fish', '🐟', 'A bucket of herrings. They look at me as if this were my fault.'),
  simple('bucket', 'empty bucket', '🪣', 'An empty bucket. Full of potential.'),
  simple('sandBucket', 'bucket of sand', '🏖️', 'A bucket of beach. A portable holiday.'),
  simple('palm', 'potted palm', '🪴', "A potted palm, filed under 'Plants, cheerful'."),
  simple('brick', 'brick', '🧱', 'A brick from the town hall wall. A wall sample, medically speaking.'),
  simple('wallNote', "doctor's note", '📝', "'I certify that this wall has no feelings. Signed: Doc Wobble, ship's surgeon (retired, mostly).'"),
  simple('aldo', 'Big Aldo (on call)', '💪', 'Big Aldo, gunner. He will fire at anything certified unfeeling. He gets a bit teary about it.', '#ffc0b0'),
  simple('quill', 'Quill (on call)', '🤐', 'Quill, the mime. Ready to say nothing, eloquently.', '#e0e0e0'),
  simple('herring', 'pickled herring', '🐠', 'A pickled herring from Meg. A local delicacy, in the sense that it is local.'),
  simple('scissors', 'kitchen scissors', '✂️', "Meg's kitchen scissors. 'For herbs and arguments', says the label."),
  simple('poster', 'advertising poster', '🪧', "'SMARM: you deserve better. So do we. Sign here.'"),
  simple('cutWords', 'cut-out words', '🔤', 'Words cut out of a timeshare brochure: DISAPPOINTING, OVERPRICED, TEDIOUS, AVOID...'),
  simple('review', 'savage review', '📰', "A review of Basil's poems, made entirely of Smarm's own adverts. It's devastating. It has coupons."),
  simple('ink', 'hatful of ink', '🎩', "Octopus ink, in my hat. Piece one of the Great Stamp. My hat will never be the same.", '#b0a0ff'),
  simple('gong', 'brass gong', '🔔', "The gong from Noonday's clock. Flat, heavy, heat-proof. A griddle's dream."),
  simple('die', 'engraved die', '🔩', 'The die of the Great Stamp. Slightly crêpe-scented.', '#ffe0a0'),
  simple('crepe', 'crêpe', '🥞', 'A warm crêpe from Noonday Isle. It was cooked on a priceless legal artefact.'),
  simple('moustache', 'fake moustache', '🥸', "A fake moustache, lost in 1887. It's in better condition than I am."),
  simple('instructions', "Morvan's instructions", '📘', "The instructions for the Great Stamp. Step one: read everything. There is no step two."),
  simple('jars', 'three empty jars', '🫙', 'Three empty jars from the temple. Excellent acoustics.'),
  simple('jarOpen', "jar of 'OPEN'", '🫙', "A jar with an echo inside: 'OPEN! open! open...'", '#ffe080'),
  simple('jarDoor', "jar of 'DOOR'", '🫙', "A jar with an echo inside: 'DOOR! door! door...'", '#80e0ff'),
  simple('jarNow', "jar of 'NOW'", '🫙', "A jar with an echo inside: 'NOW! now! now...'", '#ff9a80'),
  simple('inkpad', 'sacred ink pad', '🟦', 'The ink pad of the Great Stamp. The monks used it as a meditation cushion. It is very relaxed.', '#a0c0ff'),
  simple('sock', 'odd sock', '🧦', "My left sock. It has writing on it. I've been walking on a legal document since the prologue."),
  simple('oath', 'oath sock', '🧦', 'The pair, reunited: on the back, the oath of the Great Stamp. It smells of commitment.', '#ffd0a0'),
  simple('lunchbox', 'lost lunchbox', '🍱', "A lunchbox, lost in 1962. It's matured."),
  simple('feather', 'parrot feather', '🪶', 'A parrot feather. Holding it makes my nose itch. Therapeutic, apparently.'),
  simple('ricecake', 'rice cake', '🍘', 'A rice cake from the temple offerings. It tastes of silence.'),
  simple('spade', 'beach spade', '⛏️', 'A plastic spade. For escape tunnels and sandcastles. Mostly sandcastles.'),
  simple('costume', 'entertainer costume', '🎭', "A sequinned 'Fun Squad' costume. It's cursed with enthusiasm."),
  simple('canape', 'canapé', '🍢', 'A canapé from the club buffet. All-inclusive, including the regret.'),
  simple('clay', 'lump of clay', '🟫', 'Clay from the pottery class. Ideal for chins.'),
  simple('rules', 'club rules', '📕', (g) => (g.flags.readRules ? "The club rules. 47 pages. I've read them all. Every word." : 'The Eternal Palms Club rules. 47 pages. Open them to read.')),
  simple('sardines', 'tin of sardines', '🥫', 'Sardines from the hold. Seagulls would sell their mothers for these.'),
  simple('petitfour', 'petit four', '🧁', 'A petit four from the investors\' buffet. It costs more than a house. Not my house. A small house.'),
  simple('familyTree', 'family tree', '🌳', "Smarm's family tree, from his safe: great-grandson of Morvan the Pettifogger. Disinherited for not filling in a form."),
  simple('decaf', 'decaf coffee', '☕', "Quibble's decaf. 'Makes you feel small', says the cup."),
  simple('greatStamp', 'Great Stamp', '🔏', 'The Great Stamp, whole again. It hums. It wants to be used. It wants to be read to.', '#ffe9a8'),
  simple('clause', 'maintenance clause', '📄', "One page, drafted by Aunt Ursula: 'The signatory shall pay the maintenance of the whole archipelago, roofs included, for life.'"),
  simple('fileGrumpy', 'grumpy file', '🗂️', "A file labelled 'Complaints about complaints'. Definitely grumpy.", '#ffb0a0'),
  simple('fileWistful', 'wistful file', '🗂️', "A file labelled 'Things that were nicer before'. Wistful.", '#b0c8ff'),
  simple('fileGiddy', 'giddy file', '🗂️', "A file labelled 'Parties, birthdays, sudden naps'. Giddy.", '#fff0a0'),
];

// ───────── Using one item with another ─────────

function combo(a: string, b: string, action: Action) {
  const item = ITEMS.find((i) => i.id === a)!;
  item.combine = { ...item.combine, [b]: action };
}

combo('scissors', 'poster', async (g) => {
  g.removeItem('poster');
  g.addItem('cutWords');
  await g.say('Snip, snip. I cut out the nastiest words: DISAPPOINTING, OVERPRICED, TEDIOUS, AVOID, and "terms and conditions apply".');
  await g.say('Now I need something to stick them on.');
});
combo('cutWords', 'brochure', async (g) => {
  g.removeItem('cutWords');
  g.removeItem('brochure');
  g.addItem('review');
  await g.say("I glue the words onto the back of Smarm's brochure. A review, made entirely of his own adverts. It's savage. It has coupons.");
});
combo('cutWords', 'certificate', (g) => g.say('Not on my death certificate. It has suffered enough.'));
combo('greatStamp', 'certificate', (g) => stampTheCertificate(g));
combo('jars', 'quill', (g) => g.say('Quill can mime a jar beautifully. But I need something to fill these with.'));

function opens(id: string, action: Action) {
  ITEMS.find((i) => i.id === id)!.open = action;
}

opens('rules', (g) => readRules(g));
opens('certificate', (g) =>
  g.readDocument('Certificate of Death', [
    'CERTIFICATE OF DEATH\n\nThis is to certify that Captain Barnaby SHORTROPE is deceased.\n\nCause of death: Paperwork.\n\nCertified by: O. Smarm, Notary (acting).\n\n[THE GREAT STAMP]',
  ]).then(() => undefined),
);
opens('instructions', (g) =>
  g.readDocument('Instructions for the Great Stamp', [
    'INSTRUCTIONS FOR THE GREAT STAMP\n\nStep 1. Read the whole document before stamping.\n\nThere is no step 2.',
    'NOTE\n\nThe Stamp only obeys someone who has read the whole document.\n\nThe Stamp can cancel what it has stamped. Nothing else can.\n\n— M. the P.',
  ]).then(() => undefined),
);
opens('clause', (g) =>
  g.readDocument('One extra page', [
    'ANNEX 601\n\nThe signatory of this contract shall pay the maintenance of the whole archipelago, roofs, jetties and statues included, for life.\n\nDrafted by U., Archivist (mood: delighted).',
  ]).then(() => undefined),
);
opens('familyTree', (g) => g.say('Smarm, son of Smarm, grandson of Smarm, great-grandson of... MORVAN THE PETTIFOGGER. Disinherited. "Never filled in a form."'));
