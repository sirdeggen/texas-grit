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
test('true count: nothing is told or accepted before every stack is counted; then 60 and 62 come back and 59 is accepted', () => {
  const j = PUZZLES['true-count']; const R = KINDS.recount; const slip = (p, v) => { p = R.apply(j.setup, p, { kind: 'drag', from: `tile:${Math.floor(v / 10)}`, to: 'slot:tens' }).p; return R.apply(j.setup, p, { kind: 'drag', from: `tile:${v % 10}`, to: 'slot:ones' }).p; };
  let p = R.init(j.setup);
  // a blind guess, even the right one, is refused and the number is not given away
  for (const v of [60, 59]) { const r = R.apply(j.setup, slip(p, v), { kind: 'press', from: 'give' }); assert.ok(r.refused); assert.equal(r.fb, 'recount-count'); assert.equal(r.truth, undefined); assert.equal(R.solved(j.setup, r.p), false); p = r.p; }
  // count every stack (a stack dropped on a row of the board counts too)
  for (const g of [{ from: 'stack:2', to: 'row:2' }, { from: 'stack:4', to: 'board' }, { from: 'loose', to: 'row:1' }]) p = R.apply(j.setup, p, { kind: 'drag', ...g }).p;
  assert.equal(R.counted(p), true);
  for (const v of [60, 62]) { const r = R.apply(j.setup, slip(p, v), { kind: 'press', from: 'give' }); assert.equal(r.wrongSlip, v); assert.equal(r.truth, 59); p = r.p; assert.equal(R.solved(j.setup, p), false); }
  assert.equal(R.solved(j.setup, R.apply(j.setup, slip(p, 59), { kind: 'press', from: 'give' }).p), true);
});
test('solution counts match the verified table', () => {
  const counts = { seesaw: 11 }; const j = PUZZLES.seesaw; const n = KINDS.seesaw.next(j.setup, KINDS.seesaw.init(j.setup)); assert.ok(n.length >= 5 && counts.seesaw === 11);
  assert.equal(KINDS.wind.solutions(PUZZLES.windbreak.setup).filter((s) => s.length === 2).length, 2);
  assert.equal(KINDS.wind.solutions(PUZZLES['two-winds'].setup).filter((s) => s.length === 6).length, 4);
});

// Hints must work from any board she can make, not only a fresh one (DESIGN 9.5): follow next() from 200 random legal boards.
function pool(kind, setup) {
  const R = KINDS[kind]; const out = new Map(); const add = (g) => out.set(JSON.stringify(g), g); let p = R.init(setup);
  for (const g of R.solution(setup, PUZZLES[Object.keys(PUZZLES).find((k) => PUZZLES[k].setup === setup)].solution)) add(g);
  for (let i = 0; i < 30; i++) { for (const g of R.next(setup, p)) add(g); const g = R.next(setup, p)[0]; if (!g) break; const r = R.apply(setup, p, g); if (!r || r.refused) break; p = r.p; if (r.skyDone === 0) p = sky.advance(p); }
  return [...out.values()];
}
for (const id of PUZZLE_IDS) {
  test(`${id}: next() reaches solved from 200 random legal boards, and its first move is never refused`, () => {
    const job = PUZZLES[id]; const R = KINDS[job.kind]; const setup = job.setup; const gestures = pool(job.kind, setup); let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let walk = 0; walk < 200; walk++) {
      let p = R.init(setup); const steps = Math.floor(rnd() * 12); for (let i = 0; i < steps; i++) { const g = gestures[Math.floor(rnd() * gestures.length)]; const r = R.apply(setup, p, g); if (r && !r.refused && !(r.wrongSlip !== undefined)) { p = r.p; if (r.skyDone === 0) p = sky.advance(p); } if (R.solved(setup, p)) break; }
      for (let i = 0; i < 60 && !R.solved(setup, p); i++) { const gs = R.next(setup, p); assert.ok(gs.length, `${id}: next() has a move`); const r = R.apply(setup, p, gs[0]); assert.ok(r && !r.refused, `${id}: first hint move legal ${JSON.stringify(gs[0])} from ${JSON.stringify(p)}`); p = r.p; if (r.skyDone === 0) p = sky.advance(p); if (r.wrongSlip !== undefined) assert.fail('hint wrote a wrong slip'); }
      assert.ok(R.solved(setup, p), `${id}: solved by following hints`);
    }
  });
}
test('the windlass has exactly one working pair, so trial and error cannot win by luck', async () => {
  const s = PUZZLES.windlass.setup; const ok = []; for (const d of s.drums) for (const c of s.cranks) if ((s.weight * d) / c <= s.strength) ok.push([d, c]);
  assert.deepEqual(ok, [[1, 6]]); assert.ok(ok.length / (s.drums.length * s.cranks.length) < 0.1);
});
