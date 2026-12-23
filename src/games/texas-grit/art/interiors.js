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
  // the Print Shop: a warm room, kept calm because the work sits on top of it
  const hr = HOURS.golden; const win = { x: dw * 0.58, y: 26, w: dw * 0.28, h: 86 };
  P.plate((c, T) => { c.fillStyle = C.teal; c.fillRect(-60, -60, dw + 120, dh * 0.76 + 70); c.fillStyle = '#0B5A5E'; for (let x = -60; x < dw + 60; x += 64) c.fillRect(x, -60, 4, dh * 0.76 + 70); T.cut((g) => { const r = rng(3); for (let i = 0; i < 50; i++) gouge(g, r() * dw, r() * dh * 0.7, 60 + r() * 90, Math.PI / 2, 2.6, { seed: i, bend: 0.01 }); }); }, { speckle: true });
  P.plate((c) => { c.fillStyle = C.night; c.fillRect(win.x - 10, win.y - 10, win.w + 20, win.h + 20); const bh = win.h / 7; hr.bands.forEach((b, i) => { c.fillStyle = b; c.fillRect(win.x, win.y + i * bh, win.w, bh + 1); }); c.fillStyle = C.gold; c.beginPath(); c.arc(win.x + win.w * 0.7, win.y + win.h * 0.84, win.h * 0.2, 0, TAU); c.fill(); c.fillStyle = C.night; c.fillRect(win.x + win.w / 2 - 4, win.y, 8, win.h); c.fillRect(win.x + win.w * 0.15, win.y, 6, win.h); c.fillRect(win.x + win.w * 0.85 - 6, win.y, 6, win.h); }, { speckle: false });
  P.plate((c, T) => { c.strokeStyle = C.night; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, dh * 0.035); c.quadraticCurveTo(dw / 2, dh * 0.085, dw + 10, dh * 0.035); c.stroke(); c.fillStyle = C.rust; for (let i = 1; i < 12; i++) { const t = i / 12; const x = dw * t; const y = dh * 0.035 + Math.sin(t * Math.PI) * dh * 0.025 + 1; c.fillRect(x - 4, y, 8, 18); } }, { speckle: false });
  P.plate((c, T) => { c.fillStyle = C.night; c.fillRect(-60, dh * 0.74 - 6, dw + 120, dh); c.fillStyle = C.rust; c.fillRect(-60, dh * 0.74, dw + 120, dh); T.cut((g) => { const r = rng(7); for (let i = 0; i < 40; i++) gouge(g, r() * dw, dh * 0.77 + r() * dh * 0.22, 60 + r() * 120, 0.01 + (r() - 0.5) * 0.03, 2.6, { seed: i, bend: 0.01 }); for (let y = dh * 0.82; y < dh; y += 80) { g.fillStyle = '#000'; g.fillRect(-60, y, dw + 120, 3); } }); }, { speckle: true });
  P.plate((c) => { const tins = [C.orange, C.turq, C.ochre, C.indigo, C.night]; tins.forEach((t, i) => { const x = dw * 0.72 + i * 52; const y = dh * 0.74; c.fillStyle = C.night; c.fillRect(x - 3, y - 54, 46, 56); c.fillStyle = C.paper; c.fillRect(x, y - 50, 40, 16); c.fillStyle = t; c.fillRect(x, y - 34, 40, 30); c.fillStyle = C.night; c.fillRect(x - 3, y - 58, 46, 8); }); }, { speckle: false });
  void sunDisc; void skyBands; void cloud; void mesa; void hills; void wobble; void blobPoints; void starPath; void yieldFrame; void polyPath; void blob;
  P.finish(); return { bg: P.cv, over: null };
}
