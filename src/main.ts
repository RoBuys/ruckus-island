import './style.css';
import { inject } from '@vercel/analytics';
import { BARNABY, MODELS } from './content/characters';
import { ITEMS } from './content/items';
import { bureau } from './content/scenes/bureau';
import { quay } from './content/scenes/quay';
import { square } from './content/scenes/square';
import { tavern } from './content/scenes/tavern';
import { Game } from './engine/game';

const game = new Game({
  root: document.getElementById('app')!,
  models: MODELS,
  scenes: [quay, square, tavern, bureau],
  items: ITEMS,
  start: { scene: 'quay', at: { x: -3.2, z: 2.6 }, faceTo: { x: -1.2, z: 2.6 } },
  hero: BARNABY,
});

document.getElementById('menu')?.addEventListener('click', () => game.toggleMenu());

// Handy for debugging from the browser console (dev server only).
if (import.meta.env.DEV) (window as unknown as { game: Game }).game = game;

// Vercel Web Analytics: page views, no cookies. Does nothing on the local dev server.
inject();

void game.start();
