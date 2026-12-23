// The job board: the chapter's place with a notice board of job tiles, each a carved block with its mark.
import { PUZZLES, CHAPTERS } from '../data/puzzles.js';
import { button, place, div, plate } from './hud.js';
import { markEl } from '../art/marks.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { puppetLife } from './puppets.js';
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
  const frame = div('nb-frame', root, ''); const tiles = {}; let home; let aud = null; let bis = null; let life = null;
  function layout() {
    const L = app.L; frame.textContent = ''; root.querySelectorAll('.jb, .jfig').forEach((n) => n.remove()); life?.stop();
    const state = app.state; const list = jobsOnBoard(ch, state); const sug = suggested(ch, state);
    // the notice post: two posts and a beam, with one painted sign hung from it for each job
    const cols = L.land ? Math.min(4, list.length) : 2; const rows = Math.ceil(list.length / cols);
    const short = L.land && L.h < 600; /* a phone on its side: one row of small signs right under the words */ const small = L.phone || short; const tw = small ? 150 : 158; const th = short ? 160 : L.phone ? 176 : 216; const gap = small ? 8 : 16; const innerW = cols * tw + (cols - 1) * gap; const pw = small ? 18 : 30; const hang = short ? 14 : L.phone ? 28 : 40; const mk = short ? 72 : L.phone ? 84 : 104; const stride = 24 + hang + th + gap;
    const bw = innerW + 2 * pw + (small ? 20 : 40); const bx = Math.round((L.w - bw) / 2); const headH = L.phone ? 56 : 66;
    const beamY = short ? 90 + L.safe.t : Math.round(Math.max(L.plate.y + L.plate.h + headH + 22, L.h * (L.land ? 0.27 : 0.24))); const bottom = beamY + rows * stride + 4;
    frame.style.cssText = 'position:absolute;inset:0;z-index:10;pointer-events:none;';
    const hd = L.phone ? 'font-size:30px;' : '';
    frame.innerHTML = `<div class="nb-post" style="left:${bx}px;top:${beamY - 10}px;width:${pw}px;height:${bottom - beamY + 10}px"></div><div class="nb-post" style="left:${bx + bw - pw}px;top:${beamY - 10}px;width:${pw}px;height:${bottom - beamY + 10}px"></div>${Array.from({ length: rows }, (_, r) => `<div class="nb-beam" style="left:${bx - 10}px;top:${beamY + r * stride}px;width:${bw + 20}px;height:24px"></div>`).join('')}<div class="nb-head" style="${short ? 'display:none;' : ''}left:${Math.round(L.w / 2 - Math.min(bw - 80, 480) / 2)}px;top:${beamY - headH - 6}px;width:${Math.min(bw - 80, 480)}px;height:${headH}px"><h1 class="nb-title" style="${hd}">${CHAPTER_TITLES[ch]}</h1></div>`;
    list.forEach((id, k) => { const job = PUZZLES[id]; const r = Math.floor(k / cols); const c = k % cols; const inRow = Math.min(cols, list.length - r * cols); const rowW = inRow * tw + (inRow - 1) * gap; const x = bx + (bw - rowW) / 2 + c * (tw + gap); const y = beamY + 24 + hang + r * stride;
      const solved = state.done.includes(id); const b = document.createElement('button'); b.type = 'button'; b.className = `jb tile${solved ? ' solved' : ''}${id === sug ? ' sug' : ''}`; b.dataset.ref = `job:${id}`; b.dataset.btn = `job:${id}`; b.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px;z-index:12;--r:${((k * 7) % 5 - 2) * 0.7}deg;--d:${-k * 1.3}s;transform-origin:50% -${hang}px;`;
      b.setAttribute('aria-label', `${job.title}${solved ? ', done' : ''}`); b.innerHTML = '<span class="trope"></span><span class="tshadow"></span><span class="tface"></span>'; const m = markEl(id, mk, solved ? C.orange : C.night, true); m.style.cssText += 'position:relative;z-index:2;margin:10px auto 4px;'; b.appendChild(m); const t = document.createElement('span'); t.className = 'tname'; t.textContent = job.title; b.appendChild(t); if (solved) b.insertAdjacentHTML('beforeend', '<span class="tcheck"></span>'); if (id === sug) b.insertAdjacentHTML('beforeend', '<span class="ring" style="inset:-8px;border-radius:14px"></span>');
      let armed = false; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); armed = true; }); b.addEventListener('pointerleave', () => { armed = false; }); b.addEventListener('pointerup', (e) => { e.stopPropagation(); if (!armed) return; armed = false; const r2 = b.getBoundingClientRect(); if (e.clientX < r2.left || e.clientX > r2.right || e.clientY < r2.top || e.clientY > r2.bottom) return; if (app.busy) return; app.busyFor(500); app.cancelSpeech(); openJob(app, ch, id); }); root.appendChild(b); tiles[id] = b; });
    // Audrey and Biscuit wait beside the post, on the ground
    if (!L.phone) { const ah = Math.round(L.h * (L.land ? 0.3 : 0.2)); aud = makePuppet('audrey', ah, { pose: 'hips' }); aud.el.classList.add('jfig'); aud.el.style.left = `${L.land ? 6 + L.safe.l : 10}px`; aud.el.style.top = `${L.h - 18 - L.safe.b - ah}px`; aud.el.style.zIndex = '11'; root.appendChild(aud.el); life = puppetLife(aud);
      bis = animalEl('biscuit', Math.round(ah * 0.4), 'sit'); bis.classList.add('jfig'); bis.style.left = `${L.land ? L.w - 24 - L.safe.r - 3 * 96 - bis.w - 30 : 6 + Math.round(ah * 0.7)}px`; bis.style.top = `${L.h - 26 - L.safe.b - bis.h}px`; bis.style.zIndex = '11'; root.appendChild(bis); }
    // buttons: Ranch, Notes, Title, Home
    const defs = [['Ranch', 'ranch', () => app.go('ranch', { back: 'jobs', chapter: ch }), 'ranch'], ['Notes', 'notes', () => app.go('notes', { back: 'jobs', chapter: ch }), 'notes'], ['Title', 'title', () => app.go('title'), 'title']]; const bsz = small ? 64 : 84;
    defs.forEach(([lab, ic, fn, nm], k) => { const b = button(fn, { icon: ic, label: lab, size: bsz, cls: 'second', name: nm }); b.classList.add('jb'); b.style.cssText += `position:absolute;left:${L.w - 16 - L.safe.r - (defs.length - k) * (bsz + 12) + 12}px;top:${L.h - 16 - L.safe.b - bsz}px;`; root.appendChild(b); });
    if (chapterDone(ch, state)) { const fb = finishBtn(app, ch); fb.classList.add('jb', 'slide'); fb.style.cssText += `position:absolute;left:${(L.land ? 190 : 16) + L.safe.l}px;top:${L.h - 20 - L.safe.b - 96}px;z-index:14;`; root.appendChild(fb); }
    if (!home) { home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home); } place(home, L.home);
  }
  layout(); const pl = plate({ who: 'narrator', text: 'Pick a job.', hear: () => app.say('Pick a job.') }); pl.style.cssText += 'left:112px;top:16px;'; root.appendChild(pl);
  function plateLayout() { const L = app.L; pl.style.left = `${L.plate.x}px`; pl.style.top = `${L.plate.y}px`; pl.style.width = `${L.plate.w}px`; pl.style.minHeight = `${Math.min(L.plate.h, 70)}px`; } plateLayout();
  if (!SPOKEN.has(ch)) { SPOKEN.add(ch); app.say('Pick a job.'); }
  app.update((s) => { s.at = { screen: 'jobs', chapter: ch, beat: 'jobs', line: 0, job: null }; });
  app.hooks = { point: () => null, solved: () => false, lineText: () => 'Pick a job.', tile: (id) => { const r = tiles[id]?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; } };
  return { destroy() { life?.stop(); }, resize() { layout(); plateLayout(); } };
}
