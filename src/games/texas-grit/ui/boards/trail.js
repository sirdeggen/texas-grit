// Find Button: a slate map that must be turned so north is up, then four clues in compass words.
import { trail, trailPath } from '../../rules/index.js';
import { sprite, C, rng, gouge, wobble, blob, blobPoints, polyPath, starPath } from '../../art/ink.js';
import { mkDiv, target } from './base.js';
import { button, plate } from '../hud.js';
import { animalEl } from '../../art/animals.js';

const CELL = 64;
function mapSprite(setup) {
  const { cols, rows, grid } = setup; const w = cols * CELL; const h = rows * CELL; const path = trailPath(setup);
  return sprite(`trailmap:${cols}x${rows}`, w, h, (P) => {
    P.plate((c, T) => { c.fillStyle = C.sage; c.fillRect(0, 0, w, h); c.fillStyle = C.dust; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if ((i + j) % 2 === 0) c.fillRect(i * CELL, j * CELL, CELL, CELL); T.cut((g) => { const r = rng(3); for (let i = 0; i < 150; i++) gouge(g, r() * w, r() * h, 10, -Math.PI / 2 + (r() - 0.5) * 0.8, 2.2, { seed: i }); }); }, { reg: 1 });
    P.plate((c, T) => {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const ch = grid[j][i]; const x = i * CELL; const y = j * CELL;
        if (ch === '#') { c.fillStyle = C.night; c.fillRect(x, y + 26, CELL, 12); c.fillStyle = C.ochre; c.fillRect(x + 2, y + 28, CELL - 4, 8); for (let q = 0; q < 3; q++) { c.fillStyle = C.night; c.fillRect(x + 6 + q * 24, y + 14, 10, 38); c.fillStyle = C.rust; c.fillRect(x + 8 + q * 24, y + 16, 6, 34); } }
        else if (ch === 'O') { c.fillStyle = C.night; blob(c, x + 32, y + 28, 30, 24, { seed: 3 }); c.fillStyle = '#124F4D'; blob(c, x + 30, y + 26, 27, 21, { seed: 4 }); c.fillStyle = C.night; c.fillRect(x + 28, y + 40, 8, 20); }
        else if (ch === 'W') { c.fillStyle = C.night; c.fillRect(x + 6, y + 14, 52, 36); c.fillStyle = C.turq; c.fillRect(x + 10, y + 18, 44, 28); c.fillStyle = C.paper; c.fillRect(x + 16, y + 26, 18, 3); }
        else if (ch === '~') { c.fillStyle = C.turq; c.fillRect(x, y + 8, CELL, CELL - 16); c.strokeStyle = C.paper; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + 24); c.quadraticCurveTo(x + 18, y + 16, x + 30, y + 24); c.quadraticCurveTo(x + 42, y + 32, x + 56, y + 24); c.stroke(); }
        else if (ch === 'T') { c.fillStyle = C.night; blob(c, x + 32, y + 26, 24, 16, { seed: 5 }); c.fillStyle = '#3F8A5E'; blob(c, x + 30, y + 24, 21, 13, { seed: 6 }); c.fillStyle = C.night; c.fillRect(x + 29, y + 36, 6, 22); }
      }
      // the gate where every walk starts
      const [sc, sr] = setup.start; c.fillStyle = C.night; c.fillRect(sc * CELL + 4, sr * CELL + 8, 8, 48); c.fillRect(sc * CELL + 4, sr * CELL + 8, 30, 8); c.fillStyle = C.ochre; c.fillRect(sc * CELL + 6, sr * CELL + 10, 4, 44);
      // hoofprints along the trail, in rust
      c.fillStyle = C.rust; const prints = (a, b) => { const dx = Math.sign(b[0] - a[0]); const dy = Math.sign(b[1] - a[1]); let [x, y] = a; let n = 0; while (x !== b[0] || y !== b[1]) { x += dx; y += dy; if (!(x === b[0] && y === b[1])) hoof(c, x * CELL + 32, y * CELL + 32, n++ % 2, dx, dy); } };
      const hoof = (cc, x, y, side, dx, dy) => { cc.save(); cc.translate(x, y); cc.rotate(Math.atan2(dy, dx) + Math.PI / 2); cc.translate(side ? 7 : -7, 0); cc.beginPath(); cc.moveTo(-5, -9); cc.lineTo(-2, 8); cc.lineTo(0, 3); cc.lineTo(2, 8); cc.lineTo(5, -9); cc.quadraticCurveTo(0, -12, -5, -9); cc.fill(); cc.restore(); };
      for (let i = 0; i < path.length - 1; i++) prints(path[i], path[i + 1]);
    }, { reg: 2, speckle: false });
    P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 2; for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo(i * CELL, 0); c.lineTo(i * CELL, h); c.stroke(); } for (let j = 1; j < rows; j++) { c.beginPath(); c.moveTo(0, j * CELL); c.lineTo(w, j * CELL); c.stroke(); } c.globalAlpha = 0.5; }, { reg: 0, speckle: false, alpha: 0.35 });
  }, { regScale: 0.8 });
}

export function trailBoard(env) {
  const { ws, land, setup, app } = env; const L = app.L; const W = L.w; const H = L.h; const { cols, rows } = setup;
  const root = mkDiv(ws, 'bd', 0, 0, W, H);
  // everything hangs from the plate: the map takes the room under it, the step card and the turn buttons sit beside or below the map, never over it
  const top = L.plate.y + L.plate.h + 10; const clusterTop = L.cluster[0].y; const rowH = 84; const cardH = L.phone ? 98 : 112;
  const tY = clusterTop - 10 - rowH; const clueY = tY - 10 - cardH;
  const zone = L.land ? { x: 408, y: top, w: Math.min(592, W - 424), h: clusterTop - 8 - top } : { x: 24, y: top, w: W - 48, h: Math.max(220, clueY - 8 - top) };
  const mw = cols * CELL; const mh = rows * CELL; const S = Math.max(mw, mh) + 34; const k = Math.min(1, zone.w / S, zone.h / S);
  const ox = zone.x + zone.w / 2; const oy = zone.y + zone.h / 2;
  const hold = mkDiv(root, 'slatehold', ox - S / 2, oy - S / 2, S, S); hold.style.transform = `scale(${k})`; hold.style.transformOrigin = '50% 50%'; hold.style.pointerEvents = 'none';
  const wrap = mkDiv(hold, 'slate', 0, 0, S, S); wrap.style.cssText += 'transition:transform 320ms cubic-bezier(.3,1.2,.5,1);background:#0E3D3D;border:10px solid #8D3414;box-shadow:8px 8px 0 #14173F;box-sizing:border-box;pointer-events:auto;';
  const map = mkDiv(wrap, 'tmap', (S - 20 - mw) / 2, (S - 20 - mh) / 2, mw, mh); const cv = document.createElement('canvas'); const src = mapSprite(setup); cv.width = src.width; cv.height = src.height; cv.style.cssText = `width:${mw}px;height:${mh}px;display:block;pointer-events:none;`; cv.getContext('2d').drawImage(src, 0, 0); map.appendChild(cv);
  const compass = mkDiv(wrap, 'ncomp', S - 20 - 70, 6, 60, 70); compass.innerHTML = '<svg viewBox="0 0 60 70" width="60" height="70"><path d="M30 6 L44 40 L30 32 L16 40Z" fill="#F7F1E3" stroke="#14173F" stroke-width="3"/><text x="30" y="64" text-anchor="middle" font-family="Rye" font-size="26" fill="#F7F1E3">N</text></svg>'; compass.style.pointerEvents = 'none';
  const cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = target(map, `cell:${c},${r}`, c * CELL, r * CELL, CELL, CELL, `Map cell, column ${c + 1}, row ${r + 1}`); t.style.borderRadius = '0'; cells.push(t); }
  const dyn = mkDiv(map, 'dyn', 0, 0, mw, mh); dyn.style.pointerEvents = 'none';
  // Polaris at the corner of the sky, glowing
  const pol = mkDiv(root, 'polstar', zone.x + zone.w - 50, zone.y + 4, 46, 46); pol.innerHTML = '<svg viewBox="0 0 56 56" width="46" height="46"><path d="M28 2 L34 22 L54 28 L34 34 L28 54 L22 34 L2 28 L22 22Z" fill="#F2C85B" stroke="#14173F" stroke-width="3"/></svg>'; pol.style.pointerEvents = 'none'; pol.style.zIndex = '5';
  // two turn buttons at the lower corners of the slate zone
  const tbW = L.land ? 176 : L.phone ? 100 : 150;
  const tb = (dir, x, y) => { const b = button(() => env.act({ kind: 'press', from: `turn-${dir}` }), { icon: dir === 'left' ? 'turn-left' : 'turn-right', label: dir === 'left' ? 'Turn left' : 'Turn right', cls: 'primary', w: tbW, h: rowH, name: `turn-${dir}`, repeat: true, aria: `Turn the map ${dir}` }); b.style.cssText += `position:absolute;left:${x}px;top:${y}px;z-index:12;`; b.dataset.ref = `turn-${dir}`; b.classList.add('cl'); root.appendChild(b); return b; };
  const colX = 24 + L.safe.l; const colW = L.land ? 368 : W - 48;
  const lY = L.land ? top + 6 + 170 + 12 + 64 + 14 : tY;
  const tl = tb('left', colX, lY); const tr = tb('right', L.land ? colX + colW - tbW : W - 24 - L.safe.r - tbW, lY);
  // the four clues
  const clues = []; let ci = 0; const clueBox = mkDiv(root, 'clues', 0, 0, 10, 10);
  const mkClue = (i) => { const p = plate({ who: 'narrator', text: `${i + 1}. ${setup.clues[i].say}`, hear: () => app.say(setup.clues[i].say), name: false }); p.style.cssText += ';font-size:24px;line-height:1.15;padding:10px 12px 10px 24px;z-index:14;'; p.hearBtn?.style.setProperty('--bw', '64px'); return p; };
  // one step card at a time, big, with Back and Next beside the count
  { const p = mkClue(0); p.style.cssText += `left:${colX}px;top:${L.land ? top + 6 : clueY}px;width:${colW}px;height:${L.land ? 170 : cardH}px;min-height:0;box-sizing:border-box;${L.land ? 'font-size:28px;' : ''}`; root.appendChild(p); clues.push(p);
    const nb = button(() => { ci = (ci + 1) % 4; setClue(); }, { icon: 'next', label: 'Next', cls: 'second', size: 64, w: 64, h: 64, name: 'clue-next' }); const pb = button(() => { ci = (ci + 3) % 4; setClue(); }, { icon: 'back', label: 'Back', cls: 'second', size: 64, w: 64, h: 64, name: 'clue-back' });
    const ny = L.land ? top + 6 + 170 + 12 : lY + (rowH - 64) / 2; const px = L.land ? colX : W / 2 - 74; const nx = L.land ? colX + colW - 64 : W / 2 + 10;
    const cnt = mkDiv(root, 'ccount', L.land ? colX + 80 : W / 2 - 8, ny + 16, L.land ? colW - 160 : 16, 28); cnt.style.cssText += `color:#F7F1E3;font:700 20px/28px var(--text);text-align:center;${L.phone ? 'display:none;' : ''}`;
    nb.style.cssText += `position:absolute;left:${nx}px;top:${ny}px;z-index:15;`; pb.style.cssText += `position:absolute;left:${px}px;top:${ny}px;z-index:15;`; root.append(nb, pb);
    function setClue() { p.set(`${ci + 1}. ${setup.clues[ci].say}`); cnt.textContent = L.land ? `Step ${ci + 1} of 4` : ''; } p.hearBtn?.style.setProperty('--bw', '64px'); setClue(); }
  const button1 = animalEl('button', 90, 'idle'); button1.style.display = 'none'; dyn.appendChild(button1);
  const lantern = (c, r) => { const d = mkDiv(dyn, 'lantern', c * CELL + 8, r * CELL + 8, 48, 48); d.style.cssText += 'border-radius:50%;background:rgba(242,200,91,.55);border:4px solid #F2C85B;'; setTimeout(() => d.remove(), 1400); };
  const api = {
    full: true, w: W, h: H, root,
    render(pc, ev) {
      wrap.style.transform = `rotate(${pc.turns * 90}deg)`; const up = pc.turns % 4 === 0; cells.forEach((t) => { t.style.pointerEvents = up ? 'auto' : 'none'; t.style.display = up ? 'block' : 'none'; });
      for (const [c, r] of pc.tapped.slice(-2)) if (ev?.fb === 'trail-none' && c === pc.tapped.at(-1)[0]) lantern(c, r);
      if (pc.found) { button1.style.display = 'block'; button1.style.left = `${setup.answer[0] * CELL - 6}px`; button1.style.top = `${setup.answer[1] * CELL - 20}px`; button1.setPose('glad'); }
      pol.style.filter = up ? 'drop-shadow(0 0 10px #F2C85B)' : '';
    },
    canDrop: () => false, drop() { return { accepted: false }; },
    tapTarget(ref) { if (ref.startsWith('cell:')) { const r = env.act({ kind: 'tap', from: ref }); if (r && r.refused && r.fb === 'trail-none') { const [c, rr] = ref.slice(5).split(',').map(Number); lantern(c, rr); } } },
    ref(ref) { if (ref === 'turn-left') return tl; if (ref === 'turn-right') return tr; return root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => wrap, destroy() { root.remove(); },
  };
  void polyPath; void wobble; void blobPoints; void starPath; void trail; return api;
}
