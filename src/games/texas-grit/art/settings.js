// The setting of a job: a framed linocut vignette behind the board, drawn in the board's own units so that the ground line, the porch beam,
// the well wall and the barn timbers sit exactly where the hooks, ropes and planks are. Every job family has its own place:
// the pen at dawn (rails), the hay yard (bales), the pecan grove (levers), the porch (the chime), the barn (hoists and tackle),
// the well wall (the windlass) and the pasture at dusk (the windbreak).
import { C, rng, noise, wobble, blob, polyPath, gouge, sprite, starPath, hashStr } from './ink.js';
import { bluebonnets, tufts } from './world.js';

const TAU = Math.PI * 2;
/** Which setting a job uses, and where its ground line stands (a fraction of the board height). */
export const SETTING_OF = {
  'first-rail': ['pen', 0.9], 'two-rails': ['pen', 0.9], 'two-gaps': ['pen', 0.9],
  'ten-and-ones': ['yard', 0.9], 'tie-a-ten': ['yard', 0.9], 'true-count': ['yard', 0.9],
  seesaw: ['grove', 0.8], boulder: ['grove', 0.78], barrow: ['grove', 0.78], chime: ['porch', 0.9],
  'up-and-over': ['barn', 0.86], 'the-long-rope': ['barn', 0.86], 'half-the-weight': ['barn', 0.88], windlass: ['well', 0.9],
  windbreak: ['pasture', 0.92], 'two-winds': ['pasture', 0.92],
};

const PAL = {
  pen: { wall: ['#6FB8AB', '#9ADBD2', '#F2D58A'], far: '#3F8A7E', ground: '#2F7A6E', soil: '#43305F', line: C.night },
  yard: { wall: ['#7A2E1E', '#8D3414', '#9C3A18'], far: '#5A1F18', ground: '#C98A2E', soil: '#7A3B1C', line: C.night },
  grove: { wall: ['#2F1B47', '#4A2450', '#6A2F4A'], far: '#8D3414', ground: '#9A4A1C', soil: '#4A1E2C', line: C.night },
  porch: { wall: ['#2D2250', '#3A2A5C', '#4A3568'], far: '#1E1840', ground: '#B7822E', soil: '#6B3A1C', line: C.night },
  barn: { wall: ['#3A1A33', '#4A2038', '#5A2A3A'], far: '#2A1230', ground: '#C99A3A', soil: '#6B4A28', line: C.night },
  well: { wall: ['#1F3F55', '#28506A', '#2F5F78'], far: '#16303F', ground: '#6C7C80', soil: '#3C4A50', line: C.night },
  pasture: { wall: ['#3A2F7A', '#6A3F7E', '#C9531C'], far: '#2B3178', ground: '#2E4A5E', soil: '#1B2A4A', line: C.night },
};

function planks(c, T, x0, y0, x1, y1, { seed = 1, base, step = 26, dark = C.night } = {}) {
  c.fillStyle = base; c.fillRect(x0, y0, x1 - x0, y1 - y0); const r = rng(seed);
  T.cut((g) => { for (let x = x0 + step; x < x1; x += step + (r() - 0.5) * 6) { g.fillRect(x - 1.4, y0, 2.8, y1 - y0); } for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 2600; i++) gouge(g, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 18 + r() * 40, Math.PI / 2 + (r() - 0.5) * 0.06, 2.2, { seed: i, bend: 0.02 }); });
  c.fillStyle = dark; c.globalAlpha = 0.4; for (let x = x0 + step; x < x1; x += step) c.fillRect(x - 1, y0, 2, y1 - y0); c.globalAlpha = 1;
}
function groundStrip(P, W, H, gy, pal, seed, { litter = null, straw = false, stones = false } = {}) {
  P.plate((c, T) => {
    c.fillStyle = pal.ground; c.fillRect(0, gy, W, H - gy); const r = rng(seed + 7);
    T.cut((g) => { for (let i = 0; i < 70; i++) gouge(g, r() * W, gy + 6 + r() * (H - gy - 8), 30 + r() * 70, (r() - 0.5) * 0.05, 2 + r() * 2, { seed: i, bend: 0.03 }); });
    c.fillStyle = pal.soil; c.globalAlpha = 0.55; for (let i = 0; i < 22; i++) { const x = r() * W; const y = gy + 10 + r() * (H - gy - 16); blob(c, x, y, 14 + r() * 26, 3 + r() * 3, { seed: i + 2 }); } c.globalAlpha = 1;
    if (litter) { for (let i = 0; i < 46; i++) { c.fillStyle = [C.orange, C.ember, C.ochre, C.rust][i % 4]; gouge(c, r() * W, gy + 4 + r() * (H - gy - 10), 9 + r() * 9, r() * TAU, 3.6, { seed: i }); } }
    if (straw) { c.fillStyle = C.gold; for (let i = 0; i < 80; i++) gouge(c, r() * W, gy + 3 + r() * (H - gy - 8), 18 + r() * 22, (r() - 0.5) * 1.6, 2.2, { seed: i }); }
    if (stones) { for (let i = 0; i < 9; i++) { const x = 30 + r() * (W - 60); c.fillStyle = C.night; blob(c, x + 2, gy + 14 + r() * 8, 14, 9, { seed: i }); c.fillStyle = C.mint; blob(c, x, gy + 12 + r() * 8, 13, 8, { seed: i + 1 }); } }
  }, { speckle: true });
  // the ground line itself: a heavy navy cut with little tufts standing on it
  P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); const nz = noise(seed + 3); for (let x = -4; x <= W + 4; x += 10) { const y = gy + nz(x * 0.03, 1) * 2; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.fillStyle = C.night; const r = rng(seed + 11); for (let i = 0; i < 26; i++) { const x = r() * W; for (let k = -1; k <= 1; k++) gouge(c, x, gy + 1, 12 + r() * 10, -Math.PI / 2 + k * 0.4, 2.4, { seed: i * 3 + k }); } }, { speckle: false, reg: 2 });
}
function frame(P, W, H, pal) {
  // the carved border block: a heavy navy keyline, a pale inner line a hair out of register, and four corner studs
  P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 11; c.lineJoin = 'round'; c.strokeRect(5.5, 5.5, W - 11, H - 11); c.fillStyle = C.night; for (const [x, y] of [[16, 16], [W - 16, 16], [16, H - 16], [W - 16, H - 16]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } }, { speckle: false, reg: 0 });
  P.plate((c) => { c.strokeStyle = C.paper; c.lineWidth = 2.6; c.strokeRect(13, 13, W - 26, H - 26); c.fillStyle = C.paper; for (const [x, y] of [[16, 16], [W - 16, 16], [16, H - 16], [W - 16, H - 16]]) { c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }, { speckle: false, reg: 3, alpha: 0.85 });
}
function sunShafts(P, W, H, { x = 0.12, tone = C.gold, alpha = 0.2, n = 5, seed = 4 } = {}) {
  P.plate((c) => { c.fillStyle = tone; const r = rng(seed); for (let i = 0; i < n; i++) { const a = 0.55 + i * 0.12 + r() * 0.05; const w = 26 + r() * 34; c.beginPath(); const x0 = W * x; c.moveTo(x0, -10); c.lineTo(x0 + w, -10); c.lineTo(x0 + Math.cos(a) * W * 0.9 + w * 3, H * 0.9); c.lineTo(x0 + Math.cos(a) * W * 0.9 - w * 2, H * 0.9); c.closePath(); c.fill(); } }, { speckle: false, alpha, reg: 4 });
}

const DRAW = {
  pen(P, W, H, gy, pal, id) {
    P.plate((c, T) => { for (let i = 0; i < 3; i++) { c.fillStyle = pal.wall[i]; c.fillRect(0, (H * gy * i) / 3 - 1, W, (H * gy) / 3 + 3); } c.fillStyle = pal.far; c.fill(wobble([[-10, gy * H], [-10, gy * H * 0.62], [W * 0.2, gy * H * 0.54], [W * 0.5, gy * H * 0.64], [W * 0.78, gy * H * 0.5], [W + 10, gy * H * 0.6], [W + 10, gy * H]], { amp: 3, step: 22, seed: 4 })); }, { speckle: true });
    P.plate((c) => { c.fillStyle = C.paper; c.globalAlpha = 0.5; const r = rng(3); for (let i = 0; i < 3; i++) blob(c, W * (0.18 + i * 0.3) + r() * 30, gy * H * (0.62 + i * 0.03), 130, 11, { seed: i + 4 }); c.globalAlpha = 1; }, { speckle: false });
    // far posts and the pen's rails in the distance
    P.plate((c, T) => { c.fillStyle = C.night; const y = gy * H; for (let x = 40; x < W; x += 90) { c.fillRect(x - 4, y - 70, 8, 70); } c.fillRect(0, y - 56, W, 6); c.fillRect(0, y - 30, W, 6); c.fillStyle = C.ochre; for (let x = 40; x < W; x += 90) c.fillRect(x - 2, y - 68, 4, 66); }, { speckle: false, reg: 2, alpha: 0.9 });
    sunShafts(P, W, H, { x: 0.78, tone: C.paper, alpha: 0.18, seed: 9 });
    groundStrip(P, W, H, gy * H, pal, 3);
    P.plate((c) => { bluebonnets(c, 20, W - 20, gy * H + 16, H - 6, 44, { seed: 5, s: 1.0 }); }, { speckle: false });
  },
  yard(P, W, H, gy, pal, id) {
    const y = gy * H;
    P.plate((c, T) => { planks(c, T, 0, 0, W, y, { seed: 5, base: pal.wall[1], step: 30 }); c.fillStyle = pal.wall[0]; c.globalAlpha = 0.6; for (let x = 0; x < W; x += 60) c.fillRect(x + 14, 0, 18, y); c.globalAlpha = 1; }, { speckle: true });
    // a big barn door with its brace, a ladder, and a slat of noon light
    P.plate((c, T) => { const dx = W * 0.5; c.fillStyle = C.night; c.fillRect(dx - 150, 36, 300, y - 36); c.fillStyle = '#5A1F18'; c.fillRect(dx - 142, 44, 284, y - 44); c.strokeStyle = C.ochre; c.lineWidth = 8; c.beginPath(); c.moveTo(dx - 138, 48); c.lineTo(dx + 138, y - 4); c.moveTo(dx + 138, 48); c.lineTo(dx - 138, y - 4); c.stroke(); c.strokeStyle = C.night; c.lineWidth = 3; c.beginPath(); c.moveTo(dx, 44); c.lineTo(dx, y); c.stroke();
      c.fillStyle = C.night; c.fillRect(W - 120, 30, 10, y - 30); c.fillRect(W - 70, 30, 10, y - 30); c.fillStyle = C.ochre; for (let k = 0; k < 7; k++) c.fillRect(W - 120, 56 + k * ((y - 70) / 7), 60, 6); }, { speckle: false, reg: 2 });
    sunShafts(P, W, H, { x: 0.3, tone: C.gold, alpha: 0.16, n: 4, seed: 8 });
    groundStrip(P, W, H, y, pal, 5, { straw: true });
  },
  grove(P, W, H, gy, pal, id) {
    const y = gy * H;
    P.plate((c, T) => { for (let i = 0; i < 3; i++) { c.fillStyle = pal.wall[i]; c.fillRect(0, (y * i) / 3 - 1, W, y / 3 + 3); } c.fillStyle = C.orange; c.globalAlpha = 0.5; c.fillRect(0, y * 0.8, W, y * 0.2); c.globalAlpha = 1; }, { speckle: true });
    sunShafts(P, W, H, { x: 0.06, tone: C.gold, alpha: 0.26, n: 6, seed: 3 });
    // pecan trunks, canopy and falling leaves; the grove is deep, so the near trunks are wide and dark
    P.plate((c, T) => { const r = rng(12); c.fillStyle = C.night; for (const [fx, w] of [[0.05, 30], [0.27, 46], [0.55, 24], [0.74, 52], [0.95, 34]]) { const x = W * fx; c.fill(wobble([[x - w / 2, y + 2], [x - w * 0.36, y * 0.4], [x - w * 0.52, -4], [x + w * 0.52, -4], [x + w * 0.36, y * 0.4], [x + w / 2, y + 2]], { amp: 2, step: 20, seed: 1 + (fx * 10 | 0) })); }
      T.cut((g) => { for (let i = 0; i < 40; i++) { const f = [0.05, 0.27, 0.55, 0.74, 0.95][i % 5]; gouge(g, W * f + (r() - 0.5) * 20, 20 + r() * (y - 60), 28 + r() * 40, Math.PI / 2 + (r() - 0.5) * 0.08, 2.2, { seed: i }); } });
      for (let i = 0; i < 34; i++) { c.fillStyle = [C.orange, C.ember, C.ochre, C.rust][i % 4]; blob(c, r() * W, 6 + r() * 70, 30 + r() * 26, 14 + r() * 10, { seed: i }); }
    }, { speckle: true, reg: 1 });
    // cornerstone footing of the barn at the right, with the empty place where the boulder goes
    if (id === 'boulder') P.plate((c, T) => { const r = rng(5); for (let k = 0; k < 6; k++) { const x = W * 0.86 + (k % 3) * 40 - 30; const yy = y - 18 - Math.floor(k / 3) * 30; c.fillStyle = C.night; blob(c, x + 2, yy + 3, 26, 17, { seed: k }); c.fillStyle = [C.dust, C.dust, C.mint][k % 3]; blob(c, x, yy, 24, 15, { seed: k + 2 }); } c.setLineDash([10, 8]); c.strokeStyle = C.paper; c.lineWidth = 3.4; c.strokeRect(W * 0.86 - 60, y - 98, 110, 56); c.setLineDash([]); void r; }, { speckle: false, reg: 2 });
    P.plate((c) => { const r = rng(9); for (let i = 0; i < 22; i++) { c.fillStyle = [C.orange, C.ochre, C.ember][i % 3]; gouge(c, r() * W, 40 + r() * (y - 60), 12, r() * TAU, 4, { seed: i }); } }, { speckle: false, reg: 3 });
    groundStrip(P, W, H, y, pal, 7, { litter: true });
  },
  porch(P, W, H, gy, pal, id) {
    const y = gy * H;
    P.plate((c, T) => { planks(c, T, 0, 0, W, y, { seed: 9, base: pal.wall[1], step: 34 }); c.fillStyle = pal.wall[2]; c.globalAlpha = 0.5; for (let x = 0; x < W; x += 68) c.fillRect(x + 10, 0, 22, y); c.globalAlpha = 1; }, { speckle: true });
    P.plate((c, T) => { // the porch roof beam and its shadow, two posts, a door and a lantern
      c.fillStyle = C.night; c.fillRect(0, 0, W, 34); c.fillStyle = C.rust; c.fillRect(0, 0, W, 26); T.cut((g) => { const r = rng(2); for (let i = 0; i < 14; i++) gouge(g, r() * W, 4 + r() * 16, 60 + r() * 120, 0.01, 2.6, { seed: i }); });
      c.fillStyle = 'rgba(11,13,43,.35)'; c.fillRect(0, 34, W, 28);
      for (const px of [18, W - 18]) { c.fillStyle = C.night; c.fillRect(px - 17, 20, 34, y - 20); c.fillStyle = C.dust; c.fillRect(px - 12, 26, 24, y - 28); c.fillStyle = C.ochre; c.fillRect(px - 12, 26, 8, y - 28); }
      c.fillStyle = C.night; c.fillRect(70, 96, 118, y - 96); c.fillStyle = '#17123A'; c.fillRect(78, 104, 102, y - 104); c.fillStyle = C.ochre; c.beginPath(); c.arc(166, y - 78, 5, 0, TAU); c.fill();
      c.strokeStyle = C.night; c.lineWidth = 3; c.beginPath(); c.moveTo(250, 34); c.lineTo(250, 78); c.stroke(); c.fillStyle = C.night; c.fillRect(236, 78, 28, 40); c.fillStyle = C.gold; c.fillRect(241, 84, 18, 28); c.fillStyle = C.paper; c.fillRect(246, 90, 8, 12);
    }, { speckle: false, reg: 2 });
    // the lantern's light in four flat steps, each ring a hair paler than the one inside it
    P.plate((c) => { c.fillStyle = 'rgba(242,200,91,.16)'; for (const r of [120, 90, 62, 38]) { c.beginPath(); c.arc(250, 98, r, 0, TAU); c.fill(); } }, { speckle: false, reg: 4 });
    // floorboards: long cuts that run to the front
    P.plate((c, T) => { c.fillStyle = pal.ground; c.fillRect(0, y, W, H - y); T.cut((g) => { for (let k = 1; k < 6; k++) { g.fillRect(0, y + k * ((H - y) / 6), W, 2.4); } const r = rng(8); for (let i = 0; i < 40; i++) gouge(g, r() * W, y + 6 + r() * (H - y - 10), 40 + r() * 90, (r() - 0.5) * 0.02, 2, { seed: i }); }); }, { speckle: true });
    groundStrip(P, W, H, y, { ...pal, ground: 'rgba(0,0,0,0)', soil: C.rust }, 11);
  },
  barn(P, W, H, gy, pal, id) {
    const y = gy * H;
    P.plate((c, T) => { planks(c, T, 0, 0, W, y, { seed: 21, base: pal.wall[1], step: 32 }); c.fillStyle = pal.wall[2]; c.globalAlpha = 0.5; for (let x = 0; x < W; x += 64) c.fillRect(x + 12, 0, 20, y); c.globalAlpha = 1; }, { speckle: true });
    P.plate((c, T) => { // the loft opening, a big cross brace and a hanging pitchfork
      c.fillStyle = C.night; c.fillRect(W * 0.5 - 110, 8, 220, 56); c.fillStyle = '#0B0D2B'; c.fillRect(W * 0.5 - 100, 14, 200, 44);
      c.strokeStyle = C.dust; c.lineWidth = 12; c.beginPath(); c.moveTo(24, y - 4); c.lineTo(W * 0.3, 90); c.moveTo(W - 24, y - 4); c.lineTo(W * 0.7, 90); c.stroke(); c.strokeStyle = C.night; c.lineWidth = 3; c.stroke();
      c.fillStyle = C.night; c.fillRect(W - 90, 70, 7, 150); for (const dx of [-10, 0, 10]) c.fillRect(W - 87 + dx - 1, 206, 3, 36); c.fillRect(W - 100, 204, 26, 6);
    }, { speckle: false, reg: 2 });
    sunShafts(P, W, H, { x: 0.5, tone: C.paper, alpha: 0.14, n: 5, seed: 2 });
    // frost on the glass of the cold morning: pale feathery cuts along the lower wall
    P.plate((c) => { c.fillStyle = C.paper; const r = rng(4); for (let i = 0; i < 40; i++) { const x = r() * W; const yy = y - r() * 80; for (let k = -2; k <= 2; k++) gouge(c, x, yy, 14 + r() * 14, -Math.PI / 2 + k * 0.4, 2.4, { seed: i * 5 + k }); } }, { speckle: false, alpha: 0.5, reg: 5 });
    groundStrip(P, W, H, y, pal, 9, { straw: true });
  },
  well(P, W, H, gy, pal, id) {
    const y = gy * H;
    // a wall of cut stones, each one carved on its own, with moss in the joints and a dark shaft opening
    P.plate((c, T) => { c.fillStyle = pal.wall[0]; c.fillRect(0, 0, W, y); const r = rng(17); let row = 0; for (let yy = 0; yy < y; yy += 46, row++) for (let x = (row % 2) * -40; x < W; x += 120) { const w = 100 + r() * 36; const col = [pal.wall[1], pal.wall[2], '#356B80'][(r() * 3) | 0]; c.fillStyle = C.night; c.fill(polyPath([[x + 2, yy + 3], [x + w, yy + 2], [x + w + 2, yy + 44], [x + 3, yy + 45]], { amp: 1.4, seed: row * 13 + (x | 0) })); c.fillStyle = col; c.fill(polyPath([[x + 6, yy + 7], [x + w - 4, yy + 6], [x + w - 3, yy + 39], [x + 7, yy + 40]], { amp: 1.4, seed: row * 7 + (x | 0) })); }
      T.cut((g) => { for (let i = 0; i < 70; i++) gouge(g, r() * W, r() * y, 20 + r() * 40, (r() - 0.5) * 0.3, 2.4, { seed: i, bend: 0.05 }); });
      c.fillStyle = C.sage; c.globalAlpha = 0.7; for (let i = 0; i < 30; i++) blob(c, r() * W, r() * y, 10 + r() * 20, 5 + r() * 7, { seed: i }); c.globalAlpha = 1; }, { speckle: true });
    P.plate((c) => { c.fillStyle = C.night; c.beginPath(); c.moveTo(W * 0.04, y); c.lineTo(W * 0.04, y * 0.55); c.quadraticCurveTo(W * 0.04, y * 0.2, W * 0.19, y * 0.2); c.quadraticCurveTo(W * 0.34, y * 0.2, W * 0.34, y * 0.55); c.lineTo(W * 0.34, y); c.closePath(); c.fill(); c.fillStyle = '#0B0D2B'; c.beginPath(); c.moveTo(W * 0.06, y); c.lineTo(W * 0.06, y * 0.57); c.quadraticCurveTo(W * 0.06, y * 0.26, W * 0.19, y * 0.26); c.quadraticCurveTo(W * 0.32, y * 0.26, W * 0.32, y * 0.57); c.lineTo(W * 0.32, y); c.closePath(); c.fill(); }, { speckle: false, reg: 2 });
    sunShafts(P, W, H, { x: 0.9, tone: C.mint, alpha: 0.14, n: 4, seed: 6 });
    groundStrip(P, W, H, y, pal, 13, { stones: true });
  },
  pasture(P, W, H, gy, pal, id) {
    const y = gy * H;
    P.plate((c, T) => { for (let i = 0; i < 3; i++) { c.fillStyle = pal.wall[i]; c.fillRect(0, (y * 0.62 * i) / 1.5, W, (y * 0.62) / 1.5 + 3); } c.fillStyle = pal.far; c.fill(wobble([[-10, y], [-10, y * 0.62], [W * 0.25, y * 0.55], [W * 0.55, y * 0.66], [W * 0.85, y * 0.56], [W + 10, y * 0.64], [W + 10, y]], { amp: 3, step: 20, seed: 6 })); }, { speckle: true });
    P.plate((c) => { c.fillStyle = C.gold; c.beginPath(); c.arc(W * 0.86, y * 0.5, 34, Math.PI, 0); c.fill(); c.fillStyle = C.paper; c.globalAlpha = 0.8; const r = rng(2); for (let i = 0; i < 12; i++) gouge(c, r() * W, 20 + r() * y * 0.5, 120 + r() * 200, 0.04 + (r() - 0.5) * 0.05, 3.2, { seed: i, bend: 0.05 }); c.globalAlpha = 1; }, { speckle: false, reg: 3 });
    groundStrip(P, W, H, y, pal, 15, {});
    P.plate((c) => { c.fillStyle = C.paper; const r = rng(7); for (let i = 0; i < 16; i++) gouge(c, r() * W, y + 10 + r() * (H - y - 10), 60 + r() * 120, (r() - 0.5) * 0.04, 2.6, { seed: i, bend: 0.06 }); }, { speckle: false, alpha: 0.45, reg: 4 });
  },
};

/** The picture for a job at board size (W x H design px). Cached per job and size. */
export function settingSprite(id, W, H) {
  const [kind, gy] = SETTING_OF[id] || [null, 0.9]; if (!kind) return null;
  const pal = PAL[kind]; const w = Math.round(W); const h = Math.round(H);
  return sprite(`setting:${kind}:${kind === 'grove' && id === 'boulder' ? 'b' : ''}`, w, h, (P) => { DRAW[kind](P, w, h, gy, pal, id); frame(P, w, h, pal); }, { seed: hashStr(kind), regScale: 0.7 });
}
export const _tufts = tufts; export const _star = starPath;
