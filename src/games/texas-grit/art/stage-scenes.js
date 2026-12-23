// Every full-bleed picture of the game. buildScene(spec) -> { bg, over } canvases the size of the stage.
import { C, rng, noise, wobble, blob, blobPoints, polyPath, gouge, hatch, ring, starPath, yieldFrame, dprNow } from './ink.js';
import { HOURS, SEASONS, skyCuts, groundCuts, skyBands, sunDisc, moon, cloud, mesa, hills, tufts, ticks, mesquite, liveOak, pecanTree, pricklyPear, bluebonnets, stars, water, mist, windmill } from './world.js';
import { newScenePrint, drawTitle } from './scenes.js';
import * as K from './props.js';
import { drawYard, YARD } from './yard.js';
import { skyFrame, project, SKY_ORDER, LATITUDE, DIPPER, STARS, decoys } from '../data/sky.js';

const TAU = Math.PI * 2;
export const SCENE_HOUR = { 'spring-pen': ['dawn', 'spring'], 'summer-yard': ['noon', 'summer'], 'fall-grove': ['golden', 'fall'], 'winter-barn': ['morning', 'winter'], 'norther-pasture': ['dusk', 'winter'], 'calm-dusk': ['dusk', 'winter'], 'night-sky': ['night', 'winter'], 'spring-return': ['dawn', 'spring'], 'chime-porch': ['golden', 'fall'], 'pulley-gate': ['morning', 'winter'] };
export const CHAPTER_SCENE = { 1: 'spring-pen', 2: 'summer-yard', 3: 'fall-grove', 4: 'winter-barn', 5: 'norther-pasture' };

export async function buildScene(spec) {
  const { name } = spec;
  if (name === 'title') { const t = await ensureFont().then(() => drawTitle(spec.W, spec.H, { dpr: spec.dpr })); return { bg: t.bg, over: t.over }; }
  if (name === 'night-sky') return nightSky(spec);
  if (name === 'ranch') { const m = await import('./ranch-scene.js'); return m.drawRanch(spec); }
  if (name === 'print-shop' || name === 'notes' || name === 'paper') { const m = await import('./interiors.js'); return m.drawInterior(spec); }
  return landscape(spec);
}
const fontP = {};
export function ensureFont() { const k = 'f'; if (!fontP[k]) fontP[k] = Promise.race([Promise.all([document.fonts.load('96px Rye'), document.fonts.load('26px Andika'), document.fonts.load('700 17px Andika')]).catch(() => {}), new Promise((r) => setTimeout(r, 900))]); return fontP[k]; }

function geo(spec, v) {
  const land = v.land; const dh = v.dh; const dw = v.dw; const mode = spec.mode || 'story';
  let gt = (land ? 0.33 : 0.30) * dh; let hz;
  if (mode === 'puzzle' && spec.L) gt = (spec.L.groundTop - v.oy) / v.s;
  if (mode === 'puzzle') hz = gt - 0.02 * dh; else if (mode === 'jobs') hz = 0.4 * dh; else hz = (land ? 0.5 : 0.46) * dh;
  return { gt, hz, mode, land, dw, dh };
}

const CFG = {
  'spring-pen': { sun: { x: 0.72, y: 0, r: 0.07, half: true }, clouds: [[0.2, 0.2, 150], [0.55, 0.12, 110]], mesas: 'low', mist: true },
  'summer-yard': { sun: { x: 0.3, y: -0.38, r: 0.055, ring: true }, clouds: [[0.65, 0.14, 120]], mesas: 'tall', heat: true },
  'fall-grove': { sun: { x: 0.18, y: -0.02, r: 0.075, half: false }, clouds: [[0.6, 0.15, 140], [0.84, 0.28, 90]], mesas: 'mid', long: true },
  'winter-barn': { sun: { x: 0.2, y: -0.02, r: 0.045 }, clouds: [[0.5, 0.2, 100]], mesas: 'low', frost: true },
  'norther-pasture': { sun: { x: 0.82, y: 0.1, r: 0.0, half: true }, clouds: [], mesas: 'low', wall: true },
  'calm-dusk': { sun: null, moon: { x: 0.74, y: 0.2 }, clouds: [[0.3, 0.2, 80]], mesas: 'low' },
  'spring-return': { sun: { x: 0.5, y: 0, r: 0.08, half: true }, clouds: [[0.2, 0.2, 140], [0.8, 0.14, 100]], mesas: 'low', mist: true },
  'chime-porch': { sun: { x: 0.2, y: -0.02, r: 0.07 }, clouds: [[0.6, 0.18, 130]], mesas: 'mid' },
  'pulley-gate': { sun: { x: 0.2, y: -0.02, r: 0.045 }, clouds: [[0.5, 0.2, 100]], mesas: 'low', frost: true },
};

async function landscape(spec) {
  const { name, W, H, dpr } = spec; const [hourDef, seasonDef] = SCENE_HOUR[name] || ['morning', 'spring'];
  const hour = spec.hour || hourDef; const season = spec.season || seasonDef; const cfg = CFG[name] || CFG['spring-pen'];
  const P = newScenePrint(W, H, 100 + name.length * 7, dpr); const v = P.v; const g = geo(spec, v); const { dw, dh, hz, gt, land, mode } = g; const hr = HOURS[hour]; const ext = 60;
  const sch = spec.schedule;
  skyBands(P, hour, dw, -ext, hz + 4, 3);
  skyCuts(P, dw, -ext + 20, hz - 4, { seed: 11 + name.length });
  if (cfg.sun) { const r = cfg.sun.r * dh; if (r > 0) sunDisc(P, dw * (mode === 'puzzle' && cfg.sun.y < -0.1 ? 0.62 : cfg.sun.x), mode === 'puzzle' && cfg.sun.y < -0.1 ? hz * 0.58 : hz + cfg.sun.y * dh, mode === 'puzzle' && cfg.sun.y < -0.1 ? r * 1.15 : r, hour, { half: !!cfg.sun.half, seed: 8, ring: true }); }
  if (cfg.moon) moon(P, dw * cfg.moon.x, dh * cfg.moon.y, dh * 0.035);
  for (const [cx, cy, s] of cfg.clouds || []) cloud(P, dw * cx, hz * cy * 2 * (mode === 'puzzle' ? 0.7 : 1), s * (land ? 1 : 0.85), { under: hour === 'dusk' || hour === 'golden' ? C.indigo : C.mint, seed: Math.round(cx * 100) });
  if (cfg.wall) {
    P.plate((c, T) => { c.fillStyle = C.night; const nz = noise(7); const pts = [[-ext, hz + 4], [-ext, hz - 0.3 * dh]]; for (let x = -ext; x <= dw * 0.78; x += 30) pts.push([x, hz - dh * (0.3 - 0.1 * (x / dw)) - Math.abs(nz(x * 0.02, 1)) * 36]); pts.push([dw * 0.78, hz + 4]); c.fill(wobble(pts, { amp: 3, step: 20, seed: 4 })); T.cut((cg) => { for (let i = 0; i < 20; i++) gouge(cg, 30 + i * 36, hz - dh * 0.28 + (i % 4) * 26, 70, 0.03, 2.6, { seed: i }); }); c.fillStyle = C.gold; c.fill(polyPath([[-ext, hz - 6], [dw * 0.78, hz - 6], [dw * 0.78, hz + 1], [-ext, hz + 1]], { amp: 2, seed: 5 })); }, { speckle: true });
  }
  await yieldFrame(sch);
  const tall = cfg.mesas === 'tall' ? 74 : cfg.mesas === 'mid' ? 56 : 38; const mh = dh / 768 * tall;
  P.plate((c, T) => { c.fillStyle = hr.far; mesa(c, T, -60, dw * 0.34, hz + 1, mh, { seed: 3 }); mesa(c, T, dw * 0.55, dw * 0.74, hz + 1, mh * 0.8, { seed: 8 }); mesa(c, T, dw * 0.8, dw + 80, hz + 1, mh * 1.1, { seed: 12 }); }, { speckle: true });
  if (cfg.heat) P.plate((c) => { c.strokeStyle = C.ochre; c.lineWidth = 2.4; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -20; x < dw + 20; x += 8) c.lineTo(x, hz - 6 - k * 10 + Math.sin(x * 0.06 + k) * 3); c.stroke(); } }, { alpha: 0.7, speckle: false });
  if (cfg.mist) { mist(P, dw + 2 * ext, hz - 40, 46, { seed: 6, n: 4, alpha: 0.6 }); }
  const groundInk = season === 'winter' && hour === 'morning' ? '#9ADBD2' : hr.light;
  const nearInk = mode === 'puzzle' ? (YARD[hour] || YARD.dawn).ground : hr.near;
  // mid hills and the far ground, then the ground ink of the hour
  P.plate((c, T) => {
    c.fillStyle = hr.mid; hills(c, T, hz + 8, 18, dw + 80, { seed: 4, cut: 8 }); c.fillRect(-60, hz + 22, dw + 120, dh);
    c.fillStyle = groundInk; hills(c, T, hz + (mode === 'puzzle' ? 6 : 20), 12, dw + 80, { seed: 5 }); c.fillRect(-60, hz + (mode === 'puzzle' ? 12 : 40), dw + 120, dh);
    ticks(T, -40, dw + 40, hz + 20, mode === 'puzzle' ? gt - 2 : hz + (dh - hz) * 0.5, 70, { seed: 3, len: 9 });
  }, { speckle: true });
  // the near ground is its own plate: the gouges in it show the lighter ink of the field beneath
  P.plate((c, T) => {
    c.fillStyle = nearInk; if (mode !== 'puzzle') hills(c, T, hz + (dh - hz) * 0.56, 22, dw + 80, { seed: 6 }); c.fillRect(-60, mode === 'puzzle' ? gt : hz + (dh - hz) * 0.6, dw + 120, dh);
    tufts(T, -40, dw + 40, mode === 'puzzle' ? gt + 8 : hz + (dh - hz) * 0.62, dh, mode === 'puzzle' ? 46 : 110, { seed: 7, len: [12, 30], w: 2.4 });
    if (mode === 'puzzle') { const r = rng(21); T.cut((cg) => { for (let i = 0; i < 34; i++) gouge(cg, r() * dw, gt + 14 + r() * (dh - gt - 40), 24 + r() * 44, 0.02 + (r() - 0.5) * 0.06, 2.4, { seed: i, bend: 0.02 }); }); }
  }, { speckle: true });
  groundCuts(P, dw, hz + 18, dh, { seed: 5 + name.length, alpha: mode === 'puzzle' ? 0.16 : 0.28 });
  if (mode === 'puzzle' && spec.L) { const L = spec.L; const to = (r) => ({ x: (r.x - v.ox) / v.s, y: (r.y - v.oy) / v.s, w: r.w / v.s, h: r.h / v.s });
    const au = L.aud ? { x: (L.aud.x - v.ox) / v.s, feet: (L.aud.feet - v.oy) / v.s, h: L.aud.h / v.s, w: L.aud.w / v.s } : null;
    const br = spec.board ? to({ x: spec.board.x - 14, y: spec.board.y - 14, w: spec.board.w + 28, h: spec.board.h + 28 }) : to(L.ground); drawYard(P, { rect: br, aud: au, pet: to(L.pbis), hour, season, gt, dw, dh }); }
  await yieldFrame(sch);
  await SCENE_MID[name]?.(P, { dw, dh, hz, gt, land, mode, hour, season, hr, spec });
  const Over = newScenePrint(W, H, 33, dpr, false);
  await SCENE_OVER[name]?.(Over, { dw, dh, hz, gt, land, mode, hour, season, hr, spec });
  P.finish(); Over.finish({ vignette: false });
  return { bg: P.cv, over: Over.cv, hour, season, geo: g };
}

const X = (g, f) => g.dw * f; const Y = (g, f) => g.dh * f;
const SCENE_MID = {
  async 'spring-pen'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle';
    liveOak(P, X(g, 0.1), hz + dh * 0.1, dh * 0.36, { seed: 2, hour });
    if (!pz) mesquite(P, X(g, 0.62), dh * 0.62, dh * 0.26, { season: 'spring', seed: 4, hour });
    P.plate((c, T) => { K.fenceRun(c, T, X(g, 0.3), X(g, 0.95), hz + (pz ? 14 : dh * 0.12), { h: pz ? 24 : 46, gap: 76, seed: 3 }); }, { speckle: false });
    if (!pz) P.plate((c, T) => { pricklyPear(c, T, X(g, 0.82), Y(g, 0.83), g.land ? 1.5 : 1.7, { seed: 4 }); bluebonnets(c, X(g, 0.28), X(g, 0.42), Y(g, 0.72), Y(g, 0.76), 14, { seed: 3, s: 1.2 }); }, { speckle: false });
  },
  async 'summer-yard'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle';
    P.plate((c, T) => { K.shed(c, T, X(g, 0.82), hz + (pz ? 16 : dh * 0.16), dw * (g.land ? 0.22 : 0.3), { seed: 5 }); }, { speckle: true });
    mesquite(P, X(g, 0.08), hz + (pz ? 20 : dh * 0.14), dh * 0.34, { season: 'summer', seed: 6, hour });
    if (!pz) P.plate((c, T) => { K.haystack(c, T, X(g, 0.1), Y(g, 0.52) + 40, 90, { seed: 3 }); K.lizard(c, X(g, 0.84), Y(g, 0.8), 1.6); K.boulder(c, T, X(g, 0.9), Y(g, 0.78), 70, { seed: 4 }); K.trough(c, T, X(g, 0.56), Y(g, 0.86), 100, { seed: 2 }); }, { speckle: false });
  },
  async 'fall-grove'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle'; const n = g.land ? 5 : 3;
    for (let i = 0; i < n; i++) pecanTree(P, dw * (0.12 + i * (0.78 / n)) + (i % 2) * 20, hz + (pz ? 16 : dh * (0.1 + (i % 2) * 0.04)), dh * (pz ? 0.3 : 0.4), { seed: 30 + i });
    P.plate((c, T) => { water(c, T, -40, hz + (pz ? 8 : dh * 0.2), dw + 40, hz + (pz ? 14 : dh * 0.27), { seed: 3 }); }, { speckle: true });
    if (!pz) { P.plate((c, T) => { K.boulder(c, T, X(g, 0.8), hz + dh * 0.2, dh * 0.14 * 1.4, { seed: 4 }); }, { speckle: true }); }
    P.plate((c) => { c.fillStyle = C.ochre; const r = rng(5); for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(r() * dw, g.gt + 10 + r() * (dh - g.gt - 30), 3.2, 0, TAU); c.fill(); } }, { speckle: false });
    if (!pz) liveOak(P, X(g, 0.3), Y(g, 0.62), dh * 0.2, { seed: 8 });
    P.plate((c) => { for (let i = 0; i < 6; i++) K.butterfly(c, dw * (0.15 + i * 0.13), dh * (0.12 + (i % 3) * 0.05), 1.3, (i - 3) * 0.1); }, { speckle: false });
    if (g.mode === 'story' || g.mode === 'rest') P.plate((c, T) => { K.porch(c, T, X(g, 0.9), Y(g, 0.5), dw * 0.22, { seed: 6 }); }, { speckle: true });
  },
  async 'winter-barn'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle';
    P.plate((c, T) => { K.barn(c, T, X(g, g.land ? 0.76 : 0.72), hz + (pz ? 26 : dh * 0.17), dw * (g.land ? 0.34 : 0.46), { roof: false, beam: true, seed: 4 }); K.fenceRun(c, T, X(g, 0.02), X(g, 0.5), hz + (pz ? 18 : dh * 0.13), { h: pz ? 22 : 40, gap: 80, frost: true, seed: 5 }); }, { speckle: true });
    mesquite(P, X(g, 0.34), hz + dh * 0.1, dh * 0.26, { season: 'winter', seed: 7, hour });
    if (!pz) P.plate((c, T) => { K.trough(c, T, X(g, 0.5), Y(g, 0.86), 160, { ice: true, seed: 2 }); K.orion(c, X(g, 0.8), Y(g, 0.28), 52); }, { speckle: false });
    P.plate((c) => { c.fillStyle = C.paper; const r = rng(2); for (let i = 0; i < 90; i++) { const x = r() * dw; const y = (pz ? g.gt : hz + 20) + r() * (dh - hz - 20); c.fill(starPath(x, y, 3.5, 1.2, 6)); } }, { speckle: false });
  },
  async 'norther-pasture'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle';
    P.plate((c, T) => { c.fillStyle = C.night; K.windsock(c, X(g, 0.84), hz + (pz ? 30 : dh * 0.26), dh * 0.2); }, { speckle: false });
    mesquite(P, X(g, 0.58), hz + dh * 0.06, dh * 0.22, { season: 'winter', seed: 5, hour });
    P.plate((c, T) => { K.fenceRun(c, T, X(g, 0.05), X(g, 0.7), hz + (pz ? 16 : dh * 0.12), { h: pz ? 22 : 40, gap: 80, seed: 7 }); }, { speckle: false });
    P.plate((c, T) => { c.fillStyle = C.night; const r = rng(9); for (let i = 0; i < 70; i++) gouge(c, r() * dw, hz + 30 + r() * (dh - hz - 40), 50 + r() * 70, 0.02 + r() * 0.05, 3.2, { seed: i }); }, { alpha: 0.35, speckle: false });
    if (!pz) P.plate((c, T) => { c.fillStyle = C.teal; for (let i = 0; i < 7; i++) blob(c, X(g, 0.16) + (i % 3) * 22 - 20, Y(g, 0.82) - Math.floor(i / 3) * 24, 22, 16, { seed: i }); c.fillStyle = C.blue; for (let i = 0; i < 18; i++) blob(c, X(g, 0.16) - 30 + (i * 11) % 60, Y(g, 0.8) - 10 - ((i * 7) % 40), 5, 4, { seed: i + 4 }); }, { speckle: false });
  },
  async 'calm-dusk'(P, g) {
    const { hz, dw, dh, mode, hour } = g; const pz = mode === 'puzzle';
    P.plate((c, T) => { K.fenceRun(c, T, X(g, 0.05), X(g, 0.95), hz + (pz ? 16 : dh * 0.12), { h: pz ? 22 : 40, gap: 80, seed: 7 }); if (!pz) K.radio(c, X(g, 0.86), hz + dh * 0.18, 60); }, { speckle: false });
    mesquite(P, X(g, 0.2), hz + dh * 0.08, dh * 0.24, { season: 'winter', seed: 6, hour });
  },
  async 'spring-return'(P, g) {
    const { hz, dw, dh, hour } = g;
    P.plate((c, T) => { K.barn(c, T, X(g, g.land ? 0.8 : 0.78), hz + dh * 0.12, dw * (g.land ? 0.28 : 0.42), { roof: true, seed: 6 }); K.fenceRun(c, T, X(g, 0.02), X(g, 0.62), hz + dh * 0.14, { h: 40, gap: 80, seed: 5 }); K.porch(c, T, X(g, 0.2), hz + dh * 0.12, dw * 0.2, { seed: 4 }); }, { speckle: true });
    liveOak(P, X(g, 0.5), hz + dh * 0.1, dh * 0.3, { seed: 2, hour });
  },
  async 'chime-porch'(P, g) { const { hz, dw, dh } = g; P.plate((c, T) => { K.porch(c, T, X(g, 0.64), Y(g, 0.7), dw * 0.4, { seed: 6, broken: true, chime: false }); c.fillStyle = C.paper; for (let i = 0; i < 6; i++) gouge(c, X(g, 0.42) + i * 24, Y(g, 0.66) + 8 + (i % 2) * 6, 22, 0.4 * (i % 3), 5, { seed: i }); c.fillStyle = C.rust; c.beginPath(); c.moveTo(X(g, 0.16), Y(g, 0.7)); c.lineTo(X(g, 0.2), Y(g, 0.58)); c.lineTo(X(g, 0.26), Y(g, 0.58)); c.lineTo(X(g, 0.3), Y(g, 0.7)); c.fill(); }, { speckle: true }); pecanTree(P, X(g, 0.1), hz + dh * 0.18, dh * 0.4, { seed: 30 }); },
  async 'pulley-gate'(P, g) { const { hz, dw, dh } = g; P.plate((c, T) => { K.barn(c, T, X(g, 0.72), hz + dh * 0.22, dw * 0.42, { roof: false, beam: true, seed: 4 }); K.fenceRun(c, T, X(g, 0.02), X(g, 0.52), hz + dh * 0.28, { h: 60, gap: 90, frost: true, seed: 5 }); K.gateSign(c, T, X(g, 0.34), hz + dh * 0.36, 160, null); c.fillStyle = C.paper; c.fillRect(X(g, 0.17), Y(g, 0.45), 70, 78); c.fillStyle = C.orange; c.fillRect(X(g, 0.17), Y(g, 0.45), 70, 18); c.fillStyle = C.night; c.font = '700 40px Andika, sans-serif'; c.textAlign = 'center'; c.fillText('SAT', X(g, 0.17) + 35, Y(g, 0.45) + 64); }, { speckle: true }); },
};
const SCENE_OVER = {
  async 'spring-pen'(O, g) { const { dw, dh, gt, mode } = g; O.plate((c, T) => { bluebonnets(c, -20, dw + 20, mode === 'puzzle' ? gt - 6 : dh * 0.84, mode === 'puzzle' ? gt + 18 : dh + 4, mode === 'puzzle' ? 90 : 260, { seed: 4, s: 1.2 }); }, { speckle: false }); },
  async 'summer-yard'(O, g) { const { dw, dh, gt, mode } = g; O.plate((c, T) => { c.fillStyle = C.dust; tufts(T, 0, 0, 0, 0, 0); const r = rng(2); for (let i = 0; i < 70; i++) { const x = r() * dw; const y = (mode === 'puzzle' ? gt - 4 : dh * 0.9) + r() * (mode === 'puzzle' ? 16 : dh * 0.1); for (let k = -2; k <= 2; k++) gouge(c, x, y, 30 + r() * 18, -Math.PI / 2 + k * 0.3, 3.2, { seed: i * 5 + k + 9 }); } }, { speckle: false }); },
  async 'fall-grove'(O, g) { const { dw, dh, gt, mode } = g; O.plate((c) => { const r = rng(3); for (let i = 0; i < 70; i++) { const x = r() * dw; const y = (mode === 'puzzle' ? gt - 2 : dh * 0.9) + r() * (mode === 'puzzle' ? 14 : dh * 0.1); c.fillStyle = r() > 0.5 ? C.orange : C.ochre; gouge(c, x, y, 18 + r() * 16, r() * 3, 4, { seed: i }); } }, { speckle: false }); },
  async 'winter-barn'(O, g) { const { dw, dh, gt, mode } = g; O.plate((c) => { const r = rng(4); c.fillStyle = C.paper; for (let i = 0; i < 70; i++) { const x = r() * dw; const y = (mode === 'puzzle' ? gt - 2 : dh * 0.9) + r() * (mode === 'puzzle' ? 14 : dh * 0.1); for (let k = -2; k <= 2; k++) gouge(c, x, y, 24 + r() * 14, -Math.PI / 2 + k * 0.3, 2.6, { seed: i * 5 + k + 9 }); } }, { speckle: false }); },
  async 'norther-pasture'(O, g) { const { dw, dh, gt, mode } = g; O.plate((c) => { const r = rng(5); c.fillStyle = C.ember; for (let i = 0; i < 60; i++) { const x = r() * dw; const y = (mode === 'puzzle' ? gt - 2 : dh * 0.9) + r() * (mode === 'puzzle' ? 14 : dh * 0.1); for (let k = -2; k <= 2; k++) gouge(c, x, y, 26 + r() * 14, -Math.PI / 2 + k * 0.3 + 0.7, 3, { seed: i * 5 + k + 9 }); } }, { speckle: false }); },
  async 'spring-return'(O, g) { const { dw, dh } = g; O.plate((c) => { bluebonnets(c, -20, dw + 20, dh * 0.86, dh + 4, 300, { seed: 7, s: 1.3 }); }, { speckle: false }); },
};

/** The northern sky: 90 stars, the Milky Way, the Dipper and Polaris at their real places for the chosen rotation. */
async function nightSky(spec) {
  const { W, H, dpr } = spec; const rot = spec.rot ?? SKY_ORDER[0]; const P = newScenePrint(W, H, 55, dpr); const v = P.v; const { dw, dh, land } = v; const hr = HOURS.night;
  const { horizon, k, cx } = skyFrame(v); skyBands(P, 'night', dw, -60, horizon + 4, 3);
  stars(P, dw, dh, 0, horizon - 20, 90, { seed: 11, big: 20 });
  const XY = (n) => { const [x, y] = project(n, rot); return [cx + k * x, horizon - k * (LATITUDE + y)]; };
  P.plate((c) => {
    const dip = DIPPER.map((n) => XY(n)); const bowl = [0, 1, 2, 3]; const handle = [3, 4, 5, 6]; const trace = (idx, close) => { c.beginPath(); idx.forEach((i, n) => (n ? c.lineTo(dip[i][0], dip[i][1]) : c.moveTo(dip[i][0], dip[i][1]))); if (close) c.closePath(); };
    // the Big Dipper cut as a pale ribbon with a dark edge, bowl filled a shade lighter, so the pattern reads from across the room
    c.lineJoin = 'round'; c.lineCap = 'round'; trace(bowl, true); c.fillStyle = 'rgba(154,219,210,.16)'; c.fill(); c.strokeStyle = C.night; c.lineWidth = 9; c.stroke(); trace(handle, false); c.stroke(); c.strokeStyle = C.paper; c.lineWidth = 4; trace(bowl, true); c.stroke(); trace(handle, false); c.stroke();
    for (const n of [...DIPPER, 'kochab']) { const [x, y] = XY(n); const big = n === 'dubhe' || n === 'merak'; c.fillStyle = C.gold; c.fill(starPath(x, y, big ? 13 : 10, big ? 4.5 : 3.6, 8)); }
    const [px, py] = XY('polaris'); c.fillStyle = C.paper; c.fill(starPath(px, py, 12, 4, 8));
    const r = rng(9); c.fillStyle = C.paper; for (const d of decoys()) { const [x, y] = [cx + k * d.x, horizon - k * (LATITUDE + d.y)]; if (y < horizon - 30 && y > 30) c.fill(starPath(x, y, 3 + d.big * 3, 1.4, 4)); } void r;
  }, { speckle: false });
  // ground silhouettes: Deep night with the gate posts, the mesquite and the barn ridge
  P.plate((c, T) => { c.fillStyle = hr.near; hills(c, T, horizon, 16, dw + 80, { seed: 3 }); c.fillRect(-60, horizon + 6, dw + 120, dh); c.fillStyle = C.deep; c.fillRect(-60, horizon + 24, dw + 120, dh); // a low fence line along the ridge instead of a block of dark
    c.fillStyle = C.deep; for (let x = dw * 0.02; x < dw * 0.4; x += 52) c.fillRect(x, horizon - 26, 6, 40); c.fillRect(dw * 0.02, horizon - 20, dw * 0.38, 4); c.fillRect(dw * 0.02, horizon - 5, dw * 0.38, 4); }, { speckle: false });
  mesquite(P, dw * 0.58, horizon + 14, dh * 0.2, { season: 'winter', seed: 6, hour: 'night' });
  windmill(P, dw * 0.88, horizon + 14, dh * 0.28, { seed: 4, hour: 'night', spin: 0.2 });
  P.plate((c, T) => { T.cut((cg) => { const r = rng(7); for (let i = 0; i < 40; i++) gouge(cg, r() * dw, horizon + 40 + r() * (dh - horizon - 40), 40, 0.02, 2.6, { seed: i }); }); c.fillStyle = C.indigo; }, { speckle: false });
  P.finish(); return { bg: P.cv, over: null, hour: 'night', rot, geoNight: { horizon, k, cx } };
}
export { geo };
