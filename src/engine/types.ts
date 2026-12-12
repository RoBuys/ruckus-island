import type { Game } from './game';

export type Verb = 'walk' | 'look' | 'pickup' | 'use' | 'talk' | 'give' | 'open';

export const VERBS: { id: Verb; label: string }[] = [
  { id: 'look', label: 'Look at' },
  { id: 'pickup', label: 'Pick up' },
  { id: 'use', label: 'Use' },
  { id: 'talk', label: 'Talk to' },
  { id: 'give', label: 'Give' },
  { id: 'open', label: 'Open' },
  { id: 'walk', label: 'Walk to' },
];

export type Action = (g: Game) => Promise<void> | void;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Facing = 'left' | 'right';

/** Someone who can speak: where the text appears and in which colour. */
export interface Speaker {
  x: number;
  y: number;
  color: string;
}

export interface Hotspot {
  id: string;
  name: string;
  /** Clickable area, in world coordinates (320x140 scene). */
  rect: Rect;
  /** Where the hero stands to interact. Defaults to the bottom centre of rect. */
  walkTo?: Point;
  face?: Facing;
  visible?: (g: Game) => boolean;
  /** Drawn sorted by depth (rect bottom), so the hero can pass in front or behind. */
  draw?: (ctx: CanvasRenderingContext2D, g: Game) => void;
  /** Depth used for sorting, if different from the rect bottom. */
  depth?: number;
  verbs?: Partial<Record<Verb, Action>>;
  /** "Use <item> with <this hotspot>" */
  useWith?: Record<string, Action>;
  /** "Give <item> to <this hotspot>" */
  giveWith?: Record<string, Action>;
  /** Walking to (or opening) this hotspot leads to another scene. */
  exitTo?: { scene: string; at: Point; facing?: Facing };
}

export interface Scene {
  id: string;
  /** Convex polygon the hero can walk in. */
  walkArea: Point[];
  /** Hero scale at the top and bottom of the walk area. */
  depthScale?: [number, number];
  drawBackground: (ctx: CanvasRenderingContext2D, g: Game) => void;
  drawForeground?: (ctx: CanvasRenderingContext2D, g: Game) => void;
  hotspots: Hotspot[];
  onEnter?: Action;
}

export interface Item {
  id: string;
  name: string;
  look: string | ((g: Game) => string);
  icon: (ctx: CanvasRenderingContext2D, cx: number, cy: number) => void;
  /** "Use <this item> with <other item>" */
  combine?: Record<string, Action>;
}

export interface DialogueOption {
  text: string;
  when?: (g: Game) => boolean;
  /** Disappears after being picked once. */
  once?: boolean;
  /** Return 'exit' to leave the conversation. */
  run: (g: Game) => Promise<void | 'exit'>;
}
