// Scattering the bluebonnet seeds: drag across the pasture, a seed falls from her hand every 36 px. They stay for the spring.
import { button, plate, place, div } from './hud.js';
import { makePuppet } from '../art/people.js';
import { LINES } from '../story.js';
import { playBeat } from '../flow.js';

export function scatterScreen(app, { chapter = 3 }) {
  const root = div('screen scatter', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'fall-grove', mode: 'story' }); app.at({ screen: 'scatter', chapter, beat: 'scatter', line: 0, job: null });
  const s = app.state; const seeds = [...s.seeds]; const els = [];
  const L0 = app.L; const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const t = LINES['3.22'].text; const pl = plate({ who: 'narrator', text: t, hear: () => app.say(t) }); root.appendChild(pl);
  const done = button(() => finish(), { icon: 'done', label: 'Done', cls: 'primary', size: 84, name: 'done-scatter' }); root.appendChild(done); done.style.display = seeds.length ? 'inline-flex' : 'none';
  let aud = null; const field = div('field', root, 'position:absolute;z-index:8;touch-action:none;');
  const rect = () => { const L = app.L; return { x: L.w * 0.08, y: L.h * 0.58, w: L.w * 0.86, h: L.h * 0.36 }; };
  function paintSeeds() { els.forEach((e) => e.remove()); els.length = 0; const r = rect(); for (const [fx, fy] of seeds) { const e = div('seed', root, `position:absolute;width:14px;height:14px;border-radius:50%;background:#DDA03A;border:3px solid #14173F;left:${r.x + fx * r.w - 7}px;top:${r.y + fy * r.h - 7}px;z-index:9;pointer-events:none;`); els.push(e); } }
  function layout() { const L = app.L; place(home, L.home); pl.style.cssText += `left:${L.plate.x}px;top:${L.plate.y}px;width:${L.plate.w}px;`; const r = rect(); field.style.cssText += `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;`; place(done, { x: L.w - 16 - L.safe.r - 84, y: L.h - 20 - L.safe.b - 84 }); aud?.el.remove(); aud = makePuppet('audrey', Math.round(L.h * (L.land ? 0.42 : 0.3)), { pose: 'work' }); aud.el.style.left = `${L.w * 0.02}px`; aud.el.style.top = `${L.h * 0.62 - aud.H * 0.5}px`; aud.el.style.zIndex = '10'; root.appendChild(aud.el); paintSeeds(); }
  let dragging = false; let last = null; let acc = 0;
  const frac = (e) => { const r = field.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  let full = false;
  function drop(e) { if (seeds.length >= 14) { if (!full) { full = true; app.say('The pasture is full.'); done.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 900, iterations: 2 }); } return; } const [fx, fy] = frac(e); seeds.push([Math.round(fx * 100) / 100, Math.round(fy * 100) / 100]); app.update((x) => { x.seeds = seeds.map((p) => [...p]); }); paintSeeds(); app.sfx('tok'); done.style.display = 'inline-flex'; const el = els.at(-1); el.animate([{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-in' }); }
  field.addEventListener('pointerdown', (e) => { e.preventDefault(); field.setPointerCapture?.(e.pointerId); dragging = true; last = [e.clientX, e.clientY]; acc = 0; drop(e); });
  field.addEventListener('pointermove', (e) => { if (!dragging) return; acc += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; if (acc >= 36) { acc = 0; drop(e); } });
  const up = () => { dragging = false; }; field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);
  function finish() { app.cancelSpeech(); app.update((x) => { x.seeds = seeds.map((p) => [...p]); }); playBeat(app, chapter, 'close2', 0); }
  layout(); app.say(t); app.hooks = { point: (ref) => { if (ref === 'pasture') { const r = field.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; } return null; }, solved: () => false, lineText: () => t };
  return { destroy() {}, resize() { layout(); } };
}
