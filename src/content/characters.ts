import { drawPerson, type PersonLook } from '../engine/draw';
import type { Game } from '../engine/game';
import type { Facing, Speaker } from '../engine/types';

export const HERO_COLOR = '#ffffff';

/** Barnaby Shortrope: black tricorn, red coat, a beard he is proud of. */
export const BARNABY: PersonLook = {
  skin: '#f0c08a',
  coat: '#b3262d',
  pants: '#2c3e70',
  beard: '#6b3a1e',
  hair: '#6b3a1e',
  hat: 'tricorn',
  hatColor: '#1b1b22',
  feather: '#f2d04a',
  belt: '#d4af37',
};

export const YSALINE_LOOK: PersonLook = {
  skin: '#d9a273',
  coat: '#2f6b4f',
  pants: '#3a2a1e',
  hair: '#1e1010',
  hat: 'bun',
  belt: '#d4af37',
};

export const GAFFER_LOOK: PersonLook = {
  skin: '#e2b48c',
  coat: '#3c5a7a',
  pants: '#5a4a3a',
  beard: '#dddddd',
  hat: 'cap',
  hatColor: '#24344a',
};

export const CONSTABLE_LOOK: PersonLook = {
  skin: '#f2c9a0',
  coat: '#1f2f6b',
  pants: '#1a1a2a',
  hat: 'kepi',
  hatColor: '#1f2f6b',
  beard: '#8a5a2a',
  belt: '#111111',
};

export const MEG_LOOK: PersonLook = {
  skin: '#e8b090',
  coat: '#7a2f5a',
  pants: '#3a2030',
  hair: '#c2461f',
  hat: 'bun',
  apron: '#e8e0d0',
};

export const CLERK_LOOK: PersonLook = {
  skin: '#d8d0c0',
  coat: '#6a6a70',
  pants: '#4a4a50',
  hair: '#8a8a8a',
  hat: 'none',
  belt: '#4a4a50',
};

// Speakers: where each character's lines appear, and in which colour.
// They must stay the same objects, so the engine can tell who is talking.
export const YSALINE: Speaker = { x: 128, y: 82, color: '#ff9ecf' };
export const GAFFER: Speaker = { x: 248, y: 66, color: '#7fd4ff' };
export const GOAT: Speaker = { x: 45, y: 92, color: '#d8d8d8' };
export const CONSTABLE: Speaker = { x: 212, y: 72, color: '#ffd75e' };
export const MEG: Speaker = { x: 248, y: 40, color: '#9eff9e' };
export const CLERK: Speaker = { x: 160, y: 40, color: '#c8a8ff' };

export function drawNpc(
  ctx: CanvasRenderingContext2D,
  g: Game,
  speaker: Speaker,
  look: PersonLook,
  x: number,
  y: number,
  facing: Facing,
  scale = 1,
) {
  drawPerson(ctx, x, y, scale, look, { facing, walk: null, talking: g.isSpeaking(speaker), time: g.time });
}
