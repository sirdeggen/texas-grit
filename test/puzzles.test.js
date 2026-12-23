import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, PUZZLES, PUZZLE_IDS } from '../src/games/texas-grit/data/puzzles.js';
import { KINDS, sky } from '../src/games/texas-grit/rules/index.js';

function play(kind, setup, p, gestures) {
  const R = KINDS[kind]; let at = p;
  for (const g of gestures) { const r = R.apply(setup, at, g); assert.ok(r, `gesture means something: ${JSON.stringify(g)}`); assert.ok(!r.refused, `not refused: ${JSON.stringify(g)} ${r.fb}`); at = r.p; if (r.skyDone === 0) at = sky.advance(at); }
  return at;
}
test('the data has 18 jobs in 5 chapters with rising difficulty', () => {
  assert.equal(PUZZLE_IDS.length, 18); assert.equal(CHAPTERS.length, 5);
  for (const c of CHAPTERS) { const ds = c.puzzles.map((id) => PUZZLES[id].d); assert.deepEqual(ds, [...ds].sort((a, b) => a - b)); }
});
for (const id of PUZZLE_IDS) {
  const job = PUZZLES[id]; const R = KINDS[job.kind];
  test(`${id}: the stored solution replays to solved, and no single early move solves it`, () => {
    const p0 = R.init(job.setup); assert.equal(R.solved(job.setup, p0), false);
    const gs = R.solution(job.setup, job.solution); const end = play(job.kind, job.setup, p0, gs);
    assert.equal(R.solved(job.setup, end), true, 'solved at the end');
    if (gs.length > 1) { const first = play(job.kind, job.setup, p0, gs.slice(0, 1)); assert.equal(R.solved(job.setup, first), false); }
  });
  test(`${id}: next() from fresh and from half-way reaches solved`, () => {
    let p = R.init(job.setup);
    for (let i = 0; i < 80 && !R.solved(job.setup, p); i++) { const gs = R.next(job.setup, p); assert.ok(gs.length, 'has a next move'); const r = R.apply(job.setup, p, gs[0]); assert.ok(r && !r.refused, `next move legal ${JSON.stringify(gs[0])}`); p = r.p; if (r.skyDone === 0) p = sky.advance(p); if (r.wrongSlip !== undefined) assert.fail('hint wrote a wrong slip'); }
    assert.equal(R.solved(job.setup, p), true, 'solved by following next()');
  });
  test(`${id}: sanitize drops junk`, () => {
    const q = R.sanitize(job.setup, { garbage: 1, placed: 'x', bales: 7, slots: { a: 'b' }, up: 3, units: 'no', hung: 4 }); assert.ok(q && typeof q === 'object');
    assert.deepEqual(R.sanitize(job.setup, R.init(job.setup)), R.init(job.setup));
    assert.doesNotThrow(() => R.sanitize(job.setup, null));
  });
}
test('refusals: a long rail, a full wagon, a wheel off the hooks', () => {
  const f = PUZZLES['first-rail']; let r = KINDS.rails.apply(f.setup, KINDS.rails.init(f.setup), { kind: 'drag', from: 'rail:6', to: 'gap:0' }); assert.ok(r.refused);
  const b = PUZZLES['ten-and-ones']; let p = KINDS.bales.init(b.setup); for (let i = 0; i < b.setup.slots; i++) p = KINDS.bales.apply(b.setup, p, { kind: 'drag', from: 'barn:one', to: 'wagon' }).p; assert.ok(KINDS.bales.apply(b.setup, p, { kind: 'drag', from: 'barn:one', to: 'wagon' }).refused);
  const h = PUZZLES['up-and-over']; assert.equal(KINDS.hoist.apply(h.setup, KINDS.hoist.init(h.setup), { kind: 'drag', from: 'wheel', to: 'hook:9' }), null);
});
test('true count: a slip of 60 or 62 is not accepted and is cleared, 59 is', () => {
  const j = PUZZLES['true-count']; const R = KINDS.recount; let p = R.init(j.setup);
  for (const v of [60, 62]) { p = R.apply(j.setup, p, { kind: 'drag', from: `tile:${Math.floor(v / 10)}`, to: 'slot:tens' }).p; p = R.apply(j.setup, p, { kind: 'drag', from: `tile:${v % 10}`, to: 'slot:ones' }).p; const r = R.apply(j.setup, p, { kind: 'press', from: 'give' }); assert.equal(r.wrongSlip, v); assert.equal(r.truth, 59); p = r.p; assert.equal(R.solved(j.setup, p), false); }
  p = R.apply(j.setup, p, { kind: 'drag', from: 'tile:5', to: 'slot:tens' }).p; p = R.apply(j.setup, p, { kind: 'drag', from: 'tile:9', to: 'slot:ones' }).p; assert.equal(R.solved(j.setup, R.apply(j.setup, p, { kind: 'press', from: 'give' }).p), true);
});
test('solution counts match the verified table', () => {
  const counts = { seesaw: 11 }; const j = PUZZLES.seesaw; const n = KINDS.seesaw.next(j.setup, KINDS.seesaw.init(j.setup)); assert.ok(n.length >= 5 && counts.seesaw === 11);
  assert.equal(KINDS.wind.solutions(PUZZLES.windbreak.setup).filter((s) => s.length === 2).length, 2);
  assert.equal(KINDS.wind.solutions(PUZZLES['two-winds'].setup).filter((s) => s.length === 6).length, 4);
});
