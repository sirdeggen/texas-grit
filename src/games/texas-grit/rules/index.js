// The rules of every job kind, pure and without the DOM. A move is a gesture { kind: 'drag'|'tap'|'press', from, to }.
//   init(setup)               -> pieces
//   apply(setup, p, g)        -> { p, fb? , refused? } or null when the gesture means nothing
//   solved(setup, p)          -> boolean
//   next(setup, p)            -> gestures from HER board toward a solution (the first is the next one)
//   solution(setup, moves)    -> the stored solution as gestures from a fresh board
//   sanitize(setup, p)        -> pieces that are safe to load
import { project, gapDeg, KNOTS, SKY_ORDER, STARS } from '../data/sky.js';

const sum = (a) => a.reduce((s, v) => s + v, 0);
const clone = (o) => JSON.parse(JSON.stringify(o));
const num = (v, lo, hi, d = lo) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d; };
const drag = (from, to) => ({ kind: 'drag', from, to });
const tap = (from) => ({ kind: 'tap', from });
const press = (from) => ({ kind: 'press', from });
const ref = (s) => { const i = s.indexOf(':'); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]; };
const ok = (p, extra = {}) => ({ p, ...extra });
const no = (fb, p) => ({ p, refused: true, fb });

// ---------------------------------------------------------------- rails
const poolOf = (s, p) => { const pool = [...s.rails]; for (const g of p.placed) for (const l of g) { const i = pool.indexOf(l); if (i >= 0) pool.splice(i, 1); } return pool; };
export const rails = {
  init: (s) => ({ placed: s.gaps.map(() => []) }),
  pool: poolOf,
  remaining: (s, p) => s.gaps.map((g, i) => g - sum(p.placed[i])),
  apply(s, p, g) {
    const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || '');
    if (g.kind !== 'drag') return null;
    if (k === 'rail' && tk === 'gap') {
      const len = +v; const gi = +tv; if (!poolOf(s, p).includes(len) || !(gi in s.gaps)) return null;
      if (sum(p.placed[gi]) + len > s.gaps[gi]) return no('rails-long', p);
      const q = clone(p); q.placed[gi].push(len); return ok(q);
    }
    if (k === 'placed') {
      const len = +v; const gi = p.placed.findIndex((a) => a.includes(len)); if (gi < 0) return null; const q = clone(p); q.placed[gi].splice(q.placed[gi].indexOf(len), 1);
      if (tk === 'gap') { const gj = +tv; if (sum(q.placed[gj]) + len > s.gaps[gj]) return no('rails-long', p); q.placed[gj].push(len); }
      return ok(q);
    }
    return null;
  },
  solved: (s, p) => s.gaps.every((g, i) => sum(p.placed[i]) === g),
  next(s, p) {
    const rem = rails.remaining(s, p); const pool = poolOf(s, p); if (rem.some((r) => r < 0)) return [drag(`placed:${p.placed.flat().at(-1)}`, 'tray')];
    const out = []; const solve = (i, left, acc) => { if (left.every((r) => r === 0)) { out.push(...acc); return true; } if (i >= pool.length) return false;
      for (let k = 0; k < left.length; k++) if (left[k] >= pool[i]) { left[k] -= pool[i]; acc.push(drag(`rail:${pool[i]}`, `gap:${k}`)); if (solve(i + 1, left, acc)) return true; acc.pop(); left[k] += pool[i]; }
      return solve(i + 1, left, acc); };
    if (solve(0, [...rem], [])) return out;
    const last = p.placed.flat().at(-1); return last ? [drag(`placed:${last}`, 'tray')] : [];
  },
  solution: (s, moves) => moves.map((m) => drag(`rail:${m.place}`, `gap:${m.gap}`)),
  sanitize(s, p) { const q = { placed: s.gaps.map(() => []) }; const pool = [...s.rails]; (Array.isArray(p?.placed) ? p.placed : []).slice(0, s.gaps.length).forEach((g, i) => { if (!Array.isArray(g)) return; for (const l of g) { const n = Number(l); const k = pool.indexOf(n); if (k >= 0 && sum(q.placed[i]) + n <= s.gaps[i]) { q.placed[i].push(n); pool.splice(k, 1); } } }); return q; },
};

// ---------------------------------------------------------------- bales
const baleNeed = (s) => { for (let t = Math.floor(s.need / 10); t >= 0; t--) { const o = s.need - 10 * t; const ties = Math.max(0, t - s.tens); if (ties > 0 && !s.tie) continue; if (s.ones - 10 * ties < o) continue; if (t + o <= s.slots) return { t, o }; } return { t: 0, o: s.need }; };
export const bales = {
  init: (s) => ({ tens: s.tens, ones: s.ones, loaded: [] }),
  total: (p) => sum(p.loaded.map((x) => (x === 't' ? 10 : 1))),
  apply(s, p, g) {
    const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); if (g.kind !== 'drag') return null; const q = clone(p);
    if (k === 'barn' && tk === 'wagon') { if (p.loaded.length >= s.slots) return no('bales-full', p); if (v === 'ten' && q.tens > 0) { q.tens--; q.loaded.push('t'); return ok(q); } if (v === 'one' && q.ones > 0) { q.ones--; q.loaded.push('o'); return ok(q); } return null; }
    if (k === 'barn' && v === 'ten' && tk === 'barn' && tv === 'ones' && s.tie) { if (q.tens < 1) return null; q.tens--; q.ones += 10; return ok(q, { untied: true }); }
    if (k === 'tool' && v === 'twine' && tk === 'barn' && s.tie) { if (q.ones < 10) return no('bales-few', p); q.ones -= 10; q.tens++; return ok(q, { tied: true }); }
    if (k === 'loaded') { const i = +v; const x = q.loaded[i]; if (!x) return null; q.loaded.splice(i, 1); if (x === 't') q.tens++; else q.ones++; return ok(q); }
    return null;
  },
  solved: (s, p) => bales.total(p) === s.need,
  next(s, p) {
    const { t, o } = baleNeed(s); const lt = p.loaded.filter((x) => x === 't').length; const lo = p.loaded.length - lt;
    if (lt > t) return [drag(`loaded:${p.loaded.lastIndexOf('t')}`, 'barn')];
    if (lo > o) return [drag(`loaded:${p.loaded.lastIndexOf('o')}`, 'barn')];
    const needT = t - lt; const needO = o - lo; const out = []; let tens = p.tens; let ones = p.ones;
    // tied stacks can be cut loose again, so a board that tied too many is never a dead end
    while (ones < needO && tens > needT && s.tie) { out.push(drag('barn:ten', 'barn:ones')); tens--; ones += 10; }
    for (let i = 0; i < needT; i++) { if (tens < 1) { out.push({ kind: 'drag', from: 'tool:twine', to: 'barn:ones' }); tens++; ones -= 10; } out.push(drag('barn:ten', 'wagon')); tens--; }
    for (let i = 0; i < needO; i++) out.push(drag('barn:one', 'wagon'));
    return out;
  },
  solution: (s, moves) => moves.map((m) => (m.tie ? drag('tool:twine', 'barn:ones') : drag(m.load === 'ten' ? 'barn:ten' : 'barn:one', 'wagon'))).flatMap((g, i) => g),
  sanitize(s, p) {
    const q = { tens: s.tens, ones: s.ones, loaded: [] };
    if (s.tie) {
      // a tied ten is part of the saved board: keep the stored loaded list and counts when they still add up to the same bales
      const loaded = (Array.isArray(p?.loaded) ? p.loaded : []).filter((x) => x === 't' || x === 'o').slice(0, s.slots); const t = num(p?.tens, 0, 20, -1); const o = num(p?.ones, 0, 40, -1);
      const lt = loaded.filter((x) => x === 't').length; const lo = loaded.length - lt; const all = s.tens * 10 + s.ones;
      if (t >= 0 && o >= 0 && (t + lt) * 10 + (o + lo) === all) { q.tens = t; q.ones = o; q.loaded = loaded; }
      return q;
    }
    for (const x of Array.isArray(p?.loaded) ? p.loaded : []) { if (q.loaded.length >= s.slots) break; if (x === 't' && q.tens > 0) { q.tens--; q.loaded.push('t'); } else if (x === 'o' && q.ones > 0) { q.ones--; q.loaded.push('o'); } }
    return q;
  },
};

// ---------------------------------------------------------------- recount
export const recount = {
  init: (s) => ({ stacks: [...s.stacks], loose: s.loose, board: 0, slip: [null, null], given: false, wrong: 0 }),
  total: (p) => sum(p.stacks) + p.loose + p.board,
  /** Every stack has been opened or is a full ten, and no bale is loose: the count has really been made. */
  counted: (p) => p.stacks.every((n) => n === 0 || n === 10) && p.loose === 0,
  apply(s, p, g) {
    const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    if (g.kind === 'drag' && k === 'stack' && (tk === 'board' || tk === 'row')) { const i = +v; if (!(q.stacks[i] > 0)) return null; if (q.board + q.stacks[i] > 20) return no('recount-full', p); q.board += q.stacks[i]; q.stacks[i] = 0; return ok(q, { counted: true }); }
    if (g.kind === 'drag' && k === 'loose' && (tk === 'board' || tk === 'row')) { if (q.loose < 1) return null; if (q.board + q.loose > 20) return no('recount-full', p); q.board += q.loose; q.loose = 0; return ok(q, { counted: true }); }
    if (g.kind === 'drag' && k === 'tool' && v === 'twine' && tk === 'row') { if (q.board < 10) return no('recount-row', p); q.board -= 10; const z = q.stacks.indexOf(0); if (z >= 0) q.stacks[z] = 10; else q.stacks.push(10); return ok(q, { tied: true }); }
    if (g.kind === 'drag' && k === 'tile' && tk === 'slot') { q.slip[tv === 'tens' ? 0 : 1] = +v; return ok(q, { digit: +v }); }
    if (g.kind === 'tap' && k === 'slot') { q.slip[v === 'tens' ? 0 : 1] = null; return ok(q); }
    if (g.kind === 'press' && k === 'give') { if (q.slip[1] === null) return no('recount-slip', p); const val = 10 * (q.slip[0] ?? 0) + q.slip[1]; const counted = recount.counted(q);
      // The number is told only once every stack has been counted; a lucky guess still has to be counted.
      if (!counted) { if (val === recount.total(q)) return no('recount-count', p); q.wrong++; q.slip = [null, null]; return { p: q, refused: true, fb: 'recount-count' }; }
      if (val === recount.total(q)) { q.given = true; return ok(q, { given: val }); } q.wrong++; const slipped = val; q.slip = [null, null]; return ok(q, { wrongSlip: slipped, truth: recount.total(q) }); }
    return null;
  },
  solved: (s, p) => p.given,
  next(s, p) {
    const out = []; const total = recount.total(p);
    if (!recount.counted(p)) {
      const i = p.stacks.findIndex((x) => x > 0 && x < 10);
      if (i >= 0 && p.board + p.stacks[i] <= 20) return [drag(`stack:${i}`, 'board')];
      if (p.loose > 0 && p.board + p.loose <= 20) return [drag('loose', 'board')];
      if (p.board >= 10) return [drag('tool:twine', 'row:1')];
      const j = p.stacks.findIndex((x) => x > 0); return [drag(`stack:${j >= 0 ? j : 0}`, 'board')];
    }
    const t = Math.floor(total / 10); const o = total % 10;
    if (p.slip[0] !== t) out.push(drag(`tile:${t}`, 'slot:tens')); if (p.slip[1] !== o) out.push(drag(`tile:${o}`, 'slot:ones')); out.push(press('give')); return out;
  },
  solution(s, moves) { const out = []; for (const m of moves) { if (m.untie !== undefined) out.push(drag(`stack:${m.untie}`, 'board')); else if (m.tie) out.push(drag('tool:twine', 'row:1')); else if (m.slip !== undefined) { out.push(drag('loose', 'board')); out.push(drag(`tile:${Math.floor(m.slip / 10)}`, 'slot:tens')); out.push(drag(`tile:${m.slip % 10}`, 'slot:ones')); } else if (m.give) out.push(press('give')); } return out; },
  sanitize(s, p) { const q = recount.init(s); if (p && Array.isArray(p.stacks) && p.stacks.length >= 6) { const st = p.stacks.slice(0, 12).map((x) => num(x, 0, 10, 0)); const bo = num(p.board, 0, 20, 0); const lo = num(p.loose, 0, 20, 0); if (sum(st) + bo + lo === sum(s.stacks) + s.loose) { q.stacks = st; q.board = bo; q.loose = lo; } } if (Array.isArray(p?.slip)) q.slip = [p.slip[0] === null ? null : num(p.slip[0], 0, 9, 0), p.slip[1] === null ? null : num(p.slip[1], 0, 9, 0)]; q.given = p?.given === true && recount.total(q) === 10 * (q.slip[0] ?? 0) + (q.slip[1] ?? 0); q.wrong = num(p?.wrong, 0, 99, 0); return q; },
};

// ---------------------------------------------------------------- seesaw
const seesawCounts = (s) => { const out = []; const pos = s.positions; const rec = (i, left, acc, torque) => { if (i === pos.length) { if (torque + sum(s.fixed.map((f) => f.w * f.pos)) === 0 && left < s.bales) out.push(acc.slice()); return; } for (let n = 0; n <= Math.min(s.maxPerNotch, left); n++) { acc.push(n); rec(i + 1, left - n, acc, torque + n * pos[i]); acc.pop(); } }; rec(0, s.bales, [], 0); return out; };
export const seesaw = {
  init: () => ({ bales: {} }),
  torque: (s, p) => sum(Object.entries(p.bales).map(([pos, n]) => +pos * n)) + sum(s.fixed.map((f) => f.w * f.pos)),
  count: (p) => sum(Object.values(p.bales)),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    if (k === 'placed') { const from = +v; if (!(q.bales[from] > 0)) return null; q.bales[from]--; if (!q.bales[from]) delete q.bales[from]; if (tk === 'notch') { const to = +tv; if ((q.bales[to] || 0) >= s.maxPerNotch) return no('seesaw-full', p); q.bales[to] = (q.bales[to] || 0) + 1; } return ok(q); }
    if (k === 'bale' && tk === 'notch') { const to = +tv; if (seesaw.count(q) >= s.bales || !s.positions.includes(to)) return null; if ((q.bales[to] || 0) >= s.maxPerNotch) return no('seesaw-full', p); q.bales[to] = (q.bales[to] || 0) + 1; return ok(q); }
    return null;
  },
  solved: (s, p) => seesaw.count(p) > 0 && seesaw.torque(s, p) === 0,
  next(s, p) {
    const sols = seesawCounts(s); let best = null; let bs = -1e9;
    for (const c of sols) { let score = 0; s.positions.forEach((pos, i) => { const have = p.bales[pos] || 0; score -= Math.abs(have - c[i]) * 3; }); score -= sum(c); if (score > bs) { bs = score; best = c; } }
    const out = []; s.positions.forEach((pos, i) => { const have = p.bales[pos] || 0; for (let k = have; k > best[i]; k--) out.push(drag(`placed:${pos}`, 'tray')); });
    s.positions.forEach((pos, i) => { const have = p.bales[pos] || 0; for (let k = have; k < best[i]; k++) out.push(drag('bale:0', `notch:${pos}`)); });
    return out.sort((a, b) => (a.to === 'tray' ? -1 : 1) - (b.to === 'tray' ? -1 : 1));
  },
  solution: (s, moves) => moves.map((m) => drag('bale:0', `notch:${m.bale}`)),
  sanitize(s, p) { const q = { bales: {} }; for (const [k, n] of Object.entries(p?.bales || {})) { const pos = +k; if (!s.positions.includes(pos)) continue; const c = Math.min(s.maxPerNotch, num(n, 0, 9, 0)); if (c > 0 && seesaw.count(q) + c <= s.bales) q.bales[pos] = c; } return q; },
};

// ---------------------------------------------------------------- lift (the boulder)
export const liftInfo = (s, p) => { const f = p.fulcrum; const effort = sum(p.units.map((u) => u - f)); const loadT = s.load.w * (f - s.load.pos); const lifts = effort > loadT; const rise = (s.drop * (f - s.load.pos)) / (s.len - f); return { effort, loadT, lifts, rise, enough: lifts && rise >= s.rise }; };
const liftSols = (s) => { const out = []; for (const f of s.fulcrums) { const cells = []; for (let q = f + 1; q <= s.len; q++) cells.push(q); const rec = (i, left, acc) => { if (left === 0) { if (liftInfo(s, { fulcrum: f, units: acc }).enough) out.push({ f, units: acc.slice() }); return; } if (i >= cells.length) return; for (let n = 0; n <= Math.min(s.maxPerNotch, left); n++) rec(i + 1, left - n, [...acc, ...Array(n).fill(cells[i])]); }; rec(0, s.units, []); } return out; };
export const lift = {
  init: (s) => ({ fulcrum: s.fulcrums[Math.floor(s.fulcrums.length / 2)], units: [] }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    if (k === 'rock' && tk === 'fulcrum') { const f = +tv; if (!s.fulcrums.includes(f)) return null; q.fulcrum = f; q.units = q.units.filter((u) => u > f); return ok(q); }
    const count = (a, at) => a.filter((u) => u === at).length;
    if (k === 'placed') { const from = +v; const i = q.units.indexOf(from); if (i < 0) return null; q.units.splice(i, 1); if (tk === 'notch') { const to = +tv; if (to <= q.fulcrum || count(q.units, to) >= s.maxPerNotch) return no('lift-bad', p); q.units.push(to); q.units.sort((a, b) => a - b); } return ok(q); }
    if (k === 'unit' && tk === 'notch') { const to = +tv; if (q.units.length >= s.units) return null; if (to <= q.fulcrum || to > s.len) return no('lift-bad', p); if (count(q.units, to) >= s.maxPerNotch) return no('lift-full', p); q.units.push(to); q.units.sort((a, b) => a - b); return ok(q); }
    return null;
  },
  solved: (s, p) => p.units.length > 0 && liftInfo(s, p).enough,
  next(s, p) {
    const sols = liftSols(s); let best = null; let bs = -1e9;
    for (const c of sols) { let score = c.f === p.fulcrum ? 10 : 0; const have = [...p.units]; for (const u of c.units) { const i = have.indexOf(u); if (i >= 0) { have.splice(i, 1); score += 3; } } if (score > bs) { bs = score; best = c; } }
    const out = []; if (p.fulcrum !== best.f) { out.push(drag('rock', `fulcrum:${best.f}`)); }
    const have = p.fulcrum === best.f ? [...p.units] : []; const need = [...best.units];
    for (const u of [...have]) { const i = need.indexOf(u); if (i >= 0) need.splice(i, 1); else out.push(drag(`placed:${u}`, 'tray')); }
    for (const u of need) out.push(drag('unit:0', `notch:${u}`)); return out;
  },
  solution(s, moves) { const out = []; for (const m of moves) { if (m.fulcrum !== undefined) out.push(drag('rock', `fulcrum:${m.fulcrum}`)); else out.push(drag('unit:0', `notch:${m.unit}`)); } return out; },
  sanitize(s, p) { const q = lift.init(s); const f = num(p?.fulcrum, 1, 7, q.fulcrum); if (s.fulcrums.includes(f)) q.fulcrum = f; for (const u of Array.isArray(p?.units) ? p.units : []) { const n = num(u, 0, s.len, 0); if (n > q.fulcrum && q.units.filter((x) => x === n).length < s.maxPerNotch && q.units.length < s.units) q.units.push(n); } q.units.sort((a, b) => a - b); return q; },
};

// ---------------------------------------------------------------- barrow
export const barrowForce = (s, p) => sum(s.loads.map((l) => (p.slots[l.id] ? p.slots[l.id] * l.w : 0))) / s.handle;
const barrowSols = (s) => { const out = []; const rec = (i, used, acc) => { if (i === s.loads.length) { if (sum(acc.map((x, k) => x * s.loads[k].w)) <= s.strength * s.handle) out.push(acc.slice()); return; } for (const sl of s.slots) if (!used.has(sl)) { used.add(sl); acc.push(sl); rec(i + 1, used, acc); acc.pop(); used.delete(sl); } }; rec(0, new Set(), []); return out; };
export const barrow = {
  init: (s) => ({ slots: Object.fromEntries(s.loads.map((l) => [l.id, null])) }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); if (k !== 'load' || !(v in p.slots)) return null; const q = clone(p);
    if (tk === 'slot') { const n = +tv; if (!s.slots.includes(n)) return null; if (Object.entries(q.slots).some(([id, sl]) => sl === n && id !== v)) return no('barrow-taken', p); q.slots[v] = n; return ok(q); }
    q.slots[v] = null; return ok(q);
  },
  solved: (s, p) => Object.values(p.slots).every((x) => x !== null) && barrowForce(s, p) <= s.strength,
  next(s, p) {
    const sols = barrowSols(s); let best = null; let bs = -1; for (const c of sols) { const score = s.loads.reduce((a, l, i) => a + (p.slots[l.id] === c[i] ? 1 : 0), 0); if (score > bs) { bs = score; best = c; } }
    const out = []; const taken = (n) => s.loads.find((l, i) => p.slots[l.id] === n && best[i] !== n);
    s.loads.forEach((l, i) => { if (p.slots[l.id] === best[i]) return; const blocker = taken(best[i]); if (blocker) out.push(drag(`load:${blocker.id}`, 'tray')); out.push(drag(`load:${l.id}`, `slot:${best[i]}`)); }); return out;
  },
  solution: (s, moves) => moves.map((m) => drag(`load:${m.load}`, `slot:${m.slot}`)),
  sanitize(s, p) { const q = barrow.init(s); const used = new Set(); for (const l of s.loads) { const n = Number(p?.slots?.[l.id]); if (s.slots.includes(n) && !used.has(n)) { q.slots[l.id] = n; used.add(n); } } return q; },
};

// ---------------------------------------------------------------- chime
const SLOTS = ['top.right', 'mid.left', 'low.left', 'low.right'];
export const chimeInfo = (s, p) => { const L = s.rodLen; const h = (k) => p.hung[k] || 0; const low = h('low.left') + h('low.right'); const mid = h('mid.left') + low; const rods = { low: { left: h('low.left'), right: h('low.right'), piv: p.pivots.low }, mid: { left: h('mid.left'), right: low, piv: p.pivots.mid }, top: { left: mid + h('mid.left') * 0 === mid ? mid : mid, right: h('top.right'), piv: p.pivots.top } };
  for (const r of Object.values(rods)) { r.torque = r.left * r.piv - r.right * (L - r.piv); r.level = r.left > 0 && r.right > 0 && r.torque === 0; } return rods; };
const chimeSols = (s) => { const out = []; const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((q) => [x, ...q]))); for (const [X, Y, Z, W] of perm(s.charms)) for (let p3 = 1; p3 < s.rodLen; p3++) for (let p2 = 1; p2 < s.rodLen; p2++) for (let p1 = 1; p1 < s.rodLen; p1++) { const lv = (a, b, pp) => a * pp === b * (s.rodLen - pp); if (lv(Z, W, p3) && lv(Y, Z + W, p2) && lv(Y + Z + W, X, p1)) out.push({ hung: { 'top.right': X, 'mid.left': Y, 'low.left': Z, 'low.right': W }, pivots: { top: p1, mid: p2, low: p3 } }); } return out; };
export const chime = {
  init: (s) => ({ hung: {}, pivots: { top: 3, mid: 3, low: 3 } }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    if (k === 'charm') { const w = +v; if (!s.charms.includes(w)) return null; for (const key of SLOTS) if (q.hung[key] === w) delete q.hung[key]; if (tk === 'hook') { if (!SLOTS.includes(tv)) return null; if (q.hung[tv] && q.hung[tv] !== w) return no('chime-taken', p); q.hung[tv] = w; } return ok(q); }
    if (k === 'string' && tk === 'notch') { const [rod, n] = tv.split('.'); if (!(rod in q.pivots) || rod !== v) return null; const nn = +n; if (!(nn >= 1 && nn < s.rodLen)) return null; q.pivots[rod] = nn; return ok(q); }
    return null;
  },
  solved(s, p) { if (SLOTS.some((k) => !p.hung[k])) return false; const r = chimeInfo(s, p); return r.top.level && r.mid.level && r.low.level; },
  next(s, p) {
    const sols = chimeSols(s); let best = null; let bs = -1; for (const c of sols) { let score = 0; for (const k of SLOTS) if (p.hung[k] === c.hung[k]) score += 2; for (const r of ['top', 'mid', 'low']) if (p.pivots[r] === c.pivots[r]) score += 1; if (score > bs) { bs = score; best = c; } }
    const out = []; for (const k of SLOTS) if (p.hung[k] !== best.hung[k]) { const other = SLOTS.find((o) => o !== k && p.hung[o] === best.hung[k]); if (p.hung[k] && p.hung[k] !== best.hung[k]) out.push(drag(`charm:${p.hung[k]}`, 'tray')); void other; out.push(drag(`charm:${best.hung[k]}`, `hook:${k}`)); }
    for (const r of ['low', 'mid', 'top']) if (p.pivots[r] !== best.pivots[r]) out.push(drag(`string:${r}`, `notch:${r}.${best.pivots[r]}`)); return out;
  },
  solution(s, moves) { const out = []; for (const m of moves) { if (m.hang) out.push(drag(`charm:${m.hang}`, `hook:${m.at}`)); else out.push(drag(`string:${m.pivot}`, `notch:${m.pivot}.${m.at}`)); } return out; },
  sanitize(s, p) { const q = chime.init(s); const used = new Set(); for (const k of SLOTS) { const w = Number(p?.hung?.[k]); if (s.charms.includes(w) && !used.has(w)) { q.hung[k] = w; used.add(w); } } for (const r of ['top', 'mid', 'low']) { const n = Number(p?.pivots?.[r]); if (n >= 1 && n < s.rodLen) q.pivots[r] = Math.round(n); } return q; },
};

// ---------------------------------------------------------------- hoist
export const hoist = {
  init: () => ({ wheel: null, up: [] }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    if (k === 'wheel') { if (tk === 'hook') { const n = +tv; if (!(n >= 1 && n <= s.hooks)) return null; q.wheel = n; return ok(q); } q.wheel = null; return ok(q); }
    if (k === 'rope') { const l = s.loads.find((x) => x.x === p.wheel && !p.up.includes(x.id)); if (p.wheel === null) return no('hoist-nowheel', p); if (!l) { const near = s.loads.filter((x) => !p.up.includes(x.id)).sort((a, b) => Math.abs(a.x - p.wheel) - Math.abs(b.x - p.wheel))[0]; return no('hoist-swing', p, near); } q.up.push(l.id); return ok(q, { lifted: l.id }); }
    return null;
  },
  solved: (s, p) => p.up.length === s.loads.length,
  next(s, p) { const l = s.loads.filter((x) => !p.up.includes(x.id)).sort((a, b) => a.x - b.x)[0]; if (!l) return []; return p.wheel !== l.x ? [drag('wheel', `hook:${l.x}`), drag('rope', 'ground')] : [drag('rope', 'ground')]; },
  solution: (s, moves) => moves.map((m) => (m.wheel !== undefined ? drag('wheel', `hook:${m.wheel}`) : drag('rope', 'ground'))),
  sanitize(s, p) { const q = hoist.init(); const w = Number(p?.wheel); if (w >= 1 && w <= s.hooks) q.wheel = Math.round(w); for (const id of Array.isArray(p?.up) ? p.up : []) if (s.loads.some((l) => l.id === id) && !q.up.includes(id)) q.up.push(id); return q; },
};

// ---------------------------------------------------------------- windlass
export const windlassForce = (s, p) => (p.drum && p.crank ? (s.weight * p.drum) / p.crank : null);
export const windlass = {
  init: () => ({ drum: null, crank: null, lifted: 0 }),
  apply(s, p, g) {
    const [k, v] = ref(g.from); const q = clone(p);
    if (g.kind === 'drag' && k === 'drum' && s.drums.includes(+v)) { q.drum = +v; q.lifted = 0; return ok(q); }
    if (g.kind === 'drag' && k === 'crank' && s.cranks.includes(+v)) { q.crank = +v; q.lifted = 0; return ok(q); }
    if (g.kind === 'press' && k === 'turn') { if (!q.drum || !q.crank) return no('windlass-none', p); if (windlassForce(s, q) > s.strength) return no('windlass-hard', p); q.lifted = Math.min(1, q.lifted + 1 / 3); return ok(q, { turned: true }); }
    return null;
  },
  solved: (s, p) => p.lifted >= 0.999,
  next(s, p) {
    let best = null; let bs = 9; for (const r of s.drums) for (const c of s.cranks) if ((s.weight * r) / c <= s.strength) { const d = (p.drum === r ? 0 : 1) + (p.crank === c ? 0 : 1); if (d < bs) { bs = d; best = [r, c]; } }
    const out = []; if (p.drum !== best[0]) out.push(drag(`drum:${best[0]}`, 'axle')); if (p.crank !== best[1]) out.push(drag(`crank:${best[1]}`, 'axle')); const turns = Math.ceil((1 - (p.drum === best[0] && p.crank === best[1] ? p.lifted : 0)) * 3 - 1e-6); for (let i = 0; i < turns; i++) out.push(press('turn')); return out;
  },
  solution: (s, moves) => { const out = []; for (const m of moves) { if (m.drum) out.push(drag(`drum:${m.drum}`, 'axle')); else if (m.crank) out.push(drag(`crank:${m.crank}`, 'axle')); else if (m.turn) for (let i = 0; i < 3; i++) out.push(press('turn')); } return out; },
  sanitize(s, p) { const q = windlass.init(); if (s.drums.includes(+p?.drum)) q.drum = +p.drum; if (s.cranks.includes(+p?.crank)) q.crank = +p.crank; const l = Number(p?.lifted); q.lifted = q.drum && q.crank && windlassForce(s, q) <= s.strength && l >= 0 && l <= 1 ? Math.round(l * 3) / 3 : 0; return q; },
};

// ---------------------------------------------------------------- tackle
export const tackleN = (p) => (p.bottom >= 1 ? 2 * p.bottom : 1);
export const tackleOk = (s, t, b) => t >= 1 && t >= b && s.weight / (b >= 1 ? 2 * b : 1) <= s.strength && (b >= 1 ? 2 * b : 1) * s.height <= s.rope;
export const tackle = {
  init: () => ({ top: 0, bottom: 0, rise: 0, used: 0 }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    const reset = () => { q.rise = 0; q.used = 0; };
    if (k === 'wheel' || k === 'placed') {
      if (k === 'placed') { const [side] = v.split(':'); if (side === 'top' && q.top > 0) q.top--; else if (side === 'bottom' && q.bottom > 0) q.bottom--; else return null; }
      if (tk === 'top') { if (q.top >= s.top) return no('tackle-full', p); q.top++; } else if (tk === 'bottom') { if (q.bottom >= s.bottom) return no('tackle-full', p); q.bottom++; } else if (k !== 'placed') return null;
      reset(); return ok(q);
    }
    if (k === 'rope') {
      if (q.bottom > q.top || q.top < 1) return no('tackle-reach', p); const n = tackleN(q); if (s.weight / n > s.strength) return no('tackle-hard', p);
      const left = s.rope - q.used; if (left <= 0) return no('tackle-out', p); const use = Math.min(4, left); q.used += use; q.rise = Math.min(s.height, q.rise + use / n); return ok(q, { pulled: true, out: use < 4 && q.rise < s.height - 1e-9 });
    }
    return null;
  },
  solved: (s, p) => p.rise >= s.height - 1e-9,
  next(s, p) {
    let best = null; let bs = 99; for (let t = 0; t <= s.top; t++) for (let b = 0; b <= s.bottom; b++) if (tackleOk(s, t, b)) { const d = Math.abs(t - p.top) + Math.abs(b - p.bottom); if (d < bs) { bs = d; best = [t, b]; } }
    const out = []; for (let i = p.top; i > best[0]; i--) out.push(drag(`placed:top:${i - 1}`, 'tray')); for (let i = p.bottom; i > best[1]; i--) out.push(drag(`placed:bottom:${i - 1}`, 'tray'));
    const same = p.top === best[0] && p.bottom === best[1]; for (let i = Math.min(p.top, best[0]); i < best[0]; i++) out.push(drag('wheel:0', `top:${i}`)); for (let i = Math.min(p.bottom, best[1]); i < best[1]; i++) out.push(drag('wheel:0', `bottom:${i}`));
    const n = best[1] >= 1 ? 2 * best[1] : 1; const pulls = Math.ceil(((s.height - (same ? p.rise : 0)) * n) / 4 - 1e-9); for (let i = 0; i < pulls; i++) out.push(drag('rope', 'ground')); return out;
  },
  solution(s, moves) { const out = []; for (const m of moves) { if (m.top) for (let i = 0; i < m.top; i++) out.push(drag('wheel:0', `top:${i}`)); else if (m.bottom) for (let i = 0; i < m.bottom; i++) out.push(drag('wheel:0', `bottom:${i}`)); else if (m.pull) { const n = 2 * (moves.find((x) => x.bottom)?.bottom || 0) || 1; for (let i = 0; i < Math.ceil((s.height * n) / 4); i++) out.push(drag('rope', 'ground')); } } return out; },
  sanitize(s, p) { const q = tackle.init(); q.top = num(p?.top, 0, s.top, 0); q.bottom = num(p?.bottom, 0, s.bottom, 0); const r = Number(p?.rise); const u = Number(p?.used); if (r >= 0 && r <= s.height && u >= 0 && u <= s.rope && tackleOk(s, q.top, q.bottom)) { q.rise = r; q.used = u; } return q; },
};

// ---------------------------------------------------------------- wind
const key = (c, r) => `${c},${r}`;
export const UPWIND = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
export const isCalm = (bales, c, r, w) => { const [dx, dy] = UPWIND[w]; const has = (x, y) => bales.some((b) => b[0] === x && b[1] === y); return has(c + dx, r + dy) || has(c + 2 * dx, r + 2 * dy); };
export const windOk = (s, bales) => s.animals.every((a) => s.winds.every((w) => isCalm(bales, a.c, a.r, w)));
const windSols = (s) => { const an = new Set(s.animals.map((a) => key(a.c, a.r))); const cand = new Set(); for (const a of s.animals) for (const w of s.winds) for (const k of [1, 2]) { const c = a.c + UPWIND[w][0] * k; const r = a.r + UPWIND[w][1] * k; if (c >= 0 && r >= 0 && c < s.cols && r < s.rows && !an.has(key(c, r))) cand.add(key(c, r)); } const cs = [...cand]; const sols = []; const cur = []; const rec = (i) => { if (windOk(s, cur.map((x) => x.split(',').map(Number)))) { sols.push(cur.map((x) => x.split(',').map(Number))); return; } if (cur.length === s.bales) return; for (let k = i; k < cs.length; k++) { cur.push(cs[k]); rec(k + 1); cur.pop(); } }; rec(0); return sols; };
export const wind = {
  init: () => ({ bales: [] }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p);
    const cell = (str) => str.split(',').map(Number); const inGrid = (c, r) => c >= 0 && r >= 0 && c < s.cols && r < s.rows;
    if (k === 'placed') { const [c, r] = cell(v); const i = q.bales.findIndex((b) => b[0] === c && b[1] === r); if (i < 0) return null; q.bales.splice(i, 1); }
    else if (k !== 'bale') return null;
    if (tk === 'cell') { const [c, r] = cell(tv); if (!inGrid(c, r) || s.animals.some((a) => a.c === c && a.r === r) || q.bales.some((b) => b[0] === c && b[1] === r)) return no('wind-bad', p); if (q.bales.length >= s.bales) return no('wind-none', p); q.bales.push([c, r]); } else if (k === 'bale') return null;
    return ok(q);
  },
  solved: (s, p) => windOk(s, p.bales),
  next(s, p) {
    const sols = windSols(s); let best = null; let bs = -1e9; for (const c of sols) { const inter = p.bales.filter((b) => c.some((x) => x[0] === b[0] && x[1] === b[1])).length; const score = inter * 3 - (p.bales.length - inter) - c.length; if (score > bs) { bs = score; best = c; } }
    const out = []; for (const b of p.bales) if (!best.some((x) => x[0] === b[0] && x[1] === b[1])) out.push(drag(`placed:${b[0]},${b[1]}`, 'tray')); for (const x of best) if (!p.bales.some((b) => b[0] === x[0] && b[1] === x[1])) out.push(drag('bale', `cell:${x[0]},${x[1]}`)); return out;
  },
  solution: (s, moves) => moves.map((m) => drag('bale', `cell:${m.bale[0]},${m.bale[1]}`)),
  sanitize(s, p) { const q = wind.init(); for (const b of Array.isArray(p?.bales) ? p.bales : []) { const c = Math.round(Number(b?.[0])); const r = Math.round(Number(b?.[1])); if (c >= 0 && r >= 0 && c < s.cols && r < s.rows && !s.animals.some((a) => a.c === c && a.r === r) && !q.bales.some((x) => x[0] === c && x[1] === r) && q.bales.length < s.bales) q.bales.push([c, r]); } return q; },
  solutions: windSols,
};

// ---------------------------------------------------------------- sky
export const skyRot = (s, p) => SKY_ORDER[Math.min(p.sky, 1)];
const bearing = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const angDiff = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return Math.abs(d); };
export const skyGeom = (s, p) => { const rot = skyRot(s, p); const P = (n) => project(n, rot); const gap = gapDeg(rot); const line = bearing(P('merak'), P('dubhe')); const head = p.head ? P(p.head) : null; const end = head && p.tail !== null ? [head[0] + Math.cos((p.tail * Math.PI) / 180) * gap * KNOTS, head[1] + Math.sin((p.tail * Math.PI) / 180) * gap * KNOTS] : null; const pol = P('polaris'); const miss = end ? Math.hypot(end[0] - pol[0], end[1] - pol[1]) : null; return { rot, gap, line, head, end, pol, miss, P }; };
export const sky = {
  init: () => ({ sky: 0, head: null, tail: null, solved: [] }),
  apply(s, p, g) {
    if (g.kind !== 'drag') return null; const [k, v] = ref(g.from); const [tk, tv] = ref(g.to || ''); const q = clone(p); const geo = skyGeom(s, q);
    if (k === 'pin' && v === 'head' && tk === 'star') { if (!(tv in STARS)) return null; q.head = tv; q.tail = null; if (tv === 'merak') q.tail = geo.line; else if (tv === 'dubhe') q.tail = (geo.line + 90) % 360; return ok(q, { head: tv }); }
    if (k === 'pin' && v === 'tail') { if (!q.head) return no('sky-nohead', p); let ang; if (tk === 'angle') ang = +tv; else if (tk === 'star') ang = bearing(geo.P(q.head), geo.P(tv)); else return null; if (q.head === 'dubhe' && angDiff(ang, geo.line) <= 10) ang = geo.line; q.tail = ((ang % 360) + 360) % 360; if (sky.atPolaris(s, q) && !q.solved.includes(q.sky)) { q.solved.push(q.sky); return ok(q, { tail: q.tail, skyDone: q.sky }); } return ok(q, { tail: q.tail }); }
    return null;
  },
  atPolaris: (s, p) => { const g = skyGeom(s, p); return p.head === 'dubhe' && g.miss !== null && angDiff(p.tail, g.line) < 0.01 && g.miss <= s.tolerance; },
  solved: (s, p) => p.solved.includes(0) && p.solved.includes(1),
  advance: (p) => ({ sky: Math.min(1, p.sky + 1), head: null, tail: null, solved: [...p.solved] }),
  next(s, p) { if (p.solved.includes(p.sky)) return []; if (p.head !== 'merak' && p.head !== 'dubhe') return [drag('pin:head', 'star:merak')]; if (p.head === 'merak') return [drag('pin:head', 'star:dubhe')]; return [drag('pin:tail', 'star:polaris')]; },
  solution: (s, moves) => moves.map((m) => (m.head ? drag('pin:head', `star:${m.head}`) : drag('pin:tail', `star:${m.tail}`))),
  sanitize(s, p) { const q = sky.init(); if (Array.isArray(p?.solved)) q.solved = [...new Set(p.solved.map(Number).filter((x) => x === 0 || x === 1))]; q.sky = q.solved.includes(0) ? 1 : 0; if (['merak', 'dubhe'].includes(p?.head)) { q.head = p.head; const t = Number(p.tail); q.tail = Number.isFinite(t) ? ((t % 360) + 360) % 360 : null; } return q; },
};

// ---------------------------------------------------------------- trail
const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
export const walk = (grid, from, dir) => { let [c, r] = from; for (;;) { const nc = c + DIR[dir][0]; const nr = r + DIR[dir][1]; if (nc < 0 || nr < 0 || nc >= grid[0].length || nr >= grid.length || grid[nr][nc] !== '.') return [c, r]; c = nc; r = nr; } };
export const trailPath = (s) => { const pts = [s.start]; let at = s.start; for (const cl of s.clues) { at = walk(s.grid, at, cl.go); pts.push(at); } return pts; };
export const trail = {
  init: (s) => ({ turns: s.startTurn, tapped: [], found: false }),
  apply(s, p, g) {
    const [k, v] = ref(g.from); const q = clone(p);
    if (g.kind === 'press' && k === 'turn-left') { q.turns = (q.turns + 3) % 4; return ok(q); }
    if (g.kind === 'press' && k === 'turn-right') { q.turns = (q.turns + 1) % 4; return ok(q); }
    if (g.kind === 'tap' && k === 'cell') { if (q.turns % 4 !== 0) return no('trail-turn', p); const [c, r] = v.split(',').map(Number); if (c === s.answer[0] && r === s.answer[1]) { q.found = true; return ok(q, { found: true }); } q.tapped.push([c, r]); if (q.tapped.length > 20) q.tapped.shift(); return no('trail-none', q); }
    return null;
  },
  solved: (s, p) => p.found,
  next(s, p) { const out = []; let t = p.turns; if (t === 1) out.push(press('turn-left')); else if (t === 3) out.push(press('turn-right')); else if (t === 2) { out.push(press('turn-right')); out.push(press('turn-right')); } out.push(tap(`cell:${s.answer[0]},${s.answer[1]}`)); return out; },
  solution: (s, moves) => { const out = []; for (const m of moves) { if (m.turn) for (let i = 0; i < m.turn; i++) out.push(press('turn-right')); else if (m.tap) out.push(tap(`cell:${m.tap[0]},${m.tap[1]}`)); } return out; },
  sanitize(s, p) { const q = trail.init(s); q.turns = num(p?.turns, 0, 3, s.startTurn); for (const t of Array.isArray(p?.tapped) ? p.tapped : []) { const c = Math.round(Number(t?.[0])); const r = Math.round(Number(t?.[1])); if (c >= 0 && r >= 0 && c < s.cols && r < s.rows && q.tapped.length < 20) q.tapped.push([c, r]); } q.found = p?.found === true && q.turns === 0; return q; },
};

export const KINDS = { rails, bales, recount, seesaw, lift, barrow, chime, hoist, windlass, tackle, wind, sky, trail };
export const rulesFor = (kind) => KINDS[kind];
export { sum, clone, drag, tap, press };
