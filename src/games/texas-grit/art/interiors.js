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
  // the Print Shop: a wall of teal planks lit by one lamp, and a long bench; the work sits on top of it, so the room stays calm
  const bench = dh * 0.74;
  P.plate((c, T) => { c.fillStyle = C.teal; c.fillRect(-60, -60, dw + 120, bench + 70); c.fillStyle = '#0B5A5E'; for (let x = -60; x < dw + 60; x += 64) c.fillRect(x, -60, 4, bench + 70); T.cut((g) => { const r = rng(3); for (let i = 0; i < 90; i++) gouge(g, r() * dw, r() * bench, 60 + r() * 110, Math.PI / 2, 2.6, { seed: i, bend: 0.01 }); }); }, { speckle: true });
  // the lamp: a green enamel shade, a pool of warm light on the wall and on the bench
  P.plate((c) => { const x = dw * 0.5; c.strokeStyle = C.night; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -10); c.lineTo(x, 44); c.stroke(); c.fillStyle = C.night; c.beginPath(); c.moveTo(x - 62, 100); c.lineTo(x - 22, 40); c.lineTo(x + 22, 40); c.lineTo(x + 62, 100); c.closePath(); c.fill(); c.fillStyle = C.sage; c.beginPath(); c.moveTo(x - 56, 94); c.lineTo(x - 19, 46); c.lineTo(x + 19, 46); c.lineTo(x + 56, 94); c.closePath(); c.fill(); c.fillStyle = C.gold; c.beginPath(); c.ellipse(x, 100, 30, 9, 0, 0, TAU); c.fill(); }, { speckle: false });
  P.plate((c) => { const x = dw * 0.5; c.save(); c.beginPath(); c.rect(0, 0, dw, bench + 60); c.clip(); c.fillStyle = 'rgba(242,200,91,.12)'; for (const r of [470, 380, 290, 200, 120]) { c.beginPath(); c.ellipse(x, 130, r * 1.1, r, 0, 0, TAU); c.fill(); } c.restore(); }, { speckle: false, reg: 4 });
  // the bench: heavy planks, a dark front edge and a drawn shadow under the work
  P.plate((c, T) => { c.fillStyle = C.night; c.fillRect(-60, bench - 8, dw + 120, dh); c.fillStyle = C.rust; c.fillRect(-60, bench, dw + 120, dh); T.cut((g) => { const r = rng(7); for (let i = 0; i < 60; i++) gouge(g, r() * dw, bench + 4 + r() * (dh - bench), 60 + r() * 140, 0.01 + (r() - 0.5) * 0.03, 2.6, { seed: i, bend: 0.01 }); for (let y = bench + 70; y < dh; y += 80) { g.fillStyle = '#000'; g.fillRect(-60, y, dw + 120, 3); } }); }, { speckle: true });
  // a brayer lying on the bench with a smear of ink, and a rag
  if (P.v.land) P.plate((c) => { const x = dw * 0.6; const y = dh * 0.83; c.save(); c.translate(x, y); c.rotate(-0.08); c.fillStyle = C.night; c.fillRect(-72, -22, 144, 44); c.beginPath(); c.arc(-72, 0, 22, 0, TAU); c.arc(72, 0, 22, 0, TAU); c.fill(); c.fillStyle = C.orange; c.fillRect(-70, -18, 140, 36); c.fillStyle = C.rust; c.fillRect(-70, 2, 140, 16); c.fillStyle = C.night; c.fillRect(70, -5, 62, 10); c.fillStyle = C.ochre; c.fillRect(120, -14, 34, 28); c.fillStyle = C.paper; c.fillRect(-50, -14, 20, 4); c.restore(); c.fillStyle = C.paper; c.fill(polyPath([[dw * 0.5, dh * 0.93], [dw * 0.55, dh * 0.915], [dw * 0.56, dh * 0.95], [dw * 0.51, dh * 0.96]], { amp: 1.2, seed: 4 })); }, { speckle: false, reg: 2 });
  void sunDisc; void skyBands; void cloud; void mesa; void hills; void wobble; void blobPoints; void starPath; void yieldFrame; void polyPath; void blob;
  P.finish(); return { bg: P.cv, over: null };
}
