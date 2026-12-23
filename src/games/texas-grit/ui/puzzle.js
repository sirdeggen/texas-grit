// A job: the work ground with its board, the plate, the controls, the hint ladder and the done moment.
import { PUZZLES, CHAPTERS } from '../data/puzzles.js';
import { KINDS, seesaw as RSEE, liftInfo, barrowForce, chimeInfo, isCalm } from '../rules/index.js';
import { FEEDBACK, WIND_NAMES } from '../data/feedback.js';
import { button, plate, place, div, clamp } from './hud.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { markEl } from '../art/marks.js';
import { BOARDS } from './boards/index.js';
import { createPointer } from './pointer.js';
import { CHAPTER_SCENE } from '../art/stage-scenes.js';
import { C, spriteEl } from '../art/ink.js';
import { settingSprite } from '../art/settings.js';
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
  let textObs = null; let L = app.L; let board = null; let ws = null; let pointer = null; let audrey = null; let life = null; let biscuit = null; let wsInfo = null;
  const ptEl = (ref) => board?.ref?.(ref) || null;

  // ---- fixed controls ------------------------------------------------------------------------------------------
  const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const pl = plate({ who: 'narrator', text: job.intro, hear: () => repeat() }); root.appendChild(pl);
  const names = ['Help', 'Take back', 'Again', 'Hear', 'Jobs']; const icons = ['help', 'undo', 'again', 'hear', 'jobs']; const cls = ['primary', 'second', 'second', 'second', 'second'];
  const cluster = names.map((n, i) => { const b = button(() => ({ 0: help, 1: undo, 2: again, 3: repeat, 4: toJobs })[i](), { icon: icons[i], label: n, cls: `${cls[i]} cl`, size: 84, aria: n, name: ['help', 'undo', 'again', 'hear', 'jobs'][i], repeat: i === 1 }); root.appendChild(b); return b; });
  let curText = job.intro; let curWho = 'narrator';
  function say(text, who = 'narrator', speak = true) { curText = text; curWho = who; pl.set(text, who); if (speak) app.say(text, who); }
  function repeat() { app.say(curText, curWho); }
  function fbText(t, key = t) { const now = performance.now(); pl.set(t, 'narrator'); curText = t; curWho = 'narrator'; if (now - lastFb > 20000 && key !== lastFbKey) { lastFb = now; lastFbKey = key; app.say(t); } }
  function fb(key) { const t = FEEDBACK[key]; if (t) fbText(t, key); }
  const windSaid = new Set(); let chimeT = 0;
  /** What the material says about the board she has just made (2.6): spoken at most once every 20 seconds. */
  function feedbackAfter(r, prev) {
    if (R.solved(setup, pieces)) return; const p = pieces;
    switch (job.kind) {
      case 'seesaw': { const T = RSEE.torque(setup, p); if (RSEE.count(p) > 0 && T !== 0) fb(T < 0 ? 'seesaw-down' : 'seesaw-up'); break; }
      case 'lift': { if (p.units.length) { const inf = liftInfo(setup, p); fb(!inf.lifts ? 'lift-none' : 'lift-low'); } break; }
      case 'barrow': { if (Object.values(p.slots).every((x) => x !== null) && barrowForce(setup, p) > setup.strength) fb('barrow-down'); break; }
      case 'chime': { clearTimeout(chimeT); chimeT = setTimeout(() => { if (destroyed || solved) return; const info = chimeInfo(setup, pieces); if (Object.values(info).some((x) => x.left > 0 && x.right > 0 && x.torque !== 0)) fb('chime-lean'); }, 2000); break; }
      case 'recount': { if (r.counted && p.board - prev.board > 0 && p.board - prev.board < 10) fb('recount-short'); break; }
      case 'wind': { if (p.bales.length >= setup.bales) for (const w of setup.winds) { if (windSaid.has(w)) continue; const a = setup.animals.find((x) => !isCalm(p.bales, x.c, x.r, w)); if (a) { windSaid.add(w); fbText(`${WIND_NAMES[a.id] || a.id} ${a.id === 'hens' ? 'are' : 'is'} in the wind.`.replace('A hen is', 'A hen is'), `wind-${w}`); break; } } break; }
      default: break;
    }
  }

  // ---- persistence ----------------------------------------------------------------------------------------------
  const persist = () => app.update((s) => { s.board = { id, pieces }; s.at = { ...s.at, screen: 'puzzle', chapter: ch, job: id, beat: 'puzzle', line: 0 }; });

  // ---- the board ------------------------------------------------------------------------------------------------
  const env = { ws: null, app, land: L.land, setup, job, rules: R, get: () => pieces, act: (g) => act(g), say, fb };
  function size() { return board ? [board.w, board.h] : [1000, 400]; }
  function buildBoard() {
    wsHolder.textContent = ''; pointer?.destroy(); board?.destroy?.();
    L = app.L; env.land = L.land;
    ws = document.createElement('div'); ws.className = 'ws'; wsHolder.appendChild(ws); env.ws = ws;
    board = BOARDS[job.kind](env); const [uw, uh] = [board.w, board.h]; wsInfo = board.full ? { x: 0, y: 0, s: 1, w: L.w, h: L.h } : L.ws(uw, uh);
    ws.style.cssText = `position:absolute;left:${wsInfo.x}px;top:${wsInfo.y}px;width:${uw}px;height:${uh}px;transform:scale(${wsInfo.s});transform-origin:0 0;`;
    ws.appendChild(board.root); board.scale = () => wsInfo.s;
    // the place of the job, drawn in the board's own units behind everything the board holds
    const sp = board.full ? null : settingSprite(id, uw, uh); if (sp) { const se = spriteEl(sp, uw, uh); se.style.cssText += 'position:absolute;left:0;top:0;pointer-events:none;z-index:0;'; board.root.insertBefore(se, board.root.firstChild); board.root.querySelectorAll('.loft').forEach((n) => { n.style.display = 'none'; }); board.root.querySelectorAll('.ut').forEach((n) => { if (n.textContent === 'LOFT') n.style.display = 'none'; }); }
    board.busy = () => app.busy || solved; board.act = env.act;
    board.render(pieces); pointer = createPointer(wsHolder, board, { reduced });
    if (wsInfo.s < 1) ws.querySelectorAll('.btn').forEach((b) => { const w = parseFloat(b.style.getPropertyValue('--bw')) || 84; const h = parseFloat(b.style.getPropertyValue('--bh')) || 84; const k = Math.max(1, 64 / (Math.min(w, h) * wsInfo.s), Math.min(1.4, 15.4 / (15 * wsInfo.s))); if (k > 1.02) { b.style.transform = `scale(${k.toFixed(3)})`; b.style.transformOrigin = '50% 50%'; } });
    ws.style.touchAction = 'none';
    // no label on a board is smaller than 15 px on the glass, whatever the board is scaled to
    textObs?.disconnect(); let raf = 0;
    const fixText = () => { raf = 0; const need = 15.4 / wsInfo.s; ws.querySelectorAll('*').forEach((e) => { if (e.children.length || !e.textContent.trim() || e.closest('.btn') || e.dataset.fz) return; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs && fs < need - 0.3) { e.style.fontSize = `${need.toFixed(1)}px`; e.dataset.fz = '1'; } }); };
    textObs = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(fixText); }); textObs.observe(ws, { childList: true, subtree: true, characterData: false }); fixText();
  }
  function layoutHud() {
    L = app.L; place(home, L.home); home.style.setProperty('--bw', `${L.home.w}px`); home.style.setProperty('--bh', `${L.home.h}px`);
    pl.style.cssText += `left:${L.plate.x}px;top:${L.plate.y}px;width:${L.plate.w}px;min-height:${L.plate.h - (L.phone ? 0 : 0)}px;${L.phone ? 'font-size:24px;' : ''}`;
    cluster.forEach((b, i) => { const r = L.cluster[i]; b.style.position = 'absolute'; b.style.left = `${r.x}px`; b.style.top = `${r.y}px`; b.style.setProperty('--bw', `${r.w}px`); b.style.setProperty('--bh', `${r.h}px`); });
    // Audrey on the back edge of the work ground, Biscuit bottom left
    if (audrey) audrey.el.remove(); audrey = null; life?.stop(); if (L.aud && (job.kind !== 'trail' || L.land)) { audrey = makePuppet('audrey', L.aud.h, { pose: 'idle' }); audrey.el.style.left = `${L.aud.x}px`; audrey.el.style.top = `${L.aud.feet - L.aud.h}px`; audrey.el.style.zIndex = '9'; root.appendChild(audrey.el); life = puppetLife(audrey); }
    if (biscuit) biscuit.remove(); biscuit = null; if (!(job.kind === 'trail' && L.phone)) biscuit = animalEl('biscuit', L.pbis.h, 'idle'); if (biscuit) { biscuit.style.left = `${L.pbis.x}px`; biscuit.style.top = `${L.pbis.y}px`; biscuit.style.zIndex = '9'; root.appendChild(biscuit); }
  }
  async function scenery() { const info = { name: scene, mode: 'puzzle' }; if (wsInfo && board && !board.full) { info.board = { x: wsInfo.x, y: wsInfo.y, w: wsInfo.w, h: wsInfo.h }; info.extra = `b${Math.round(wsInfo.x)},${Math.round(wsInfo.y)},${Math.round(wsInfo.w)},${Math.round(wsInfo.h)}`; } if (scene === 'night-sky') { skyRot = [270, 180][Math.min(pieces.sky || 0, 1)]; info.rot = skyRot; info.extra = `rot${skyRot}`; } await app.setScene(info); }
  layoutHud(); buildBoard(); scenery(); say(job.intro);
  if (job.kind === 'trail') pl.set(job.intro);
  app.at({ screen: 'puzzle', chapter: ch, job: id, beat: 'puzzle', line: 0 });
  if (!solved && !saved) persist(); // opening a job saves it, so Continue lands on the board

  // ---- moves ------------------------------------------------------------------------------------------------------
  let ev = null;
  function act(g) {
    if (solved || destroyed) return null;
    const r = R.apply(setup, pieces, g); if (!r) return null;
    if (r.refused) { if (r.fb === 'rails-long' && ch === 1) app.update((s) => { if (!s.seen.mid.includes('tl1')) s.seen.mid.push('tl1'); }); fb(r.fb); app.sfx('refuse'); if (r.p !== pieces && r.p) { pieces = r.p; persist(); board.render(pieces); } board.onRefuse?.(g, r); audrey?.setPose?.('think'); setTimeout(() => audrey?.setPose?.('idle'), 1400); return r; }
    history.push(pieces); if (history.length > 60) history.shift(); pieces = r.p; rung = 0; wiggles = 0; clearRings(); idleT = performance.now();
    persist(); board.render(pieces, r); board.onResult?.(r, pieces); app.sfx(g.kind === 'press' ? 'tok' : 'snap'); feedbackAfter(r, history.at(-1));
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
    else { say('Watch Biscuit. He shows the move.', 'narrator'); showMe(g, gs); }
    biscuitWag();
  }
  function biscuitWag(ms = 1600) { biscuit?.classList.add('wag'); setTimeout(() => biscuit?.classList.remove('wag'), ms); }
  function showMe(g, gs) {
    if (!g) return; const after = (() => { const r = R.apply(setup, pieces, g); return r && !r.refused ? R.solved(setup, r.p) : false; })();
    const last = g.kind !== 'drag' || after;
    ringAt(ptEl(g.from)); if (g.to) ringAt(ptEl(g.to)); biscuit?.classList.add('trot');
    setTimeout(() => biscuit?.classList.remove('trot'), 1300);
    if (!last) setTimeout(() => { if (!destroyed && !solved) { act(g); rung = 3; } }, 1100);
    else { say('Now you do it. Biscuit points his nose.', 'narrator', false); }
  }
  const quiet = setInterval(() => { if (destroyed || solved || app.busy) return; if (performance.now() - idleT > 25000 && wiggles < 3) { wiggles++; idleT = performance.now() - 25000 + 45000 - 25000 + 0; biscuitWag(); } }, 2500);
  idleT = performance.now(); root.addEventListener('pointerdown', () => { idleT = performance.now(); });

  // ---- the done moment -----------------------------------------------------------------------------------------
  function finish() {
    solved = true; app.busyFor(1900); clearRings(); audrey?.setPose?.('glad'); audrey?.setFace?.('glad'); biscuit?.classList.add('wag');
    app.update((s) => { if (!s.done.includes(id)) s.done.push(id); s.board = null; });
    // The finished picture stays clear: a small carved seal in the sky corner, and later the two buttons replace the working buttons in their place.
    setTimeout(() => { if (destroyed) return; const sz = L.phone ? 60 : 92; const x = L.phone ? L.w - 12 - L.safe.r - sz : L.w - 24 - L.safe.r - sz; const y = L.phone ? L.plate.y + L.plate.h + 4 : L.plate.y + L.plate.h + 12;
      const m = div('seal', root, `position:absolute;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;z-index:30;`); m.appendChild(markEl(id, sz, C.paper)); app.sfx('done'); say(job.done, 'narrator'); wsHolder.classList.add('lit'); }, 500);
    setTimeout(() => { if (destroyed) return; const nx = nextJobAfter(ch, id, app.state); const c0 = L.cluster[0]; const full = L.cluster[4].x + L.cluster[4].w - c0.x; const hh = c0.h;
      cluster.forEach((b) => { b.style.transition = 'opacity .25s'; b.style.opacity = '0'; b.style.pointerEvents = 'none'; setTimeout(() => { b.style.display = 'none'; }, 260); });
      const mk = (label, icon, fn, x, w, name, cls = 'primary') => { const b = button(fn, { icon, label, cls, size: hh, w, h: hh, name }); b.style.position = 'absolute'; b.style.left = `${x}px`; b.style.top = `${c0.y}px`; b.style.zIndex = '32'; b.classList.add('slide'); root.appendChild(b); return b; };
      if (nx) { const w2 = Math.floor((full - L.gap) / 2); mk('Next job', 'next', () => afterJob(app, ch, id, true), c0.x, w2, 'jobs-next'); mk('Job board', 'jobs', () => afterJob(app, ch, id, false), c0.x + w2 + L.gap, w2, 'job-board', 'second'); }
      else { const fw = Math.min(full, 360); mk('Finish the chapter', 'next', () => afterJob(app, ch, id, false, true), c0.x + full - fw, fw, 'finish'); }
      app.busy = false; }, 2000);
  }
  if (solved) { app.update((s) => { s.board = null; }); }

  // ---- the test hook ----------------------------------------------------------------------------------------------
  const centre = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const s = app.stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  app.hooks = { point: (ref) => centre(ptEl(ref)), next: () => (solved ? [] : R.next(setup, pieces)), solution: () => R.solution(setup, job.solution), pieces: () => pieces, solved: () => solved, selected: () => pointer?.selected || null, hint: () => rung, puzzleId: id, lineText: () => curText };
  return {
    destroy() { destroyed = true; textObs?.disconnect(); clearInterval(quiet); clearTimeout(act.t); clearTimeout(chimeT); pointer?.destroy(); life?.stop(); board?.destroy?.(); },
    resize() { layoutHud(); buildBoard(); scenery(); },
    fonts() { buildBoard(); },
  };
}
export { clamp };
