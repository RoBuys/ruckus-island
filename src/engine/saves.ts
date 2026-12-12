import type { Point } from './types';

/** Everything needed to restore a game. */
export interface SaveData {
  scene: string;
  x: number;
  z: number;
  heading: number;
  inventory: string[];
  flags: Record<string, boolean>;
  /** Which character the player controls (default Barnaby). */
  hero?: string;
  /** Where each playable character was left. */
  party?: Record<string, { scene: string; x: number; z: number; heading: number }>;
}

/** A saved game in one of the slots. */
export interface SaveSlot {
  savedAt: number;
  /** Where the player was, for display. */
  place: string;
  /** Small JPEG of the view, as a data URL. */
  thumb: string;
  state: SaveData;
}

export const SLOT_COUNT = 6;
const AUTOSAVE_KEY = 'ruckus-island-save-v2';
const SLOTS_KEY = 'ruckus-island-slots-v1';
const FILE_FORMAT = 'ruckus-island-saves';

function isSaveData(d: unknown): d is SaveData {
  if (!d || typeof d !== 'object') return false;
  const s = d as Record<string, unknown>;
  return (
    typeof s.scene === 'string' &&
    typeof s.x === 'number' &&
    typeof s.z === 'number' &&
    typeof s.heading === 'number' &&
    Array.isArray(s.inventory) &&
    s.inventory.every((i) => typeof i === 'string') &&
    !!s.flags &&
    typeof s.flags === 'object' &&
    Object.values(s.flags as object).every((v) => typeof v === 'boolean')
  );
}

function isSlot(d: unknown): d is SaveSlot {
  if (!d || typeof d !== 'object') return false;
  const s = d as Record<string, unknown>;
  return (
    typeof s.savedAt === 'number' &&
    typeof s.place === 'string' &&
    typeof s.thumb === 'string' &&
    (s.thumb === '' || s.thumb.startsWith('data:image/')) &&
    isSaveData(s.state)
  );
}

/** Reads and writes the autosave and the save slots in the browser's localStorage. */
export class SaveStore {
  constructor(private knownScene: (id: string) => boolean) {}

  readAutosave(): SaveData | null {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) ?? 'null');
      return isSaveData(data) && this.knownScene(data.scene) ? data : null;
    } catch {
      return null;
    }
  }

  writeAutosave(state: SaveData) {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  }

  clearAutosave() {
    localStorage.removeItem(AUTOSAVE_KEY);
  }

  slots(): (SaveSlot | null)[] {
    let raw: unknown = null;
    try {
      raw = JSON.parse(localStorage.getItem(SLOTS_KEY) ?? 'null');
    } catch {
      raw = null;
    }
    const list = Array.isArray(raw) ? raw : [];
    return Array.from({ length: SLOT_COUNT }, (_, i) => {
      const s: unknown = list[i];
      return isSlot(s) && this.knownScene(s.state.scene) ? s : null;
    });
  }

  private writeSlots(slots: (SaveSlot | null)[]) {
    try {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Storage full: retry without thumbnails rather than losing the save.
      localStorage.setItem(SLOTS_KEY, JSON.stringify(slots.map((s) => (s ? { ...s, thumb: '' } : s))));
    }
  }

  saveSlot(index: number, slot: SaveSlot) {
    const slots = this.slots();
    slots[index] = slot;
    this.writeSlots(slots);
  }

  deleteSlot(index: number) {
    const slots = this.slots();
    slots[index] = null;
    this.writeSlots(slots);
  }

  /** The slots as a JSON file's text. */
  exportText(): string {
    return JSON.stringify({ format: FILE_FORMAT, version: 1, exportedAt: Date.now(), slots: this.slots() }, null, 1);
  }

  /** Replaces the slots with those of an exported file. Returns how many saves it held. */
  importText(text: string): number {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('This is not a Ruckus Island save file.');
    }
    const file = data as { format?: unknown; slots?: unknown };
    if (!data || file.format !== FILE_FORMAT || !Array.isArray(file.slots)) {
      throw new Error('This is not a Ruckus Island save file.');
    }
    const slots = Array.from({ length: SLOT_COUNT }, (_, i) => {
      const s: unknown = file.slots instanceof Array ? file.slots[i] : null;
      return isSlot(s) && this.knownScene(s.state.scene) ? s : null;
    });
    const count = slots.filter(Boolean).length;
    if (!count) throw new Error('This file holds no saved games.');
    this.writeSlots(slots);
    return count;
  }
}

/** Position helper for restoring a save. */
export function savedPoint(s: SaveData): Point {
  return { x: s.x, z: s.z };
}
