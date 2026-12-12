import * as THREE from 'three';
import { Actor } from './actor';
import { ModelMissing, startLoading, whenLoaded } from './assets';
import { Menu } from './menu';
import { SaveStore, savedPoint, type SaveData } from './saves';
import { clampToPolygon } from './geometry';
import { SceneRuntime } from './runtime';
import { UI } from './ui';
import { AudioEngine, type SceneSound, type Voice } from './audio';
import type { Theme } from './music';
import { World } from './world';
import {
  VERBS,
  type Action,
  type CharacterSpec,
  type DialogueOption,
  type Hotspot,
  type Item,
  type Point,
  type Scene,
  type Speaker,
  type Verb,
} from './types';

const MAX_OPTIONS = 5;

const DEFAULT_LINES: Record<Verb, string[]> = {
  walk: [''],
  look: ['Nothing special.', "It's exactly what it looks like."],
  pickup: ["I can't pick that up.", "That's not coming with me."],
  use: ["I can't use that.", "I don't see how."],
  talk: ["It's not very talkative.", 'No answer. Rude.'],
  give: ["I'd rather keep it."],
  open: ["It doesn't open.", "There's nothing to open."],
};

export interface GameConfig {
  root: HTMLElement;
  models: string[];
  scenes: Scene[];
  items: Item[];
  start: { scene: string; at: Point; faceTo?: Point };
  /** Playable characters by id; the first one starts. */
  heroes: Record<string, CharacterSpec>;
  /** What clicking on the player's own character does. */
  self?: Hotspot;
  sound?: {
    themes: Record<string, Theme>;
    voices: Record<string, Voice>;
    /** Music, ambience and floor for the current scene (checked again as the story moves on). */
    scene: (g: Game) => SceneSound;
  };
}

interface Speech {
  speaker: Speaker;
  until: number;
  resolve: () => void;
}

export class Game {
  private world!: World;
  private ui: UI;
  private scenes = new Map<string, Scene>();
  private items = new Map<string, Item>();
  private runtimes = new Map<string, SceneRuntime>();
  private rt!: SceneRuntime;
  private hero!: Actor;
  private heroActors = new Map<string, Actor>();
  private state: SaveData;
  private store: SaveStore;
  private hadSave: boolean;
  private menu!: Menu;
  readonly audio: AudioEngine;
  private soundCheck = 0;

  private busy = 0;
  private verb: Verb = 'walk';
  private pendingItem: string | null = null;
  private hoverHotspot: Hotspot | null = null;
  private hoverItem: string | null = null;
  private speech: Speech | null = null;
  private narration: (() => void) | null = null;
  /** Ends the current pause() early (a click does it). */
  skip: (() => void) | null = null;
  private inDialogue = false;
  private clock = new THREE.Clock();
  private raycaster = new THREE.Raycaster();
  private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private tmp = new THREE.Vector3();
  /** Seconds since start; handy for animations. */
  time = 0;

  constructor(private config: GameConfig) {
    for (const s of config.scenes) this.scenes.set(s.id, s);
    for (const i of config.items) this.items.set(i.id, i);
    this.store = new SaveStore((id) => this.scenes.has(id));
    this.hadSave = !!this.store.readAutosave();
    this.state = this.store.readAutosave() ?? {
      scene: config.start.scene,
      x: config.start.at.x,
      z: config.start.at.z,
      heading: 0,
      inventory: [],
      flags: {},
      hero: Object.keys(config.heroes)[0],
    };
    this.state.hero ??= Object.keys(config.heroes)[0];
    this.audio = new AudioEngine(config.sound?.themes ?? {}, config.sound?.voices ?? {});
    this.ui = new UI(config.root, (v) => {
      this.audio.sfx('click');
      if (v === 'sound') {
        this.cycleSound();
        return;
      }
      if (v === 'menu') {
        this.menu.toggle();
        return;
      }
      if (v === 'switch') {
        if (!this.busy && !this.menu.open && !this.inDialogue) void this.run(() => this.switchHero());
        return;
      }
      if (this.busy || this.menu.open) return;
      this.verb = v;
      this.pendingItem = null;
    });
    this.menu = this.createMenu();
  }

  async start() {
    this.world = new World(this.ui.viewport);
    // Download everything at once, but only wait for what the first scene needs
    startLoading(this.config.models, (done, total) => this.ui.setLoading(done / total));
    await whenLoaded(this.config.heroes[this.state.hero!].model);
    this.hero = this.heroActor(this.state.hero!);
    await this.prepareScene(this.state.scene);

    const startAt = { x: this.state.x, z: this.state.z };
    this.enterScene(this.state.scene, startAt);
    this.hero.setHeading(this.state.heading, true);
    if (!this.hadSave && this.config.start.faceTo) this.hero.faceTowards(this.config.start.faceTo, true);

    this.bindInput();
    this.ui.setSound(this.audio.mode);
    this.ui.setLoading(null);
    this.ui.setFade(0, 900);
    this.loop();
    const onEnter = this.rt.def.onEnter;
    if (onEnter) void this.run(onEnter);
  }

  newGame() {
    this.store.clearAutosave();
    location.reload();
  }

  /** Opens or closes the Save / Load window. */
  toggleMenu() {
    this.menu.toggle();
  }

  private createMenu() {
    return new Menu(this.ui.viewport, {
      canSave: () => this.busy === 0 && !this.inDialogue && !!this.hero,
      slots: () => this.store.slots(),
      autosave: () => {
        const s = this.store.readAutosave();
        return s ? { place: this.scenes.get(s.scene)!.title } : null;
      },
      save: (i) => {
        this.save();
        this.store.saveSlot(i, {
          savedAt: Date.now(),
          place: this.rt.def.title,
          thumb: this.thumbnail(),
          state: structuredClone(this.state),
        });
        this.menu.setStatus(`Saved in slot ${i + 1}.`);
        this.menu.render();
      },
      load: (i) => {
        const slot = this.store.slots()[i];
        if (slot) void this.restore(slot.state);
      },
      loadAutosave: () => {
        const s = this.store.readAutosave();
        if (s) void this.restore(s);
      },
      remove: (i) => this.store.deleteSlot(i),
      exportFile: () => {
        const blob = new Blob([this.store.exportText()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `ruckus-island-saves-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        this.menu.setStatus('Saves exported. Use "Import" on another browser or computer to bring them back.');
      },
      importFile: async (file) => {
        if (file.size > 5_000_000) throw new Error('That file is too big to be a save file.');
        const count = this.store.importText(await file.text());
        return `Imported ${count} saved game${count > 1 ? 's' : ''}.`;
      },
      newGame: () => this.newGame(),
      onClose: () => {},
    });
  }

  /** A small picture of the current view for the save slot. */
  private thumbnail(): string {
    try {
      this.world.render();
      const c = document.createElement('canvas');
      c.width = 192;
      c.height = 108;
      c.getContext('2d')!.drawImage(this.world.canvas, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.75);
    } catch {
      return '';
    }
  }

  /** Puts the game back in a saved state. */
  private async restore(data: SaveData) {
    if (this.busy || this.inDialogue) return;
    this.menu.close();
    this.busy++;
    this.ui.setFade(1, 300);
    await this.wait(0.31);
    this.state = structuredClone(data);
    this.verb = 'walk';
    this.pendingItem = null;
    this.hero.stop();
    this.hero.root.removeFromParent();
    this.state.hero ??= Object.keys(this.config.heroes)[0];
    await whenLoaded(this.config.heroes[this.state.hero].model);
    this.hero = this.heroActor(this.state.hero);
    await this.prepareScene(this.state.scene);
    this.enterScene(this.state.scene, savedPoint(this.state));
    this.hero.setHeading(this.state.heading, true);
    this.save();
    this.ui.setFade(0, 500);
    this.busy--;
    const onEnter = this.rt.def.onEnter;
    if (onEnter) void this.run(onEnter);
  }

  // ───────────────────────── Scripting API (used by content) ─────────────────────────

  get flags(): Record<string, boolean> {
    return this.state.flags;
  }

  has(item: string): boolean {
    return this.state.inventory.includes(item);
  }

  addItem(item: string) {
    if (!this.items.has(item)) throw new Error(`Unknown item ${item}`);
    if (!this.has(item)) {
      this.state.inventory.push(item);
      this.audio.sfx('pickup');
    }
    this.save();
  }

  removeItem(item: string) {
    this.state.inventory = this.state.inventory.filter((i) => i !== item);
    this.save();
  }

  /** The character the player controls says something. */
  say(text: string): Promise<void> {
    return this.speak(this.config.heroes[this.heroId].speaker, text);
  }

  /** Id of the character the player controls. */
  get heroId(): string {
    return this.state.hero ?? Object.keys(this.config.heroes)[0];
  }

  /** Id of the current scene. */
  get sceneId(): string {
    return this.state.scene;
  }

  /** How many flags start with a prefix (e.g. collected crumbs). */
  count(prefix: string): number {
    return Object.keys(this.state.flags).filter((k) => k.startsWith(prefix) && this.state.flags[k]).length;
  }

  private heroActor(id: string): Actor {
    let a = this.heroActors.get(id);
    if (!a) {
      const spec = this.config.heroes[id];
      if (!spec) throw new Error(`Unknown hero ${id}`);
      a = new Actor(id, spec);
      if (this.config.self) {
        const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.8, spec.height, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
        proxy.position.y = spec.height / 2;
        proxy.userData.hotspot = this.config.self.id;
        a.root.add(proxy);
        a.root.userData.selfProxy = proxy;
      }
      this.heroActors.set(id, a);
    }
    return a;
  }

  /** Remembers where a playable character is, so switching back finds them there. */
  placeHero(id: string, scene: string, at: Point, heading = 0) {
    this.state.party ??= {};
    this.state.party[id] = { scene, x: at.x, z: at.z, heading };
  }

  /** Switches control to another playable character (the next one if none is given). */
  async switchHero(to?: string) {
    const ids = Object.keys(this.config.heroes);
    const next = to ?? ids[(ids.indexOf(this.heroId) + 1) % ids.length];
    if (next === this.heroId) return;
    const where = this.state.party?.[next];
    if (!where) return;
    const p = this.hero.position;
    this.placeHero(this.heroId, this.state.scene, p, this.hero.getHeading());
    this.ui.setFade(1, 300);
    await Promise.all([this.wait(0.31), whenLoaded(this.config.heroes[next].model), this.prepareScene(where.scene)]);
    this.hero.stop();
    this.hero.root.removeFromParent();
    this.state.hero = next;
    this.hero = this.heroActor(next);
    this.verb = 'walk';
    this.pendingItem = null;
    this.enterScene(where.scene, { x: where.x, z: where.z });
    this.hero.setHeading(where.heading, true);
    this.save();
    this.ui.setFade(0, 450);
    const onEnter = this.rt.def.onEnter;
    if (onEnter) await onEnter(this);
  }

  /** Shows choices in the dialogue area and waits for one (without the hero repeating it). */
  async choose(options: string[]): Promise<number> {
    this.inDialogue = true;
    const pick = await new Promise<number>((resolve) => this.ui.showDialogue(options, resolve));
    this.ui.hideDialogue();
    this.inDialogue = false;
    return pick;
  }

  /** Opens a long document page by page. Resolves true if the player read to the last page. */
  readDocument(title: string, pages: string[]): Promise<boolean> {
    return new Promise((resolve) => this.ui.showReader(title, pages, resolve));
  }

  /** Someone else says something. */
  sayAs(speaker: Speaker, text: string): Promise<void> {
    return this.speak(speaker, text);
  }

  /** A caption box that waits for a click. */
  narrate(text: string): Promise<void> {
    this.audio.sfx(/^(Act |Interlude|THE END|ESCAPE FROM)/.test(text) ? 'sting' : 'chime');
    this.ui.showNarration(text);
    return new Promise((resolve) => {
      this.narration = () => {
        this.ui.hideNarration();
        resolve();
      };
    });
  }

  wait(seconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }

  /** Waits, unless the player clicks to skip. Shows an optional caption meanwhile. */
  pause(seconds: number, caption?: string): Promise<void> {
    if (caption) this.ui.showCaption(caption);
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        this.skip = null;
        this.ui.hideCaption();
        resolve();
      };
      const timer = setTimeout(done, seconds * 1000);
      this.skip = done;
    });
  }

  /** An actor of the current scene (or the hero, with id 'hero'). */
  actor(id: string): Actor | undefined {
    return id === 'hero' || id === this.heroId ? this.hero : this.rt.actors.get(id);
  }

  /** Plays a one-off animation on an actor and waits for it. */
  async gesture(id: string, animation: string) {
    await this.actor(id)?.gesture(animation);
  }

  async walk(to: Point) {
    await this.hero.moveTo(clampToPolygon(to, this.rt.def.walkArea));
  }

  async goto(sceneId: string, at: Point, faceTo?: Point) {
    if (!this.scenes.has(sceneId)) throw new Error(`Unknown scene ${sceneId}`);
    this.ui.setFade(1, 350);
    this.audio.sfx('whoosh');
    await Promise.all([this.wait(0.36), this.prepareScene(sceneId)]);
    this.enterScene(sceneId, at, faceTo);
    this.save();
    this.ui.setFade(0, 450);
    const onEnter = this.rt.def.onEnter;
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
      this.inDialogue = true;
      const pick = await new Promise<number>((resolve) =>
        this.ui.showDialogue(
          available.map((a) => a.option.text),
          resolve,
        ),
      );
      this.ui.hideDialogue();
      this.audio.sfx('click');
      this.inDialogue = false;
      const choice = available[pick];
      if (choice.option.once) this.flags[`dlg:${id}:${choice.index}`] = true;
      await this.say(choice.option.text);
      const result = await choice.option.run(this);
      this.save();
      if (result === 'exit') return;
    }
  }

  // ───────────────────────── Scenes ─────────────────────────

  /** Builds a scene's set ahead of time, waiting for any model that is still downloading. */
  private async prepareScene(id: string) {
    const def = this.scenes.get(id);
    if (!def || this.runtimes.has(id)) return;
    for (;;) {
      try {
        const rt = new SceneRuntime(def, this.world.renderer);
        def.build(rt);
        rt.buildProxies(def.hotspots);
        this.runtimes.set(id, rt);
        return;
      } catch (e) {
        if (!(e instanceof ModelMissing)) throw e;
        await whenLoaded(e.model);
      }
    }
  }

  private enterScene(id: string, at: Point, faceTo?: Point) {
    const def = this.scenes.get(id);
    if (!def) throw new Error(`Unknown scene ${id}`);
    let rt = this.runtimes.get(id);
    if (!rt) {
      rt = new SceneRuntime(def, this.world.renderer);
      def.build(rt);
      rt.buildProxies(def.hotspots);
      this.runtimes.set(id, rt);
    }
    this.rt = rt;
    this.state.scene = id;
    this.hero.root.scale.setScalar(1);
    this.hero.root.visible = !def.transient;
    rt.three.add(this.hero.root);
    this.hero.setPosition(at);
    if (faceTo) this.hero.faceTowards(faceTo, true);
    this.world.setRuntime(rt);
    this.hoverHotspot = null;
    this.updateSound();
  }

  // ───────────────────────── Sound ─────────────────────────

  private updateSound() {
    if (this.config.sound) this.audio.setScene(this.config.sound.scene(this));
  }

  /** Sound on → music off → all off. */
  private cycleSound() {
    const next = { on: 'sfx', sfx: 'off', off: 'on' } as const;
    this.audio.setMode(next[this.audio.mode]);
    this.ui.setSound(this.audio.mode);
  }

  private visibleHotspots(): Hotspot[] {
    return this.rt.def.hotspots.filter((h) => !h.visible || h.visible(this));
  }

  // ───────────────────────── Input ─────────────────────────

  private bindInput() {
    // Clicking anywhere skips the current line or caption.
    window.addEventListener('keydown', (e) => {
      this.audio.unlock();
      if (e.key === 'Escape') this.menu.toggle();
      if ((e.key === 'm' || e.key === 'M') && !(e.target instanceof HTMLInputElement)) this.cycleSound();
    });
    window.addEventListener(
      'pointerdown',
      (e) => {
        this.audio.unlock();
        if (this.menu.open) return;
        if (this.narration) {
          const n = this.narration;
          this.narration = null;
          n();
          e.stopPropagation();
        } else if (this.speech) {
          this.endSpeech();
          e.stopPropagation();
        } else if (this.skip) {
          this.skip();
          e.stopPropagation();
        }
      },
      true,
    );

    const canvas = this.world.canvas;
    canvas.addEventListener('pointermove', (e) => this.onHover(e));
    canvas.addEventListener('pointerleave', () => {
      this.hoverHotspot = null;
      this.world.highlight(null);
    });
    canvas.addEventListener('pointerdown', (e) => this.onSceneClick(e));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private pointerRay(e: PointerEvent) {
    const r = this.world.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.world.camera);
  }

  private hotspotUnderPointer(e: PointerEvent): Hotspot | null {
    this.pointerRay(e);
    const visible = new Set(this.visibleHotspots().map((h) => h.id));
    const targets: THREE.Object3D[] = this.rt.proxies.filter((p) => visible.has(p.userData.hotspot));
    const self = this.hero.root.userData.selfProxy as THREE.Object3D | undefined;
    if (self) targets.push(self);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (!hits.length) return null;
    const id = hits[0].object.userData.hotspot;
    if (this.config.self && id === this.config.self.id) return this.config.self;
    return this.rt.def.hotspots.find((h) => h.id === id) ?? null;
  }


  private onHover(e: PointerEvent) {
    if (this.busy) {
      this.world.highlight(null);
      return;
    }
    const h = this.hotspotUnderPointer(e);
    this.hoverHotspot = h;
    const isSelf = !!h && h === this.config.self;
    this.world.highlight(h && !h.box ? (isSelf ? this.hero.root : (this.rt.get(h.id) ?? null)) : null);
  }

  private onSceneClick(e: PointerEvent) {
    if (this.busy || this.inDialogue || this.menu.open) return;
    const right = e.button === 2;
    const h = this.hotspotUnderPointer(e);
    if (h) {
      if (right) {
        this.verb = 'look';
        this.pendingItem = null;
      }
      void this.run(() => this.perform(h));
      return;
    }
    const hit = this.raycaster.ray.intersectPlane(this.ground, this.tmp);
    if (!hit) return;
    this.verb = 'walk';
    this.pendingItem = null;
    void this.hero.moveTo(clampToPolygon({ x: hit.x, z: hit.z }, this.rt.def.walkArea));
  }

  private onItemClick(id: string, right: boolean) {
    if (this.busy || this.menu.open) return;
    const verb = right ? 'look' : this.verb;
    const pending = this.pendingItem;
    if (pending && pending !== id && !right) {
      this.verb = 'walk';
      this.pendingItem = null;
      if (verb === 'use') {
        const action = this.items.get(pending)?.combine?.[id] ?? this.items.get(id)?.combine?.[pending];
        if (action) this.audio.sfx('combine');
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
        void this.run(item.open ?? ((g) => g.say(pick(DEFAULT_LINES.open))));
        break;
      default: {
        const text = typeof item.look === 'function' ? item.look(this) : item.look;
        void this.run((g) => g.say(text));
      }
    }
  }

  // ───────────────────────── Actions ─────────────────────────

  private async run(fn: Action) {
    this.busy++;
    this.world.highlight(null);
    try {
      await fn(this);
    } catch (err) {
      console.error(err);
    } finally {
      this.busy--;
      this.save();
    }
  }

  private async perform(h: Hotspot) {
    const verb = this.verb;
    const item = this.pendingItem;
    this.verb = 'walk';
    this.pendingItem = null;

    const isSelf = h === this.config.self;
    const center = isSelf ? null : this.rt.hotspotCenter(h.id);
    if (verb !== 'look' && !isSelf) {
      const to = h.walkTo ?? (center ? { x: center.x, z: center.z + 1 } : this.hero.position);
      await this.walk(to);
    }
    const faceTo = isSelf ? null : (h.faceTo ?? (center ? { x: center.x, z: center.z } : null));
    if (faceTo) this.hero.faceTowards(faceTo);
    await this.wait(0.12);

    if (h.exitTo && !item && (verb === 'walk' || verb === 'open')) {
      await this.goto(h.exitTo.scene, h.exitTo.at, h.exitTo.faceTo);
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

  // ───────────────────────── Speech ─────────────────────────

  private speak(speaker: Speaker, text: string): Promise<void> {
    this.endSpeech();
    return new Promise((resolve) => {
      this.speech = { speaker, until: this.time + Math.max(1.8, text.length * 0.07), resolve };
      this.ui.showSpeech(text, speaker.color);
      this.audio.speak(speaker.id, text);
      this.placeSpeech();
      const actor = this.actor(speaker.id);
      if (actor && !actor.moving && Math.random() < 0.35) void actor.gesture(pick(['Yes', 'Yes', 'Wave', 'No']));
    });
  }

  private endSpeech() {
    const s = this.speech;
    if (!s) return;
    this.speech = null;
    this.ui.hideSpeech();
    this.audio.stopVoice();
    s.resolve();
  }

  private speakerAnchor(id: string): THREE.Vector3 | null {
    const actor = this.actor(id);
    if (actor) return actor.headPosition(this.tmp);
    const obj = this.rt.get(id);
    if (obj) {
      const box = new THREE.Box3().setFromObject(obj);
      return this.tmp.set((box.min.x + box.max.x) / 2, box.max.y + 0.3, (box.min.z + box.max.z) / 2);
    }
    return null;
  }

  private placeSpeech() {
    if (!this.speech) return;
    const anchor = this.speakerAnchor(this.speech.speaker.id);
    if (anchor) {
      const p = this.world.project(anchor);
      this.ui.placeSpeech(p.x, p.y);
    } else {
      this.ui.placeSpeech(this.ui.viewport.clientWidth / 2, this.ui.viewport.clientHeight * 0.25);
    }
  }

  // ───────────────────────── Loop ─────────────────────────

  private loop = () => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this.tick(dt);
    this.world.render();
  };

  /** Advances the game by dt seconds (also used by tests to run without a visible page). */
  tick(dt: number) {
    if (this.menu.open) dt = 0; // the world holds still while the menu is open
    this.time += dt;
    if (this.speech && this.time >= this.speech.until) this.endSpeech();

    this.hero.update(dt);
    if (dt > 0) this.audio.footsteps(this.hero.moving, this.hero.root.scale.x);
    // The story can change a scene's music (the finale): look again now and then
    this.soundCheck -= dt;
    if (this.soundCheck < 0) {
      this.soundCheck = 1;
      this.updateSound();
    }
    this.rt.update(dt, this.time);
    this.rt.def.update?.(this, this.rt, dt);
    for (const h of this.rt.def.hotspots) {
      if (!h.visible) continue;
      const obj = this.rt.get(h.id);
      if (obj) obj.visible = h.visible(this);
    }
    this.world.updateCamera(this.hero.root.position.x, dt);
    this.placeSpeech();
    this.updatePanel();
  }

  private updatePanel() {
    this.ui.setBusy(this.busy > 0);
    this.ui.setSwitch(this.flags.canSwitch ? (Object.keys(this.config.heroes).find((id) => id !== this.heroId) ?? null) : null);
    this.ui.setVerb(this.verb);
    this.ui.renderInventory(
      this.state.inventory.map((id) => this.items.get(id)!).filter(Boolean),
      this.pendingItem,
      (id, right) => this.onItemClick(id, right),
      (id) => (this.hoverItem = id),
    );
    if (this.busy || this.inDialogue) {
      this.ui.setSentence(' ');
      return;
    }
    let s = VERBS.find((v) => v.id === this.verb)!.label;
    if (this.pendingItem) s += ` ${this.itemName(this.pendingItem)} ${this.verb === 'give' ? 'to' : 'with'}`;
    const hover = this.hoverItem && this.hoverItem !== this.pendingItem ? this.itemName(this.hoverItem) : this.hoverHotspot?.name;
    if (hover) s += ` ${hover}`;
    this.ui.setSentence(s);
  }

  private itemName(id: string): string {
    return this.items.get(id)?.name ?? id;
  }

  // ───────────────────────── Save ─────────────────────────

  private save() {
    if (!this.hero || this.rt?.def.transient) return;
    const p = this.hero.position;
    this.state.x = p.x;
    this.state.z = p.z;
    this.state.heading = this.hero.getHeading();
    this.store.writeAutosave(this.state);
  }
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
