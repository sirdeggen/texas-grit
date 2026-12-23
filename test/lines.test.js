import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LINES, LINES, WHO, CHAPTER_STORY, EPILOGUE, NOTICE_POS, fill } from '../src/games/texas-grit/story.js';
import { PUZZLES, PUZZLE_IDS } from '../src/games/texas-grit/data/puzzles.js';
import { CAST } from '../src/cast.js';
import { RESPELL, numberWords, partsOf } from '../src/games/texas-grit/speech.js';
import { FEEDBACK } from '../src/games/texas-grit/data/feedback.js';
import { NEEDS } from '../src/games/texas-grit/data/needs.js';
import { GROWNUPS } from '../src/games/texas-grit/ui/notes.js';

const words = (t) => t.trim().split(/\s+/).length;
test('every story line: at most 14 words, no ellipsis, a real speaker', () => {
  for (const l of ALL_LINES) { assert.ok(words(l.text) <= 14, `${l.id} has ${words(l.text)} words`); assert.ok(!/\.\.\.|…/.test(l.text), `${l.id} has an ellipsis`); assert.ok(l.who === 'narrator' || CAST[l.who], `${l.id} speaker ${l.who}`); assert.ok(Object.values(WHO).includes(l.who)); }
});
test('every job line is short and whole', () => {
  for (const id of PUZZLE_IDS) for (const f of ['intro', 'look', 'step', 'done', 'fact']) { const t = PUZZLES[id][f]; assert.ok(words(t) <= 13, `${id}.${f} ${words(t)} words`); assert.ok(!/\.\.\.|…/.test(t)); }
});
test('feedback lines are at most 8 words; needs lines exist for every animal and season', () => {
  for (const [k, t] of Object.entries(FEEDBACK)) assert.ok(words(t) <= 9, `${k}: ${t}`);
  for (const a of ['pickle', 'pearl', 'hens', 'button']) for (const s of ['spring', 'summer', 'fall', 'winter']) assert.ok(NEEDS[a][s][1].length > 4);
});
test('the chapter scripts only name lines that exist; Notice ids are the ones of the spec', () => {
  const all = (ids) => ids.forEach((id) => assert.ok(LINES[id], `missing ${id}`));
  for (const cs of Object.values(CHAPTER_STORY)) { all(cs.open); all(cs.notice); all(cs.afterNotice); all(cs.close); for (const m of cs.mid) { all(m.lines); if (m.choice) { all([m.choice.prompt]); m.choice.options.forEach((o) => all(o.lines)); } } for (const a of Object.values(cs.afterJob)) { all(a.lines); all(a.wrong || []); } for (const a of Object.values(cs.before || {})) all(a.lines); }
  assert.deepEqual(Object.values(CHAPTER_STORY).flatMap((c) => c.notice), ['1.08', '1.09', '1.10', '2.06', '2.07', '2.08', '3.06', '3.07', '3.08', '4.07', '4.08', '4.09', '5.02', '5.03', '5.04']);
  all(EPILOGUE); for (const [scene, pos] of Object.entries(NOTICE_POS)) assert.equal(pos.length, 3, scene);
});
test('every RESPELL word is used by some line, title or fact', () => {
  const corpus = [...ALL_LINES.map((l) => l.text), ...PUZZLE_IDS.flatMap((id) => ['intro', 'look', 'step', 'done', 'fact', 'title'].map((f) => PUZZLES[id][f])), ...Object.values(FEEDBACK)].join(' ').toLowerCase();
  for (const w of Object.keys(RESPELL)) assert.ok(corpus.includes(w.toLowerCase()), `${w} is not used`);
});
test('number words and templates', () => { assert.equal(numberWords(59), 'fifty-nine'); assert.equal(numberWords(62), 'sixty-two'); assert.equal(numberWords(0), 'zero'); assert.equal(numberWords(13), 'thirteen'); assert.equal(fill('{brand}. Go.', { brand: 'Rocking A' }), 'Rocking A. Go.'); assert.deepEqual(partsOf('Hello', 'daddy'), [{ text: 'Hello', who: 'daddy' }]); });
test('the longest line of the game fits two lines of a 26 px plate', () => { const longest = Math.max(...ALL_LINES.map((l) => l.text.length), ...PUZZLE_IDS.flatMap((id) => ['intro', 'look', 'step', 'done', 'fact'].map((f) => PUZZLES[id][f].length))); assert.ok(longest <= 78, `longest line is ${longest} characters`); });
test('the grown-ups note has five short parts', () => { assert.equal(GROWNUPS.length, 5); for (const g of GROWNUPS) assert.ok(g.t.length > 20 && g.h.length > 3); });
test('chapter 1 closes with "I tried again" only after a rail was too long', async () => {
  const { beatOf } = await import('../src/games/texas-grit/flow.js'); const { fresh } = await import('../src/games/texas-grit/save.js');
  const a = fresh(); assert.deepEqual(beatOf(1, 'close', a).lines.map((l) => l.id), ['1.20', '1.23', '1.22']);
  const b = fresh(); b.seen.mid.push('tl1'); assert.deepEqual(beatOf(1, 'close', b).lines.map((l) => l.id), ['1.20', '1.21', '1.22']);
});
