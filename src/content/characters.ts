import type { CharacterSpec, Speaker } from '../engine/types';

// Speakers: the id names the actor (or tagged object) the text floats above.
export const HERO: Speaker = { id: 'hero', color: '#ffffff' };
export const YSALINE: Speaker = { id: 'ysaline', color: '#ff9ecf' };
export const GAFFER: Speaker = { id: 'sailor', color: '#7fd4ff' };
export const GOAT: Speaker = { id: 'goat', color: '#e0e0e0' };
export const PARKED_GOAT: Speaker = { id: 'parkedGoat', color: '#e0e0e0' };
export const CONSTABLE: Speaker = { id: 'constable', color: '#ffd75e' };
export const MEG: Speaker = { id: 'meg', color: '#9eff9e' };
export const CLERK: Speaker = { id: 'clerk', color: '#c8a8ff' };

// 3D characters from the Quaternius Pirate Kit (CC0). Tints recolour a shared model.
export const BARNABY: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 1.8, speaker: HERO };
export const YSALINE_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.72, speaker: YSALINE };
export const GAFFER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.7, speaker: GAFFER };
export const CONSTABLE_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.85, speaker: CONSTABLE };
export const MEG_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.7, tint: 0xffc8a0, speaker: MEG };
export const CLERK_CHAR: CharacterSpec = { model: 'Characters_Sharky', height: 1.75, tint: 0xc8ccd8, speaker: CLERK };
export const STATUE_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 2.3, tint: 0x8a8a90, speaker: HERO };
export const SLEEPER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.65, tint: 0x9a9aa8, speaker: HERO };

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
