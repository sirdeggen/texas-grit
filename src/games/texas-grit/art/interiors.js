// Rooms: the notebook on the Rust table, and the Print Shop.
import { C, rng, wobble, blob, blobPoints, polyPath, gouge, starPath, yieldFrame } from './ink.js';
import { HOURS, skyBands, sunDisc, cloud, mesa, hills } from './world.js';
import { newScenePrint } from './scenes.js';

const TAU = Math.PI * 2;
export async function drawInterior(spec) {
  const { W, H, dpr, name } = spec; const P = newScenePrint(W, H, name === 'notes' ? 81 : 82, dpr); const { dw, dh } = P.v;
  if (name === 'notes') {
    // the table: Rust planks, a lamp-lit notebook with an Ochre edge and a Night ink binding
    P.plate((c, T) => { c.fillStyle = C.rust; c.fillRect(-60, -60, dw + 120, dh + 120); T.cut((g) => { const r = rng(4); for (let i = 0; i < 60; i++) gouge(g, r() * dw, r() * dh, 80 + r() * 160, 0.01 + (r() - 0.5) * 0.04, 3, { seed: i, bend: 0.01 }); for (let y = 130; y < dh; y += 150) { g.fillStyle = '#000'; g.fillRect(-60, y, dw + 120, 3); } }); }, { speckle: true });
    P.plate((c, T) => { c.fillStyle = C.night; c.fill(polyPath([[dw * 0.04 + 8, dh * 0.1 + 10], [dw * 0.96 + 8, dh * 0.1 + 10], [dw * 0.96 + 8, dh * 0.9 + 10], [dw * 0.04 + 8, dh * 0.9 + 10]], { amp: 1.4, seed: 3 })); c.fillStyle = C.ochre; c.fill(polyPath([[dw * 0.04, dh * 0.1], [dw * 0.96, dh * 0.1], [dw * 0.96, dh * 0.9], [dw * 0.04, dh * 0.9]], { amp: 1.6, seed: 4 })); c.fillStyle = C.paper; c.fill(polyPath([[dw * 0.055, dh * 0.12], [dw * 0.495, dh * 0.12], [dw * 0.495, dh * 0.88], [dw * 0.055, dh * 0.88]], { amp: 1.4, seed: 5 })); c.fill(polyPath([[dw * 0.505, dh * 0.12], [dw * 0.945, dh * 0.12], [dw * 0.945, dh * 0.88], [dw * 0.505, dh * 0.88]], { amp: 1.4, seed: 6 })); c.fillStyle = C.night; c.fillRect(dw * 0.495, dh * 0.1, dw * 0.01, dh * 0.8);
      T.cut((g) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 20; i++) gouge(g, dw * (0.07 + k * 0.45) + (i % 4) * 30, dh * 0.14 + i * 34, dw * 0.1, 0.01, 2, { seed: i + k * 20, bend: 0.01 }); }); }, { speckle: true });
    P.plate((c) => { c.fillStyle = C.blue; for (let i = 0; i < 7; i++) blob(c, dw * 0.9 + (i % 2) * 5, dh * 0.2 + i * 16, 7, 6, { seed: i }); c.fillStyle = C.sage; c.fillRect(dw * 0.9 - 2, dh * 0.2 + 100, 4, 60); c.fillStyle = C.night; c.beginPath(); c.moveTo(dw * 0.09, dh * 0.84); c.quadraticCurveTo(dw * 0.12, dh * 0.7, dw * 0.1, dh * 0.62); c.quadraticCurveTo(dw * 0.14, dh * 0.72, dw * 0.09, dh * 0.84); c.fill(); }, { speckle: false });
    P.finish(); return { bg: P.cv, over: null };
  }
  // the Print Shop
  const hr = HOURS.golden; const win = { x: dw * 0.03, y: dh * 0.06, w: dw * 0.22, h: dh * 0.3 };
  P.plate((c, T) => { c.fillStyle = C.teal; c.fillRect(-60, -60, dw + 120, dh * 0.76); c.fillStyle = '#0B5A5E'; for (let x = -60; x < dw + 60; x += 64) c.fillRect(x, -60, 4, dh * 0.76 + 60); T.cut((g) => { const r = rng(3); for (let i = 0; i < 50; i++) gouge(g, r() * dw, r() * dh * 0.7, 60 + r() * 90, Math.PI / 2, 2.6, { seed: i, bend: 0.01 }); }); }, { speckle: true });
  P.plate((c, T) => { // the window and its golden-hour sky
    c.fillStyle = C.night; c.fillRect(win.x - 10, win.y - 10, win.w + 20, win.h + 20); const bands = hr.bands; const bh = win.h / 7; bands.forEach((b, i) => { c.fillStyle = b; c.fillRect(win.x, win.y + i * bh, win.w, bh + 1); }); c.fillStyle = C.gold; c.beginPath(); c.arc(win.x + win.w * 0.7, win.y + win.h * 0.82, win.h * 0.14, 0, TAU); c.fill(); c.fillStyle = C.night; c.fillRect(win.x + win.w / 2 - 4, win.y, 8, win.h); c.fillRect(win.x, win.y + win.h / 2 - 4, win.w, 8); }, { speckle: false });
  P.plate((c, T) => { // the shelf of ink tins
    c.fillStyle = C.night; c.fillRect(dw * 0.32, dh * 0.32, dw * 0.4, 16); c.fillStyle = C.ochre; c.fillRect(dw * 0.32, dh * 0.32 - 3, dw * 0.4, 12); const tins = [C.orange, C.turq, C.ochre, C.indigo, C.night]; tins.forEach((t, i) => { const x = dw * 0.34 + i * dw * 0.075; c.fillStyle = C.night; c.fillRect(x - 3, dh * 0.32 - 62, 56, 62); c.fillStyle = C.paper; c.fillRect(x, dh * 0.32 - 58, 50, 20); c.fillStyle = t; c.fillRect(x, dh * 0.32 - 38, 50, 36); c.fillStyle = C.night; c.fillRect(x - 3, dh * 0.32 - 66, 56, 8); }); }, { speckle: false });
  P.plate((c, T) => { // the press at the right
    const x = dw * 0.82; const y = dh * 0.74; c.fillStyle = C.night; c.fillRect(x - 70, y - 190, 140, 190); c.fillRect(x - 100, y - 20, 200, 20); c.fillRect(x - 12, y - 260, 24, 100); c.beginPath(); c.arc(x, y - 270, 40, 0, TAU); c.fill(); c.fillStyle = C.orange; c.fillRect(x - 64, y - 184, 128, 170); c.fillStyle = C.ochre; c.beginPath(); c.arc(x, y - 270, 34, 0, TAU); c.fill(); c.fillStyle = C.night; c.fillRect(x - 58, y - 130, 116, 12); T.cut((g) => { for (let i = 0; i < 6; i++) gouge(g, x - 50 + (i % 3) * 36, y - 170 + i * 20, 40, 0.1, 3, { seed: i }); }); }, { speckle: true });
  P.plate((c, T) => { // the drying cord across the top
    c.strokeStyle = C.night; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, dh * 0.04); c.quadraticCurveTo(dw / 2, dh * 0.1, dw + 10, dh * 0.04); c.stroke(); c.fillStyle = C.rust; for (let i = 1; i < 10; i++) { const t = i / 10; const x = dw * t; const y = dh * 0.04 + Math.sin(t * Math.PI) * dh * 0.03 + 1; c.fillRect(x - 4, y, 8, 18); } }, { speckle: false });
  P.plate((c, T) => { // the carving bench in front: Rust planks with grain gouges
    c.fillStyle = C.night; c.fillRect(-60, dh * 0.74 - 6, dw + 120, dh); c.fillStyle = C.rust; c.fillRect(-60, dh * 0.74, dw + 120, dh); T.cut((g) => { const r = rng(7); for (let i = 0; i < 80; i++) gouge(g, r() * dw, dh * 0.76 + r() * dh * 0.24, 80 + r() * 160, 0.01 + (r() - 0.5) * 0.03, 3, { seed: i, bend: 0.01 }); for (let y = dh * 0.8; y < dh; y += 70) { g.fillStyle = '#000'; g.fillRect(-60, y, dw + 120, 3); } }); }, { speckle: true });
  void sunDisc; void skyBands; void cloud; void mesa; void hills; void wobble; void blobPoints; void starPath; void yieldFrame;
  P.finish(); return { bg: P.cv, over: null };
}
