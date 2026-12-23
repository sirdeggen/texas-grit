// People as carved puppets: a body (with its arms in a pose), a head (with its face) and a ponytail or braid that sways.
// Everyone wears ordinary covering clothes. Faces are plain children's faces: round eyes, no lashes, no make-up.
import { C, Print, formShade, poly, polyPath, blob, blobPoints, wobble, gouge, hatch, sprite, hashStr, rng, dprNow } from './ink.js';
import { CAST, SKIN } from '../../../cast.js';

const D = (a) => (a * Math.PI) / 180;
const T = {
  audrey: { hair: CAST.audrey.hair, style: 'ponytail', hat: 'wide', hatC: C.ochre, band: C.indigo, shirt: C.orange, cuff: C.rust, vest: C.ochre, bottom: 'jeans', pants: C.indigo, scarf: C.turq, hw: 0.3, kid: true, buttons: true, glove: C.dust, bw: 1.08 },
  daddy: { hair: CAST.daddy.hair, style: 'short', hat: 'straw', hatC: C.ochre, band: C.rust, shirt: C.turq, cuff: C.teal, vest: C.rust, bottom: 'jeans', pants: C.indigo, hw: 0.215, kid: false, stubble: true, glove: C.dust, bw: 1.42, sq: true },
  mommy: { hair: CAST.mommy.hair, style: 'braid', hat: null, bandana: true, shirt: C.orange, cuff: C.rust, vest: null, bottom: 'apron', pants: C.indigo, skirt: C.indigo, hw: 0.215, kid: false, buttons: true, bw: 1.04, long: true },
  bella: { hair: CAST.bella.hair, style: 'long', ribbon: C.turq, shirt: C.turq, cuff: C.teal, bottom: 'skirt', skirt: C.ochre, pants: C.indigo, hw: 0.285, kid: true, apron: C.paper, bw: 0.96 },
  hugh: { hair: CAST.hugh.hair, style: 'short', hat: 'cap', hatC: C.indigo, band: C.indigo, shirt: C.rust, plaid: true, cuff: C.rust, bottom: 'overalls', pants: C.indigo, hw: 0.3, kid: true, bw: 0.9 },
  tristan: { hair: CAST.tristan.hair, style: 'short', hat: null, shirt: C.teal, cuff: C.dust, vest: C.dust, bottom: 'jeans', pants: C.indigo, hw: 0.275, kid: true, glove: C.dust },
  olivia: { hair: CAST.olivia.hair, style: 'bun', shirt: C.ember, cuff: C.rust, jacket: C.orange, scarf: C.mint, bottom: 'skirt', skirt: C.rust, pants: C.indigo, hw: 0.285, kid: true },
  mia: { hair: CAST.mia.hair, style: 'long', shirt: C.ochre, cuff: C.dust, jacket: C.ochre, bottom: 'jeans', pants: C.teal, hw: 0.28, kid: true },
  luke: { hair: CAST.luke.hair, style: 'swept', shirt: C.indigo, cuff: C.night, vest: C.indigo, scarf: C.orange, bottom: 'jeans', pants: C.indigo, hw: 0.28, kid: true },
};
export const PEOPLE = T;
export const HEIGHT_VS_AUDREY = { audrey: 1, daddy: 1.9, mommy: 1.8, bella: 1.15, hugh: 1.2, tristan: 1.25, olivia: 1.15, mia: 1.2, luke: 1.2 };

export const POSES = {
  idle: { L: [8, 12], R: [8, 12] },
  glad: { L: [128, 152], R: [128, 152] },
  think: { L: [10, 14], R: [42, 205] },
  work: { L: [48, 70], R: [48, 70], glove: true },
  pull: { L: [34, 214], R: [34, 214], glove: true },
  carry: { L: [18, 252], R: [18, 252], glove: true },
  sorry: { L: [12, 20], R: [24, 232], hatHeld: true },
  wave: { L: [8, 12], R: [132, 160] },
  wave2: { L: [8, 12], R: [132, 128] },
  point: { L: [8, 12], R: [100, 100] },
  hold: { L: [26, 230], R: [26, 230] },
  hips: { L: [44, -42], R: [44, -42] },
  gesture: { L: [8, 12], R: [64, 92] },
  reach: { L: [10, 14], R: [150, 168] },
  cheer: { L: [146, 176], R: [146, 176] },
  lean: { L: [20, 64], R: [8, 12] },
};

const layout = (spec, H) => {
  const hw = spec.hw * H; const headTop = 0.1 * H; const kid = spec.kid;
  const ys = headTop + hw + 0.035 * H; const tl = (kid ? 0.265 : 0.3) * H; const yh = ys + tl; const boot = 0.088 * H;
  const tw = Math.max(0.112 * H, hw * 0.44) * (spec.bw || 1); const ua = (kid ? 0.118 : 0.135) * H; const fa = (kid ? 0.112 : 0.13) * H;
  return { hw, headTop, ys, tl, yh, boot, tw, ua, fa, cx: 0.46 * H, W: Math.ceil(0.92 * H), headCy: headTop + hw * 0.5, yf: H - boot };
};

function arm(P, c, ctx, L, spec, H, shoulder, side, a, f, pose) {
  const s = side; const x0 = shoulder[0]; const y0 = shoulder[1];
  const ex = x0 + Math.sin(D(a)) * L.ua * s; const ey = y0 + Math.cos(D(a)) * L.ua;
  const hx = ex + Math.sin(D(f)) * L.fa * s; const hy = ey + Math.cos(D(f)) * L.fa;
  const w1 = H * 0.052; const w2 = H * 0.046;
  const limb = (xa, ya, xb, yb, wa, wb) => { const dx = xb - xa; const dy = yb - ya; const l = Math.hypot(dx, dy) || 1; const nx = (-dy / l); const ny = dx / l; return polyPath([[xa + nx * wa / 2, ya + ny * wa / 2], [xb + nx * wb / 2, yb + ny * wb / 2], [xb - nx * wb / 2, yb - ny * wb / 2], [xa - nx * wa / 2, ya - ny * wa / 2]], { amp: 1, seed: 11 + side }); };
  const hand = (pose.glove && spec.glove) ? spec.glove : SKIN;
  return { side: s, upper: limb(x0, y0, ex, ey, w1, w2), fore: limb(ex, ey, hx, hy, w2, w2 * 0.92), elbow: [ex, ey], hand: [hx, hy], hr: H * 0.034, handC: hand, cuffC: spec.cuff, sleeve: spec.jacket || spec.shirt };
}

/** The body sprite: legs, boots, torso, clothes and arms in the given pose. Width 0.92H, height H. */
export function bodySprite(id, pose = 'idle', H = 300, dpr = dprNow()) {
  const spec = T[id]; const pz = POSES[pose] || POSES.idle;
  return sprite(`body:${id}:${pose}`, Math.ceil(0.92 * H), H, (P) => drawBody(P, spec, pz, H), { dpr, seed: hashStr(id), regScale: H / 330 });
}

function drawBody(P, spec, pz, H) {
  const L = layout(spec, H); const { cx, ys, yh, tw, boot, yf } = L; const lw = Math.max(1.5, H * 0.0085);
  const shapes = []; const S = (c, p, key = true) => shapes.push({ c, p, key });
  const detail = [];
  if (spec.style === 'long' || spec.style === 'braid') {
    const hr = L.hw / 2; const top = L.headCy;
    S(spec.hair, polyPath([[cx - hr * 1.02, top], [cx - hr * 1.12, ys + H * 0.075], [cx - hr * 0.5, ys + H * 0.095], [cx + hr * 0.5, ys + H * 0.095], [cx + hr * 1.12, ys + H * 0.075], [cx + hr * 1.02, top]], { amp: 1.4, seed: 12 }));
  }
  const legW = tw * 0.46; const legGap = tw * 0.06;
  // legs (long trousers or leggings under a skirt)
  const legC = spec.pants;
  for (const sd of [-1, 1]) {
    const x = cx + sd * (legGap + legW / 2); const xt = x + sd * 1; const top = yh - H * 0.012;
    S(legC, polyPath([[xt - legW / 2, top], [xt + legW / 2, top], [x + sd * 2 + legW * 0.42, yf - 1], [x + sd * 2 - legW * 0.42, yf - 1]], { amp: 1.2, seed: 5 + sd }));
    // boots
    const bx = x + sd * (boot * 0.1);
    S(C.rust, polyPath([[bx - legW * 0.46, yf - boot * 0.35], [bx + legW * 0.46, yf - boot * 0.35], [bx + legW * 0.5 + sd * boot * 0.5, yf + boot * 0.55], [bx + legW * 0.52 + sd * boot * 0.62, H - 1], [bx - legW * 0.52 + sd * boot * 0.1, H - 1], [bx - legW * 0.5, yf + boot * 0.4]], { amp: 1, seed: 9 + sd }));
  }
  if (spec.bottom === 'overalls' || spec.bottom === 'jeans') { /* seams drawn in detail */ }
  // skirt / apron over leggings, knee length
  if (spec.bottom === 'skirt' || spec.bottom === 'apron') {
    const kn = yh + (yf - yh) * (spec.long ? 0.93 : 0.62); const sw = tw * (spec.long ? 1.75 : 1.42);
    S(spec.skirt || C.indigo, polyPath([[cx - tw * 0.9, yh - H * 0.03], [cx + tw * 0.9, yh - H * 0.03], [cx + sw, kn], [cx + sw * 0.35, kn + H * 0.012], [cx - sw * 0.35, kn + H * 0.012], [cx - sw, kn]], { amp: 1.4, seed: 21 }));
  }
  // torso
  // a barrel of a body: rounded shoulders, a chest, a waist and a little flare at the hip (the square build of Daddy is the same shape, wider)
  const sq = spec.sq ? 1.06 : 1; const ps = []; const mir = (a) => [...a.map(([x, y]) => [cx - x, y]), ...a.slice().reverse().map(([x, y]) => [cx + x, y])];
  const half = [[0.5, -0.012], [0.82, 0.004], [0.99 * sq, 0.034], [1.02 * sq, 0.09], [0.98, 0.5], [0.86, 0.9], [0.92, 1.0]];
  for (const [fx, fy] of half) ps.push([fx * tw, ys + (fy <= 0.1 ? fy * H : fy * (yh - ys) + H * (fy > 0.9 ? 0.015 : 0))]);
  const torso = polyPath([...ps.map(([x, y]) => [cx - x, y]), ...ps.slice().reverse().map(([x, y]) => [cx + x, y])].map(([x, y]) => [x, y]), { amp: 1.0, seed: 31, step: 9 }); void mir;
  S(spec.jacket || spec.shirt, torso);
  if (spec.vest) {
    S(spec.vest, polyPath([[cx - tw * 0.98, ys + H * 0.004], [cx - tw * 0.16, ys + H * 0.004], [cx - tw * 0.12, yh + H * 0.01], [cx - tw * 0.86, yh + H * 0.012], [cx - tw * 1.0, yh - H * 0.02]], { amp: 1.2, seed: 33 }), false);
    S(spec.vest, polyPath([[cx + tw * 0.98, ys + H * 0.004], [cx + tw * 0.16, ys + H * 0.004], [cx + tw * 0.12, yh + H * 0.01], [cx + tw * 0.86, yh + H * 0.012], [cx + tw * 1.0, yh - H * 0.02]], { amp: 1.2, seed: 34 }), false);
  }
  if (spec.bottom === 'overalls') {
    S(C.indigo, polyPath([[cx - tw * 0.55, ys + H * 0.06], [cx + tw * 0.55, ys + H * 0.06], [cx + tw * 0.9, yh + H * 0.012], [cx - tw * 0.9, yh + H * 0.012]], { amp: 1.2, seed: 35 }), false);
    for (const sd of [-1, 1]) S(C.indigo, polyPath([[cx + sd * tw * 0.3, ys], [cx + sd * tw * 0.52, ys], [cx + sd * tw * 0.58, ys + H * 0.07], [cx + sd * tw * 0.36, ys + H * 0.07]], { amp: 0.8, seed: 36 + sd }), false);
  }
  if (spec.bottom === 'apron') S(C.indigo, polyPath([[cx - tw * 0.7, ys + H * 0.1], [cx + tw * 0.7, ys + H * 0.1], [cx + tw * 0.9, yh + H * 0.015], [cx - tw * 0.9, yh + H * 0.015]], { amp: 1.2, seed: 37 }), false);
  if (spec.apron) S(spec.apron, polyPath([[cx - tw * 0.55, ys + H * 0.09], [cx + tw * 0.55, ys + H * 0.09], [cx + tw * 0.7, yh + H * 0.02], [cx - tw * 0.7, yh + H * 0.02]], { amp: 1.2, seed: 38 }), false);
  // belt
  if (spec.bottom !== 'overalls') S(C.rust, polyPath([[cx - tw * 0.96, yh - H * 0.026], [cx + tw * 0.96, yh - H * 0.026], [cx + tw * 0.96, yh - H * 0.002], [cx - tw * 0.96, yh - H * 0.002]], { amp: 0.8, seed: 39 }), false);
  // neck
  S(C.skin, polyPath([[cx - tw * 0.3, ys - H * 0.05], [cx + tw * 0.3, ys - H * 0.05], [cx + tw * 0.34, ys + H * 0.012], [cx - tw * 0.34, ys + H * 0.012]], { amp: 0.8, seed: 40 }), false);
  // scarf or neckerchief
  if (spec.scarf) S(spec.scarf, polyPath([[cx - tw * 0.62, ys - H * 0.012], [cx + tw * 0.62, ys - H * 0.012], [cx + tw * 0.12, ys + H * 0.085], [cx - tw * 0.12, ys + H * 0.085]], { amp: 1, seed: 41 }));
  // arms
  const sh = ys + H * 0.026; const arms = [];
  for (const side of [-1, 1]) { const ar = pz[side < 0 ? 'L' : 'R']; arms.push(arm(P, C, null, L, spec, H, [cx + side * tw * 0.92, sh], side, ar[0], ar[1], pz)); }
  for (const a of arms) { S(a.sleeve, a.upper); S(a.sleeve, a.fore); }
  for (const a of arms) { S(a.cuffC, polyPath(cuffPoly(a, H), { amp: 0.6, seed: 4 }), false); }
  for (const a of arms) { S(a.handC, wobble(blobPoints(a.hand[0], a.hand[1], a.hr * 1.12, a.hr * 1.2, { seed: 6, n: 10, amp: 0.05 }), { amp: 0.9, step: 6, seed: 6 })); S(a.handC, wobble(blobPoints(a.hand[0] + a.side * a.hr * 0.95, a.hand[1] - a.hr * 0.25, a.hr * 0.5, a.hr * 0.72, { seed: 8, n: 8, amp: 0.05 }), { amp: 0.7, step: 6, seed: 8 })); }
  // held hat (sorry)
  if (pz.hatHeld && spec.hat) { const a = arms[1]; S(spec.hatC, wobble(blobPoints(a.hand[0] - H * 0.02, a.hand[1] - H * 0.005, H * 0.15, H * 0.05, { seed: 3 }), { amp: 1, seed: 8 })); S(spec.band, polyPath([[a.hand[0] - H * 0.07, a.hand[1] - H * 0.045], [a.hand[0] + H * 0.03, a.hand[1] - H * 0.045], [a.hand[0] + H * 0.025, a.hand[1] - H * 0.01], [a.hand[0] - H * 0.065, a.hand[1] - H * 0.01]], { amp: 0.6, seed: 4 }), false); }

  // key plate: silhouettes with an outline, registered first so colour plates sit a hair off it
  P.plate((c) => { c.fillStyle = C.paper; c.strokeStyle = C.paper; c.lineWidth = lw * 2 + 0.4; c.lineJoin = 'round'; c.translate(2.4, 2); for (const s of shapes) if (s.key) { c.stroke(s.p); c.fill(s.p); } }, { reg: 5, speckle: false, alpha: 0.6 });
  P.plate((c) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineWidth = lw * 2; c.lineJoin = 'round'; for (const s of shapes) if (s.key) { c.stroke(s.p); c.fill(s.p); } }, { reg: 0, speckle: false });
  P.plate((c) => { for (const s of shapes) { c.fillStyle = s.c; c.fill(s.p); } }, { reg: 1 });
  // carved detail plate (Night ink gouges and lines) and light plate (Paper)
  P.plate((c, Tt) => {
    c.fillStyle = C.night; c.strokeStyle = C.night; c.lineCap = 'round'; c.lineWidth = Math.max(1.4, H * 0.006);
    for (const sd of [-1, 1]) { const x = cx + sd * (legGap + legW / 2); c.beginPath(); c.moveTo(x - sd * legW * 0.28, yh + H * 0.04); c.lineTo(x - sd * legW * 0.2, yf - H * 0.02); c.stroke(); }
    if (spec.bottom === 'jeans' || spec.bottom === 'overalls') { c.beginPath(); c.moveTo(cx, yh + H * 0.01); c.lineTo(cx, yh + H * 0.1); c.stroke(); }
    // vest front, folds on the shirt, pockets
    c.beginPath(); c.moveTo(cx, ys + H * 0.04); c.lineTo(cx, yh - H * 0.03); c.stroke();
    for (let i = 0; i < 3; i++) gouge(c, cx - tw * 0.55 + i * tw * 0.55, ys + H * 0.15 + i * H * 0.01, H * 0.06, 1.35, H * 0.012, { seed: 3 + i });
    for (const a of arms) { gouge(c, a.elbow[0] - 3, a.elbow[1] - 6, H * 0.04, 1.5, H * 0.011, { seed: 7 }); for (let k = -1; k <= 1; k++) { c.lineWidth = Math.max(1.2, H * 0.005); c.beginPath(); c.moveTo(a.hand[0] + k * a.hr * 0.42 - a.side * a.hr * 0.1, a.hand[1] + a.hr * 0.25); c.lineTo(a.hand[0] + k * a.hr * 0.46 - a.side * a.hr * 0.1, a.hand[1] + a.hr * 1.0); c.stroke(); } }
    // a collar, so the head sits on a body and not on a plank
    c.beginPath(); c.moveTo(cx - tw * 0.36, ys - H * 0.008); c.lineTo(cx, ys + H * 0.06); c.lineTo(cx + tw * 0.36, ys - H * 0.008); c.lineWidth = Math.max(1.6, H * 0.007); c.stroke();
    if (spec.plaid) { c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(cx - tw * 0.95, ys + H * (0.04 + i * 0.045)); c.lineTo(cx + tw * 0.95, ys + H * (0.04 + i * 0.045)); c.stroke(); } for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * tw * 0.28, ys + H * 0.01); c.lineTo(cx + i * tw * 0.28, yh - H * 0.03); c.stroke(); } }
    if (spec.bottom === 'skirt' || spec.bottom === 'apron') { for (let i = 0; i < 4; i++) gouge(c, cx - tw * 0.8 + i * tw * 0.52, yh + H * 0.05, H * 0.08, 1.55, H * 0.012, { seed: 11 + i }); }
    for (const sd of [-1, 1]) { const x = cx + sd * (legGap + legW / 2); gouge(c, x - sd * 3, yf + boot * 0.15, boot * 0.5, 0, H * 0.01, { seed: 5 }); }
  }, { reg: 2, speckle: false });
  formShade(P, shapes, { alpha: 0.42, dx: H * 0.03, dy: H * 0.018, gap: 520 });
  // three tones of cut on the clothes: dark hatch on the shade side, pale hatch on the light side, in place of speckle
  P.plate((c) => {
    const r = rng(hashStr(spec.hair || 'x') + 3); c.save(); const cp = new Path2D(); for (const sh of shapes) if (sh.c !== C.skin && sh.c !== spec.hair) cp.addPath(sh.p); c.clip(cp);
    c.fillStyle = C.night; c.globalAlpha = 0.34; for (let y = ys; y < yf; y += H * 0.024) for (let x = cx - H * 0.3; x < cx + H * 0.3; x += H * 0.05) if (x > cx - H * 0.02 && r() > 0.35) gouge(c, x + r() * 4, y + r() * 3, H * 0.045, 1.15 + (r() - 0.5) * 0.3, H * 0.007, { seed: (y | 0) % 9 + (x | 0) % 7, bend: 0.1 });
    c.fillStyle = C.paper; c.globalAlpha = 0.4; for (let y = ys; y < yf; y += H * 0.03) for (let x = cx - H * 0.3; x < cx + H * 0.3; x += H * 0.055) if (x < cx - H * 0.05 && r() > 0.5) gouge(c, x + r() * 4, y + r() * 3, H * 0.04, 1.15 + (r() - 0.5) * 0.3, H * 0.006, { seed: (y | 0) % 9 + (x | 0) % 5, bend: 0.1 });
    c.restore();
  }, { reg: 4, speckle: false });
  P.plate((c) => {
    c.fillStyle = C.paper;
    if (spec.buttons) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, ys + H * (0.05 + i * 0.05), H * 0.0075, 0, 7); c.fill(); }
    if (spec.bottom !== 'overalls') { c.strokeStyle = C.dust; }
    c.fillStyle = C.dust; for (let i = 0; i < 5; i++) { c.fillRect(cx - legW * 0.5 - legGap - 3, yh + H * 0.05 + i * H * 0.03, 3, 1.6); }
  }, { reg: 3, speckle: false });
}
function cuffPoly(a, H) { const [hx, hy] = a.hand; const [ex, ey] = a.elbow; const dx = hx - ex; const dy = hy - ey; const l = Math.hypot(dx, dy) || 1; const ux = dx / l; const uy = dy / l; const nx = -uy; const ny = ux; const w = H * 0.026; const px = hx - ux * H * 0.03; const py = hy - uy * H * 0.03; return [[px + nx * w, py + ny * w], [hx - ux * H * 0.008 + nx * w, hy - uy * H * 0.008 + ny * w], [hx - ux * H * 0.008 - nx * w, hy - uy * H * 0.008 - ny * w], [px - nx * w, py - ny * w]]; }

// --- the head -----------------------------------------------------------------------------------------------
const MOUTH = ['smile', 'grin', 'open', 'flat', 'sorry', 'o'];
export const FACES = { idle: { mouth: 'smile', eyes: 'open', brow: 0 }, glad: { mouth: 'grin', eyes: 'open', brow: 1 }, think: { mouth: 'flat', eyes: 'upleft', brow: 1 }, sorry: { mouth: 'sorry', eyes: 'down', brow: 2 }, talk: { mouth: 'open', eyes: 'open', brow: 0 }, blink: { mouth: 'smile', eyes: 'blink', brow: 0 }, work: { mouth: 'flat', eyes: 'open', brow: 3 }, worried: { mouth: 'sorry', eyes: 'open', brow: 2 } };

/** Head sprite: hair, face, hat. Canvas is wider than the head for brims and long hair, and reaches down to the shoulders. */
export function headSprite(id, face = 'idle', H = 300, dpr = dprNow(), look = 0) {
  const spec = T[id]; const f = { ...(FACES[face] || FACES.idle), look }; const L = layout(spec, H);
  return sprite(`head:${id}:${face}:${look}`, L.W, Math.ceil(L.ys + H * 0.16), (P) => drawHead(P, spec, f, H, L), { dpr, seed: hashStr(id) + 1, regScale: H / 330 });
}

function drawHead(P, spec, f, H, L) {
  const { hw, cx, headCy, headTop } = L; const lw = Math.max(1.5, H * 0.0085); const hr = hw / 2;
  const shapes = []; const S = (c, p, key = true) => shapes.push({ c, p, key });
  const headP = wobble(blobPoints(cx, headCy, hr * 1.0, hr * 1.04, { seed: 2, n: 18, amp: 0.012 }), { amp: 1, step: 10, seed: 2 });
  const longB = (spec.style === 'long' || spec.style === 'braid');
  // hair behind
  if (longB) S(spec.hair, polyPath([[cx - hr * 1.06, headCy - hr * 0.2], [cx - hr * 1.1, headCy + hr * 0.7], [cx + hr * 1.1, headCy + hr * 0.7], [cx + hr * 1.06, headCy - hr * 0.2], [cx + hr * 0.7, headCy - hr * 1.0], [cx - hr * 0.7, headCy - hr * 1.0]], { amp: 1.4, seed: 12 }));
  else S(spec.hair, wobble(blobPoints(cx, headCy - hr * 0.1, hr * 1.1, hr * 1.1, { seed: 4, n: 16, amp: 0.02 }), { amp: 1.2, seed: 4 }));
  if (spec.style === 'bun') S(spec.hair, wobble(blobPoints(cx + hr * 0.1, headTop - hr * 0.42, hr * 0.4, hr * 0.36, { seed: 8 }), { amp: 1, seed: 8 }));
  // face
  S(C.skin, headP);
  // ears peek out when no hair covers them (men)
  if (spec.style === 'short' && !spec.kid) for (const sd of [-1, 1]) S(C.skin, wobble(blobPoints(cx + sd * hr * 0.99, headCy + hr * 0.1, hr * 0.12, hr * 0.17, { seed: 3 }), { amp: 0.6, seed: 3 }), true);
  // front hair
  const fr = spec.style === 'swept'
    ? [[cx - hr * 1.02, headCy + hr * 0.1], [cx - hr * 0.95, headCy - hr * 0.7], [cx - hr * 0.4, headCy - hr * 1.0], [cx + hr * 0.45, headCy - hr * 1.0], [cx + hr * 0.98, headCy - hr * 0.62], [cx + hr * 1.0, headCy + hr * 0.12], [cx + hr * 0.7, headCy - hr * 0.42], [cx + hr * 0.1, headCy - hr * 0.3], [cx - hr * 0.5, headCy - hr * 0.5], [cx - hr * 0.8, headCy - hr * 0.1]]
    : [[cx - hr * 1.03, headCy + hr * 0.15], [cx - hr * 0.98, headCy - hr * 0.62], [cx - hr * 0.5, headCy - hr * 1.0], [cx + hr * 0.5, headCy - hr * 1.0], [cx + hr * 0.98, headCy - hr * 0.62], [cx + hr * 1.03, headCy + hr * 0.15], [cx + hr * 0.78, headCy - hr * 0.2], [cx + hr * 0.45, headCy - hr * 0.5], [cx - hr * 0.1, headCy - hr * 0.46], [cx - hr * 0.55, headCy - hr * 0.4], [cx - hr * 0.8, headCy - hr * 0.12]];
  S(spec.hair, polyPath(fr, { amp: 1.3, seed: 13 }), false);
  // hat
  const brimY = headTop + hr * 0.18; const crown = H * 0.095;
  if (spec.hat === 'wide' || spec.hat === 'straw') {
    const bw = H * (spec.hat === 'straw' ? 0.3 : 0.29);
    S(spec.hatC, polyPath([[cx - hr * 0.84, brimY], [cx - hr * 0.78, brimY - crown], [cx - hr * 0.4, brimY - crown * 1.12], [cx + hr * 0.4, brimY - crown * 1.12], [cx + hr * 0.78, brimY - crown], [cx + hr * 0.84, brimY]], { amp: 1.2, seed: 14 }));
    S(spec.hatC, wobble(blobPoints(cx, brimY + H * 0.004, bw, H * 0.04, { seed: 15, n: 16, amp: 0.02 }), { amp: 1.3, seed: 15 }));
    S(spec.band, polyPath([[cx - hr * 0.84, brimY - H * 0.012], [cx + hr * 0.84, brimY - H * 0.012], [cx + hr * 0.82, brimY - H * 0.045], [cx - hr * 0.82, brimY - H * 0.045]], { amp: 0.8, seed: 16 }), false);
  } else if (spec.hat === 'cap') {
    S(spec.hatC, polyPath([[cx - hr * 0.98, brimY + H * 0.01], [cx - hr * 0.9, brimY - crown * 0.9], [cx, brimY - crown * 1.15], [cx + hr * 0.9, brimY - crown * 0.9], [cx + hr * 0.98, brimY + H * 0.01]], { amp: 1.2, seed: 14 }));
    S(spec.hatC, polyPath([[cx - hr * 0.2, brimY + H * 0.005], [cx + hr * 1.25, brimY + H * 0.02], [cx + hr * 1.18, brimY + H * 0.045], [cx - hr * 0.1, brimY + H * 0.03]], { amp: 0.8, seed: 18 }));
  } else if (spec.bandana) {
    S(C.paper, polyPath([[cx - hr * 0.98, headCy - hr * 0.35], [cx - hr * 0.55, headCy - hr * 0.98], [cx + hr * 0.55, headCy - hr * 0.98], [cx + hr * 0.98, headCy - hr * 0.35], [cx + hr * 0.95, headCy - hr * 0.62], [cx + hr * 0.2, headCy - hr * 0.78], [cx - hr * 0.2, headCy - hr * 0.78], [cx - hr * 0.95, headCy - hr * 0.62]], { amp: 1, seed: 19 }), false);
  }
  if (spec.ribbon) S(spec.ribbon, polyPath([[cx + hr * 0.75, headCy - hr * 0.7], [cx + hr * 1.12, headCy - hr * 0.95], [cx + hr * 1.12, headCy - hr * 0.5]], { amp: 0.8, seed: 20 }), true);
  // braid over the shoulder
  if (spec.style === 'braid') for (let i = 0; i < 5; i++) S(spec.hair, wobble(blobPoints(cx + hr * 0.95, headCy + hr * 0.85 + i * hr * 0.3, hr * 0.2, hr * 0.17, { seed: 20 + i }), { amp: 0.7, seed: 21 + i }));

  P.plate((c) => { c.fillStyle = C.paper; c.strokeStyle = C.paper; c.lineWidth = lw * 2 + 0.4; c.lineJoin = 'round'; c.translate(2.4, 2); for (const s of shapes) if (s.key) { c.stroke(s.p); c.fill(s.p); } }, { reg: 5, speckle: false, alpha: 0.6 });
  P.plate((c) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineWidth = lw * 2; c.lineJoin = 'round'; for (const s of shapes) if (s.key) { c.stroke(s.p); c.fill(s.p); } }, { reg: 0, speckle: false });
  P.plate((c) => { for (const s of shapes) { c.fillStyle = s.c; c.fill(s.p); } }, { reg: 1 });
  formShade(P, shapes, { alpha: 0.34, dx: H * 0.016, dy: H * 0.014, gap: 900 });
  P.plate((c) => {
    // cheeks: a flat warm tone
    c.globalAlpha = 0.45; c.fillStyle = C.ember;
    for (const sd of [-1, 1]) { const lk = f.look || 0; const nearer = lk === 0 || sd !== Math.sign(lk); c.beginPath(); c.ellipse(cx + lk * hr * 0.3 + sd * hr * 0.58 * (nearer ? 1 : 0.8), headCy + hr * 0.3, hr * 0.17 * (nearer ? 1 : 0.7), hr * 0.13, 0, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }, { reg: 4, speckle: false });
  P.plate((c, Tt) => {
    c.fillStyle = C.night; c.strokeStyle = C.night; c.lineCap = 'round'; c.lineJoin = 'round';
    const ey = headCy + hr * 0.04; const ex = hr * 0.38; const lwb = Math.max(1.4, H * 0.0065);
    // a quarter turn of the face: the features slide toward the side she looks to, the far eye narrows and the near cheek widens
    const lk = f.look || 0; const tx = lk * hr * 0.3;
    for (const sd of [-1, 1]) {
      const far = lk !== 0 && sd === Math.sign(lk) ? 1 - 0.28 * Math.abs(lk) : 1 + 0.08 * Math.abs(lk); const rx = hr * 0.155 * far; const ry = hr * 0.195;
      const x = cx + tx + sd * ex * (lk !== 0 && sd === Math.sign(lk) ? 1 - 0.22 * Math.abs(lk) : 1 + 0.05 * Math.abs(lk));
      if (f.eyes === 'blink') { c.lineWidth = lwb * 1.3; c.beginPath(); c.arc(x, ey, rx * 0.9, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); } else {
        const ox = f.eyes === 'upleft' ? -rx * 0.35 : 0; const oy = f.eyes === 'upleft' ? -ry * 0.3 : f.eyes === 'down' ? ry * 0.35 : 0;
        c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, 7); c.fill();
        c.fillStyle = C.paper; c.beginPath(); c.arc(x + rx * 0.3 + ox * 0.4, ey - ry * 0.35 + oy * 0.4, rx * 0.34, 0, 7); c.fill(); c.fillStyle = C.night;
      }
      // brows
      c.lineWidth = lwb * 1.2; c.beginPath(); const by = ey - ry * 1.55 - (f.brow === 1 ? ry * 0.3 : 0);
      if (f.brow === 2) { c.moveTo(x - sd * rx * 1.4, by + ry * 0.2); c.lineTo(x + sd * rx * 1.2, by - ry * 0.35); } else if (f.brow === 3) { c.moveTo(x - sd * rx * 1.3, by - ry * 0.25); c.lineTo(x + sd * rx * 1.2, by + ry * 0.2); } else { c.moveTo(x - rx * 1.2, by + ry * 0.1); c.quadraticCurveTo(x, by - ry * 0.3, x + rx * 1.2, by + ry * 0.1); }
      c.stroke();
    }
    // nose: one curved gouge
    { const ry = hr * 0.195; const nx = cx + tx * 1.35; c.lineWidth = lwb * 1.1; c.beginPath(); c.moveTo(nx + hr * 0.04, ey + ry * 1.0); c.quadraticCurveTo(nx + hr * 0.16 + (lk ? lk * hr * 0.12 : 0), ey + ry * 1.9, nx - hr * 0.02, ey + ry * 2.0); c.stroke(); }
    // mouth
    const my = headCy + hr * 0.58; const mw = hr * 0.3 * (1 - 0.16 * Math.abs(lk)); const cx0 = cx; { const cxm = cx0 + tx * 1.1; c.save(); c.translate(cxm - cx0, 0); }
    c.lineWidth = lwb * 1.3;
    if (f.mouth === 'smile') { c.beginPath(); c.moveTo(cx - mw, my - hr * 0.04); c.quadraticCurveTo(cx, my + hr * 0.2, cx + mw, my - hr * 0.04); c.stroke(); }
    else if (f.mouth === 'grin') { c.beginPath(); c.moveTo(cx - mw * 1.15, my - hr * 0.06); c.quadraticCurveTo(cx, my + hr * 0.38, cx + mw * 1.15, my - hr * 0.06); c.closePath(); c.fill(); c.fillStyle = C.paper; c.fillRect(cx - mw * 0.8, my - hr * 0.02, mw * 1.6, hr * 0.07); c.fillStyle = C.night; }
    else if (f.mouth === 'open') { c.beginPath(); c.ellipse(cx, my + hr * 0.04, mw * 0.55, hr * 0.15, 0, 0, 7); c.fill(); c.fillStyle = C.rust; c.beginPath(); c.ellipse(cx, my + hr * 0.1, mw * 0.35, hr * 0.06, 0, 0, 7); c.fill(); c.fillStyle = C.night; }
    else if (f.mouth === 'flat') { c.beginPath(); c.moveTo(cx - mw * 0.7, my + hr * 0.05); c.quadraticCurveTo(cx, my + hr * 0.1, cx + mw * 0.7, my + hr * 0.02); c.stroke(); }
    else if (f.mouth === 'sorry') { c.beginPath(); c.moveTo(cx - mw * 0.8, my + hr * 0.12); c.quadraticCurveTo(cx, my - hr * 0.08, cx + mw * 0.8, my + hr * 0.12); c.stroke(); }
    else { c.beginPath(); c.ellipse(cx, my + hr * 0.05, mw * 0.28, hr * 0.12, 0, 0, 7); c.fill(); }
    c.restore();
    // hair gouges and the hat's grain
    const r = rng(9); c.fillStyle = C.night;
    for (let i = 0; i < 6; i++) gouge(c, cx - hr * 0.7 + i * hr * 0.28, headCy - hr * 0.82 + r() * hr * 0.2, hr * 0.38, 1.5 + (i - 3) * 0.15, hr * 0.07, { seed: 2 + i });
    if (spec.stubble) for (let i = 0; i < 22; i++) { c.fillRect(cx - hr * 0.6 + r() * hr * 1.2, headCy + hr * 0.5 + r() * hr * 0.4, 1.6, 1.6); }
    if (spec.hat) for (let i = 0; i < 4; i++) gouge(c, cx - hr * 0.5 + i * hr * 0.34, headTop - H * 0.02, H * 0.045, 1.45, H * 0.011, { seed: 4 + i });
  }, { reg: 2, speckle: false });
  P.plate((c) => {
    c.fillStyle = C.paper; c.strokeStyle = C.paper; c.lineWidth = Math.max(1.2, H * 0.005);
    if (spec.hat === 'wide' || spec.hat === 'straw') { c.setLineDash([H * 0.015, H * 0.012]); c.beginPath(); c.ellipse(cx, brimY + H * 0.004, H * 0.27, H * 0.033, 0, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
    // hair shine, a short paper gouge
    c.setLineDash([]); gouge(c, cx - hr * 0.42, headCy - hr * 0.85, hr * 0.5, 0.3, hr * 0.07, { seed: 3 });
  }, { reg: 3, speckle: false });
}

/** The ponytail (or nothing): its own sprite so that it can swing about the tie. */
export function ponySprite(id, H = 300, dpr = dprNow()) {
  const spec = T[id]; if (spec.style !== 'ponytail') return null; const hw = spec.hw * H;
  const w = Math.ceil(hw * 0.62); const h = Math.ceil(hw * 1.7);
  return sprite(`pony:${id}`, w, h, (P) => {
    const hair = spec.hair; const lw = Math.max(1.5, H * 0.0085);
    const shape = polyPath([[w * 0.2, h * 0.04], [w * 0.62, h * 0.0], [w * 0.92, h * 0.28], [w * 0.88, h * 0.7], [w * 0.55, h * 0.97], [w * 0.4, h * 0.7], [w * 0.28, h * 0.4], [w * 0.1, h * 0.2]], { amp: 1.4, seed: 8 });
    P.plate((c) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineWidth = lw * 2; c.lineJoin = 'round'; c.stroke(shape); c.fill(shape); }, { reg: 0, speckle: false });
    P.plate((c) => { c.fillStyle = hair; c.fill(shape); c.fillStyle = C.turq; c.beginPath(); c.roundRect(w * 0.06, h * 0.02, w * 0.38, h * 0.12, 3); c.fill(); }, { reg: 1 });
    P.plate((c) => { c.fillStyle = C.night; for (let i = 0; i < 4; i++) gouge(c, w * (0.3 + i * 0.13), h * (0.22 + i * 0.03), h * 0.5, 1.6, w * 0.07, { seed: 2 + i }); c.fillStyle = C.dust; gouge(c, w * 0.45, h * 0.25, h * 0.3, 1.5, w * 0.06, { seed: 9 }); }, { reg: 2, speckle: false });
  }, { dpr, seed: hashStr(id) + 2, regScale: H / 330 });
}

/**
 * A puppet in the DOM: pony, body and head canvases in one box (0.92H x H). Pose and face are swapped by redrawing a cached sprite,
 * idle motion is CSS (breathing, sway), blinking is a timer owned by the caller (see ui/puppets.js).
 */
export function makePuppet(id, H, { pose = 'idle', face = 'idle' } = {}) {
  const spec = T[id]; const L = layout(spec, H); const dpr = dprNow();
  const el = document.createElement('div'); el.className = `pup pup-${id}`; el.style.cssText = `width:${L.W}px;height:${H}px;`;
  const mk = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.width = Math.ceil(L.W * dpr); c.height = Math.ceil(H * dpr); c.style.width = `${L.W}px`; c.style.height = `${H}px`; el.appendChild(c); return c; };
  const draw = (cv, src, dx = 0, dy = 0) => { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(src, dx * dpr, dy * dpr); };
  let pony = null; if (spec.style === 'ponytail') { pony = document.createElement('div'); pony.className = 'pup-pony'; const ps = ponySprite(id, H, dpr); const pc = document.createElement('canvas'); pc.width = ps.width; pc.height = ps.height; pc.style.width = `${ps.width / dpr}px`; pc.style.height = `${ps.height / dpr}px`; pc.getContext('2d').drawImage(ps, 0, 0); pony.appendChild(pc); pony.style.cssText = `left:${L.cx + L.hw * 0.34}px;top:${L.headTop + L.hw * 0.05}px;width:${ps.width / dpr}px;height:${ps.height / dpr}px;transform-origin:20% 10%;`; el.appendChild(pony); }
  const body = mk('pup-body'); const headWrap = document.createElement('div'); headWrap.className = 'pup-head'; headWrap.style.cssText = `transform-origin:${L.cx}px ${L.headTop + L.hw}px;`; el.appendChild(headWrap);
  const head = document.createElement('canvas'); head.className = 'pup-headc'; head.width = Math.ceil(L.W * dpr); head.height = Math.ceil((L.ys + H * 0.16) * dpr); head.style.width = `${L.W}px`; head.style.height = `${L.ys + H * 0.16}px`; headWrap.appendChild(head);
  const state = { pose, face, look: 0 };
  const api = {
    el, spec, H, L,
    setPose(p) { if (!POSES[p]) p = 'idle'; state.pose = p; draw(body, bodySprite(id, p, H, dpr)); el.dataset.pose = p; },
    setFace(f) { if (!FACES[f]) f = 'idle'; state.face = f; draw(head, headSprite(id, f, H, dpr, state.look)); },
    /** Turn the face a quarter toward -1 (her left on the screen) or +1; 0 looks straight out. */
    setLook(l) { state.look = l > 0 ? 0.9 : l < 0 ? -0.9 : 0; draw(head, headSprite(id, state.face, H, dpr, state.look)); },
    get pose() { return state.pose; }, get face() { return state.face; },
  };
  api.setPose(pose); api.setFace(face);
  return api;
}
export { MOUTH };
