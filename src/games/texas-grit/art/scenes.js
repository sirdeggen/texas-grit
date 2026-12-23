// Scenes: each is composed in a design space (1024x768 landscape, 768x1024 portrait) and printed to the stage with a cover fit.
import { C, Print, rng, noise, wobble, blob, blobPoints, poly, polyPath, gouge, hatch, ring, starPath, dprNow, yieldFrame, newCanvas } from './ink.js';
import { HOURS, SEASONS, windmill, skyBands, sunDisc, moon, cloud, mesa, hills, tufts, ticks, mesquite, liveOak, pecanTree, pricklyPear, bluebonnets, stars, water, mist, rails } from './world.js';

export function design(W, H) { return H >= W ? { dw: 768, dh: 1024, land: false } : { dw: 1024, dh: 768, land: true }; }
/** Cover fit of the design space on the stage. */
export function view(W, H, up = 0.5) { const d = design(W, H); const s = Math.max(W / d.dw, H / d.dh); return { ...d, s, ox: (W - d.dw * s) / 2, oy: (H - d.dh * s) * up, W, H }; }
/** The title crops its foreground first, so that the sign with the name stays in the window on a wide screen. */
export const titleView = (W, H) => view(W, H, 0.12);
export const toStage = (v, x, y) => [v.ox + x * v.s, v.oy + y * v.s];

class ScenePrint extends Print {
  constructor(v, o) { super(v.W, v.H, o); this.v = v; this.dw = v.dw; this.dh = v.dh; }
  plate(fn, opts) { const v = this.v; const dpr = this.dpr; super.plate((c, T) => { c.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.ox, dpr * v.oy); const cut = T.cut; T.cut = (f) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.strokeStyle = '#000'; f(c); c.restore(); }; fn(c, T); T.cut = cut; }, opts); }
}
export function newScenePrint(W, H, seed, dpr = dprNow(), paper = true) { return new ScenePrint(view(W, H), { dpr, seed, paper }); }

const R = (a, b) => a + b;
function bandFill(c, x0, y0, x1, y1, col, seed = 1) { c.fillStyle = col; c.fill(wobble([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { amp: 2.4, step: 20, seed })); }

/** post and rail with grain: a tapered Ochre block over a Rust shadow plate offset (3,4). */
function woodBlock(c, T, pts, seed, { grain = 3, dark = C.rust, base = C.ochre, off = [3, 4], vertical = true } = {}) {
  c.fillStyle = dark; c.fill(wobble(pts.map(([x, y]) => [x + off[0], y + off[1]]), { amp: 1, step: 14, seed }));
  c.fillStyle = base; c.fill(wobble(pts, { amp: 1.2, step: 14, seed: seed + 1 }));
}
function grainCuts(T, x0, y0, x1, y1, n, vertical, seed) { const r = rng(seed); T.cut((g) => { for (let i = 0; i < n; i++) { if (vertical) { const x = x0 + (x1 - x0) * (0.15 + 0.7 * r()); gouge(g, x, y0 + (y1 - y0) * r() * 0.5, (y1 - y0) * (0.2 + r() * 0.4), Math.PI / 2, 2.2, { seed: i, bend: 0.01 }); } else { const y = y0 + (y1 - y0) * (0.2 + 0.6 * r()); gouge(g, x0 + (x1 - x0) * r() * 0.5, y, (x1 - x0) * (0.2 + r() * 0.4), 0, 2.2, { seed: i, bend: 0.01 }); } } }); }

/** TITLE ---------------------------------------------------------------------------------------------------------------- */
export const TITLE_GEOM = {
  land: { horizon: 492, sun: [512, 446, 46], postsY: [110, 676], postL: [154, 194], postR: [830, 870], bar: [154, 870, 110, 138], sign: [212, 160, 812, 390], mesaL: [0, 380], mesaR: [640, 1024], tree: [102, 645, 384], fieldY: 614 },
  phone: { horizon: 573, sun: [384, 507, 66], postsY: [150, 922], postL: [160, 196], postR: [574, 610], bar: [160, 610, 150, 178], sign: [186, 204, 584, 420], mesaL: [0, 280], mesaR: [440, 768], tree: [180, 860, 348], fieldY: 800 },
  port: { horizon: 573, sun: [384, 507, 66], postsY: [150, 922], postL: [88, 128], postR: [640, 680], bar: [88, 680, 150, 178], sign: [104, 202, 664, 432], mesaL: [0, 280], mesaR: [440, 768], tree: [96, 860, 348], fieldY: 800 },
};
/** A phone is narrow: the picture is cut at the sides, so it gets its own gate and sign inside the visible part. */
export const titleGeom = (v) => (v.land ? TITLE_GEOM.land : v.W / v.H < 0.62 ? TITLE_GEOM.phone : TITLE_GEOM.port);
export async function drawTitle(W, H, { dpr = dprNow(), fontReady = true, hour = 'dawn', schedule } = {}) {
  const P = new ScenePrint(titleView(W, H), { dpr, seed: 11, paper: true }); const v = P.v; const g = titleGeom(v); const dw = v.dw; const dh = v.dh;
  const hr = HOURS[hour]; const hz = g.horizon; const [sx, sy, sr] = g.sun;
  // sky: seven bands over the sky, sun and rays
  const ext = 60; // draw past the design edges so a cover crop never shows paper
  skyBands(P, hour, dw, -ext, hz + 4, 3);
  sunDisc(P, sx, sy, sr, hour, { half: false, seed: 8 });
  // clouds
  cloud(P, dw * 0.2, hz * 0.38, 150, { under: C.mint, seed: 4 }); cloud(P, dw * 0.8, hz * 0.28, 130, { under: C.mint, seed: 9 }); cloud(P, dw * 0.58, hz * 0.14, 90, { under: C.mint, seed: 12 });
  await yieldFrame(schedule);
  // far mesas
  P.plate((c, T) => { c.fillStyle = hr.far; mesa(c, T, g.mesaL[0] - 40, g.mesaL[1], hz + 1, v.land ? 52 : 46, { seed: 3, tiers: 2 }); mesa(c, T, g.mesaR[0], g.mesaR[1] + 40, hz + 1, v.land ? 64 : 58, { seed: 8, tiers: 2 }); }, { speckle: true });
  mist(P, dw + 2 * ext, hz - 30, 34, { seed: 6, n: 2 });
  // mid hills and the near ground
  P.plate((c, T) => { c.fillStyle = hr.mid; hills(c, T, hz + 22, 28, dw + 80, { seed: 4, cut: 14 }); c.fillRect(-60, hz + 40, dw + 120, dh); }, { speckle: true });
  P.plate((c, T) => { c.fillStyle = hr.light; hills(c, T, hz + 62, 20, dw + 80, { seed: 5 }); c.fillRect(-60, hz + 80, dw + 120, dh); c.fillStyle = hr.near; hills(c, T, g.fieldY - 4, 18, dw + 80, { seed: 6 }); c.fillRect(-60, g.fieldY + 16, dw + 120, dh);
    tufts(T, -40, dw + 40, hz + 120, dh, v.land ? 120 : 150, { seed: 7, len: [16, 44] }); ticks(T, -40, dw + 40, hz + 50, hz + 120, 80, { seed: 3, len: 10 }); }, { speckle: true });
  mist(P, dw + 2 * ext, hz + 4, 26, { seed: 9, n: 2, alpha: 0.3 });
  await yieldFrame(schedule);
  if (v.land) windmill(P, 742, hz + 22, 118, { seed: 3, hour });
  // the mesquite, behind the left post
  mesquite(P, g.tree[0], g.tree[1], g.tree[2], { season: 'spring', seed: 5, hour });
  // a prickly pear or two at the lower left
  P.plate((c, T) => { pricklyPear(c, T, dw * 0.085, dh * (v.land ? 0.99 : 0.985), v.land ? 1.35 : 1.5, { seed: 2 }); }, { speckle: false });
  // the gate: posts, crossbar, rope loops, sign
  const [pL0, pL1] = g.postL; const [pR0, pR1] = g.postR; const [py0, py1] = g.postsY; const [bx0, bx1, by0, by1] = g.bar;
  P.plate((c, T) => {
    for (const [x0, x1, sd] of [[pL0, pL1, 1], [pR0, pR1, 2]]) { woodBlock(c, T, [[x0 + 2, py0], [x1 - 2, py0], [x1, py1], [x0, py1]], sd); }
    woodBlock(c, T, [[bx0 - 8, by0], [bx1 + 8, by0], [bx1 + 8, by1], [bx0 - 8, by1]], 5);
    for (const [x0, x1] of [[pL0, pL1], [pR0, pR1]]) grainCuts(T, x0, py0, x1, py1, 7, true, x0); grainCuts(T, bx0, by0, bx1, by1, 8, false, 4);
    c.fillStyle = C.rust; for (const [x0, x1] of [[pL0, pL1], [pR0, pR1]]) { c.beginPath(); c.arc((x0 + x1) / 2, by0 + 14, 3.2, 0, 7); c.fill(); c.beginPath(); c.arc((x0 + x1) / 2, by1 - 14, 3.2, 0, 7); c.fill(); }
  }, { speckle: true });
  // posts get a key outline plate
  P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 3; c.lineJoin = 'round'; for (const [x0, x1] of [[pL0, pL1], [pR0, pR1]]) c.stroke(wobble([[x0 + 2, py0], [x1 - 2, py0], [x1, py1], [x0, py1]], { amp: 1, step: 16, seed: x0 })); c.stroke(wobble([[bx0 - 8, by0], [bx1 + 8, by0], [bx1 + 8, by1], [bx0 - 8, by1]], { amp: 1, step: 16, seed: 5 })); }, { speckle: false });
  const [sx0, sy0, sx1, sy1] = g.sign;
  P.plate((c, T) => {
    c.strokeStyle = C.night; c.lineWidth = 5; c.lineCap = 'round';
    for (const x of [sx0 + 44, sx1 - 44]) { c.beginPath(); c.moveTo(x, by1); c.lineTo(x, sy0 + 4); c.stroke(); }
    c.strokeStyle = C.ochre; c.lineWidth = 2.4; c.setLineDash([6, 4]); for (const x of [sx0 + 44, sx1 - 44]) { c.beginPath(); c.moveTo(x, by1); c.lineTo(x, sy0 + 4); c.stroke(); } c.setLineDash([]);
    // the board: hard shadow, keyline, rust, ochre inner outline
    c.fillStyle = C.night; c.fill(wobble([[sx0 + 8, sy0 + 9], [sx1 + 8, sy0 + 9], [sx1 + 8, sy1 + 9], [sx0 + 8, sy1 + 9]], { amp: 1.2, seed: 21 }));
    c.fillStyle = C.night; c.fill(wobble([[sx0 - 4, sy0 - 4], [sx1 + 4, sy0 - 4], [sx1 + 4, sy1 + 4], [sx0 - 4, sy1 + 4]], { amp: 1.4, seed: 22 }));
    c.fillStyle = C.rust; c.fill(wobble([[sx0, sy0], [sx1, sy0], [sx1, sy1], [sx0, sy1]], { amp: 1.6, seed: 23 }));
    c.strokeStyle = C.ochre; c.lineWidth = 5; c.stroke(wobble([[sx0 + 14, sy0 + 14], [sx1 - 14, sy0 + 14], [sx1 - 14, sy1 - 14], [sx0 + 14, sy1 - 14]], { amp: 1.2, seed: 24 }));
    T.cut((cg) => { const r = rng(5); for (let i = 0; i < 18; i++) gouge(cg, sx0 + 24 + r() * (sx1 - sx0 - 120), sy0 + 22 + r() * (sy1 - sy0 - 44), 60 + r() * 90, 0.01 + (r() - 0.5) * 0.04, 2.6, { seed: i, bend: 0.01 }); });
  }, { speckle: true });
  if (fontReady) {
    P.plate((c, T) => {
      const cx = (sx0 + sx1) / 2; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `96px Rye, Georgia, serif`; const lines = [['TEXAS', sy0 + 108], ['GRIT', sy0 + 205]]; const r = rng(3);
      for (const [t, y] of lines) { let x = cx - (c.measureText(t).width * (t === 'GRIT' ? 0.5 : 0.5)); if (t === 'GRIT') x = cx - c.measureText(t).width / 2; c.textAlign = 'left'; let xx = x; for (const ch of t) { const w = c.measureText(ch).width; c.save(); c.translate(xx + w / 2, y); c.rotate((r() - 0.5) * 0.05); c.fillStyle = C.night; c.fillText(ch, -w / 2 + 3, 4); c.strokeStyle = C.night; c.lineWidth = 3; c.strokeText(ch, -w / 2, 0); c.fillStyle = C.paper; c.fillText(ch, -w / 2, 0); c.restore(); xx += w; } }
      T.cut((cg) => { const rr = rng(8); for (let i = 0; i < 36; i++) gouge(cg, sx0 + 40 + rr() * (sx1 - sx0 - 80), sy0 + 30 + rr() * 170, 18 + rr() * 22, 1.2 + rr() * 0.4, 3, { seed: i }); });
      // the lone star between the words, and two small ones
      const cy = sy0 + 126; c.fillStyle = C.gold; for (const [x, R] of [[cx - (sx1 - sx0) * 0.41, 15], [cx + (sx1 - sx0) * 0.41, 15]]) c.fill(starPath(x, sy0 + 178, R, R * 0.4, 5)); c.fill(starPath(cx, cy - 2, 12, 5, 5));
    }, { speckle: false });
  }
  await yieldFrame(schedule);
  // foreground: bluebonnets and tufts at the very bottom (printed as the `over` layer), ochre paintbrush
  const Over = newScenePrint(W, H, 19, dpr, false);
  const fy = g.fieldY; Over.plate((c, T) => { bluebonnets(c, -30, dw + 30, fy + 26, dh + 6, v.land ? 420 : 520, { seed: 4, s: 1.05 }); }, { speckle: false });
  Over.plate((c, T) => { c.fillStyle = hr.near; c.fillRect(-60, dh - 30, dw + 120, 40); tufts(T, -40, dw + 40, dh - 30, dh + 6, 60, { seed: 3, len: [20, 50] }); }, { speckle: false });
  P.finish(); Over.finish({ vignette: false });
  return { bg: P.cv, over: Over.cv, view: v, geom: g };
}
