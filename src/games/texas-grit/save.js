// The save: one payload under one key, version 3. Reads versions 1 and 2 (counted mornings) and sanitizes everything.
import { PUZZLES, PUZZLE_IDS, CHAPTERS } from './data/puzzles.js';
import { KINDS } from './rules/index.js';
import { b64ok } from './print/bits.js';

export const SAVE_KEY = 'sparkle-texas-grit';
export const SEASONS = ['spring', 'summer', 'fall', 'winter'];
export const NOTICE_IDS = ['1.08', '1.09', '1.10', '2.06', '2.07', '2.08', '3.06', '3.07', '3.08', '4.07', '4.08', '4.09', '5.02', '5.03', '5.04'];
export const SCREENS = ['talk', 'notice', 'jobs', 'puzzle', 'choice', 'scatter', 'rest', 'epilogue'];
export const BRAND_MODS = ['plain', 'bar', 'rocking', 'lazy', 'circle', 'diamond', 'box', 'flying'];
const OLD_MORNINGS = { spring: ['fence', 'norther', 'market', 'seeds', 'well', 'kid'], summer: ['windmill', 'tank', 'barn', 'hay', 'storm', 'market2'], fall: ['dog', 'pecans', 'pumpkins', 'bridge', 'hive', 'fair'], winter: ['firewood', 'freeze', 'bench', 'run', 'ducks', 'year'] };
const SEEDS_8 = [[0.18, 0.55], [0.3, 0.62], [0.44, 0.58], [0.56, 0.66], [0.68, 0.6], [0.78, 0.7], [0.36, 0.74], [0.6, 0.78]];

const whole = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d; };
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const flag = (v, d) => (typeof v === 'boolean' ? v : d);

export function fresh() {
  return { v: 3, from: 0, chapter: 1, at: { screen: 'talk', chapter: 1, beat: 'open', line: 0, job: null }, done: [], board: null, seen: { notice: [], mid: [] }, choices: { chime: null, pulley: null, slip: null }, seeds: [], brand: { letter: 'A', mod: 'rocking' }, prints: [], block: null, settings: { voice: true, sound: true }, view: { hour: 0, season: 'spring' }, migrated: false };
}
export function hasSave(s) { return s.done.length > 0 || s.chapter > 1 || s.at.screen !== 'talk' || s.at.line > 0 || s.at.beat !== 'open'; }
export const chapterOf = (id) => PUZZLES[id]?.chapter || 0;

function sanitizeV3(o) {
  const s = fresh(); s.from = whole(o.from, 0, 2, 0); s.chapter = whole(o.chapter, 1, 6, 1);
  s.done = []; for (const id of Array.isArray(o.done) ? o.done : []) if (PUZZLE_IDS.includes(id) && !s.done.includes(id)) s.done.push(id);
  const seen = plain(o.seen) || {}; s.seen.notice = (Array.isArray(seen.notice) ? seen.notice : []).filter((x) => NOTICE_IDS.includes(x)).filter((x, i, a) => a.indexOf(x) === i);
  s.seen.mid = (Array.isArray(seen.mid) ? seen.mid : []).filter((x) => typeof x === 'string' && x.length < 28).slice(0, 40).filter((x, i, a) => a.indexOf(x) === i);
  const ch = plain(o.choices) || {}; const pick = (v, list) => (list.includes(v) ? v : null);
  s.choices = { chime: pick(ch.chime, ['told', 'silent']), pulley: pick(ch.pulley, ['asked', 'silent']), slip: pick(ch.slip, ['true', 'wrong-first']) };
  s.seeds = (Array.isArray(o.seeds) ? o.seeds : []).slice(0, 14).map((p) => (Array.isArray(p) ? [Math.round(Math.min(1, Math.max(0, Number(p[0]) || 0)) * 100) / 100, Math.round(Math.min(1, Math.max(0, Number(p[1]) || 0)) * 100) / 100] : null)).filter(Boolean);
  const br = plain(o.brand) || {}; s.brand = { letter: /^[A-Z]$/.test(br.letter) ? br.letter : 'A', mod: BRAND_MODS.includes(br.mod) ? br.mod : 'rocking' };
  s.prints = (Array.isArray(o.prints) ? o.prints : []).filter((p) => plain(p) && b64ok(p.bits)).slice(0, 24).map((p, i) => ({ id: whole(p.id, 0, 1e9, i), bits: p.bits, ink: whole(p.ink, 0, 4, 0), paper: whole(p.paper, 0, 2, 0) }));
  s.block = b64ok(o.block) ? o.block : null;
  const st = plain(o.settings) || {}; s.settings = { voice: flag(st.voice, true), sound: flag(st.sound, true) };
  const vw = plain(o.view) || {}; s.view = { hour: whole(vw.hour, 0, 5, 0), season: SEASONS.includes(vw.season) ? vw.season : 'spring' };
  s.migrated = o.migrated === true;
  // where she is
  const at = plain(o.at) || {}; const screen = SCREENS.includes(at.screen) ? at.screen : 'talk';
  s.at = { screen, chapter: whole(at.chapter, 1, 6, s.chapter), beat: typeof at.beat === 'string' && at.beat.length < 24 ? at.beat : 'open', line: whole(at.line, 0, 40, 0), job: PUZZLE_IDS.includes(at.job) ? at.job : null };
  // the job in progress
  const b = plain(o.board);
  if (b && PUZZLE_IDS.includes(b.id) && !s.done.includes(b.id)) { const job = PUZZLES[b.id]; s.board = { id: b.id, pieces: KINDS[job.kind].sanitize(job.setup, b.pieces) }; }
  if (s.at.screen === 'puzzle' && (!s.board || s.board.id !== s.at.job)) { s.at.screen = 'jobs'; s.at.job = null; s.at.beat = 'jobs'; s.at.line = 0; }
  if (s.at.screen === 'puzzle' && s.board) s.at.job = s.board.id;
  if (s.at.screen === 'jobs' && s.at.chapter > 5) s.at.chapter = 5;
  return s;
}
function migrateOld(o, from) {
  const s = fresh(); s.from = from; const done = plain(o.done); if (!done) return fresh();
  s.settings = { voice: flag(plain(o.settings)?.voice, true), sound: flag(plain(o.settings)?.sound, true) };
  const counts = { spring: 3, summer: 3, fall: 4, winter: 4 }; const chapters = { spring: 1, summer: 2, fall: 3, winter: 4 };
  let first = 0; let credited = 0;
  for (const season of SEASONS) {
    const m = OLD_MORNINGS[season].filter((id) => done[id] === true || (done[id] && typeof done[id] === 'object' && Object.keys(done[id]).length) || done[id] === 1).length; const ch = chapters[season];
    const n = Math.floor((m * counts[season]) / 6); const ids = CHAPTERS[ch - 1].puzzles.slice(0, n); s.done.push(...ids);
    if (n >= counts[season]) { const story = { 1: ['1.08', '1.09', '1.10'], 2: ['2.06', '2.07', '2.08'], 3: ['3.06', '3.07', '3.08'], 4: ['4.07', '4.08', '4.09'] }[ch]; s.seen.notice.push(...story); s.seen.mid.push(...({ 2: ['2.10'], 3: ['3.10'], 4: ['4.10'] }[ch] || [])); if (ch === 3) s.seeds = SEEDS_8.map((p) => [...p]); }
    if (!first && n < counts[season]) { first = ch; credited = n; }
  }
  s.chapter = first || 5; s.at = { screen: 'talk', chapter: s.chapter, beat: 'open', line: 0, job: null };
  if (credited > 0) s.at = { screen: 'jobs', chapter: s.chapter, beat: 'jobs', line: 0, job: null };
  s.migrated = true; return s;
}
export function sanitize(o) {
  if (!plain(o)) return fresh();
  try { if (o.v === 3) return sanitizeV3(o); if (o.v === 2 || o.v === 1) return migrateOld(o, o.v); } catch { /* a broken save never stops the game */ }
  return fresh();
}
export function parseSave(raw) { if (typeof raw !== 'string' || !raw) return fresh(); try { return sanitize(JSON.parse(raw)); } catch { return fresh(); } }
export function serialize(s) { return JSON.stringify(s); }
export function readSave(storage = globalThis.localStorage) { try { return parseSave(storage.getItem(SAVE_KEY)); } catch { return fresh(); } }
export function writeSave(s, storage = globalThis.localStorage) { try { storage.setItem(SAVE_KEY, serialize(s)); return true; } catch { return false; } }
