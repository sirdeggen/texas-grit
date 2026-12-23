// Seesaw, the boulder, the barrow and Mommy's chime: planks that tip exactly as much as the weights say.
import { plankSprite, rockSprite, weightSprite, charmSprite, wheelSprite, el, trayPlank } from '../../art/pieces.js';
import { animalEl } from '../../art/animals.js';
import { abs, mkDiv, piece, target, tray, text, Layer, rot, genericCanDrop, STRIPE } from './base.js';
import { seesaw, lift, liftInfo, barrow, barrowForce, chime, chimeInfo } from '../../rules/index.js';
import { C, sprite, polyPath, rng, gouge } from '../../art/ink.js';

const tgt = (ref, x, y, w, h, label) => target(null, ref, x, y, w, h, label);
const dropSimple = (env) => (from, to) => { let dest = to; if (!dest && (from.startsWith('placed') || from.startsWith('load:') || from.startsWith('charm:'))) dest = 'tray'; if (!dest) return { accepted: false }; const r = env.act({ kind: 'drag', from, to: dest }); return { accepted: !!r && !r.refused }; };
const tick = (root, cls, x, y, w, h, html) => { const d = mkDiv(root, cls, x, y, w, h); d.innerHTML = html; d.style.pointerEvents = 'none'; return d; };
const checkSvg = '<svg viewBox="0 0 40 40" width="46" height="46"><path d="M6 21 L15 30 L34 9" fill="none" stroke="#14173F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function seesawBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 400 : 440; const U = land ? 90 : 76; const cx = W / 2; const py = land ? 196 : 200;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root); const plankW = U * 8 + 80;
  // the rock, then the plank (a persistent element that tips)
  const rock = mkDiv(root, 'sprw', cx - 52, py + 4, 104, 84); rock.appendChild(el(rockSprite(46, C.indigo), 104, 84)); rock.style.pointerEvents = 'none';
  const plank = mkDiv(root, 'plank', cx - plankW / 2, py - 13, plankW, 30); plank.appendChild(el(plankSprite(plankW - 8, 26), plankW, 34)); plank.style.transformOrigin = '50% 50%'; plank.style.transition = 'transform 460ms cubic-bezier(.3,1.5,.5,1)'; plank.style.pointerEvents = 'none';
  const marks = []; for (const p of setup.positions) { const m = mkDiv(plank, 'nm', plankW / 2 + p * U - 14, 4, 28, 24); m.innerHTML = `<b>${Math.abs(p)}</b>`; m.style.cssText += 'font:700 18px/24px var(--text);color:#14173F;text-align:center;pointer-events:none;'; marks.push(m); }
  const check = tick(root, 'lvlchk', cx - 23, py - 128, 46, 46, checkSvg); check.style.opacity = '0'; check.style.transition = 'opacity 200ms';
  const pearl = animalEl('pearl', 150, 'idle'); pearl.style.pointerEvents = 'none'; root.appendChild(pearl);
  const trayY = land ? 312 : 340; tray(root, 20, trayY, W - 40, 80, STRIPE[job.chapter]);
  const tgs = new Map(); for (const p of setup.positions) { const t = target(root, `notch:${p}`, 0, 0, U - 6, 150, `Notch ${Math.abs(p)}, ${p < 0 ? 'left' : 'right'}`); tgs.set(p, t); }
  let ang = 0;
  const at = (p, dy) => rot(cx, py, p * U, dy, ang);
  const api = {
    w: W, h: H, root,
    render(pc) {
      const T = seesaw.torque(setup, pc); ang = T === 0 ? 0 : Math.max(-13, Math.min(13, T * 0.7)); plank.style.transform = `rotate(${ang}deg)`;
      for (const [p, t] of tgs) { const [x, y] = at(p, -60); t.style.left = `${x - (U - 6) / 2}px`; t.style.top = `${y - 75}px`; }
      const items = []; const [pxp, pyp] = at(-4, -78); pearl.style.left = `${pxp - pearl.w / 2 + 4}px`; pearl.style.top = `${pyp - 70}px`; pearl.style.transition = 'left 460ms cubic-bezier(.3,1.5,.5,1), top 460ms cubic-bezier(.3,1.5,.5,1)';
      let used = 0; for (const [pos, n] of Object.entries(pc.bales)) for (let k = 0; k < n; k++) { const [x, y] = at(+pos, -46 - k * 58); used++; const top = k === n - 1; items.push({ key: `b${pos}-${k}`, sig: top ? 'top' : 'low', x: x - 32, y: y - 32, w: 64, h: 64, rot: 0, z: 6 + k, make: () => { const b = piece(null, top ? `placed:${pos}` : `under:${pos}-${k}`, weightSprite('bale'), 0, 0, 64, 64, { label: `Bale on notch ${Math.abs(+pos)}`, drag: top }); if (!top) b.style.pointerEvents = 'none'; return b; } }); }
      for (let i = 0; i < setup.bales - used; i++) items.push({ key: `tray${i}`, sig: `t${i}`, x: 40 + i * 78, y: trayY + 8, w: 64, h: 64, make: () => piece(null, i === 0 ? 'bale:0' : `bale:${i}`, weightSprite('bale'), 0, 0, 64, 64, { label: 'A bale' }) });
      layer.sync(items); check.style.opacity = T === 0 && used > 0 ? '1' : '0'; marks.forEach((m) => { m.style.opacity = '1'; });
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return layer.get ? ([...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`)) : null; },
    focus: () => plank, destroy() { root.remove(); },
  };
  return api;
}

export function liftBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 390 : 440; const U = land ? 100 : 78; const x0 = land ? 100 : 56; const py = land ? 220 : 230;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root); const len = setup.len; const plankW = len * U + 90;
  // wall mark behind the boulder
  const mark = mkDiv(root, 'liftmark', 0, py - 150, 140, 4); mark.style.cssText += 'background:#F7F1E3;pointer-events:none;'; const ml = text(root, 'lift mark', 0, py - 176, { size: 17, color: 'var(--paper)' });
  const plank = mkDiv(root, 'plank', x0 - 45, py - 13, plankW, 30); plank.appendChild(el(plankSprite(plankW - 8, 26), plankW, 34)); plank.style.transition = 'transform 700ms cubic-bezier(.3,1.5,.5,1)'; plank.style.pointerEvents = 'none';
  for (let i = 0; i <= len; i++) { const m = mkDiv(plank, 'nm', 45 + i * U - 14, 4, 28, 24); m.textContent = i; m.style.cssText += 'font:700 18px/24px var(--text);color:#14173F;text-align:center;pointer-events:none;'; }
  const log = mkDiv(root, 'roller', 0, py + 20, 60, 60); log.innerHTML = '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#14173F"/><circle cx="30" cy="30" r="22" fill="#B7822E"/><circle cx="30" cy="30" r="12" fill="#DDA03A"/><circle cx="30" cy="30" r="4" fill="#8D3414"/></svg>'; log.style.opacity = '0';
  const trayY = land ? 300 : 340; tray(root, 20, trayY, W - 40, 80, STRIPE[job.chapter]);
  const rail = mkDiv(root, 'rail', x0 - 10, py + 96, len * U + 20, 8); rail.style.cssText += 'background:#8D3414;border:3px solid #14173F;pointer-events:none;';
  const tgs = []; for (const f of setup.fulcrums) tgs.push([f, target(root, `fulcrum:${f}`, x0 + f * U - (U - 10) / 2, py + 40, U - 10, 90, `Rock position ${f}`)]);
  const ntg = new Map(); for (let q = 1; q <= len; q++) ntg.set(q, target(root, `notch:${q}`, 0, 0, U - 8, 140, `Notch ${q}`));
  // a gauge in place of two bare numbers: the push fills a bar, and the boulder is a painted mark it must pass
  const info = mkDiv(root, 'liftgauge', W - 262, 8, 250, 92); info.style.pointerEvents = 'none'; info.innerHTML = '<div class="lgt">Push</div><div class="lgbar"><i class="lgfill"></i><i class="lgmark"></i><b class="lgml">boulder</b></div><div class="lgnum"></div>'; const lgFill = info.querySelector('.lgfill'); const lgMark = info.querySelector('.lgmark'); const lgNum = info.querySelector('.lgnum'); let ang = -5;
  const api = {
    w: W, h: H, root,
    render(pc) {
      const inf = liftInfo(setup, pc); ang = inf.enough ? 11 : inf.lifts ? 5 : -4; plank.style.transformOrigin = `${45 + pc.fulcrum * U}px 50%`; plank.style.transform = `rotate(${ang}deg)`;
      const fx = x0 + pc.fulcrum * U; const pivot = [fx, py + 2]; const at = (p, dy) => rot(pivot[0], pivot[1], (p - pc.fulcrum) * U, dy, ang);
      for (const [q, t] of ntg) { const [x, y] = at(q, -60); t.style.left = `${x - (U - 8) / 2}px`; t.style.top = `${y - 70}px`; t.style.display = q > pc.fulcrum ? 'block' : 'none'; }
      const items = []; const [bx, by] = at(0, -52); items.push({ key: 'boulder', sig: 'b', x: bx - 48, y: by - 56, w: 104, h: 84, z: 4, make: () => { const d = mkDiv(null, 'sprw', 0, 0, 104, 84); d.appendChild(el(rockSprite(46, C.orange), 104, 84)); const tg = document.createElement('div'); tg.textContent = '10'; tg.style.cssText = 'position:absolute;left:30px;top:26px;width:44px;height:36px;background:#F7F1E3;border:3px solid #14173F;font:700 26px/30px var(--text);color:#14173F;text-align:center;'; d.appendChild(tg); d.style.pointerEvents = 'none'; return d; } });
      items.push({ key: 'rock', sig: 'r', x: fx - 40, y: py + 6, w: 90, h: 70, z: 7, make: () => piece(null, 'rock', rockSprite(40, C.indigo), 0, 0, 90, 72, { label: 'The fulcrum rock. Slide it along the rail.' }) });
      const counts = {}; for (const u of pc.units) counts[u] = (counts[u] || 0) + 1; const done = {};
      pc.units.forEach((u, i) => { const k = done[u] = (done[u] || 0) + 1; const [x, y] = at(u, -48 - (k - 1) * 58); const top = k === counts[u]; const isAud = i === 0; items.push({ key: `u${u}-${k}`, sig: `${top}${isAud}`, x: x - 32, y: y - 32, w: 64, h: 64, z: 6 + k, make: () => { const b = piece(null, top ? `placed:${u}` : `under:${u}-${k}`, weightSprite(isAud ? 'audrey' : 'bale'), 0, 0, 64, 64, { label: isAud ? 'Audrey' : 'A bale', drag: top }); if (!top) b.style.pointerEvents = 'none'; return b; } }); });
      for (let i = 0; i < setup.units - pc.units.length; i++) { const aud = pc.units.length === 0 && i === 0 ? true : false; items.push({ key: `t${i}`, sig: `t${i}${aud}`, x: 40 + i * 80, y: trayY + 8, w: 64, h: 64, make: () => piece(null, `unit:${i}`, weightSprite(aud ? 'audrey' : 'bale'), 0, 0, 64, 64, { label: aud ? 'Audrey, one unit of effort' : 'A bale, one unit of effort' }) }); }
      layer.sync(items); const [mx, my] = rot(pivot[0], pivot[1], -pc.fulcrum * U, -52, -4); mark.style.left = `${x0 - 60}px`; mark.style.top = `${py - 150}px`; mark.style.width = '120px'; ml.style.left = `${x0 - 56}px`; ml.style.top = `${py - 178}px`;
      log.style.left = `${x0 + 70}px`; log.style.opacity = inf.enough ? '1' : '0.45';
      { const max = Math.max(inf.loadT * 1.5, inf.effort + 2); lgFill.style.width = `${Math.min(100, (inf.effort / max) * 100)}%`; lgFill.style.background = inf.effort > inf.loadT ? '#F2C85B' : '#19A9A3'; lgMark.style.left = `${(inf.loadT / max) * 100}%`; lgNum.textContent = `${inf.effort} of ${inf.loadT + 1}`; }
      void mx; void my;
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => plank, destroy() { root.remove(); },
  };
  void tgs; return api;
}

export function barrowBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 380 : 450; const U = land ? 82 : 70; const wx = land ? 90 : 60; const wy = land ? 232 : 216;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root);
  const bodyW = (setup.handle + 1.2) * U; const body = mkDiv(root, 'barrow', wx - 60, wy - 110, bodyW + 60, 150); body.style.transformOrigin = '60px 110px'; body.style.transition = 'transform 700ms cubic-bezier(.3,1.5,.5,1)'; body.style.pointerEvents = 'none';
  const bw = Math.ceil(bodyW + 60); const spr = sprite(`barrow:${bw}:${U}`, bw, 150, (P) => {
    const bedL = 72; const bedR = 72 + 5.3 * U; const top = 50; const bot = 98;
    const bed = polyPath([[bedL, top], [bedR, top], [bedR - 40, bot], [bedL + 30, bot]], { amp: 1.2, seed: 3 }); const frame = polyPath([[44, 100], [bedR + 70, 96], [bedR + 70, 108], [44, 112]], { amp: 1, seed: 5 }); const leg = polyPath([[bedR - 50, 100], [bedR - 28, 100], [bedR - 40, 146], [bedR - 64, 146]], { amp: 0.8, seed: 6 }); const grip = polyPath([[bedR + 50, 92], [bedR + 96, 92], [bedR + 96, 112], [bedR + 50, 112]], { amp: 0.8, seed: 7 });
    P.plate((c) => { c.fillStyle = C.night; c.strokeStyle = C.night; c.lineWidth = 6; c.lineJoin = 'round'; for (const sh of [bed, frame, leg, grip]) { c.stroke(sh); c.fill(sh); } }, { reg: 0, speckle: false });
    P.plate((c, T) => { c.fillStyle = C.dust; c.fill(frame); c.fill(grip); c.fillStyle = C.ochre; c.fill(leg); c.fillStyle = C.orange; c.fill(bed); c.fillStyle = C.rust; c.fill(polyPath([[bedL + 4, top + 28], [bedR - 4, top + 28], [bedR - 26, bot - 4], [bedL + 24, bot - 4]], { amp: 1, seed: 9 })); T.cut((g) => { const r = rng(4); for (let i = 0; i < 9; i++) gouge(g, bedL + 20 + r() * (bedR - bedL - 80), top + 8 + r() * 36, 30 + r() * 40, 0.02, 3, { seed: i, bend: 0.01 }); }); }, { reg: 1 });
    P.plate((c) => { c.fillStyle = C.paper; c.fillRect(bedL + 10, top + 4, bedR - bedL - 20, 4); }, { reg: 3, speckle: false });
  }, { regScale: 0.9 }); const cv = document.createElement('canvas'); cv.width = spr.width; cv.height = spr.height; cv.style.cssText = `width:${bw}px;height:150px;display:block;`; cv.getContext('2d').drawImage(spr, 0, 0); body.appendChild(cv);
  const wh = mkDiv(body, 'whl', 60 - 41, 110 - 41, 82, 82); wh.appendChild(el(wheelSprite(36), 82, 82)); wh.style.pointerEvents = 'none';
  const trayY = land ? 290 : 340; tray(root, 20, trayY, W - 40, 80, STRIPE[job.chapter]);
  const tgs = new Map(); for (const s of setup.slots) tgs.set(s, target(root, `slot:${s}`, 0, 0, U - 6, 120, `Slot ${s} from the wheel`));
  const dial = mkDiv(root, 'dial', W - 230, 6, 210, 130); dial.style.pointerEvents = 'none';
  dial.innerHTML = `<svg viewBox="0 0 210 130" width="210" height="130"><path d="M20 112 A85 85 0 0 1 190 112" fill="#F7F1E3" stroke="#14173F" stroke-width="6"/><path id="strong" d="" stroke="#C9531C" stroke-width="5"/><line id="needle" x1="105" y1="112" x2="105" y2="40" stroke="#14173F" stroke-width="5" stroke-linecap="round"/><circle cx="105" cy="112" r="8" fill="#14173F"/><text x="105" y="100" text-anchor="middle" font-family="Andika" font-weight="700" font-size="15" fill="#14173F"></text></svg>`;
  const needle = dial.querySelector('#needle'); const lineA = (f) => { const a = Math.PI - (f / 6) * Math.PI; return [105 + Math.cos(a) * 80, 112 - Math.sin(a) * 80, 105 + Math.cos(a) * 64, 112 - Math.sin(a) * 64]; }; const sl = lineA(setup.strength); dial.querySelector('#strong').setAttribute('d', `M${sl[0]} ${sl[1]} L${sl[2]} ${sl[3]}`); const dl = tick(root, 'dlab', W - 230, 138, 210, 24, '<b>Audrey can lift this much</b>'); dl.style.cssText += 'font:700 15px/1 var(--text);color:#F7F1E3;text-align:center;';
  const api = {
    w: W, h: H, root,
    render(pc) {
      const f = barrowForce(setup, pc); const placed = Object.values(pc.slots).every((x) => x !== null); const lifts = placed && f <= setup.strength; const ang = lifts ? -11 : (Object.values(pc.slots).some((x) => x) ? 0 : 0); body.style.transform = `rotate(${ang}deg)`;
      const pivot = [wx, wy - 6]; const at = (s, dy) => rot(pivot[0], pivot[1], 40 + s * U - 20, dy, ang);
      for (const [s, t] of tgs) { const [x, y] = at(s, -50); t.style.left = `${x - (U - 6) / 2}px`; t.style.top = `${y - 56}px`; }
      const items = []; let k = 0; for (const l of setup.loads) { const s = pc.slots[l.id]; if (s) { const [x, y] = at(s, -62); items.push({ key: l.id, sig: l.id, x: x - 32, y: y - 36, w: 64, h: 64, z: 6, make: () => piece(null, `load:${l.id}`, weightSprite(l.id), 0, 0, 64, 64, { label: `${l.id}, weight ${l.w}` }) }); } else { items.push({ key: l.id, sig: l.id, x: 40 + k * 100, y: trayY + 8, w: 64, h: 64, make: () => piece(null, `load:${l.id}`, weightSprite(l.id), 0, 0, 64, 64, { label: `${l.id}, weight ${l.w}` }) }); } k++; }
      layer.sync(items); layer.map.forEach((n, key) => { let t = n.querySelector('.wt'); if (!t) { t = document.createElement('i'); t.className = 'wt'; n.appendChild(t); } const w = setup.loads.find((l) => l.id === key)?.w; t.textContent = w; });
      const fa = Math.min(f, 6); const a = Math.PI - (fa / 6) * Math.PI; needle.setAttribute('x2', 105 + Math.cos(a) * 72); needle.setAttribute('y2', 112 - Math.sin(a) * 72); dial.querySelector('text').textContent = placed ? '' : '';
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => body, destroy() { root.remove(); },
  };
  return api;
}

export function chimeBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 496 : 580; const U = land ? 56 : 52; const L = setup.rodLen; const ex = land ? 430 : 360; const ys = land ? [128, 252, 376] : [140, 290, 440];
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root); const rods = ['top', 'mid', 'low'];
  const hookEl = mkDiv(root, 'eave', ex - 70, 0, 140, 22); hookEl.style.cssText += 'background:#8D3414;border:3px solid #14173F;pointer-events:none;'; const rodEls = {}; const notchTg = {};
  for (const r of rods) { const d = mkDiv(root, 'rod', 0, 0, L * U + 24, 24); d.appendChild(el(plankSprite(L * U + 16, 16), L * U + 24, 24)); d.style.pointerEvents = 'none'; d.style.transition = 'transform 600ms cubic-bezier(.3,1.5,.5,1), left 460ms, top 460ms'; rodEls[r] = d; for (let n = 1; n < L; n++) notchTg[`${r}.${n}`] = target(root, `notch:${r}.${n}`, 0, 0, 44, 56, `${r} rod, notch ${n}`); }
  const strings = mkDiv(root, 'strings', 0, 0, W, H); strings.style.pointerEvents = 'none'; const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('width', W); sv.setAttribute('height', H); sv.style.position = 'absolute'; strings.appendChild(sv);
  const trayX = land ? 760 : 40; const trayYY = land ? 40 : 480; const trayEl = tray(root, trayX, trayYY, land ? 220 : W - 80, land ? 330 : 120, STRIPE[job.chapter]); trayEl.style.transition = 'opacity 500ms';
  const checks = {}; for (const r of rods) { checks[r] = tick(root, 'rchk', 0, 0, 30, 30, '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M6 21 L15 30 L34 9" fill="none" stroke="#F7F1E3" stroke-width="7" stroke-linecap="round"/></svg>'); }
  const hookTg = {}; for (const k of ['top.right', 'mid.left', 'low.left', 'low.right']) hookTg[k] = target(root, `hook:${k}`, 0, 0, 84, 100, `Hook, ${k.replace('.', ' ')}`);
  const api = {
    w: W, h: H, root,
    render(pc) {
      const info = chimeInfo(setup, pc); const items = []; const line = []; const pos = {};
      const place = (r, hangX, hangY) => { const p = pc.pivots[r]; const x0 = hangX - p * U; const t = info[r].torque; const a = t === 0 ? 0 : Math.max(-9, Math.min(9, t * 0.55)); return { x0, y: hangY, p, a }; };
      const top = place('top', ex, ys[0]); const endL = rot(ex, ys[0], -top.p * U, 8, top.a); const endR = rot(ex, ys[0], (L - top.p) * U, 8, top.a);
      const mid = place('mid', endL[0], ys[1]); const midR = rot(endL[0], ys[1], (L - mid.p) * U, 8, mid.a); const midL = rot(endL[0], ys[1], -mid.p * U, 8, mid.a);
      const low = place('low', midR[0], ys[2]); const lowL = rot(midR[0], ys[2], -low.p * U, 8, low.a); const lowR = rot(midR[0], ys[2], (L - low.p) * U, 8, low.a);
      const R = { top: { ...top, ax: ex, ay: ys[0] }, mid: { ...mid, ax: endL[0], ay: ys[1] }, low: { ...low, ax: midR[0], ay: ys[2] } };
      for (const r of rods) { const o = R[r]; const d = rodEls[r]; d.style.left = `${o.ax - o.p * U - 8}px`; d.style.top = `${o.ay - 4}px`; d.style.transformOrigin = `${o.p * U + 8}px 12px`; d.style.transform = `rotate(${o.a}deg)`; checks[r].style.left = `${o.ax - 15}px`; checks[r].style.top = `${o.ay - 46}px`; checks[r].style.opacity = info[r].level ? '1' : '0'; checks[r].style.pointerEvents = 'none';
        for (let n = 1; n < L; n++) { const [x, y] = rot(o.ax, o.ay, (n - o.p) * U, 12, o.a); const t = notchTg[`${r}.${n}`]; t.style.left = `${x - 22}px`; t.style.top = `${y - 30}px`; } }
      sv.innerHTML = `<g stroke="#14173F" stroke-width="3" fill="none" stroke-linecap="round"><path d="M${ex} 22 L${ex} ${ys[0] - 4}"/><path d="M${endL[0]} ${endL[1]} L${endL[0]} ${ys[1] - 4}"/><path d="M${midR[0]} ${midR[1]} L${midR[0]} ${ys[2] - 4}"/></g>`;
      const slots = { 'top.right': endR, 'mid.left': midL, 'low.left': lowL, 'low.right': lowR };
      for (const [k, t] of Object.entries(hookTg)) { const [x, y] = slots[k]; t.style.left = `${x - 42}px`; t.style.top = `${y - 8}px`; }
      for (const [k, [x, y]] of Object.entries(slots)) { const w = pc.hung[k]; if (w) items.push({ key: `c${w}`, sig: `c${w}`, x: x - 38, y: y + 4, w: 76, h: 96, z: 6, make: () => piece(null, `charm:${w}`, charmSprite(w), 0, 0, 76, 96, { label: `Charm, weight ${w}` }) }); }
      const free = setup.charms.filter((w) => !Object.values(pc.hung).includes(w)); free.forEach((w, i) => items.push({ key: `c${w}`, sig: `c${w}t`, x: trayX + (land ? 20 + (i % 2) * 96 : 20 + i * 100), y: trayYY + (land ? 24 + Math.floor(i / 2) * 140 : 12), w: 76, h: 96, z: 6, make: () => piece(null, `charm:${w}`, charmSprite(w), 0, 0, 76, 96, { label: `Charm, weight ${w}` }) }));
      for (const r of rods) { const o = R[r]; const [x, y] = rot(o.ax, o.ay, 0, 0, 0); items.push({ key: `s${r}`, sig: `s${r}`, x: o.ax - 22, y: o.ay - 40, w: 44, h: 44, z: 8, make: () => piece(null, `string:${r}`, null, 0, 0, 44, 44, { label: `String of the ${r} rod. Slide it along the notches.` }) }); void x; void y; }
      trayEl.style.opacity = free.length ? '1' : '0';
      layer.sync(items); layer.map.forEach((n, key) => { if (key.startsWith('s') && !n.querySelector('svg')) n.innerHTML = '<svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="14" fill="none" stroke="#14173F" stroke-width="7"/><circle cx="22" cy="22" r="14" fill="none" stroke="#F7F1E3" stroke-width="3"/></svg>'; });
      void line; void pos;
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => rodEls.low, destroy() { root.remove(); },
  };
  return api;
}
