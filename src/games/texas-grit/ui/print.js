import { div } from './hud.js';
export function printScreen(app) { div('screen', app.ui, ''); app.hooks = { point: () => null, solved: () => false, lineText: () => '' }; return {}; }
