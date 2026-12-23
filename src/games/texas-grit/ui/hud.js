// Buttons, plates and the small pieces of interface shared by every screen.
import { bindPress } from '../../../press.js';
import { iconSvg } from '../art/icons.js';
import { PEOPLE } from '../art/people.js';

export const TAB = { audrey: '#19A9A3', daddy: '#DDA03A', mommy: '#EC7A2C', bella: '#9ADBD2', tristan: '#8D3414', hugh: '#4757D6', olivia: '#9ADBD2', mia: '#19A9A3', luke: '#EC7A2C', narrator: '#F7F1E3' };
export const NAME = { audrey: 'Audrey', daddy: 'Daddy', mommy: 'Mommy', bella: 'Bella', tristan: 'Tristan', hugh: 'Hugh', olivia: 'Olivia', mia: 'Mia', luke: 'Luke' };

/** A carved button: hit box, shadow layer, keyline block and face layer. opts: icon, label, cls, size, w, h, aria, repeat */
export function button(onPress, { icon = null, label = '', cls = 'second', size = 84, w = null, h = null, aria = null, repeat = false, name = null } = {}) {
  const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`;
  b.style.setProperty('--bw', `${w ?? size}px`); b.style.setProperty('--bh', `${h ?? size}px`); const hh = h ?? size; if (hh <= 66) b.classList.add('xs'); else if (hh <= 78) b.classList.add('sm');
  b.innerHTML = `<span class="block"></span><span class="face"></span>${icon ? iconSvg(icon) : ''}${label ? `<span class="lab">${label}</span>` : ''}`;
  b.setAttribute('aria-label', aria || label || icon || 'button'); if (name) b.dataset.btn = name;
  bindPress(b, (e) => { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 90); onPress(e); }, { repeat });
  return b;
}
export function place(el, r) { el.style.left = `${r.x}px`; el.style.top = `${r.y}px`; if (r.w) el.style.setProperty('--bw', `${r.w}px`); if (r.h) { el.style.setProperty('--bh', `${r.h}px`); if (el.classList.contains('btn')) { el.classList.toggle('xs', r.h <= 66); el.classList.toggle('sm', r.h > 66 && r.h <= 78); } } el.style.position = 'absolute'; return el; }

/** A text plate (Night ink, Paper keyline, hard shadow) with a speaker tab and a Hear button. */
export function plate({ who = 'narrator', text = '', hear = null, name = true } = {}) {
  const el = document.createElement('div'); el.className = 'plate'; el.style.setProperty('--tab', TAB[who] || TAB.narrator); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<span class="tab"></span>${who !== 'narrator' && name ? `<span class="who">${NAME[who] || ''}</span>` : ''}<span class="txt"></span>`;
  el.txt = el.querySelector('.txt'); el.txt.textContent = text;
  if (hear) { const b = button(hear, { icon: 'hear', size: 64, cls: 'paper', aria: 'Hear it again', name: 'hear-line' }); b.classList.add('say'); b.style.setProperty('--bw', '64px'); b.style.setProperty('--bh', '64px'); el.appendChild(b); el.hearBtn = b; }
  el.set = (t, w) => { el.txt.textContent = t; if (w) { el.style.setProperty('--tab', TAB[w] || TAB.narrator); const wh = el.querySelector('.who'); if (wh) wh.textContent = NAME[w] || ''; } };
  return el;
}
export function div(cls, parent, style) { const d = document.createElement('div'); d.className = cls; if (style) d.style.cssText = style; if (parent) parent.appendChild(d); return d; }
export function frame() { const f = document.createElement('div'); f.className = 'frame'; f.innerHTML = '<i></i><i></i><i></i><i></i>'; return f; }
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export { PEOPLE };
