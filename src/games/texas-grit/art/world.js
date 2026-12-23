// The things a Texas landscape is built from, each drawn into the current plate of a Print: sky bands, sun, clouds, mesas, trees,
// grass, flowers, water. Carving (T.cut) shows whatever ink is beneath, then the paper.
import { C, rng, noise, wobble, blob, blobPoints, poly, polyPath, gouge, hatch, ring, starPath } from './ink.js';

export const HOURS = {
  dawn: { bands: ['#2B3178', '#3A5AA8', '#5FA8C4', '#9ADBD2', '#DCEBD3', '#F6E3A6', '#F2C85B'], sun: '#EC7A2C', far: '#5B6FB0', mid: '#3B4A8C', near: '#1B2260', light: '#4FA39A', shade: 0.5, len: 2.2 },
  morning: { bands: ['#2A5BA6', '#3C87C0', '#6CB8D0', '#A8DDD6', '#E6F0D2', '#F6E3A6', '#F2C85B'], sun: '#F2C85B', far: '#7FA6C8', mid: '#4F86A8', near: '#2B5E6E', light: '#8CCDB0', shade: 1, len: 1 },
  noon: { bands: ['#0E6F73', '#19A9A3', '#3FBFB5', '#7FD3C6', '#BDE8D8', '#F2EBC0', '#F6DE8C'], sun: '#FFF4C8', far: '#D9A038', mid: '#C9822E', near: '#A5521F', light: '#DDA03A', shade: 0.5, len: 0.5 },
  golden: { bands: ['#232A70', '#4B3F8A', '#8A4E7A', '#D2693A', '#EC7A2C', '#F2A93B', '#F6D064'], sun: '#F2C85B', far: '#8A4E7A', mid: '#C9531C', near: '#7A2C14', light: '#F2A93B', shade: 1, len: 2.2 },
  dusk: { bands: ['#0E1030', '#1B1F5C', '#3A2D7A', '#8A3E6E', '#C9531C', '#EC7A2C', '#F2C85B'], sun: '#F2C85B', far: '#3A2D7A', mid: '#231E5C', near: '#0E1030', light: '#8D3414', shade: 1, len: 2.2 },
  night: { bands: ['#07091F', '#0B0D2B', '#101544', '#161C5A', '#1B2260', '#232A70', '#2B3178'], sun: '#F7F1E3', far: '#161C5A', mid: '#0E1340', near: '#07091F', light: '#232A70', shade: 1, len: 1 },
};
export const HOUR_LIST = ['dawn', 'morning', 'noon', 'golden', 'dusk', 'night'];
export const SEASONS = {
  spring: { ground: '#4FA39A', grass: '#3E8F70', accent: C.blue },
  summer: { ground: C.ochre, grass: C.dust, accent: C.ember },
  fall: { ground: C.ember, grass: C.orange, accent: C.ochre },
  winter: { ground: '#9ADBD2', grass: '#5FA9A6', accent: C.paper },
};

const TAU = Math.PI * 2;
const BOUND = [0, 0.14, 0.3, 0.46, 0.62, 0.78, 0.9, 1];

/** Seven flat bands from y0 to y1; each lower edge is a hand-cut line. Alternate bands go on different plates so the slivers of paper show. */
export function skyBands(P, hr, W, y0, y1, seed = 1) {
  const bands = HOURS[hr].bands; const h = y1 - y0;
  for (let k = 0; k < 2; k++) {
    P.plate((c) => {
      for (let i = k; i < 7; i += 2) {
        const top = y0 + h * BOUND[i] - (i ? 6 : 40); const bot = y0 + h * BOUND[i + 1] + (i < 6 ? 5 : 40);
        const pts = []; const nz = noise(seed + i * 9);
        pts.push([-30, top]); pts.push([W + 30, top]);
        for (let x = W + 30; x >= -30; x -= 28) pts.push([x, bot + nz(x * 0.01, i) * 5]);
        c.fillStyle = bands[i]; c.fill(wobble(pts, { amp: 3.4, step: 16, seed: seed + i }));
      }
    }, { speckle: true });
  }
}

export function sunDisc(P, x, y, r, hr, { rays = true, ring: ringOn = true, half = false, seed = 5, haloColor = null } = {}) {
  const col = HOURS[hr].sun; const Wd = P.dw ?? P.w; const Hd = P.dh ?? P.h;
  if (rays) {
    // carved rays: spear-shaped wedges that taper to a point, long in paper ink and short in gold, so they read as cuts and not bars
    P.plate((c, T) => {
      const r1 = r * 1.5;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU + 0.03; const long = i % 2 === 0; const len = (long ? 0.34 : 0.16) * Hd * (0.9 + 0.2 * Math.sin(i * 2.3)); const w = long ? 0.034 : 0.026;
        c.globalAlpha = long ? 0.6 : 0.5; c.fillStyle = long ? (haloColor || C.paper) : C.gold;
        c.beginPath(); c.moveTo(x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1); c.lineTo(x + Math.cos(a) * (r1 + len), y + Math.sin(a) * (r1 + len)); c.lineTo(x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
    }, { speckle: true });
  }
  P.plate((c, T) => {
    c.save(); if (half) { c.beginPath(); c.rect(x - r * 3, y - r * 3, r * 6, r * 3); c.clip(); }
    c.fillStyle = col; blob(c, x, y, r, r, { seed, n: 22, amp: 0.012 });
    T.cut((g) => { g.lineWidth = Math.max(2, r * 0.06); ring(g, x, y, r * 0.72, Math.max(2.5, r * 0.06), seed); });
    c.restore();
    if (ringOn) { c.save(); if (half) { c.beginPath(); c.rect(x - r * 3, y - r * 3, r * 6, r * 3); c.clip(); } c.strokeStyle = col; c.lineWidth = Math.max(3, r * 0.07); ring(c, x, y, r * 1.32, Math.max(3, r * 0.07), seed + 3); c.restore(); }
  }, { speckle: false });
}

export function moon(P, x, y, r, seed = 3) {
  P.plate((c, T) => { c.fillStyle = C.paper; blob(c, x, y, r, r, { seed, n: 20, amp: 0.01 }); T.cut((g) => { g.beginPath(); g.arc(x + r * 0.45, y - r * 0.12, r * 0.88, 0, TAU); g.fill(); }); }, { speckle: false });
}

/** A cloud: a paper plate of overlapping blobs with a domed top, an underside shifted down, and bubbling gouges. */
export function cloud(P, x, y, s, { under = C.mint, seed = 1, alpha = 1 } = {}) {
  const r = rng(seed); const lobes = []; const n = 4 + ((r() * 3) | 0);
  for (let i = 0; i < n; i++) lobes.push([x + (i - (n - 1) / 2) * s * 0.34 + (r() - 0.5) * s * 0.1, y - Math.sin((i / (n - 1)) * Math.PI) * s * 0.16 + (r() - 0.5) * s * 0.04, s * (0.2 + 0.12 * Math.sin((i / (n - 1)) * Math.PI)) * (0.85 + r() * 0.3)]);
  P.plate((c) => { c.globalAlpha = alpha; c.fillStyle = under; for (const [lx, ly, lr] of lobes) blob(c, lx + 6, ly + 8, lr, lr * 0.8, { seed: seed + 3 }); c.beginPath(); c.rect(x - s * 0.7, y + s * 0.08 + 8, s * 1.4, s * 0.1); }, { speckle: false });
  P.plate((c, T) => {
    c.globalAlpha = alpha; c.fillStyle = C.paper; for (const [lx, ly, lr] of lobes) blob(c, lx, ly, lr, lr * 0.8, { seed: seed + 1 });
    c.fillRect(x - s * 0.62, y + s * 0.0, s * 1.24, s * 0.1);
    T.cut((g) => { for (const [lx, ly, lr] of lobes) for (let k = 0; k < 3; k++) { g.lineWidth = 2; g.beginPath(); g.arc(lx - lr * 0.1, ly + lr * 0.1, lr * (0.45 + k * 0.17), Math.PI * 1.1, Math.PI * 1.75); g.strokeStyle = '#000'; g.stroke(); } });
  }, { speckle: true });
}

/** Mesas: flat-topped silhouettes with strata gouged across. */
export function mesa(c, T, x0, x1, base, h, { seed = 1, cut = true, rim = null, tiers = 2 } = {}) {
  const r = rng(seed); const w = x1 - x0; const pts = [[x0 - w * 0.12, base + 2]];
  const step = Math.max(1, tiers); const tops = [];
  for (let i = 0; i <= step; i++) tops.push(h * (1 - i * 0.28 * (r() * 0.4 + 0.8)));
  pts.push([x0 + w * 0.06, base - h * 0.35]); pts.push([x0 + w * 0.1, base - tops[0] * 0.95]);
  pts.push([x0 + w * 0.2, base - tops[0]]); pts.push([x0 + w * 0.46, base - tops[0] * (0.98 + r() * 0.04)]);
  pts.push([x0 + w * 0.56, base - tops[1] * 1.0]); pts.push([x0 + w * 0.84, base - tops[1]]); pts.push([x0 + w * 0.9, base - tops[1] * 0.8]);
  pts.push([x1 + w * 0.1, base + 2]);
  c.fill(wobble(pts, { amp: 2.4, step: 18, seed }));
  if (cut) T.cut((g) => { for (let y = base - h * 0.9; y < base - 4; y += 12) { const gx = x0 + w * (0.1 + r() * 0.4); g.fillStyle = '#000'; gouge(g, gx, y, w * (0.12 + r() * 0.35), 0.01, 2.6, { seed: (r() * 90) | 0, bend: 0.01 }); } });
  return pts;
}

export function hills(c, T, y, amp, W, { seed = 1, step = 90, cut = 0 } = {}) {
  const nz = noise(seed); const pts = [[-20, y + amp * 3]];
  for (let x = -20; x <= W + 20; x += step) pts.push([x, y - (nz(x * 0.004, 1) * 0.5 + 0.5) * amp]);
  const crest = pts.slice(1); pts.push([W + 20, y + amp * 3]); c.fill(wobble(pts, { amp: 2.6, step: 24, seed }));
  // a heavy carved keyline along the ridge, in the dark ink (only the crest, never the closing edges)
  c.save(); c.strokeStyle = C.night; c.lineWidth = 3.2; c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = 0.85; c.beginPath(); crest.forEach(([x, yy], i) => (i ? c.lineTo(x, yy + noise(seed + 3)(x * 0.05, 0) * 1.6) : c.moveTo(x, yy))); c.stroke(); c.restore();
  if (cut) T.cut((g) => { const r = rng(seed + 5); for (let i = 0; i < cut; i++) { const x = r() * W; gouge(g, x, y + 8 + r() * amp * 1.5, 26 + r() * 40, 0.05 + (r() - 0.5) * 0.1, 3, { seed: i }); } });
}

/** Grass: tufts are a fan of five gouges cut into the ground ink so the lighter ink beneath shows. */
export function tufts(T, x0, x1, y0, y1, n, { seed = 1, len = [14, 40], w = 2.6 } = {}) {
  const r = rng(seed);
  T.cut((g) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0); const y = y0 + (y1 - y0) * Math.pow(r(), 0.8); const s = 0.5 + 0.5 * ((y - y0) / Math.max(1, y1 - y0)); const l = (len[0] + r() * (len[1] - len[0])) * s;
    for (let k = -2; k <= 2; k++) gouge(g, x, y, l * (1 - Math.abs(k) * 0.14), -Math.PI / 2 + k * 0.3 + (r() - 0.5) * 0.12, w * (0.8 + s * 0.6), { seed: i * 5 + k + 9, bend: 0.12 }); } });
}
export function ticks(T, x0, x1, y0, y1, n, { seed = 1, len = 12, w = 2 } = {}) {
  const r = rng(seed); T.cut((g) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0); const y = y0 + r() * (y1 - y0); gouge(g, x, y, len * (0.6 + r() * 0.8), -Math.PI / 2 + (r() - 0.5) * 0.7, w, { seed: i }); } });
}

/** A mesquite: black forks, a feathery canopy of blobs ringed with short gouges. */
export function mesquite(P, x, y, h, { season = 'spring', seed = 1, hour = 'dawn', ground = null } = {}) {
  const bare = season === 'winter'; const r = rng(seed); const th = h * 0.5; const nz = noise(seed);
  const col = HOURS[hour]; const night = hour === 'night' || hour === 'dusk';
  const trunkC = night ? C.deep : C.night; const leaf = bare ? null : (season === 'summer' ? '#5F8F4A' : season === 'fall' ? '#B7822E' : '#3F8A5E');
  const blobs = []; const cn = 11; for (let i = 0; i < cn; i++) { const a = (i / cn) * TAU; const rr = h * (0.07 + r() * 0.07); blobs.push([x + Math.cos(a) * h * 0.4 * (0.55 + r() * 0.5) + (r() - 0.5) * h * 0.08, y - h * 0.7 + Math.sin(a) * h * 0.1 + (r() - 0.5) * h * 0.07, rr]); }
  const limbs = [[[x, y], [x + th * 0.04, y - th * 0.5], h * 0.034], [[x + th * 0.04, y - th * 0.5], [x - h * 0.3, y - h * 0.68], h * 0.02], [[x + th * 0.04, y - th * 0.5], [x + h * 0.34, y - h * 0.64], h * 0.02], [[x + th * 0.05, y - th * 0.7], [x + h * 0.06, y - h * 0.8], h * 0.015], [[x - h * 0.1, y - h * 0.6], [x - h * 0.4, y - h * 0.62], h * 0.012]];
  P.plate((c, T) => {
    c.fillStyle = trunkC;
    for (const [a, b, w] of limbs) { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy); const nx = -dy / l; const ny = dx / l; c.fill(polyPath([[a[0] + nx * w, a[1] + ny * w], [b[0] + nx * w * 0.4, b[1] + ny * w * 0.4], [b[0] - nx * w * 0.4, b[1] - ny * w * 0.4], [a[0] - nx * w, a[1] - ny * w]], { amp: 1.4, seed })); }
    c.beginPath(); c.moveTo(x - h * 0.05, y); c.lineTo(x - h * 0.02, y - h * 0.04); c.lineTo(x + h * 0.06, y); c.fill();
    if (bare) { for (const [bx, by, br] of blobs) { c.lineWidth = 2; c.strokeStyle = trunkC; c.beginPath(); c.moveTo(x, y - h * 0.5); c.quadraticCurveTo((x + bx) / 2, by + br, bx, by); c.stroke(); for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (r() - 0.5) * br * 2.4, by + (r() - 0.5) * br * 1.6); c.stroke(); } } }
  }, { speckle: false });
  if (!bare) {
    P.plate((c, T) => {
      c.fillStyle = trunkC; for (const [bx, by, br] of blobs) blob(c, bx, by, br * 1.5, br * 0.8, { seed: seed + (bx | 0) });
      c.fillStyle = leaf; for (const [bx, by, br] of blobs) blob(c, bx - 2, by - 2, br * 1.42, br * 0.72, { seed: seed + 3 + (bx | 0) });
      T.cut((g) => { for (const [bx, by, br] of blobs) { for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; gouge(g, bx + Math.cos(a) * br * 0.95, by + Math.sin(a) * br * 0.7, br * 0.38, a + Math.PI, 2.4, { seed: k }); } hatch(g, [[bx - br * 0.6, by - br * 0.3], [bx + br * 0.6, by - br * 0.3], [bx + br * 0.6, by + br * 0.4], [bx - br * 0.6, by + br * 0.4]], { angle: -0.9, gap: 7, w: 2, len: 9, seed: (bx | 0), skip: 0.45 }); } });
    }, { speckle: true });
    P.plate((c) => { c.fillStyle = C.ochre; for (let i = 0; i < 9; i++) { const b = blobs[(r() * blobs.length) | 0]; gouge(c, b[0] + (r() - 0.5) * b[2], b[1] + b[2] * 0.4, 12 + r() * 8, Math.PI / 2, 3, { seed: i }); } }, { speckle: false });
  }
}

export function liveOak(P, x, y, h, { seed = 2, hour = 'dawn' } = {}) {
  const r = rng(seed); const night = hour === 'night' || hour === 'dusk'; const k = night ? C.deep : C.night;
  const lobes = []; for (let i = 0; i < 5; i++) lobes.push([x + (i - 2) * h * 0.2 + (r() - 0.5) * h * 0.05, y - h * (0.62 + 0.14 * Math.sin((i / 4) * Math.PI)) + (r() - 0.5) * h * 0.04, h * (0.2 + r() * 0.06)]);
  P.plate((c, T) => {
    c.fillStyle = k; c.fill(polyPath([[x - h * 0.06, y], [x - h * 0.03, y - h * 0.44], [x - h * 0.14, y - h * 0.58], [x + h * 0.1, y - h * 0.5], [x + h * 0.04, y - h * 0.44], [x + h * 0.07, y]], { amp: 1.6, seed }));
    c.fillStyle = night ? '#0E3D3D' : '#124F4D'; for (const [lx, ly, lr] of lobes) blob(c, lx, ly, lr * 1.2, lr * 0.72, { seed: seed + (lx | 0) });
    T.cut((g) => { for (const [lx, ly, lr] of lobes) { hatch(g, [[lx - lr, ly - lr * 0.5], [lx + lr, ly - lr * 0.5], [lx + lr, ly + lr * 0.5], [lx - lr, ly + lr * 0.5]], { angle: -0.4, gap: 8, w: 2.2, len: 14, seed: (lx | 0), skip: 0.35 }); } });
  }, { speckle: true });
}

export function pecanTree(P, x, y, h, { seed = 3, season = 'fall' } = {}) {
  const r = rng(seed); const lobes = [];
  for (let i = 0; i < 6; i++) lobes.push([x + (r() - 0.5) * h * 0.55, y - h * (0.55 + r() * 0.35), h * (0.15 + r() * 0.1)]);
  P.plate((c, T) => {
    c.fillStyle = C.night; c.fill(polyPath([[x - h * 0.05, y], [x - h * 0.03, y - h * 0.6], [x - h * 0.2, y - h * 0.82], [x - h * 0.15, y - h * 0.84], [x, y - h * 0.68], [x + h * 0.14, y - h * 0.86], [x + h * 0.2, y - h * 0.82], [x + h * 0.05, y - h * 0.58], [x + h * 0.06, y]], { amp: 1.4, seed }));
    c.fillStyle = season === 'fall' ? C.orange : '#3F8A5E'; for (const [lx, ly, lr] of lobes) blob(c, lx, ly, lr * 1.15, lr * 0.85, { seed: seed + (lx | 0) });
    T.cut((g) => { for (const [lx, ly, lr] of lobes) for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; gouge(g, lx + Math.cos(a) * lr * 0.8, ly + Math.sin(a) * lr * 0.6, lr * 0.4, a + Math.PI, 2.4, { seed: k + (lx | 0) }); } });
  }, { speckle: true });
  P.plate((c) => { c.fillStyle = C.ember; for (const [lx, ly, lr] of lobes) for (let k = 0; k < 8; k++) { gouge(c, lx - lr * 0.8 + r() * lr * 1.6, ly - lr * 0.5 + r() * lr, 10 + r() * 8, r() * TAU, 3, { seed: k }); } }, { speckle: false });
}

export function pricklyPear(c, T, x, y, s, { seed = 1, fruit = true } = {}) {
  const r = rng(seed); const pads = []; const n = 5 + ((r() * 3) | 0);
  pads.push([x, y - 30 * s, 30 * s, 22 * s, 0]);
  for (let i = 1; i < n; i++) { const p = pads[(r() * pads.length) | 0]; pads.push([p[0] + (r() - 0.5) * 48 * s, p[1] - 22 * s - r() * 14 * s, (24 + r() * 14) * s, (18 + r() * 10) * s, (r() - 0.5) * 0.7]); }
  c.fillStyle = C.teal; for (const [px, py, rx, ry, rot] of pads) { c.save(); c.translate(px, py); c.rotate(rot); blob(c, 0, 0, rx, ry, { seed: seed + (px | 0), n: 12, amp: 0.05 }); c.restore(); }
  c.fillStyle = C.sage; c.globalAlpha = 0.55; for (const [px, py, rx, ry] of pads) blob(c, px + rx * 0.2, py - ry * 0.1, rx * 0.7, ry * 0.7, { seed: 3 }); c.globalAlpha = 1;
  T.cut((g) => { for (const [px, py, rx, ry] of pads) for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(px + (r() - 0.5) * rx * 1.4, py + (r() - 0.5) * ry * 1.2, 1.5 * s + 0.6, 0, TAU); g.fill(); } });
  if (fruit) { c.fillStyle = C.ember; for (let i = 0; i < 3; i++) { const p = pads[pads.length - 1 - i]; blob(c, p[0] + (i - 1) * 14 * s, p[1] - p[3] - 4 * s, 6 * s, 8 * s, { seed: i }); } }
}

/** A field of bluebonnet spikes (seven small blobs, a paper tip, two sage leaves) and a few paintbrush flecks. */
export function bluebonnets(c, x0, x1, y0, y1, n, { seed = 1, s = 1, paintbrush = true } = {}) {
  const r = rng(seed);
  const items = []; for (let i = 0; i < n; i++) items.push([x0 + r() * (x1 - x0), y0 + (y1 - y0) * Math.pow(r(), 0.85), r()]);
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of items) {
    const sc = (0.55 + 0.7 * ((y - y0) / Math.max(1, y1 - y0))) * s; const hgt = 30 * sc;
    c.fillStyle = C.sage; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7 * sc, y - hgt * 0.55); c.lineTo(x - 1.5 * sc, y - hgt * 0.4); c.lineTo(x, y); c.fill(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7 * sc, y - hgt * 0.5); c.lineTo(x + 1.5 * sc, y - hgt * 0.4); c.fill();
    c.fillStyle = paintbrush && k > 0.88 ? C.orange : C.blue;
    for (let j = 0; j < 7; j++) blob(c, x + Math.sin(j * 2.1) * 2 * sc, y - hgt * (0.3 + j * 0.1), (5 - j * 0.4) * sc, 3.6 * sc, { seed: j + (x | 0), n: 8, amp: 0.08 });
    c.fillStyle = C.paper; c.beginPath(); c.arc(x, y - hgt * 1.02, 1.8 * sc, 0, TAU); c.fill();
  }
}

export function stars(P, W, H, y0, y1, n, { seed = 1, big = 18, milky = true } = {}) {
  const r = rng(seed);
  P.plate((c) => {
    if (milky) { c.fillStyle = C.ochre; c.globalAlpha = 0.25; const m = r; for (let i = 0; i < 380; i++) { const t = m(); const x = W * (0.05 + t * 0.9); const y = y0 + (y1 - y0) * (0.15 + 0.6 * t) + (m() - 0.5) * (y1 - y0) * 0.16; c.beginPath(); c.arc(x, y, 0.7 + m() * 1.3, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    c.fillStyle = C.paper; for (let i = 0; i < n; i++) { const x = r() * W; const y = y0 + r() * (y1 - y0); const R = 2 + r() * 3; c.fill(starPath(x, y, R, R * 0.28, 4, r())); }
    c.fillStyle = C.gold; for (let i = 0; i < big; i++) { const x = r() * W; const y = y0 + r() * (y1 - y0) * 0.95; const R = 5 + r() * 4; c.fill(starPath(x, y, R, R * 0.32, 8, r())); }
  }, { speckle: false });
}

export function water(c, T, x0, y0, x1, y1, { seed = 1, color = C.turq } = {}) {
  c.fillStyle = color; c.fill(polyPath([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { amp: 2.4, seed }));
  const r = rng(seed); T.cut((g) => { for (let y = y0 + 8; y < y1 - 4; y += 14) for (let x = x0 + r() * 30; x < x1 - 20; x += 30 + r() * 50) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 4, x + 16, y); g.quadraticCurveTo(x + 22, y + 3, x + 30 * (0.5 + r() * 0.5), y - 1); g.strokeStyle = '#000'; g.stroke(); } });
}

export function mist(P, W, y, h, { seed = 1, n = 3, alpha = 0.34, color = C.mint } = {}) {
  P.plate((c, T) => {
    c.fillStyle = color; const nz = noise(seed); const r = rng(seed);
    for (let b = 0; b < n; b++) { const by = y + b * h * 0.55; const pts = [[-20, by + h]]; for (let x = -20; x <= W + 20; x += 36) pts.push([x, by + nz(x * 0.01, b) * 7]); pts.push([W + 20, by + h]); c.fill(wobble(pts, { amp: 3, step: 20, seed: seed + b })); }
    T.cut((g) => { for (let i = 0; i < 26; i++) gouge(g, r() * W, y + r() * h * n * 0.5, 90 + r() * 140, 0.01, 2.4, { seed: i, bend: 0.01 }); });
  }, { mode: 'multiply', alpha, speckle: false });
}

export function rails(c, x0, x1, y, { seed = 1, rail = 3, h = 12, post = 48, gap = 80, frost = false } = {}) {
  /* decorative fence run: posts every gap, rails between */
  const r = rng(seed);
  for (let x = x0; x <= x1; x += gap) { c.fillStyle = C.rust; c.fillRect(x - 5 + 3, y - post + 4, 10, post); c.fillStyle = C.ochre; c.fill(polyPath([[x - 5, y - post], [x + 5, y - post], [x + 6, y], [x - 6, y]], { amp: 0.8, seed: seed + x })); }
  for (let k = 0; k < rail; k++) { const yy = y - post + 8 + k * (post / rail) * 0.8; c.fillStyle = C.rust; c.fillRect(x0, yy + 3, x1 - x0, h * 0.5); c.fillStyle = C.ochre; c.fill(polyPath([[x0, yy], [x1, yy + (r() - 0.5) * 2], [x1, yy + h * 0.5], [x0, yy + h * 0.5]], { amp: 1, seed: seed + k })); }
}

/** A windmill: a braced tower, a wheel of blades, a tail vane. All Night ink. */
export function windmill(P, x, y, h, { seed = 1, hour = 'dawn', spin = 0.3 } = {}) {
  const k = (hour === 'night' || hour === 'dusk') ? C.deep : C.night; const hubY = y - h * 0.86; const R = h * 0.2;
  P.plate((c, T) => {
    c.fillStyle = k; c.strokeStyle = k; c.lineCap = 'round';
    c.fill(polyPath([[x - h * 0.1, y], [x - h * 0.012, hubY + h * 0.04], [x + h * 0.012, hubY + h * 0.04], [x + h * 0.1, y], [x + h * 0.085, y], [x + h * 0.008, hubY + h * 0.06], [x - h * 0.008, hubY + h * 0.06], [x - h * 0.085, y]], { amp: 0.6, seed }));
    c.lineWidth = Math.max(1.6, h * 0.01); for (let i = 1; i < 6; i++) { const t = i / 6; const yy = y - (y - hubY - h * 0.05) * t; const hw = h * (0.1 - 0.085 * t); c.beginPath(); c.moveTo(x - hw, yy); c.lineTo(x + hw, yy); c.stroke(); c.beginPath(); c.moveTo(x - hw, yy); c.lineTo(x + hw * 0.7, yy - (y - hubY) / 7); c.stroke(); }
    c.beginPath(); c.arc(x, hubY, h * 0.022, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) { const a = spin + (i / 12) * TAU; c.save(); c.translate(x, hubY); c.rotate(a); c.fill(polyPath([[R * 0.2, -h * 0.012], [R, -h * 0.03], [R, h * 0.03], [R * 0.2, h * 0.012]], { amp: 0.3, seed: i })); c.restore(); }
    c.lineWidth = Math.max(1.4, h * 0.008); c.beginPath(); c.arc(x, hubY, R * 0.62, 0, TAU); c.stroke();
    c.fill(polyPath([[x + h * 0.02, hubY - h * 0.01], [x + h * 0.26, hubY - h * 0.05], [x + h * 0.26, hubY + h * 0.05], [x + h * 0.02, hubY + h * 0.012]], { amp: 0.4, seed: 3 }));
  }, { speckle: false });
}

/**
 * Directional gouge work for the big flats. The sky gets long, level cuts that thin toward the horizon (light cuts in the dark upper bands,
 * dark cuts in the pale lower bands); the ground gets cuts that follow the lie of the land and grow with nearness.
 */
export function skyCuts(P, W, y0, y1, { seed = 1, light = C.paper, dark = C.indigo } = {}) {
  const h = y1 - y0;
  P.plate((c) => {
    const r = rng(seed); const rows = Math.max(6, Math.round(h / 15));
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows; const y = y0 + h * t; const upper = t < 0.52; c.fillStyle = upper ? light : dark; c.globalAlpha = upper ? 0.5 * (1 - t) + 0.14 : 0.2;
      for (let x = -30 + r() * 120; x < W + 30; x += 120 + r() * 200) { if (r() < 0.4) continue; gouge(c, x, y + (r() - 0.5) * 5, 80 + r() * 190, (r() - 0.5) * 0.025, 1.8 + r() * 2.2 * (1 - t * 0.5), { seed: i * 17 + (x | 0) % 13, bend: 0.03 }); }
    }
  }, { speckle: false, reg: 4 });
}
export function groundCuts(P, W, y0, y1, { seed = 1, dark = C.night, light = C.paper, alpha = 0.3 } = {}) {
  const h = y1 - y0; if (h < 30) return;
  P.plate((c) => {
    const r = rng(seed); const rows = Math.max(5, Math.round(h / 17));
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows; const y = y0 + h * Math.pow(t, 0.8); const k = 0.5 + t * 1.3;
      for (let pass = 0; pass < 2; pass++) { c.fillStyle = pass ? light : dark; c.globalAlpha = pass ? alpha * 0.9 : alpha;
        for (let x = -20 + r() * 80; x < W + 20; x += (110 + r() * 170) / k) { if (r() < 0.35) continue; gouge(c, x, y + pass * 3.2 + (r() - 0.5) * 6, (46 + r() * 90) * k, 0.03 * Math.sin(x * 0.004 + seed) + (r() - 0.5) * 0.04, (1.8 + r() * 1.6) * k, { seed: i * 31 + pass * 7 + ((x | 0) % 11), bend: 0.05 }); } }
    }
  }, { speckle: false, reg: 5 });
}
