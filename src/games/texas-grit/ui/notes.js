// Ranch Notes (an open notebook, only what she has found) and the Grown-ups note (a printed leaflet).
import { PUZZLES, CHAPTERS } from '../data/puzzles.js';
import { LINES } from '../story.js';
import { CHAPTER_STORY } from '../story.js';
import { button, plate, place, div } from './hud.js';
import { markEl } from '../art/marks.js';
import { iconSvg } from '../art/icons.js';
import { C } from '../art/ink.js';
import { VOICE_CREDIT } from '../../../sound.js';

export function notesItems(s) { const out = []; for (let ch = 1; ch <= 5; ch++) { for (const id of CHAPTER_STORY[ch].notice) if (s.seen.notice.includes(id)) out.push({ icon: ch === 2 ? 'sun' : ch === 3 ? 'leaf' : ch === 4 ? 'frost' : 'bluebonnet', text: LINES[id].text }); for (const j of CHAPTERS[ch - 1].puzzles) if (s.done.includes(j)) out.push({ mark: j, text: PUZZLES[j].fact, title: PUZZLES[j].title }); } return out; }

export function notesScreen(app, { back = 'ranch', rback = 'title', chapter = 1 }) {
  const root = div('screen notes', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'notes', mode: 'story' }); const items = notesItems(app.state); let page = 0;
  const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const bk = button(() => { app.cancelSpeech(); if (back === 'ranch') app.go('ranch', { back: rback, chapter }); else if (back === 'jobs') import('../flow.js').then((f) => f.showJobs(app, chapter)); else app.go('title'); }, { icon: 'back', label: 'Back', cls: 'primary', size: 84, name: 'back' }); root.appendChild(bk);
  const prev = button(() => turn(-1), { icon: 'back', label: 'Page', cls: 'second', size: 84, name: 'page-back' }); const next = button(() => turn(1), { icon: 'next', label: 'Page', cls: 'second', size: 84, name: 'page-next' }); root.append(prev, next);
  const sheet = div('sheet', root, 'position:absolute;z-index:6;');
  const per = () => (app.L.land ? 3 : 3); const spread = () => (app.L.land ? 2 : 1);
  function turn(d) { const n = Math.max(1, Math.ceil(items.length / (per() * spread()))); const np = Math.max(0, Math.min(n - 1, page + d)); if (np === page) return; page = np; sheet.classList.remove('flip'); void sheet.offsetWidth; sheet.classList.add('flip'); render(); app.sfx('rustle'); }
  function render() {
    const L = app.L; sheet.textContent = ''; const land = L.land; const x = land ? L.w * 0.07 : L.w * 0.08; const y = L.h * (land ? 0.14 : 0.1); const w = L.w - 2 * x; const h = L.h * (land ? 0.74 : 0.74) - (land ? 0 : 0);
    sheet.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:6;display:flex;gap:${land ? Math.round(w * 0.02) : 0}px;padding:0 ${land ? w * 0.02 : 8}px;`;
    const n = per() * spread(); const slice = items.slice(page * n, page * n + n);
    if (!items.length) { const t = document.createElement('div'); t.className = 'ncard empty'; t.textContent = 'Notes appear here as you find them.'; t.style.cssText = 'margin:auto;font:400 28px var(--text);color:var(--night);text-align:center;width:70%;'; sheet.appendChild(t); }
    // the notes are shared out over the two pages so neither page is left bare; the first page carries the title of the notebook
    const half = spread() === 2 ? Math.ceil(slice.length / 2) : slice.length; const parts = spread() === 2 ? [slice.slice(0, half), slice.slice(half)] : [slice];
    parts.forEach((list, pg) => { const col = div('npage', sheet, 'flex:1;display:flex;flex-direction:column;gap:14px;padding:10px 12px;min-width:0;');
      if (pg === 0) { const hd = div('nhead', col, 'flex:none;font:400 34px/1 var(--display);color:var(--orange);padding:2px 4px 4px;border-bottom:4px solid var(--night);display:flex;align-items:center;gap:12px;'); hd.innerHTML = '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M20 2 L25 15 L38 15 L28 24 L32 37 L20 29 L8 37 L12 24 L2 15 L15 15Z" fill="#14173F"/><path d="M20 9 L23 17 L31 17 L25 22 L27 30 L20 25 L13 30 L15 22 L9 17 L17 17Z" fill="#F2C85B"/></svg><span>Ranch Notes</span>'; }
      list.forEach((it) => { const card = div('ncard', col, 'flex:0 0 auto;min-height:112px;display:flex;align-items:center;gap:14px;border:4px solid var(--night);background:rgba(247,241,227,.98);padding:10px 12px;box-shadow:5px 5px 0 var(--night);'); const ic = div('nicon', card, 'flex:none;width:88px;height:88px;display:grid;place-items:center;background:var(--mint);border:4px solid var(--night);box-shadow:3px 3px 0 var(--night);'); if (it.mark) ic.appendChild(markEl(it.mark, 70, C.orange)); else ic.innerHTML = `<div style="width:62px;height:62px">${iconSvg(it.icon, { ink: C.night, accent: C.turq })}</div>`; const tx = div('ntext', card, 'flex:1;min-width:0;font:400 24px/1.2 var(--text);color:var(--night);'); tx.textContent = it.text; const hb = button(() => app.say(it.text), { icon: 'hear', size: 64, cls: 'second', aria: 'Hear this note', name: 'hear-note' }); hb.style.setProperty('--bw', '64px'); hb.style.setProperty('--bh', '64px'); hb.style.flex = 'none'; card.appendChild(hb); }); });
    const pages = Math.max(1, Math.ceil(items.length / n)); prev.style.visibility = page > 0 ? 'visible' : 'hidden'; next.style.visibility = page < pages - 1 ? 'visible' : 'hidden';
  }
  function layout() { const L = app.L; place(home, L.home); const y = L.h - 20 - L.safe.b - 84; place(bk, { x: L.w - 16 - L.safe.r - 84, y }); place(prev, { x: L.w / 2 - 96, y }); place(next, { x: L.w / 2 + 12, y }); render(); }
  layout(); app.hooks = { point: () => null, solved: () => false, lineText: () => `${items.length} notes` };
  return { destroy() {}, resize() { layout(); } };
}

export const GROWNUPS = [
  { h: 'What this teaches', t: 'Texas Grit is one year on a ranch. Audrey measures in feet and yards, builds numbers from tens and ones, and counts honestly. She meets the lever, the pulley and the wheel and axle by trying them, and finds that a long lever or more ropes makes a load easier but costs distance. She reads the wind, finds north from the Big Dipper and follows directions in compass words. There is no score and no timer: a job is finished when the thing itself works.' },
  { h: 'One question to talk about', t: 'Audrey wrote 59 on the slip, not 60. What made that hard, and why was it better?' },
  { h: 'One thing to do away from the screen', t: 'Make a seesaw from a long board and a log. Sit a small child far from the middle and a bigger one close in, and find where it balances. Or, on a clear night, find the Big Dipper and measure five gaps between its two pointer stars to find Polaris, the North Star.' },
  { h: 'Good to know', t: 'The game ignores friction and the weight of planks and ropes, so the numbers come out whole. Rails are in feet; weights are in bales. Voice and Sound can be switched off from the title. Everything stays on this device.' },
  { h: 'Credits', t: `Story, art, puzzles and code by the Sparkle Games studio. Fonts: Rye by Sorkin Type and Andika by SIL International, under the SIL Open Font License. Voice: ${VOICE_CREDIT}` },
];
export function grownupsScreen(app, { back = 'title' }) {
  const root = div('screen grownups', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'spring-pen', mode: 'story' }); const shade = div('shade', root, 'position:absolute;inset:0;background:rgba(11,13,43,.45);z-index:1;');
  const card = div('leaflet', root, 'position:absolute;z-index:5;background:var(--paper);color:var(--night);border:6px solid var(--night);box-shadow:8px 8px 0 #000;padding:22px 24px 22px 24px;overflow:hidden;outline:3px solid var(--rust);outline-offset:-14px;'); card.innerHTML = '<div class="inner"></div>';
  const close = button(() => { app.cancelSpeech(); app.go(back); }, { icon: 'done', label: 'Close', cls: 'primary', size: 84, name: 'close' }); root.appendChild(close);
  const prev = button(() => go(-1), { icon: 'back', label: 'Back', cls: 'second', size: 84, name: 'page-back' }); const next = button(() => go(1), { icon: 'next', label: 'Next', cls: 'second', size: 84, name: 'page-next' }); root.append(prev, next);
  const PAGES = app.L.phone ? [[0], [1, 2], [3], [4]] : [[0, 1], [2, 3], [4]]; let pg = 0;
  function go(d) { pg = Math.max(0, Math.min(PAGES.length - 1, pg + d)); render(); }
  // a printed ranch notice: a banner, then sections each with a small cut-out picture
  const GLYPH = [
    '<svg viewBox="0 0 84 84" width="76" height="76"><path d="M42 40 L58 70 L26 70Z" fill="#14173F"/><path d="M42 47 L52 66 L32 66Z" fill="#DDA03A"/><path d="M8 44 L76 30" stroke="#14173F" stroke-width="11" stroke-linecap="round"/><path d="M8 44 L76 30" stroke="#B7822E" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="32" r="12" fill="#14173F"/><circle cx="14" cy="32" r="8" fill="#C9531C"/><circle cx="72" cy="16" r="7" fill="#14173F"/><circle cx="72" cy="16" r="4" fill="#19A9A3"/></svg>',
    '<svg viewBox="0 0 84 84" width="76" height="76"><path d="M10 12 H74 V54 H46 L30 72 V54 H10Z" fill="#14173F"/><path d="M15 17 H69 V49 H42 L34 58 V49 H15Z" fill="#F7F1E3"/><path d="M42 24 L45 32 L54 32 L47 37 L50 46 L42 41 L34 46 L37 37 L30 32 L39 32Z" fill="#C9531C"/></svg>',
    '<svg viewBox="0 0 84 84" width="76" height="76"><circle cx="40" cy="44" r="30" fill="#14173F"/><circle cx="40" cy="44" r="24" fill="#DDA03A"/><circle cx="40" cy="44" r="10" fill="#14173F"/><path d="M40 20 V30 M40 58 V68 M16 44 H26 M54 44 H64" stroke="#14173F" stroke-width="4"/><rect x="56" y="58" width="24" height="12" fill="#14173F"/><rect x="59" y="61" width="18" height="6" fill="#F7F1E3"/></svg>',
    '<svg viewBox="0 0 84 84" width="76" height="76"><circle cx="42" cy="42" r="32" fill="#14173F"/><circle cx="42" cy="42" r="26" fill="#19A9A3"/><rect x="37" y="36" width="10" height="26" fill="#F7F1E3"/><circle cx="42" cy="27" r="6" fill="#F7F1E3"/></svg>',
    '<svg viewBox="0 0 84 84" width="76" height="76"><path d="M42 6 L51 30 L78 32 L56 48 L64 74 L42 58 L20 74 L28 48 L6 32 L33 30Z" fill="#14173F"/><path d="M42 16 L48 33 L66 35 L52 46 L57 63 L42 53 L27 63 L32 46 L18 35 L36 33Z" fill="#F2C85B"/></svg>'];
  function render() { const inner = card.firstChild; inner.textContent = ''; const ph = app.L.phone;
    const ban = div('gban', inner, `position:relative;margin:-22px -24px 14px;background:var(--night);color:var(--paper);padding:${ph ? 6 : 10}px 20px;display:flex;align-items:center;gap:14px;border-bottom:5px solid var(--rust);`); ban.innerHTML = `<svg viewBox="0 0 40 40" width="30" height="30"><path d="M20 2 L25 15 L38 15 L28 24 L32 37 L20 29 L8 37 L12 24 L2 15 L15 15Z" fill="#F2C85B"/></svg><span style="font:400 ${ph ? 24 : 34}px/1 var(--display);letter-spacing:1px;white-space:nowrap">For grown-ups</span><span style="margin-left:auto;font:700 17px/1 var(--text);color:#F2C85B;${ph ? 'display:none;' : ''}">Notice ${pg + 1} of ${PAGES.length}</span>`;
    for (const k of PAGES[pg]) { const sec = div('gsec', inner, `margin-bottom:12px;position:relative;padding:0 ${ph ? 0 : 76}px 0 ${ph ? 0 : 96}px;min-height:${ph ? 70 : 86}px;`); if (!ph) { const g = div('gg', sec, 'position:absolute;left:0;top:2px;width:84px;height:84px;background:var(--mint);border:4px solid var(--night);box-shadow:4px 4px 0 var(--night);display:grid;place-items:center;'); g.innerHTML = GLYPH[k]; }
      const h = div('gh', sec, `font:400 ${ph ? 26 : 28}px/1.1 var(--display);color:var(--orange);margin-bottom:4px;`); h.textContent = GROWNUPS[k].h; const p = div('gp', sec, 'font:400 22px/1.3 var(--text);'); p.textContent = GROWNUPS[k].t;
      const hb = button(() => app.say(GROWNUPS[k].t), { icon: 'hear', size: 64, cls: 'second', aria: `Hear: ${GROWNUPS[k].h}`, name: 'hear-note' }); hb.style.setProperty('--bw', '64px'); hb.style.setProperty('--bh', '64px'); if (ph) { sec.setAttribute('role', 'button'); sec.tabIndex = 0; sec.setAttribute('aria-label', `Hear: ${GROWNUPS[k].h}`); sec.dataset.btn = 'hear-note'; sec.style.cursor = 'pointer'; sec.addEventListener('click', () => app.say(GROWNUPS[k].t)); h.innerHTML += ' <svg viewBox="0 0 24 24" width="24" height="24" style="vertical-align:-3px"><path d="M3 9 H8 L14 4 V20 L8 15 H3Z" fill="#14173F"/><path d="M17 8 Q20 12 17 16" stroke="#14173F" stroke-width="2.4" fill="none"/></svg>'; } else { hb.style.cssText += 'position:absolute;right:0;top:0;'; sec.appendChild(hb); } }
    prev.style.visibility = pg === 0 ? 'hidden' : 'visible'; next.style.visibility = pg === PAGES.length - 1 ? 'hidden' : 'visible'; }
  function layout() { const L = app.L; const w = Math.min(L.w - 40 - L.safe.l - L.safe.r, 860); const h = L.phone ? L.h - 84 - 104 - L.safe.t - L.safe.b : L.h - 130 - 120 - L.safe.t - L.safe.b; card.style.cssText += `left:${(L.w - w) / 2}px;top:${(L.phone ? 84 : 96) + L.safe.t}px;width:${w}px;height:${Math.max(300, h)}px;`; const y = L.h - 20 - L.safe.b - 84; place(close, { x: L.w - 16 - L.safe.r - 84, y }); place(prev, { x: L.w / 2 - 96, y }); place(next, { x: L.w / 2 + 12, y }); }
  layout(); render(); app.hooks = { point: () => null, solved: () => false, lineText: () => 'For grown-ups' };
  return { destroy() {}, resize() { layout(); render(); } };
}
