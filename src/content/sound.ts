// The game's music, character voices and what each scene sounds like. All original.

import type { SceneSound, Voice } from '../engine/audio';
import type { Theme } from '../engine/music';
import type { Game } from '../engine/game';

const PORT_MELODY = `
  A4 - - D5 - E5 | F5 - E5 D5 - C5 | D5 - - A4 - - | C5 - D5 E5 - - |
  F5 - - E5 - D5 | E5 - - G5 - E5 | D5 - C5 A4 - G4 | A4 - - - - - `;

export const THEMES: Record<string, Theme> = {
  /** Port Ruckus: a gentle shanty in 6/8, on the accordion. */
  port: {
    step: 0.3,
    steps: 6,
    chords: ['Dm', 'C', 'Dm', 'Am', 'Dm', 'C', 'Am', 'Dm'],
    lead: { inst: 'accordion', notes: PORT_MELODY },
    bass: { inst: 'pluckBass', pattern: 'R..F..' },
    comp: { inst: 'pad', pattern: 'x-----', volume: 0.8 },
    drums: { kick: 'x.....' },
    sparse: true,
  },
  /** The Touchy Herring: a quick jig. */
  tavern: {
    step: 0.19,
    steps: 6,
    chords: ['G', 'G', 'C', 'D', 'G', 'Em', 'D', 'G'],
    lead: {
      inst: 'fiddle',
      notes: `
        G4 B4 D5 G5 D5 B4 | C5 B4 A4 B4 G4 B4 | C5 E5 G5 E5 C5 E5 | D5 F#5 A5 F#5 E5 D5 |
        B4 D5 G5 G5 F#5 G5 | E5 G5 B5 G5 E5 D5 | A4 D5 C5 A4 F#4 A4 | G4 - - . G4 . `,
    },
    bass: { inst: 'pluckBass', pattern: 'R..F..' },
    comp: { inst: 'stab', pattern: '..x..x' },
    drums: { kick: 'x..x..', hat: '.xx.xx' },
    sparse: true,
  },
  /** Bureaus and town halls: a pompous, slightly worried bassoon. */
  bureau: {
    step: 0.27,
    steps: 8,
    chords: ['Cm', 'Cm', 'Fm', 'G', 'Cm', 'Ab', 'Fm', 'G'],
    lead: {
      inst: 'bassoon',
      notes: `
        C4 . Eb4 . G4 . Eb4 . | C4 . D4 . Eb4 . . . | F4 . Ab4 . C5 . Ab4 . | G4 . F4 . Eb4 . D4 . |
        C4 . Eb4 . G4 . C5 . | Ab4 . G4 . F4 . Eb4 . | D4 . F4 . Ab4 . G4 . | G4 . . . B3 . . . `,
    },
    bass: { inst: 'pizz', pattern: 'R...F...' },
    drums: { block: 'x...x...' },
    sparse: true,
  },
  /** At sea: a wide waltz on the flute. */
  sea: {
    step: 0.32,
    steps: 6,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'E', 'Am'],
    lead: {
      inst: 'flute',
      notes: `
        E5 - - - D5 C5 | C5 - - - A4 - | G4 - C5 - E5 - | D5 - - - - - |
        E5 - - - A5 - | G5 - F5 - E5 - | D5 - - - G#4 B4 | A4 - - - - - `,
    },
    bass: { inst: 'pluckBass', pattern: 'R...F.' },
    comp: { inst: 'pad', pattern: 'x-----' },
    sparse: true,
  },
  /** Sunny islands: marimba and a lazy offbeat. */
  island: {
    step: 0.21,
    steps: 8,
    chords: ['F', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C', 'F'],
    lead: {
      inst: 'marimba',
      notes: `
        F5 . A5 . C6 . A5 . | D6 . Bb5 . F5 . D5 . | E5 . G5 . C6 . G5 E5 | F5 . . . C5 . . . |
        D5 . F5 . A5 . F5 . | Bb5 . A5 . G5 . F5 . | G5 . E5 . C5 . E5 G5 | F5 . . . . . . . `,
    },
    bass: { inst: 'pluckBass', pattern: 'R..R..F.' },
    comp: { inst: 'stab', pattern: '..x...x.', volume: 0.7 },
    drums: { kick: 'x.....x.', hat: '.x.x.x.x' },
    sparse: true,
  },
  /** Ghosts, monks and memories: glassy bells over a slow pad. */
  ghost: {
    step: 0.42,
    steps: 8,
    chords: ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A'],
    lead: {
      inst: 'glass',
      notes: `
        A5 - - - . . F5 - | D5 - - - . . . . | Bb5 - - - A5 - G5 - | C#5 - - - . . . . |
        D6 - - - . . A5 - | F5 - - - E5 - D5 - | G5 - - - Bb5 - - - | A5 - - - - - - - `,
    },
    bass: { inst: 'subBass', pattern: 'R-------', volume: 0.7 },
    comp: { inst: 'pad', pattern: 'x-------', volume: 0.7 },
  },
  /** Smarm's world: resort lounge and showroom muzak. */
  lounge: {
    step: 0.24,
    steps: 8,
    chords: ['Ebmaj7', 'Ebmaj7', 'Cm7', 'Cm7', 'Fm7', 'Bb7', 'Ebmaj7', 'Bb7'],
    lead: {
      inst: 'epiano',
      notes: `
        G5 - - Bb5 - - G5 - | F5 - Eb5 - - - . . | G5 - - C6 - - Bb5 - | G5 - - - . . . . |
        Ab5 - - G5 - F5 - Eb5 | D5 - - F5 - - Ab5 - | G5 - - - - - . . | . . Bb4 - C5 - D5 - `,
    },
    bass: { inst: 'pluckBass', pattern: 'R..F..R.' },
    comp: { inst: 'epiano', pattern: 'x..x..x.', volume: 0.6 },
    drums: { kick: 'x..x....', hat: 'xxxxxxxx' },
    sparse: true,
  },
  /** Sneaking about: pizzicato on tiptoe. */
  sneak: {
    step: 0.23,
    steps: 8,
    chords: ['Em', 'Em', 'Am', 'B', 'Em', 'C', 'Am', 'B'],
    lead: {
      inst: 'pizz',
      volume: 1.7,
      notes: `
        E4 . G4 . B4 . G4 . | E4 . . . F#4 . G4 . | A4 . C5 . E5 . C5 . | B4 . . . D#5 . F#5 . |
        E5 . D5 . B4 . G4 . | C5 . B4 . G4 . E4 . | A4 . C5 . B4 . A4 . | B4 . . . B3 . . . `,
    },
    bass: { inst: 'pizz', pattern: 'R...F...', volume: 1.4 },
    drums: { kick: 'x...x...' },
  },
  /** Smarm Day: a pompous night-time march. */
  ceremony: {
    step: 0.25,
    steps: 8,
    chords: ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A'],
    lead: {
      inst: 'brass',
      notes: `
        D5 - - D5 F5 - A5 - | A5 - - - G5 - F5 - | G5 - - Bb5 - - A5 G5 | A5 - - - E5 - - - |
        F5 - - E5 D5 - A4 - | Bb4 - D5 - F5 - Bb5 - | A5 - G5 - F5 - E5 - | D5 - - - . . . . `,
    },
    bass: { inst: 'pluckBass', pattern: 'R.R.R.R.' },
    drums: { kick: 'x...x...', snare: '..x...xx' },
    sparse: true,
  },
  /** The ending: the port shanty again, in a brighter key, with the whole band. */
  finale: {
    step: 0.24,
    steps: 6,
    chords: ['D', 'A', 'D', 'F#m', 'D', 'A', 'A', 'D'],
    lead: { inst: 'accordion', notes: PORT_MELODY.replace(/F(\d)/g, 'F#$1').replace(/C(\d)/g, 'C#$1') },
    bass: { inst: 'pluckBass', pattern: 'R..F..' },
    comp: { inst: 'stab', pattern: '..x..x' },
    drums: { kick: 'x..x..', hat: '.xx.xx' },
  },
};

/** How each character babbles. Anyone not listed gets a voice picked from their name. */
export const VOICES: Record<string, Voice> = {
  barnaby: { pitch: 125 },
  ysaline: { pitch: 230, wave: 'triangle' },
  sailor: { pitch: 95, wobble: 0.6, rate: 0.8 },
  goat: { pitch: 330, wave: 'square', wobble: 2.5, rate: 0.7 },
  parkedGoat: { pitch: 330, wave: 'square', wobble: 2.5, rate: 0.7 },
  constable: { pitch: 100, rate: 0.85 },
  meg: { pitch: 200, rate: 1.2 },
  clerk: { pitch: 150, wave: 'square', rate: 1.1 },
  ursula: { pitch: 210, wobble: 0.4, rate: 0.9 },
  gustave: { pitch: 900, wave: 'square', rate: 1.6 },
  mopsy: { pitch: 175, rate: 1.1 },
  aldo: { pitch: 80, rate: 0.75 },
  quill: { pitch: 0, silent: true },
  doc: { pitch: 140, wobble: 0.5 },
  basil: { pitch: 90, wave: 'sine', wobble: 1.5, rate: 0.7 },
  crepe: { pitch: 190, rate: 1.3 },
  parrot: { pitch: 700, wave: 'square', wobble: 1, rate: 1.4 },
  morvan: { pitch: 110, wave: 'sine', wobble: 1.2, rate: 0.8 },
  thistle: { pitch: 220, wave: 'sine', wobble: 1.2, rate: 0.8 },
  monks: { pitch: 85, wave: 'sawtooth', rate: 0.6 },
  smarm: { pitch: 135, wave: 'triangle', rate: 1.15 },
  doorman: { pitch: 160, rate: 1.2 },
  entertainer: { pitch: 240, rate: 1.5 },
};

const SCENES: Record<string, SceneSound> = {
  quay: { music: 'port', ambience: ['sea', 'gulls', 'wind'], floor: 'wood' },
  square: { music: 'port', ambience: ['town', 'wind'], floor: 'stone' },
  tavern: { music: 'tavern', ambience: ['crowd', 'fire'], floor: 'wood' },
  bureau: { music: 'bureau', ambience: ['room', 'clock'], floor: 'tile' },
  townhall: { music: 'bureau', ambience: ['room', 'clock'], floor: 'tile' },
  deck: { music: 'sea', ambience: ['sea', 'wind', 'creak', 'gulls'], floor: 'wood' },
  sighs: { music: 'sea', ambience: ['sea', 'wind'], floor: 'sand' },
  noonday: { music: 'island', ambience: ['sea', 'gulls'], floor: 'sand' },
  counter: { music: 'ghost', ambience: ['sea', 'ghosts'], floor: 'stone' },
  echo: { music: 'ghost', ambience: ['sea', 'wind'], floor: 'sand' },
  lostprop: { music: 'island', ambience: ['sea', 'gulls'], floor: 'sand' },
  club: { music: 'lounge', ambience: ['sea', 'crowd'], floor: 'sand' },
  showroom: { music: 'lounge', ambience: ['room'], floor: 'tile' },
  hold: { music: 'sneak', ambience: ['creak', 'room'], floor: 'wood' },
  archive: { music: 'ghost', ambience: ['drips', 'room'], floor: 'stone' },
  banners: { music: 'lounge', ambience: ['room'], floor: 'tile' },
  memory: { music: 'ghost', ambience: ['wind', 'ghosts'], floor: 'grass' },
  voyage: { music: 'sea', ambience: ['sea', 'wind', 'gulls', 'creak'], floor: 'wood' },
  ceremony: { music: 'ceremony', ambience: ['crickets', 'crowd'], floor: 'stone' },
};

export function sceneSound(g: Game): SceneSound {
  const s = SCENES[g.sceneId] ?? {};
  if (g.sceneId === 'ceremony' && g.flags.gameWon) return { ...s, music: 'finale' };
  return s;
}
