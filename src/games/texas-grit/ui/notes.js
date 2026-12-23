import { div } from './hud.js';
export function notesScreen(app) { div('screen', app.ui, ''); app.hooks = { point: () => null, solved: () => false, lineText: () => '' }; return {}; }
export function grownupsScreen(app) { div('screen', app.ui, ''); app.hooks = { point: () => null, solved: () => false, lineText: () => '' }; return {}; }
