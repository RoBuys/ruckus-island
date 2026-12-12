import './style.css';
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

document.getElementById('restart')?.addEventListener('click', () => {
  if (confirm('Start a new game? Your progress will be lost.')) game.newGame();
});

// Handy for debugging from the browser console (dev server only).
if (import.meta.env.DEV) (window as unknown as { game: Game }).game = game;

void game.start();
