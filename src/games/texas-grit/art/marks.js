// The 18 job marks: small carved stamps, pressed in Burnt orange when a job is solved.
import { C, sprite, polyPath, rng, gouge, starPath, wobble, blobPoints } from './ink.js';
const T = Math.PI * 2;
const R = (c, x, y, w, h) => c.fillRect(x, y, w, h);
const DRAW = {
  'first-rail': (c) => { R(c, 6, 22, 44, 12); c.clearRect(26, 22, 3, 6); },
  'two-rails': (c) => { R(c, 4, 14, 30, 10); R(c, 22, 32, 30, 10); },
  'two-gaps': (c) => { R(c, 6, 8, 8, 40); R(c, 24, 8, 8, 40); R(c, 42, 8, 8, 40); c.clearRect(14, 20, 10, 4); c.clearRect(32, 30, 10, 4); },
  'ten-and-ones': (c) => { R(c, 8, 8, 28, 40); c.clearRect(8, 26, 28, 4); R(c, 40, 34, 10, 14); },
  'tie-a-ten': (c) => { c.lineWidth = 7; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(20, 28, 12, 0, T); c.arc(36, 28, 12, 0, T); c.stroke(); },
  'true-count': (c) => { R(c, 10, 6, 30, 44); c.clearRect(15, 14, 20, 3); c.clearRect(15, 22, 20, 3); c.strokeStyle = '#F7F1E3'; c.lineWidth = 5; c.beginPath(); c.moveTo(16, 38); c.lineTo(22, 44); c.lineTo(36, 30); c.stroke(); },
  seesaw: (c) => { c.beginPath(); c.moveTo(28, 26); c.lineTo(42, 48); c.lineTo(14, 48); c.fill(); c.save(); c.translate(28, 24); c.rotate(-0.25); R(c, -26, -4, 52, 8); c.restore(); },
  boulder: (c) => { c.beginPath(); c.ellipse(18, 38, 14, 12, 0, 0, T); c.fill(); c.save(); c.translate(32, 30); c.rotate(-0.3); R(c, -8, -4, 32, 7); c.restore(); R(c, 26, 36, 8, 12); },
  barrow: (c) => { c.beginPath(); c.moveTo(14, 18); c.lineTo(46, 18); c.lineTo(38, 36); c.lineTo(20, 36); c.fill(); c.beginPath(); c.arc(16, 42, 8, 0, T); c.fill(); R(c, 40, 14, 12, 5); },
  chime: (c) => { R(c, 8, 8, 40, 5); for (let i = 0; i < 4; i++) R(c, 12 + i * 10, 13, 4, 20 + (i % 2) * 8); c.beginPath(); c.arc(28, 46, 5, 0, T); c.fill(); },
  'up-and-over': (c) => { c.lineWidth = 6; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(28, 22, 12, 0, T); c.stroke(); c.beginPath(); c.moveTo(16, 22); c.lineTo(16, 48); c.moveTo(40, 22); c.lineTo(40, 36); c.stroke(); R(c, 34, 36, 12, 12); },
  windlass: (c) => { c.beginPath(); c.arc(24, 28, 10, 0, T); c.fill(); R(c, 24, 24, 26, 7); c.beginPath(); c.arc(50, 28, 6, 0, T); c.fill(); },
  'half-the-weight': (c) => { c.lineWidth = 6; c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(18, 6); c.lineTo(18, 36); c.moveTo(38, 6); c.lineTo(38, 36); c.stroke(); R(c, 10, 36, 36, 12); },
  'the-long-rope': (c) => { c.lineWidth = 6; c.strokeStyle = c.fillStyle; c.beginPath(); for (let i = 0; i < 4; i++) c.arc(28, 28, 8 + i * 5, i * 1.2, i * 1.2 + 4.6); c.stroke(); },
  windbreak: (c) => { R(c, 22, 14, 14, 28); c.lineWidth = 4; c.strokeStyle = c.fillStyle; for (const y of [18, 28, 38]) { c.beginPath(); c.moveTo(2, y); c.lineTo(16, y); c.stroke(); } },
  polaris: (c) => { c.fill(starPath(28, 28, 24, 8, 5)); },
  'find-button': (c) => { c.beginPath(); c.arc(22, 34, 8, 0, T); c.arc(38, 34, 8, 0, T); c.fill(); c.beginPath(); c.moveTo(14, 26); c.lineTo(22, 8); c.lineTo(30, 26); c.fill(); c.beginPath(); c.moveTo(26, 26); c.lineTo(34, 8); c.lineTo(42, 26); c.fill(); },
  'two-winds': (c) => { R(c, 22, 24, 14, 24); c.lineWidth = 4; c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(2, 16); c.lineTo(20, 16); c.moveTo(28, 2); c.lineTo(28, 20); c.moveTo(18, 12); c.lineTo(22, 16); c.lineTo(18, 20); c.stroke(); },
};
export function markSprite(id, size = 56, color = C.night, vignette = false) {
  return sprite(`mark:${id}:${size}:${color}:${vignette ? 'v' : ''}`, size, size, (P) => {
    const k = size / 56; const draw = (c) => { c.save(); c.scale(k, k); (DRAW[id] || DRAW['first-rail'])(c); c.restore(); };
    if (vignette) {
      // a small painted picture of the job: sky, hill, grass, the job in two inks (one a hair off register) and the dark key plate
      P.plate((c) => { c.fillStyle = C.mint; c.fill(wobble([[2, 2], [size - 2, 2], [size - 2, size - 2], [2, size - 2]], { amp: 1, step: 10, seed: 3 })); c.fillStyle = C.sage; c.beginPath(); c.moveTo(2, size * 0.78); c.quadraticCurveTo(size * 0.3, size * 0.66, size * 0.6, size * 0.76); c.quadraticCurveTo(size * 0.8, size * 0.8, size - 2, size * 0.7); c.lineTo(size - 2, size - 2); c.lineTo(2, size - 2); c.fill(); c.fillStyle = C.gold; c.beginPath(); c.arc(size * 0.82, size * 0.2, size * 0.08, 0, T); c.fill(); }, { reg: 0, speckle: false });
      P.plate((c) => { c.fillStyle = C.ember; c.strokeStyle = C.ember; c.translate(3, 3); draw(c); }, { reg: 2, speckle: false });
    }
    P.plate((c, Tt) => { c.fillStyle = color; c.strokeStyle = color; draw(c); Tt.cut((g) => { const r = rng(id.length); for (let i = 0; i < 3; i++) gouge(g, 6 + r() * 40, 6 + r() * 40, 8, r() * 3, 2.4, { seed: i }); }); }, { reg: 1, speckle: false });
    if (vignette) P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 3; c.stroke(wobble([[3, 3], [size - 3, 3], [size - 3, size - 3], [3, size - 3]], { amp: 1, step: 10, seed: 4 })); }, { reg: 0, speckle: false });
  }, { regScale: 0.4 });
}
export function markEl(id, size, color, vignette = false) { const cv = markSprite(id, size, color, vignette); const e = document.createElement('canvas'); e.width = cv.width; e.height = cv.height; e.style.cssText = `width:${size}px;height:${size}px;display:block`; e.getContext('2d').drawImage(cv, 0, 0); return e; }
