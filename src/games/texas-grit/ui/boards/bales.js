import { baleSprite, twineSprite, holeSprite, tileSprite, plankSprite, wheelSprite, trayPlank, el } from '../../art/pieces.js';
import { makePuppet } from '../../art/people.js';
import { button } from '../hud.js';
import { abs, mkDiv, piece, target, tray, text, genericDrop, genericCanDrop, STRIPE } from './base.js';
import { bales as R1, recount as R2 } from '../../rules/index.js';

function wagonBed(root, x, y, w, h) { mkDiv(root, 'wbed', x, y, w, h).appendChild(el(trayPlank(w, h, '#F2C85B', '#B7822E'), w, h)); for (const wx of [x + w * 0.1, x + w * 0.72]) { const d = mkDiv(root, 'whl', wx, y + h - 40, 82, 82); d.appendChild(el(wheelSprite(36), 82, 82)); d.style.pointerEvents = 'none'; } }
const numPlate = (root, x, y, w, h, label, cls = '') => { const d = mkDiv(root, `nplate ${cls}`, x, y, w, h); d.innerHTML = `<span class="nl">${label}</span><b class="nv"></b>`; d.style.flexDirection = 'row'; d.style.gap = '14px'; d.style.zIndex = '6'; return d; };

export function balesBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const slots = setup.slots; const perRow = 6; const rows = Math.ceil(slots / perRow);
  const root = mkDiv(ws, 'bd'); const dyn = mkDiv(root, 'dyn', 0, 0, W, 10);
  const bedX = land ? 300 : 60; const bedY = land ? 30 : 296; const bedW = perRow * 100 + 20; const bedH = rows * 110 + 40;
  const H = land ? 410 : bedY + bedH + 120; abs(root, 0, 0, W, H); dyn.style.height = `${H}px`;
  wagonBed(root, bedX - 10, bedY - 10, bedW, bedH);
  const plY = land ? 338 : bedY + bedH + 44; const need = numPlate(root, land ? 390 : 60, plY, 270, 58, 'The wagon needs'); need.querySelector('.nv').textContent = setup.need;
  const live = numPlate(root, land ? 690 : 380, plY, 270, 58, 'On the wagon', 'live'); const liveV = live.querySelector('.nv');
  target(root, 'wagon', bedX - 10, bedY - 10, bedW, bedH, 'The wagon bed');
  const pileX = 16; const pileY = land ? 8 : 0;
  const tg = target(root, 'barn:ones', pileX, pileY + (land ? 214 : 110), land ? 270 : 330, 140, 'The loose bales'); void tg;
  let tools = null; if (setup.tie) { tools = null; }
  const api = {
    w: W, h: H, root,
    render(p, ev) {
      dyn.textContent = '';
      // tied tens, in rows of three
      for (let i = 0; i < p.tens; i++) { const x = pileX + (i % 3) * 94; const y = pileY + Math.floor(i / 3) * 100; const top = i === p.tens - 1; const b = piece(dyn, top ? 'barn:ten' : `barn:ten#${i}`, baleSprite('ten'), x, y, 96, 96, { label: 'A tied stack of ten bales', drag: top }); if (!top) b.style.pointerEvents = 'none'; }
      // loose bales: a heap of at most 12, the top one can be lifted
      const nShow = Math.min(p.ones, 12); const baseY = pileY + (land ? 214 : 110); const rowsN = [5, 4, 2, 1]; let idx = 0;
      for (let row = 0; row < rowsN.length && idx < nShow; row++) for (let col = 0; col < rowsN[row] && idx < nShow; col++, idx++) { const top = idx === nShow - 1; const x = pileX + col * 56 + row * 28; const y = baseY + 96 - row * 40; const b = piece(dyn, top ? 'barn:one' : `barn:one#${idx}`, baleSprite('one'), x, y, 68, 54, { label: 'A loose bale', drag: top }); b.style.zIndex = String(4 + row); if (!top) b.style.pointerEvents = 'none'; }
      const tg2 = mkDiv(dyn, 'tagbox', pileX + 4, baseY + 152, 170, 40); tg2.innerHTML = `<b>${p.ones}</b><i>loose bales</i>`;
      if (setup.tie) piece(dyn, 'tool:twine', twineSprite(), land ? 296 : 330, land ? 296 : 150, 88, 88, { label: 'Twine. Drop it on the loose bales to tie ten.' });
      // the wagon
      p.loaded.forEach((x, i) => { const cx = bedX + (i % perRow) * 100; const cy = bedY + Math.floor(i / perRow) * 110; const ten = x === 't'; const b = piece(dyn, `loaded:${i}`, baleSprite(ten ? 'ten' : 'one'), cx + (ten ? 2 : 10), cy + (ten ? 2 : 22), ten ? 96 : 80, ten ? 96 : 64, { label: ten ? 'Ten bales, on the wagon' : 'One bale, on the wagon' }); if (ev?.p && i === p.loaded.length - 1) b.classList.add('pop'); });
      for (let i = p.loaded.length; i < slots; i++) { const cx = bedX + (i % perRow) * 100; const cy = bedY + Math.floor(i / perRow) * 110; const s = mkDiv(dyn, 'slotn', cx + 4, cy + 4, 92, 98); s.innerHTML = `<i>${i + 1}</i>`; }
      liveV.textContent = R1.total(p); live.classList.toggle('ok', R1.total(p) === setup.need);
    },
    canDrop: (a, b) => genericCanDrop(env, a, b),
    drop(from, to) { if (!to && from.startsWith('loaded:')) to = 'barn'; if (!to) return { accepted: false }; if (from.startsWith('loaded:') && to !== 'barn' && to !== 'barn:ones') to = 'barn'; const r = env.act({ kind: 'drag', from, to: to === 'barn:ones' && from.startsWith('loaded') ? 'barn' : to }); return { accepted: !!r && !r.refused }; },
    ref(ref) { return dyn.querySelector(`[data-ref="${ref}"]`) || root.querySelector(`[data-ref="${ref}"]`); },
    onRefuse(g, r) { if (r.fb === 'bales-full') { const w = root.querySelector('.wbed'); w?.classList.add('shudder'); setTimeout(() => w?.classList.remove('shudder'), 450); } },
    focus: () => root.querySelector('[data-ref="wagon"]'),
    destroy() { root.remove(); },
  };
  // loaded pieces drop on the barn pile to return: add a target over the whole pile area
  target(root, 'barn', pileX - 6, pileY - 6, land ? 290 : 330, land ? 360 : 270, 'The barn pile');
  return api;
}

export function recountBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const H = land ? 430 : 720;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const dyn = mkDiv(root, 'dyn', 0, 0, W, H);
  const wagX = land ? 16 : 20; const wagY = land ? 30 : 10; const wagW = land ? 330 : 680; const wagH = land ? 250 : 250;
  wagonBed(root, wagX, wagY, wagW, wagH);
  const bX = land ? 380 : 80; const bY = land ? 10 : 290; const holeS = 56;
  mkDiv(root, 'cboard', bX - 14, bY - 8, 10 * 60 + 28, 2 * 66 + 24).appendChild(el(trayPlank(10 * 60 + 28, 2 * 66 + 24, '#9ADBD2', '#B7822E'), 10 * 60 + 28, 2 * 66 + 24));
  target(root, 'board', bX - 14, bY - 8, 10 * 60 + 28, 2 * 66 + 24, 'The counting board');
  target(root, 'row:1', bX - 14, bY - 8, 10 * 60 + 28, 70, 'Row one of the counting board'); target(root, 'row:2', bX - 14, bY + 58, 10 * 60 + 28, 70, 'Row two of the counting board');
  const slipX = land ? 400 : 100; const slipY = land ? 192 : 440; const rackY = land ? 350 : 612;
  const sl = mkDiv(root, 'slip', slipX, slipY, 270, 140); sl.innerHTML = '<i>Bella\'s slip</i><span class="sd" data-d="0"></span><span class="sd" data-d="1"></span>';
  target(root, 'slot:tens', slipX + 24, slipY + 30, 100, 100, 'Tens digit of the slip'); target(root, 'slot:ones', slipX + 146, slipY + 30, 100, 100, 'Ones digit of the slip');
  const give = button(() => env.act({ kind: 'press', from: 'give' }), { icon: 'give', label: 'Give to Bella', cls: 'primary', w: 160, h: 96, name: 'give', aria: 'Give the slip to Bella' }); give.style.position = 'absolute'; give.style.left = `${slipX + 290}px`; give.style.top = `${slipY + 20}px`; give.style.setProperty('--bw', '160px'); give.style.setProperty('--bh', '96px'); root.appendChild(give); give.dataset.ref = 'give';
  const bella = makePuppet('bella', land ? 200 : 180, { pose: 'idle' }); bella.el.style.cssText += `left:${land ? 858 : 590}px;top:${land ? 146 : 440}px;position:absolute;`; root.appendChild(bella.el);
  const hole = (filled, i) => { const cv = holeSprite(filled); return cv; };
  const api = {
    w: W, h: H, root,
    render(p, ev) {
      dyn.textContent = '';
      p.stacks.forEach((n, i) => { const cx = wagX + 18 + (i % 3) * 100; const cy = wagY + 22 + Math.floor(i / 3) * 110; if (n > 0) { const cut = (10 - n) * 9; if (cut) { const gp = mkDiv(dyn, 'gapst', cx + 2, cy + 2, 92, cut + 2); gp.style.cssText += 'border:3px dashed rgba(247,241,227,.55);border-bottom:0;border-radius:6px 6px 0 0;pointer-events:none;'; } piece(dyn, `stack:${i}`, baleSprite('ten'), cx, cy + cut, 96, 96 - cut, { label: n < 10 ? 'A tied stack, a little short. Drag it to the counting board to count it.' : 'A tied stack. Drag it to the counting board to count it.' }); } else { const g = mkDiv(dyn, 'emptyst', cx, cy, 96, 96); g.innerHTML = '<i></i>'; } });
      if (p.loose > 0) piece(dyn, 'loose', baleSprite('one'), wagX + wagW - 120, wagY + wagH - 60, 80, 64, { label: 'Two loose bales. Drag them to the board.' });
      for (let k = 0; k < 20; k++) { const row = Math.floor(k / 10); const col = k % 10; const filled = k < p.board; const h = mkDiv(dyn, 'hole', bX + col * 60, bY + row * 66, holeS, holeS); h.appendChild(el(hole(filled), 56, 56)); h.style.pointerEvents = 'none'; if (filled && ev?.counted) h.style.animation = `popin 220ms ${k * 40}ms both`; }
      piece(dyn, 'tool:twine', twineSprite(), bX + 612 > W - 60 ? bX + 580 : bX + 612, bY + 8, 88, 88, { label: 'Twine. Drop it on a full row to tie ten.' });
      for (let d = 0; d < 10; d++) piece(dyn, `tile:${d}`, tileSprite(d), (land ? 330 : 40) + d * 66, rackY, 64, 64, { label: `Number ${d}` });
      const dig = sl.querySelectorAll('.sd'); dig[0].textContent = p.slip[0] === null ? '' : p.slip[0]; dig[1].textContent = p.slip[1] === null ? '' : p.slip[1];
      const tot = mkDiv(dyn, 'tagbox', land ? bX - 14 : bX + 300, land ? bY + 142 : bY + 142, 190, 36); tot.innerHTML = `<b>${p.board}</b><i>bales counted</i>`;
      sl.querySelectorAll('.sd').forEach((d, i) => { d.onclick = null; });
      bella.setPose(ev?.given !== undefined || p.given ? 'glad' : 'idle');
    },
    canDrop: (a, b) => genericCanDrop(env, a, b),
    drop(from, to) { if (!to) return { accepted: false }; const r = env.act({ kind: 'drag', from, to }); return { accepted: !!r && !r.refused }; },
    ref(ref) { if (ref === 'give') return give; return dyn.querySelector(`[data-ref="${ref}"]`) || root.querySelector(`[data-ref="${ref}"]`); },
    focus: () => root.querySelector('[data-ref="board"]'),
    tapTarget(ref) { if (ref === 'slot:tens' || ref === 'slot:ones') env.act({ kind: 'tap', from: ref }); },
    destroy() { root.remove(); },
  };
  // tapping a filled slip digit clears it
  sl.addEventListener('pointerdown', (e) => { const d = e.target.closest('.sd'); if (d) { e.preventDefault(); env.act({ kind: 'tap', from: `slot:${d.dataset.d === '0' ? 'tens' : 'ones'}` }); } });
  return api;
}
