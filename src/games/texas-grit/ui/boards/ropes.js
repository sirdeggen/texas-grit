// The hoist, the windlass and the tackle: ropes, wheels and cranks that pull exactly as hard as the numbers say.
import { wheelSprite, weightSprite, baleSprite, drumSprite, crankSprite, el, plankSprite, trayPlank } from '../../art/pieces.js';
import { button } from '../hud.js';
import { abs, mkDiv, piece, target, tray, text, Layer, genericCanDrop, STRIPE } from './base.js';
import { windlassForce, tackleN, hoist as RH } from '../../rules/index.js';
import { C } from '../../art/ink.js';

const svgEl = (w, h) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;'; return s; };
const dropSimple = (env) => (from, to) => { let dest = to; if (!dest && (from === 'wheel' || from.startsWith('placed:'))) dest = 'tray'; if (!dest) return { accepted: false }; const r = env.act({ kind: 'drag', from, to: dest }); return { accepted: !!r && !r.refused }; };
const dial = (root, x, y, max, line) => { const d = mkDiv(root, 'dial', x, y, 190, 120); d.style.pointerEvents = 'none'; const a = (v, r) => { const t = Math.PI - (v / max) * Math.PI; return [95 + Math.cos(t) * r, 108 - Math.sin(t) * r]; }; const [x1, y1] = a(line, 78); const [x2, y2] = a(line, 58); d.innerHTML = `<svg viewBox="0 0 190 120" width="190" height="120"><path d="M17 108 A78 78 0 0 1 173 108" fill="#F7F1E3" stroke="#14173F" stroke-width="6"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#C9531C" stroke-width="6"/><line class="nd" x1="95" y1="108" x2="95" y2="42" stroke="#14173F" stroke-width="5" stroke-linecap="round"/><circle cx="95" cy="108" r="8" fill="#14173F"/></svg>`; const nd = d.querySelector('.nd'); return { el: d, set(v) { const t = Math.PI - (Math.min(max, v) / max) * Math.PI; nd.setAttribute('x2', 95 + Math.cos(t) * 66); nd.setAttribute('y2', 108 - Math.sin(t) * 66); } }; };
const label = (root, t, x, y, w) => { const d = mkDiv(root, 'dlab', x, y, w, 20); d.textContent = t; d.style.cssText += 'font:700 15px/1.15 var(--text);color:#F7F1E3;text-align:center;pointer-events:none;height:auto;white-space:normal;'; return d; };

export function hoistBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 420 : 470; const gx = (n) => (land ? 150 + (n - 1) * 160 : 80 + (n - 1) * 140); const beamY = 120; const groundY = land ? 330 : 380;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const wall = mkDiv(root, 'wall', 0, 0, W, 250); wall.style.cssText += 'background:#8D3414;border-bottom:6px solid #14173F;opacity:.0;';
  const loft = mkDiv(root, 'loft', land ? 140 : 40, 6, land ? 700 : 640, 74); loft.style.cssText += 'background:#14173F;border:5px solid #DDA03A;pointer-events:none;'; const lt = text(root, 'LOFT', land ? 150 : 50, 24, { size: 22, color: 'var(--gold)' });
  const beam = mkDiv(root, 'beam', land ? 60 : 20, beamY, land ? 880 : 680, 26); beam.appendChild(el(plankSprite(land ? 872 : 672, 22), land ? 880 : 680, 30)); beam.style.pointerEvents = 'none';
  const sv = svgEl(W, H); root.appendChild(sv); const layer = new Layer(root);
  for (let n = 1; n <= setup.hooks; n++) { target(root, `hook:${n}`, gx(n) - 46, beamY - 16, 92, 100, `Hook ${n}`); const t = text(root, n, gx(n) - 8, beamY - 40, { size: 24, color: 'var(--paper)' }); void t; }
  tray(root, land ? 40 : 20, land ? 346 : 400, land ? 340 : 330, 70, STRIPE[job.chapter]); target(root, 'tray', land ? 40 : 20, land ? 346 : 400, land ? 340 : 330, 70, 'The tray');
  const handX = land ? 900 : 650; const hand = piece(root, 'rope', null, handX - 40, groundY - 140, 80, 100, { label: 'The rope. Pull it down.' }); hand.innerHTML = '<svg viewBox="0 0 80 100" width="80" height="100"><path d="M40 0 V70" stroke="#14173F" stroke-width="12"/><path d="M40 0 V70" stroke="#DDA03A" stroke-width="6"/><rect x="22" y="62" width="36" height="32" rx="10" fill="#14173F"/><rect x="26" y="66" width="28" height="24" rx="8" fill="#F2D0B1"/></svg>';
  target(root, 'ground', land ? 440 : 60, groundY + 20, land ? 540 : 620, 60, 'Pull down to the ground');
  const feed = mkDiv(root, 'dlab', land ? 440 : 60, groundY + 28, land ? 540 : 620, 40); feed.textContent = 'Pull the rope down here'; feed.style.cssText += 'font:700 19px/40px var(--text);color:#F7F1E3;text-align:center;pointer-events:none;border-top:4px dotted #F7F1E3;';
  const api = {
    w: W, h: H, root,
    render(pc, ev) {
      const items = []; const wheelAt = pc.wheel;
      for (const l of setup.loads) { const lifted = pc.up.includes(l.id); const x = gx(l.x); const y = lifted ? 18 : groundY - 64; items.push({ key: l.id, sig: l.id, x: x - 40, y, w: 80, h: 64, z: 4, make: () => { const d = mkDiv(null, 'sprw', 0, 0, 80, 64); d.appendChild(el(baleSprite('one'), 88, 72)); d.style.pointerEvents = 'none'; return d; } }); }
      if (wheelAt) items.push({ key: 'wheel', sig: 'w', x: gx(wheelAt) - 38, y: beamY + 18, w: 76, h: 76, z: 7, make: () => piece(null, 'wheel', wheelSprite(34), 0, 0, 78, 78, { label: 'The pulley wheel, hung on a hook' }) });
      else items.push({ key: 'wheel', sig: 'wt', x: land ? 70 : 50, y: land ? 350 : 404, w: 76, h: 76, z: 7, make: () => piece(null, 'wheel', wheelSprite(34), 0, 0, 78, 78, { label: 'The pulley wheel' }) });
      layer.sync(items);
      // ropes
      let d = ''; const hy = groundY - 40; for (const l of setup.loads) { const lifted = pc.up.includes(l.id); const bx = gx(l.x); const by = lifted ? 58 : groundY - 64; if (wheelAt === l.x) { d += `<path d="M${bx} ${by} L${bx} ${beamY + 54} L${handX} ${lifted ? hy + 40 : hy}" />`; } else if (!lifted) d += `<path d="M${bx} ${by} q6 -34 0 -60" stroke-dasharray="4 6"/>`; }
      sv.innerHTML = `<g fill="none" stroke="#14173F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${d}</g><g fill="none" stroke="#DDA03A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
      hand.style.left = `${handX - 40}px`; hand.style.top = `${pc.up.length && wheelAt && setup.loads.some((l) => l.x === wheelAt && pc.up.includes(l.id)) ? groundY - 70 : groundY - 140}px`;
    },
    onResult() {},
    onRefuse(g, r) { if (r.fb === 'hoist-swing') { const near = setup.loads.filter((l) => !env.get().up.includes(l.id)).sort((a, b) => Math.abs(a.x - env.get().wheel) - Math.abs(b.x - env.get().wheel))[0]; const n = layer.get(near?.id); if (n) { n.classList.add('swingb'); n.style.transition = 'transform 500ms'; n.style.transform = `translateX(${(env.get().wheel - near.x) * 60}px) rotate(${(env.get().wheel - near.x) * 12}deg)`; setTimeout(() => { n.style.transform = ''; n.classList.remove('swingb'); }, 800); } } },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => beam, destroy() { root.remove(); },
  };
  void wall; void lt; void RH; return api;
}

export function windlassBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 390 : 700; const ax = land ? 200 : 210; const ay = 110;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root); const sv = svgEl(W, H); root.appendChild(sv);
  // the well house
  const house = mkDiv(root, 'house', ax - 190, 30, 380, 300); house.innerHTML = '<svg viewBox="0 0 380 300" width="380" height="300"><path d="M10 80 L190 10 L370 80 L360 98 L190 34 L20 98Z" fill="#14173F"/><path d="M26 82 L190 20 L354 82 L346 90 L190 30 L34 90Z" fill="#C9531C"/><rect x="26" y="90" width="22" height="200" fill="#14173F"/><rect x="332" y="90" width="22" height="200" fill="#14173F"/><rect x="30" y="94" width="14" height="194" fill="#DDA03A"/><rect x="336" y="94" width="14" height="194" fill="#DDA03A"/><rect x="10" y="270" width="360" height="30" fill="#14173F"/><rect x="14" y="274" width="352" height="22" fill="#B7822E"/><rect x="90" y="274" width="200" height="22" fill="#0B0D2B"/></svg>'; house.style.pointerEvents = 'none';
  target(root, 'axle', ax - 90, ay - 50, 180, 120, 'The axle');
  const shelfX = land ? 610 : 40; const shelfY = land ? 10 : 340; tray(root, shelfX, shelfY, land ? 380 : W - 80, land ? 370 : 350, STRIPE[job.chapter]); label(root, 'Drums', shelfX + 20, shelfY + 20, 80); label(root, 'Cranks', shelfX + 20, shelfY + (land ? 150 : 130), 80);
  const sc = dial(root, land ? 410 : 450, 6, 6, setup.strength); const scl = label(root, 'Audrey can turn this much', land ? 400 : 440, 124, 210); void scl; const fl = text(root, '', land ? 400 : 440, 184, { size: 20, color: 'var(--gold)', w: land ? 196 : 240 }); fl.style.whiteSpace = 'normal'; fl.style.lineHeight = '1.1';
  const turn = button(() => env.act({ kind: 'press', from: 'turn' }), { icon: 'turn-right', label: 'Turn', cls: 'primary', w: 120, h: 96, name: 'turn', repeat: true }); turn.style.position = 'absolute'; turn.style.left = `${land ? 440 : 480}px`; turn.style.top = `${land ? 270 : 230}px`; turn.dataset.ref = 'turn'; root.appendChild(turn);
  const api = {
    w: W, h: H, root,
    render(pc) {
      const items = []; const bucketY = 280 - pc.lifted * 170;
      if (pc.drum) items.push({ key: 'dm', sig: `d${pc.drum}`, x: ax - 75, y: ay - 20 - pc.drum * 6, w: 150, h: 40 + pc.drum * 22, z: 3, make: () => { const d = mkDiv(null, 'sprw', 0, 0, 150, 40 + pc.drum * 22 + 8); d.appendChild(el(drumSprite(pc.drum), 150, 48 + pc.drum * 22)); d.style.pointerEvents = 'none'; return d; } });
      if (pc.crank) items.push({ key: 'cr', sig: `c${pc.crank}`, x: ax + 50, y: ay - 26, w: pc.crank * 30 + 60, h: 76, z: 4, rot: pc.lifted * 360 * 3, origin: '16px 38px', make: () => { const d = mkDiv(null, 'sprw', 0, 0, pc.crank * 30 + 60, 76); d.appendChild(el(crankSprite(pc.crank), pc.crank * 30 + 60, 76)); d.style.pointerEvents = 'none'; return d; } });
      items.push({ key: 'bucket', sig: 'bk', x: ax - 34, y: bucketY, w: 68, h: 76, z: 5, make: () => { const d = mkDiv(null, 'sprw', 0, 0, 68, 76); d.innerHTML = `<svg viewBox="0 0 68 76" width="68" height="76"><path d="M6 14 H62 L56 70 H12Z" fill="#14173F"/><path d="M11 18 H57 L52 64 H16Z" fill="#B7822E"/><path d="M10 14 Q34 -8 58 14" fill="none" stroke="#14173F" stroke-width="5"/><rect x="22" y="30" width="24" height="24" fill="#F7F1E3"/><text x="34" y="50" text-anchor="middle" font-family="Andika" font-weight="700" font-size="22" fill="#14173F">${setup.weight}</text></svg>`; d.style.pointerEvents = 'none'; return d; } });
      setup.drums.forEach((r, i) => items.push({ key: `sd${r}`, sig: `sd${r}${pc.drum === r}`, x: shelfX + 14 + i * 122, y: shelfY + 44, w: 118, h: 44 + r * 20, z: 6, make: () => { const b = piece(null, `drum:${r}`, drumSprite(r), 0, 0, 118, 44 + r * 18, { label: `Drum, ${['thin', 'medium', 'fat'][r - 1]}, size ${r}` }); b.style.opacity = pc.drum === r ? '.45' : '1'; return b; } }));
      setup.cranks.forEach((c, i) => items.push({ key: `sc${c}`, sig: `sc${c}${pc.crank === c}`, x: shelfX + 16, y: shelfY + (land ? 150 : 130) + 2 + i * 48, w: c * 30 + 60, h: 76, z: 6, make: () => { const b = piece(null, `crank:${c}`, crankSprite(c), 0, 0, c * 30 + 60, 76, { label: `Crank with ${c} notches` }); b.style.opacity = pc.crank === c ? '.45' : '1'; return b; } }));
      layer.sync(items); const f = windlassForce(setup, pc); sc.set(f || 0); fl.textContent = f === null ? 'Pick a drum and a crank' : `Turning needs ${f.toFixed ? +f.toFixed(2) : f}. She can turn ${setup.strength}.`;
      sv.innerHTML = `<g stroke="#14173F" stroke-width="6" fill="none"><path d="M${ax} ${ay + (pc.drum ? pc.drum * 8 : 20)} V${bucketY}"/></g><g stroke="#DDA03A" stroke-width="3" fill="none"><path d="M${ax} ${ay + (pc.drum ? pc.drum * 8 : 20)} V${bucketY}"/></g>`;
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop(from, to) { if (!to) return { accepted: false }; const r = env.act({ kind: 'drag', from, to }); return { accepted: !!r && !r.refused }; },
    ref(ref) { if (ref === 'turn') return turn; return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    onRefuse(g, r) { if (r.fb === 'windlass-hard') { const c = layer.get('cr'); c?.classList.add('shudder'); setTimeout(() => c?.classList.remove('shudder'), 450); } },
    focus: () => root.querySelector('[data-ref="axle"]'), destroy() { root.remove(); },
  };
  return api;
}

export function tackleBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 440 : 600; const NOTCH = 48; const topY = 40; const baseBeam = land ? 270 : 300; const cxm = land ? 360 : 330;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const layer = new Layer(root); const sv = svgEl(W, H); root.appendChild(sv);
  const bar = mkDiv(root, 'tbar', cxm - 240, topY - 14, 480, 22); bar.appendChild(el(plankSprite(472, 18), 480, 26)); bar.style.pointerEvents = 'none';
  const slotX = (side, i, n) => cxm - 150 + (i * 300) / Math.max(1, n - 1 || 1) * (n > 1 ? 1 : 0) + (n === 1 ? 150 : 0);
  const topX = (i) => cxm - 120 + i * 120; const botX = (i) => cxm - 120 + i * 120 + 0;
  for (let i = 0; i < setup.top; i++) target(root, `top:${i}`, topX(i) - 40, topY + 6, 80, 80, `Hook above, ${i + 1}`);
  const heightMark = mkDiv(root, 'hmark', cxm - 250, 0, 500, 4); heightMark.style.cssText += 'background:#F7F1E3;pointer-events:none;'; const hl = text(root, 'height mark', land ? cxm + 262 : 18, 0, { size: 17, color: 'var(--paper)' });
  const beam = mkDiv(root, 'tbeam', cxm - 190, 0, 380, 70); beam.style.cssText += 'transition:top 500ms cubic-bezier(.3,1.5,.5,1);pointer-events:none;'; beam.innerHTML = `<div style="position:absolute;left:0;right:0;top:30px;height:34px;background:#8D3414;border:4px solid #14173F"></div><div style="position:absolute;left:150px;top:36px;width:80px;height:22px;background:#F7F1E3;border:3px solid #14173F;font:700 20px/20px var(--text);color:#14173F;text-align:center">${setup.weight}</div>`;
  const bTg = []; for (let i = 0; i < setup.bottom; i++) bTg.push(target(root, `bottom:${i}`, 0, 0, 80, 80, `Hook on the beam, ${i + 1}`));
  const trayX = land ? 700 : 40; const trayY = land ? 220 : 400; tray(root, trayX, trayY, land ? 280 : W - 80, land ? 180 : 100, STRIPE[job.chapter]); target(root, 'tray', trayX, trayY, land ? 280 : W - 80, land ? 180 : 100, 'The tray');
  const sc = dial(root, land ? 780 : 480, 6, 6, setup.strength); label(root, 'Audrey can pull this much', land ? 770 : 470, 124, 210); const fl = text(root, '', land ? 770 : 470, 176, { size: 17, color: 'var(--gold)', w: 210 }); fl.style.whiteSpace = 'normal'; fl.style.lineHeight = '1.15';
  const ropeX = land ? 600 : 130; const coil = piece(root, 'rope', null, ropeX - 40, land ? 330 : 306, 100, 90, { label: 'The rope end. Pull it down.' }); coil.innerHTML = '<svg viewBox="0 0 100 90" width="100" height="90"><circle cx="50" cy="50" r="34" fill="#14173F"/><circle cx="50" cy="50" r="28" fill="#DDA03A"/><circle cx="50" cy="50" r="18" fill="#B7822E"/><circle cx="50" cy="50" r="7" fill="#14173F"/><path d="M50 16 V0" stroke="#14173F" stroke-width="10"/><path d="M50 16 V0" stroke="#DDA03A" stroke-width="5"/></svg>';
  target(root, 'ground', 40, H - 56, land ? 640 : 640, 50, 'Pull down to the ground'); const feed = mkDiv(root, 'dlab', 40, H - 52, land ? 640 : 640, 40); feed.textContent = 'Pull the rope down here'; feed.style.cssText += 'font:700 19px/40px var(--text);color:#F7F1E3;text-align:center;pointer-events:none;border-top:4px dotted #F7F1E3;';
  const rope = mkDiv(root, 'ropeinfo', land ? 560 : 560, land ? 414 : 414, 200, 20); void rope;
  const api = {
    w: W, h: H, root,
    render(pc) {
      const items = []; const by = baseBeam - pc.rise * NOTCH; beam.style.top = `${by}px`; const hmY = baseBeam - setup.height * NOTCH; heightMark.style.top = `${hmY + 32}px`; hl.style.top = `${hmY + 24}px`;
      bTg.forEach((t, i) => { t.style.left = `${botX(i) - 40}px`; t.style.top = `${by - 40}px`; });
      for (let i = 0; i < pc.top; i++) items.push({ key: `t${i}`, sig: 'tw', x: topX(i) - 38, y: topY + 8, w: 76, h: 76, z: 6, make: () => piece(null, `placed:top:${i}`, wheelSprite(34), 0, 0, 78, 78, { label: 'A wheel above' }) });
      for (let i = 0; i < pc.bottom; i++) items.push({ key: `b${i}`, sig: 'bw', x: botX(i) - 38, y: by - 38, w: 76, h: 76, z: 6, make: () => piece(null, `placed:bottom:${i}`, wheelSprite(34), 0, 0, 78, 78, { label: 'A wheel on the beam' }) });
      const free = setup.top + setup.bottom - pc.top - pc.bottom; for (let i = 0; i < free; i++) items.push({ key: `f${i}`, sig: `f${i}`, x: trayX + 20 + (i % (land ? 3 : 6)) * 84, y: trayY + 20 + Math.floor(i / (land ? 3 : 6)) * 84, w: 76, h: 76, z: 6, make: () => piece(null, `wheel:${i}`, wheelSprite(34), 0, 0, 78, 78, { label: 'A wheel' }) });
      layer.sync(items);
      // rope: over each wheel above, down to the beam wheels, finally out to the rope end
      let d = ''; const n = tackleN(pc); const reach = pc.bottom > pc.top || pc.top < 1;
      for (let i = 0; i < pc.bottom; i++) d += `<path d="M${botX(i) - 28} ${by} V${topY + 46}"/><path d="M${botX(i) + 28} ${by} V${topY + 46}"/>`; if (pc.bottom === 0) d += `<path d="M${cxm} ${by + 30} V${topY + 46}"/>`;
      d += `<path d="M${topX(Math.max(0, pc.top - 1)) + 30} ${topY + 46} Q${(topX(Math.max(0, pc.top - 1)) + ropeX) / 2} ${topY + 120} ${ropeX + 10} ${reach ? 200 : 340}"/>`;
      sv.innerHTML = `<g fill="none" stroke="#14173F" stroke-width="7" stroke-linecap="round">${d}</g><g fill="none" stroke="#DDA03A" stroke-width="3" stroke-linecap="round">${d}</g>`;
      const f = setup.weight / n; sc.set(f); fl.textContent = `Pulling needs ${+f.toFixed(2)}. She can pull ${setup.strength}.`; void slotX; coil.style.left = `${ropeX - 40}px`;
    },
    canDrop: (a, b) => genericCanDrop(env, a, b), drop: dropSimple(env),
    ref(ref) { return [...layer.map.values()].find((n) => n.dataset.ref === ref) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => bar, destroy() { root.remove(); },
  };
  return api;
}
