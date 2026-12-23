// The northern sky and the knotted cord. Stars are real; the cord is exactly one pointer-gap per knot.
import { project, gapDeg, STARS, DIPPER, LATITUDE, SKY_ORDER, NAMES, KNOTS } from '../../data/sky.js';
import { skyGeom, sky as RS } from '../../rules/index.js';
import { view, toStage } from '../../art/scenes.js';
import { mkDiv, abs, piece, target, tray, STRIPE } from './base.js';
import { starPath } from '../../art/ink.js';

const NS = 'http://www.w3.org/2000/svg';
export function skyBoard(env) {
  const { ws, land, setup, job } = env; const L = env.app.L; const v = view(L.w, L.h); const W = L.w; const H = L.h;
  const root = mkDiv(ws, 'bd', 0, 0, W, H); const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:2;'; root.appendChild(svg);
  const horizon = (v.land ? 0.9 : 0.86) * v.dh; const k = v.land ? 8.6 : 9.4; const cx = v.dw * 0.42;
  const rotOf = (p) => SKY_ORDER[Math.min(p.sky || 0, 1)];
  const XY = (name, rot) => { const [x, y] = project(name, rot); return toStage(v, cx + k * x, horizon - k * (LATITUDE + y)); };
  const names = [...DIPPER, 'polaris', 'kochab']; const tg = {};
  for (const n of names) tg[n] = target(root, `star:${n}`, 0, 0, 64, 64, `Star ${NAMES[n]}`);
  const trayX = 24 + L.safe.l; const trayY = L.h - (L.land ? 208 : 224) - L.safe.b; tray(root, trayX, trayY, 230, 86, STRIPE[job.chapter]);
  const headPin = piece(root, 'pin:head', null, 0, 0, 56, 56, { label: 'The head of the cord. Drag it onto a star.' }); const tailPin = piece(root, 'pin:tail', null, 0, 0, 56, 56, { label: 'The tail of the cord. Swing it round the head.', drag: false });
  headPin.innerHTML = '<svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="24" fill="#14173F"/><circle cx="28" cy="28" r="19" fill="#DDA03A"/><text x="28" y="35" text-anchor="middle" font-family="Andika" font-weight="700" font-size="20" fill="#14173F">head</text></svg>'; tailPin.innerHTML = '<svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="24" fill="#14173F"/><circle cx="28" cy="28" r="19" fill="#19A9A3"/><text x="28" y="35" text-anchor="middle" font-family="Andika" font-weight="700" font-size="20" fill="#14173F">tail</text></svg>';
  const label = mkDiv(root, 'skyl', 0, 0, 120, 24); label.style.cssText += 'font:700 17px/24px var(--text);color:#F7F1E3;pointer-events:none;z-index:3;'; const label2 = mkDiv(root, 'skyl', 0, 0, 120, 24); label2.style.cssText += 'font:700 17px/24px var(--text);color:#F7F1E3;pointer-events:none;z-index:3;';
  let cur = null; let dragging = null; let preview = null;
  const geom = (p) => skyGeom(setup, p);
  function draw(p, previewAng) {
    const rot = rotOf(p); for (const n of names) { const [x, y] = XY(n, rot); tg[n].style.left = `${x - 32}px`; tg[n].style.top = `${y - 32}px`; }
    const gpx = gapDeg(rot) * k * v.s; let s = '';
    const headXY = p.head ? XY(p.head, rot) : null; const ang = previewAng ?? p.tail;
    if (headXY) {
      headPin.style.left = `${headXY[0] - 28}px`; headPin.style.top = `${headXY[1] - 28}px`;
      if (ang !== null && ang !== undefined) { const ex = headXY[0] + Math.cos((ang * Math.PI) / 180) * gpx * KNOTS; const ey = headXY[1] - Math.sin((ang * Math.PI) / 180) * gpx * KNOTS;
        s += `<line x1="${headXY[0]}" y1="${headXY[1]}" x2="${ex}" y2="${ey}" stroke="#14173F" stroke-width="9" stroke-linecap="round"/><line x1="${headXY[0]}" y1="${headXY[1]}" x2="${ex}" y2="${ey}" stroke="#DDA03A" stroke-width="4.5" stroke-linecap="round"/>`;
        for (let i = 1; i <= KNOTS; i++) { const kx = headXY[0] + (ex - headXY[0]) * (i / KNOTS); const ky = headXY[1] + (ey - headXY[1]) * (i / KNOTS); const hit = names.find((n) => { const q = XY(n, rot); return Math.hypot(q[0] - kx, q[1] - ky) < 16; }); s += `<circle cx="${kx}" cy="${ky}" r="7" fill="${hit ? '#F2C85B' : '#F7F1E3'}" stroke="#14173F" stroke-width="3"/>`; if (hit) s += `<circle cx="${kx}" cy="${ky}" r="20" fill="none" stroke="#F2C85B" stroke-width="3" stroke-dasharray="4 4"/>`; }
        tailPin.style.left = `${ex - 28}px`; tailPin.style.top = `${ey - 28}px`; tailPin.dataset.drag = '0'; tailPin.style.display = 'block'; tailPin.dataset.live = '1';
      } else { tailPin.style.left = `${trayX + 140}px`; tailPin.style.top = `${trayY + 15}px`; }
    } else { headPin.style.left = `${trayX + 30}px`; headPin.style.top = `${trayY + 15}px`; tailPin.style.left = `${trayX + 140}px`; tailPin.style.top = `${trayY + 15}px`; }
    const lit = RS.atPolaris(setup, p) || p.solved.includes(p.sky);
    if (lit) { const [px, py] = XY('polaris', rot); s += `<circle cx="${px}" cy="${py}" r="30" fill="none" stroke="#F2C85B" stroke-width="5"/><circle cx="${px}" cy="${py}" r="46" fill="none" stroke="#F7F1E3" stroke-width="3" stroke-dasharray="3 6"/>`; }
    svg.innerHTML = s;
    const set = (el, name, text) => { const [x, y] = XY(name, rot); el.textContent = text; el.style.left = `${x + 16}px`; el.style.top = `${y - 36}px`; }; set(label, 'merak', 'Merak'); set(label2, 'dubhe', 'Dubhe'); label.style.left = `${XY('merak', rot)[0] + 14}px`; label.style.top = `${XY('merak', rot)[1] + 8}px`;
  }
  // the tail swings round the head; the finger decides the angle
  tailPin.addEventListener('pointerdown', (e) => { const p = env.get(); if (!p.head || env.app.busy) return; e.preventDefault(); e.stopPropagation(); tailPin.setPointerCapture?.(e.pointerId); dragging = e.pointerId; });
  const angleFrom = (e) => { const p = env.get(); const rot = rotOf(p); const h = XY(p.head, rot); const sr = root.getBoundingClientRect(); const px = e.clientX - sr.left; const py = e.clientY - sr.top; let a = (Math.atan2(-(py - h[1]), px - h[0]) * 180) / Math.PI; a = (a + 360) % 360; const g = geom(p); const d = Math.abs((((a - g.line) % 360) + 540) % 360 - 180); if (p.head === 'dubhe' && d <= 10) a = g.line; return { a, px, py }; };
  tailPin.addEventListener('pointermove', (e) => { if (dragging !== e.pointerId) return; const { a } = angleFrom(e); preview = a; draw(env.get(), a); });
  const finish = (e) => { if (dragging !== e.pointerId) return; dragging = null; const { a, px, py } = angleFrom(e); const p = env.get(); const rot = rotOf(p); preview = null; const near = names.find((n) => { const q = XY(n, rot); return Math.hypot(q[0] - px, q[1] - py) < 36; }); const rr = env.act({ kind: 'drag', from: 'pin:tail', to: near && near !== p.head ? `star:${near}` : `angle:${a}` }); if (rr && !rr.skyDone) env.fb(near && near !== 'polaris' && near !== p.head ? 'sky-wrong' : 'sky-empty'); draw(env.get()); };
  tailPin.addEventListener('pointerup', finish); tailPin.addEventListener('pointercancel', () => { dragging = null; preview = null; draw(env.get()); });
  const api = {
    full: true, w: W, h: H, root,
    render(p) { cur = p; draw(p); headPin.dataset.drag = p.head ? '1' : '1'; headPin.setAttribute('aria-label', p.head ? `The head of the cord, on ${NAMES[p.head]}` : 'The head of the cord. Drag it onto a star.'); },
    canDrop: (a, b) => a === 'pin:head' && b.startsWith('star:') && ['merak', 'dubhe'].includes(b.slice(5)) || (a === 'pin:head' && b.startsWith('star:')),
    drop(from, to) { if (!to) return { accepted: false }; if (from === 'pin:head') { const star = to.slice(5); if (!['merak', 'dubhe'].includes(star)) { env.fb('sky-wrong'); return { accepted: false }; } } const r = env.act({ kind: 'drag', from, to }); return { accepted: !!r && !r.refused }; },
    tapTarget(ref) { const p = env.get(); if (!p.head) { env.fb('sky-nohead'); return; } if (ref.startsWith('star:')) env.act({ kind: 'drag', from: 'pin:tail', to: ref }); },
    ref(ref) { if (ref === 'pin:tail') return tailPin; if (ref === 'pin:head') return headPin; return root.querySelector(`[data-ref="${ref}"]`); },
    onRefuse(g, r) { /* a star that is not the one: nothing moves */ },
    focus: () => tg.polaris, destroy() { root.remove(); },
  };
  void starPath; void STARS; void abs; return api;
}
