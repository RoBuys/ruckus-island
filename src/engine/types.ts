import type { Game } from './game';
import type { SceneRuntime } from './runtime';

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

/** A point on the ground (metres). */
export interface Point {
  x: number;
  z: number;
}

export type Vec3 = [number, number, number];

/** Someone who can speak. The id names an actor or a tagged object in the current scene. */
export interface Speaker {
  id: string;
  color: string;
}

/** A 3D character: which model, how tall, and an optional colour tint. */
export interface CharacterSpec {
  model: string;
  height: number;
  tint?: number;
  speaker: Speaker;
  /** Wider (above 1) or slimmer (below 1) than the model. */
  girth?: number;
  /** Parts of the model to keep: weapons and the parrot are hidden unless listed here. */
  keep?: string[];
  /**
   * Something to wear on the head, built in metres around the top of the head:
   * origin at the top centre of the skull, y up, z towards the face.
   */
  wear?: () => import('three').Object3D;
}

export interface CameraSpec {
  position: Vec3;
  target: Vec3;
  fov?: number;
  /** How much the camera pans to follow the hero sideways (0 = fixed). */
  follow?: number;
}

export interface Hotspot {
  id: string;
  name: string;
  /**
   * Invisible clickable box. Without it, the object tagged with this hotspot's id
   * in the scene's build() is clickable (and highlighted on hover).
   */
  box?: { center: Vec3; size: Vec3 };
  /** Where the hero stands to interact. */
  walkTo?: Point;
  /** What the hero looks at. Defaults to the hotspot's centre. */
  faceTo?: Point;
  visible?: (g: Game) => boolean;
  verbs?: Partial<Record<Verb, Action>>;
  /** "Use <item> with <this hotspot>" */
  useWith?: Record<string, Action>;
  /** "Give <item> to <this hotspot>" */
  giveWith?: Record<string, Action>;
  /** Walking to (or opening) this hotspot leads to another scene. */
  exitTo?: { scene: string; at: Point; faceTo?: Point };
}

export interface Scene {
  id: string;
  /** Place name shown in the save menu. */
  title: string;
  camera: CameraSpec;
  /** Convex polygon the hero can walk in, on the ground plane. */
  walkArea: Point[];
  /** Builds the 3D set: models, lights, sky, actors, tagged objects. */
  build: (s: SceneRuntime) => void;
  /** Called every frame, e.g. to reflect flags in the set. */
  update?: (g: Game, s: SceneRuntime, dt: number) => void;
  hotspots: Hotspot[];
  onEnter?: Action;
  /** A cut-scene place: the hero isn't shown, and the game is never saved here. */
  transient?: boolean;
}

export interface Item {
  id: string;
  name: string;
  look: string | ((g: Game) => string);
  /** Draws the inventory icon in a 120x80 canvas. */
  icon: (ctx: CanvasRenderingContext2D) => void;
  /** "Use <this item> with <other item>" */
  combine?: Record<string, Action>;
  /** "Open" this item (read a document, look inside...). */
  open?: Action;
}

export interface DialogueOption {
  text: string;
  when?: (g: Game) => boolean;
  /** Disappears after being picked once. */
  once?: boolean;
  /** Return 'exit' to leave the conversation. */
  run: (g: Game) => Promise<void | 'exit'>;
}
