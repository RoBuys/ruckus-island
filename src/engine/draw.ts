import type { Facing } from './types';

export const FONT = "bold 7px 'Courier New', monospace";
export const SMALL_FONT = "bold 5px 'Courier New', monospace";

export function rect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function outlinedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'center',
) {
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#000';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export interface PersonLook {
  skin: string;
  coat: string;
  pants: string;
  boots?: string;
  hair?: string;
  beard?: string;
  hat?: 'tricorn' | 'kepi' | 'bun' | 'cap' | 'none';
  hatColor?: string;
  feather?: string;
  apron?: string;
  belt?: string;
}

export interface PersonPose {
  facing: Facing;
  /** Walk cycle phase in [0, 1), or null when standing. */
  walk: number | null;
  talking: boolean;
  time: number;
}

/** Draws a small pixel-art person with feet at (x, y). Height is about 36 units at scale 1. */
export function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  look: PersonLook,
  pose: PersonPose,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pose.facing === 'left' ? -scale : scale, scale);

  const swing = pose.walk === null ? 0 : Math.round(Math.sin(pose.walk * Math.PI * 2) * 2);
  const boots = look.boots ?? '#2a1a10';

  // Legs and boots
  rect(ctx, look.pants, -4 + swing, -12, 3, 11);
  rect(ctx, look.pants, 1 - swing, -12, 3, 11);
  rect(ctx, boots, -5 + swing, -2, 4, 2);
  rect(ctx, boots, 1 - swing, -2, 4, 2);

  // Torso
  rect(ctx, look.coat, -5, -24, 10, 13);
  if (look.apron) rect(ctx, look.apron, -4, -18, 8, 9);
  rect(ctx, look.belt ?? '#3b2412', -5, -14, 10, 2);

  // Back arm, front arm (swinging)
  rect(ctx, shade(look.coat), -6, -23 - swing / 2, 2, 9);
  rect(ctx, look.coat, 2, -23 + swing / 2, 3, 9);
  rect(ctx, look.skin, 2, -14 + swing / 2, 3, 2);

  // Head
  rect(ctx, look.skin, -3, -31, 7, 7);
  rect(ctx, look.skin, 4, -28, 1, 2); // nose
  if (look.hair) rect(ctx, look.hair, -4, -31, 3, 5);
  if (look.beard) {
    rect(ctx, look.beard, -3, -26, 7, 3);
    rect(ctx, look.beard, -1, -27, 1, 1);
  }
  rect(ctx, '#111', 1, -29, 1, 1); // eye
  if (pose.talking && Math.floor(pose.time * 8) % 2 === 0) rect(ctx, '#501010', 1, -25, 3, 1);

  // Headwear
  const hc = look.hatColor ?? '#1b1b22';
  switch (look.hat) {
    case 'tricorn':
      rect(ctx, hc, -6, -33, 12, 2);
      rect(ctx, hc, -4, -36, 8, 3);
      if (look.feather) rect(ctx, look.feather, -5, -39, 2, 4);
      break;
    case 'kepi':
      rect(ctx, hc, -4, -35, 8, 4);
      rect(ctx, '#111', 2, -32, 5, 1);
      rect(ctx, '#d4af37', -1, -34, 2, 1);
      break;
    case 'cap':
      rect(ctx, hc, -4, -33, 8, 3);
      break;
    case 'bun':
      rect(ctx, look.hair ?? '#333', -4, -33, 8, 3);
      rect(ctx, look.hair ?? '#333', -6, -35, 4, 4);
      break;
    default:
      if (look.hair) rect(ctx, look.hair, -3, -32, 7, 2);
  }
  ctx.restore();
}

/** A slightly darker shade of a #rrggbb colour. */
export function shade(hex: string, amount = 0.7): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * amount);
  const g = Math.round(((n >> 8) & 255) * amount);
  const b = Math.round((n & 255) * amount);
  return `rgb(${r},${g},${b})`;
}
