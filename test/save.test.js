import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, sanitize, parseSave, serialize, readSave, writeSave, hasSave, SAVE_KEY } from '../src/games/texas-grit/save.js';
import { PUZZLES } from '../src/games/texas-grit/data/puzzles.js';
import { KINDS } from '../src/games/texas-grit/rules/index.js';
import { encode, decode, blank } from '../src/games/texas-grit/print/bits.js';
import { readFileSync, readdirSync, statSync } from 'node:fs';

test('a fresh file offers Begin, not Continue', () => { const s = fresh(); assert.equal(s.v, 3); assert.equal(hasSave(s), false); });
test('a v3 payload round-trips with its job in progress', () => {
  const s = fresh(); s.done = ['first-rail']; s.chapter = 1; const job = PUZZLES['two-rails']; const pieces = KINDS.rails.apply(job.setup, KINDS.rails.init(job.setup), { kind: 'drag', from: 'rail:3', to: 'gap:0' }).p;
  s.board = { id: 'two-rails', pieces }; s.at = { screen: 'puzzle', chapter: 1, beat: 'puzzle', line: 0, job: 'two-rails' }; s.seeds = [[0.123, 0.456]]; s.settings.voice = false;
  const back = parseSave(serialize(s)); assert.deepEqual(back.board.pieces, pieces); assert.equal(back.at.screen, 'puzzle'); assert.deepEqual(back.seeds, [[0.12, 0.46]]); assert.equal(back.settings.voice, false); assert.equal(hasSave(back), true);
});
test('broken payloads give a working fresh state', () => {
  for (const raw of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}', '', 'null', '[]', '"x"', '{"v":3,"chapter":"zz","at":5,"done":"x","board":{"id":"nope"}}']) { const s = parseSave(raw); assert.equal(s.v, 3); assert.ok(s.chapter >= 1 && s.chapter <= 6); }
  assert.equal(sanitize({ v: 99 }).v, 3); assert.equal(sanitize({ v: 3, chapter: 'zz' }).chapter, 1);
});
test('a board for a done job is dropped, and a puzzle at with no board becomes the job board', () => {
  const s = sanitize({ v: 3, done: ['first-rail'], board: { id: 'first-rail', pieces: {} }, at: { screen: 'puzzle', chapter: 1, job: 'first-rail' } }); assert.equal(s.board, null); assert.equal(s.at.screen, 'jobs');
  const t = sanitize({ v: 3, at: { screen: 'puzzle', chapter: 2, job: 'tie-a-ten' } }); assert.equal(t.at.screen, 'jobs');
});
test('junk is clamped: unknown ids dropped, arrays capped', () => {
  const s = sanitize({ v: 3, done: ['first-rail', 'first-rail', 'zzz', 5], seeds: Array.from({ length: 30 }, () => [2, -1]), prints: Array.from({ length: 40 }, () => ({ id: 1, bits: encode(blank()), ink: 99, paper: -3 })), brand: { letter: 'zz', mod: 'x' }, choices: { chime: 'x', pulley: 'asked' } });
  assert.deepEqual(s.done, ['first-rail']); assert.equal(s.seeds.length, 14); assert.deepEqual(s.seeds[0], [1, 0]); assert.equal(s.prints.length, 24); assert.equal(s.prints[0].ink, 4); assert.equal(s.prints[0].paper, 0); assert.deepEqual(s.brand, { letter: 'A', mod: 'rocking' }); assert.equal(s.choices.chime, null); assert.equal(s.choices.pulley, 'asked');
});
test('v1 and v2 saves count mornings per season and credit jobs', () => {
  const none = sanitize({ v: 2, done: { fence: true } }); assert.equal(none.from, 2); assert.equal(none.chapter, 1); assert.deepEqual(none.done, []); assert.equal(none.migrated, true);
  const spring = sanitize({ v: 1, done: { fence: true, norther: true, market: true, seeds: true, well: true, kid: true } }); assert.deepEqual(spring.done, ['first-rail', 'two-rails', 'two-gaps']); assert.equal(spring.chapter, 2); assert.equal(spring.at.screen, 'talk'); assert.ok(spring.seen.notice.includes('1.08'));
  const half = sanitize({ v: 2, done: { fence: true, norther: true, market: true } }); assert.deepEqual(half.done, ['first-rail']); assert.equal(half.at.screen, 'jobs');
  const all = {}; for (const k of ['fence', 'norther', 'market', 'seeds', 'well', 'kid', 'windmill', 'tank', 'barn', 'hay', 'storm', 'market2', 'dog', 'pecans', 'pumpkins', 'bridge', 'hive', 'fair', 'firewood', 'freeze', 'bench', 'run', 'ducks', 'year']) all[k] = true;
  const full = sanitize({ v: 2, done: all }); assert.equal(full.done.length, 14); assert.equal(full.chapter, 5); assert.equal(full.seeds.length, 8); assert.equal(full.choices.chime, null);
  assert.equal(sanitize({ v: 2, done: 7 }).chapter, 1);
});
test('storage that throws never stops the game', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(readSave(bad).v, 3); assert.equal(writeSave(fresh(), bad), false);
  const mem = new Map(); const ok = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }; assert.equal(writeSave(fresh(), ok), true); assert.ok(mem.has(SAVE_KEY));
});
test('SAVE_KEY is the only sparkle- literal in the game folder', () => {
  const found = new Set(); const walk = (dir) => { for (const f of readdirSync(dir)) { const p = `${dir}/${f}`; if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) for (const m of readFileSync(p, 'utf8').matchAll(/['"](sparkle-[a-z0-9:-]+)['"]/g)) found.add(m[1]); } };
  walk(new URL('../src/games/texas-grit', import.meta.url).pathname); assert.deepEqual([...found], ['sparkle-texas-grit']);
});
test('print bits round trip', () => { const bits = new Uint8Array(2304); for (let i = 0; i < 2304; i++) bits[i] = (i * 7919) % 3 === 0 ? 1 : 0; assert.deepEqual(decode(encode(bits)), bits); });

test('a tied ten survives a reload: Tie a Ten keeps its stored loaded list and counts', async () => {
  const { KINDS } = await import('../src/games/texas-grit/rules/index.js'); const { PUZZLES } = await import('../src/games/texas-grit/data/puzzles.js');
  const job = PUZZLES['tie-a-ten']; const R = KINDS.bales; let p = R.init(job.setup); const move = (from, to) => { const r = R.apply(job.setup, p, { kind: 'drag', from, to }); assert.ok(r && !r.refused); p = r.p; };
  move('tool:twine', 'barn:ones'); for (let i = 0; i < 4; i++) move('barn:ten', 'wagon'); move('barn:one', 'wagon');
  assert.deepEqual(p.loaded, ['t', 't', 't', 't', 'o']); assert.equal(p.ones, 14);
  const back = R.sanitize(job.setup, JSON.parse(JSON.stringify(p))); assert.deepEqual(back, p);
  const bad = R.sanitize(job.setup, { ...p, ones: 3 }); assert.deepEqual(bad, R.init(job.setup));
  const s = sanitize({ v: 3, at: { screen: 'puzzle', chapter: 2, job: 'tie-a-ten' }, board: { id: 'tie-a-ten', pieces: p } }); assert.equal(s.at.screen, 'puzzle'); assert.deepEqual(s.board.pieces, p);
});
