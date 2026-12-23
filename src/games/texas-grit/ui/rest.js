// The Resting Scene and the Ranch: the same picture of everything she has made, at any hour she likes.
import { button, plate, place, div } from './hud.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { PUZZLES } from '../data/puzzles.js';
import { LINES, REST_LINE, CHAPTER_TITLES, EPILOGUE } from '../story.js';
import { startChapter, playBeat } from '../flow.js';
import { thingsOf, THINGS, brandName } from '../art/ranch-scene.js';
import { view, toStage } from '../art/scenes.js';
import { NEEDS, SUPPLIES, SEASON_OF, HOUR_OF } from '../data/needs.js';
import { HOUR_LIST } from '../art/world.js';
import { puppetLife } from './puppets.js';
import { iconSvg } from '../art/icons.js';

const SEASON_ICON = { spring: ['bluebonnet', 'Spring'], summer: ['sun', 'Summer'], fall: ['leaf', 'Fall'], winter: ['frost', 'Winter'] };
const dataOf = (s) => ({ done: [...s.done], brand: { ...s.brand }, seeds: s.seeds.map((p) => [...p]), choices: { ...s.choices } });
export const sceneSpec = (app, hourIdx, season, bloom = false) => { const s = app.state; const extra = `${s.done.join(',')}|${s.brand.letter}${s.brand.mod}|${s.seeds.length}|${hourIdx}|${season}|${bloom ? 'bloom' : ''}`; return { name: 'ranch', mode: 'rest', hourIdx, hour: HOUR_LIST[hourIdx], season, extra, bloom, data: dataOf(s) }; };
export function animalSpots(done, land = true, phone = false) { const has = (id) => done.includes(id); if (phone) return { pickle: [0.1, 0.72], pearl: has('two-gaps') ? [0.2, 0.75] : [0.2, 0.78], hens: [0.17, 0.8], button: [0.27, 0.68] }; return land ? { pickle: [0.09, 0.8], pearl: has('two-gaps') ? [0.22, 0.78] : [0.35, 0.84], hens: [0.29, 0.86], button: [0.3, 0.75] } : { pickle: [0.1, 0.78], pearl: has('two-gaps') ? [0.2, 0.84] : [0.2, 0.86], hens: [0.24, 0.9], button: [0.22, 0.73] }; }

function ranchCommon(app, root, { mode, chapter, back }) {
  const s = app.state; const season0 = SEASON_OF[Math.min(6, Math.max(1, chapter))]; const hour0 = mode === 'rest' ? HOUR_OF[Math.min(6, chapter)] : s.view.hour; let hourIdx = mode === 'rest' ? hour0 : s.view.hour; let season = mode === 'rest' ? season0 : s.view.season;
  const seasonsOpen = ['spring', 'summer', 'fall', 'winter'].filter((x, i) => s.chapter >= [1, 2, 3, 4][i] || (x === 'winter' && s.chapter >= 4));
  if (!seasonsOpen.includes(season)) season = seasonsOpen[0];
  const ui = { hourIdx, season, els: [], figs: [], bloom: mode === 'rest' && chapter >= 6 };
  function scene() { app.setScene(sceneSpec(app, ui.hourIdx, ui.season, ui.bloom)); }
  return { ui, scene, seasonsOpen };
}

export function restScreen(app, { chapter }) {
  const root = div('screen rest', app.ui, 'position:absolute;inset:0;'); const epi = chapter >= 6; const s = app.state; const { ui, scene } = ranchCommon(app, root, { mode: 'rest', chapter });
  scene(); app.at({ screen: epi ? 'epilogue' : 'rest', chapter, beat: 'rest', line: 0 });
  const L0 = app.L; const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const text = epi ? LINES['E.17'].text : LINES[REST_LINE[chapter]].text; const pl = plate({ who: 'narrator', text, hear: () => app.say(text) }); root.appendChild(pl);
  const defs = [['Stay and look', 'stay', 'stay', () => { app.cancelSpeech(); app.go('ranch', { back: 'rest', chapter }); }]];
  if (!epi) defs.push([chapter === 5 ? 'Spring again' : 'Next chapter', 'next', 'next-chapter', () => { app.cancelSpeech(); if (chapter === 5) playBeat(app, 5, 'epilogue', 0); else startChapter(app, chapter + 1); }]); else defs.push(['Title', 'title', 'title', () => app.go('title')]);
  defs.push(['Free play', 'free', 'free', () => { app.cancelSpeech(); app.go('print', { back: 'rest', chapter }); }]);
  const btns = defs.map(([label, icon, name, fn]) => { const b = button(fn, { icon, label, cls: 'primary', w: 150, h: 100, name, aria: label }); b.style.setProperty('--bw', 'var(--rw, 150px)'); root.appendChild(b); return b; });
  let aud = null; let bis = null; let life = null; const animals = [];
  function layout() {
    const L = app.L; place(home, L.home); pl.style.cssText += `left:${L.plate.x}px;top:${L.plate.y}px;width:${L.plate.w}px;`;
    const w = L.phone ? Math.floor((L.w - 32 - 16) / 3) : 150; const gap = L.phone ? 8 : 20; const total = 3 * w + 2 * gap; btns.forEach((b, k) => { b.style.setProperty('--bw', `${w}px`); b.style.cssText += `position:absolute;left:${(L.w - total) / 2 + k * (w + gap)}px;top:${L.h - 24 - 100 - L.safe.b}px;`; });
    root.querySelectorAll('.fig').forEach((n) => n.remove()); life?.stop(); const v = view(L.w, L.h); const feet = (f) => toStage(v, f[0] * v.dw, f[1] * v.dh);
    // Audrey stands in the middle of the front, just above the three buttons, with Biscuit asleep at her feet
    const audH = Math.round(L.h * (L.phone ? 0.2 : 0.3)); const ax = L.w / 2; const ay = L.h - 24 - 100 - 6 - L.safe.b; aud = makePuppet('audrey', audH, { pose: 'idle', face: 'idle' }); aud.el.classList.add('fig'); aud.el.style.left = `${ax - audH * 0.46}px`; aud.el.style.top = `${ay - audH}px`; aud.el.style.zIndex = '8'; root.appendChild(aud.el); life = puppetLife(aud);
    bis = animalEl('biscuit', Math.round(audH * 0.34), 'sleep'); bis.classList.add('fig'); bis.style.left = `${ax + audH * 0.36}px`; bis.style.top = `${ay - bis.h}px`; bis.style.zIndex = '9'; root.appendChild(bis);
    const spots = animalSpots(s.done, L.land, L.phone); for (const [id, kind, hh] of [['pickle', 'pickle', 0.16], ['pearl', 'pearl', 0.12], ['button', 'button', 0.13]]) { const [x, y] = feet(spots[id]); const a = animalEl(kind, Math.round(L.h * hh), 'idle'); a.classList.add('fig'); a.style.left = `${x - a.w / 2}px`; a.style.top = `${y - a.h}px`; a.style.zIndex = '7'; root.appendChild(a); }
  }
  layout(); app.say(text); if (!epi) app.sfx('motif', { chapter }); else app.sfx('motif', { chapter: 'epilogue' });
  app.hooks = { point: () => null, solved: () => false, lineText: () => text };
  return { destroy() { life?.stop(); }, resize() { layout(); scene(); } };
}

export function ranchScreen(app, { back = 'title', chapter = 1 }) {
  const root = div('screen ranch', app.ui, 'position:absolute;inset:0;'); const s = app.state; const { ui, scene, seasonsOpen } = ranchCommon(app, root, { mode: 'ranch', chapter: s.chapter, back });
  scene(); app.at({ screen: s.at.screen });
  const L0 = app.L; const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home);
  const bk = button(() => { app.cancelSpeech(); if (back === 'rest') app.go('rest', { chapter }); else if (back === 'jobs') import('../flow.js').then((f) => f.showJobs(app, chapter)); else app.go('title'); }, { icon: 'back', label: 'Back', cls: 'primary', size: 84, name: 'back' }); root.appendChild(bk);
  const notes = button(() => app.go('notes', { back: 'ranch', rback: back, chapter }), { icon: 'notes', label: 'Notes', cls: 'second', size: 84, name: 'notes' }); const roundB = button(() => toggleRound(), { icon: 'round', label: 'Round', cls: 'second', size: 84, name: 'round' }); root.append(notes, roundB);
  const pl = plate({ who: 'narrator', text: 'Tap anything on the ranch.', hear: () => app.say(pl.txt.textContent) }); root.appendChild(pl);
  const arc = div('sunarc', root, 'position:absolute;z-index:12;'); let sun = null; const stops = []; const seasonBtns = [];
  function sunStops() { const L = app.L; const n = 6; const x0 = Math.max(130, L.plate.x + 20); const x1 = L.w - 40; return Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), L.h * 0.07 + Math.sin((i / (n - 1)) * Math.PI) * -0 + 6]); }
  function buildSun() {
    arc.textContent = ''; const L = app.L; const st = sunStops(); const yb = Math.round(L.home.y + L.home.h / 2); arc.style.cssText = `position:absolute;left:0;top:0;width:${L.w}px;height:${L.h}px;z-index:12;pointer-events:none;`;
    const tr = document.createElement('div'); tr.style.cssText = `position:absolute;left:${st[0][0] - 20}px;top:${yb - 4}px;width:${st[5][0] - st[0][0] + 40}px;height:8px;background:var(--night);border-radius:4px;opacity:.85;`; arc.appendChild(tr);
    st.forEach(([x], i) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'sunstop'; k.dataset.btn = `hour:${i}`; k.setAttribute('aria-label', ['Dawn', 'Morning', 'Noon', 'Golden hour', 'Dusk', 'Night'][i]); k.style.cssText = `position:absolute;left:${x - 32}px;top:${yb - 32}px;width:64px;height:64px;pointer-events:auto;border:0;background:none;`; k.innerHTML = `<i style="position:absolute;left:24px;top:24px;width:16px;height:16px;border-radius:50%;background:var(--paper);border:3px solid var(--night)"></i>`; k.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); setHour(i); }); arc.appendChild(k); });
    sun = document.createElement('button'); sun.type = 'button'; sun.setAttribute('aria-label', 'The sun. Slide it along the arc to change the hour.'); sun.dataset.btn = 'sun'; sun.style.cssText = `position:absolute;width:72px;height:72px;pointer-events:auto;border:0;background:none;touch-action:none;transition:left 300ms;top:${yb - 36}px;left:${st[ui.hourIdx][0] - 36}px;z-index:2;`; sun.innerHTML = '<svg viewBox="0 0 72 72" width="72" height="72"><circle cx="36" cy="36" r="26" fill="#14173F"/><circle cx="36" cy="36" r="22" fill="#F2C85B"/><circle cx="36" cy="36" r="14" fill="none" stroke="#DDA03A" stroke-width="3"/></svg>'; arc.appendChild(sun);
    let dr = false; sun.addEventListener('pointerdown', (e) => { e.preventDefault(); dr = true; sun.setPointerCapture?.(e.pointerId); sun.style.transition = 'none'; }); sun.addEventListener('pointermove', (e) => { if (!dr) return; const r = arc.getBoundingClientRect(); const x = Math.max(st[0][0], Math.min(st[5][0], e.clientX - r.left)); sun.style.left = `${x - 36}px`; }); const end = (e) => { if (!dr) return; dr = false; sun.style.transition = 'left 300ms'; const r = arc.getBoundingClientRect(); const x = e.clientX - r.left; let bi = 0; st.forEach(([sx], i) => { if (Math.abs(sx - x) < Math.abs(st[bi][0] - x)) bi = i; }); setHour(bi); }; sun.addEventListener('pointerup', end); sun.addEventListener('pointercancel', end);
  }
  function setHour(i) { if (i === ui.hourIdx) return; ui.hourIdx = i; app.update((x) => { x.view.hour = i; }); const st = sunStops(); sun.style.left = `${st[i][0] - 36}px`; app.setScene({ ...sceneSpec(app, ui.hourIdx, ui.season), steps: true }); app.sfx('tok'); }
  function buildSeasons() { seasonBtns.forEach((b) => b.remove()); seasonBtns.length = 0; const L = app.L; seasonsOpen.forEach((sn, i) => { const [ic, lab] = SEASON_ICON[sn]; const b = button(() => { ui.season = sn; app.update((x) => { x.view.season = sn; }); buildSeasons(); scene(); }, { icon: ic, label: lab, w: 88, h: 66, cls: ui.season === sn ? 'on' : 'paper', name: `season:${sn}`, aria: lab }); const row2 = L.w < 760; const bx = 16 + L.safe.l + i * (row2 ? Math.floor((L.w - 32 - L.safe.l - L.safe.r - 24) / 4) + 8 : 96); const by = L.h - 20 - L.safe.b - 84 + (row2 ? -66 - 10 : 9); b.style.cssText += `position:absolute;left:${bx}px;top:${by}px;`; root.appendChild(b); seasonBtns.push(b); }); }
  // things and animals are tappable
  const hits = []; let animalEls = {};
  function figures() {
    hits.forEach((h) => h.remove()); hits.length = 0; Object.values(animalEls).forEach((e) => e.remove()); animalEls = {}; const L = app.L; const v = view(L.w, L.h); const idx = L.land ? 0 : 1; const things = thingsOf(s.done); const spots = animalSpots(s.done, L.land, L.phone);
    const P2 = (f) => toStage(v, f[0] * v.dw, f[1] * v.dh);
    for (const id of s.done) { const t = PUZZLES[id].ranch; const th = THINGS[t === 'barn-beam' && things.includes('barn-roof') ? 'barn-roof' : t]; if (!th) continue; const [fx, fy] = th[idx]; const off = t === 'windbreak-ring' ? [0.14, 0] : t === 'barn-beam' && things.includes('barn-roof') ? [0, 0.1] : [0, 0]; const [x, y] = P2([fx + off[0], fy + off[1]]); const sz = Math.max(76, Math.min(150, th[idx][2] * L.w * 0.5)); const b = document.createElement('button'); b.type = 'button'; b.className = 'thing'; b.dataset.btn = `thing:${t}`; b.setAttribute('aria-label', `${PUZZLES[id].title}. ${PUZZLES[id].fact}`); b.style.cssText = `position:absolute;left:${x - sz / 2}px;top:${y - sz * 0.9}px;width:${sz}px;height:${sz}px;z-index:14;border:0;background:none;`; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); say(PUZZLES[id].fact); app.sfx('tok'); }); root.appendChild(b); hits.push(b); }
    const mk = (id, kind, hh) => { const [x, y] = P2(spots[id]); const a = animalEl(kind, Math.round(L.h * hh), 'idle'); a.style.left = `${x - a.w / 2}px`; a.style.top = `${y - a.h}px`; a.style.zIndex = '13'; a.style.pointerEvents = 'none'; root.appendChild(a); animalEls[id] = a; const ah = document.createElement('button'); ah.type = 'button'; ah.className = 'ahit'; ah.dataset.btn = `animal:${id}`; ah.setAttribute('aria-label', ({ pickle: 'Pickle the mule', pearl: 'Pearl the goat', button: 'Button the calf', hens: 'The hens' })[id] || id); const hw = Math.max(64, a.w * 0.6); const hh2 = Math.max(64, a.h * 0.7); ah.style.cssText = `position:absolute;left:${x - hw / 2}px;top:${y - hh2}px;width:${hw}px;height:${hh2}px;z-index:15;border:0;background:none;`; ah.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); onAnimal(id, a); }); root.appendChild(ah); hits.push(ah); };
    mk('pickle', 'pickle', 0.17); mk('pearl', 'pearl', 0.14); mk('button', 'button', 0.15); mk('hens', 'hen', 0.1);
    const bis = animalEl('biscuit', Math.round(L.h * 0.1), 'idle'); bis.style.left = `${L.w / 2 + Math.round(L.h * 0.12)}px`; bis.style.top = `${L.h - 20 - L.safe.b - 84 - (L.phone ? 76 : 10) - bis.h}px`; bis.style.zIndex = '10'; root.appendChild(bis); hits.push(bis);
    const rowY = L.h - 20 - L.safe.b - 84; const audH = Math.round(L.h * (L.phone ? 0.2 : 0.27)); const aud = makePuppet('audrey', audH, { pose: 'idle' }); aud.el.style.left = `${L.w / 2 - audH * 0.46}px`; aud.el.style.top = `${rowY - (L.phone ? 76 : 10) - audH}px`; aud.el.style.zIndex = '9'; root.appendChild(aud.el); hits.push(aud.el);
    const sg = s.done.length ? (() => { const [x, y] = P2(THINGS.sign[idx]); const b = document.createElement('button'); b.type = 'button'; b.className = 'thing'; b.dataset.btn = 'thing:sign'; b.setAttribute('aria-label', `The gate sign. ${brandName(s.brand)}`); b.style.cssText = `position:absolute;left:${x - 50}px;top:${y - 120}px;width:100px;height:100px;z-index:11;border:0;background:none;`; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); say(`${brandName(s.brand)}.`); }); root.appendChild(b); hits.push(b); return b; })() : null; void sg;
  }
  function say(t) { pl.set(t, 'narrator'); app.say(t); }
  const SOUND = { pickle: 'snort', pearl: 'bleat', hens: 'cluck', button: 'low' };
  function onAnimal(id, a) { if (round.on) return giveTo(id, a); app.sfx(SOUND[id] || 'tok'); a.setPose('glad'); a.classList.add('bob'); setTimeout(() => { a.setPose('idle'); a.classList.remove('bob'); }, 900); }
  // the Evening Round: each animal shows what it needs this season; the right supply makes it glad
  const round = { on: false, picked: null, got: new Set(), shelf: null, bubbles: [] };
  function toggleRound() { round.on ? closeRound() : openRound(); }
  function openRound() {
    if (round.on) return; closeRound(); round.on = true; round.got.clear(); round.picked = null; const L = app.L; const sn = ui.season; round.shelf = div('shelf', root, `position:absolute;left:0;right:0;bottom:${20 + 84 + 12 + L.safe.b}px;height:104px;z-index:20;display:flex;justify-content:center;gap:10px;`); round.shelf.style.cssText += 'animation:slidein 360ms;';
    for (const [key, label, icon] of SUPPLIES) { const b = button(() => { round.picked = key; round.shelf.querySelectorAll('.btn').forEach((x) => x.classList.remove('on')); b.classList.add('on'); }, { icon, label, cls: 'paper', size: L.phone ? 64 : 84, w: L.phone ? 64 : 84, h: L.phone ? 70 : 96, name: `supply:${key}`, aria: label }); b.classList.add('tiny'); round.shelf.appendChild(b); }
    round.bubbles = Object.entries(animalEls).map(([id, a]) => { const need = NEEDS[id]?.[sn]; if (!need) return null; const bub = div('bubble', root, `position:absolute;z-index:21;width:64px;height:64px;background:var(--paper);border:4px solid var(--night);border-radius:50%;display:grid;place-items:center;box-shadow:4px 4px 0 var(--night);`); const [, , icon] = SUPPLIES.find((x) => x[0] === need[0]); bub.innerHTML = `<div style="width:40px;height:40px">${iconSvg(icon)}</div>`; const r = a.getBoundingClientRect(); const sr = app.stage.getBoundingClientRect(); bub.style.left = `${r.left - sr.left + r.width / 2 - 32}px`; bub.style.top = `${r.top - sr.top - 70}px`; bub.dataset.for = id; return bub; }).filter(Boolean);
    say('Each animal shows what it needs. Pick a supply, then tap the animal.');
  }
  function closeRound() { round.on = false; root.querySelectorAll('.shelf, .bubble').forEach((e) => e.remove()); round.shelf = null; round.bubbles = []; }
  function giveTo(id, a) { if (!round.picked) { say('Pick a supply first.'); return; } const need = NEEDS[id]?.[ui.season]; if (need && need[0] === round.picked) { round.got.add(id); say(need[2] || need[1]); a.setPose('glad'); app.sfx(SOUND[id] || 'tok'); const bub = round.bubbles.find((b) => b.dataset.for === id); if (bub) bub.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M6 21 L15 30 L34 9" fill="none" stroke="#19A9A3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'; if (round.got.size === round.bubbles.length) setTimeout(closeRound, 1400); } else { a.classList.add('shudder'); setTimeout(() => a.classList.remove('shudder'), 450); app.sfx('tok'); } }
  function place3() { const L = app.L; place(home, L.home); const y = L.h - 20 - L.safe.b - 84; const set = (el, x) => { el.style.position = 'absolute'; el.style.left = `${x}px`; el.style.top = `${y}px`; }; set(bk, L.w - 16 - L.safe.r - 84); set(notes, L.w - 16 - L.safe.r - 84 * 2 - 12); set(roundB, L.w - 16 - L.safe.r - 84 * 3 - 24); pl.style.left = `${L.plate.x + 0}px`; pl.style.top = `${L.home.y + L.home.h + 18}px`; pl.style.width = `${Math.min(L.plate.w, Math.max(300, L.w * 0.5))}px`; pl.style.fontSize = '24px'; pl.style.minHeight = '60px'; }
  buildSun(); buildSeasons(); figures(); place3();
  app.hooks = { point: () => null, solved: () => false, lineText: () => pl.txt.textContent };
  return { destroy() { closeRound(); }, resize() { buildSun(); buildSeasons(); figures(); place3(); scene(); } };
}
