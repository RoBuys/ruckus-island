// Sound for the whole game, synthesised in the browser with the Web Audio API:
// music, ambience, footsteps, effects and little "voices" for the characters. No sound files.

import { type Theme, themeBar } from './music';

export type Floor = 'wood' | 'stone' | 'sand' | 'tile' | 'grass';
export type Ambience =
  | 'sea'
  | 'gulls'
  | 'wind'
  | 'town'
  | 'crowd'
  | 'fire'
  | 'clock'
  | 'room'
  | 'creak'
  | 'drips'
  | 'crickets'
  | 'ghosts';
export type Sfx = 'click' | 'pickup' | 'whoosh' | 'chime' | 'sting' | 'combine' | 'stamp';

export interface SceneSound {
  music?: string;
  ambience?: Ambience[];
  floor?: Floor;
}

/** How a character sounds when talking: base pitch in Hz, waveform, and a wobble for odd voices. */
export interface Voice {
  pitch: number;
  wave?: OscillatorType;
  wobble?: number;
  silent?: boolean;
  /** Speed of the syllables (default 1). */
  rate?: number;
}

export type SoundMode = 'on' | 'sfx' | 'off';
const PREFS_KEY = 'ruckus-island-sound';

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private ambBus!: GainNode;
  private noise!: AudioBuffer;
  private brown!: AudioBuffer;
  mode: SoundMode = 'on';

  private scene: SceneSound = {};
  private ambience = new Map<string, () => void>();
  private music: { id: string; gain: GainNode; timer: number; bar: number; next: number } | null = null;
  private voiceNodes: AudioScheduledSourceNode[] = [];
  private lastStep = 0;
  private stepLeft = false;

  constructor(
    private themes: Record<string, Theme>,
    private voices: Record<string, Voice>,
  ) {
    const saved = localStorage.getItem(PREFS_KEY);
    if (saved === 'on' || saved === 'sfx' || saved === 'off') this.mode = saved;
  }

  /** Browsers only allow sound after a click or key press: call this from one. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(comp);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.ambBus = ctx.createGain();
    for (const b of [this.musicBus, this.sfxBus, this.ambBus]) b.connect(this.master);
    this.noise = makeNoise(ctx, false);
    this.brown = makeNoise(ctx, true);
    this.applyMode();
    this.setScene(this.scene, true);
  }

  setMode(mode: SoundMode) {
    this.mode = mode;
    localStorage.setItem(PREFS_KEY, mode);
    this.applyMode();
  }

  private applyMode() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.mode === 'off' ? 0 : 1, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.mode === 'on' ? 0.55 : 0, t, 0.3);
    this.ambBus.gain.setTargetAtTime(0.6, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(0.9, t, 0.05);
  }

  /** Switches ambience and music for a scene; whatever stays the same keeps playing. */
  setScene(s: SceneSound, force = false) {
    const same = !force && s.music === this.scene.music && (s.ambience ?? []).join() === (this.scene.ambience ?? []).join();
    this.scene = s;
    if (!this.ctx || same) return;
    const want = new Set(s.ambience ?? []);
    for (const [id, stop] of this.ambience) {
      if (!want.has(id as Ambience)) {
        stop();
        this.ambience.delete(id);
      }
    }
    for (const id of want) if (!this.ambience.has(id)) this.ambience.set(id, this.startAmbience(id));
    this.playMusic(s.music);
  }

  // ───────────────────────── Music ─────────────────────────

  private playMusic(id?: string) {
    const ctx = this.ctx!;
    if (this.music?.id === id) return;
    if (this.music) {
      const old = this.music;
      clearInterval(old.timer);
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.6);
      setTimeout(() => old.gain.disconnect(), 4000);
      this.music = null;
    }
    const theme = id ? this.themes[id] : undefined;
    if (!theme) return;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(1, ctx.currentTime + 0.3, 0.5);
    gain.connect(this.musicBus);
    const m = { id: id!, gain, bar: 0, next: ctx.currentTime + 0.4, timer: 0 };
    const tick = () => {
      // Schedule bars a little ahead of time, so timers that run late don't make the music stumble
      while (m.next < ctx.currentTime + 1.2) {
        m.next += themeBar(ctx, gain, theme, m.bar, m.next, this.noise);
        m.bar++;
      }
    };
    tick();
    m.timer = window.setInterval(tick, 250);
    this.music = m;
  }

  // ───────────────────────── Effects ─────────────────────────

  sfx(kind: Sfx) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    const out = this.sfxBus;
    switch (kind) {
      case 'click':
        blip(ctx, out, 'square', 1800, t, 0.025, 0.05);
        break;
      case 'pickup':
        blip(ctx, out, 'triangle', 784, t, 0.12, 0.2);
        blip(ctx, out, 'triangle', 1175, t + 0.08, 0.2, 0.2);
        break;
      case 'combine':
        [659, 880, 1109, 1319].forEach((f, i) => blip(ctx, out, 'triangle', f, t + i * 0.06, 0.18, 0.13));
        break;
      case 'chime':
        blip(ctx, out, 'sine', 1047, t, 0.9, 0.08);
        blip(ctx, out, 'sine', 1568, t + 0.05, 0.9, 0.05);
        break;
      case 'sting': {
        // A little fanfare for a new act
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => tone(ctx, out, 'sawtooth', f, t + i * 0.12, i === 3 ? 1.2 : 0.14, 0.07, 2200));
        tone(ctx, out, 'sawtooth', 262, t + 0.36, 1.2, 0.06, 900);
        break;
      }
      case 'stamp':
        noiseHit(ctx, out, this.noise, t, 0.18, 'lowpass', 400, 0.7);
        blip(ctx, out, 'sine', 90, t, 0.25, 0.5);
        break;
      case 'whoosh': {
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.Q.value = 1.2;
        f.frequency.setValueAtTime(300, t);
        f.frequency.exponentialRampToValueAtTime(2400, t + 0.35);
        f.frequency.exponentialRampToValueAtTime(500, t + 0.7);
        const g = env(ctx, t, 0.25, 0.7, 0.12);
        src.connect(f).connect(g).connect(out);
        src.start(t);
        src.stop(t + 0.8);
        break;
      }
    }
  }

  /** Called every frame: plays a footstep now and then while the hero walks. */
  footsteps(walking: boolean, scale = 1) {
    const ctx = this.ctx;
    if (!ctx || !walking) return;
    const now = ctx.currentTime;
    if (now - this.lastStep < 0.34 * scale) return;
    this.lastStep = now;
    this.stepLeft = !this.stepLeft;
    const v = (this.stepLeft ? 1 : 0.85) * (scale < 1 ? 0.5 : 1);
    const t = now + 0.005;
    const out = this.sfxBus;
    switch (this.scene.floor ?? 'wood') {
      case 'wood':
        blip(ctx, out, 'sine', this.stepLeft ? 150 : 135, t, 0.09, 0.28 * v);
        noiseHit(ctx, out, this.noise, t, 0.04, 'bandpass', 900, 0.12 * v);
        break;
      case 'stone':
        noiseHit(ctx, out, this.noise, t, 0.035, 'bandpass', 1900, 0.2 * v);
        blip(ctx, out, 'sine', 220, t, 0.04, 0.1 * v);
        break;
      case 'tile':
        noiseHit(ctx, out, this.noise, t, 0.03, 'highpass', 2800, 0.18 * v);
        blip(ctx, out, 'sine', 400, t, 0.03, 0.08 * v);
        break;
      case 'sand':
        noiseHit(ctx, out, this.noise, t, 0.12, 'lowpass', 1600, 0.14 * v, 0.04);
        break;
      case 'grass':
        noiseHit(ctx, out, this.noise, t, 0.1, 'bandpass', 3000, 0.07 * v, 0.03);
        break;
    }
  }

  /** Babble in the speaker's voice while a line is on screen. */
  speak(speakerId: string, text: string) {
    const ctx = this.ctx;
    this.stopVoice();
    if (!ctx) return;
    const v = this.voices[speakerId] ?? { pitch: 120 + (hash(speakerId) % 120) };
    if (v.silent) return;
    const syllables = Math.min(16, Math.max(2, Math.round(text.replace(/[^a-z]/gi, '').length / 4)));
    const gap = 0.085 / (v.rate ?? 1);
    let t = ctx.currentTime + 0.02;
    for (let i = 0; i < syllables; i++) {
      // A small pause at punctuation-like spots makes the babble sound like phrases
      if (i > 0 && i % 5 === 0) t += gap * 1.5;
      const f = v.pitch * (1 + (Math.random() - 0.4) * 0.22) * (i === syllables - 1 ? 0.9 : 1);
      const osc = ctx.createOscillator();
      osc.type = v.wave ?? 'sawtooth';
      osc.frequency.value = f;
      if (v.wobble) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 7 + v.wobble * 4;
        const lg = ctx.createGain();
        lg.gain.value = f * 0.06 * v.wobble;
        lfo.connect(lg).connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + gap);
        this.voiceNodes.push(lfo);
      }
      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.value = 700 + Math.random() * 900;
      formant.Q.value = 3;
      const g = env(ctx, t, 0.09, gap * 0.9, 0.012);
      osc.connect(formant).connect(g).connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + gap);
      this.voiceNodes.push(osc);
      t += gap * (0.8 + Math.random() * 0.5);
    }
  }

  stopVoice() {
    for (const n of this.voiceNodes) {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    }
    this.voiceNodes = [];
  }

  // ───────────────────────── Ambience ─────────────────────────

  private startAmbience(id: Ambience): () => void {
    const ctx = this.ctx!;
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, ctx.currentTime, 0.8);
    bus.connect(this.ambBus);
    const stops: (() => void)[] = [];
    const loop = (buf: AudioBuffer, filter: BiquadFilterType, freq: number, gain: number, q = 0.7) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = Math.random();
      const f = ctx.createBiquadFilter();
      f.type = filter;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(f).connect(g).connect(bus);
      src.start(ctx.currentTime, Math.random() * 1.5);
      stops.push(() => src.stop());
      return { src, f, g };
    };
    const lfo = (target: AudioParam, rate: number, depth: number) => {
      const o = ctx.createOscillator();
      o.frequency.value = rate;
      const d = ctx.createGain();
      d.gain.value = depth;
      o.connect(d).connect(target);
      o.start();
      stops.push(() => o.stop());
    };
    /** Calls fn at random intervals between min and max seconds. */
    const every = (min: number, max: number, fn: (t: number) => void) => {
      let timer = 0;
      const next = () => {
        timer = window.setTimeout(
          () => {
            if (ctx.state === 'running') fn(ctx.currentTime + 0.05);
            next();
          },
          (min + Math.random() * (max - min)) * 1000,
        );
      };
      next();
      stops.push(() => clearTimeout(timer));
    };

    switch (id) {
      case 'sea': {
        // Waves: rumbling brown noise that swells and breaks
        const low = loop(this.brown, 'lowpass', 420, 0.26);
        lfo(low.g.gain, 0.09, 0.12);
        const wash = loop(this.noise, 'bandpass', 900, 0.035, 0.5);
        lfo(wash.g.gain, 0.09, 0.03);
        lfo(wash.f.frequency, 0.05, 300);
        break;
      }
      case 'gulls':
        every(5, 14, (t) => {
          const calls = 1 + Math.floor(Math.random() * 3);
          const pan = Math.random() * 1.6 - 0.8;
          for (let i = 0; i < calls; i++) gull(ctx, bus, t + i * 0.32, pan);
        });
        break;
      case 'wind': {
        const w = loop(this.noise, 'bandpass', 500, 0.05, 0.9);
        lfo(w.f.frequency, 0.07, 250);
        lfo(w.g.gain, 0.05, 0.03);
        break;
      }
      case 'town': {
        loop(this.brown, 'lowpass', 300, 0.25);
        every(6, 15, (t) => gull(ctx, bus, t, Math.random() - 0.5, 0.35));
        every(3, 8, (t) => noiseHit(ctx, bus, this.noise, t, 0.05, 'bandpass', 1400, 0.03));
        break;
      }
      case 'crowd': {
        // Murmur: several "voices" of filtered noise rising and falling
        for (let i = 0; i < 4; i++) {
          const v = loop(this.noise, 'bandpass', 350 + i * 180, 0.035, 2.5);
          lfo(v.g.gain, 0.3 + i * 0.17, 0.03);
          lfo(v.f.frequency, 0.2 + i * 0.11, 120);
        }
        every(2, 7, (t) => {
          // a mug or a glass
          const f = 1800 + Math.random() * 1600;
          blip(ctx, bus, 'sine', f, t, 0.35, 0.025);
          blip(ctx, bus, 'sine', f * 2.7, t, 0.2, 0.01);
        });
        every(6, 16, (t) => {
          // a laugh somewhere
          for (let i = 0; i < 4; i++) blip(ctx, bus, 'sawtooth', 220 + Math.random() * 40, t + i * 0.13, 0.08, 0.012);
        });
        break;
      }
      case 'fire': {
        loop(this.brown, 'lowpass', 200, 0.12);
        every(0.05, 0.4, (t) => noiseHit(ctx, bus, this.noise, t, 0.012, 'highpass', 2500 + Math.random() * 3000, 0.02 + Math.random() * 0.05));
        break;
      }
      case 'clock': {
        let tick = false;
        every(0.99, 1.01, (t) => {
          tick = !tick;
          blip(ctx, bus, 'square', tick ? 2600 : 2200, t, 0.015, 0.02);
        });
        break;
      }
      case 'room':
        loop(this.brown, 'lowpass', 160, 0.12);
        break;
      case 'creak': {
        loop(this.brown, 'lowpass', 250, 0.15);
        every(3, 9, (t) => {
          // a timber groans
          const o = ctx.createOscillator();
          o.type = 'sawtooth';
          const f0 = 90 + Math.random() * 60;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.linearRampToValueAtTime(f0 * (1.3 + Math.random() * 0.5), t + 0.6);
          const flt = ctx.createBiquadFilter();
          flt.type = 'bandpass';
          flt.frequency.value = 700;
          flt.Q.value = 6;
          const g = env(ctx, t, 0.04, 0.7, 0.25);
          o.connect(flt).connect(g).connect(bus);
          o.start(t);
          o.stop(t + 0.8);
        });
        break;
      }
      case 'drips':
        loop(this.brown, 'lowpass', 140, 0.12);
        every(0.8, 3.5, (t) => {
          const f = 900 + Math.random() * 900;
          const o = ctx.createOscillator();
          o.frequency.setValueAtTime(f, t);
          o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.05);
          const g = env(ctx, t, 0.05, 0.12, 0.003);
          o.connect(g).connect(bus);
          o.start(t);
          o.stop(t + 0.15);
        });
        break;
      case 'crickets':
        every(0.6, 2, (t) => {
          for (let i = 0; i < 3; i++) blip(ctx, bus, 'sine', 4300 + Math.random() * 300, t + i * 0.06, 0.035, 0.012);
        });
        break;
      case 'ghosts': {
        const w = loop(this.noise, 'bandpass', 300, 0.05, 4);
        lfo(w.f.frequency, 0.04, 150);
        lfo(w.g.gain, 0.06, 0.04);
        every(8, 18, (t) => {
          // a faraway "ooo"
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(330, t);
          o.frequency.linearRampToValueAtTime(260, t + 2);
          const g = env(ctx, t, 0.03, 2.2, 0.8);
          o.connect(g).connect(bus);
          o.start(t);
          o.stop(t + 2.3);
        });
        break;
      }
    }
    return () => {
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
      setTimeout(() => {
        for (const s of stops) s();
        bus.disconnect();
      }, 3000);
    };
  }
}

// ───────────────────────── Building blocks ─────────────────────────

function makeNoise(ctx: BaseAudioContext, brown: boolean): AudioBuffer {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

/** A gain node with a quick attack and exponential release. */
export function env(ctx: BaseAudioContext, t: number, peak: number, dur: number, attack = 0.005): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  return g;
}

export function blip(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, f: number, t: number, dur: number, peak: number) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const g = env(ctx, t, peak, dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function tone(ctx: BaseAudioContext, out: AudioNode, type: OscillatorType, f: number, t: number, dur: number, peak: number, cutoff: number) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = f;
  const flt = ctx.createBiquadFilter();
  flt.frequency.value = cutoff;
  const g = env(ctx, t, peak, dur, 0.02);
  o.connect(flt).connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function noiseHit(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  t: number,
  dur: number,
  type: BiquadFilterType,
  freq: number,
  peak: number,
  attack = 0.002,
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = env(ctx, t, peak, dur, attack);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 2);
  src.stop(t + dur + 0.05);
}

function gull(ctx: AudioContext, out: AudioNode, t: number, pan: number, level = 1) {
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  const f0 = 1300 + Math.random() * 300;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.linearRampToValueAtTime(f0 * 1.35, t + 0.06);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.75, t + 0.28);
  const flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.value = 1900;
  flt.Q.value = 2.5;
  const g = env(ctx, t, 0.03 * level, 0.3, 0.03);
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  o.connect(flt).connect(g).connect(p).connect(out);
  o.start(t);
  o.stop(t + 0.35);
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
