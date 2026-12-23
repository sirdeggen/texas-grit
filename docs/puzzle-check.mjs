// node docs/puzzle-check.mjs  : proves every puzzle in docs/puzzle-data.mjs solvable, counts the solutions,
// replays the stored solution and checks the decoys. The same rules become src/games/texas-grit/rules/*.js.
import { CHAPTERS, PUZZLES, PUZZLE_IDS } from './puzzle-data.mjs';

const results = [];
const fail = (id, msg) => { console.error(`FAIL ${id}: ${msg}`); process.exitCode = 1; };
const ok = (id, cond, msg) => { if (!cond) fail(id, msg); };
const sum = (a) => a.reduce((s, v) => s + v, 0);

// ---- rails: every gap is filled exactly; a rail that would overfill a gap is refused -------------------
function railSolutions({ gaps, rails }) {
  const n = rails.length;
  const found = []; const place = (i, groups) => {
    if (i === n) { if (gaps.every((g, k) => sum(groups[k]) === g)) found.push(groups.map((grp) => [...grp].sort((x, y) => x - y).join('+')).join(' | ')); return; }
    place(i + 1, groups);
    for (let k = 0; k < gaps.length; k++) if (sum(groups[k]) + rails[i] <= gaps[k]) { groups[k].push(rails[i]); place(i + 1, groups); groups[k].pop(); }
  };
  place(0, gaps.map(() => []));
  return found;
}
function replayRails({ gaps, rails }, moves) {
  const pool = [...rails]; const used = gaps.map(() => 0);
  for (const m of moves) { const k = pool.indexOf(m.place); if (k < 0) return false; if (used[m.gap] + m.place > gaps[m.gap]) return false; used[m.gap] += m.place; pool.splice(k, 1); }
  return gaps.every((g, i) => used[i] === g);
}

// ---- bales -----------------------------------------------------------------------------------------------
function baleSolutions({ tens, ones, need, slots, tie }) {
  const out = [];
  for (let t = 0; t <= need / 10; t++) {
    const o = need - 10 * t; const ties = Math.max(0, t - tens);
    if (ties > 0 && !tie) continue;
    if (ones - 10 * ties < o) continue;
    if (t + o <= slots) out.push({ t, o, ties });
  }
  return out;
}
function replayBales({ tens, ones, need, slots, tie }, moves) {
  let T = tens; let O = ones; let wt = 0; let wo = 0;
  for (const m of moves) {
    if (m.tie) { if (!tie || O < 10 * m.tie) return false; O -= 10 * m.tie; T += m.tie; }
    else if (m.load === 'ten') { if (T < 1 || wt + wo >= slots) return false; T--; wt++; }
    else if (m.load === 'one') { if (O < 1 || wt + wo >= slots) return false; O--; wo++; }
  }
  return 10 * wt + wo === need;
}
function replayRecount({ stacks, loose, promised }, moves) {
  // Bella counts every bale. The slip is accepted only if it is the true count; how the bales are tied does not matter.
  let st = [...stacks]; let lo = loose; let slip = null; let given = false;
  for (const m of moves) {
    if (m.untie !== undefined) { lo += st[m.untie]; st[m.untie] = 0; }
    else if (m.tie) { if (lo < 10 * m.tie) return false; lo -= 10 * m.tie; st.push(...Array(m.tie).fill(10)); }
    else if (m.slip !== undefined) slip = m.slip;
    else if (m.give) given = true;
  }
  return given && slip === sum(st) + lo && slip === sum(stacks) + loose && slip !== promised;
}

// ---- seesaw (torque about the fulcrum) --------------------------------------------------------------------
function seesawSolutions({ positions, fixed, bales, maxPerNotch, fulcrum }) {
  const base = sum(fixed.map((f) => f.w * (f.pos - fulcrum))); const sols = [];
  const rec = (i, count, torque, acc) => {
    if (i === positions.length) { if (torque + base === 0 && count > 0) sols.push(acc.join('')); return; }
    for (let n = 0; n <= maxPerNotch && count + n <= bales; n++) rec(i + 1, count + n, torque + n * (positions[i] - fulcrum), [...acc, n]);
  };
  rec(0, 0, 0, []); return sols;
}
function replaySeesaw(setup, moves) {
  const per = {}; for (const m of moves) per[m.bale] = (per[m.bale] || 0) + 1;
  if (Object.values(per).some((n) => n > setup.maxPerNotch) || moves.length > setup.bales) return false;
  return sum(moves.map((m) => m.bale - setup.fulcrum)) + sum(setup.fixed.map((f) => f.w * (f.pos - setup.fulcrum))) === 0;
}

// ---- lift (boulder): the effort side must out-turn the load AND raise it far enough ---------------------------------
function liftOk({ len, load, drop, rise }, f, units) { // units: positions of the effort weights (all > f)
  if (units.some((p) => p <= f || p > len)) return false;
  const effort = sum(units.map((p) => p - f)); const loadTorque = load.w * (f - load.pos);
  return effort > loadTorque && (drop * (f - load.pos)) / (len - f) >= rise;
}
function liftSolutions(setup) {
  const sols = [];
  for (const f of setup.fulcrums) {
    const cells = []; for (let p = f + 1; p <= setup.len; p++) cells.push(p);
    const rec = (i, left, acc) => {
      if (left === 0) { if (liftOk(setup, f, acc)) sols.push(`f${f}:${acc.join(',')}`); return; }
      if (i >= cells.length) return;
      for (let n = 0; n <= Math.min(setup.maxPerNotch, left); n++) rec(i + 1, left - n, [...acc, ...Array(n).fill(cells[i])]);
    };
    rec(0, setup.units, []);
  }
  return sols;
}

// ---- barrow ----------------------------------------------------------------------------------------------------------
function barrowSolutions({ handle, slots, loads, strength }) {
  const sols = []; const rec = (i, used, acc) => {
    if (i === loads.length) { if (sum(acc.map((s, k) => s * loads[k].w)) <= strength * handle) sols.push(acc.join(',')); return; }
    for (const s of slots) if (!used.has(s)) { used.add(s); rec(i + 1, used, [...acc, s]); used.delete(s); }
  };
  rec(0, new Set(), []); return sols;
}

// ---- chime: top(left=mid, right=charm), mid(left=charm, right=low), low(left=charm, right=charm) ----------------------------------------
function chimeEval(L, X, Y, Z, W, p1, p2, p3) {
  const lvl = (a, b, p) => a * p === b * (L - p);
  return lvl(Z, W, p3) && lvl(Y, Z + W, p2) && lvl(Y + Z + W, X, p1);
}
function chimeSolutions({ rodLen, charms }) {
  const sols = []; const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  for (const [X, Y, Z, W] of perm(charms)) for (let p3 = 1; p3 < rodLen; p3++) for (let p2 = 1; p2 < rodLen; p2++) for (let p1 = 1; p1 < rodLen; p1++) if (chimeEval(rodLen, X, Y, Z, W, p1, p2, p3)) sols.push({ X, Y, Z, W, p1, p2, p3 });
  return sols;
}

// ---- hoist, windlass, tackle ---------------------------------------------------------------------------------------------
function replayHoist({ loads, hooks }, moves) {
  let wheel = null; const up = new Set();
  for (const m of moves) {
    if (m.wheel !== undefined) { if (m.wheel < 1 || m.wheel > hooks) return false; wheel = m.wheel; }
    else if (m.pull) { const l = loads.find((x) => x.id === m.pull); if (!l || wheel !== l.x) return false; up.add(l.id); }
  }
  return up.size === loads.length;
}
function windlassSolutions({ weight, strength, drums, cranks }) {
  const sols = []; for (const r of drums) for (const c of cranks) if ((weight * r) / c <= strength) sols.push(`drum${r}+crank${c}`); return sols;
}
function tackleOk({ weight, strength, height, rope }, top, bottom) {
  if (top < 1 || top < bottom) return false; // the rope must pass over a top wheel for each wheel below, so the pull is DOWN
  const n = bottom >= 1 ? 2 * bottom : 1;
  return weight / n <= strength && n * height <= rope;
}
function tackleSolutions(s) { const out = []; for (let t = 0; t <= s.top; t++) for (let b = 0; b <= s.bottom; b++) if (tackleOk(s, t, b)) out.push(`top${t}+bottom${b}`); return out; }

// ---- wind: a bale makes the two cells behind it calm. `winds` name where the wind comes FROM. -------------------------------------------
const key = (c, r) => `${c},${r}`;
const UPWIND = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
function calm(bales, c, r, wind) { const [dx, dy] = UPWIND[wind]; return bales.has(key(c + dx, r + dy)) || bales.has(key(c + 2 * dx, r + 2 * dy)); }
function windOk({ animals, winds }, bales) { return animals.every((a) => winds.every((w) => calm(bales, a.c, a.r, w))); }
function windSolutions(setup) {
  const an = new Set(setup.animals.map((a) => key(a.c, a.r))); const cand = new Set();
  for (const a of setup.animals) for (const w of setup.winds) for (const k of [1, 2]) { const c = a.c + UPWIND[w][0] * k; const r = a.r + UPWIND[w][1] * k; if (c >= 0 && r >= 0 && c < setup.cols && r < setup.rows && !an.has(key(c, r))) cand.add(key(c, r)); }
  const cs = [...cand]; const sols = []; const cur = [];
  const rec = (i) => {
    if (windOk(setup, new Set(cur))) sols.push(cur.slice().sort().join(' '));
    if (cur.length === setup.bales) return;
    for (let k = i; k < cs.length; k++) { cur.push(cs[k]); rec(k + 1); cur.pop(); }
  };
  rec(0);
  const min = Math.min(...sols.map((s) => s.split(' ').length));
  return { sols, min, atMin: sols.filter((s) => s.split(' ').length === min) };
}
// does some bale serve two different animals (in the same or different winds)?
function sharedBale(setup, bales) {
  return [...bales].some((b) => { const [bc, br] = b.split(',').map(Number); let served = 0;
    for (const a of setup.animals) if (setup.winds.some((w) => { const [dx, dy] = UPWIND[w]; return [1, 2].some((k) => a.c + dx * k === bc && a.r + dy * k === br); })) served++;
    return served >= 2; });
}

// ---- sky: five stick-lengths from Dubhe along Merak->Dubhe end near Polaris --------------------------------------------------
const STAR = { dubhe: [11.0621, 61.751], merak: [11.0307, 56.382], phecda: [11.8972, 53.695], megrez: [12.2571, 57.033], alioth: [12.9005, 55.96], mizar: [13.3988, 54.925], alkaid: [13.7923, 49.313], polaris: [2.5302, 89.264] };
export const SKY_STARS = STAR; // right ascension in hours, declination in degrees (J2000)
function skyProject(name, rotation) { const [h, dec] = STAR[name]; const r = 90 - dec; const phi = ((h * 15 + rotation) * Math.PI) / 180; return [r * Math.sin(phi), r * Math.cos(phi)]; }
function skyEnd(rotation, n) {
  const D = skyProject('dubhe', rotation); const M = skyProject('merak', rotation); const g = Math.hypot(D[0] - M[0], D[1] - M[1]);
  return { end: [D[0] + (n * (D[0] - M[0])), D[1] + (n * (D[1] - M[1]))], gap: g, polaris: skyProject('polaris', rotation) };
}

// ---- trail: walk until blocked ---------------------------------------------------------------------------------------------------
const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const TURN = { N: 'E', E: 'S', S: 'W', W: 'N' };
function walk(grid, from, dir) {
  let [c, r] = from; const rows = grid.length; const cols = grid[0].length;
  for (;;) { const nc = c + DIR[dir][0]; const nr = r + DIR[dir][1]; if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || grid[nr][nc] !== '.') return [c, r]; c = nc; r = nr; }
}
function followClues(setup, dirs) { let p = setup.start; for (const d of dirs) p = walk(setup.grid, p, d); return p; }
function rotateDir(dir, quarterTurnsClockwise) { let d = dir; for (let i = 0; i < quarterTurnsClockwise; i++) d = TURN[d]; return d; }

// ===================================================== run ====================================================
for (const id of PUZZLE_IDS) {
  const p = PUZZLES[id]; const s = p.setup; let count = 0; let note = '';
  ok(id, p.chapter === CHAPTERS.find((c) => c.puzzles.includes(id))?.id, 'chapter id matches');
  switch (p.kind) {
    case 'rails': { const sols = railSolutions(s); count = sols.length; note = sols.join('  ;  '); ok(id, replayRails(s, p.solution), 'stored solution replays'); if (p.d === 3) ok(id, sum(s.rails) === sum(s.gaps), 'rails exactly cover the gaps'); break; }
    case 'bales': { const sols = baleSolutions(s); count = sols.length; note = sols.map((x) => `${x.t} tens + ${x.o} ones (ties ${x.ties})`).join('  ;  '); ok(id, replayBales(s, p.solution), 'stored solution replays'); ok(id, count === 1, 'one regrouping solves it'); break; }
    case 'recount': { count = 1; note = `true total ${sum(s.stacks) + s.loose}, promised ${s.promised}`; ok(id, replayRecount(s, p.solution), 'stored solution replays'); ok(id, sum(s.stacks) + s.loose < s.promised, 'honest total is less than the promise'); ok(id, s.stacks.filter((x) => x < 10).length === 2, 'two short stacks'); ok(id, 10 * s.stacks.length + s.loose !== sum(s.stacks) + s.loose, 'six full tens would give a wrong total');
      // the other choice: write the promise. Giving that slip is not accepted: Bella counts, the slip comes back, nothing is lost.
      ok(id, !replayRecount(s, [{ slip: 60 }, { give: true }]), 'a slip of sixty is not accepted'); ok(id, !replayRecount(s, [{ slip: 62 }, { give: true }]), 'a slip of sixty-two is not accepted'); ok(id, replayRecount(s, [{ slip: 59 }, { give: true }]), 'counting without any untying is also fine'); ok(id, typeof p.wrongSlip?.say === 'string' && typeof p.wrongSlip?.mend === 'string', 'wrong-slip lines exist'); break; }
    case 'seesaw': { const sols = seesawSolutions(s); count = sols.length; note = `${count} placements; fewest bales ${Math.min(...sols.map((x) => sum([...x].map(Number))))}`; ok(id, replaySeesaw(s, p.solution), 'stored solution replays'); break; }
    case 'lift': { const sols = liftSolutions(s); count = sols.length; note = sols.join('  ;  '); ok(id, liftOk(s, p.solution[0].fulcrum, p.solution.slice(1).map((m) => m.unit)), 'stored solution lifts'); ok(id, new Set(sols.map((x) => x.split(':')[0])).size === 1, 'only one fulcrum works'); break; }
    case 'barrow': { const sols = barrowSolutions(s); count = sols.length; note = `slots (slab,pecans,bale): ${sols.join('  ;  ')}`; const m = Object.fromEntries(p.solution.map((x) => [x.load, x.slot])); ok(id, sols.includes(`${m.slab},${m.pecans},${m.bale}`), 'stored solution lifts'); break; }
    case 'chime': { const sols = chimeSolutions(s); count = sols.length; note = sols.map((x) => `top.right=${x.X} mid.left=${x.Y} low=${x.Z}|${x.W} pivots ${x.p1}/${x.p2}/${x.p3}`).join('  ;  '); const h = Object.fromEntries(p.solution.filter((m) => m.hang).map((m) => [m.at, m.hang])); const pv = Object.fromEntries(p.solution.filter((m) => m.pivot).map((m) => [m.pivot, m.at])); ok(id, chimeEval(s.rodLen, h['top.right'], h['mid.left'], h['low.left'], h['low.right'], pv.top, pv.mid, pv.low), 'stored solution is level'); break; }
    case 'hoist': { count = 2; note = 'wheel over each bale, either order'; ok(id, replayHoist(s, p.solution), 'stored solution replays'); ok(id, replayHoist(s, [...p.solution.slice(2), ...p.solution.slice(0, 2)]), 'order is free'); ok(id, !replayHoist(s, [{ wheel: 3 }, { pull: 'bale-a' }]), 'wrong hook does not lift'); break; }
    case 'windlass': { const sols = windlassSolutions(s); count = sols.length; note = sols.join('  ;  '); const d = p.solution[0].drum; const c = p.solution[1].crank; ok(id, sols.includes(`drum${d}+crank${c}`), 'stored solution lifts'); break; }
    case 'tackle': { const sols = tackleSolutions(s); count = sols.length; note = sols.join('  ;  '); ok(id, tackleOk(s, p.solution[0].top, p.solution[1].bottom), 'stored solution lifts'); break; }
    case 'wind': {
      const w = windSolutions(s); count = w.atMin.length; note = `fewest bales ${w.min} (${w.atMin.length} ways): ${w.atMin.join('  ;  ')}; all ways within ${s.bales} bales: ${w.sols.length}`;
      ok(id, windOk(s, new Set(p.solution.map((m) => key(...m.bale)))), 'stored solution shelters everyone'); ok(id, p.solution.length <= s.bales, 'within the bale budget');
      if (id === 'two-winds') { ok(id, w.min === s.bales, 'the budget is the minimum'); ok(id, w.atMin.length >= 2, 'more than one solution'); ok(id, w.atMin.every((x) => sharedBale(s, new Set(x.split(' ')))), 'every solution shares bales between animals'); }
      break;
    }
    case 'sky': {
      const rows = [];
      for (const sky of s.skies) {
        const five = skyEnd(sky.rotation, 5); const d5 = Math.hypot(five.end[0] - five.polaris[0], five.end[1] - five.polaris[1]);
        const d4 = (() => { const e = skyEnd(sky.rotation, 4); return Math.hypot(e.end[0] - e.polaris[0], e.end[1] - e.polaris[1]); })();
        const d6 = (() => { const e = skyEnd(sky.rotation, 6); return Math.hypot(e.end[0] - e.polaris[0], e.end[1] - e.polaris[1]); })();
        rows.push(`rot ${sky.rotation}: gap ${five.gap.toFixed(2)} deg, 5 sticks miss by ${d5.toFixed(2)}, 4 by ${d4.toFixed(2)}, 6 by ${d6.toFixed(2)}`);
        ok(id, d5 <= s.tolerance && d4 > s.tolerance + 1 && d6 > s.tolerance, 'only five sticks land on Polaris');
        // Seen facing north, stars turn counter-clockwise about Polaris. A star with a larger right ascension is later: with the Dipper above the
        // pole it must lie to the RIGHT of Dubhe (the handle trails to the right); below the pole, to the left. Every Dipper star must be well above the horizon.
        const P = Object.fromEntries(Object.keys(STAR).map((k) => [k, skyProject(k, sky.rotation)]));
        const alts = ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid'].map((k) => s.latitude + P[k][1]);
        ok(id, Math.min(...alts) > 8, `the whole Dipper is visible (lowest ${Math.min(...alts).toFixed(1)} deg)`);
        const above = P.dubhe[1] > 0;
        if (Math.abs(P.dubhe[0]) < 12) ok(id, above ? P.alkaid[0] > P.dubhe[0] : P.alkaid[0] < P.dubhe[0], 'the handle trails the right way for this hour');
        rows.push(`  Dipper: ${['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid', 'polaris'].map((k) => `${k} (${P[k][0].toFixed(1)}, ${P[k][1].toFixed(1)})`).join(' ')}`);
      }
      count = s.skies.length; note = rows.join('  ;  '); break;
    }
    case 'trail': {
      const dirs = s.clues.map((c) => c.go); const end = followClues(s, dirs); count = 1; ok(id, end[0] === s.answer[0] && end[1] === s.answer[1], `clues end at ${end}`);
      ok(id, s.grid[end[1]][end[0]] === '.', 'the answer cell is open'); ok(id, s.grid.every((row) => row.length === s.cols) && s.grid.length === s.rows, 'grid size');
      // The slate is shown turned startTurn quarter turns clockwise. A player who reads the clues on the turned slate walks these screen directions instead.
      const wrong = [];
      for (let t = 1; t <= 3; t++) { const e = followClues(s, dirs.map((d) => rotateDir(d, t))); wrong.push(e.join(',')); ok(id, !(e[0] === end[0] && e[1] === end[1]), `a slate turned ${t} gives a different cell`); }
      ok(id, (s.startTurn + p.solution[0].turn) % 4 === 0, 'the stored turn aligns north');
      // every clue stops at the landmark it names (or the first blocker is that landmark)
      let at = s.start; s.clues.forEach((cl, i) => { const to = walk(s.grid, at, cl.go); const nc = to[0] + DIR[cl.go][0]; const nr = to[1] + DIR[cl.go][1]; const hit = s.grid[nr]?.[nc]; ok(id, hit === cl.stop, `clue ${i + 1} stops at ${cl.stop} but meets ${hit}`); ok(id, to[0] !== at[0] || to[1] !== at[1], `clue ${i + 1} moves`); at = to; });
      ok(id, Object.keys(s.legend).every((k) => k === '.' || s.grid.join('').includes(k)), 'legend matches the grid');
      note = `answer ${end}; ignoring the turn gives ${wrong.join(' / ')}`; break;
    }
    default: fail(id, `unknown kind ${p.kind}`);
  }
  ok(id, count >= 1, 'at least one solution');
  for (const f of ['intro', 'look', 'step', 'done', 'fact', 'ranch', 'title', 'idea']) ok(id, typeof p[f] === 'string' && p[f].length > 0, `has ${f}`);
  for (const f of ['intro', 'look', 'step', 'done', 'fact']) ok(id, p[f].split(/\s+/).length <= 13, `${f} is ${p[f].split(/\s+/).length} words`);
  results.push({ id, chapter: p.chapter, d: p.d, kind: p.kind, count, note });
}
// difficulty is progressive inside each chapter and across the game
for (const c of CHAPTERS) { const ds = c.puzzles.map((id) => PUZZLES[id].d); ok(`chapter ${c.id}`, ds.every((d, i) => i === 0 || d >= ds[i - 1]), `difficulty rises ${ds}`); }
if (process.argv.includes('--table')) for (const r of results) console.log(`| ${r.id} | ${r.chapter} | ${r.d} | ${r.kind} | ${r.count} | ${r.note} |`);
else for (const r of results) console.log(`${r.id.padEnd(16)} ch${r.chapter} d${String(r.d).padEnd(2)} ${r.kind.padEnd(8)} solutions ${String(r.count).padEnd(3)} ${r.note.slice(0, 150)}`);
console.log(process.exitCode ? 'CHECK FAILED' : `all ${PUZZLE_IDS.length} puzzles verified`);
