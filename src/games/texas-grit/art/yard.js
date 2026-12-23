// The work yard of a job: the foreground of a puzzle screen is a carved plane, not a flat field. Dark furrowed soil lies under the board
// inside a ring of stones; meadow, flowers and stones fill the margins; Audrey and Biscuit stand on it with shadows of their own.
import { C, rng, wobble, blob, blobPoints, gouge, starPath } from './ink.js';
import { tufts, bluebonnets, pricklyPear } from './world.js';
import * as K from './props.js';

const TAU = Math.PI * 2;
/** ground = the meadow around the work yard, soil = the furrowed earth under the board, shade = shadows, stone = rim stones. */
export const YARD = {
  dawn: { ground: '#3F8A7E', soil: '#43305F', shade: '#14173F', stone: '#F2D58A', furrow: '#6B4A78' },
  morning: { ground: '#5E9E8A', soil: '#2C4A54', shade: '#14173F', stone: '#F7F1E3', furrow: '#4C7C78' },
  noon: { ground: '#D9A24A', soil: '#7A3B1C', shade: '#5A2410', stone: '#F7F1E3', furrow: '#A8602A' },
  golden: { ground: '#C9531C', soil: '#4A1E2C', shade: '#2A0E1C', stone: '#F2C85B', furrow: '#7A3A3A' },
  dusk: { ground: '#4B3478', soil: '#1B1A4A', shade: '#0E1030', stone: '#9ADBD2', furrow: '#3A3170' },
};

/** A rounded, hand-cut outline of a rectangle (design px). */
function patch(x, y, w, h, rad, seed, grow = 0) {
  const pts = []; const k = 9;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + (i / k) * (Math.PI / 2); pts.push([cx + Math.cos(a) * (rad + grow), cy + Math.sin(a) * (rad + grow)]); } };
  corner(x + w - rad, y + rad, -Math.PI / 2); corner(x + w - rad, y + h - rad, 0); corner(x + rad, y + h - rad, Math.PI / 2); corner(x + rad, y + rad, Math.PI);
  return wobble(pts, { amp: 2.2, step: 16, seed });
}

/**
 * rect: the work ground in design px; aud: { x, feet, h } Audrey's standing place; pet: Biscuit's rect (design px); hour, season, gt: horizon of the ground.
 */
export function drawYard(P, { rect, aud, pet, hour, season, gt, dw, dh }) {
  const Y = YARD[hour] || YARD.dawn; const r = rng(77 + Math.round(rect.w)); const rimR = 26;
  const px = rect.x - 10; const py = Math.max(gt + 4, rect.y - 8); const pw = rect.w + 20; const ph = rect.y + rect.h - py + 10;
  // the cast shadow of the raised soil, then the soil with furrows that follow the field into the distance
  P.plate((c) => { c.fillStyle = Y.shade; c.fill(patch(px + 6, py + 9, pw, ph, rimR, 31)); }, { alpha: 0.55, speckle: false });
  P.plate((c, T) => {
    c.fillStyle = Y.soil; c.fill(patch(px, py, pw, ph, rimR, 33));
    // furrows: long cuts that bend a little and thin toward the horizon
    T.cut((g) => { const rows = Math.round(ph / 17); for (let i = 1; i < rows; i++) { const t = i / rows; const y = py + ph * t; const k = 0.5 + t * 0.9; for (let x = px + 20 + r() * 40; x < px + pw - 50; x += 80 + r() * 120) gouge(g, x, y + (r() - 0.5) * 5, (50 + r() * 90) * k, (r() - 0.5) * 0.05, 1.6 + 2.6 * t, { seed: i * 13 + ((x | 0) % 7), bend: 0.05 }); } });
  }, { speckle: true });
  // lighter furrow crests so the cuts read as ridges, in the light of the hour
  P.plate((c) => { c.fillStyle = Y.furrow; const rows = Math.round(ph / 17); for (let i = 1; i < rows; i++) { const t = i / rows; const y = py + ph * t + 5 + t * 2; for (let x = px + 30 + r() * 60; x < px + pw - 60; x += 110 + r() * 150) gouge(c, x, y, (30 + r() * 60) * (0.5 + t * 0.9), (r() - 0.5) * 0.05, 1.3 + 1.8 * t, { seed: i * 7 + ((x | 0) % 5), bend: 0.05 }); } }, { alpha: 0.7, speckle: false });
  // pebbles and hoof prints in the soil, a ring of rim stones
  P.plate((c) => {
    c.fillStyle = Y.shade; for (let i = 0; i < 26; i++) { const x = px + 30 + r() * (pw - 60); const y = py + 20 + r() * (ph - 40); blob(c, x, y, 3 + r() * 3.5, 2.4 + r() * 2, { seed: i + 5, n: 8, amp: 0.1 }); }
    for (let i = 0; i < 6; i++) { const x = px + 60 + r() * (pw - 120); const y = py + 30 + r() * (ph - 60); for (const d of [-5, 5]) { c.beginPath(); c.ellipse(x + d, y, 2.6, 5.4, 0.1 * d, 0, TAU); c.fill(); } }
    const stone = (x, y, s, seed) => { c.fillStyle = Y.shade; blob(c, x + 2, y + 3, s * 1.05, s * 0.8, { seed, n: 9, amp: 0.1 }); c.fillStyle = seed % 3 ? Y.stone : C.dust; blob(c, x, y, s, s * 0.78, { seed: seed + 1, n: 9, amp: 0.09 }); };
    let n = 0; for (let x = px + rimR; x < px + pw - rimR; x += 30 + r() * 12) { stone(x, py + 3 + r() * 3, 9 + r() * 5, ++n); stone(x + r() * 8, py + ph - 3 - r() * 3, 10 + r() * 6, ++n); }
    for (let y = py + rimR; y < py + ph - rimR; y += 32 + r() * 12) { stone(px + 1 + r() * 3, y, 9 + r() * 5, ++n); stone(px + pw - 1 - r() * 3, y, 9 + r() * 5, ++n); }
  }, { speckle: true });
  // meadow around the yard: tall grass tufts and flowers by the season, larger the nearer they stand
  const leaf = season === 'summer' ? C.dust : season === 'fall' ? C.ember : season === 'winter' ? C.paper : C.sage;
  P.plate((c, T) => {
    const bands = [[0, gt + 16, px - 4, 40], [px + pw + 4, gt + 16, dw, 40]];
    for (const [x0, y0, x1, n] of bands) { if (x1 <= x0 + 6) continue; c.fillStyle = leaf; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0); const y = y0 + (dh - y0) * Math.pow(r(), 0.7); const s = 0.5 + (y - y0) / (dh - y0); for (let k = -2; k <= 2; k++) gouge(c, x, y, (22 + r() * 22) * s, -Math.PI / 2 + k * 0.32 + (r() - 0.5) * 0.12, 3 * s, { seed: i * 5 + k + 40, bend: 0.14 }); } }
    // the margin above and below the yard
    for (let i = 0; i < 26; i++) { const x = px + r() * pw; const y = py + ph + 12 + r() * 14; if (y > dh - 4) continue; c.fillStyle = leaf; for (let k = -1; k <= 1; k++) gouge(c, x, y, 18 + r() * 12, -Math.PI / 2 + k * 0.34, 3.2, { seed: i * 3 + k + 70, bend: 0.14 }); }
  }, { speckle: false });
  // season things in the side margins (left column above Audrey, and the right edge)
  const leftX = (rect.x - 10) / 2; const topPad = aud ? aud.feet - aud.h : dh;
  P.plate((c, T) => {
    if (season === 'spring') { bluebonnets(c, 8, px - 6, gt + 30, topPad - 16, 16, { seed: 6, s: 1.5 }); bluebonnets(c, px + pw + 8, dw - 4, gt + 40, dh - 120, 9, { seed: 8, s: 1.4 }); }
    else if (season === 'summer') { pricklyPear(c, T, leftX, topPad - 24, 1.1, { seed: 3 }); K.boulder(c, T, px + pw + 40, gt + 140, 46, { seed: 5 }); }
    else if (season === 'fall') { c.fillStyle = C.orange; for (let i = 0; i < 26; i++) { const x = (i % 2 ? 6 : px + pw + 8) + r() * (i % 2 ? px - 10 : dw - px - pw - 16); gouge(c, x, gt + 30 + r() * (dh - gt - 120), 14 + r() * 10, r() * TAU, 4.6, { seed: i + 1 }); } }
    else { c.fillStyle = C.paper; for (let i = 0; i < 30; i++) c.fill(starPath((i % 2 ? 4 : px + pw + 8) + r() * (i % 2 ? px - 8 : dw - px - pw - 14), gt + 20 + r() * (dh - gt - 110), 4 + r() * 3, 1.5, 6)); }
  }, { speckle: false });
  // shadows for the two who stand on the yard
  P.plate((c) => {
    c.fillStyle = Y.shade; if (aud) { c.beginPath(); c.ellipse(aud.x + aud.w * 0.5, aud.feet - 3, aud.w * 0.42, 9, 0, 0, TAU); c.fill(); }
    if (pet) { c.beginPath(); c.ellipse(pet.x + pet.w * 0.5, pet.y + pet.h - 3, pet.w * 0.4, 7, 0, 0, TAU); c.fill(); }
  }, { alpha: 0.5, speckle: false });
}
