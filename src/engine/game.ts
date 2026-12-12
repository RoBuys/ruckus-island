import { FONT, drawPerson, outlinedText, rect, wrapText, type PersonLook } from './draw';
import { clampToPolygon, inRect } from './geometry';
import {
  VERBS,
  type Action,
  type DialogueOption,
  type Facing,
  type Hotspot,
  type Item,
  type Point,
  type Rect,
  type Scene,
  type Speaker,
  type Verb,
} from './types';

/** World size: a 320x200 low-res screen, drawn 3x bigger on the canvas. */
export const W = 320;
export const H = 200;
export const SCENE_H = 140;
const SCALE = 3;
const UI_TOP = 150;
const SAVE_KEY = 'ruckus-island-save-v1';

const DEFAULT_LINES: Record<Verb, string[]> = {
  walk: [''],
  look: ["Nothing special.", "It's exactly what it looks like."],
  pickup: ["I can't pick that up.", "That's not coming with me."],
  use: ["I can't use that.", "I don't see how."],
  talk: ["It's not very talkative.", "No answer. Rude."],
  give: ["I'd rather keep it."],
  open: ["It doesn't open.", "There's nothing to open."],
};

interface SaveData {
  scene: string;
  x: number;
  y: number;
  facing: Facing;
  inventory: string[];
  flags: Record<string, boolean>;
}

export interface GameConfig {
  scenes: Scene[];
  items: Item[];
  start: { scene: string; at: Point; facing: Facing };
  hero: { look: PersonLook; color: string };
}

interface Bubble {
  text: string;
  speaker: Speaker | 'hero';
  until: number;
  resolve: () => void;
}

interface DialogueState {
  options: { option: DialogueOption; index: number }[];
  resolve: (choice: { option: DialogueOption; index: number }) => void;
}

const verbRect = (i: number): Rect => ({ x: 4 + (i % 3) * 51, y: UI_TOP + 3 + Math.floor(i / 3) * 15, w: 49, h: 13 });
const itemRect = (i: number): Rect => ({ x: 161 + (i % 4) * 39, y: UI_TOP + 3 + Math.floor(i / 4) * 23, w: 37, h: 21 });
const MAX_OPTIONS = 5;
const optionRect = (i: number): Rect => ({ x: 2, y: UI_TOP + 1 + i * 9.6, w: W - 4, h: 9.6 });

export class Game {
  private ctx: CanvasRenderingContext2D;
  private scenes = new Map<string, Scene>();
  private items = new Map<string, Item>();
  private state: SaveData;

  private hero: {
    x: number;
    y: number;
    facing: Facing;
    target: Point | null;
    onArrive: (() => void) | null;
    phase: number;
  };

  private busy = 0;
  private verb: Verb = 'walk';
  private pendingItem: string | null = null;
  private mouse: Point = { x: -1, y: -1 };
  private bubble: Bubble | null = null;
  private narration: { text: string; resolve: () => void } | null = null;
  private dialogueState: DialogueState | null = null;
  private fade = 1;
  private lastFrame = 0;
  /** Seconds since start; useful for animations in scene drawing code. */
  time = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private config: GameConfig,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D not supported');
    this.ctx = ctx;
    for (const s of config.scenes) this.scenes.set(s.id, s);
    for (const i of config.items) this.items.set(i.id, i);

    this.state = this.load() ?? {
      scene: config.start.scene,
      x: config.start.at.x,
      y: config.start.at.y,
      facing: config.start.facing,
      inventory: [],
      flags: {},
    };
    this.hero = { x: this.state.x, y: this.state.y, facing: this.state.facing, target: null, onArrive: null, phase: 0 };

    canvas.addEventListener('pointermove', (e) => (this.mouse = this.toWorld(e)));
    canvas.addEventListener('pointerleave', () => (this.mouse = { x: -1, y: -1 }));
    canvas.addEventListener('pointerdown', (e) => {
      this.mouse = this.toWorld(e);
      this.onClick(this.mouse, e.button === 2);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
    const scene = this.scene;
    if (scene.onEnter) void this.run(scene.onEnter);
  }

  newGame() {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }

  // ───────────────────────── Scripting API (used by content) ─────────────────────────

  get flags(): Record<string, boolean> {
    return this.state.flags;
  }

  get scene(): Scene {
    const s = this.scenes.get(this.state.scene);
    if (!s) throw new Error(`Unknown scene ${this.state.scene}`);
    return s;
  }

  has(item: string): boolean {
    return this.state.inventory.includes(item);
  }

  addItem(item: string) {
    if (!this.items.has(item)) throw new Error(`Unknown item ${item}`);
    if (!this.has(item)) this.state.inventory.push(item);
    this.save();
  }

  removeItem(item: string) {
    this.state.inventory = this.state.inventory.filter((i) => i !== item);
    this.save();
  }

  /** The hero says something. */
  say(text: string): Promise<void> {
    return this.speak('hero', text);
  }

  /** Someone else says something. */
  sayAs(speaker: Speaker, text: string): Promise<void> {
    return this.speak(speaker, text);
  }

  isSpeaking(speaker: Speaker): boolean {
    return this.bubble?.speaker === speaker;
  }

  /** A caption box that waits for a click. */
  narrate(text: string): Promise<void> {
    return new Promise((resolve) => (this.narration = { text, resolve }));
  }

  wait(seconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }

  walk(to: Point): Promise<void> {
    const target = clampToPolygon(to, this.scene.walkArea);
    return new Promise((resolve) => {
      this.hero.onArrive?.();
      this.hero.target = target;
      this.hero.onArrive = resolve;
    });
  }

  face(facing: Facing) {
    this.hero.facing = facing;
  }

  async goto(sceneId: string, at: Point, facing?: Facing) {
    if (!this.scenes.has(sceneId)) throw new Error(`Unknown scene ${sceneId}`);
    this.state.scene = sceneId;
    this.hero.x = at.x;
    this.hero.y = at.y;
    this.hero.target = null;
    if (facing) this.hero.facing = facing;
    this.fade = 1;
    this.save();
    const onEnter = this.scene.onEnter;
    if (onEnter) await onEnter(this);
  }

  async dialogue(id: string, options: DialogueOption[]) {
    for (;;) {
      const available = options
        .map((option, index) => ({ option, index }))
        .filter(({ option, index }) => (!option.once || !this.flags[`dlg:${id}:${index}`]) && (!option.when || option.when(this)));
      // Only MAX_OPTIONS lines fit: keep the first ones and always the last (usually "Goodbye").
      if (available.length > MAX_OPTIONS) available.splice(MAX_OPTIONS - 1, available.length - MAX_OPTIONS);
      if (available.length === 0) return;
      const choice = await new Promise<{ option: DialogueOption; index: number }>((resolve) => {
        this.dialogueState = { options: available, resolve };
      });
      this.dialogueState = null;
      if (choice.option.once) this.flags[`dlg:${id}:${choice.index}`] = true;
      await this.say(choice.option.text);
      const result = await choice.option.run(this);
      this.save();
      if (result === 'exit') return;
    }
  }

  // ───────────────────────── Internals ─────────────────────────

  private speak(speaker: Speaker | 'hero', text: string): Promise<void> {
    return new Promise((resolve) => {
      this.bubble?.resolve();
      this.bubble = { text, speaker, until: this.time + Math.max(1.6, text.length * 0.065), resolve };
    });
  }

  private async run(fn: Action) {
    this.busy++;
    try {
      await fn(this);
    } catch (err) {
      console.error(err);
    } finally {
      this.busy--;
      this.save();
    }
  }

  private save() {
    this.state.x = this.hero.target?.x ?? this.hero.x;
    this.state.y = this.hero.target?.y ?? this.hero.y;
    this.state.facing = this.hero.facing;
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
  }

  private load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      return this.scenes.has(data.scene) ? data : null;
    } catch {
      return null;
    }
  }

  private toWorld(e: PointerEvent): Point {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }

  private depthScale(y: number): number {
    const ys = this.scene.walkArea.map((p) => p.y);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const [top, bottom] = this.scene.depthScale ?? [0.85, 1];
    const t = maxY === minY ? 1 : Math.max(0, Math.min(1, (y - minY) / (maxY - minY)));
    return top + (bottom - top) * t;
  }

  private heroSpeaker(): Speaker {
    return { x: this.hero.x, y: this.hero.y - 40 * this.depthScale(this.hero.y), color: this.config.hero.color };
  }

  private visibleHotspots(): Hotspot[] {
    return this.scene.hotspots.filter((h) => !h.visible || h.visible(this));
  }

  private hotspotAt(p: Point): Hotspot | null {
    if (p.y >= SCENE_H) return null;
    const hs = this.visibleHotspots();
    for (let i = hs.length - 1; i >= 0; i--) if (inRect(p, hs[i].rect)) return hs[i];
    return null;
  }

  private itemAt(p: Point): string | null {
    const inv = this.state.inventory;
    for (let i = 0; i < inv.length && i < 8; i++) if (inRect(p, itemRect(i))) return inv[i];
    return null;
  }

  private itemName(id: string): string {
    return this.items.get(id)?.name ?? id;
  }

  private onClick(p: Point, right: boolean) {
    if (this.narration) {
      const n = this.narration;
      this.narration = null;
      n.resolve();
      return;
    }
    if (this.bubble) {
      const b = this.bubble;
      this.bubble = null;
      b.resolve();
      return;
    }
    if (this.dialogueState) {
      const ds = this.dialogueState;
      ds.options.forEach((o, i) => {
        if (inRect(p, optionRect(i))) ds.resolve(o);
      });
      return;
    }
    if (this.busy) return;

    if (p.y >= UI_TOP) {
      VERBS.forEach((v, i) => {
        if (inRect(p, verbRect(i))) {
          this.verb = v.id;
          this.pendingItem = null;
        }
      });
      const item = this.itemAt(p);
      if (item) this.clickItem(item, right);
      return;
    }

    if (p.y >= SCENE_H) return;
    const h = this.hotspotAt(p);
    if (h) {
      if (right) {
        this.verb = 'look';
        this.pendingItem = null;
      }
      void this.run(() => this.perform(h));
    } else {
      this.verb = 'walk';
      this.pendingItem = null;
      this.hero.onArrive?.();
      this.hero.onArrive = null;
      this.hero.target = clampToPolygon(p, this.scene.walkArea);
      this.save();
    }
  }

  private clickItem(id: string, right: boolean) {
    const verb = right ? 'look' : this.verb;
    const pending = this.pendingItem;
    if (pending && pending !== id && !right) {
      this.verb = 'walk';
      this.pendingItem = null;
      if (verb === 'use') {
        const action = this.items.get(pending)?.combine?.[id] ?? this.items.get(id)?.combine?.[pending];
        void this.run(action ?? ((g) => g.say("That doesn't work.")));
      } else {
        void this.run((g) => g.say("I can't give things to my own pockets."));
      }
      return;
    }
    if (!right && (verb === 'use' || verb === 'give')) {
      this.pendingItem = id;
      return;
    }
    this.verb = 'walk';
    this.pendingItem = null;
    const item = this.items.get(id);
    if (!item) return;
    switch (verb) {
      case 'pickup':
        void this.run((g) => g.say('I already have it.'));
        break;
      case 'talk':
        void this.run((g) => g.say(`Hello, ${item.name}. ...No, nothing.`));
        break;
      case 'open':
        void this.run((g) => g.say(pick(DEFAULT_LINES.open)));
        break;
      default: {
        const text = typeof item.look === 'function' ? item.look(this) : item.look;
        void this.run((g) => g.say(text));
      }
    }
  }

  private async perform(h: Hotspot) {
    const verb = this.verb;
    const item = this.pendingItem;
    this.verb = 'walk';
    this.pendingItem = null;

    if (verb !== 'look') {
      await this.walk(h.walkTo ?? { x: h.rect.x + h.rect.w / 2, y: h.rect.y + h.rect.h });
    }
    const cx = h.rect.x + h.rect.w / 2;
    this.hero.facing = h.face ?? (cx < this.hero.x ? 'left' : 'right');

    if (h.exitTo && !item && (verb === 'walk' || verb === 'open')) {
      await this.goto(h.exitTo.scene, h.exitTo.at, h.exitTo.facing);
      return;
    }
    if (item && verb === 'use') {
      const action = h.useWith?.[item];
      await (action ? action(this) : this.say(pick(["That doesn't work.", "I can't see the point.", 'Nope.'])));
      return;
    }
    if (item && verb === 'give') {
      const action = h.giveWith?.[item];
      await (action ? action(this) : this.say(pick(DEFAULT_LINES.give)));
      return;
    }
    if (verb === 'give') {
      await this.say('Give what? Pick something from my pockets first.');
      return;
    }
    const action = h.verbs?.[verb];
    if (action) await action(this);
    else if (verb !== 'walk') await this.say(pick(DEFAULT_LINES[verb]));
  }

  // ───────────────────────── Loop ─────────────────────────

  private frame(t: number) {
    const dt = this.lastFrame ? Math.min(0.05, (t - this.lastFrame) / 1000) : 0;
    this.lastFrame = t;
    this.update(dt);
    this.render();
    requestAnimationFrame((t2) => this.frame(t2));
  }

  private update(dt: number) {
    this.time += dt;
    this.fade = Math.max(0, this.fade - dt * 2.5);

    if (this.bubble && this.time >= this.bubble.until) {
      const b = this.bubble;
      this.bubble = null;
      b.resolve();
    }

    const h = this.hero;
    if (h.target) {
      const dx = h.target.x - h.x;
      const dy = h.target.y - h.y;
      const dist = Math.hypot(dx, dy);
      const step = 62 * this.depthScale(h.y) * dt;
      if (Math.abs(dx) > 0.5) h.facing = dx < 0 ? 'left' : 'right';
      if (dist <= step) {
        h.x = h.target.x;
        h.y = h.target.y;
        h.target = null;
        const cb = h.onArrive;
        h.onArrive = null;
        cb?.();
      } else {
        h.x += (dx / dist) * step;
        h.y += (dy / dist) * step;
        h.phase = (h.phase + dt * 2.4) % 1;
      }
    }
  }

  private render() {
    const ctx = this.ctx;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;
    rect(ctx, '#000', 0, 0, W, H);

    // Scene
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, SCENE_H);
    ctx.clip();
    const scene = this.scene;
    scene.drawBackground(ctx, this);

    const drawables: { depth: number; draw: () => void }[] = [];
    for (const h of this.visibleHotspots()) {
      if (h.draw) drawables.push({ depth: h.depth ?? h.rect.y + h.rect.h, draw: () => h.draw!(ctx, this) });
    }
    drawables.push({
      depth: this.hero.y,
      draw: () =>
        drawPerson(ctx, this.hero.x, this.hero.y, this.depthScale(this.hero.y), this.config.hero.look, {
          facing: this.hero.facing,
          walk: this.hero.target ? this.hero.phase : null,
          talking: this.bubble?.speaker === 'hero',
          time: this.time,
        }),
    });
    drawables.sort((a, b) => a.depth - b.depth).forEach((d) => d.draw());
    scene.drawForeground?.(ctx, this);

    ctx.font = FONT;
    if (this.bubble) this.renderBubble(this.bubble);
    if (this.narration) this.renderNarration(this.narration.text);
    if (this.fade > 0) {
      ctx.fillStyle = `rgba(0,0,0,${this.fade})`;
      ctx.fillRect(0, 0, W, SCENE_H);
    }
    ctx.restore();

    this.renderUI();
  }

  private renderBubble(b: Bubble) {
    const ctx = this.ctx;
    const sp = b.speaker === 'hero' ? this.heroSpeaker() : b.speaker;
    const lines = wrapText(ctx, b.text, 190);
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const x = Math.max(width / 2 + 3, Math.min(W - width / 2 - 3, sp.x));
    const y = Math.max(3, sp.y - 4 - lines.length * 8);
    lines.forEach((l, i) => outlinedText(ctx, l, x, y + i * 8, sp.color));
  }

  private renderNarration(text: string) {
    const ctx = this.ctx;
    const lines = wrapText(ctx, text, 236);
    const h = lines.length * 9 + 14;
    const y = (SCENE_H - h) / 2;
    ctx.fillStyle = 'rgba(8,8,28,0.9)';
    ctx.fillRect(34, y, 252, h);
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(34.5, y + 0.5, 251, h - 1);
    lines.forEach((l, i) => outlinedText(ctx, l, 160, y + 7 + i * 9, '#f3e6c0'));
    if (Math.floor(this.time * 2) % 2 === 0) outlinedText(ctx, '>', 280, y + h - 9, '#c9a44a');
  }

  private renderUI() {
    const ctx = this.ctx;
    ctx.font = FONT;
    const m = this.mouse;

    // Sentence line
    if (!this.busy && !this.dialogueState) {
      const hover = this.hotspotAt(m)?.name ?? (m.y >= UI_TOP ? this.itemAt(m) : null);
      const hoverName = hover && this.itemAt(m) === hover ? this.itemName(hover) : hover;
      let s = VERBS.find((v) => v.id === this.verb)!.label;
      if (this.pendingItem) s += ` ${this.itemName(this.pendingItem)} ${this.verb === 'give' ? 'to' : 'with'}`;
      if (hoverName && hover !== this.pendingItem) s += ` ${hoverName}`;
      outlinedText(ctx, s, W / 2, SCENE_H + 1.5, '#8ee8d8');
    }

    if (this.dialogueState) {
      this.dialogueState.options.forEach(({ option }, i) => {
        const r = optionRect(i);
        const hovered = inRect(m, r);
        outlinedText(ctx, `• ${option.text}`, r.x + 4, r.y + 1, hovered ? '#ffef7a' : '#c48cff', 'left');
      });
      return;
    }

    ctx.globalAlpha = this.busy ? 0.35 : 1;
    VERBS.forEach((v, i) => {
      const r = verbRect(i);
      const hovered = inRect(m, r);
      const selected = v.id === this.verb;
      rect(ctx, hovered ? '#123' : '#0a1418', r.x, r.y, r.w, r.h);
      outlinedText(ctx, v.label, r.x + r.w / 2, r.y + 3, selected ? '#ffffff' : hovered ? '#9ff0dc' : '#3fae8c');
    });
    this.state.inventory.slice(0, 8).forEach((id, i) => {
      const r = itemRect(i);
      const selected = id === this.pendingItem;
      rect(ctx, selected ? '#2a2440' : inRect(m, r) ? '#16203a' : '#0c1020', r.x, r.y, r.w, r.h);
      this.items.get(id)?.icon(ctx, r.x + r.w / 2, r.y + r.h / 2);
    });
    for (let i = this.state.inventory.length; i < 8; i++) {
      const r = itemRect(i);
      rect(ctx, '#070a14', r.x, r.y, r.w, r.h);
    }
    ctx.globalAlpha = 1;
  }
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
