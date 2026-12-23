// Shared helpers for board views: positioned pieces (`.pc`) and drop targets (`.tg`) in work-space units.
import { el as spriteElement } from '../../art/pieces.js';
import { trayPlank } from '../../art/pieces.js';

export function abs(node, x, y, w, h) { node.style.position = 'absolute'; node.style.left = `${x}px`; node.style.top = `${y}px`; if (w != null) node.style.width = `${w}px`; if (h != null) node.style.height = `${h}px`; return node; }
export function mkDiv(parent, cls, x, y, w, h, extra = '') { const d = document.createElement('div'); d.className = cls; abs(d, x, y, w, h); if (extra) d.style.cssText += extra; parent?.appendChild(d); return d; }
/** A piece: a button holding a sprite (or any child), at x,y of size w,h. data-ref names it for gestures. */
export function piece(parent, ref, canvas, x, y, w, h, { label = '', drag = true, pad = 0, cls = '' } = {}) {
  const b = document.createElement('button'); b.type = 'button'; b.className = `pc ${cls}`; b.dataset.ref = ref; if (!drag) b.dataset.drag = '0'; b.setAttribute('aria-label', label || ref);
  abs(b, x - pad, y - pad, w + pad * 2, h + pad * 2); if (pad) b.style.padding = `${pad}px`;
  if (canvas) { const c = canvas.tagName ? canvas : null; const e = c ? c : null; if (e) { const k = spriteElement(canvas, w, h); k.style.pointerEvents = 'none'; b.appendChild(k); } }
  parent.appendChild(b); return b;
}
export function target(parent, ref, x, y, w, h, label = '', cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = `tg ${cls}`; b.dataset.ref = ref; b.setAttribute('aria-label', label || ref); abs(b, x, y, w, h); parent.appendChild(b); return b; }
export function text(parent, str, x, y, { size = 28, w = null, align = 'left', color = 'var(--paper)', cls = '', weight = 700 } = {}) { const d = document.createElement('div'); d.className = `ut ${cls}`; d.textContent = str; d.style.cssText = `position:absolute;left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}text-align:${align};font:${weight} ${size}px/1.1 var(--text);color:${color};white-space:nowrap;pointer-events:none;`; parent.appendChild(d); return d; }
export function tray(parent, x, y, w, h, stripe, ref = 'tray') { const t = document.createElement('div'); t.className = 'tray'; abs(t, x, y, w, h); const cv = trayPlank(w, h, stripe); const e = spriteElement(cv, w, h); t.appendChild(e); parent.appendChild(t); const tg = target(parent, ref, x, y, w, h, 'The tray'); tg.classList.add('trayTg'); return t; }
export const STRIPE = { 1: '#19A9A3', 2: '#DDA03A', 3: '#EC7A2C', 4: '#9ADBD2', 5: '#4757D6' };
export function ghost(parent, x, y, w, h, ms = 900) { const g = mkDiv(parent, 'ghost', x, y, w, h); setTimeout(() => g.remove(), ms); return g; }
/** Generic drop for boards whose rules know the move: dropping a placed piece in free space sends it to the tray. */
export function genericDrop(env, from, to, info) {
  let dest = to; if (!dest && (from.startsWith('placed') || from.startsWith('loaded') || from.startsWith('load:') || from.startsWith('charm:'))) dest = 'tray';
  if (!dest) return { accepted: false };
  const r = env.act({ kind: 'drag', from, to: dest }); return { accepted: !!r && !r.refused, res: r };
}
export function genericCanDrop(env, from, to) { const r = env.rules.apply(env.setup, env.get(), { kind: 'drag', from, to }); return !!r; }
