/**
 * The painted Hill Country behind the toys, in the manner of a Romantic
 * landscape painter: one warm side light, big soft cumulus, planes that cool
 * and fade toward lavender ridges, a still pool, and dark framing in front.
 *
 * Everything is drawn in scene units (layout.js) inside `view`, the part of the
 * scene plane the stage shows, so the painting always fills the stage and the
 * toys sit exactly where their tap spots are. Pure string builders; no DOM.
 */

import { circ, toyColors, wheelBody, WHEEL } from './toys.js';

export const VARIANTS = ['dawn', 'midday', 'golden', 'norther', 'storm', 'freeze', 'moon'];
export const PAINT_SEASONS = ['spring', 'summer', 'fall', 'winter'];

const f = (n) => Math.round(n * 10) / 10;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a, b, t) {
  const x = hex(a);
  const y = hex(b);
  return `#${x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join('')}`;
}

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function oval(cx, cy, rx, ry) {
  return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0z`;
}

function smooth(pts) {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += `Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${f(last[0])} ${f(last[1])}`;
}

/** Midpoint displacement ridge between x0 and x1. */
function ridge(rnd, x0, x1, y0, y1, amp, levels = 5, rough = 0.52) {
  let pts = [[x0, y0], [x1, y1]];
  let a = amp;
  for (let l = 0; l < levels; l += 1) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i += 1) {
      const [px, py] = pts[i - 1];
      const [qx, qy] = pts[i];
      next.push([(px + qx) / 2, (py + qy) / 2 + (rnd() - 0.5) * a], pts[i]);
    }
    pts = next;
    a *= rough;
  }
  return pts;
}

function stops(list) {
  return list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${f(a * 100) / 100}"` : ''}/>`).join('');
}

function linear(id, list, extra = ' x1="0" y1="0" x2="0" y2="1"') {
  return `<linearGradient id="${id}"${extra}>${stops(list)}</linearGradient>`;
}

function radial(id, list, extra = '') {
  return `<radialGradient id="${id}"${extra}>${stops(list)}</radialGradient>`;
}

/* ---------------------------------------------------------------- palettes */

/*
 * Positions are fractions: x of the scene width, y of the sky height (the horizon).
 * Clouds are [cx, cy, w, h, opacity, puffs]; `far` clouds sit low and hazy.
 */
const MIDDAY = {
  sky: ['#8fa8b6', '#b5c5c6', '#dcdecb', '#f1e2bb'],
  sun: { x: 0.25, y: 0.2, disc: false, core: '#fffbea', glow: '#fbecc4', glowA: 0.7 },
  cloud: { rim: '#fff8e8', top: '#f5e6c8', mid: '#d9ccb6', belly: '#9d9895', hot: '#fffcf0' },
  clouds: [[0.46, 0.44, 0.48, 0.62, 1, 13], [0.88, 0.27, 0.28, 0.33, 1, 9], [0.08, 0.3, 0.18, 0.2, 0.9, 7]],
  far: [[0.2, 0.76, 0.16, 0.12], [0.64, 0.78, 0.13, 0.11], [0.95, 0.75, 0.12, 0.12]],
  farPlane: '#b0b4ae',
  mesa: '#9c998f',
  mesaLit: '#d8cdb0',
  mesaShade: '#86847d',
  haze: '#dfdecd',
  lake: ['#f4f2e2', '#bccac6'],
  hill: '#6e6d4d',
  hillLit: '#9d9a6c',
  cedar: '#454a31',
  ledge: '#e2d8bd',
  ledgeShade: '#6a6450',
  meadow: ['#b3a66e', '#8e8249', '#5f552f', '#322c1b'],
  meadowLit: '#ecd48a',
  pen: '#d2bb82',
  path: '#e3d5aa',
  rut: '#a8986a',
  fg: '#2c2317',
  fg2: '#4a3c26',
  fgLit: '#9c8848',
  water: ['#e2e5d8', '#a7b6b4', '#5d6a61'],
  glint: '#fbf6e4',
  glaze: '#f2d49a',
  glazeA: 0.16,
  vig: '#2b1f1a',
  vigA: 0.42,
  shadow: '#3f2e1b',
  shadowA: 0.3,
  shadowLen: 0.7,
  pool: '#fff3d4',
  poolA: 0.5,
  rays: 0,
  stars: false,
  flower: 1,
  wind: 0,
  wheelSpeed: 14,
  litPool: [0.44, 0.52, 0.34, 0.14, 0.85],
  cloudLit: 0.66,
  shade: 0.5,
};

export const PALETTES = {
  midday: MIDDAY,
  dawn: {
    ...MIDDAY,
    sky: ['#9fa9b6', '#c0bdc2', '#e2cfc2', '#f3dcbf'],
    sun: { x: 0.13, y: 0.5, disc: true, core: '#fff6e4', glow: '#f6d0ac', glowA: 0.8 },
    cloud: { rim: '#fff0e0', top: '#edcbb6', mid: '#c7b2ae', belly: '#8a8698', hot: '#fff6ea' },
    clouds: [[0.52, 0.3, 0.46, 0.45, 1, 12], [0.9, 0.21, 0.26, 0.3, 0.95, 8], [0.3, 0.12, 0.26, 0.15, 0.7, 7]],
    far: [[0.36, 0.75, 0.12, 0.1], [0.7, 0.76, 0.16, 0.12], [0.96, 0.75, 0.1, 0.1]],
    farPlane: '#ada7b0',
    mesa: '#948e98',
    mesaLit: '#dcbfaa',
    mesaShade: '#7e7a86',
    haze: '#e8d7cc',
    lake: ['#fbe8d6', '#c6c0c4'],
    hill: '#666750',
    hillLit: '#9d9677',
    cedar: '#424535',
    ledge: '#ddcdbd',
    ledgeShade: '#67625c',
    meadow: ['#aaa488', '#7f7b55', '#545130', '#2d2a1b'],
    meadowLit: '#dccaa3',
    pen: '#cdb994',
    path: '#e4d6bf',
    rut: '#a39580',
    fgLit: '#b08a64',
    water: ['#f3e0cf', '#b0b0b2', '#595e55'],
    glint: '#fff4e6',
    glaze: '#f2c9a8',
    glazeA: 0.12,
    vigA: 0.42,
    shadowA: 0.2,
    shadowLen: 1.0,
    pool: '#fff0de',
    rays: 0.12,
    mist: true,
    wheelSpeed: 18,
    litPool: [0.38, 0.5, 0.36, 0.14, 0.75],
    cloudLit: 0.6,
  },
  golden: {
    ...MIDDAY,
    sky: ['#9ea9a6', '#cbc0a2', '#ebcf99', '#f6d493'],
    sun: { x: 0.7, y: 0.64, disc: true, core: '#fff5d2', glow: '#f7d48c', glowA: 0.9 },
    cloud: { rim: '#fff0c6', top: '#f2d29a', mid: '#cfa981', belly: '#857479', hot: '#fff7dc' },
    clouds: [[0.3, 0.33, 0.5, 0.54, 1, 13], [0.94, 0.3, 0.28, 0.39, 1, 9], [0.63, 0.16, 0.2, 0.18, 0.9, 7]],
    far: [[0.1, 0.76, 0.16, 0.12], [0.42, 0.78, 0.13, 0.1], [0.88, 0.77, 0.1, 0.1]],
    farPlane: '#baa08e',
    mesa: '#9c8580',
    mesaLit: '#e8b57a',
    mesaShade: '#7a6b6a',
    haze: '#f0d29c',
    lake: ['#fff2c8', '#e4bd7e'],
    hill: '#6a5d3a',
    hillLit: '#bb9752',
    cedar: '#3f371f',
    ledge: '#ecc98e',
    ledgeShade: '#6b5536',
    meadow: ['#cda862', '#9b7a3a', '#5c4721', '#2e1e12'],
    meadowLit: '#f3cb76',
    pen: '#e2bb72',
    path: '#efd29a',
    rut: '#b48e52',
    fg: '#281c12',
    fg2: '#44301c',
    fgLit: '#c98f40',
    water: ['#f4d9a2', '#96825f', '#433524'],
    glint: '#fff1c6',
    glaze: '#f3b95f',
    glazeA: 0.15,
    vigA: 0.46,
    shadowA: 0.32,
    shadowLen: 1.25,
    pool: '#ffe6b0',
    poolA: 0.55,
    rays: 0.14,
    wheelSpeed: 20,
    litPool: [0.5, 0.5, 0.36, 0.14, 0.9],
    shade: 0.62,
  },
  norther: {
    ...MIDDAY,
    sky: ['#4c4b46', '#68645b', '#8f846f', '#bea883'],
    sun: { x: 0.85, y: 0.6, disc: true, core: '#f4e6c0', glow: '#e2c48e', glowA: 0.6 },
    cloud: { rim: '#d2c09a', top: '#958c7b', mid: '#6d675e', belly: '#3e3b36', hot: '#f1e2bd' },
    clouds: [[0.56, 0.36, 0.46, 0.48, 1, 13], [0.26, 0.6, 0.3, 0.24, 0.95, 9], [0.95, 0.21, 0.2, 0.24, 0.9, 7]],
    far: [[0.1, 0.78, 0.16, 0.12], [0.72, 0.78, 0.12, 0.1]],
    farPlane: '#9e9078',
    mesa: '#8b806c',
    mesaLit: '#b8a47e',
    mesaShade: '#716959',
    haze: '#c9b088',
    lake: ['#ddcca4', '#9a927b'],
    hill: '#5b563e',
    hillLit: '#857b53',
    cedar: '#37352a',
    ledge: '#bfb08c',
    ledgeShade: '#554f40',
    meadow: ['#9b8d63', '#756a43', '#4e4629', '#28231a'],
    meadowLit: '#c2ad75',
    pen: '#b6a270',
    path: '#cdbd92',
    rut: '#8f7f59',
    fgLit: '#8f7a4c',
    water: ['#cfc19c', '#8a8573', '#46423a'],
    glint: '#efe4c4',
    glaze: '#caa36a',
    glazeA: 0.1,
    vigA: 0.52,
    shadowA: 0.14,
    shadowLen: 0.2,
    pool: '#f8e9c6',
    poolA: 0.55,
    shelf: true,
    dust: true,
    flower: 0.6,
    wind: 1,
    wheelSpeed: 5,
    litPool: [0.5, 0.52, 0.34, 0.13, 0.6],
    cloudLit: 0.28,
    shade: 0.6,
  },
  storm: {
    ...MIDDAY,
    sky: ['#4d5358', '#697075', '#8e9290', '#b8b39c'],
    sun: { x: 0.82, y: 0.7, disc: false, core: '#f0ead2', glow: '#d9d2b4', glowA: 0.45 },
    cloud: { rim: '#c9c7b6', top: '#8a8d8c', mid: '#646a6c', belly: '#383d40', hot: '#e8e3cc' },
    clouds: [[0.38, 0.38, 0.62, 0.62, 1, 15], [0.86, 0.3, 0.34, 0.42, 1, 10], [0.08, 0.5, 0.22, 0.28, 0.95, 8]],
    far: [[0.6, 0.78, 0.2, 0.12], [0.2, 0.8, 0.16, 0.1]],
    farPlane: '#8c9391',
    mesa: '#7c8281',
    mesaLit: '#a9ab9d',
    mesaShade: '#676d6d',
    haze: '#b3b5a8',
    lake: ['#c9cbbd', '#8e9894'],
    hill: '#4f5641',
    hillLit: '#737a5c',
    cedar: '#2f3529',
    ledge: '#b4b4a2',
    ledgeShade: '#4d5249',
    meadow: ['#8e9064', '#6a6c45', '#454629', '#242419'],
    meadowLit: '#b3b27e',
    pen: '#a9a27a',
    path: '#bdb99a',
    rut: '#86846a',
    fgLit: '#7f8356',
    water: ['#bfc4ba', '#7e8883', '#3e4541'],
    glint: '#e8e9dc',
    glaze: '#b9b48a',
    glazeA: 0.06,
    vigA: 0.5,
    shadowA: 0.1,
    shadowLen: 0.1,
    pool: '#f0efe0',
    poolA: 0.45,
    rain: true,
    flower: 0.7,
    wind: 0.5,
    wheelSpeed: 6,
    litPool: [0.5, 0.52, 0.34, 0.13, 0.35],
    cloudLit: 0.15,
    shade: 0.55,
  },
  freeze: {
    ...MIDDAY,
    sky: ['#8c95a2', '#aab0b9', '#c9c7c7', '#dcd6cb'],
    sun: { x: 0.2, y: 0.55, disc: true, core: '#fbf8ee', glow: '#e7e3dc', glowA: 0.55 },
    cloud: { rim: '#f7f5f0', top: '#dcdad6', mid: '#b3b2b6', belly: '#7f8090', hot: '#fbfaf5' },
    clouds: [[0.55, 0.36, 0.54, 0.5, 1, 13], [0.92, 0.24, 0.26, 0.3, 0.95, 9], [0.1, 0.24, 0.2, 0.2, 0.85, 7]],
    far: [[0.35, 0.77, 0.16, 0.11], [0.75, 0.78, 0.14, 0.1]],
    farPlane: '#a9aab3',
    mesa: '#9b9ba6',
    mesaLit: '#dcd8d4',
    mesaShade: '#83838f',
    haze: '#dcdad6',
    lake: ['#eef0ee', '#b8c0c4'],
    hill: '#6d6c63',
    hillLit: '#9d9b8f',
    cedar: '#454a3e',
    ledge: '#e3e0d8',
    ledgeShade: '#6c6a66',
    meadow: ['#b6ae96', '#8f8870', '#5f5a48', '#302d24'],
    meadowLit: '#e2dccb',
    pen: '#cfc6ad',
    path: '#e3ddcc',
    rut: '#a39e8c',
    fgLit: '#9d9680',
    water: ['#e6eaea', '#aab4b6', '#5d6668'],
    glint: '#ffffff',
    glaze: '#e3d8c6',
    glazeA: 0.08,
    vigA: 0.42,
    shadowA: 0.16,
    shadowLen: 0.6,
    pool: '#fffaf0',
    flower: 0,
    wind: 0.6,
    flurry: true,
    wheelSpeed: 9,
    litPool: [0.42, 0.52, 0.34, 0.13, 0.6],
    cloudLit: 0.5,
    shade: 0.5,
  },
  moon: {
    ...MIDDAY,
    sky: ['#1f1e16', '#302d1e', '#4a432b', '#62593a'],
    sun: { x: 0.6, y: 0.34, disc: true, moon: true, core: '#fbf7e6', glow: '#dccc8c', glowA: 0.62 },
    cloud: { rim: '#eadb9e', top: '#5a5337', mid: '#433d27', belly: '#27241a', hot: '#f6ecc0' },
    clouds: [[0.27, 0.33, 0.46, 0.45, 1, 13], [0.9, 0.36, 0.28, 0.36, 1, 9], [0.62, 0.73, 0.2, 0.13, 0.9, 7]],
    far: [[0.12, 0.78, 0.14, 0.1]],
    farPlane: '#4f4a36',
    mesa: '#433f2d',
    mesaLit: '#716848',
    mesaShade: '#36322a',
    haze: '#5f583b',
    lake: ['#e5d9a0', '#6a6242'],
    hill: '#2f2d1e',
    hillLit: '#4f4a33',
    cedar: '#1f1d14',
    ledge: '#6a634a',
    ledgeShade: '#2a271d',
    meadow: ['#534d36', '#3f3a26', '#2a271a', '#15130d'],
    meadowLit: '#80764e',
    pen: '#5d5638',
    path: '#6e6848',
    rut: '#4a4532',
    fg: '#15130d',
    fg2: '#262318',
    fgLit: '#8c7f4c',
    water: ['#9a8f60', '#4b4530', '#1f1d15'],
    glint: '#f3eabf',
    glaze: '#c7b16a',
    glazeA: 0.06,
    vigA: 0.55,
    shadow: '#0f0e09',
    shadowA: 0.34,
    shadowLen: 0.55,
    pool: '#efd690',
    poolA: 0.4,
    stars: true,
    flower: 0.45,
    wheelSpeed: 30,
    night: true,
    litPool: [0.46, 0.55, 0.32, 0.13, 0.55],
    cloudLit: 0,
    shade: 0.6,
  },
};

/*
 * Each season repaints the whole scene, not just the grass. These are the
 * midday colors of that season; every other light moves by the same step from
 * plain midday, scaled by SEASON_REACH, so golden hour stays golden and the
 * moonlit evening stays olive-gold.
 */
const SEASON_LOOK = {
  spring: {
    sky: ['#8aa6b8', '#b2c6cc', '#dce2cf', '#f0e6c2'],
    meadow: ['#abab66', '#848f46', '#56612f', '#2c2d19'],
    meadowLit: '#e4d98a',
    hill: '#626f45',
    hillLit: '#9ea466',
    cedar: '#394629',
    pen: '#d3c887',
    path: '#e4d8aa',
    rut: '#a39c68',
    fgLit: '#9a9448',
  },
  summer: {
    sky: ['#a3b3b6', '#c6cec6', '#e6e2ca', '#f3e8c6'],
    meadow: ['#d8c893', '#b9a86c', '#826f44', '#3d311c'],
    meadowLit: '#f6e8b2',
    hill: '#7b7451',
    hillLit: '#b3a877',
    cedar: '#4b4a30',
    haze: '#ebe3c8',
    farPlane: '#c0bdb0',
    mesa: '#aca695',
    mesaLit: '#e6dcbe',
    pen: '#e5d29c',
    path: '#eee0b6',
    rut: '#b8a878',
    fgLit: '#b09a52',
  },
  fall: {
    sky: ['#95a6aa', '#bfc2b2', '#e2d7ba', '#f1dfb4'],
    meadow: ['#c89a52', '#a17234', '#684421', '#34200f'],
    meadowLit: '#f0c476',
    hill: '#76603a',
    hillLit: '#b38b50',
    cedar: '#4b3d22',
    haze: '#e8d7b4',
    farPlane: '#b8ae9e',
    mesa: '#a59a8a',
    mesaLit: '#e4ceaa',
    pen: '#dfbb7c',
    path: '#ecd3a0',
    rut: '#b08a58',
    fgLit: '#b08440',
  },
  winter: {
    sky: ['#8c94a6', '#aeb1bf', '#cecad2', '#e3dcd6'],
    meadow: ['#b2aa9a', '#8e887d', '#5e5954', '#2f2b28'],
    meadowLit: '#e0d7c6',
    hill: '#737269',
    hillLit: '#a3a197',
    cedar: '#3b4137',
    haze: '#dddadc',
    farPlane: '#aca8b8',
    mesa: '#9f9baa',
    mesaLit: '#dcd5d2',
    mesaShade: '#86838f',
    lake: ['#eeeeec', '#b8bec6'],
    water: ['#e4e6e4', '#abb2b6', '#5e6568'],
    pen: '#d2cab8',
    path: '#e4dfd4',
    rut: '#a7a194',
    fgLit: '#9d9888',
    ledge: '#e6e3dc',
  },
};

const SEASON_REACH = { midday: 1, dawn: 0.75, golden: 0.55, norther: 0.5, storm: 0.55, freeze: 0.6, moon: 0.3 };

/** Flowers in bloom: [stem color, tip color, share of the drifts]. */
const BLOOMS = {
  spring: [['#56689c', '#dfe2ef', 1], ['#c2583a', '#eea27a', 0.3], ['#d8b040', '#f3dc8a', 0.18]],
  summer: [['#b85a36', '#e8b64e', 0.5], ['#d0a23e', '#f2d27c', 0.45]],
  fall: [['#8f7cab', '#d4c8e0', 0.35], ['#c8a032', '#ecd070', 0.35]],
  winter: [],
};

/** Move a color by the step between two others (a hue shift that keeps its light). */
function shift(color, from, to, k) {
  const [a, b, c] = [hex(color), hex(from), hex(to)];
  return `#${a.map((v, i) => Math.round(clamp(v + (c[i] - b[i]) * k, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
}

export function palette(variant = 'midday', season = 'spring') {
  const base = PALETTES[variant] || MIDDAY;
  const look = SEASON_LOOK[season] || SEASON_LOOK.spring;
  const k = SEASON_REACH[variant] ?? 0.5;
  const out = { ...base };
  for (const [key, target] of Object.entries(look)) {
    out[key] = Array.isArray(target)
      ? base[key].map((c, i) => shift(c, MIDDAY[key][i], target[i], k))
      : shift(base[key], MIDDAY[key], target, k);
  }
  if (season === 'summer') out.glazeA = base.glazeA + 0.03;
  return {
    ...out,
    flowers: BLOOMS[season] || [],
    season,
    bare: season === 'winter',
    sumac: season === 'fall',
  };
}

/* ---------------------------------------------------------------- geometry */

export function geometry(scene, view) {
  const v = view || { x: 0, y: 0, w: scene.w, h: scene.h };
  return {
    W: scene.w,
    H: scene.h,
    hz: scene.horizon,
    x0: v.x - 2,
    x1: v.x + v.w + 2,
    y0: v.y - 2,
    y1: v.y + v.h + 2,
    unit: Math.min(scene.w, scene.h) / 640,
    scene,
  };
}

/** A ground height: 0 at the horizon, 1 at the bottom of the scene. */
function gy(g, t) {
  return g.hz + (g.H - g.hz) * t;
}

function sunAt(p, g) {
  return { x: p.sun.x * g.W, y: p.sun.y * g.hz };
}

/* ---------------------------------------------------------------- clouds */

/**
 * A soft cumulus: overlapping puffs of every size, lit on the sun side, with
 * one lavender-grey belly across the bottom (clipped to the cloud) and a soft
 * glow at the edge instead of an outline.
 */
function cumulus(rnd, cx, cy, w, h, ids, p, light, opts = {}) {
  const n = opts.puffs || 11;
  const base = cy + h * 0.5;
  const puffs = [];
  for (let i = 0; i < n; i += 1) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const dome = Math.sin(Math.PI * (0.06 + t * 0.88));
    const r = h * (0.13 + 0.34 * dome) * (0.5 + rnd() * 0.8);
    const x = cx - w / 2 + w * (0.08 + 0.84 * t) + (rnd() - 0.5) * w * 0.06;
    const y = base - r * (0.72 + rnd() * 0.28) - dome * h * 0.14 + (rnd() - 0.5) * h * 0.1;
    puffs.push([x, y, r]);
  }
  const towers = opts.towers ?? Math.max(1, Math.round(n / 4));
  for (let i = 0; i < towers; i += 1) {
    const x = cx + (rnd() - 0.5) * w * 0.5;
    puffs.push([x, cy - h * (0.1 + rnd() * 0.2), h * (0.16 + rnd() * 0.2)]);
  }
  const edge = [];
  for (const [x, y, r] of puffs) {
    if (r < h * 0.22) continue;
    for (let j = 0; j < 2; j += 1) {
      const a = Math.PI * (1.12 + rnd() * 0.76);
      edge.push([x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84, r * (0.18 + rnd() * 0.24)]);
    }
  }
  const all = puffs.concat(edge).sort((a, b) => b[2] - a[2]);
  const [lx, ly] = light;
  const glow = opts.hot ? 1 : p.night ? 0 : p.cloudLit ?? 0.66;
  const shift = 0.2 + glow * 0.08;
  const soft = p.night ? p.cloud.rim : p.sky[1];
  const fringe = all.map(([x, y, r]) => circ(x, y + r * 0.02, r * 1.05)).join('');
  const fringe2 = puffs.map(([x, y, r]) => circ(x, y + r * 0.04, r * 1.12)).join('');
  const lit = all.map(([x, y, r]) => circ(x, y, r)).join('') + oval(cx, base - h * 0.1, w * 0.44, h * 0.14);
  const body = all.map(([x, y, r]) => circ(x - lx * r * shift, y - ly * r * shift, r * 0.93)).join('');
  const op = opts.opacity ?? 1;
  const litFill = opts.hot ? p.cloud.hot : glow > 0 ? p.cloud.rim : p.cloud.top;
  const clip = `${ids.body}-k${opts.key ?? 0}`;
  const bellyBand = ids.belly
    ? `<clipPath id="${clip}"><path d="${lit}"/></clipPath><ellipse cx="${f(cx - lx * w * 0.05)}" cy="${f(base - h * 0.1)}" rx="${f(w * 0.56)}" ry="${f(h * 0.34)}" fill="url(#${ids.belly})" clip-path="url(#${clip})"/>`
    : '';
  return `<g opacity="${op}">
<path d="${fringe2}" fill="${soft}" opacity="0.12"/>
<path d="${fringe}" fill="${litFill}" opacity="0.25"/>
<path d="${lit}" fill="${litFill}"/>
<path d="${body}" fill="url(#${ids.body})" opacity="${glow > 0 ? 0.92 : 1}"/>
${bellyBand}
<path d="${oval(cx, base - h * 0.06, w * 0.4, h * 0.06)}" fill="${ly > 0.3 ? litFill : p.cloud.belly}" opacity="0.22"/>
</g>`;
}

function cloudDefs(ids, p) {
  const belly = ids.belly ? linear(ids.belly, [[0, p.cloud.belly, 0], [0.45, p.cloud.belly, 0.18], [1, p.cloud.belly, p.night ? 0.3 : 0.5]]) : '';
  return linear(ids.body, [[0, p.cloud.top], [0.4, mix(p.cloud.top, p.cloud.mid, 0.5)], [0.78, p.cloud.mid], [1, mix(p.cloud.mid, p.cloud.belly, 0.6)]]) + belly;
}

function lightVec(p, g, cx, cy) {
  const sun = sunAt(p, g);
  const dx = sun.x - cx;
  const dy = sun.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function nearSun(p, g, cx, cy, w) {
  const sun = sunAt(p, g);
  return Math.hypot(sun.x - cx, sun.y - cy) < w * 0.62 + g.W * 0.05;
}

/** One soft cumulus for a small picture (card strips): its gradient and its shapes. */
export function cloudArt({ palette: p, cx, cy, w, h, sun, seed = 7, id = 'vgc', puffs = 9 }) {
  const rnd = rng(seed);
  const ids = { body: `${id}-b`, belly: `${id}-y` };
  const dx = sun.x - cx;
  const dy = sun.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  return {
    defs: cloudDefs(ids, p),
    body: cumulus(rnd, cx, cy, w, h, ids, p, [dx / len, dy / len], { puffs, towers: 2 }),
  };
}

/* ---------------------------------------------------------------- backdrop */

/**
 * The static painted landscape. Draw once per resize, time of day, or season.
 * @returns {string} an <svg> whose viewBox is the visible part of the scene
 */
export function paintBackdrop({ variant = 'midday', season = 'spring', scene, view, seed = 11, id = `tg-${variant}-${season}` }) {
  const p = palette(variant, season);
  const g = geometry(scene, view);
  const { W, H, hz, x0, x1, y0, y1 } = g;
  const rnd = rng(seed);
  const sun = sunAt(p, g);
  const m = Math.min(W, hz * 2.2);
  const side = p.sun.x < 0.5 ? -1 : 1;
  const ids = { body: `${id}-cb`, belly: `${id}-cy` };
  const defs = [
    linear(`${id}-sky`, [[0, p.sky[0]], [0.42, p.sky[1]], [0.8, p.sky[2]], [1, p.sky[3]]]),
    radial(`${id}-glow`, [[0, p.sun.glow, p.sun.glowA], [0.3, p.sun.glow, p.sun.glowA * 0.5], [1, p.sun.glow, 0]]),
    linear(`${id}-haze`, [[0, p.haze, 0], [0.65, p.haze, 0.7], [1, p.haze, 0.15]]),
    linear(`${id}-mesa`, [[0, p.mesa], [1, mix(p.mesa, p.haze, 0.5)]]),
    linear(`${id}-far`, [[0, p.farPlane], [1, mix(p.farPlane, p.haze, 0.6)]]),
    linear(`${id}-hill`, [[0, p.hillLit], [0.45, p.hill], [1, mix(p.hill, p.meadow[0], 0.35)]]),
    linear(`${id}-esc`, [[0, mix(p.hill, p.haze, 0.2)], [1, mix(p.hill, p.meadow[0], 0.3)]]),
    linear(`${id}-meadow`, [[0, p.meadow[0]], [0.2, p.meadow[1]], [0.6, p.meadow[2]], [1, p.meadow[3]]]),
    linear(`${id}-lake`, [[0, p.lake[0]], [1, p.lake[1]]]),
    linear(`${id}-water`, [[0, p.water[0]], [0.5, p.water[1]], [1, p.water[2]]], ` gradientUnits="userSpaceOnUse" x1="0" y1="${f(hz)}" x2="0" y2="${f(H)}"`),
    radial(`${id}-lit`, [[0, p.meadowLit, 0.85], [0.55, p.meadowLit, 0.4], [1, p.meadowLit, 0]]),
    radial(`${id}-dark`, [[0, p.fg, 0.4], [1, p.fg, 0]]),
    radial(`${id}-glaze`, [[0, p.glaze, p.glazeA * 2.2], [0.45, p.glaze, p.glazeA], [1, p.glaze, 0]]),
    radial(`${id}-mist`, [[0, p.haze, 0.85], [1, p.haze, 0]]),
    radial(`${id}-pen`, [[0, p.pen, 0.55], [0.7, p.pen, 0.3], [1, p.pen, 0]]),
    radial(`${id}-shade`, [[0, p.fg, p.shade], [0.6, p.fg, p.shade * 0.55], [1, p.fg, 0]]),
    linear(`${id}-dustwall`, [[0, p.haze, 0], [0.55, p.haze, 0.55], [1, p.haze, 0.85]]),
    linear(`${id}-mirror`, [[0, p.sky[2], 0.9], [0.5, p.sky[1], 0.5], [1, p.sky[0], 0.1]]),
    linear(`${id}-terrace`, [[0, p.meadowLit, p.night ? 0.3 : 0.75], [0.55, mix(p.meadowLit, p.meadow[0], 0.5), 0.45], [1, p.meadow[0], 0]]),
    cloudDefs(ids, p),
  ];
  const out = [];

  // Sky and the light in it
  out.push(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(hz + 8 - y0)}" fill="url(#${id}-sky)"/>`);
  out.push(`<ellipse cx="${f(sun.x)}" cy="${f(sun.y)}" rx="${f(W * 0.6)}" ry="${f(hz * 1.2)}" fill="url(#${id}-glow)"/>`);
  if (p.stars) {
    let d = '';
    for (let i = 0; i < 34; i += 1) {
      const x = lerp(x0, x1, rnd());
      const y = lerp(y0, hz * 0.75, rnd());
      if (Math.hypot(x - sun.x, y - sun.y) < m * 0.14) continue;
      d += circ(x, y, 0.6 + rnd() * 0.9);
    }
    out.push(`<path d="${d}" fill="#efe6c8" opacity="0.75"/>`);
  }
  if (p.rays) {
    let d = '';
    for (let i = 0; i < 7; i += 1) {
      const a = (-0.95 + i * 0.3 + rnd() * 0.06) * Math.PI;
      const a2 = a + 0.04 + rnd() * 0.03;
      const L = W * 1.3;
      d += `M${f(sun.x)} ${f(sun.y)}L${f(sun.x + Math.cos(a) * L)} ${f(sun.y - Math.sin(a) * L)}L${f(sun.x + Math.cos(a2) * L)} ${f(sun.y - Math.sin(a2) * L)}Z`;
    }
    out.push(`<path d="${d}" fill="${p.sun.glow}" opacity="${p.rays}"/>`);
  }
  if (p.sun.disc) {
    const r = m * (p.sun.moon ? 0.024 : 0.036);
    out.push(`<circle cx="${f(sun.x)}" cy="${f(sun.y)}" r="${f(r * 2.6)}" fill="${p.sun.core}" opacity="0.12"/>`);
    out.push(`<circle cx="${f(sun.x)}" cy="${f(sun.y)}" r="${f(r * 1.6)}" fill="${p.sun.core}" opacity="0.22"/>`);
    out.push(`<circle cx="${f(sun.x)}" cy="${f(sun.y)}" r="${f(r)}" fill="${p.sun.core}" opacity="${variant === 'norther' ? 0.75 : 1}"/>`);
  }
  {
    let d = '';
    for (let i = 0; i < 4; i += 1) d += oval(lerp(x0, x1, rnd()), hz * (0.08 + rnd() * 0.2), W * (0.07 + rnd() * 0.1), 1.4 + rnd() * 1.8);
    out.push(`<path d="${d}" fill="${p.cloud.rim}" opacity="${p.night ? 0.1 : 0.28}"/>`);
  }
  // Norther: a dust wall rising in the north, a dark shelf cloud above it
  if (p.shelf) {
    out.push(`<path d="M${f(x0)} ${f(hz)}L${f(x0)} ${f(hz * 0.36)}Q${f(W * 0.2)} ${f(hz * 0.3)} ${f(W * 0.42)} ${f(hz * 0.6)}Q${f(W * 0.5)} ${f(hz * 0.78)} ${f(W * 0.56)} ${f(hz)}Z" fill="url(#${id}-dustwall)"/>`);
    // The shelf thins out toward the clear side: its edge curls up and its color fades, with no seam.
    const end = W * 0.94;
    const pts = ridge(rnd, x0, end, hz * 0.45, Math.min(y0, 0) + hz * 0.04, hz * 0.18, 6, 0.55);
    const shelfFill = `<linearGradient id="${id}-shelf" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(end)}" y2="0">${stops([[0, p.cloud.belly, 0.85], [0.6, p.cloud.belly, 0.8], [0.85, p.cloud.belly, 0.35], [1, p.cloud.belly, 0]])}</linearGradient>`;
    const rimFill = `<linearGradient id="${id}-shelfrim" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(end)}" y2="0">${stops([[0, p.cloud.rim, 0.4], [0.7, p.cloud.rim, 0.3], [1, p.cloud.rim, 0]])}</linearGradient>`;
    out.push(`<defs>${shelfFill}${rimFill}</defs><path d="M${f(x0)} ${f(y0)}${smooth(pts).replace('M', 'L')}L${f(end)} ${f(y0)}Z" fill="url(#${id}-shelf)"/>`);
    out.push(`<path d="${smooth(pts.map(([x, y]) => [x, y + 3]))}" fill="none" stroke="url(#${id}-shelfrim)" stroke-width="3"/>`);
  }
  p.clouds.forEach(([x, y, w, h, op, puffs], i) => {
    const cx = x * W;
    const cy = y * hz;
    out.push(cumulus(rnd, cx, cy, w * W, h * hz, ids, p, lightVec(p, g, cx, cy), { opacity: op, puffs, hot: nearSun(p, g, cx, cy, w * W), key: i }));
  });
  if (x0 < -40) out.push(cumulus(rnd, x0 + 40, hz * 0.5, 120, hz * 0.22, ids, p, lightVec(p, g, x0, hz * 0.5), { puffs: 7, opacity: 0.8, key: 'l' }));
  if (x1 > W + 40) out.push(cumulus(rnd, x1 - 40, hz * 0.42, 130, hz * 0.24, ids, p, lightVec(p, g, x1, hz * 0.42), { puffs: 7, opacity: 0.8, key: 'r' }));
  p.far.forEach(([x, y, w, h], i) => {
    const cx = x * W;
    const cy = y * hz;
    out.push(cumulus(rnd, cx, cy, w * W, h * hz, ids, p, lightVec(p, g, cx, cy), { puffs: 6, towers: 1, opacity: 0.7, key: `f${i}` }));
  });

  // Far plateau: the palest plane
  {
    const pts = ridge(rnd, x0 - 10, x1 + 10, hz - hz * 0.17, hz - hz * 0.15, hz * 0.09, 6, 0.5);
    out.push(`<path d="${smooth(pts)}L${f(x1 + 10)} ${f(hz + 4)}L${f(x0 - 10)} ${f(hz + 4)}Z" fill="url(#${id}-far)"/>`);
    out.push(`<path d="${smooth(pts)}" fill="none" stroke="${p.mesaLit}" stroke-width="1.6" opacity="0.45"/>`);
  }
  // Left mesa with a lit caprock, and a lake band shining through the gap
  out.push(mesa(rnd, g, p, id, -0.05, 0.03, 0.29, 0.44, 0.6));
  {
    const ly0 = hz - hz * 0.09;
    const ly1 = hz - hz * 0.036;
    const lx0 = W * 0.34;
    const lx1 = W * 0.86;
    out.push(`<path d="M${f(lx0)} ${f(ly0)}Q${f(W * 0.6)} ${f(ly0 - 3)} ${f(lx1)} ${f(ly0 + 1)}L${f(lx1 - 10)} ${f(ly1)}L${f(lx0 + 14)} ${f(ly1)}Z" fill="url(#${id}-lake)"/>`);
    let refl = '';
    for (let i = 0; i < 10; i += 1) refl += `M${f(lerp(lx0 + 20, lx1 - 20, rnd()))} ${f(ly0 + 2)}v${f(2 + rnd() * 4)}`;
    out.push(`<path d="${refl}" stroke="${p.farPlane}" stroke-width="3" opacity="0.4"/>`);
    if (sun.x > lx0 && sun.x < lx1) {
      if (p.sun.moon) {
        // A broken silver path under the moon.
        let path = '';
        for (let i = 0; i < 4; i += 1) path += oval(sun.x + (rnd() - 0.5) * 4, ly0 + 1.5 + i * ((ly1 - ly0 - 2) / 3), W * (0.035 - i * 0.006), 0.9);
        out.push(`<path d="${path}" fill="${p.glint}" opacity="0.9"/>`);
      } else {
        out.push(`<path d="${oval(sun.x, (ly0 + ly1) / 2, W * 0.06, 1.6)}" fill="${p.glint}" opacity="0.95"/>`);
      }
    }
  }
  out.push(`<rect x="${f(x0)}" y="${f(hz - hz * 0.25)}" width="${f(x1 - x0)}" height="${f(hz * 0.27)}" fill="url(#${id}-haze)"/>`);
  if (p.dust) out.push(`<rect x="${f(x0)}" y="${f(hz - hz * 0.48)}" width="${f(x1 - x0)}" height="${f(hz * 0.6)}" fill="url(#${id}-haze)" opacity="0.8"/>`);
  if (p.mist) {
    out.push(`<ellipse cx="${f(W * 0.28)}" cy="${f(hz - 3)}" rx="${f(W * 0.4)}" ry="${f(hz * 0.12)}" fill="url(#${id}-mist)"/>`);
    out.push(`<ellipse cx="${f(W * 0.8)}" cy="${f(hz + 3)}" rx="${f(W * 0.3)}" ry="${f(hz * 0.1)}" fill="url(#${id}-mist)"/>`);
  }
  out.push(hills(rnd, g, p, id));
  out.push(escarpment(rnd, g, p, id));

  // The meadow: light falls on the middle, shade gathers at the edges
  const meadowTop = ridge(rnd, x0 - 10, x1 + 10, hz - 2, hz + 2, hz * 0.03, 4, 0.5);
  out.push(`<path d="${smooth(meadowTop)}L${f(x1 + 10)} ${f(y1 + 4)}L${f(x0 - 10)} ${f(y1 + 4)}Z" fill="url(#${id}-meadow)"/>`);
  out.push(`<ellipse cx="${f(sun.x)}" cy="${f(gy(g, 0.04))}" rx="${f(W * 0.34)}" ry="${f((H - hz) * 0.05)}" fill="url(#${id}-lit)" opacity="0.8"/>`);
  out.push(`<ellipse cx="${f(W * (side < 0 ? 0.84 : 0.16))}" cy="${f(gy(g, 0.1))}" rx="${f(W * 0.24)}" ry="${f((H - hz) * 0.07)}" fill="url(#${id}-dark)"/>`);
  out.push(mottes(rnd, g, p));
  out.push(terrace(rnd, g, p, id));
  out.push(cloudShadows(rnd, g, p, id));
  {
    let dk = '';
    let lt = '';
    const patches = [[0.3, 0.1, 0.12, 0.04], [0.62, 0.13, 0.1, 0.03], [0.2, 0.5, 0.06, 0.07], [0.66, 0.6, 0.08, 0.07], [0.47, 0.7, 0.14, 0.06], [0.84, 0.18, 0.07, 0.045]];
    patches.forEach(([x, t, rx, ry], i) => {
      const e = `<ellipse cx="${f(x * W + (rnd() - 0.5) * 20)}" cy="${f(gy(g, t))}" rx="${f(rx * W)}" ry="${f(ry * (H - hz))}"/>`;
      if (i % 2) lt += e;
      else dk += e;
    });
    out.push(`<g fill="url(#${id}-dark)" opacity="0.55">${dk}</g><g fill="url(#${id}-lit)" opacity="0.45">${lt}</g>`);
  }
  for (const [x, y, rx, ry] of scene.shadows || []) {
    out.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}-shade)" opacity="0.42"/>`);
  }
  out.push(outcrops(rnd, g, p));
  const [lpx, lpy, lprx, lpry, lpo] = p.litPool;
  out.push(`<ellipse cx="${f(W * lpx)}" cy="${f(gy(g, lpy))}" rx="${f(W * lprx)}" ry="${f((H - hz) * lpry * 2)}" fill="url(#${id}-lit)" opacity="${lpo}"/>`);
  {
    const pen = scene.pen;
    out.push(`<ellipse cx="${f((pen.x0 + pen.x1) / 2)}" cy="${f((pen.y0 + pen.y1) / 2 + 10)}" rx="${f((pen.x1 - pen.x0) * 0.68)}" ry="${f((pen.y1 - pen.y0) * 0.72)}" fill="url(#${id}-pen)"/>`);
  }
  out.push(`<ellipse cx="${f(W * 0.5)}" cy="${f(Math.max(H, y1) + 10)}" rx="${f((x1 - x0) * 0.62)}" ry="${f((H - hz) * 0.36)}" fill="url(#${id}-shade)"/>`);
  out.push(`<ellipse cx="${f(side < 0 ? x1 - 20 : x0 + 20)}" cy="${f(gy(g, 0.45))}" rx="${f(W * 0.2)}" ry="${f((H - hz) * 0.48)}" fill="url(#${id}-shade)" opacity="0.8"/>`);
  out.push(lane(g, p));
  out.push(creek(rnd, g, p, id));
  out.push(grass(rnd, g, p));
  out.push(flowers(rnd, g, p, id));
  // Warm varnish, strongest by the light
  out.push(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="${p.glaze}" opacity="${f(p.glazeA * 0.4 * 100) / 100}"/>`);
  out.push(`<ellipse cx="${f(sun.x)}" cy="${f(Math.max(sun.y, hz * 0.8))}" rx="${f(W * 0.5)}" ry="${f(H * 0.42)}" fill="url(#${id}-glaze)"/>`);

  return svgWrap('tg-back', g, defs.join(''), out.join(''));
}

function svgWrap(cls, g, defs, body) {
  const w = g.x1 - g.x0 - 4;
  const h = g.y1 - g.y0 - 4;
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${f(g.x0 + 2)} ${f(g.y0 + 2)} ${f(w)} ${f(h)}" preserveAspectRatio="none" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
}

function mesa(rnd, g, p, id, a, b, c, d, topFrac) {
  const { W, hz } = g;
  const [x0, x1, x2, x3] = [a * W, b * W, c * W, d * W];
  const top = topFrac * hz;
  const cap = hz * 0.05;
  const base = hz + 2;
  const flat = ridge(rnd, x1 + 4, x2 - 4, top, top + 1, 3, 3, 0.5);
  const leftFlank = `Q${f(x1 - (x1 - x0) * 0.1)} ${f(base - (base - top) * 0.55)} ${f(x1)} ${f(top + cap)}`;
  const rightFlank = `Q${f(x2 + (x3 - x2) * 0.1)} ${f(base - (base - top) * 0.55)} ${f(x3)} ${f(base)}`;
  const dPath = `M${f(x0)} ${f(base)}${leftFlank}L${f(x1 + 3)} ${f(top)}${flat.map(([x, y]) => `L${f(x)} ${f(y)}`).join('')}L${f(x2 - 3)} ${f(top)}L${f(x2)} ${f(top + cap)}${rightFlank}Z`;
  const sunX = p.sun.x * W;
  const backlit = sunX > x0 && sunX < x3 && p.sun.y * hz > top - hz * 0.24;
  const litLeft = p.sun.x < 0.5;
  const lit = litLeft
    ? `M${f(x0)} ${f(base)}${leftFlank}L${f(x1 + (x2 - x1) * 0.2)} ${f(top + cap * 2.2)}Q${f(x1 + (x2 - x1) * 0.08)} ${f(base - (base - top) * 0.3)} ${f(x1 + (x2 - x1) * 0.3)} ${f(base)}Z`
    : `M${f(x3)} ${f(base)}Q${f(x2 + (x3 - x2) * 0.1)} ${f(base - (base - top) * 0.55)} ${f(x2)} ${f(top + cap)}L${f(x2 - (x2 - x1) * 0.2)} ${f(top + cap * 2.2)}Q${f(x2 - (x2 - x1) * 0.08)} ${f(base - (base - top) * 0.3)} ${f(x2 - (x2 - x1) * 0.3)} ${f(base)}Z`;
  let strata = '';
  for (let i = 1; i <= 2; i += 1) {
    const y = top + cap + (base - top) * 0.16 * i;
    strata += `M${f(x1 + 12 + rnd() * 10)} ${f(y)}H${f(x2 - 12 - rnd() * 10)}`;
  }
  return `<path d="${dPath}" fill="url(#${id}-mesa)"/>
<path d="${lit}" fill="${p.mesaLit}" opacity="${backlit ? 0.18 : 0.5}"/>
<path d="${strata}" stroke="${p.mesaShade}" stroke-width="1.3" opacity="0.3" fill="none"/>
<path d="M${f(x1 + 3)} ${f(top + 1.2)}H${f(x2 - 3)}" stroke="${p.mesaLit}" stroke-width="2" opacity="${backlit ? 0.95 : 0.6}"/>`;
}

function cedarDots(rnd, pts, n, floorY, p, side) {
  let dark = '';
  let lit = '';
  let red = '';
  for (let i = 0; i < n; i += 1) {
    const [x, y] = pts[Math.floor(rnd() * pts.length)];
    const yy = y + rnd() * Math.max(0, floorY - y) * 0.85;
    const r = 1.5 + rnd() * 2.4;
    const cx = x + (rnd() - 0.5) * 14;
    if (p.sumac && rnd() < 0.3) red += circ(cx, yy + r * 0.5, r * 0.9);
    else dark += circ(cx, yy + r * 0.5, r);
    if (rnd() < 0.45) lit += circ(cx + side * r * 0.4, yy, r * 0.5);
  }
  return [dark, lit, red];
}

function hills(rnd, g, p, id) {
  const { W, hz, x0 } = g;
  const side = p.sun.x < 0.5 ? -1 : 1;
  const left = ridge(rnd, x0 - 10, W * 0.46, hz - hz * 0.125, hz + 3, hz * 0.055, 5, 0.5);
  const dl = `${smooth(left)}L${f(W * 0.46)} ${f(hz + 6)}L${f(x0 - 10)} ${f(hz + 6)}Z`;
  const [dark, lit, red] = cedarDots(rnd, left, 48, hz + 2, p, side);
  return `<path d="${dl}" fill="url(#${id}-hill)"/><path d="${dark}" fill="${p.cedar}" opacity="0.9"/>${red ? `<path d="${red}" fill="#a5563a" opacity="0.85"/>` : ''}<path d="${lit}" fill="${p.hillLit}" opacity="0.6"/>`;
}

/** Hill Country escarpment: a cedar-dotted rise with pale limestone ledges in bands. */
function escarpment(rnd, g, p, id) {
  const { W, hz, x1 } = g;
  const side = p.sun.x < 0.5 ? -1 : 1;
  const e0 = W * 0.66;
  const top = hz - hz * 0.25;
  const crest = ridge(rnd, W * 0.76, x1 + 10, top + 3, top - 2, hz * 0.036, 4, 0.5);
  const d = `M${f(e0)} ${f(hz + 4)}Q${f(W * 0.72)} ${f(hz - hz * 0.06)} ${f(W * 0.76)} ${f(top + 3)}${crest.map(([x, y]) => `L${f(x)} ${f(y)}`).join('')}L${f(x1 + 10)} ${f(hz + 4)}Z`;
  let ledge = '';
  let under = '';
  for (let i = 0; i < 3; i += 1) {
    const y = top + (hz - top) * (0.22 + i * 0.26);
    let x = W * (0.765 - i * 0.02) + rnd() * 8;
    while (x < x1) {
      const len = 10 + rnd() * 40;
      const h = 1.6 + rnd() * 2;
      const yy = y + (rnd() - 0.5) * 4;
      ledge += `M${f(x)} ${f(yy + h)}q${f(len * 0.1)} ${f(-h)} ${f(len * 0.3)} ${f(-h)}h${f(len * 0.5)}q${f(len * 0.2)} 0 ${f(len * 0.2)} ${f(h)}z`;
      under += `M${f(x + 2)} ${f(yy + h + 0.8)}h${f(len - 3)}`;
      x += len + 6 + rnd() * 26;
    }
  }
  const [dark, lit, red] = cedarDots(rnd, crest, 30, hz, p, side);
  return `<path d="${d}" fill="url(#${id}-esc)"/>
<path d="${ledge}" fill="${p.ledge}" opacity="0.7"/><path d="${under}" stroke="${p.ledgeShade}" stroke-width="1.6" opacity="0.6" fill="none"/>
<path d="${dark}" fill="${p.cedar}" opacity="0.9"/>${red ? `<path d="${red}" fill="#a5563a" opacity="0.85"/>` : ''}<path d="${lit}" fill="${p.hillLit}" opacity="0.55"/>`;
}

function mottes(rnd, g, p) {
  const { W, hz } = g;
  const spots = [[0.03, 1.2], [0.25, 0.8], [0.52, 1], [0.66, 0.7], [0.86, 1.1]];
  let dark = '';
  let lit = '';
  const side = p.sun.x < 0.5 ? -1 : 1;
  const bare = p.bare ? 0.75 : 1;
  for (const [s, size] of spots) {
    const x = s * W + (rnd() - 0.5) * 10;
    const r = hz * (0.036 + rnd() * 0.024) * size * bare;
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i += 1) {
      const cx = x + (i - n / 2) * r * 0.95;
      const cy = hz + 2 - r * (0.55 + rnd() * 0.6);
      dark += circ(cx, cy, r * (0.75 + rnd() * 0.45));
      if (rnd() < 0.6) lit += circ(cx + side * r * 0.35, cy - r * 0.3, r * 0.42);
    }
  }
  return `<path d="${dark}" fill="${mix(p.cedar, p.hill, 0.3)}"/><path d="${lit}" fill="${p.hillLit}" opacity="0.6"/>`;
}

/** Pale limestone ledges in the grass: sunlit tops, dark undersides, a few tufts. */
function outcrops(rnd, g, p) {
  const side = p.sun.x < 0.5 ? -1 : 1;
  let tops = '';
  let faces = '';
  let lit = '';
  let tufts = '';
  for (const [x, y, w] of g.scene.ledges || []) {
    const slabs = 3;
    for (let i = 0; i < slabs; i += 1) {
      const sw = w * (0.5 + rnd() * 0.35) * (i === 1 ? 1 : 0.7);
      const sx = x + (i - 1) * w * 0.32 + (rnd() - 0.5) * 6;
      const sy = y - i * 3 + (rnd() - 0.5) * 4;
      const h = 5 + rnd() * 4;
      tops += `M${f(sx - sw / 2)} ${f(sy)}q${f(sw * 0.08)} ${f(-h)} ${f(sw * 0.3)} ${f(-h)}h${f(sw * 0.45)}q${f(sw * 0.2)} 0 ${f(sw * 0.25)} ${f(h)}z`;
      faces += `M${f(sx - sw / 2)} ${f(sy)}h${f(sw)}l${f(-sw * 0.06)} ${f(h * 0.8)}h${f(-sw * 0.86)}z`;
      lit += `M${f(sx - side * sw * 0.1)} ${f(sy - h + 1)}h${f(side * sw * 0.3)}`;
    }
    for (let i = 0; i < 6; i += 1) {
      const tx = x + (rnd() - 0.5) * w * 1.3;
      const th = 5 + rnd() * 7;
      tufts += `M${f(tx)} ${f(y + 6)}q${f((rnd() - 0.5) * 4)} ${f(-th * 0.6)} ${f((rnd() - 0.5) * 6)} ${f(-th)}`;
    }
  }
  if (!tops) return '';
  return `<path d="${faces}" fill="${p.ledgeShade}" opacity="0.85"/><path d="${tops}" fill="${p.ledge}"/>
<path d="${lit}" stroke="${p.glint}" stroke-width="1.6" opacity="0.6" stroke-linecap="round"/>
<path d="${tufts}" fill="none" stroke="${mix(p.meadow[2], p.fg, 0.3)}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`;
}

/** The wagon lane: a pale track toward the light. */
function lane(g, p) {
  const pts = g.scene.lane;
  if (!pts) return '';
  const n = pts.length;
  const L = pts.map(([x, y], i) => [x - lerp(16, 2, i / (n - 1)), y]);
  const R = pts.map(([x, y], i) => [x + lerp(16, 2, i / (n - 1)), y]).reverse();
  const d = `${smooth(L)}L${f(R[0][0])} ${f(R[0][1])}${smooth(R).replace(/^M[^Q]+/, '')}Z`;
  const rut = smooth(pts.map(([x, y], i) => [x - lerp(5, 0.5, i / (n - 1)), y]));
  return `<path d="${d}" fill="${p.path}" opacity="0.42"/><path d="${rut}" fill="none" stroke="${p.rut}" stroke-width="1.4" opacity="0.4"/>`;
}

function creek(rnd, g, p, id) {
  const { hz } = g;
  const pts = g.scene.stream;
  const pool = g.scene.pool;
  const n = pts.length;
  const L = pts.map(([x, y], i) => [x - lerp(2, 13, i / (n - 1)), y]);
  const R = pts.map(([x, y], i) => [x + lerp(2, 13, i / (n - 1)), y]);
  const { cx, cy, rx, ry } = pool;
  const channel = `${smooth(L)}L${f(cx - rx * 0.1)} ${f(cy - ry * 0.4)}L${f(cx + rx * 0.4)} ${f(cy - ry * 0.4)}${smooth(R.slice().reverse()).replace('M', 'L')}Z`;
  const shape = `M${f(cx - rx)} ${f(cy - ry * 0.1)}Q${f(cx - rx * 0.6)} ${f(cy - ry * 1.05)} ${f(cx + rx * 0.2)} ${f(cy - ry * 0.95)}Q${f(cx + rx * 1.05)} ${f(cy - ry * 0.8)} ${f(cx + rx)} ${f(cy + ry * 0.05)}Q${f(cx + rx * 0.85)} ${f(cy + ry * 1.0)} ${f(cx)} ${f(cy + ry)}Q${f(cx - rx * 0.95)} ${f(cy + ry * 0.95)} ${f(cx - rx)} ${f(cy - ry * 0.1)}Z`;
  // Still water: the far bank's reeds stand on the edge and hang upside down in it, softly.
  const top = (x) => cy - ry * 0.92 * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  let reeds = '';
  let mirrored = '';
  for (let i = 0; i < 11; i += 1) {
    const x = cx - rx * 0.7 + (i / 10) * rx * 1.45 + (rnd() - 0.5) * 8;
    const y = top(x) + 1;
    const h = 8 + rnd() * 14;
    const lean = (rnd() - 0.4) * 5 + (p.wind ? h * 0.25 : 0);
    reeds += `M${f(x)} ${f(y)}q${f(lean * 0.3)} ${f(-h * 0.6)} ${f(lean)} ${f(-h)}`;
    mirrored += `M${f(x)} ${f(y)}q${f(lean * 0.3)} ${f(h * 0.6)} ${f(lean)} ${f(h)}`;
  }
  let flecks = '';
  for (let i = 1; i < n - 1; i += 2) flecks += oval(pts[i][0] + (rnd() - 0.5) * 3, pts[i][1] + 6, 1.3, 3 + (i / n) * 6);
  let glints = '';
  for (let i = 1; i < n - 1; i += 2) glints += oval(pts[i][0] + 1, pts[i][1], 2 + (i / n) * 5, 0.9);
  const clip = `${id}-poolclip`;
  let moon = '';
  if (p.sun.moon) {
    let path = '';
    for (let i = 0; i < 4; i += 1) path += oval(cx + rx * 0.25 + (rnd() - 0.5) * 6, cy - ry * 0.55 + i * ry * 0.34, rx * (0.16 - i * 0.03), 1.2);
    moon = `<path d="${path}" fill="${p.glint}" opacity="0.45"/>`;
  }
  return `<path d="${channel}" fill="url(#${id}-water)"/>
<path d="${flecks}" fill="${p.sky[2]}" opacity="${p.night ? 0.25 : 0.55}"/>
<path d="${shape}" fill="url(#${id}-water)"/>
<clipPath id="${clip}"><path d="${shape}"/></clipPath>
<g clip-path="url(#${clip})">
<path d="${oval(cx, cy - ry * 0.3, rx * 0.9, ry * 0.52)}" fill="url(#${id}-mirror)" opacity="0.8"/>
<path d="${oval(cx, cy - ry * 0.86, rx * 1.02, ry * 0.2)}" fill="${p.fg2}" opacity="0.28"/>
<path d="${mirrored}" fill="none" stroke="${p.fg2}" stroke-width="2.2" stroke-linecap="round" opacity="0.3"/>
${moon}
</g>
<path d="${reeds}" fill="none" stroke="${p.fg2}" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>
<path d="${glints}${oval(cx + rx * 0.2, cy + ry * 0.3, rx * 0.35, 1.3)}${oval(cx - rx * 0.3, cy + ry * 0.05, rx * 0.2, 1)}" fill="${p.glint}" opacity="0.75"/>
<path d="${smooth(R)}" fill="none" stroke="${p.fg}" stroke-width="2.4" opacity="0.5"/>
<path d="${smooth(L)}" fill="none" stroke="${p.meadowLit}" stroke-width="1.4" opacity="0.45"/>
<path d="${shape}" fill="none" stroke="${p.fg}" stroke-width="3" opacity="0.5"/>
<path d="M${f(pts[0][0] - 6)} ${f(hz)}h12" stroke="${p.glint}" stroke-width="1.4" opacity="0.6"/>`;
}

function grass(rnd, g, p) {
  const { W, H, hz, x0, x1, y1 } = g;
  const lean = p.wind ? 1 : 0;
  const side = p.sun.x < 0.5 ? -1 : 1;
  const bottom = Math.max(H, y1);
  const pass = (count, t0, t1, h0, h1, color, width, op, xs = [x0, x1]) => {
    let d = '';
    for (let i = 0; i < count; i += 1) {
      const t = rnd();
      const y = lerp(t0, t1, t);
      const x = lerp(xs[0], xs[1], rnd());
      const h = lerp(h0, h1, t) * (0.6 + rnd() * 0.8);
      const bend = lean ? h * (0.55 + rnd() * 0.3) : (rnd() - 0.5) * h * 0.5;
      if (y < H - 20 && wetOrWorn(g.scene, x, y)) continue;
      d += `M${f(x)} ${f(y)}q${f(bend * 0.3)} ${f(-h * 0.55)} ${f(bend)} ${f(-h)}`;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"/>`;
  };
  return [
    pass(80, hz + 6, gy(g, 0.25), 3, 7, mix(p.meadow[1], p.fg2, 0.35), 1.2, 0.5),
    pass(110, gy(g, 0.2), gy(g, 0.75), 6, 12, mix(p.meadow[2], p.fg, 0.4), 1.6, 0.55),
    pass(60, gy(g, 0.2), gy(g, 0.7), 5, 10, p.meadowLit, 1.4, 0.4),
    pass(110, gy(g, 0.75), bottom, 10, 22, p.fg, 2.2, 0.6),
    pass(50, gy(g, 0.75), bottom, 9, 18, p.fgLit, 1.8, 0.55, side < 0 ? [x0, W * 0.7] : [W * 0.3, x1]),
  ].join('');
}

/** How far a point is from a polyline. */
function nearLine(pts, x, y) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i += 1) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

/** Whether a point is on the pool, the stream, or the wagon lane, where nothing grows. */
function wetOrWorn(scene, x, y, margin = 1) {
  const pool = scene.pool;
  return Boolean((pool && ((x - pool.cx) / pool.rx) ** 2 + ((y - pool.cy) / pool.ry) ** 2 < 1.1 * margin)
    || (scene.stream && nearLine(scene.stream, x, y) < 16 * margin)
    || (scene.lane && nearLine(scene.lane, x, y) < 10 * margin));
}

/** Wildflower drifts on open meadow: a soft wash of color, then spikes and heads, thicker toward the sun. */
function flowers(rnd, g, p, id) {
  if (!p.flowers.length) return '';
  const { H, hz, y1 } = g;
  const scene = g.scene;
  const side = p.sun.x < 0.5 ? -1 : 1;
  const bottom = Math.max(H, y1) - 8;
  const onWater = (x, y) => wetOrWorn(scene, x, y, 1.25);
  const out = [];
  p.flowers.forEach(([color, tip, share], ci) => {
    let spikes = '';
    let tips = '';
    let heads = '';
    let wash = '';
    const bluebonnet = p.season === 'spring' && ci === 0;
    (scene.blooms || []).forEach(([cx, cy0, rx, ry, dens], j) => {
      if (ci > 0 && j % 2 === 1) return;
      const cy = Math.min(bottom, cy0);
      const depth = clamp((cy - hz) / (H - hz), 0, 1);
      const size = lerp(0.5, 1.5, depth);
      wash += `<ellipse cx="${f(cx + side * rx * 0.15)}" cy="${f(cy)}" rx="${f(rx * 1.25)}" ry="${f(ry * 1.3)}"/>`;
      const n = Math.round(((rx * ry) / 38) * dens * share * p.flower);
      for (let i = 0; i < n; i += 1) {
        const a = rnd() * Math.PI * 2;
        const rr = Math.min(1, Math.abs(rnd() + rnd() + rnd() - 1.5) / 1.1);
        const x = cx + Math.cos(a) * rr * rx + side * rr * rx * 0.25;
        const y = cy + Math.sin(a) * rr * ry;
        if (onWater(x, y)) continue;
        if (bluebonnet) {
          const h = size * (8 + rnd() * 6);
          const w = size * (3 + rnd());
          spikes += `M${f(x)} ${f(y)}q${f(-w)} ${f(-h * 0.45)} 0 ${f(-h)}q${f(w)} ${f(h * 0.55)} 0 ${f(h)}z`;
          tips += circ(x, y - h + size * 0.8, size * 0.9);
        } else {
          const h = size * (4 + rnd() * 5);
          spikes += `M${f(x)} ${f(y)}v${f(-h)}`;
          heads += circ(x, y - h, size * (1.3 + rnd() * 0.8));
          if (rnd() < 0.5) tips += circ(x, y - h, size * 0.6);
        }
      }
    });
    out.push(`<defs>${radial(`${id}-fw${ci}`, [[0, color, bluebonnet ? 0.42 : 0.26], [0.6, color, 0.12], [1, color, 0]])}</defs><g fill="url(#${id}-fw${ci})">${wash}</g>`);
    if (bluebonnet) {
      out.push(`<path d="${spikes}" fill="${color}" opacity="0.95"/>`);
      out.push(`<path d="${tips}" fill="${tip}" opacity="0.9"/>`);
    } else {
      out.push(`<path d="${spikes}" stroke="${mix(p.meadow[2], color, 0.2)}" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>`);
      out.push(`<path d="${heads}" fill="${color}" opacity="0.95"/>`);
      out.push(`<path d="${tips}" fill="${tip}" opacity="0.85"/>`);
    }
  });
  return out.join('');
}

/**
 * The middle ground: a sunlit rise just under the horizon, so the back row of
 * the ranch stands on land in front of the cool far planes, with a shadowed lip.
 */
function terrace(rnd, g, p, id) {
  const { W, hz, x0, x1 } = g;
  const crest = ridge(rnd, x0 - 10, x1 + 10, hz + 2, hz + 1, hz * 0.03, 4, 0.5)
    .map(([x, y]) => [x, y - Math.sin(clamp((x - W * 0.08) / (W * 0.84), 0, 1) * Math.PI) * hz * 0.05]);
  const foot = hz + hz * 0.15;
  const d = `${smooth(crest)}L${f(x1 + 10)} ${f(foot)}Q${f(W * 0.5)} ${f(foot + hz * 0.04)} ${f(x0 - 10)} ${f(foot)}Z`;
  return `<path d="${d}" fill="url(#${id}-terrace)"/>
<path d="${smooth(crest.map(([x, y]) => [x, y + 1.5]))}" fill="none" stroke="${p.meadowLit}" stroke-width="2" opacity="${p.night ? 0.25 : 0.55}"/>
<path d="M${f(x0 - 10)} ${f(foot)}Q${f(W * 0.5)} ${f(foot + hz * 0.04)} ${f(x1 + 10)} ${f(foot)}" fill="none" stroke="${p.fg}" stroke-width="${f(hz * 0.05)}" opacity="0.1"/>`;
}

/** Cloud shadows lying across the meadow, with sunlit swaths between them. */
function cloudShadows(rnd, g, p, id) {
  const { W, H, hz } = g;
  const side = p.sun.x < 0.5 ? -1 : 1;
  let dark = '';
  let lit = '';
  const bands = [[0.34, 0.24, 0.3], [0.62, 0.52, 0.34], [0.3, 0.8, 0.28]];
  bands.forEach(([x, t, rx], i) => {
    const cx = W * (side < 0 ? x : 1 - x) + (rnd() - 0.5) * 30;
    dark += `<ellipse cx="${f(cx)}" cy="${f(gy(g, t))}" rx="${f(W * rx)}" ry="${f((H - hz) * 0.05)}"/>`;
    const lx = cx - side * W * 0.24;
    const lt = t + (i === 2 ? -0.13 : 0.13);
    lit += `<ellipse cx="${f(lx)}" cy="${f(gy(g, lt))}" rx="${f(W * rx * 0.9)}" ry="${f((H - hz) * 0.045)}"/>`;
  });
  return `<g fill="url(#${id}-dark)" opacity="${p.night ? 0.3 : 0.55}">${dark}</g><g fill="url(#${id}-lit)" opacity="${p.night ? 0.15 : 0.42}">${lit}</g>`;
}

/* ---------------------------------------------------------------- strips for cards */

/**
 * A small painted strip of the same country for the top of a card or behind
 * the wagon: sky and cumulus, a far plane and a mesa in lavender, a cedar
 * hill, a lit meadow, a dark foreground band, the glaze, and a vignette.
 * Drawn in a W x H box with the horizon at hz.
 * @returns {{ defs: string, body: string, front: string, palette: object }}
 */
export function paintStrip({ variant = 'midday', season = 'spring', W = 640, H = 160, hz = 98, seed = 3, id = 'vg', road = false }) {
  const p = palette(variant, season);
  const rnd = rng(seed);
  const side = p.sun.x < 0.5 ? -1 : 1;
  const sx = p.sun.x * W;
  const sy = Math.min(hz - 20, p.sun.y * hz);
  const clouds = [[0.36, 0.34, 0.4, 0.46, 11], [0.84, 0.24, 0.22, 0.28, 8]].map(([cx, cy, w, h, puffs], i) => {
    const ids = { body: `${id}-c${i}`, belly: `${id}-y${i}` };
    const x = cx * W;
    const y = cy * hz;
    const len = Math.hypot(sx - x, sy - y) || 1;
    return { defs: cloudDefs(ids, p), body: cumulus(rnd, x, y, w * W, h * hz, ids, p, [(sx - x) / len, (sy - y) / len], { puffs, towers: 2, hot: Math.abs(sx - x) < w * W * 0.6 }) };
  });
  const far = ridge(rnd, -10, W + 10, hz - 26, hz - 22, 12, 5, 0.5);
  const hill = ridge(rnd, -10, W + 10, hz - 9, hz - 5, 7, 4, 0.5);
  let cedars = '';
  let cedarLit = '';
  for (let i = 0; i < 26; i += 1) {
    const [x, y] = hill[Math.floor(rnd() * hill.length)];
    const r = 1.6 + rnd() * 2;
    const cy = y + 2 + rnd() * (hz - y);
    cedars += circ(x + (rnd() - 0.5) * 10, cy, r);
    if (rnd() < 0.5) cedarLit += circ(x + side * r * 0.4, cy - r * 0.3, r * 0.5);
  }
  let tufts = '';
  for (let i = 0; i < 46; i += 1) {
    const x = rnd() * W;
    const h = 8 + rnd() * 12;
    tufts += `M${f(x)} ${f(H + 2)}q${f((rnd() - 0.5) * 5)} ${f(-h * 0.6)} ${f((rnd() - 0.5) * 8 + (p.wind ? h * 0.5 : 0))} ${f(-h)}`;
  }
  const lane = road
    ? `<path d="M-10 ${f(H - 18)}Q${f(W * 0.5)} ${f(H - 28)} ${f(W + 10)} ${f(H - 20)}" fill="none" stroke="${p.path}" stroke-width="22" opacity="0.8"/><path d="M-10 ${f(H - 14)}Q${f(W * 0.5)} ${f(H - 24)} ${f(W + 10)} ${f(H - 16)}" fill="none" stroke="${p.rut}" stroke-width="1.6" opacity="0.6"/>`
    : '';
  const defs = [
    linear(`${id}-sky`, [[0, p.sky[0]], [0.45, p.sky[1]], [0.8, p.sky[2]], [1, p.sky[3]]]),
    radial(`${id}-glow`, [[0, p.sun.glow, p.sun.glowA], [1, p.sun.glow, 0]]),
    linear(`${id}-far`, [[0, p.farPlane], [1, mix(p.farPlane, p.haze, 0.6)]]),
    linear(`${id}-haze`, [[0, p.haze, 0], [0.6, p.haze, 0.7], [1, p.haze, 0.1]]),
    linear(`${id}-hill`, [[0, p.hillLit], [0.5, p.hill], [1, mix(p.hill, p.meadow[0], 0.4)]]),
    linear(`${id}-ground`, [[0, p.meadow[0]], [0.5, p.meadow[1]], [1, p.meadow[2]]]),
    radial(`${id}-lit`, [[0, p.meadowLit, 0.7], [1, p.meadowLit, 0]]),
    radial(`${id}-shade`, [[0, p.fg, 0.3], [1, p.fg, 0]]),
    linear(`${id}-foot`, [[0, p.fg, 0], [1, p.fg, 0.55]]),
    radial(`${id}-glaze`, [[0, p.glaze, p.glazeA * 2.4], [1, p.glaze, 0]]),
    radial(`${id}-vig`, [[0.55, p.vig, 0], [1, p.vig, p.vigA]], ' cx="0.5" cy="0.45" r="0.75"'),
    ...clouds.map((cloud) => cloud.defs),
  ].join('');
  const sun = p.sun.disc ? `<circle cx="${f(sx)}" cy="${f(sy)}" r="${p.sun.moon ? 6 : 9}" fill="${p.sun.core}"/>` : '';
  const mesaTop = hz - 36;
  const body = `<rect width="${W}" height="${hz + 4}" fill="url(#${id}-sky)"/><ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(W * 0.36)}" ry="${f(hz * 0.9)}" fill="url(#${id}-glow)"/>${sun}
${clouds.map((cloud) => cloud.body).join('')}
<path d="${smooth(far)}L${W + 10} ${hz + 2}L-10 ${hz + 2}Z" fill="url(#${id}-far)" opacity="0.9"/>
<path d="M${f(W * 0.03)} ${hz}Q${f(W * 0.06)} ${f(hz - 18)} ${f(W * 0.1)} ${f(mesaTop)}L${f(W * 0.33)} ${f(mesaTop - 1)}Q${f(W * 0.37)} ${f(hz - 18)} ${f(W * 0.41)} ${hz}Z" fill="${p.mesa}"/>
<path d="M${f(W * 0.1)} ${f(mesaTop + 1)}H${f(W * 0.33)}" stroke="${p.mesaLit}" stroke-width="2" opacity="0.7"/>
<rect y="${hz - 18}" width="${W}" height="22" fill="url(#${id}-haze)"/>
<path d="${smooth(hill)}L${W + 10} ${hz + 4}L-10 ${hz + 4}Z" fill="url(#${id}-hill)"/>
<path d="${cedars}" fill="${p.cedar}" opacity="0.9"/><path d="${cedarLit}" fill="${p.hillLit}" opacity="0.55"/>
<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#${id}-ground)"/>
<ellipse cx="${f(W * 0.5 + side * W * 0.08)}" cy="${f(hz + (H - hz) * 0.42)}" rx="${f(W * 0.34)}" ry="${f((H - hz) * 0.36)}" fill="url(#${id}-lit)"/>
<ellipse cx="${f(W * (side < 0 ? 0.86 : 0.14))}" cy="${f(hz + (H - hz) * 0.3)}" rx="${f(W * 0.2)}" ry="${f((H - hz) * 0.2)}" fill="url(#${id}-shade)"/>
${lane}`;
  const front = `<rect y="${f(H - (H - hz) * 0.5)}" width="${W}" height="${f((H - hz) * 0.5 + 2)}" fill="url(#${id}-foot)"/>
<path d="${tufts}" fill="none" stroke="${p.fg}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
<ellipse cx="${f(sx)}" cy="${f(Math.max(sy, hz * 0.7))}" rx="${f(W * 0.5)}" ry="${f(H * 0.7)}" fill="url(#${id}-glaze)"/>
<rect width="${W}" height="${H}" fill="url(#${id}-vig)"/>`;
  return { defs, body, front, palette: p };
}

/* ---------------------------------------------------------------- frame */

/** Foreground framing and the vignette. Static, above the toys, and never over a tap spot. */
export function paintFrame({ variant = 'midday', season = 'spring', scene, view, seed = 23, id = `tgf-${variant}-${season}` }) {
  const p = palette(variant, season);
  const g = geometry(scene, view);
  const { W, H, x1, y0, y1 } = g;
  const rnd = rng(seed);
  const side = p.sun.x < 0.5 ? -1 : 1;
  const u = g.unit;
  const out = [];
  const vw = view.w;
  const vh = view.h;
  const defs = [
    radial(`${id}-vig`, [[0.58, p.vig, 0], [0.86, p.vig, p.vigA * 0.55], [1, p.vig, p.vigA]], ' cx="0.5" cy="0.44" r="0.74"'),
    linear(`${id}-foot`, [[0, p.fg, 0], [1, p.fg, 0.6]]),
    linear(`${id}-trunk`, side < 0 ? [[0, p.fgLit], [0.3, p.fg2], [1, p.fg]] : [[0, p.fg], [0.7, p.fg2], [1, p.fgLit]], ' x1="0" y1="0" x2="1" y2="0"'),
  ];
  // A live oak at the right edge: a trunk rising, limbs reaching over the top corner
  const tx = x1 - 6;
  const top = y0;
  const span = Math.min(vw * 0.32, 330);
  const trunk = `M${f(x1 + 4)} ${f(y1)}L${f(tx - 26 * u)} ${f(y1)}Q${f(tx - 10 * u)} ${f(lerp(top, y1, 0.7))} ${f(tx - 18 * u)} ${f(lerp(top, y1, 0.42))}`
    + `Q${f(tx - 24 * u)} ${f(lerp(top, y1, 0.24))} ${f(tx - 62 * u)} ${f(lerp(top, y1, 0.12))}L${f(tx - 46 * u)} ${f(lerp(top, y1, 0.105))}`
    + `Q${f(tx - 6 * u)} ${f(lerp(top, y1, 0.22))} ${f(x1 + 4)} ${f(lerp(top, y1, 0.3))}Z`;
  out.push(`<path d="${trunk}" fill="url(#${id}-trunk)"/>`);
  const ly = (t) => top + (y1 - top) * t;
  const limbs = [
    `M${f(tx - 56 * u)} ${f(ly(0.12))}Q${f(x1 - span * 0.45)} ${f(ly(0.05))} ${f(x1 - span * 0.78)} ${f(ly(0.035))}`,
    `M${f(tx - 22 * u)} ${f(ly(0.3))}Q${f(x1 - span * 0.16)} ${f(ly(0.17))} ${f(x1 - span * 0.36)} ${f(ly(0.14))}`,
  ];
  out.push(`<path d="${limbs.join('')}" fill="none" stroke="${p.fg}" stroke-width="${f(7 * u)}" stroke-linecap="round"/>`);
  const clumps = [
    [0.62, 0.045, 0.2, 0.05], [0.34, 0.03, 0.22, 0.05], [0.07, 0.09, 0.13, 0.08],
    [0.82, 0.08, 0.12, 0.035], [0.3, 0.14, 0.14, 0.04], [0.03, 0.2, 0.08, 0.06],
  ];
  // The canopy: warm umber masses, a middle tone, sunlit clumps on the light side, leaves at the edge, and sky through the gaps.
  let darkF = '';
  let midF = '';
  let litF = '';
  let leaves = '';
  let holes = '';
  clumps.forEach(([fx, fy, rxF, ryF], k) => {
    const cx = x1 - span * fx;
    const cy = top + (y1 - top) * fy;
    const rx = span * rxF;
    const ry = (y1 - top) * ryF;
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.5;
      const d = 0.35 + rnd() * 0.45;
      const bx = cx + Math.cos(a) * rx * d;
      const by = cy + Math.sin(a) * ry * d;
      const r = Math.min(rx, ry * 1.4) * (0.42 + rnd() * 0.25);
      // Each clump: lit whole on the sun side, then its shadow body pushed away from the light leaves a lit crescent.
      if (by < cy + ry * 0.25) litF += circ(bx, by, r);
      darkF += circ(bx - side * r * 0.3, by + r * 0.3, r * 0.92);
      if (by < cy + ry * 0.2) midF += circ(bx - side * r * 0.12, by + r * 0.08, r * 0.62);
    }
    darkF += oval(cx, cy + ry * 0.15, rx * 0.7, ry * 0.6);
    for (let i = 0; i < 16; i += 1) {
      const a = rnd() * Math.PI * 2;
      const lx = cx + Math.cos(a) * rx * (0.8 + rnd() * 0.22);
      const ly2 = cy + Math.sin(a) * ry * (0.8 + rnd() * 0.22);
      const lr = (2.6 + rnd() * 2.4) * u;
      leaves += `<ellipse cx="${f(lx)}" cy="${f(ly2)}" rx="${f(lr * 1.7)}" ry="${f(lr * 0.7)}" transform="rotate(${Math.round(a * 57.3 + 90)} ${f(lx)} ${f(ly2)})"/>`;
    }
    if (k === 1 || k === 4 || k === 2) {
      const hx = cx + (rnd() - 0.5) * rx * 0.5;
      const hy = cy + ry * (0.3 + rnd() * 0.15);
      const hr = (2.4 + rnd() * 1.6) * u;
      holes += circ(hx, hy, hr) + circ(hx + hr * 1.3, hy + hr * 0.4, hr * 0.7);
    }
  });
  const canopy = mix(p.fg, p.fg2, 0.35);
  out.push(`<g><g fill="${canopy}">${leaves}</g>`);
  out.push(`<path d="${litF}" fill="${p.fgLit}" opacity="${p.night ? 0.5 : 0.9}"/>`);
  out.push(`<path d="${darkF}" fill="${canopy}"/>`);
  out.push(`<path d="${midF}" fill="${mix(p.fg2, p.fgLit, 0.12)}" opacity="0.75"/>`);
  out.push(`<path d="${holes}" fill="${p.sky[1]}" opacity="${p.night ? 0.35 : 0.7}"/></g>`);
  // A mesquite reaching in at the top-left corner: two dark limbs with feathery fronds hanging from them,
  // kept above the windmill and the first row of the ranch.
  {
    const wm = scene.anchors.windmill;
    const yMax = Math.min(92, wm[1] - 104);
    const xMax = Math.min(150, wm[0] - 36);
    const left = g.x0 - 4;
    const top = g.y0 - 4;
    const limbs = [
      [[left + 30 * u, top], [xMax * 0.55, top + yMax * 0.25], [xMax, yMax * 0.3]],
      [[left, yMax * 0.4], [xMax * 0.35, yMax * 0.42], [xMax * 0.62, yMax * 0.7]],
    ];
    let wood = '';
    let fronds = '';
    let leafs = '';
    let lit = '';
    for (const [[ax, ay], [qx, qy], [bx, by]] of limbs) {
      wood += `M${f(ax)} ${f(ay)}Q${f(qx)} ${f(qy)} ${f(bx)} ${f(by)}`;
      // Lacy drooping sprays: many small leaflets gathered below the limb, thicker toward its tip.
      for (let t = 0.3; t <= 1.001; t += 0.12 + rnd() * 0.08) {
        const x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * qx + t * t * bx;
        const y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * qy + t * t * by;
        const drop = Math.min(yMax - y - 2, (12 + rnd() * 14) * u);
        if (drop < 6) continue;
        // Two or three hanging stems, each fringed with narrow leaflets.
        const stems = 2 + Math.floor(rnd() * 2);
        for (let k = 0; k < stems; k += 1) {
          const sx = x + (k - (stems - 1) / 2) * 5 * u;
          const len = drop * (0.7 + rnd() * 0.3);
          const sway = (rnd() - 0.5) * 5 * u;
          fronds += `M${f(sx)} ${f(y)}q${f(sway * 0.4)} ${f(len * 0.5)} ${f(sway)} ${f(len)}`;
          for (let i = 1; i <= 6; i += 1) {
            const ly = y + (len * i) / 7;
            const lx = sx + (sway * i) / 7;
            const lr = (1.1 + (6 - i) * 0.12) * u;
            leafs += oval(lx - lr * 1.8, ly + lr, lr, lr * 2.6) + oval(lx + lr * 1.8, ly + lr, lr, lr * 2.6);
            if (i < 3 && rnd() < 0.5) lit += oval(lx - side * lr * 1.8, ly, lr * 0.6, lr * 1.6);
          }
        }
      }
    }
    out.push(`<path d="${wood}" fill="none" stroke="${p.fg}" stroke-width="${f(4.5 * u)}" stroke-linecap="round"/>`);
    out.push(`<path d="${fronds}" fill="none" stroke="${p.fg}" stroke-width="${f(1.4 * u)}" stroke-linecap="round"/>`);
    out.push(`<path d="${leafs}" fill="${mix(p.fg, p.fg2, 0.45)}"/>`);
    if (lit) out.push(`<path d="${lit}" fill="${p.fgLit}" opacity="${p.night ? 0.3 : 0.6}"/>`);
  }
  // A bank with prickly pear in the empty bottom-right corner of the scene
  const bx = Math.max(W, x1 - 6);
  const by = Math.min(H, y1);
  out.push(`<path d="M${f(bx - W * 0.2)} ${f(y1 + 2)}Q${f(bx - W * 0.17)} ${f(by - H * 0.065)} ${f(bx - W * 0.1)} ${f(by - H * 0.09)}Q${f(bx - W * 0.04)} ${f(by - H * 0.115)} ${f(x1 + 4)} ${f(by - H * 0.15)}L${f(x1 + 4)} ${f(y1 + 2)}Z" fill="${p.fg}"/>`);
  const pads = [
    [0.1, 0.1, 13, 16, -8], [0.075, 0.132, 12, 15, 22], [0.122, 0.132, 10, 13, -30], [0.095, 0.158, 9, 12, 6], [0.05, 0.125, 11, 14, 28],
  ];
  let padD = '';
  let padLit = '';
  let spines = '';
  for (const [px, py, rx, ry, rot] of pads) {
    const cx = bx - W * px;
    const cy = by - H * py;
    padD += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * u)}" ry="${f(ry * u)}" transform="rotate(${rot} ${f(cx)} ${f(cy)})"/>`;
    padLit += `M${f(cx + side * rx * u * 0.6)} ${f(cy - ry * u * 0.65)}q${f(side * 4 * u)} ${f(ry * u * 0.65)} ${f(-side * u)} ${f(ry * u * 1.25)}`;
    for (let i = 0; i < 3; i += 1) spines += circ(cx + (rnd() - 0.5) * rx * u, cy + (rnd() - 0.5) * ry * u, 0.9);
  }
  out.push(`<g fill="${p.fg2}" stroke="${p.fg}" stroke-width="1.5">${padD}</g>`);
  out.push(`<path d="${padLit}" fill="none" stroke="${p.fgLit}" stroke-width="2" opacity="0.75"/>`);
  out.push(`<path d="${spines}" fill="${p.fgLit}" opacity="0.6"/>`);
  if (!p.bare) {
    out.push(`<path d="${oval(bx - W * 0.095, by - H * 0.178, 2.2 * u, 3 * u)}${oval(bx - W * 0.07, by - H * 0.155, 2.2 * u, 3 * u)}${oval(bx - W * 0.045, by - H * 0.148, 2.2 * u, 3 * u)}" fill="${p.night ? '#6e4638' : '#b0583e'}"/>`);
  }
  // Reeds at the pool's outer edge
  const pool = scene.pool;
  let reeds = '';
  for (let i = 0; i < 12; i += 1) {
    const x = pool.cx - pool.rx * (0.95 + rnd() * 0.15);
    const y = pool.cy + pool.ry * (0.1 + rnd() * 0.8);
    const h = 30 + rnd() * 36;
    reeds += `M${f(x)} ${f(y)}q${f((rnd() - 0.2) * 8)} ${f(-h * 0.6)} ${f((rnd() - 0.2) * 12 + (p.wind ? h * 0.3 : 0))} ${f(-h)}`;
  }
  out.push(`<path d="${reeds}" fill="none" stroke="${p.fg}" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`);
  // The dark foot of the picture and the vignette
  const footTop = Math.max(y1 - vh * 0.07, H - 36);
  out.push(`<rect x="${f(g.x0)}" y="${f(footTop)}" width="${f(x1 - g.x0)}" height="${f(y1 - footTop + 2)}" fill="url(#${id}-foot)"/>`);
  let tufts = '';
  for (let i = 0; i < 70; i += 1) {
    const h = 12 + rnd() * 22;
    tufts += `M${f(lerp(g.x0, x1, rnd()))} ${f(y1 + 2)}q${f((rnd() - 0.5) * 6)} ${f(-h * 0.6)} ${f((rnd() - 0.5) * 10 + (p.wind ? h * 0.6 : 0))} ${f(-h)}`;
  }
  out.push(`<path d="${tufts}" fill="none" stroke="${p.fg}" stroke-width="2.2" stroke-linecap="round"/>`);
  out.push(`<rect x="${f(g.x0)}" y="${f(y0)}" width="${f(x1 - g.x0)}" height="${f(y1 - y0)}" fill="url(#${id}-vig)"/>`);
  return svgWrap('tg-front', g, defs.join(''), out.join(''));
}

/* ---------------------------------------------------------------- life */

/**
 * The slow living layer, in stage pixels: drifting clouds, water glints, the
 * windmill wheel, birds, and the weather. Each piece is its own element and
 * moves only by transform and opacity. With reduced motion it holds still.
 */
export function paintLife({ variant = 'midday', season = 'spring', fit, reduced = false, seed = 5, wheel = null, id = 'tgl' }) {
  const p = palette(variant, season);
  const scene = fit.scene;
  const g = geometry(scene, fit.view);
  const s = fit.s;
  const px = (x) => fit.ox + x * s;
  const py = (y) => fit.oy + y * s;
  const rnd = rng(seed);
  const out = [];
  const hz = scene.horizon;
  if (!p.rain) {
    // Two small high wisps drift through the open sky above the big clouds, in their sunlit tones.
    const drift = [[0.3, 0.1, 0.11, 0.07, 170], [0.74, 0.14, 0.09, 0.06, 210]];
    drift.forEach(([x, y, w, h, dur], i) => {
      const cw = w * scene.w * s;
      const chh = h * hz * s;
      const ch = chh * 2.2;
      const ids = { body: `${id}${i}b` };
      const light = lightVec(p, g, x * scene.w, y * hz);
      const svg = `<svg viewBox="0 0 ${f(cw)} ${f(ch)}" width="${f(cw)}" height="${f(ch)}" aria-hidden="true"><defs>${cloudDefs(ids, p)}</defs>${cumulus(rnd, cw / 2, ch * 0.55, cw * 0.9, chh, ids, p, light, { puffs: 6, towers: 1, hot: !p.night })}</svg>`;
      out.push(`<div class="tg-cloud" style="left:${f(px(x * scene.w) - cw / 2)}px;top:${f(py(y * hz) - ch * 0.55)}px;width:${f(cw)}px;height:${f(ch)}px;opacity:${p.night ? 0.35 : 0.55};animation-duration:${dur}s;animation-delay:${-dur * (0.2 + i * 0.3)}s">${svg}</div>`);
    });
  }
  const glint = (x, y, w, delay) => out.push(`<i class="tg-glint" style="left:${f(x - w / 2)}px;top:${f(y)}px;width:${f(w)}px;background:linear-gradient(90deg, transparent, ${p.glint}, transparent);animation-delay:${delay}s"></i>`);
  const pool = scene.pool;
  glint(px(pool.cx + pool.rx * 0.1), py(pool.cy - pool.ry * 0.15), pool.rx * 0.9 * s, 0);
  glint(px(pool.cx + pool.rx * 0.35), py(pool.cy + pool.ry * 0.3), pool.rx * 0.5 * s, -2.2);
  glint(px(pool.cx - pool.rx * 0.5), py(pool.cy + pool.ry * 0.55), pool.rx * 0.4 * s, -3.8);
  if (p.sun.x > 0.34 && p.sun.x < 0.84) glint(px(p.sun.x * scene.w), py(hz - hz * 0.065), scene.w * 0.05 * s, -1.4);
  if (wheel) {
    const size = (WHEEL.r + 2) * 2 * wheel.scale * s;
    const cx = px(wheel.x + WHEEL.x * wheel.scale);
    const cy = py(wheel.y + WHEEL.y * wheel.scale);
    const k = toyColors(variant);
    const r = WHEEL.r + 2;
    out.push(`<div class="tg-wheel" style="left:${f(cx - size / 2)}px;top:${f(cy - size / 2)}px;width:${f(size)}px;height:${f(size)}px;animation-duration:${p.wheelSpeed}s"><svg viewBox="${-r} ${-r} ${2 * r} ${2 * r}" width="${f(size)}" height="${f(size)}" aria-hidden="true">${wheelBody(k)}</svg></div>`);
  }
  const top = (y) => `top:${f(py(y))}px`;
  if (!reduced && !p.night && !p.dust && !p.rain) {
    out.push(`<div class="tg-glide" style="${top(hz * 0.4)};animation-duration:70s;animation-delay:-20s"><svg viewBox="0 0 40 14" width="${f(28 * s)}" height="${f(10 * s)}" aria-hidden="true"><path d="M2 8q5 -6 9 0q4 -6 9 0M22 4q4 -4 7 0q3 -4 7 0" fill="none" stroke="${p.fg2}" stroke-width="1.8" stroke-linecap="round"/></svg></div>`);
  }
  if (p.dust) {
    const veil = (y, h, dur, delay, op) => out.push(`<div class="tg-veil" style="${top(y)};height:${f(h * s)}px;animation-duration:${dur}s;animation-delay:${delay}s;opacity:${op}"><b style="background:radial-gradient(closest-side, ${p.haze}, transparent)"></b></div>`);
    if (reduced) {
      out.push(`<div class="tg-haze" style="${top(hz * 0.7)};height:${f(hz * 0.9 * s)}px;background:linear-gradient(transparent, ${p.haze}66 40%, transparent)"></div>`);
    } else {
      veil(hz * 0.7, hz * 0.66, 26, -4, 0.7);
      veil(scene.h * 0.5, scene.h * 0.26, 34, -18, 0.45);
      for (let i = 0; i < 7; i += 1) {
        out.push(`<div class="tg-streak" style="${top(lerp(hz, scene.h * 0.9, rnd()))};animation-duration:${f(6 + rnd() * 5)}s;animation-delay:${f(-rnd() * 10)}s"><b style="background:linear-gradient(90deg, transparent, ${p.haze}, transparent);width:${f((40 + rnd() * 60) * s)}px"></b></div>`);
      }
      // A tumbleweed: a loose tangle of open twigs with a little dust behind it.
      let tangle = '';
      for (let i = 0; i < 6; i += 1) {
        const r = 4 + rnd() * 6;
        const a0 = rnd() * Math.PI * 2;
        const a1 = a0 + 1.6 + rnd() * 2;
        const ox = (rnd() - 0.5) * 5;
        const oy = (rnd() - 0.5) * 5;
        tangle += `M${f(ox + Math.cos(a0) * r)} ${f(oy + Math.sin(a0) * r)}A${f(r)} ${f(r)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(ox + Math.cos(a1) * r)} ${f(oy + Math.sin(a1) * r)}`;
      }
      out.push(`<div class="tg-roll" style="${top(hz + (scene.h - hz) * 0.06)};animation-duration:22s;animation-delay:-6s"><svg viewBox="-30 -14 44 28" width="${f(44 * s)}" height="${f(28 * s)}" aria-hidden="true"><ellipse cx="-16" cy="9" rx="13" ry="3" fill="${p.haze}" opacity="0.5"/><g class="tg-spin"><path d="${tangle}" fill="none" stroke="${p.fg2}" stroke-width="1.2" stroke-linecap="round"/></g></svg></div>`);
    }
  }
  if (p.rain) {
    // Soft rain: long faint strokes on two slow layers, never a flash
    const sheet = (dur, delay, op) => {
      let d = '';
      for (let i = 0; i < 46; i += 1) {
        const x = rnd() * 100;
        const y = rnd() * 100;
        d += `M${f(x)} ${f(y)}l-1.2 7`;
      }
      out.push(`<div class="tg-rain" style="animation-duration:${dur}s;animation-delay:${delay}s;opacity:${op}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="#e4e6de" stroke-width="0.35" stroke-linecap="round"/></svg><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="#e4e6de" stroke-width="0.35" stroke-linecap="round"/></svg></div>`);
    };
    // Held still, the rain stays as one faint sheet over the day.
    out.push(`<div class="tg-haze" style="top:0;height:100%;background:linear-gradient(#dfe2da22, #dfe2da33)"></div>`);
    if (reduced) sheet(1.6, 0, 0.3);
    else {
      sheet(1.6, 0, 0.55);
      sheet(2.3, -0.8, 0.35);
    }
  }
  if (p.flurry) {
    for (let i = 0; i < 14; i += 1) {
      const x = px(lerp(g.x0, g.x1, rnd()));
      const still = reduced ? `;top:${f(py(lerp(g.y0, g.y1, rnd())))}px` : '';
      out.push(`<i class="tg-flake" style="left:${f(x)}px${still};animation-duration:${f(9 + rnd() * 7)}s;animation-delay:${f(-rnd() * 16)}s"></i>`);
    }
  }
  if (p.night) {
    for (let i = 0; i < 9; i += 1) {
      const x = px(scene.w * (0.12 + rnd() * 0.76));
      const y = py(hz + (scene.h - hz) * (0.1 + rnd() * 0.8));
      out.push(`<i class="tg-fly" style="left:${f(x)}px;top:${f(y)}px;animation-delay:${f(-rnd() * 6)}s;animation-duration:${f(4.5 + rnd() * 3)}s"></i>`);
    }
  }
  return `<div class="tg-life${reduced ? ' is-still' : ''}" aria-hidden="true">${out.join('')}</div>`;
}

/* ---------------------------------------------------------------- celebrations */

/**
 * Light breaking through the clouds onto the thing just done: the scene dims a
 * little, a beam falls from a gap in the clouds, and a pool of light opens under
 * the target. Lives between the painting and the toys, so the toy stays crisp.
 */
export function paintSunbeam({ variant = 'midday', fit, x, y, reduced = false, id = 'tgb' }) {
  const p = PALETTES[variant] || MIDDAY;
  const W = fit.width;
  const H = fit.height;
  const s = fit.s;
  const sw = fit.scene.w;
  const hz = fit.scene.horizon;
  const px = (u) => fit.ox + u * s;
  const py = (v) => fit.oy + v * s;
  const tx = px(x);
  const ty = py(y);
  // The light breaks through the underside of the painted cloud nearest the work.
  const [cx, cy, cw, ch] = p.clouds.reduce((best, cloud) => {
    const score = (c) => Math.abs(c[0] * sw - x) - c[2] * sw * 0.4;
    return score(cloud) < score(best) ? cloud : best;
  }, p.clouds[0]);
  const reach = cw * sw * 0.32;
  const ox = px(clamp(x, cx * sw - reach, cx * sw + reach));
  const oy = Math.max(4, py((cy + ch * 0.36) * hz));
  const ang = Math.atan2(ty - oy, tx - ox);
  const len = Math.hypot(tx - ox, ty - oy);
  const color = p.night ? '#f3e6b0' : '#fff6d8';
  const dim = p.night ? '#0f0e09' : p.fg;
  const rDim = Math.max(W, H) * 0.9;
  const ray = (spread, w0, w1) => {
    const a = ang + spread;
    const ex = ox + Math.cos(a) * len;
    const ey = oy + Math.sin(a) * len;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    return `M${f(ox + nx * w0)} ${f(oy + ny * w0)}L${f(ex + nx * w1)} ${f(ey + ny * w1)}L${f(ex - nx * w1)} ${f(ey - ny * w1)}L${f(ox - nx * w0)} ${f(oy - ny * w0)}Z`;
  };
  // Four thin rays fanning a little, each drawn three times narrower and narrower so its edges feather.
  const fan = [[-0.1, 1], [-0.035, 1.3], [0.035, 1.2], [0.1, 0.9]];
  let rays = '';
  for (const [spread, k] of fan) {
    for (const soft of [1, 0.62, 0.3]) rays += `<path d="${ray(spread, 5 * s * k * soft, 26 * s * k * soft)}"/>`;
  }
  const rw = cw * sw * s * 0.34;
  const svg = `<svg viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" aria-hidden="true"><defs>
<radialGradient id="${id}-d" gradientUnits="userSpaceOnUse" cx="${f(tx)}" cy="${f(ty)}" r="${f(rDim)}"><stop offset="0" stop-color="${dim}" stop-opacity="0"/><stop offset="${f(Math.min(0.4, (100 * s) / rDim) * 100) / 100}" stop-color="${dim}" stop-opacity="0"/><stop offset="0.5" stop-color="${dim}" stop-opacity="0.18"/><stop offset="1" stop-color="${dim}" stop-opacity="0.22"/></radialGradient>
<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="${f(ox)}" y1="${f(oy)}" x2="${f(tx)}" y2="${f(ty)}"><stop offset="0" stop-color="${color}" stop-opacity="0.34"/><stop offset="0.5" stop-color="${color}" stop-opacity="0.2"/><stop offset="1" stop-color="${color}" stop-opacity="0.12"/></linearGradient>
<radialGradient id="${id}-p"><stop offset="0" stop-color="${color}" stop-opacity="0.85"/><stop offset="0.6" stop-color="${color}" stop-opacity="0.35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}-r"><stop offset="0" stop-color="${p.cloud.hot}" stop-opacity="0.9"/><stop offset="1" stop-color="${p.cloud.hot}" stop-opacity="0"/></radialGradient></defs>
<rect width="${f(W)}" height="${f(H)}" fill="url(#${id}-d)"/>
<ellipse cx="${f(ox)}" cy="${f(oy - 4 * s)}" rx="${f(rw)}" ry="${f(12 * s)}" fill="url(#${id}-r)"/>
<path d="M${f(ox - rw * 0.8)} ${f(oy - 6 * s)}Q${f(ox)} ${f(oy + 8 * s)} ${f(ox + rw * 0.8)} ${f(oy - 6 * s)}" fill="none" stroke="${p.cloud.hot}" stroke-width="${f(3 * s)}" stroke-linecap="round" opacity="0.8"/>
<g fill="url(#${id}-g)">${rays}</g>
<ellipse cx="${f(tx)}" cy="${f(ty + 26 * s)}" rx="${f(90 * s)}" ry="${f(32 * s)}" fill="url(#${id}-p)"/></svg>`;
  return `<div class="tg-beam${reduced ? ' is-still' : ''}" style="transform-origin:${f(ox)}px ${f(oy)}px">${svg}</div>`;
}

/** A warm pool of light where to look next. One element; moved with a transform. */
export function paintSpotlight({ variant = 'midday', fit }) {
  const p = PALETTES[variant] || MIDDAY;
  const r = 92 * fit.s;
  const color = p.night ? '#f3dc9a' : '#fff1c8';
  return `<div class="tg-light" style="width:${f(r * 2)}px;height:${f(r * 1.1)}px;margin:${f(-r * 0.55)}px 0 0 ${f(-r)}px;background:radial-gradient(closest-side, ${color}${p.night ? 'aa' : 'cc'}, ${color}44 55%, transparent)"></div>`;
}

/** A swallow crossing the sky. */
export function paintBird({ variant = 'midday', fit, reduced = false }) {
  if (reduced) return '';
  const p = PALETTES[variant] || MIDDAY;
  const color = p.night ? '#1c1911' : p.fg;
  const s = fit.s;
  return `<div class="tg-flight" style="top:${f(fit.oy + fit.scene.horizon * 0.36 * s)}px"><svg class="tg-flap" viewBox="-20 -10 40 20" width="${f(46 * s)}" height="${f(23 * s)}" aria-hidden="true"><path d="M-18 -4Q-8 -8 0 2Q8 -8 18 -4Q8 -2 2 6L0 9L-2 6Q-8 -2 -18 -4Z" fill="${color}"/></svg></div>`;
}

/** The whole scene warms for a moment, as a day or a season finishes. */
export function paintWarmth({ variant = 'midday', reduced = false }) {
  const p = PALETTES[variant] || MIDDAY;
  return `<div class="tg-warm${reduced ? ' is-still' : ''}" style="background:radial-gradient(ellipse at ${Math.round(p.sun.x * 100)}% ${Math.round(p.sun.y * 30)}%, ${p.night ? '#f3dc9a' : '#ffd98a'}88, transparent 70%)"></div>`;
}
