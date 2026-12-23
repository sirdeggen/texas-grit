// The print engine. Everything in the game is drawn as a linocut: flat inks laid one plate at a time, each plate a little
// out of register, with gouge marks that let the paper show through. Nothing here uses Math.random: a seed makes a print.
import { SKIN } from '../../../cast.js';

export const C = {
  night: '#14173F', deep: '#0B0D2B', indigo: '#2B3178', blue: '#4757D6', turq: '#19A9A3', teal: '#0E6F73', mint: '#9ADBD2',
  orange: '#C9531C', ember: '#EC7A2C', rust: '#8D3414', ochre: '#DDA03A', gold: '#F2C85B', dust: '#B7822E', sage: '#74A25C',
  paper: '#F7F1E3', skin: SKIN, lino: '#2A5E5A', linoCut: '#CFE5DD',
};
export const REG = [[0, 0], [-1.6, 0.9], [1.2, -1.1], [-0.8, -1.4], [1.5, 1.2], [0.6, 1.6]];
const TAU = Math.PI * 2;

export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** 2D value noise in -1..1 with smoothstep. */
export function noise(seed) {
  const cell = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (((h ^ (h >>> 16)) >>> 0) / 4294967296) * 2 - 1; };
  return (x, y) => {
    const xi = Math.floor(x); const yi = Math.floor(y); const fx = x - xi; const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx); const v = fy * fy * (3 - 2 * fy);
    const a = cell(xi, yi); const b = cell(xi + 1, yi); const c = cell(xi, yi + 1); const d = cell(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

/** A closed polygon whose edges are walked in `step` px and pushed sideways by noise: a hand-cut edge. */
export function wobble(points, { amp = 1.6, step = 14, seed = 1, closed = true } = {}) {
  const nz = noise(seed); const path = new Path2D(); const out = [];
  const n = points.length; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [x1, y1] = points[i]; const [x2, y2] = points[(i + 1) % n];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1; const k = Math.max(1, Math.round(len / step));
    const nx = -(y2 - y1) / len; const ny = (x2 - x1) / len;
    for (let j = 0; j < k; j++) { const t = j / k; const x = x1 + (x2 - x1) * t; const y = y1 + (y2 - y1) * t; const d = nz(x * 0.045, y * 0.045) * amp; out.push([x + nx * d, y + ny * d]); }
  }
  if (!closed) out.push(points[n - 1]);
  if (out.length < 3) return path;
  path.moveTo((out[0][0] + out[out.length - 1][0]) / 2, (out[0][1] + out[out.length - 1][1]) / 2);
  for (let i = 0; i < out.length; i++) { const [x, y] = out[i]; const [x2, y2] = out[(i + 1) % out.length]; path.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); }
  path.closePath();
  return path;
}

export function blobPoints(cx, cy, rx, ry, { seed = 1, n = 14, amp = 0.06 } = {}) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const k = 1 + (r() - 0.5) * 2 * amp; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return pts;
}
export function blob(ctx, cx, cy, rx, ry, o = {}) {
  const p = wobble(blobPoints(cx, cy, rx, ry, o), { amp: Math.min(2.4, Math.max(rx, ry) * 0.04), step: Math.max(6, Math.min(rx, ry) * 0.5), seed: (o.seed || 1) + 7 });
  ctx.fill(p); return p;
}
export function poly(ctx, pts, o = {}) { const p = wobble(pts, { amp: o.amp ?? 1.4, step: o.step ?? 12, seed: o.seed || 3 }); ctx.fill(p); if (o.stroke) ctx.stroke(p); return p; }
export function polyPath(pts, o = {}) { return wobble(pts, { amp: o.amp ?? 1.4, step: o.step ?? 12, seed: o.seed || 3 }); }

/** A tapered wedge of a gouge: round tip, widest at 35 % of the length, a thin tail. */
export function gouge(ctx, x, y, len, angle, w, { seed = 1, bend = 0.08 } = {}) {
  const N = 9; const left = []; const right = []; const dx = Math.cos(angle); const dy = Math.sin(angle);
  const bendPx = bend * len * (seed % 2 ? 1 : -1);
  for (let i = 0; i <= N; i++) {
    const t = i / N; const half = (w / 2) * (t < 0.35 ? 0.34 + 0.66 * Math.sin((t / 0.35) * Math.PI / 2) : 1 - 0.75 * ((t - 0.35) / 0.65));
    const cx = x + dx * len * t - dy * bendPx * Math.sin(t * Math.PI); const cy = y + dy * len * t + dx * bendPx * Math.sin(t * Math.PI);
    left.push([cx - dy * half, cy + dx * half]); right.push([cx + dy * half, cy - dx * half]);
  }
  ctx.beginPath(); ctx.moveTo(left[0][0], left[0][1]);
  for (const p of left) ctx.lineTo(p[0], p[1]);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, (w / 2) * 0.34, 0, TAU); ctx.fill();
}

/** Rows of gouges inside a polygon (clip). */
export function hatch(ctx, pts, { angle = -0.6, gap = 9, w = 2.4, len = 16, seed = 1, skip = 0.25 } = {}) {
  const r = rng(seed); let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  ctx.save(); const cp = new Path2D(); cp.moveTo(pts[0][0], pts[0][1]); for (const p of pts) cp.lineTo(p[0], p[1]); cp.closePath(); ctx.clip(cp);
  for (let y = y0; y < y1 + gap; y += gap) for (let x = x0; x < x1 + len; x += len * 0.9) if (r() > skip) gouge(ctx, x + r() * 5, y + r() * 3, len * (0.6 + r() * 0.7), angle + (r() - 0.5) * 0.3, w, { seed: (r() * 99) | 0 });
  ctx.restore();
}

export function ring(ctx, x, y, r, w, seed = 1) {
  const nz = noise(seed); ctx.save(); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU; const k = r + nz(Math.cos(a) * 2, Math.sin(a) * 2) * w * 0.35; const px = x + Math.cos(a) * k; const py = y + Math.sin(a) * k; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.closePath(); ctx.stroke(); ctx.restore();
}

/** An n-pointed carved star. */
export function starPath(cx, cy, R, r, points = 8, rot = 0) { const p = new Path2D(); for (let i = 0; i < points * 2; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / points; const k = i % 2 ? r : R; i ? p.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k) : p.moveTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } p.closePath(); return p; }

// --- noise tiles, made once ---------------------------------------------------------------------------------
let tiles = null;
function makeCanvas(w, h) { if (typeof OffscreenCanvas !== 'undefined' && !globalThis.document) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function newCanvas(w, h) { return makeCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
function getTiles() {
  if (tiles) return tiles;
  const r = rng(77); const a = makeCanvas(256, 256); const ac = a.getContext('2d'); const id = ac.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { id.data[i * 4] = 0; id.data[i * 4 + 1] = 0; id.data[i * 4 + 2] = 0; id.data[i * 4 + 3] = 215 + r() * 40; }
  ac.putImageData(id, 0, 0);
  const g = makeCanvas(512, 512); const gc = g.getContext('2d'); gc.fillStyle = C.paper;
  for (let i = 0; i < 2600; i++) { gc.globalAlpha = 0.04 + r() * 0.08; const x = r() * 512; const y = r() * 512; const l = 2 + r() * 7; const an = r() * TAU; gc.fillRect(0, 0, 0, 0); gc.save(); gc.translate(x, y); gc.rotate(an); gc.fillRect(0, 0, l, 0.8); gc.restore(); }
  tiles = { alpha: a, grain: g }; return tiles;
}

/**
 * A print: a paper (or transparent) canvas and the plates laid on it. `scale` maps design px to canvas px.
 * plate(fn) runs fn(ctx, T) on a clean sheet; T.cut(fn) carves (destination-out); the sheet is then speckled and printed
 * at its registration offset. Each call uses the next offset so dark and colour plates sit slightly apart.
 */
export class Print {
  constructor(w, h, { dpr = 1, seed = 1, paper = true, regScale = 1 } = {}) {
    this.w = w; this.h = h; this.dpr = dpr; this.seed = seed; this.rand = rng(seed); this.n = 0; this.regScale = regScale; this.paper = paper;
    this.cv = makeCanvas(w * dpr, h * dpr); this.ctx = this.cv.getContext('2d');
    this.sheet = makeCanvas(w * dpr, h * dpr); this.sx = this.sheet.getContext('2d');
    if (paper) { this.ctx.fillStyle = C.paper; this.ctx.fillRect(0, 0, this.cv.width, this.cv.height); }
  }

  plate(fn, { mode = 'source-over', alpha = 1, reg = null, speckle = true, color = null } = {}) {
    const s = this.sx; const { dpr } = this;
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.clearRect(0, 0, this.sheet.width, this.sheet.height);
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (color) { s.fillStyle = color; s.strokeStyle = color; }
    const T = { cut: (f) => { s.save(); s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000'; s.strokeStyle = '#000'; f(s); s.restore(); }, rand: this.rand, seed: this.seed + this.n * 31 };
    fn(s, T);
    if (speckle) this.speckle(s);
    const o = REG[(reg ?? this.n) % REG.length]; this.n++;
    const c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha; c.globalCompositeOperation = mode;
    c.drawImage(this.sheet, o[0] * this.regScale * dpr * (this.w / 1024), o[1] * this.regScale * dpr * (this.w / 1024)); c.restore();
  }

  speckle(s) {
    const { w, h, dpr, rand } = this; const holes = Math.min(900, Math.round(w * h * 0.00028));
    s.save(); s.setTransform(dpr, 0, 0, dpr, 0, 0); s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000';
    for (let i = 0; i < holes; i++) { const x = rand() * w; const y = rand() * h; const r = 0.5 + rand() * 1.3; s.beginPath(); s.arc(x, y, r, 0, TAU); s.fill(); }
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-in';
    const pat = s.createPattern(getTiles().alpha, 'repeat'); s.fillStyle = pat; s.fillRect(0, 0, this.sheet.width, this.sheet.height); s.restore();
  }

  finish({ vignette = true } = {}) {
    const c = this.ctx; const W = this.cv.width; const H = this.cv.height;
    if (this.paper) {
      c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = c.createPattern(getTiles().grain, 'repeat'); c.fillRect(0, 0, W, H); c.restore();
      if (vignette) { c.save(); c.globalAlpha = 0.08; c.fillStyle = C.night; const e = Math.max(10, W * 0.012); c.fillRect(0, 0, W, e * 0.5); c.fillRect(0, H - e * 0.5, W, e * 0.5); c.fillRect(0, 0, e * 0.5, H); c.fillRect(W - e * 0.5, 0, e * 0.5, H); c.restore(); }
    }
    return this.cv;
  }
}

// --- sprite cache ----------------------------------------------------------------------------------------------
const cache = new Map();
export function dprNow() { return Math.min(2, (globalThis.devicePixelRatio || 1)); }
/** Render a small transparent print once. draw(ctx, T, print). */
export function sprite(key, w, h, draw, { dpr = dprNow(), seed = hashStr(String(key)), regScale = 0.6 } = {}) {
  const k = `${key}|${w}x${h}|${dpr}`; const hit = cache.get(k); if (hit) return hit;
  const p = new Print(Math.ceil(w), Math.ceil(h), { dpr, seed, paper: false, regScale });
  draw(p); cache.set(k, p.cv); return p.cv;
}
export function clearSprites() { cache.clear(); }
/** Put a sprite onto a fresh visible canvas element sized in CSS px. */
export function spriteEl(src, w, h) {
  const el = document.createElement('canvas'); el.width = src.width; el.height = src.height; el.style.width = `${w}px`; el.style.height = `${h}px`;
  el.getContext('2d').drawImage(src, 0, 0); el.className = 'spr'; return el;
}
/** A scheduler that yields to the browser between big plates: idle callback, or a message-channel task. */
export function yieldFrame(schedule) {
  if (schedule) return new Promise((r) => schedule(r));
  if (typeof requestIdleCallback === 'function') return new Promise((r) => requestIdleCallback(() => r(), { timeout: 60 }));
  return new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
}

/** The form shadow: a crescent on the lower-right of every shape (a copy of the shape shifted up and left is cut out of it), carved with hatch bands that follow the form. */
export function formShade(P, shapes, { alpha = 0.5, dx = P.w * 0.045, dy = P.h * 0.05, gap = 700 } = {}) {
  P.plate((c, T) => {
    c.fillStyle = C.indigo; for (const s of shapes) c.fill(s.p);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.translate(-dx, -dy); for (const s of shapes) c.fill(s.p); c.restore();
    T.cut((g) => { const r = rng(P.seed + 5); for (let i = 0; i < Math.round(P.w * P.h / gap); i++) gouge(g, r() * P.w, r() * P.h, 7 + r() * 9, -0.9 + (r() - 0.5) * 0.3, 1.4, { seed: i, bend: 0.1 }); });
  }, { reg: 1, mode: 'source-atop', alpha, speckle: false });
}
/** Shared recipe for a figure sprite: Night key plate (outline), colour plate, carved Night detail, Paper light, an Indigo half-shade. */
export function layered(P, shapes, { lw = 2, detail = null, light = null, shadeFrom = null } = {}) {
  // the second plate: a pale edge, shifted a little down and right, so a thin gap of paper shows beside the dark keyline
  P.plate((c) => { c.fillStyle = C.paper; c.strokeStyle = C.paper; c.lineWidth = lw * 2 + 0.8; c.lineJoin = "round"; c.translate(2.6, 2.2); for (const s of shapes) if (s.key !== false) { c.stroke(s.p); c.fill(s.p); } }, { reg: 5, speckle: false, alpha: 0.9 });
  P.plate((c) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineWidth = lw * 2; c.lineJoin = 'round'; for (const s of shapes) if (s.key !== false) { c.stroke(s.p); c.fill(s.p); } }, { reg: 0, speckle: false });
  P.plate((c) => { for (const s of shapes) { c.fillStyle = s.c; c.fill(s.p); } }, { reg: 1 });
  if (shadeFrom !== null) formShade(P, shapes, { alpha: 0.5 });
  if (detail) P.plate((c, T) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineCap = 'round'; c.lineJoin = 'round'; detail(c, T); }, { reg: 2, speckle: false });
  if (light) P.plate((c, T) => { c.fillStyle = C.paper; c.strokeStyle = C.paper; c.lineCap = 'round'; light(c, T); }, { reg: 3, speckle: false });
}
export function limbPath(xa, ya, xb, yb, wa, wb, seed = 1) { const dx = xb - xa; const dy = yb - ya; const l = Math.hypot(dx, dy) || 1; const nx = -dy / l; const ny = dx / l; return polyPath([[xa + nx * wa / 2, ya + ny * wa / 2], [xb + nx * wb / 2, yb + ny * wb / 2], [xb - nx * wb / 2, yb - ny * wb / 2], [xa - nx * wa / 2, ya - ny * wa / 2]], { amp: 0.9, seed }); }
