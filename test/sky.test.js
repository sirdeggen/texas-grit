import test from 'node:test';
import assert from 'node:assert/strict';
import { project, gapDeg, SKY_ORDER, DIPPER, LATITUDE, KNOTS } from '../src/games/texas-grit/data/sky.js';
import { sky, skyGeom, trail, trailPath, walk, KINDS } from '../src/games/texas-grit/rules/index.js';
import { PUZZLES } from '../src/games/texas-grit/data/puzzles.js';

const setup = PUZZLES.polaris.setup; const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
for (const rot of SKY_ORDER) {
  test(`sky ${rot}: a cord of five gaps from Dubhe along Merak to Dubhe lands on Polaris, four and six do not`, () => {
    const D = project('dubhe', rot); const M = project('merak', rot); const g = gapDeg(rot); const P = project('polaris', rot); const ux = (D[0] - M[0]) / g; const uy = (D[1] - M[1]) / g;
    const miss = (n) => dist([D[0] + ux * g * n, D[1] + uy * g * n], P); assert.ok(miss(5) <= setup.tolerance, `five gaps miss by ${miss(5)}`); assert.ok(miss(4) > setup.tolerance + 1); assert.ok(miss(6) > setup.tolerance); assert.ok(Math.abs(g - 5.37) < 0.05);
  });
  test(`sky ${rot}: the whole Dipper is above the horizon and the handle trails to the right when the Dipper is above the pole`, () => {
    for (const n of DIPPER) assert.ok(LATITUDE + project(n, rot)[1] > 8, n); const D = project('dubhe', rot); const A = project('alkaid', rot); if (D[1] > 0) assert.ok(A[0] > D[0]);
  });
}
test('the early sky is shown first: Dipper low on the right, then high above Polaris', () => { assert.deepEqual(SKY_ORDER, [270, 180]); const early = project('dubhe', 270); const late = project('dubhe', 180); assert.ok(early[0] > 0 && late[1] > early[1]); });
test('the cord solves only with the head on Dubhe and the tail magnet-locked to the line', () => {
  const R = KINDS.sky; let p = R.init(); let r = R.apply(setup, p, { kind: 'drag', from: 'pin:head', to: 'star:merak' }); p = r.p; assert.ok(Math.abs(p.tail - skyGeom(setup, p).line) < 1e-6, 'at Merak the cord lies toward Dubhe');
  r = R.apply(setup, p, { kind: 'drag', from: 'pin:head', to: 'star:dubhe' }); p = r.p; assert.equal(R.solved(setup, p), false);
  const line = skyGeom(setup, p).line; r = R.apply(setup, p, { kind: 'drag', from: 'pin:tail', to: `angle:${line + 9}` }); assert.equal(r.skyDone, 0, 'within ten degrees locks to the line');
  r = R.apply(setup, p, { kind: 'drag', from: 'pin:tail', to: `angle:${line + 40}` }); assert.equal(r.skyDone, undefined); assert.equal(sky.atPolaris(setup, r.p), false);
  assert.equal(KNOTS, 5);
});
test('trail: the clues end at the answer only when north is up; turned, they miss', () => {
  const s = PUZZLES['find-button'].setup; const R = KINDS.trail; let p = R.init(s); assert.equal(p.turns, 1);
  let r = R.apply(s, p, { kind: 'tap', from: `cell:${s.answer[0]},${s.answer[1]}` }); assert.ok(r.refused && r.fb === 'trail-turn');
  p = R.apply(s, p, { kind: 'press', from: 'turn-left' }).p; assert.equal(p.turns, 0);
  r = R.apply(s, p, { kind: 'tap', from: 'cell:3,3' }); assert.ok(r.refused && r.fb === 'trail-none'); assert.equal(R.solved(s, r.p), false);
  r = R.apply(s, p, { kind: 'tap', from: `cell:${s.answer[0]},${s.answer[1]}` }); assert.equal(R.solved(s, r.p), true);
  const path = trailPath(s); assert.deepEqual(path.at(-1), s.answer); assert.deepEqual(walk(s.grid, s.start, 'N'), [0, 0 + 0].map((x, i) => walk(s.grid, s.start, 'N')[i]));
});
test('trail: every clue stops at the landmark it names', () => { const s = PUZZLES['find-button'].setup; let at = s.start; const D = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }; for (const cl of s.clues) { at = walk(s.grid, at, cl.go); const hit = s.grid[at[1] + D[cl.go][1]]?.[at[0] + D[cl.go][0]]; assert.equal(hit, cl.stop); } });
