import { button, place, div } from './hud.js';
export function restScreen(app) { const root = div('screen rest', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'spring-pen', mode: 'rest' }); app.hooks = { point: () => null, solved: () => false, lineText: () => '' }; const b = button(() => app.go('title'), { icon: 'title', label: 'Title', size: 84, name: 'title' }); root.appendChild(b); place(b, { x: 100, y: 100 }); return { destroy() {}, resize() {} }; }
export function ranchScreen(app) { return restScreen(app); }
