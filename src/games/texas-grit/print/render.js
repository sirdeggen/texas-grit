// A linocut print is the block, inked and pressed: mirrored, each cell a slightly irregular rounded square, with a shadow of mis-registration.
import { N, decode } from './bits.js';
import { rng } from '../art/ink.js';

export const INKS = ['#C9531C', '#19A9A3', '#DDA03A', '#2B3178', '#16120F'];
export const INK_NAMES = ['Burnt orange', 'Turquoise', 'Ochre', 'Indigo', 'Black'];
export const PAPERS = ['#F7F1E3', '#CFE6E0', '#F0DDB0'];
export const PAPER_NAMES = ['Bone', 'Pale turquoise', 'Pale ochre'];

const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/**
 * A smooth mask of the cells whose bit equals `want`: the 48 x 48 cells are blown up with smoothing and cut back at a threshold, so a
 * stroke has the round, soft edge of a real gouge cut and not the stair-steps of a grid. Returns a canvas of `size` px whose alpha is the mask.
 */
export function smoothMask(bits, size, { want = 1, mirror = false, soft = 1 } = {}) {
  // one extra row and column of the nearest cells all round, so the blur does not eat the border cells
  const M = N + 2; const sm = make(M, M); const sg = sm.getContext('2d'); const id = sg.createImageData(M, M); const cl = (v) => Math.min(N - 1, Math.max(0, v));
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const ii = cl(i - 1); const v = bits[cl(j - 1) * N + (mirror ? N - 1 - ii : ii)] === want; const k = (j * M + i) * 4; id.data[k] = id.data[k + 1] = id.data[k + 2] = 255; id.data[k + 3] = v ? 255 : 0; }
  sg.putImageData(id, 0, 0);
  const S = Math.max(N * 2, Math.min(560, Math.round(size * 0.7))); const mid = make(S, S); const mg = mid.getContext('2d'); mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
  // a little blur turns each cell into a round bump, and the threshold then cuts the bumps into one flowing shape
  mg.filter = `blur(${(S / N) * 0.55 * soft}px)`; mg.drawImage(sm, -S / N, -S / N, (S * M) / N, (S * M) / N); mg.filter = 'none';
  const d = mg.getImageData(0, 0, S, S); for (let k = 3; k < d.data.length; k += 4) d.data[k] = d.data[k] > 118 ? 255 : 0; mg.putImageData(d, 0, 0);
  return mid;
}
/** The mask tinted in one colour, drawn into c at (x, y, size). */
export function tint(c, mask, color, x, y, size, alpha = 1) {
  const t = make(mask.width, mask.height); const g = t.getContext('2d'); g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, t.width, t.height);
  c.save(); c.globalAlpha = alpha; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(t, x, y, size, size); c.restore();
}

/** Draw a print into a canvas of size px. `print` = { id, bits (base64 or Uint8Array), ink, paper }. */
export function renderPrint(cv, print, px) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1); cv.width = Math.round(px * dpr); cv.height = Math.round(px * dpr); cv.style.width = `${px}px`; cv.style.height = `${px}px`;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); const paper = PAPERS[print.paper] || PAPERS[0]; c.fillStyle = paper; c.fillRect(0, 0, px, px);
  const bits = typeof print.bits === 'string' ? decode(print.bits) : print.bits; const o = px * 0.05; const inner = px - 2 * o; const ink = INKS[print.ink] || INKS[0];
  // the print is mirrored (a real block prints the other way round); the ink lands once a hair out of register and once true
  const mask = smoothMask(bits, inner * dpr, { want: 1, mirror: true });
  tint(c, mask, ink, o + px * 0.006, o + px * 0.006, inner, 0.35); tint(c, mask, ink, o, o, inner, 1);
  const rs = rng((print.id | 0) + 5); c.fillStyle = paper; for (let i = 0; i < px * 0.7; i++) { c.globalAlpha = 0.5; c.fillRect(o + rs() * inner, o + rs() * inner, 1.2, 1.2); } c.globalAlpha = 1;
}
