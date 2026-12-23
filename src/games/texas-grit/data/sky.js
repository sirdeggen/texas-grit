// The northern sky from central Texas: stars as right ascension (hours) and declination (degrees), and the projection of section 4.2.
export const STARS = { dubhe: [11.0621, 61.751], merak: [11.0307, 56.382], phecda: [11.8972, 53.695], megrez: [12.2571, 57.033], alioth: [12.9005, 55.96], mizar: [13.3988, 54.925], alkaid: [13.7923, 49.313], polaris: [2.5302, 89.264], kochab: [14.8451, 74.155] };
export const DIPPER = ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid'];
export const LATITUDE = 30;
/** The two skies in the order they are shown: early evening (Dipper low on the right), then later (Dipper high). */
export const SKY_ORDER = [270, 180];
export const KNOTS = 5; // gaps on the cord
export const NAMES = { dubhe: 'Dubhe', merak: 'Merak', phecda: 'Phecda', megrez: 'Megrez', alioth: 'Alioth', mizar: 'Mizar', alkaid: 'Alkaid', polaris: 'the North Star', kochab: 'Kochab' };
/** Position in degrees right of and above the celestial pole, facing north. */
export function project(name, rotation) { const [h, d] = STARS[name]; const r = 90 - d; const phi = ((h * 15 + rotation) * Math.PI) / 180; return [r * Math.sin(phi), r * Math.cos(phi)]; }
export function decoys(seed = 5) { let a = seed; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; return Array.from({ length: 10 }, (_, i) => ({ id: `f${i}`, x: -60 + r() * 120, y: -38 + r() * 90, big: 0.4 + r() * 0.5 })); }
export const gapDeg = (rotation) => { const D = project('dubhe', rotation); const M = project('merak', rotation); return Math.hypot(D[0] - M[0], D[1] - M[1]); };

/** Where the sky is drawn on the stage: shared by the picture and the board so the stars sit under their targets. Every star of both skies
 *  stays at least 56 px inside the screen, on a phone too (the picture is a cover fit, so a narrow stage cuts the design's sides). */
export function skyFrame(v) {
  const kDef = v.land ? 8.6 : 9.4; let minX = 1e9; let maxX = -1e9;
  for (const rot of SKY_ORDER) for (const n of [...DIPPER, 'polaris', 'kochab']) { const [x] = project(n, rot); minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  const m = 60 / v.s; const visL = -v.ox / v.s + m; const visR = (v.W - v.ox) / v.s - m; const k = Math.min(kDef, (visR - visL) / (maxX - minX));
  const cx = Math.min(visR - k * maxX, Math.max(visL - k * minX, v.dw * 0.42));
  return { k, cx, horizon: (v.land ? 0.9 : 0.86) * v.dh };
}
