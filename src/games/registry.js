import { meta } from './texas-grit/meta.js';

export const games = [
  { ...meta, load: () => import('./texas-grit/game.js') },
];
