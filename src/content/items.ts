import type { Item } from '../engine/types';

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
];
