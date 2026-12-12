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
export const YSALINE_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.72, speaker: YSALINE };
export const GAFFER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.7, speaker: GAFFER };
export const CONSTABLE_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.85, speaker: CONSTABLE };
export const MEG_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.7, tint: 0xffc8a0, speaker: MEG };
export const CLERK_CHAR: CharacterSpec = { model: 'Characters_Sharky', height: 1.75, tint: 0xc8ccd8, speaker: CLERK };
export const STATUE_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 2.3, tint: 0x8a8a90, speaker: HERO };
export const SLEEPER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.65, tint: 0x9a9aa8, speaker: HERO };
export const URSULA_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.55, tint: 0xc8b8e8, speaker: URSULA };
export const MOPSY_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.62, tint: 0xa8f0c8, speaker: MOPSY };
export const ALDO_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 2.05, tint: 0xffc0b0, speaker: ALDO };
export const QUILL_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.7, tint: 0xf4f4f4, speaker: QUILL };
export const DOC_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.68, tint: 0xd0e8c0, speaker: DOC };
export const CREPE_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.66, tint: 0xffe0b0, speaker: CREPE };
export const VILLAGER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.65, tint: 0xd8c0a0, speaker: VILLAGER };
export const MORVAN_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 1.85, tint: 0x9ad8ff, speaker: MORVAN };
export const THISTLE_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.75, tint: 0xb8ffa8, speaker: THISTLE };
export const MONK_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.62, tint: 0xffb060, speaker: MONKS };
export const LOSTCLERK_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.8, tint: 0xffc8d8, speaker: LOSTCLERK };
export const DOORMAN_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.95, tint: 0xffd0a0, speaker: DOORMAN };
export const PENSIONER_CHAR: CharacterSpec = { model: 'Characters_Henry', height: 1.6, tint: 0xb0d0ff, speaker: PENSIONER };
export const PENSIONER2_CHAR: CharacterSpec = { model: 'Characters_Anne', height: 1.55, tint: 0xe8c8ff, speaker: PENSIONER2 };
export const ENTERTAINER_CHAR: CharacterSpec = { model: 'Characters_Sharky', height: 1.8, tint: 0xffe880, speaker: ENTERTAINER };
export const SMARM_CHAR: CharacterSpec = { model: 'Characters_Captain_Barbarossa', height: 1.85, tint: 0xfff4e0, speaker: SMARM };
export const INVESTOR_CHAR: CharacterSpec = { model: 'Characters_Mako', height: 1.8, tint: 0xc0e8c8, speaker: INVESTOR };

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
