// The job board: the chapter's place with a notice board of job tiles, each a carved block with its mark.
import { PUZZLES, CHAPTERS } from '../data/puzzles.js';
import { button, place, div, plate } from './hud.js';
import { markEl } from '../art/marks.js';
import { jobsOnBoard, suggested, openJob, chapterJobs, chapterDone, playBeat, beatOf } from '../flow.js';
const finishBtn = (app, ch) => button(() => { app.cancelSpeech(); playBeat(app, ch, 'close', 0); }, { icon: 'next', label: 'Finish the chapter', cls: 'primary', w: 200, h: 96, name: 'finish' });
import { CHAPTER_SCENE } from '../art/stage-scenes.js';
import { CHAPTER_TITLES } from '../story.js';
import { C } from '../art/ink.js';
import { iconSvg } from '../art/icons.js';

const SPOKEN = new Set();
export function jobsScreen(app, { chapter }) {
  const ch = chapter; const root = div('screen jobs', app.ui, 'position:absolute;inset:0;'); const scene = ch === 5 ? 'norther-pasture' : CHAPTER_SCENE[ch];
  const hour = ch === 5 ? (app.state.done.includes('windbreak') ? 'night' : 'dusk') : undefined; app.setScene({ name: scene === 'night-sky' ? 'norther-pasture' : scene, mode: 'jobs', hour: ch === 5 ? 'dusk' : undefined });
  const board = div('notice-board', root, ''); const tiles = {}; let home;
  function layout() {
    const L = app.L; board.textContent = ''; root.querySelectorAll('.jb').forEach((n) => n.remove());
    const state = app.state; const list = jobsOnBoard(ch, state); const sug = suggested(ch, state);
    const w = L.land ? Math.round(L.w * 0.7) : Math.round(L.w * (L.phone ? 0.94 : 0.86)); const cols = L.land ? Math.min(4, list.length) : 2; const rows = Math.ceil(list.length / cols);
    const tw = L.phone ? 150 : 158; const th = L.phone ? 176 : 190; const gap = 14; const innerW = cols * tw + (cols - 1) * gap; const bw = Math.max(w, innerW + 56); const bh = 86 + rows * (th + gap) + 20;
    const bx = Math.round((L.w - bw) / 2); const by = Math.round(Math.max(L.plate.y + (L.phone ? L.plate.h + 14 : 20), L.h * (L.land ? 0.2 : 0.18)));
    board.style.cssText = `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;z-index:10;`;
    board.innerHTML = `<div class="nb-shadow"></div><div class="nb-face"><h1 class="nb-title">${CHAPTER_TITLES[ch]}</h1></div>`;
    list.forEach((id, k) => { const job = PUZZLES[id]; const r = Math.floor(k / cols); const c = k % cols; const inRow = Math.min(cols, list.length - r * cols); const rowW = inRow * tw + (inRow - 1) * gap; const x = bx + (bw - rowW) / 2 + c * (tw + gap); const y = by + 84 + r * (th + gap);
      const solved = state.done.includes(id); const b = document.createElement('button'); b.type = 'button'; b.className = `jb tile${solved ? ' solved' : ''}${id === sug ? ' sug' : ''}`; b.dataset.ref = `job:${id}`; b.dataset.btn = `job:${id}`; b.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px;z-index:12;`;
      b.setAttribute('aria-label', `${job.title}${solved ? ', done' : ''}`); b.innerHTML = '<span class="tshadow"></span><span class="tface"></span>'; const m = markEl(id, 72, solved ? C.orange : C.night); m.style.cssText += 'position:relative;z-index:2;margin:18px auto 6px;'; b.appendChild(m); const t = document.createElement('span'); t.className = 'tname'; t.textContent = job.title; b.appendChild(t); if (solved) b.insertAdjacentHTML('beforeend', '<span class="tcheck"></span>'); if (id === sug) b.insertAdjacentHTML('beforeend', '<span class="ring" style="inset:-8px;border-radius:14px"></span>');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); }); b.addEventListener('pointerup', (e) => { e.stopPropagation(); const r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; if (app.busy) return; app.busyFor(500); app.cancelSpeech(); openJob(app, ch, id); }); root.appendChild(b); tiles[id] = b; });
    // buttons: Ranch, Notes, Title, Home
    const defs = [['Ranch', 'ranch', () => app.go('ranch', { back: 'jobs', chapter: ch }), 'ranch'], ['Notes', 'notes', () => app.go('notes', { back: 'jobs', chapter: ch }), 'notes'], ['Title', 'title', () => app.go('title'), 'title']]; const bsz = L.phone ? 64 : 84;
    defs.forEach(([lab, ic, fn, nm], k) => { const b = button(fn, { icon: ic, label: lab, size: bsz, cls: 'second', name: nm }); b.classList.add('jb'); b.style.cssText += `position:absolute;left:${L.w - 16 - L.safe.r - (defs.length - k) * (bsz + 12) + 12}px;top:${L.h - 16 - L.safe.b - bsz}px;`; root.appendChild(b); });
    if (chapterDone(ch, state)) { const fb = finishBtn(app, ch); fb.classList.add('jb', 'slide'); fb.style.cssText += `position:absolute;left:${16 + L.safe.l}px;top:${L.h - 20 - L.safe.b - 96}px;z-index:14;`; root.appendChild(fb); }
    if (!home) { home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home); } place(home, L.home);
  }
  layout(); const pl = plate({ who: 'narrator', text: 'Pick a job.', hear: () => app.say('Pick a job.') }); pl.style.cssText += 'left:112px;top:16px;'; root.appendChild(pl);
  function plateLayout() { const L = app.L; pl.style.left = `${L.plate.x}px`; pl.style.top = `${L.plate.y}px`; pl.style.width = `${L.plate.w}px`; pl.style.minHeight = `${Math.min(L.plate.h, 70)}px`; } plateLayout();
  if (!SPOKEN.has(ch)) { SPOKEN.add(ch); app.say('Pick a job.'); }
  app.update((s) => { s.at = { screen: 'jobs', chapter: ch, beat: 'jobs', line: 0, job: null }; });
  app.hooks = { point: () => null, solved: () => false, lineText: () => 'Pick a job.', tile: (id) => { const r = tiles[id]?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; } };
  return { destroy() {}, resize() { layout(); plateLayout(); } };
}
