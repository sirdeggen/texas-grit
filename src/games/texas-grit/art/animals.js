// The ranch animals, carved in profile facing right (flip with CSS). Each has idle, glad and worried poses.
import { C, sprite, hashStr, dprNow, blob, blobPoints, wobble, polyPath, gouge, rng, layered, limbPath } from './ink.js';

export const ANIMALS = { biscuit: { h: 0.1, asp: 1.5 }, pickle: { h: 0.3, asp: 1.35 }, pearl: { h: 0.16, asp: 1.3 }, hen: { h: 0.07, asp: 1.2 }, button: { h: 0.18, asp: 1.35 } };
const B = (cx, cy, rx, ry, seed = 1, amp = 0.04) => wobble(blobPoints(cx, cy, rx, ry, { seed, n: 14, amp }), { amp: 1.2, step: 10, seed });

/** Returns a canvas for `id` at pixel height h (the figure's own height including legs). */
export function animalSprite(id, h, pose = 'idle', dpr = dprNow()) {
  const a = ANIMALS[id]; const w = Math.ceil(h * a.asp);
  return sprite(`animal:${id}:${pose}`, w, Math.ceil(h), (P) => DRAW[id](P, w, h, pose), { dpr, seed: hashStr(id), regScale: h / 300 });
}
export function animalEl(id, h, pose = 'idle') {
  const a = ANIMALS[id]; const w = Math.ceil(h * a.asp); const dpr = dprNow(); const src = animalSprite(id, h, pose, dpr);
  const el = document.createElement('div'); el.className = `ani ani-${id}`; el.style.cssText = `position:absolute;width:${w}px;height:${h}px;pointer-events:none;`;
  const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.style.cssText = `width:${w}px;height:${h}px;display:block;`; cv.getContext('2d').drawImage(src, 0, 0); el.appendChild(cv);
  el.setPose = (p) => { const s = animalSprite(id, h, p, dpr); const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(s, 0, 0); el.dataset.pose = p; };
  el.dataset.pose = pose; el.w = w; el.h = h; return el;
}

const DRAW = {
  pickle(P, w, h, pose) {
    const S = []; const add = (c, p, key = true) => S.push({ c, p, key }); const lw = Math.max(1.6, h * 0.009); const worried = pose === 'worried'; const glad = pose === 'glad';
    const by = h * 0.5; const hx = w * (worried ? 0.86 : 0.84); const hy = worried ? h * 0.4 : glad ? h * 0.16 : h * 0.22;
    // legs with a bend: far pair first (darker), then the near pair; the hind leg has a hock, the fore leg a knee
    const hoof = (x, y, sd = 1) => add(C.night, polyPath([[x - h * 0.036, y - h * 0.02], [x + h * 0.036, y - h * 0.02], [x + h * 0.052 * sd, y + h * 0.075], [x - h * 0.05, y + h * 0.075]], { amp: 0.4, seed: 2 }));
    const hind = (x, near) => { const c0 = near ? C.dust : C.rust; add(c0, limbPath(x + w * 0.02, by + h * 0.02, x - w * 0.03, by + h * 0.3, h * 0.14, h * 0.07, 3 + x)); add(c0, limbPath(x - w * 0.03, by + h * 0.3, x + w * 0.0, h * 0.9, h * 0.065, h * 0.045, 4 + x)); hoof(x + w * 0.0, h * 0.9); };
    const fore = (x, near, bend) => { const c0 = near ? C.dust : C.rust; add(c0, limbPath(x, by + h * 0.04, x + w * bend, by + h * 0.3, h * 0.1, h * 0.06, 5 + x)); add(c0, limbPath(x + w * bend, by + h * 0.3, x + w * bend * 0.4, h * 0.9, h * 0.058, h * 0.042, 6 + x)); hoof(x + w * bend * 0.4, h * 0.9); };
    hind(w * 0.25, false); fore(w * 0.6, false, 0.025); hind(w * 0.34, true); fore(w * 0.67, true, -0.012);
    // tail: a dark tuft that hangs from the croup
    add(C.night, polyPath([[w * 0.2, by - h * 0.14], [w * 0.1, by + h * 0.02], [w * 0.1, by + h * 0.24], [w * 0.15, by + h * 0.2], [w * 0.17, by + h * 0.02], [w * 0.22, by - h * 0.06]], { amp: 0.8, seed: 5 }));
    // barrel, a big rounded haunch and a high shoulder, so the body has a back end and a front end
    add(C.dust, B(w * 0.44, by, w * 0.28, h * 0.17, 2, 0.02));
    add(C.dust, B(w * 0.31, by + h * 0.015, w * 0.14, h * 0.2, 12, 0.02));
    add(C.dust, B(w * 0.6, by - h * 0.01, w * 0.11, h * 0.19, 13, 0.02));
    add(C.paper, polyPath([[w * 0.32, by + h * 0.13], [w * 0.5, by + h * 0.16], [w * 0.62, by + h * 0.13], [w * 0.5, by + h * 0.19], [w * 0.36, by + h * 0.19]], { amp: 0.5, seed: 14 }), false);
    add(C.dust, polyPath([[w * 0.58, by - h * 0.16], [w * 0.72, by - h * 0.12], [hx + w * 0.03, hy + h * 0.14], [hx - w * 0.1, hy + h * 0.02]], { amp: 1.2, seed: 7 }));
    // a short standing mane along the crest of the neck
    add(C.night, polyPath([[w * 0.57, by - h * 0.2], [w * 0.6, by - h * 0.25], [w * 0.64, by - h * 0.2], [w * 0.68, by - h * 0.25], [w * 0.7, by - h * 0.18], [hx - w * 0.07, hy - h * 0.04], [hx - w * 0.1, hy - h * 0.09], [w * 0.64, by - h * 0.16]], { amp: 0.6, seed: 15 }), false);
    // the head: a long, deep wedge with a pale muzzle
    add(C.dust, polyPath([[hx - w * 0.07, hy - h * 0.06], [hx + w * 0.03, hy - h * 0.1], [hx + w * 0.15, hy + h * 0.1], [hx + w * 0.14, hy + h * 0.2], [hx + w * 0.02, hy + h * 0.18], [hx - w * 0.07, hy + h * 0.08]], { amp: 0.9, seed: 8 }));
    add(C.paper, B(hx + w * 0.115, hy + h * 0.15, w * 0.045, h * 0.055, 6, 0.04), false);
    add(C.rust, polyPath([[hx + w * 0.05, hy + h * 0.09], [hx + w * 0.09, hy + h * 0.09], [hx + w * 0.09, hy + h * 0.2], [hx + w * 0.05, hy + h * 0.19]], { amp: 0.4, seed: 12 }), false);
    // two big leaf-shaped ears with rust insides
    const eo = worried ? 0.55 : glad ? -0.05 : 0.15;
    const ear = (x, tipx, rot) => { add(C.dust, polyPath([[x - w * 0.025, hy - h * 0.06], [tipx - w * 0.04, hy - h * (0.24 - eo * 0.18) + rot], [tipx + w * 0.02, hy - h * (0.27 - eo * 0.18) + rot], [x + w * 0.035, hy - h * 0.07]], { amp: 0.5, seed: 9 })); add(C.rust, polyPath([[x - w * 0.005, hy - h * 0.075], [tipx - w * 0.018, hy - h * (0.21 - eo * 0.15) + rot], [tipx + w * 0.008, hy - h * (0.23 - eo * 0.15) + rot], [x + w * 0.02, hy - h * 0.08]], { amp: 0.4, seed: 10 }), false); };
    ear(hx - w * 0.03, hx - w * 0.09 - eo * w * 0.05, 0); ear(hx + w * 0.015, hx + w * 0.0 - eo * w * 0.03, h * 0.01);
    add(C.night, polyPath([[w * 0.62, by - h * 0.18], [w * 0.7, by - h * 0.15], [hx - w * 0.06, hy - h * 0.04], [hx - w * 0.1, hy - h * 0.09], [w * 0.64, by - h * 0.22]], { amp: 0.7, seed: 11 }), false);
    layered(P, S, { lw, shadeFrom: w * 0.55, detail: (c) => {
      c.beginPath(); c.arc(hx + w * 0.045, hy + h * 0.045, h * 0.02, 0, 7); c.fill(); c.beginPath(); c.arc(hx + w * 0.13, hy + h * 0.14, h * 0.01, 0, 7); c.fill(); c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + w * 0.07, hy + h * 0.19); c.quadraticCurveTo(hx + w * 0.1, hy + h * 0.2, hx + w * 0.13, hy + h * 0.185); c.stroke();
      const r = rng(4); for (let i = 0; i < 14; i++) gouge(c, w * (0.22 + r() * 0.44), by - h * 0.14 + r() * h * 0.26, h * 0.07, 0.4 + r() * 0.4, h * 0.012, { seed: i }); }, light: (c) => { gouge(c, w * 0.3, by - h * 0.16, h * 0.2, 0.05, h * 0.016, { seed: 3 }); } });
  },
  pearl(P, w, h, pose) {
    const S = []; const add = (c, p, key = true) => S.push({ c, p, key }); const lw = Math.max(1.5, h * 0.011); const worried = pose === 'worried'; const glad = pose === 'glad';
    const by = h * 0.55; const bx = w * 0.45;
    for (const fx of [0.28, 0.36, 0.58, 0.66]) { const x = w * fx; add(C.paper, limbPath(x, by + h * 0.06, x, h * 0.93, h * 0.075, h * 0.045, 2 + fx * 7)); add(C.night, polyPath([[x - h * 0.03, h * 0.9], [x + h * 0.03, h * 0.9], [x + h * 0.04, h], [x - h * 0.04, h]], { amp: 0.4, seed: 3 })); }
    add(C.paper, B(bx, by, w * 0.28, h * 0.2, 3, 0.025));
    add(C.ochre, B(bx + w * 0.02, by - h * 0.02, w * 0.12, h * 0.1, 4, 0.06), false);
    add(C.paper, polyPath([[w * 0.2, by - h * 0.1], [w * 0.1, by - h * 0.22], [w * 0.15, by - h * 0.08]], { amp: 0.5, seed: 4 }));
    const nx = w * 0.68; const hx = w * 0.82; const hy = worried ? h * 0.52 : (glad ? h * 0.2 : h * 0.3);
    add(C.paper, polyPath([[nx - w * 0.05, by - h * 0.13], [nx + w * 0.06, by - h * 0.1], [hx + w * 0.02, hy + h * 0.1], [hx - w * 0.07, hy]], { amp: 1, seed: 6 }));
    add(C.paper, B(hx, hy + h * 0.02, w * 0.085, h * 0.08, 7, 0.03));
    add(C.paper, B(hx + w * 0.07, hy + h * 0.07, w * 0.045, h * 0.04, 8, 0.04));
    add(C.paper, polyPath([[hx - w * 0.06, hy + h * 0.1], [hx + w * 0.02, hy + h * 0.12], [hx - w * 0.01, hy + h * 0.22]], { amp: 0.5, seed: 9 }));
    add(C.night, polyPath([[hx - w * 0.03, hy - h * 0.06], [hx - w * 0.07, hy - h * 0.2], [hx - w * 0.015, hy - h * 0.2], [hx + w * 0.01, hy - h * 0.07]], { amp: 0.4, seed: 10 }));
    add(C.paper, polyPath([[hx - w * 0.1, hy - h * 0.01], [hx - w * 0.2, hy + h * (worried ? 0.1 : 0.0)], [hx - w * 0.09, hy + h * 0.045]], { amp: 0.5, seed: 11 }));
    add(C.turq, polyPath([[nx + w * 0.03, by - h * 0.13], [nx + w * 0.08, by - h * 0.1], [nx + w * 0.095, by - h * 0.03], [nx + w * 0.045, by - h * 0.05]], { amp: 0.5, seed: 12 }), false);
    add(C.gold, B(nx + w * 0.07, by - h * 0.0, h * 0.025, h * 0.025, 5), true);
    layered(P, S, { lw, shadeFrom: w * 0.56, detail: (c) => {
      c.fillRect(hx - w * 0.004, hy - h * 0.012, w * 0.026, h * 0.022); c.beginPath(); c.arc(hx + w * 0.113, hy + h * 0.065, h * 0.009, 0, 7); c.fill(); c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + w * 0.06, hy + h * 0.09); c.lineTo(hx + w * 0.1, hy + h * 0.083); c.stroke();
      const r = rng(2); for (let i = 0; i < 9; i++) gouge(c, w * (0.2 + r() * 0.5), by - h * 0.12 + r() * h * 0.2, h * 0.07, 1.4 + r() * 0.5, h * 0.012, { seed: i }); }, light: () => {} });
  },
  button(P, w, h, pose) {
    const S = []; const add = (c, p, key = true) => S.push({ c, p, key }); const lw = Math.max(1.6, h * 0.01); const worried = pose === 'worried'; const glad = pose === 'glad';
    const by = h * 0.52; const bx = w * 0.45;
    for (const fx of [0.28, 0.35, 0.6, 0.67]) { const x = w * fx; add(C.rust, limbPath(x, by + h * 0.06, x, h * 0.93, h * 0.085, h * 0.05, 2 + fx * 7)); add(C.night, polyPath([[x - h * 0.035, h * 0.9], [x + h * 0.035, h * 0.9], [x + h * 0.045, h], [x - h * 0.045, h]], { amp: 0.4, seed: 3 })); }
    add(C.rust, B(bx, by, w * 0.3, h * 0.2, 3, 0.02));
    add(C.paper, B(bx - w * 0.05, by - h * 0.02, w * 0.11, h * 0.11, 4, 0.08), false); add(C.paper, B(bx + w * 0.14, by + h * 0.05, w * 0.07, h * 0.07, 5, 0.08), false);
    add(C.night, polyPath([[w * 0.16, by - h * 0.08], [w * 0.1, by + h * 0.18], [w * 0.14, by + h * 0.18], [w * 0.2, by - h * 0.02]], { amp: 0.6, seed: 5 }));
    const hx = w * 0.83; const hy = worried ? h * 0.55 : (glad ? h * 0.2 : h * 0.3); const nx = w * 0.68;
    add(C.rust, polyPath([[nx - w * 0.05, by - h * 0.14], [nx + w * 0.06, by - h * 0.1], [hx + w * 0.02, hy + h * 0.1], [hx - w * 0.08, hy]], { amp: 1, seed: 6 }));
    add(C.rust, B(hx, hy + h * 0.02, w * 0.09, h * 0.085, 7, 0.03)); add(C.paper, B(hx + w * 0.07, hy + h * 0.07, w * 0.05, h * 0.045, 8, 0.04));
    add(C.rust, polyPath([[hx - w * 0.11, hy - h * 0.03], [hx - w * 0.23, hy + h * (worried ? 0.1 : 0.02)], [hx - w * 0.1, hy + h * 0.04]], { amp: 0.5, seed: 9 }));
    // horns: short, curved, ochre tips
    add(C.paper, polyPath([[hx - w * 0.04, hy - h * 0.07], [hx - w * 0.11, hy - h * 0.17], [hx - w * 0.07, hy - h * 0.23], [hx - w * 0.03, hy - h * 0.17], [hx - w * 0.02, hy - h * 0.07]], { amp: 0.4, seed: 10 }));
    add(C.ochre, polyPath([[hx - w * 0.095, hy - h * 0.19], [hx - w * 0.07, hy - h * 0.23], [hx - w * 0.055, hy - h * 0.2], [hx - w * 0.08, hy - h * 0.17]], { amp: 0.3, seed: 11 }), false);
    layered(P, S, { lw, shadeFrom: w * 0.56, detail: (c) => {
      c.beginPath(); c.ellipse(hx + w * 0.012, hy - h * 0.003, h * 0.02, h * 0.025, 0, 0, 7); c.fill(); c.beginPath(); c.arc(hx + w * 0.115, hy + h * 0.06, h * 0.01, 0, 7); c.fill();
      c.fillStyle = C.paper; c.beginPath(); c.arc(hx + w * 0.018, hy - h * 0.012, h * 0.007, 0, 7); c.fill(); c.fillStyle = C.night;
      const r = rng(6); for (let i = 0; i < 10; i++) gouge(c, w * (0.22 + r() * 0.5), by - h * 0.12 + r() * h * 0.22, h * 0.07, 0.5 + r() * 0.5, h * 0.012, { seed: i }); }, light: () => {} });
  },
  biscuit(P, w, h, pose) {
    const S = []; const add = (c, p, key = true) => S.push({ c, p, key }); const lw = Math.max(1.4, h * 0.016);
    if (pose === 'sleep') {
      add(C.ember, B(w * 0.5, h * 0.66, w * 0.42, h * 0.3, 2, 0.03)); add(C.ember, B(w * 0.76, h * 0.62, h * 0.2, h * 0.2, 3, 0.04)); add(C.paper, B(w * 0.8, h * 0.68, h * 0.09, h * 0.08, 4, 0.05), false);
      add(C.rust, polyPath([[w * 0.72, h * 0.46], [w * 0.7, h * 0.22], [w * 0.8, h * 0.4]], { amp: 0.5, seed: 5 }));
      layered(P, S, { lw, detail: (c) => { c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.arc(w * 0.78, h * 0.61, h * 0.04, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); const r = rng(2); for (let i = 0; i < 8; i++) gouge(c, w * (0.2 + r() * 0.5), h * (0.5 + r() * 0.25), h * 0.1, 0.3 + r() * 0.5, h * 0.02, { seed: i }); } });
      return;
    }
    const sit = pose === 'sit' || pose === 'glad' || pose === 'worried';
    add(C.ember, B(w * 0.42, h * 0.6, w * 0.26, h * 0.24, 2, 0.03));
    if (pose === 'trot' || pose === 'idle') { add(C.dust, limbPath(w * 0.26, h * 0.72, w * 0.18, h * 0.96, h * 0.12, h * 0.07, 3)); add(C.dust, limbPath(w * 0.36, h * 0.72, w * 0.42, h * 0.97, h * 0.12, h * 0.07, 5)); add(C.dust, limbPath(w * 0.56, h * 0.7, w * 0.66, h * 0.8, h * 0.1, h * 0.07, 4)); add(C.dust, limbPath(w * 0.66, h * 0.8, w * 0.7, h * 0.7, h * 0.07, h * 0.06, 6)); add(C.dust, limbPath(w * 0.5, h * 0.7, w * 0.5, h * 0.97, h * 0.1, h * 0.07, 7)); } else { add(C.dust, B(w * 0.3, h * 0.84, w * 0.13, h * 0.13, 3, 0.03)); add(C.dust, polyPath([[w * 0.26, h * 0.93], [w * 0.46, h * 0.93], [w * 0.47, h * 0.99], [w * 0.25, h * 0.99]], { amp: 0.4, seed: 4 })); add(C.dust, limbPath(w * 0.56, h * 0.68, w * 0.58, h * 0.97, h * 0.11, h * 0.08, 5)); add(C.dust, limbPath(w * 0.65, h * 0.68, w * 0.67, h * 0.97, h * 0.11, h * 0.08, 6)); }
    add(C.ember, polyPath([[w * 0.2, h * 0.7], [w * 0.05, h * 0.52], [w * 0.1, h * 0.46], [w * 0.28, h * 0.62]], { amp: 0.6, seed: 5 }));
    const hx = w * 0.72; const hy = h * 0.32; const up = pose === 'glad' ? -h * 0.03 : 0;
    add(C.ember, polyPath([[w * 0.5, h * 0.5], [w * 0.62, h * 0.46], [hx + w * 0.02, hy + h * 0.14], [hx - w * 0.08, hy + h * 0.16]], { amp: 0.8, seed: 6 }));
    add(C.ember, B(hx, hy + up, w * 0.14, h * 0.2, 7, 0.03)); add(C.paper, B(hx + w * 0.09, hy + h * 0.08 + up, w * 0.07, h * 0.08, 8, 0.05), false);
    const ear = pose === 'worried' ? 0.7 : 0;
    add(C.rust, polyPath([[hx - w * 0.1, hy - h * 0.02 + up], [hx - w * 0.14 - ear * w * 0.06, hy - h * 0.3 + ear * h * 0.2 + up], [hx - w * 0.01, hy - h * 0.12 + up]], { amp: 0.5, seed: 9 }));
    add(C.rust, polyPath([[hx + w * 0.0, hy - h * 0.1 + up], [hx + w * 0.07, hy - h * 0.34 + up + ear * h * 0.2], [hx + w * 0.12, hy - h * 0.08 + up]], { amp: 0.5, seed: 10 }));
    layered(P, S, { lw, shadeFrom: w * 0.5, detail: (c) => { c.beginPath(); c.arc(hx + w * 0.045, hy - h * 0.02 + up, h * 0.028, 0, 7); c.fill(); c.beginPath(); c.ellipse(hx + w * 0.155, hy + h * 0.05 + up, h * 0.03, h * 0.022, 0, 0, 7); c.fill(); const r = rng(3); c.fillStyle = C.rust; for (let i = 0; i < 16; i++) c.fillRect(w * (0.25 + r() * 0.3), h * (0.5 + r() * 0.2), 2.4, 2.4); }, light: (c) => { c.beginPath(); c.arc(hx + w * 0.055, hy - h * 0.03 + up, h * 0.009, 0, 7); c.fill(); } });
  },
  hen(P, w, h, pose) {
    const S = []; const add = (c, p, key = true) => S.push({ c, p, key }); const lw = Math.max(1.3, h * 0.016); const col = pose === 'rust' ? C.rust : pose === 'speck' ? C.dust : C.orange;
    add(C.ochre, limbPath(w * 0.46, h * 0.75, w * 0.44, h * 0.97, h * 0.05, h * 0.04, 2)); add(C.ochre, limbPath(w * 0.56, h * 0.75, w * 0.58, h * 0.97, h * 0.05, h * 0.04, 3));
    add(col, B(w * 0.5, h * 0.58, w * 0.3, h * 0.3, 2, 0.03));
    add(col, polyPath([[w * 0.24, h * 0.5], [w * 0.1, h * 0.25], [w * 0.2, h * 0.2], [w * 0.34, h * 0.45]], { amp: 0.5, seed: 4 }));
    add(col, B(w * 0.74, h * 0.34, w * 0.13, h * 0.19, 3, 0.03)); add(C.ember, polyPath([[w * 0.68, h * 0.2], [w * 0.72, h * 0.07], [w * 0.76, h * 0.17], [w * 0.8, h * 0.08], [w * 0.82, h * 0.2]], { amp: 0.3, seed: 6 }));
    add(C.ochre, polyPath([[w * 0.85, h * 0.3], [w * 0.97, h * 0.35], [w * 0.85, h * 0.4]], { amp: 0.2, seed: 7 })); add(C.ember, B(w * 0.82, h * 0.46, w * 0.03, h * 0.06, 8));
    layered(P, S, { lw, shadeFrom: w * 0.55, detail: (c) => { c.beginPath(); c.arc(w * 0.77, h * 0.31, h * 0.028, 0, 7); c.fill(); c.lineWidth = lw; c.beginPath(); c.arc(w * 0.46, h * 0.58, w * 0.14, 0.2 * Math.PI, 1.1 * Math.PI); c.stroke(); if (pose === 'speck') { const r = rng(3); c.fillStyle = C.paper; for (let i = 0; i < 12; i++) c.fillRect(w * (0.3 + r() * 0.4), h * (0.4 + r() * 0.3), 2.2, 2.2); } } });
  },
};
export const DRAW_ANIMALS = DRAW;
