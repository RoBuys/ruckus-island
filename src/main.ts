import './style.css';
import { inject } from '@vercel/analytics';
import { BARNABY, MODELS, YSALINE_CHAR } from './content/characters';
import { ITEMS } from './content/items';
import { archive, banners, memory } from './content/scenes/archive';
import { bureau } from './content/scenes/bureau';
import { ceremony } from './content/scenes/ceremony';
import { voyage } from './content/scenes/voyage';
import { club } from './content/scenes/club';
import { counter } from './content/scenes/counter';
import { deck } from './content/scenes/deck';
import { echo } from './content/scenes/echo';
import { hold } from './content/scenes/hold';
import { lostprop } from './content/scenes/lostprop';
import { noonday } from './content/scenes/noonday';
import { quay } from './content/scenes/quay';
import { showroom } from './content/scenes/showroom';
import { sighs } from './content/scenes/sighs';
import { square } from './content/scenes/square';
import { tavern } from './content/scenes/tavern';
import { townhall } from './content/scenes/townhall';
import { THEMES, VOICES, sceneSound } from './content/sound';
import { SELF } from './content/self';
import { Game } from './engine/game';

const game = new Game({
  root: document.getElementById('app')!,
  models: MODELS,
  scenes: [quay, square, tavern, bureau, townhall, deck, sighs, noonday, counter, echo, lostprop, club, showroom, hold, archive, banners, memory, ceremony, voyage],
  items: ITEMS,
  start: { scene: 'quay', at: { x: -3.2, z: 2.6 }, faceTo: { x: -1.2, z: 2.6 } },
  heroes: { barnaby: BARNABY, ysaline: YSALINE_CHAR },
  self: SELF,
  sound: { themes: THEMES, voices: VOICES, scene: sceneSound },
});

document.getElementById('menu')?.addEventListener('click', () => game.toggleMenu());

// Handy for debugging from the browser console (dev server only).
if (import.meta.env.DEV) (window as unknown as { game: Game }).game = game;

// Vercel Web Analytics: page views, no cookies. Does nothing on the local dev server.
inject();

void game.start();
