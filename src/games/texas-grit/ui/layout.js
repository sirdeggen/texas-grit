// Pure geometry for every screen (section 3.1). Rectangles are CSS px inside the stage; safe-area insets move them inward.
const R = (x, y, w, h) => ({ x, y, w, h });
export function layout(w, h, safe = {}) {
  const st = safe.t || 0; const sr = safe.r || 0; const sb = safe.b || 0; const sl = safe.l || 0;
  const phone = w < 500; const land = w >= h && !phone;
  const mode = phone ? 'S' : land ? 'L' : 'P';
  const btn = phone ? 70 : land ? 84 : 76; const gap = phone ? 8 : 12;
  const homeS = phone ? 64 : 80; const home = R(16 + sl, (phone ? 12 : 16) + st, homeS, homeS);
  let plate; let ground; let aud; let biscuit; let cluster; let pbis;
  const bw = phone ? 64 : land ? 98 : 92; const clusterW = 5 * bw + 4 * gap; const cy = h - 16 - sb - btn;
  if (phone) {
    // the whole plate is the Hear button here, so the line gets the full width (about 25 letters a row at 24 px)
    plate = R(16 + sl, 80 + st, w - 32 - sl - sr, 100);
    // a strip above the buttons belongs to Audrey and Biscuit; the board takes the ground above it
    const strip = 108; const gy = plate.y + plate.h + 8;
    ground = R(10 + sl, gy, w - 20 - sl - sr, h - gy - 88 - sb - strip);
    const feet = h - 94 - sb; aud = { x: 6 + sl, feet, h: 100, w: 70 };
    biscuit = R(8 + sl, h - 88 - sb, 110, 74); pbis = R(sl + 78, feet - 54, 96, 60);
    cluster = Array.from({ length: 5 }, (_, i) => R(Math.round((w - clusterW) / 2) + i * (bw + gap), cy, bw, btn));
  } else if (land) {
    plate = R(112 + sl, 16 + st, w - 224 - sl - sr, 90);
    // the left column belongs to Audrey, who stands on the foreground ground beside Biscuit; the board takes the rest
    const col = Math.round(Math.min(150, 0.12 * w));
    ground = R(24 + sl + col, Math.round(0.33 * h) + st * 0, w - 48 - col - sl - sr, h - Math.round(0.33 * h) - 108 - sb);
    biscuit = R(24 + sl, h - 108 - sb, 150, 100); pbis = R(14 + sl + col, h - 16 - sb - 88, 132, 88);
    cluster = Array.from({ length: 5 }, (_, i) => R(w - 24 - sr - clusterW + i * (bw + gap), cy, bw, btn));
    aud = { x: 8 + sl, feet: h - 18 - sb, h: Math.round(0.26 * h), w: col + 4 };
  } else {
    plate = R(144 + sl, 16 + st, w - 160 - sl - sr, 90);
    const col = 112;
    ground = R(16 + sl + col, Math.round(0.30 * h), w - 32 - col - sl - sr, h - Math.round(0.30 * h) - 116 - sb);
    biscuit = R(24 + sl, h - 116 - sb, 150, 100); pbis = R(8 + sl + col + 4, h - 16 - sb - 76, 118, 76);
    cluster = Array.from({ length: 5 }, (_, i) => R(w - 16 - sr - clusterW + i * (bw + gap), cy, bw, btn));
    aud = { x: 6 + sl, feet: h - 16 - sb, h: Math.round(0.2 * h), w: col + 4 };
  }
  if (!phone && pbis.y > h / 2 && !land) { const bwid = Math.max(72, Math.min(118, cluster[0].x - 6 - pbis.x)); pbis.h = Math.round(bwid * 0.64); pbis.y = h - 16 - sb - pbis.h; pbis.w = bwid; }
  const hear = R(plate.x + plate.w - 64 - 8, plate.y + (plate.h - 64) / 2, 64, 64);
  const groundTop = ground.y;
  // the work space fits inside the ground with 16 px margins; the kind sets its own units
  const ws = (uw, uh) => { const aw = ground.w - 32; const ah = ground.h - 32; const s = Math.min(aw / uw, ah / uh); return { s, x: ground.x + 16 + (aw - uw * s) / 2, y: ground.y + 16 + (ah - uh * s) / 2, w: uw * s, h: uh * s }; };
  const wsW = land ? 1000 : 720;
  return { w, h, mode, land, phone, btn, gap, home, plate, hear, ground, groundTop, aud, biscuit, pbis, cluster, ws, wsW, safe: { t: st, r: sr, b: sb, l: sl }, done: { y: ground.y + ground.h / 2 - 42 }, pause: { y: Math.round(h * 0.4) } };
}
/**
 * The title's buttons. They belong to the window, never to the picture: the picture is cropped on a wide window, and
 * buttons that are fixed to it go off the screen with it. k scales a whole button, with its label and icon.
 */
export function titleMenu(L) {
  const { w, h, safe } = L; const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  if (L.phone) { const y0 = h - 250 - safe.b; const cw = (w - 52) / 3; return { k: 1, main: R(16, y0, w - 32, 96), a: R(16, y0 + 112, cw, 84), b: R(26 + cw, y0 + 112, cw, 84), c: R(36 + 2 * cw, y0 + 112, cw, 84) }; }
  if (L.land) {
    const k = clamp(Math.min(w / 1024, h / 768), 0.72, 1.7); const y = h - 16 - safe.b - 96 * k; const total = 660 * k; const x0 = clamp(154 * k + (w - 1024 * k) * 0.3, 16 + safe.l, Math.max(16 + safe.l, w - 16 - safe.r - total));
    return { k, main: R(x0, y, 276, 96), a: R(x0 + 288 * k, y, 116, 96), b: R(x0 + 412 * k, y, 116, 96), c: R(x0 + 536 * k, y, 116, 96) };
  }
  const k = clamp(Math.min((w - 32) / 624, h / 1024), 0.7, 1.7); const x0 = (w - 624 * k) / 2; const y = h - safe.b - 88 * k;
  return { k, main: R((w - 320 * k) / 2, y - 108 * k, 320, 96), a: R(x0, y, 200, 84), b: R(x0 + 212 * k, y, 200, 84), c: R(x0 + 424 * k, y, 200, 84) };
}
/** Grown-ups, Voice and Sound: one row at the top right; on a short window two rows, so that they leave the sign free. */
export function titleTop(L) {
  const { w, h, safe } = L; const y = 16 + safe.t; const right = w - 16 - safe.r;
  if (L.land && h < 480) return { grownups: R(right - 116, y + 76, 116, 70), voice: R(right - 178, y, 84, 70), sound: R(right - 84, y, 84, 70) };
  const [g, v, s] = L.phone ? [104, 72, 72] : [116, 84, 84];
  return { grownups: R(right - g - v - s - 20, y, g, 70), voice: R(right - v - s - 10, y, v, 70), sound: R(right - s, y, s, 70) };
}
/** A "look closer" mark sits on its thing in the picture, but always whole in the window and never under the words or Next. */
export function noticeMark(L, x, y, plate, S = 96) {
  const r = R(Math.max(8 + L.safe.l, Math.min(L.w - S - 8 - L.safe.r, x - S / 2)), Math.max(8 + L.safe.t, Math.min(L.h - S - 8 - L.safe.b, y - S / 2)), S, S);
  const next = R(L.w - 120 - L.safe.r, L.h - 108 - L.safe.b, 104, 84); const words = R(plate.x, plate.top, plate.w, L.h - plate.top);
  if (overlaps(r, next) || overlaps(r, words)) r.y = Math.min(r.y, Math.min(overlaps(r, next) ? next.y : L.h, overlaps(r, words) ? words.y : L.h) - S - 6);
  return r;
}
export function overlaps(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
export const VIEWPORTS = [[1024, 768], [768, 1024], [1366, 1024], [744, 1133], [390, 844]];
