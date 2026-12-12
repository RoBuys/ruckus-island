// A tiny music sequencer and a band of synthesised instruments.
// Themes are written as text: one token per step, "-" holds the previous note, "." is a rest,
// and "|" separates bars (only for reading).

import { env, noiseHit } from './audio';

export type Inst =
  | 'accordion'
  | 'fiddle'
  | 'bassoon'
  | 'flute'
  | 'marimba'
  | 'glass'
  | 'epiano'
  | 'pizz'
  | 'brass'
  | 'pad'
  | 'pluckBass'
  | 'subBass'
  | 'stab';

export interface Theme {
  /** Seconds per step. */
  step: number;
  /** Steps per bar. */
  steps: number;
  /** One chord per bar, e.g. "Dm", "G7", "Ebmaj7", "F#m". */
  chords: string[];
  lead?: { inst: Inst; notes: string; volume?: number };
  /** Per bar: R root, T third, F fifth, O octave, "-" hold, "." rest. */
  bass?: { inst: Inst; pattern: string; volume?: number };
  /** Per bar: x plays the chord, "-" holds, "." rest. */
  comp?: { inst: Inst; pattern: string; volume?: number };
  drums?: { kick?: string; snare?: string; hat?: string; block?: string };
  /** The melody rests every third time round, so a theme doesn't wear out. */
  sparse?: boolean;
}

interface NoteEvent {
  step: number;
  midi: number;
  len: number;
}

interface Parsed {
  lead: NoteEvent[][];
  chords: { root: number; tones: number[] }[];
}

const cache = new WeakMap<Theme, Parsed>();

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteToMidi(n: string): number {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
  if (!m) throw new Error(`Bad note ${n}`);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

function parseChord(c: string) {
  const m = /^([A-G])(#|b)?(m|dim|aug)?(maj7|7)?$/.exec(c);
  if (!m) throw new Error(`Bad chord ${c}`);
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  const third = m[3] === 'm' || m[3] === 'dim' ? 3 : 4;
  const fifth = m[3] === 'dim' ? 6 : m[3] === 'aug' ? 8 : 7;
  const tones = [0, third, fifth];
  if (m[4] === '7') tones.push(10);
  if (m[4] === 'maj7') tones.push(11);
  return { root, tones };
}

function tokens(s: string): string[] {
  return s.split(/\s+/).filter((t) => t && t !== '|');
}

/** Checks a theme and turns its text into notes (once). */
export function parseTheme(theme: Theme): Parsed {
  const hit = cache.get(theme);
  if (hit) return hit;
  const bars = theme.chords.length;
  const lead: NoteEvent[][] = Array.from({ length: bars }, () => []);
  if (theme.lead) {
    const t = tokens(theme.lead.notes);
    if (t.length !== bars * theme.steps) throw new Error(`Melody has ${t.length} steps, expected ${bars * theme.steps}`);
    let last: NoteEvent | null = null;
    t.forEach((tok, i) => {
      if (tok === '-') {
        if (last) last.len++;
        return;
      }
      if (tok === '.') {
        last = null;
        return;
      }
      last = { step: i % theme.steps, midi: noteToMidi(tok), len: 1 };
      lead[Math.floor(i / theme.steps)].push(last);
    });
  }
  for (const p of [theme.bass?.pattern, theme.comp?.pattern, ...Object.values(theme.drums ?? {})]) {
    if (p && p.replace(/\s/g, '').length !== theme.steps) throw new Error(`Pattern "${p}" is not ${theme.steps} steps long`);
  }
  const parsed = { lead, chords: theme.chords.map(parseChord) };
  cache.set(theme, parsed);
  return parsed;
}

/** Schedules one bar of a theme starting at time t; returns the bar's length in seconds. */
export function themeBar(ctx: BaseAudioContext, out: AudioNode, theme: Theme, bar: number, t: number, noise: AudioBuffer): number {
  const p = parseTheme(theme);
  const i = bar % theme.chords.length;
  const round = Math.floor(bar / theme.chords.length);
  const st = theme.step;
  const chord = p.chords[i];

  if (theme.lead && !(theme.sparse && round % 3 === 2)) {
    for (const n of p.lead[i]) play(ctx, out, theme.lead.inst, n.midi, t + n.step * st, n.len * st, theme.lead.volume ?? 1);
  }
  if (theme.bass) {
    const pat = theme.bass.pattern.replace(/\s/g, '');
    eachHit(pat, (step, len, ch) => {
      const off = ch === 'T' ? chord.tones[1] : ch === 'F' ? chord.tones[2] : ch === 'O' ? 12 : 0;
      play(ctx, out, theme.bass!.inst, 36 + chord.root + off, t + step * st, len * st, theme.bass!.volume ?? 1);
    });
  }
  if (theme.comp) {
    const pat = theme.comp.pattern.replace(/\s/g, '');
    eachHit(pat, (step, len) => {
      for (const tone of chord.tones) {
        let m = 48 + ((chord.root + tone) % 12);
        while (m < 55) m += 12;
        play(ctx, out, theme.comp!.inst, m, t + step * st, len * st, (theme.comp!.volume ?? 1) * 0.6);
      }
    });
  }
  const d = theme.drums ?? {};
  const drum = (pat: string | undefined, fn: (time: number) => void) => {
    if (pat) [...pat.replace(/\s/g, '')].forEach((c, s) => c === 'x' && fn(t + s * st));
  };
  drum(d.kick, (time) => kick(ctx, out, time));
  drum(d.snare, (time) => noiseHit(ctx, out, noise, time, 0.14, 'highpass', 1500, 0.09));
  drum(d.hat, (time) => noiseHit(ctx, out, noise, time, 0.035, 'highpass', 7000, 0.04));
  drum(d.block, (time) => {
    const o = ctx.createOscillator();
    o.frequency.value = 1100;
    const g = env(ctx, time, 0.05, 0.05);
    o.connect(g).connect(out);
    o.start(time);
    o.stop(time + 0.07);
  });
  return theme.steps * st;
}

/** Calls fn for each non-rest character with how many steps it lasts (counting "-" holds). */
function eachHit(pat: string, fn: (step: number, len: number, ch: string) => void) {
  for (let s = 0; s < pat.length; s++) {
    const ch = pat[s];
    if (ch === '.' || ch === '-') continue;
    let len = 1;
    while (pat[s + len] === '-') len++;
    fn(s, len, ch);
  }
}

function kick(ctx: BaseAudioContext, out: AudioNode, t: number) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
  const g = env(ctx, t, 0.35, 0.22);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.25);
}

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

/** One note on one instrument. */
export function play(ctx: BaseAudioContext, out: AudioNode, inst: Inst, midi: number, t: number, dur: number, vol = 1) {
  const f = hz(midi);
  const nodes: OscillatorNode[] = [];
  const osc = (type: OscillatorType, freq: number, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = detune;
    nodes.push(o);
    return o;
  };
  const lowpass = (freq: number, q = 0.7) => {
    const b = ctx.createBiquadFilter();
    b.frequency.value = freq;
    b.Q.value = q;
    return b;
  };
  /** Sustained envelope: attack, hold for the note, release. */
  const sustain = (peak: number, attack: number, release: number) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak * vol, t + attack);
    g.gain.setValueAtTime(peak * vol, t + Math.max(attack, dur - 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack, dur - 0.02) + release);
    return { g, end: t + Math.max(attack, dur) + release };
  };
  const vibrato = (o: OscillatorNode, rate: number, cents: number, delay = 0.15) => {
    const l = ctx.createOscillator();
    l.frequency.value = rate;
    const d = ctx.createGain();
    d.gain.setValueAtTime(0, t);
    d.gain.linearRampToValueAtTime(cents, t + delay + 0.2);
    l.connect(d).connect(o.detune);
    nodes.push(l);
  };
  let end = t + dur + 0.1;

  switch (inst) {
    case 'accordion': {
      const { g, end: e } = sustain(0.05, 0.03, 0.08);
      const flt = lowpass(2400);
      for (const [type, det] of [['sawtooth', -7], ['sawtooth', 7], ['square', 0]] as const) {
        const o = osc(type, f, det);
        vibrato(o, 5.5, 6, 0.05);
        o.connect(flt);
      }
      flt.connect(g).connect(out);
      end = e;
      break;
    }
    case 'fiddle': {
      const { g, end: e } = sustain(0.06, 0.025, 0.1);
      const o = osc('sawtooth', f);
      vibrato(o, 6, 14);
      o.connect(lowpass(3200)).connect(g).connect(out);
      end = e;
      break;
    }
    case 'bassoon': {
      const { g, end: e } = sustain(0.09, 0.02, 0.06);
      const flt = lowpass(800, 2);
      osc('square', f).connect(flt);
      osc('sawtooth', f, 5).connect(flt);
      flt.connect(g).connect(out);
      end = e;
      break;
    }
    case 'flute': {
      const { g, end: e } = sustain(0.09, 0.07, 0.15);
      const o = osc('sine', f);
      vibrato(o, 5, 12, 0.25);
      o.connect(g);
      const h = osc('triangle', f * 2);
      const hg = ctx.createGain();
      hg.gain.value = 0.12;
      h.connect(hg).connect(g);
      g.connect(out);
      end = e;
      break;
    }
    case 'marimba': {
      const g = env(ctx, t, 0.16 * vol, 0.5);
      osc('sine', f).connect(g);
      const h = osc('sine', f * 4);
      const hg = env(ctx, t, 0.05 * vol, 0.08);
      h.connect(hg).connect(out);
      g.connect(out);
      end = t + 0.6;
      break;
    }
    case 'glass': {
      for (const [ratio, peak, d] of [
        [1, 0.08, 2.2],
        [2.76, 0.025, 1.0],
        [5.4, 0.012, 0.5],
      ]) {
        const g = env(ctx, t, peak * vol, d);
        osc('sine', f * ratio).connect(g).connect(out);
      }
      end = t + 2.4;
      break;
    }
    case 'epiano': {
      // Two-operator FM: a bell-like attack that mellows
      const car = osc('sine', f);
      const mod = osc('sine', f);
      const idx = ctx.createGain();
      idx.gain.setValueAtTime(f * 1.6, t);
      idx.gain.exponentialRampToValueAtTime(f * 0.1, t + 0.6);
      mod.connect(idx).connect(car.frequency);
      const g = env(ctx, t, 0.09 * vol, Math.max(0.6, dur + 0.3));
      car.connect(g).connect(out);
      end = t + Math.max(0.6, dur + 0.3) + 0.05;
      break;
    }
    case 'pizz': {
      const g = env(ctx, t, 0.14 * vol, 0.3);
      osc('triangle', f).connect(lowpass(1800)).connect(g).connect(out);
      end = t + 0.35;
      break;
    }
    case 'brass': {
      const { g, end: e } = sustain(0.06, 0.04, 0.12);
      const flt = lowpass(600, 1.5);
      flt.frequency.setValueAtTime(500, t);
      flt.frequency.linearRampToValueAtTime(2400, t + 0.06);
      flt.frequency.setTargetAtTime(1500, t + 0.1, 0.2);
      osc('sawtooth', f, -4).connect(flt);
      osc('sawtooth', f, 4).connect(flt);
      flt.connect(g).connect(out);
      end = e;
      break;
    }
    case 'pad': {
      const { g, end: e } = sustain(0.03, Math.min(0.8, dur / 2), 1.0);
      const flt = lowpass(1100);
      for (const det of [-9, 0, 9]) osc('sawtooth', f, det).connect(flt);
      flt.connect(g).connect(out);
      end = e;
      break;
    }
    case 'pluckBass': {
      const g = env(ctx, t, 0.22 * vol, Math.min(0.6, dur + 0.1));
      osc('triangle', f).connect(g);
      osc('sine', f).connect(g);
      g.connect(out);
      end = t + 0.7;
      break;
    }
    case 'subBass': {
      const { g, end: e } = sustain(0.16, 0.1, 0.3);
      osc('sine', f).connect(g).connect(out);
      end = e;
      break;
    }
    case 'stab': {
      const g = env(ctx, t, 0.05 * vol, 0.12);
      osc('square', f).connect(lowpass(1800)).connect(g).connect(out);
      end = t + 0.15;
      break;
    }
  }
  for (const n of nodes) {
    n.start(t);
    n.stop(end + 0.05);
  }
}
