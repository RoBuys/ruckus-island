import * as W from './wardrobe';
import type { CharacterSpec, Speaker } from '../engine/types';

// Speakers: the id names the actor (or tagged object) the text floats above.
// 'barnaby' and 'ysaline' are also the ids of the two playable characters.
export const HERO: Speaker = { id: 'barnaby', color: '#ffffff' };
export const YSALINE: Speaker = { id: 'ysaline', color: '#ff9ecf' };
export const GAFFER: Speaker = { id: 'sailor', color: '#7fd4ff' };
export const GOAT: Speaker = { id: 'goat', color: '#e0e0e0' };
export const PARKED_GOAT: Speaker = { id: 'parkedGoat', color: '#e0e0e0' };
export const CONSTABLE: Speaker = { id: 'constable', color: '#ffd75e' };
export const MEG: Speaker = { id: 'meg', color: '#9eff9e' };
export const CLERK: Speaker = { id: 'clerk', color: '#c8a8ff' };
export const URSULA: Speaker = { id: 'ursula', color: '#ffc08a' };
export const GUSTAVE: Speaker = { id: 'gustave', color: '#ff7a6a' };
export const MOPSY: Speaker = { id: 'mopsy', color: '#a8ffd8' };
export const ALDO: Speaker = { id: 'aldo', color: '#ffb0b0' };
export const QUILL: Speaker = { id: 'quill', color: '#dddddd' };
export const DOC: Speaker = { id: 'doc', color: '#b8e0a0' };
export const BASIL: Speaker = { id: 'basil', color: '#d0a0ff' };
export const CREPE: Speaker = { id: 'crepe', color: '#ffe0a0' };
export const VILLAGER: Speaker = { id: 'villager', color: '#e8d0b0' };
export const PARROT: Speaker = { id: 'parrot', color: '#7dff6a' };
export const MORVAN: Speaker = { id: 'morvan', color: '#a8e8ff' };
export const THISTLE: Speaker = { id: 'thistle', color: '#c8ffa8' };
export const MONKS: Speaker = { id: 'monks', color: '#ffcf6a' };
export const LOSTCLERK: Speaker = { id: 'lostclerk', color: '#ffd0e0' };
export const DOORMAN: Speaker = { id: 'doorman', color: '#ffb070' };
export const PENSIONER: Speaker = { id: 'pensioner', color: '#a0d8ff' };
export const PENSIONER2: Speaker = { id: 'pensioner2', color: '#f0c0ff' };
export const ENTERTAINER: Speaker = { id: 'entertainer', color: '#ffef6a' };
export const SMARM: Speaker = { id: 'smarm', color: '#fff6c0' };
export const INVESTOR: Speaker = { id: 'investor', color: '#c0ffd0' };

// 3D characters from the Quaternius Pirate Kit (CC0). Tints recolour a shared model.
export const BARNABY: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 1.8, speaker: HERO };
export const YSALINE_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.72, speaker: YSALINE, wear: () => W.flowerInHair() };
export const GAFFER_CHAR: CharacterSpec = {
  model: 'Characters_Henry',
  height: 1.62,
  girth: 1.12,
  speaker: GAFFER,
  wear: () => W.outfit(W.cap(0x1c2a50, 0x111111, 0xd8c070), W.beard(0xeeeeee)),
};
export const CONSTABLE_CHAR: CharacterSpec = {
  model: 'Characters_Mako',
  height: 1.85,
  girth: 1.22,
  speaker: CONSTABLE,
  wear: () => W.outfit(W.bobbyHelmet(), W.moustache(0x2a2a30, -0.27, 0.44)),
};
export const MEG_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.7, girth: 1.18, tint: 0xffc8a0, speaker: MEG, wear: () => W.headscarf(0xc03030) };
export const CLERK_CHAR: CharacterSpec = {
  model: 'Characters_Sharky',
  height: 1.75,
  girth: 0.9,
  tint: 0xc8ccd8,
  speaker: CLERK,
  wear: () => W.outfit(W.eyeshade(), W.glasses(-0.1, 0.43)),
};
export const STATUE_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 2.3, tint: 0x8a8a90, speaker: HERO, keep: ['Weapon_Cutlass'] };
export const SLEEPER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.65, tint: 0x9a9aa8, speaker: HERO, wear: () => W.nightcap() };
export const URSULA_CHAR: CharacterSpec = {
  model: 'Characters_Anne',
  height: 1.55,
  tint: 0xc8b8e8,
  speaker: URSULA,
  wear: () => W.outfit(W.bun(0xd0d0d8), W.glasses(-0.33, 0.31, { frame: 0x8a5a20 })),
};
export const MOPSY_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.62, tint: 0xa8f0c8, speaker: MOPSY, wear: () => W.cap(0xf4f4f4, 0x1c2a50) };
export const ALDO_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 2.05, girth: 1.35, tint: 0xffc0b0, speaker: ALDO, wear: () => W.beret(0xd04040) };
export const QUILL_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.7, girth: 0.88, tint: 0xf4f4f4, speaker: QUILL, wear: () => W.beret() };
export const DOC_CHAR: CharacterSpec = {
  model: 'Characters_Henry',
  height: 1.68,
  tint: 0xd0e8c0,
  speaker: DOC,
  wear: () => W.outfit(W.headMirror(), W.glasses(-0.3, 0.31)),
};
export const CREPE_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.66, girth: 1.1, tint: 0xffe0b0, speaker: CREPE, wear: () => W.chefHat() };
export const VILLAGER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.65, tint: 0xd8c0a0, speaker: VILLAGER, wear: () => W.wideHat(0xe8d090, 0x8a5a30, 0.42) };
export const MORVAN_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 1.85, girth: 1.1, tint: 0x9ad8ff, speaker: MORVAN };
export const THISTLE_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.75, tint: 0xb8ffa8, speaker: THISTLE, wear: () => W.flowerCrown() };
export const MONK_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.62, girth: 1.05, tint: 0xffb060, speaker: MONKS, wear: () => W.hood(0xc07020) };
export const LOSTCLERK_CHAR: CharacterSpec = {
  model: 'Characters_Mako',
  height: 1.8,
  tint: 0xffc8d8,
  speaker: LOSTCLERK,
  wear: () => W.outfit(W.bowler(0x6a2030), W.glasses(-0.15, 0.55)),
};
export const DOORMAN_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.95, girth: 1.2, tint: 0xffd0a0, speaker: DOORMAN, wear: () => W.pillbox() };
export const PENSIONER_CHAR: CharacterSpec = {
  model: 'Characters_Henry',
  height: 1.6,
  girth: 1.15,
  tint: 0xb0d0ff,
  speaker: PENSIONER,
  wear: () => W.outfit(W.wideHat(0xf0f0f0, 0x3060c0, 0.36), W.glasses(-0.3, 0.31, { dark: true })),
};
export const PENSIONER2_CHAR: CharacterSpec = {
  model: 'Characters_Anne',
  height: 1.55,
  tint: 0xe8c8ff,
  speaker: PENSIONER2,
  wear: () => W.outfit(W.wideHat(0xff9ac8, 0xffe060, 0.6), W.glasses(-0.33, 0.31, { dark: true, frame: 0xd04080 })),
};
export const ENTERTAINER_CHAR: CharacterSpec = {
  model: 'Characters_Henry',
  height: 1.75,
  tint: 0xffe880,
  speaker: ENTERTAINER,
  keep: ['Weapon_Lute'],
  wear: () => W.outfit(W.wideHat(0xf0d890, 0xd02030, 0.32), W.lei()),
};
export const SMARM_CHAR: CharacterSpec = {
  // A property shark, in a cream suit
  model: 'Characters_Mako',
  height: 1.85,
  girth: 1.1,
  tint: 0xfff0c8,
  speaker: SMARM,
  wear: () => W.outfit(W.topHat(0xf4f0e6, 0xd8b040), W.glasses(-0.15, 0.55, { mono: true, frame: 0xd8b040 }), W.moustache(0x1a1a1a, -0.27, 0.45, true)),
};
export const INVESTOR_CHAR: CharacterSpec = {
  model: 'Characters_Sharky',
  height: 1.8,
  tint: 0xc0e8c8,
  speaker: INVESTOR,
  wear: () => W.outfit(W.bowler(), W.glasses(-0.1, 0.43, { mono: true, frame: 0xd8b040 })),
};

export const MODELS = [
  'Characters_Captain_Barbarossa',
  'Characters_Anne',
  'Characters_Henry',
  'Characters_Mako',
  'Characters_Sharky',
  'Ship_Large',
  'Environment_Dock',
  'Environment_Dock_Pole',
  'Environment_House1',
  'Environment_House2',
  'Environment_House3',
  'Environment_PalmTree_1',
  'Environment_PalmTree_2',
  'Environment_Rock_2',
  'Prop_Barrel',
  'Prop_Bottle_1',
  'Prop_Bottle_2',
  'Prop_Bucket_Fishes',
  'Prop_Cannon',
  'Prop_Anchor',
  'Prop_Chest_Closed',
];
