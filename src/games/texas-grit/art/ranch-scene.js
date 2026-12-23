// The ranch: one picture that is the sum of her jobs. Everything here is drawn from the save, so it is always the true ranch.
import { C, rng, wobble, blob, blobPoints, polyPath, gouge, starPath, yieldFrame } from './ink.js';
import { HOURS, HOUR_LIST, skyBands, sunDisc, moon, cloud, mesa, hills, tufts, ticks, mesquite, liveOak, pricklyPear, bluebonnets, stars, mist, windmill } from './world.js';
import { newScenePrint } from './scenes.js';
import * as K from './props.js';
import { PUZZLES } from '../data/puzzles.js';

const TAU = Math.PI * 2;
/** Where each thing stands: [landscape x, y, w] and [portrait x, y, w] as fractions of the stage (5.1). */
export const THINGS = {
  'fence-gate': [[0.19, 0.86, 0.26], [0.28, 0.84, 0.4]], 'fence-oak': [[0.19, 0.66, 0.26], [0.28, 0.66, 0.4]], 'fence-creek': [[0.38, 0.78, 0.1], [0.52, 0.76, 0.14]],
  'hay-shed': [[0.58, 0.7, 0.17], [0.66, 0.74, 0.3]], 'hay-stack': [[0.72, 0.8, 0.12], [0.84, 0.82, 0.2]], 'true-slip': [[0.545, 0.64, 0.05], [0.58, 0.68, 0.07]],
  seesaw: [[0.5, 0.84, 0.12], [0.46, 0.85, 0.2]], cornerstone: [[0.655, 0.64, 0.05], [0.58, 0.64, 0.09]], 'pecan-sacks': [[0.6, 0.8, 0.1], [0.6, 0.82, 0.14]], chime: [[0.955, 0.56, 0.04], [0.95, 0.56, 0.06]],
  hoist: [[0.86, 0.43, 0.07], [0.86, 0.45, 0.1]], well: [[0.44, 0.64, 0.09], [0.44, 0.65, 0.14]], 'barn-beam': [[0.82, 0.64, 0.28], [0.74, 0.65, 0.42]], 'barn-roof': [[0.82, 0.64, 0.28], [0.74, 0.65, 0.42]],
  vane: [[0.82, 0.37, 0.04], [0.74, 0.41, 0.07]], 'star-post': [[0.05, 0.92, 0.05], [0.08, 0.92, 0.07]], latch: [[0.31, 0.84, 0.08], [0.52, 0.84, 0.14]], 'windbreak-ring': [[0.08, 0.6, 0.3], [0.06, 0.62, 0.44]], sign: [[0.41, 0.76, 0.08], [0.36, 0.78, 0.14]],
};
export const thingsOf = (done) => { const out = done.map((id) => PUZZLES[id].ranch); const ix = out.indexOf('barn-beam'); if (out.includes('barn-roof') && ix >= 0) out.splice(ix, 1); return out; };
export const BRAND_WORD = { plain: '', bar: 'Bar ', rocking: 'Rocking ', lazy: 'Lazy ', circle: 'Circle ', diamond: 'Diamond ', box: 'Box ', flying: 'Flying ' };
export const brandName = (b) => `${BRAND_WORD[b.mod]}${b.letter}`;

/** Draws a cattle brand: the letter in Rye with its modifier, centred at (x, y) with size s. */
export function drawBrand(c, x, y, s, b, color = C.night) {
  c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color; c.lineWidth = Math.max(2, s * 0.09); c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (b.mod === 'lazy') c.rotate(-Math.PI / 2);
  c.font = `${s}px Rye, serif`; c.fillText(b.letter, 0, 0);
  const R = s * 0.62; if (b.mod === 'bar') { c.beginPath(); c.moveTo(-R, -s * 0.62); c.lineTo(R, -s * 0.62); c.stroke(); }
  if (b.mod === 'rocking') { c.beginPath(); c.arc(0, s * 0.35, s * 0.8, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke(); }
  if (b.mod === 'circle') { c.beginPath(); c.arc(0, 0, s * 0.72, 0, TAU); c.stroke(); }
  if (b.mod === 'diamond') { c.beginPath(); c.moveTo(0, -s * 0.8); c.lineTo(s * 0.8, 0); c.lineTo(0, s * 0.8); c.lineTo(-s * 0.8, 0); c.closePath(); c.stroke(); }
  if (b.mod === 'box') { c.strokeRect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); }
  if (b.mod === 'flying') { c.beginPath(); c.moveTo(-s * 0.2, -s * 0.62); c.quadraticCurveTo(-s * 0.5, -s * 0.95, -s * 0.8, -s * 0.7); c.moveTo(s * 0.2, -s * 0.62); c.quadraticCurveTo(s * 0.5, -s * 0.95, s * 0.8, -s * 0.7); c.stroke(); }
  c.restore();
}

export async function drawRanch(spec) {
  const { W, H, dpr } = spec; const d = spec.data || { done: [], brand: { letter: 'A', mod: 'rocking' }, seeds: [], choices: {} }; const hour = HOUR_LIST[spec.hourIdx ?? 3] || spec.hour || 'golden'; const season = spec.season || 'spring'; const hr = HOURS[hour];
  const P = newScenePrint(W, H, 71, dpr); const v = P.v; const { dw, dh, land } = v; const hz = (land ? 0.5 : 0.46) * dh; const things = thingsOf(d.done); const has = (t) => things.includes(t); const X = (f) => f * dw; const Y = (f) => f * dh; const idx = land ? 0 : 1; const T3 = (k) => THINGS[k][idx];
  skyBands(P, hour, dw, -60, hz + 4, 3);
  if (hour === 'night') stars(P, dw, dh, 0, hz - 10, 70, { seed: 4, big: 12, milky: true });
  const sun = { dawn: [0.7, 0], morning: [0.28, -0.3], noon: [0.45, -0.42], golden: [0.2, -0.03], dusk: [0.82, 0.02], night: null }[hour];
  if (sun) sunDisc(P, X(sun[0]), hz + sun[1] * dh, dh * 0.065, hour, { half: sun[1] >= -0.04, seed: 8 }); if (hour === 'night') moon(P, X(0.74), dh * 0.16, dh * 0.04);
  if (hour !== 'night') { cloud(P, X(0.2), hz * 0.4, 140, { under: hour === 'golden' || hour === 'dusk' ? C.indigo : C.mint, seed: 4 }); cloud(P, X(0.62), hz * 0.28, 110, { seed: 9 }); }
  await yieldFrame(spec.schedule);
  P.plate((c, T) => { c.fillStyle = hr.far; mesa(c, T, -60, dw * 0.34, hz + 1, dh * 0.05, { seed: 3 }); mesa(c, T, dw * 0.62, dw + 80, hz + 1, dh * 0.07, { seed: 8 }); }, { speckle: true });
  if (hour === 'dawn') mist(P, dw + 120, hz - 24, 28, { seed: 6, n: 2 });
  const ground = season === 'winter' ? (hour === 'night' ? '#232A70' : '#9ADBD2') : season === 'fall' && hour !== 'night' ? '#C9822E' : season === 'summer' && hour !== 'night' ? C.ochre : hr.light;
  P.plate((c, T) => { c.fillStyle = hr.mid; hills(c, T, hz + 8, 18, dw + 80, { seed: 4, cut: 8 }); c.fillRect(-60, hz + 22, dw + 120, dh); c.fillStyle = ground; hills(c, T, hz + 22, 12, dw + 80, { seed: 5 }); c.fillRect(-60, hz + 40, dw + 120, dh); ticks(T, -40, dw + 40, hz + 30, hz + (dh - hz) * 0.4, 70, { seed: 3, len: 9 }); }, { speckle: true });
  P.plate((c, T) => { c.fillStyle = hr.near; hills(c, T, hz + (dh - hz) * 0.7, 18, dw + 80, { seed: 6 }); c.fillRect(-60, hz + (dh - hz) * 0.74, dw + 120, dh); tufts(T, -40, dw + 40, hz + (dh - hz) * 0.76, dh, 70, { seed: 7, len: [12, 30], w: 2.4 }); }, { speckle: true });
  await yieldFrame(spec.schedule);
  // a worn path from the near foreground up to the gate, and a contact shadow under everything that stands on the ground
  const shade = hr.shade < 1 ? C.night : C.deep;
  P.plate((c, T) => {
    c.fillStyle = C.ochre; c.fill(wobble([[X(land ? 0.5 : 0.42), dh + 4], [X(land ? 0.66 : 0.6), dh + 4], [X(land ? 0.68 : 0.58), Y(0.8)], [X(land ? 0.64 : 0.55), Y(0.7)], [X(land ? 0.6 : 0.52), Y(0.66)], [X(land ? 0.58 : 0.5), Y(0.7)], [X(land ? 0.56 : 0.46), Y(0.8)]], { amp: 4, step: 22, seed: 12 }));
    T.cut((g) => { const r = rng(14); for (let i = 0; i < 16; i++) { const t = r(); gouge(g, X(land ? 0.54 : 0.45) + t * X(0.1), Y(0.7) + r() * (dh - Y(0.7)), 40 + r() * 70, 1.5 + (r() - 0.5) * 0.3, 2.2, { seed: i, bend: 0.03 }); } });
  }, { speckle: true });
  P.plate((c) => { c.fillStyle = shade; for (const t of things) { const th = THINGS[t]; if (!th) continue; const [x, y, w] = th[idx]; c.beginPath(); c.ellipse(X(x), Y(y) + 3, Math.max(18, dw * w * 0.55), 8, 0, 0, TAU); c.fill(); } }, { alpha: 0.35, speckle: false });
  // in the spring after the year, the field behind the ranch has bloomed
  if (spec.bloom) P.plate((c) => { bluebonnets(c, -10, dw + 10, Y(0.55), Y(0.66), land ? 120 : 90, { seed: 11, s: 1.0 }); }, { speckle: false });
  // the bare ranch: the mesquite, the gate posts
  mesquite(P, X(land ? 0.36 : 0.5), Y(land ? 0.6 : 0.6), dh * 0.24, { season, seed: 5, hour });
  if (has('well')) P.plate((c, T) => { const [x, y, w] = T3('well'); K.well(c, T, X(x), Y(y), dw * w); }, { speckle: true });
  if (has('barn-roof') || has('barn-beam')) P.plate((c, T) => { const [x, y, w] = T3('barn-roof'); K.barn(c, T, X(x), Y(y), dw * w, { roof: has('barn-roof'), beam: !has('barn-roof'), seed: 4 }); }, { speckle: true });
  if (has('vane')) P.plate((c) => { const [x, y, w] = T3('vane'); const bx = X(x); const by = Y(y); c.strokeStyle = C.night; c.fillStyle = C.night; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, by + dh * 0.05); c.lineTo(bx, by - dh * 0.04); c.stroke(); c.beginPath(); c.moveTo(bx - 24, by - 12); c.lineTo(bx + 20, by - 12); c.lineTo(bx + 30, by - 20); c.lineTo(bx + 30, by - 4); c.lineTo(bx + 20, by - 12); c.stroke(); c.fill(starPath(bx - 24, by - 12, 8, 3, 4)); }, { speckle: false });
  if (has('hay-shed')) P.plate((c, T) => { const [x, y, w] = T3('hay-shed'); K.shed(c, T, X(x), Y(y), dw * w * (land ? 1.2 : 1), { seed: 5 }); }, { speckle: true });
  if (has('hay-stack')) P.plate((c, T) => { const [x, y, w] = T3('hay-stack'); K.haystack(c, T, X(x), Y(y), dw * w * 0.9, { seed: 4 }); }, { speckle: true });
  if (has('chime')) P.plate((c) => { const [x, y, w] = T3('chime'); c.fillStyle = C.night; c.fillRect(X(x) - 3, Y(y) - dh * 0.06, 6, dh * 0.06); K.chimeShape(c, X(x), Y(y) - dh * 0.02, dh * 0.07); }, { speckle: false });
  if (has('hoist')) P.plate((c) => { const [x, y, w] = T3('hoist'); const bx = X(x); const by = Y(y); c.fillStyle = C.night; c.fillRect(bx - 28, by, 56, 6); c.beginPath(); c.arc(bx, by + 20, 14, 0, TAU); c.fill(); c.fillStyle = C.ochre; c.beginPath(); c.arc(bx, by + 20, 9, 0, TAU); c.fill(); c.strokeStyle = C.night; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by + 34); c.lineTo(bx, by + 60); c.stroke(); c.fillStyle = C.ochre; c.fillRect(bx - 12, by + 58, 24, 18); }, { speckle: false });
  // the pen
  P.plate((c, T) => {
    if (has('fence-gate')) { const [x, y, w] = T3('fence-gate'); K.fenceRun(c, T, X(x) - dw * w / 2, X(x) + dw * w / 2, Y(y), { h: 50, gap: 60, seed: 3, frost: season === 'winter' }); }
    if (has('fence-oak')) { const [x, y, w] = T3('fence-oak'); K.fenceRun(c, T, X(x) - dw * w / 2, X(x) + dw * w / 2, Y(y), { h: 42, gap: 56, seed: 5, frost: season === 'winter' }); }
    if (has('fence-creek')) { const [x, y, w] = T3('fence-creek'); c.save(); K.fenceRun(c, T, X(x) - dw * w / 2, X(x) + dw * w / 2, Y(y), { h: 46, gap: 54, seed: 6, frost: season === 'winter' }); c.restore(); }
  }, { speckle: true });
  if (has('windbreak-ring')) P.plate((c, T) => { const [x, y, w] = T3('windbreak-ring'); const x0 = X(x); const y0 = Y(y); const n = 7; for (let i = 0; i < n; i++) { c.fillStyle = C.dust; c.fillRect(x0 + i * 42 + 3, y0 + 3, 40, 30); c.fillStyle = C.ochre; c.fillRect(x0 + i * 42, y0, 40, 30); c.fillStyle = C.rust; c.fillRect(x0 + i * 42 + 17, y0, 5, 30); } for (let j = 1; j < 4; j++) { c.fillStyle = C.dust; c.fillRect(x0 + 3, y0 + j * 36 + 3, 40, 30); c.fillStyle = C.ochre; c.fillRect(x0, y0 + j * 36, 40, 30); c.fillStyle = C.rust; c.fillRect(x0 + 17, y0 + j * 36, 5, 30); } }, { speckle: true });
  if (has('seesaw')) P.plate((c, T) => { const [x, y, w] = T3('seesaw'); const bx = X(x); const by = Y(y); c.fillStyle = C.night; c.beginPath(); c.moveTo(bx, by - 26); c.lineTo(bx + 24, by); c.lineTo(bx - 24, by); c.fill(); c.save(); c.translate(bx, by - 24); c.rotate(-0.16); c.fillStyle = C.night; c.fillRect(-dw * w / 2 - 3, -9, dw * w + 6, 18); c.fillStyle = C.ochre; c.fillRect(-dw * w / 2, -6, dw * w, 12); c.restore(); }, { speckle: false });
  if (has('cornerstone')) P.plate((c, T) => { const [x, y, w] = T3('cornerstone'); K.boulder(c, T, X(x), Y(y), dw * w * 1.7, { seed: 4 }); c.fillStyle = C.night; c.beginPath(); c.arc(X(x) + dw * w * 1.2, Y(y) - 10, 12, 0, TAU); c.fill(); c.fillStyle = C.dust; c.beginPath(); c.arc(X(x) + dw * w * 1.2, Y(y) - 10, 9, 0, TAU); c.fill(); }, { speckle: true });
  if (has('pecan-sacks')) P.plate((c, T) => { const [x, y, w] = T3('pecan-sacks'); const bx = X(x); const by = Y(y); c.fillStyle = C.night; c.beginPath(); c.moveTo(bx - 40, by - 36); c.lineTo(bx + 36, by - 36); c.lineTo(bx + 24, by - 6); c.lineTo(bx - 28, by - 6); c.fill(); c.fillStyle = C.orange; c.beginPath(); c.moveTo(bx - 34, by - 32); c.lineTo(bx + 30, by - 32); c.lineTo(bx + 20, by - 10); c.lineTo(bx - 24, by - 10); c.fill(); c.fillStyle = C.dust; for (let i = 0; i < 3; i++) blob(c, bx - 20 + i * 20, by - 40, 14, 12, { seed: i + 3 }); c.fillStyle = C.night; c.beginPath(); c.arc(bx - 36, by - 4, 12, 0, TAU); c.fill(); c.fillStyle = C.ochre; c.beginPath(); c.arc(bx - 36, by - 4, 8, 0, TAU); c.fill(); }, { speckle: false });
  if (has('star-post')) P.plate((c, T) => { const [x, y, w] = T3('star-post'); K.post(c, T, X(x), Y(y), dh * 0.12, { seed: 3, w: 12 }); c.fillStyle = C.paper; c.fill(starPath(X(x), Y(y) - dh * 0.08, 12, 5, 5)); c.fillStyle = C.orange; c.fill(starPath(X(x), Y(y) - dh * 0.08, 8, 3.4, 5)); }, { speckle: false });
  if (has('latch')) P.plate((c, T) => { const [x, y, w] = T3('latch'); const bx = X(x); const by = Y(y); K.post(c, T, bx - 34, by, 58, { seed: 3, w: 9 }); K.post(c, T, bx + 34, by, 58, { seed: 4, w: 9 }); c.fillStyle = C.ochre; c.fillRect(bx - 34, by - 48, 68, 7); c.fillRect(bx - 34, by - 28, 68, 7); c.fillStyle = C.night; c.fillRect(bx + 18, by - 56, 22, 10); c.fillRect(bx + 18, by - 22, 22, 10); }, { speckle: false });
  if (has('true-slip')) P.plate((c) => { const [x, y, w] = T3('true-slip'); c.save(); c.translate(X(x), Y(y) - dh * 0.1); c.rotate(-0.05); c.fillStyle = C.night; c.fillRect(-14, -18, 30, 36); c.fillStyle = C.paper; c.fillRect(-12, -16, 26, 32); c.fillStyle = C.orange; c.font = '700 22px Rye, serif'; c.textAlign = 'center'; c.fillText('59', 1, 8); c.fillStyle = C.night; c.beginPath(); c.arc(-1, -16, 2.6, 0, TAU); c.fill(); c.restore(); }, { speckle: false });
  // the gate sign with her brand
  if (d.done.length) P.plate((c, T) => { const [x, y, w] = T3('sign'); const bx = X(x); const by = Y(y); const sw = Math.max(54, Math.min(70, dh * 0.07)); K.post(c, T, bx - sw, by, dh * 0.09, { seed: 3, w: 7 }); K.post(c, T, bx + sw, by, dh * 0.09, { seed: 4, w: 7 }); c.fillStyle = C.night; c.fillRect(bx - sw - 8, by - dh * 0.1, sw * 2 + 16, dh * 0.06 + 4); c.fillStyle = C.paper; c.fillRect(bx - sw - 5, by - dh * 0.097, sw * 2 + 10, dh * 0.06 - 2); drawBrand(c, bx, by - dh * 0.068, dh * 0.04, d.brand, C.night); }, { speckle: false });
  // her seeds
  if (d.seeds.length) { const gx0 = 0.05; P.plate((c) => { for (const [sx, sy] of d.seeds) { const x = dw * (gx0 + sx * 0.9); const y = dh * (0.64 + sy * 0.3); if (season === 'spring') { bluebonnets(c, x - 26, x + 26, y - 4, y + 12, 7, { seed: Math.round(sx * 100), s: 1.3 }); } else { c.fillStyle = C.ochre; c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); } } }, { speckle: false }); }
  // prickly pear and foreground
  P.plate((c, T) => { pricklyPear(c, T, X(0.07), Y(0.97), land ? 1.3 : 1.5, { seed: 2 }); }, { speckle: false });
  const Over = newScenePrint(W, H, 33, dpr, false);
  Over.plate((c) => { if (season === 'spring') bluebonnets(c, -20, dw + 20, dh * 0.93, dh + 4, 200, { seed: 7, s: 1.2 }); else { const r = rng(5); for (let i = 0; i < 40; i++) { const x = r() * dw; const y = dh * 0.94 + r() * dh * 0.06; c.fillStyle = season === 'winter' ? C.paper : C.dust; for (let k = -2; k <= 2; k++) gouge(c, x, y, 26, -Math.PI / 2 + k * 0.3, 3, { seed: i * 5 + k + 9 }); } } }, { speckle: false });
  P.finish(); Over.finish({ vignette: false });
  return { bg: P.cv, over: Over.cv, hour, season };
}
