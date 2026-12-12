import { BARNABY, HERO_COLOR } from './content/characters';
import { ITEMS } from './content/items';
import { bureau } from './content/scenes/bureau';
import { quay } from './content/scenes/quay';
import { square } from './content/scenes/square';
import { tavern } from './content/scenes/tavern';
import { Game } from './engine/game';

const canvas = document.getElementById('game') as HTMLCanvasElement;

const game = new Game(canvas, {
  scenes: [quay, square, tavern, bureau],
  items: ITEMS,
  start: { scene: 'quay', at: { x: 100, y: 124 }, facing: 'right' },
  hero: { look: BARNABY, color: HERO_COLOR },
});

document.getElementById('restart')?.addEventListener('click', () => {
  if (confirm('Start a new game? Your progress will be lost.')) game.newGame();
});

// Handy for debugging from the browser console (dev server only).
if (import.meta.env.DEV) (window as unknown as { game: Game }).game = game;

game.start();
