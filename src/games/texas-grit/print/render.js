// A linocut print is the block, inked and pressed: mirrored, each cell a slightly irregular rounded square, with a shadow of mis-registration.
import { N, decode } from './bits.js';
import { rng } from '../art/ink.js';

export const INKS = ['#C9531C', '#19A9A3', '#DDA03A', '#2B3178', '#16120F'];
export const INK_NAMES = ['Burnt orange', 'Turquoise', 'Ochre', 'Indigo', 'Black'];
export const PAPERS = ['#F7F1E3', '#CFE6E0', '#F0DDB0'];
export const PAPER_NAMES = ['Bone', 'Pale turquoise', 'Pale ochre'];

/** Draw a print into a canvas of size px. `print` = { id, bits (base64 or Uint8Array), ink, paper }. */
export function renderPrint(cv, print, px) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1); cv.width = Math.round(px * dpr); cv.height = Math.round(px * dpr); cv.style.width = `${px}px`; cv.style.height = `${px}px`;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = PAPERS[print.paper] || PAPERS[0]; c.fillRect(0, 0, px, px);
  const bits = typeof print.bits === 'string' ? decode(print.bits) : print.bits; const r = rng((print.id | 0) + 11); const cs = (px - px * 0.1) / N; const o = px * 0.05; const ink = INKS[print.ink] || INKS[0];
  const draw = (dx, dy, col, a) => { c.globalAlpha = a; c.fillStyle = col; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (!bits[j * N + i]) continue; const mi = N - 1 - i; const x = o + mi * cs + dx; const y = o + j * cs + dy; const jit = (r() - 0.5) * cs * 0.12; const rr = cs * 0.28; c.beginPath(); c.roundRect(x + jit * 0.5, y + jit * 0.5, cs * 1.02, cs * 1.02, rr); c.fill(); } };
  const r0 = r; void r0; const seed = r(); void seed;
  draw(px * 0.006, px * 0.006, ink, 0.35); draw(0, 0, ink, 1);
  c.globalAlpha = 1; c.fillStyle = PAPERS[print.paper] || PAPERS[0]; const rs = rng((print.id | 0) + 5); for (let i = 0; i < px * 0.7; i++) { c.globalAlpha = 0.5; c.fillRect(o + rs() * (px - 2 * o), o + rs() * (px - 2 * o), 1.2, 1.2); } c.globalAlpha = 1;
}
