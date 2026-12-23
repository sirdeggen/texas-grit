// The pasture grid: a bale breaks the wind and the calm is behind it. Each animal has one lamp for each wind.
import { baleSprite, el } from '../../art/pieces.js';
import { animalEl } from '../../art/animals.js';
import { sprite, C, rng, gouge } from '../../art/ink.js';
import { abs, mkDiv, piece, target, tray, text, genericCanDrop, STRIPE } from './base.js';
import { windOk, isCalm } from '../../rules/index.js';
import { WIND_NAMES } from '../../data/feedback.js';

const CELL = 88;
const grassSprite = (cols, rows) => sprite(`pasture:${cols}x${rows}`, cols * CELL, rows * CELL, (P) => { P.plate((c, T) => { c.fillStyle = C.dust; c.fillRect(0, 0, cols * CELL, rows * CELL); c.fillStyle = C.ochre; c.fillRect(3, 3, cols * CELL - 6, rows * CELL - 6); T.cut((g) => { const r = rng(4); for (let i = 0; i < cols * rows * 3; i++) { const x = r() * cols * CELL; const y = r() * rows * CELL; gouge(g, x, y, 14, -Math.PI / 2 + (r() - 0.5) * 0.7, 2.6, { seed: i }); gouge(g, x + 7, y + 2, 10, -Math.PI / 2 + (r() - 0.5) * 0.7, 2.2, { seed: i + 1 }); } }); c.strokeStyle = C.night; c.lineWidth = 2.4; for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo(i * CELL, 0); c.lineTo(i * CELL, rows * CELL); c.stroke(); } for (let j = 1; j < rows; j++) { c.beginPath(); c.moveTo(0, j * CELL); c.lineTo(cols * CELL, j * CELL); c.stroke(); } }, { reg: 1 }); P.plate((c) => { c.strokeStyle = C.night; c.lineWidth = 5; c.strokeRect(2, 2, cols * CELL - 4, rows * CELL - 4); }, { reg: 0, speckle: false }); });

export function windBoard(env) {
  const { ws, land, setup, job } = env; const { cols, rows, winds, animals } = setup; const gw = cols * CELL; const gh = rows * CELL;
  const W = land ? 1000 : 720; const gx = land ? 20 : Math.round((W - gw) / 2); const gy = 20; const H = land ? Math.max(gh + 40, 440) : gh + 40 + 200;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H);
  const g = mkDiv(root, 'pasture', gx, gy, gw, gh); g.appendChild(el(grassSprite(cols, rows), gw, gh)); g.style.pointerEvents = 'none';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', gw); svg.setAttribute('height', gh); svg.style.cssText = `position:absolute;left:${gx}px;top:${gy}px;pointer-events:none;`; root.appendChild(svg);
  const dyn = mkDiv(root, 'dyn', 0, 0, W, H); const animalsEls = {};
  for (const a of animals) { const hh = a.id === 'pickle' ? 96 : a.id.startsWith('hen') ? 62 : a.id === 'button' ? 80 : 78; const kind = a.id.startsWith('hen') ? 'hen' : a.id; const e = animalEl(kind, hh, 'idle'); e.style.left = `${gx + a.c * CELL + (CELL - e.w) / 2}px`; e.style.top = `${gy + a.r * CELL + CELL - hh - 4}px`; e.style.zIndex = '4'; root.appendChild(e); animalsEls[a.id] = e; }
  const panelX = land ? gx + gw + 40 : gx; const panelY = land ? 24 : gy + gh + 16; const tw = land ? W - panelX - 20 : W - 40; const th = land ? 200 : 110;
  tray(root, land ? panelX : 20, land ? panelY + 180 : panelY, land ? tw : W - 40, land ? 160 : 110, STRIPE[job.chapter]); target(root, 'tray', land ? panelX : 20, land ? panelY + 180 : panelY, land ? tw : W - 40, land ? 160 : 110, 'The tray');
  const vane = mkDiv(root, 'vane', land ? panelX : 20, land ? panelY : panelY + 120, land ? tw : 200, 160); void vane; void th;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!animals.some((a) => a.c === c && a.r === r)) target(root, `cell:${c},${r}`, gx + c * CELL, gy + r * CELL, CELL, CELL, `Pasture cell, column ${c + 1}, row ${r + 1}`);
  const lamps = {}; for (const a of animals) { lamps[a.id] = winds.map((w, k) => { const l = mkDiv(root, 'lamp', gx + a.c * CELL + 4 + k * 32, gy + a.r * CELL + 2, 28, 28); l.innerHTML = `<b>${w}</b>`; l.style.zIndex = '6'; return l; }); }
  const windInfo = mkDiv(root, 'windinfo', land ? panelX : 20, land ? panelY : panelY + 120, land ? tw : 360, 70); windInfo.style.pointerEvents = 'none';
  windInfo.innerHTML = winds.map((w) => `<span class="wi"><svg viewBox="0 0 60 40" width="60" height="40" style="${w === 'N' ? 'transform:rotate(90deg)' : ''}"><path d="M4 20 H46 M34 8 L48 20 L34 32" fill="none" stroke="#F7F1E3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${w === 'N' ? 'North wind' : 'West wind'}</b></span>`).join('');
  const arrows = (w, c, r, calm, k) => { const x = c * CELL; const y = r * CELL; const vertical = w === 'N'; let s = ''; if (calm) { const col = vertical ? '#14173F' : '#8D3414'; for (let i = -1; i < 7; i++) s += vertical ? `<path d="M${x + i * 14} ${y + CELL} L${x + i * 14 + 40} ${y}" stroke="${col}" stroke-width="2.4" opacity=".55"/>` : `<path d="M${x} ${y + i * 14} L${x + CELL} ${y + i * 14 + 40}" stroke="${col}" stroke-width="2.4" opacity=".55"/>`; }
    else { const o = k * 22; if (vertical) s += `<path d="M${x + 22 + o} ${y + 10} V${y + 70} M${x + 14 + o} ${y + 60} L${x + 22 + o} ${y + 72} L${x + 30 + o} ${y + 60}" stroke="#F7F1E3" stroke-width="3" fill="none" stroke-linecap="round"/>`; else s += `<path d="M${x + 10} ${y + 24 + o} H${x + 72} M${x + 62} ${y + 16 + o} L${x + 74} ${y + 24 + o} L${x + 62} ${y + 32 + o}" stroke="#F7F1E3" stroke-width="3" fill="none" stroke-linecap="round"/>`; } return s; };
  const api = {
    w: W, h: H, root,
    render(pc) {
      dyn.textContent = ''; let s = ''; const bales = pc.bales; const has = (c, r) => bales.some((b) => b[0] === c && b[1] === r);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (has(c, r)) continue; winds.forEach((w, k) => { const calm = isCalm(bales, c, r, w); s += arrows(w, c, r, calm, k); }); }
      svg.innerHTML = s;
      bales.forEach(([c, r]) => piece(dyn, `placed:${c},${r}`, baleSprite('one'), gx + c * CELL + 4, gy + r * CELL + 14, 80, 64, { label: `A bale at column ${c + 1}, row ${r + 1}`, cls: 'pop' }));
      const left = setup.bales - bales.length; for (let i = 0; i < left; i++) piece(dyn, i === left - 1 ? 'bale' : `bale#${i}`, baleSprite('one'), (land ? panelX : 40) + 16 + (i % (land ? 3 : 6)) * 90, (land ? panelY + 180 : panelY) + 12 + Math.floor(i / (land ? 3 : 6)) * 66, 80, 64, { label: 'A bale', drag: i === left - 1 });
      for (const a of animals) { const calmAll = winds.every((w) => isCalm(bales, a.c, a.r, w)); animalsEls[a.id].setPose(calmAll ? 'glad' : 'worried'); lamps[a.id].forEach((l, k) => { const on = isCalm(bales, a.c, a.r, winds[k]); l.classList.toggle('lit', on); }); }
      api.calm = windOk(setup, bales);
    },
    canDrop: (a, b) => genericCanDrop(env, a, b),
    drop(from, to) { let dest = to; if (!dest && from.startsWith('placed:')) dest = 'tray'; if (!dest) return { accepted: false }; const r = env.act({ kind: 'drag', from, to: dest }); return { accepted: !!r && !r.refused }; },
    ref(ref) { return dyn.querySelector(`[data-ref="${ref}"]`) || root.querySelector(`[data-ref="${ref}"]`); },
    onRefuse(g2, r) { if (r.fb === 'wind-bad') { /* nothing: the bale slides back */ } },
    focus: () => g, destroy() { root.remove(); },
  };
  void WIND_NAMES; void text; return api;
}
