import { rect } from '../engine/draw';
import type { Item } from '../engine/types';

export const ITEMS: Item[] = [
  {
    id: 'brochure',
    name: 'timeshare brochure',
    look: "'Ruckus Waves Residence. Live forever, pay forever.' It smells faintly of goat food.",
    icon: (ctx, x, y) => {
      rect(ctx, '#f4f0e0', x - 7, y - 8, 14, 16);
      rect(ctx, '#3a8fd0', x - 6, y - 7, 12, 6);
      rect(ctx, '#f2d04a', x - 2, y - 6, 4, 3);
      rect(ctx, '#888', x - 5, y + 1, 10, 1);
      rect(ctx, '#888', x - 5, y + 4, 8, 1);
    },
  },
  {
    id: 'chairleg',
    name: 'chair leg',
    look: "A sturdy oak chair leg. 'Termite-proof', says the label. Who labels chair legs?",
    icon: (ctx, x, y) => {
      rect(ctx, '#8a5a2a', x - 2, y - 9, 4, 18);
      rect(ctx, '#6b4420', x - 3, y - 9, 6, 2);
      rect(ctx, '#6b4420', x - 3, y + 1, 6, 2);
    },
  },
  {
    id: 'spyglass',
    name: 'spyglass',
    look: 'A brass spyglass. It makes far things near and near things awkward.',
    icon: (ctx, x, y) => {
      rect(ctx, '#d4af37', x - 12, y - 2, 10, 4);
      rect(ctx, '#b8922a', x - 3, y - 3, 8, 6);
      rect(ctx, '#d4af37', x + 5, y - 4, 6, 8);
      rect(ctx, '#7fd4ff', x + 10, y - 3, 1, 6);
    },
  },
  {
    id: 'soup',
    name: 'chili soup',
    look: "A bowl of the Touchy Herring's chili soup. I think it's glaring at me.",
    icon: (ctx, x, y) => {
      rect(ctx, '#c2461f', x - 8, y - 2, 16, 3);
      rect(ctx, '#e8e0d0', x - 9, y + 1, 18, 3);
      rect(ctx, '#e8e0d0', x - 7, y + 4, 14, 2);
      rect(ctx, '#ddd', x - 3, y - 8, 1, 4);
      rect(ctx, '#ddd', x + 2, y - 9, 1, 5);
    },
  },
  {
    id: 'goat',
    name: 'goat',
    look: "A goat. Under my arm. She seems fine with it. She's eating my sleeve.",
    icon: (ctx, x, y) => {
      rect(ctx, '#e8e4dc', x - 9, y - 3, 14, 7);
      rect(ctx, '#e8e4dc', x + 4, y - 7, 6, 6);
      rect(ctx, '#777', x + 5, y - 9, 1, 3);
      rect(ctx, '#111', x + 7, y - 5, 1, 1);
      rect(ctx, '#555', x - 8, y + 4, 2, 4);
      rect(ctx, '#555', x + 2, y + 4, 2, 4);
    },
  },
  {
    id: 'fine',
    name: 'parking fine',
    look: "A parking fine in the name of Barnaby Shortrope. It's the most beautiful document I've ever held.",
    icon: (ctx, x, y) => {
      rect(ctx, '#fff7c8', x - 6, y - 9, 12, 18);
      rect(ctx, '#c0392b', x - 5, y - 8, 10, 3);
      rect(ctx, '#888', x - 4, y - 2, 8, 1);
      rect(ctx, '#888', x - 4, y + 1, 6, 1);
      rect(ctx, '#2c3e70', x - 4, y + 5, 5, 2);
    },
  },
];
