// A job: the work ground with its board, the plate, the controls, the hint ladder and the done moment.
import { PUZZLES, CHAPTERS } from '../data/puzzles.js';
import { KINDS } from '../rules/index.js';
import { FEEDBACK } from '../data/feedback.js';
import { button, plate, place, div, clamp } from './hud.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { markEl } from '../art/marks.js';
import { BOARDS } from './boards/index.js';
import { createPointer } from './pointer.js';
import { CHAPTER_SCENE } from '../art/stage-scenes.js';
import { C } from '../art/ink.js';
import { nextJobAfter, afterJob } from '../flow.js';
import { puppetLife } from './puppets.js';

export function puzzleScreen(app, { id }) {
  const job = PUZZLES[id]; const R = KINDS[job.kind]; const setup = job.setup; const ch = job.chapter; const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saved = app.state.board?.id === id ? app.state.board.pieces : null; let pieces = saved ? R.sanitize(setup, saved) : R.init(setup);
  const history = []; let rung = 0; let solved = R.solved(setup, pieces); let lastFb = -1e9; let lastFbKey = ''; let idleT = 0; let wiggles = 0; let destroyed = false;
  const scene = ch === 5 ? (id === 'polaris' || id === 'find-button' ? 'night-sky' : id === 'two-winds' ? 'calm-dusk' : 'norther-pasture') : CHAPTER_SCENE[ch];
  let skyRot = null;
  const root = div('screen puzzle', app.ui, 'position:absolute;inset:0;'); root.dataset.job = id; if (app.L.phone) root.classList.add('phone');
  const wsHolder = div('wsh', root, 'position:absolute;inset:0;z-index:8;');
  let L = app.L; let board = null; let ws = null; let pointer = null; let audrey = null; let life = null; let biscuit = null; let wsInfo = null;
  const ptEl = (ref) => board?.ref?.(ref) || null;

  // ---- fixed controls ------------------------------------------------------------------------------------------
  const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const pl = plate({ who: 'narrator', text: job.intro, hear: () => repeat() }); root.appendChild(pl);
  const names = ['Help', 'Take back', 'Again', 'Hear', 'Jobs']; const icons = ['help', 'undo', 'again', 'hear', 'jobs']; const cls = ['primary', 'second', 'second', 'second', 'second'];
  const cluster = names.map((n, i) => { const b = button(() => ({ 0: help, 1: undo, 2: again, 3: repeat, 4: toJobs })[i](), { icon: icons[i], label: n, cls: `${cls[i]} cl`, size: 84, aria: n, name: ['help', 'undo', 'again', 'hear', 'jobs'][i], repeat: i === 1 }); root.appendChild(b); return b; });
  let curText = job.intro; let curWho = 'narrator';
  function say(text, who = 'narrator', speak = true) { curText = text; curWho = who; pl.set(text, who); if (speak) app.say(text, who); }
  function repeat() { app.say(curText, curWho); }
  function fb(key, extra) { const t = FEEDBACK[key]; if (!t) return; const now = performance.now(); pl.set(t, 'narrator'); curText = t; curWho = 'narrator'; if (now - lastFb > 20000 && key !== lastFbKey) { lastFb = now; lastFbKey = key; app.say(t); } }

  // ---- persistence ----------------------------------------------------------------------------------------------
  const persist = () => app.update((s) => { s.board = { id, pieces }; s.at = { ...s.at, screen: 'puzzle', chapter: ch, job: id, beat: 'puzzle', line: 0 }; });

  // ---- the board ------------------------------------------------------------------------------------------------
  const env = { ws: null, app, land: L.land, setup, job, rules: R, get: () => pieces, act: (g) => act(g), app, say, fb };
  function size() { return board ? [board.w, board.h] : [1000, 400]; }
  function buildBoard() {
    wsHolder.textContent = ''; pointer?.destroy(); board?.destroy?.();
    L = app.L; env.land = L.land;
    ws = document.createElement('div'); ws.className = 'ws'; wsHolder.appendChild(ws); env.ws = ws;
    board = BOARDS[job.kind](env); const [uw, uh] = [board.w, board.h]; wsInfo = board.full ? { x: 0, y: 0, s: 1, w: L.w, h: L.h } : L.ws(uw, uh);
    ws.style.cssText = `position:absolute;left:${wsInfo.x}px;top:${wsInfo.y}px;width:${uw}px;height:${uh}px;transform:scale(${wsInfo.s});transform-origin:0 0;`;
    ws.appendChild(board.root); board.scale = () => wsInfo.s;
    board.busy = () => app.busy || solved; board.act = env.act;
    board.render(pieces); pointer = createPointer(wsHolder, board, { reduced });
    ws.style.touchAction = 'none';
  }
  function layoutHud() {
    L = app.L; place(home, L.home); home.style.setProperty('--bw', `${L.home.w}px`); home.style.setProperty('--bh', `${L.home.h}px`);
    pl.style.cssText += `left:${L.plate.x}px;top:${L.plate.y}px;width:${L.plate.w}px;min-height:${L.plate.h - (L.phone ? 0 : 0)}px;${L.phone ? 'font-size:24px;' : ''}`;
    cluster.forEach((b, i) => { const r = L.cluster[i]; b.style.position = 'absolute'; b.style.left = `${r.x}px`; b.style.top = `${r.y}px`; b.style.setProperty('--bw', `${r.w}px`); b.style.setProperty('--bh', `${r.h}px`); });
    // Audrey on the back edge of the work ground, Biscuit bottom left
    if (audrey) audrey.el.remove(); audrey = null; life?.stop(); if (L.aud && !(job.kind === 'trail' && L.land)) { audrey = makePuppet('audrey', L.aud.h, { pose: 'idle' }); audrey.el.style.left = `${L.aud.x}px`; audrey.el.style.top = `${L.aud.feet - L.aud.h}px`; audrey.el.style.zIndex = '9'; root.appendChild(audrey.el); life = puppetLife(audrey); }
    if (biscuit) biscuit.remove(); biscuit = animalEl('biscuit', L.biscuit.h, 'idle'); biscuit.style.left = `${L.biscuit.x}px`; biscuit.style.top = `${L.biscuit.y}px`; biscuit.style.zIndex = '9'; root.appendChild(biscuit);
  }
  async function scenery() { const info = { name: scene, mode: 'puzzle' }; if (scene === 'night-sky') { skyRot = [270, 180][Math.min(pieces.sky || 0, 1)]; info.rot = skyRot; info.extra = `rot${skyRot}`; } await app.setScene(info); }
  layoutHud(); buildBoard(); scenery(); say(job.intro);
  if (job.kind === 'trail') pl.set(job.intro);
  app.at({ screen: 'puzzle', chapter: ch, job: id, beat: 'puzzle', line: 0 });

  // ---- moves ------------------------------------------------------------------------------------------------------
  let ev = null;
  function act(g) {
    if (solved || destroyed) return null;
    const r = R.apply(setup, pieces, g); if (!r) return null;
    if (r.refused) { fb(r.fb); app.sfx('refuse'); if (r.p !== pieces && r.p) { pieces = r.p; persist(); board.render(pieces); } board.onRefuse?.(g, r); audrey?.setPose?.('think'); setTimeout(() => audrey?.setPose?.('idle'), 1400); return r; }
    history.push(pieces); if (history.length > 60) history.shift(); pieces = r.p; rung = 0; wiggles = 0; clearRings(); idleT = performance.now();
    persist(); board.render(pieces, r); board.onResult?.(r, pieces); app.sfx(g.kind === 'press' ? 'tok' : 'snap');
    audrey?.setPose?.(job.kind === 'hoist' || job.kind === 'tackle' ? 'pull' : 'work'); clearTimeout(act.t); act.t = setTimeout(() => audrey?.setPose?.('idle'), 900);
    if (r.wrongSlip !== undefined) wrongSlip(r);
    if (r.skyDone === 0) { setTimeout(() => { if (destroyed) return; pieces = R.advance(pieces); persist(); scenery(); buildBoard(); say('Later in the evening the stars have turned. Find the North Star again.'); }, 2600); return r; }
    if (R.solved(setup, pieces)) { const hold = job.kind === 'seesaw' ? 1000 : 0; if (hold) setTimeout(() => { if (!destroyed && !solved && R.solved(setup, pieces)) finish(); }, hold); else finish(); }
    return r;
  }
  function wrongSlip(r) { const { numberWords } = window.__tgNumbers || {}; import('../speech.js').then(({ numberWords: nw }) => { const t = `Bella counts: ${nw(r.truth)}. The slip says ${nw(r.wrongSlip)}.`; app.update((s) => { if (!s.choices.slip) s.choices.slip = 'wrong-first'; }); say(`${t} ${job.wrongSlip?.mend || 'Write what is true on the slip.'}`.slice(0, 200), 'bella'); }); }
  function undo() { if (!history.length || solved || app.busy) return; pieces = history.pop(); persist(); board.render(pieces); app.sfx('tok'); rung = 0; clearRings(); }
  function again() { if (solved || app.busy) return; history.push(pieces); pieces = R.init(setup); if (job.kind === 'sky') pieces = { ...pieces, sky: app.state.board?.pieces?.sky || 0 }; persist(); board.render(pieces); rung = 0; clearRings(); app.sfx('rustle'); }
  function toJobs() { app.cancelSpeech(); import('../flow.js').then((f) => f.showJobs(app, ch)); }

  // ---- hints -------------------------------------------------------------------------------------------------------
  const rings = []; function clearRings() { while (rings.length) rings.pop().remove(); }
  function ringAt(el) { if (!el) return; const r = el.getBoundingClientRect(); const s = app.stage.getBoundingClientRect(); const pad = 10; const d = document.createElement('div'); d.className = 'ring'; d.style.cssText = `left:${r.left - s.left - pad}px;top:${r.top - s.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;border-radius:${Math.min(r.width, r.height) > 70 ? 16 : 999}px;`; root.appendChild(d); rings.push(d); }
  function help() {
    if (solved || app.busy) return; clearRings(); rung = Math.min(3, rung + 1); idleT = performance.now();
    const gs = R.next(setup, pieces); const g = gs[0]; const focus = board.focus?.(g) || null;
    if (rung === 1) { say(job.look); ringAt(focus || ptEl(g?.to) || ptEl(g?.from)); audrey?.setPose?.('think'); }
    else if (rung === 2) { say(job.step); if (g) { ringAt(ptEl(g.from)); if (g.to) ringAt(ptEl(g.to)); } audrey?.setPose?.('think'); }
    else { say('Watch Biscuit. Then you try.', 'narrator'); showMe(g, gs); }
    biscuitWag();
  }
  function biscuitWag(ms = 1600) { biscuit?.classList.add('wag'); setTimeout(() => biscuit?.classList.remove('wag'), ms); }
  function showMe(g, gs) {
    if (!g) return; const after = (() => { const r = R.apply(setup, pieces, g); return r && !r.refused ? R.solved(setup, r.p) : false; })();
    const last = g.kind !== 'drag' || after;
    ringAt(ptEl(g.from)); if (g.to) ringAt(ptEl(g.to)); biscuit?.classList.add('trot');
    setTimeout(() => biscuit?.classList.remove('trot'), 1300);
    if (!last) setTimeout(() => { if (!destroyed && !solved) act(g); }, 1100);
    else { say('Now you do it. Biscuit points his nose.', 'narrator', false); }
  }
  const quiet = setInterval(() => { if (destroyed || solved || app.busy) return; if (performance.now() - idleT > 25000 && wiggles < 3) { wiggles++; idleT = performance.now() - 25000 + 45000 - 25000 + 0; biscuitWag(); } }, 2500);
  idleT = performance.now(); root.addEventListener('pointerdown', () => { idleT = performance.now(); });

  // ---- the done moment -----------------------------------------------------------------------------------------
  function finish() {
    solved = true; app.busyFor(1500); clearRings(); audrey?.setPose?.('glad'); audrey?.setFace?.('glad'); biscuit?.classList.add('wag');
    app.update((s) => { if (!s.done.includes(id)) s.done.push(id); s.board = null; });
    setTimeout(() => { if (destroyed) return; const cx = L.ground.x + L.ground.w / 2; const cy = L.ground.y + L.ground.h / 2; const m = div('markpress', root, `position:absolute;left:${cx - 56}px;top:${cy - 120}px;width:112px;height:112px;z-index:30;`); m.appendChild(markEl(id, 112, C.orange)); m.firstChild.style.cssText += 'background:var(--paper);border:5px solid var(--night);padding:10px;box-shadow:6px 6px 0 var(--night);'; app.sfx('done'); say(job.done, 'narrator'); wsHolder.classList.add('lit'); }, 500);
    setTimeout(() => { if (destroyed) return; const nx = nextJobAfter(ch, id, app.state); const cx = L.ground.x + L.ground.w / 2; const y = L.ground.y + L.ground.h / 2 + 14;
      const mk = (label, icon, fn, x, name, cls = 'primary') => { const b = button(fn, { icon, label, cls, size: 84, w: 150, h: 96, name }); b.style.position = 'absolute'; b.style.left = `${x}px`; b.style.top = `${y}px`; b.style.zIndex = '32'; b.classList.add('slide'); root.appendChild(b); return b; };
      if (nx) { mk('Next job', 'next', () => afterJob(app, ch, id, true), cx - 162, 'jobs-next'); mk('Job board', 'jobs', () => afterJob(app, ch, id, false), cx + 12, 'job-board', 'second'); }
      else mk('Finish the chapter', 'next', () => afterJob(app, ch, id, false, true), cx - 75, 'finish');
      app.busy = false; }, 1700);
  }
  if (solved) { app.update((s) => { s.board = null; }); }

  // ---- the test hook ----------------------------------------------------------------------------------------------
  const centre = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const s = app.stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  app.hooks = { point: (ref) => centre(ptEl(ref)), next: () => (solved ? [] : R.next(setup, pieces)), solution: () => R.solution(setup, job.solution), pieces: () => pieces, solved: () => solved, selected: () => pointer?.selected || null, hint: () => rung, puzzleId: id, lineText: () => curText };
  return {
    destroy() { destroyed = true; clearInterval(quiet); clearTimeout(act.t); pointer?.destroy(); life?.stop(); board?.destroy?.(); },
    resize() { layoutHud(); buildBoard(); scenery(); },
    fonts() { buildBoard(); },
  };
}
export { clamp };
