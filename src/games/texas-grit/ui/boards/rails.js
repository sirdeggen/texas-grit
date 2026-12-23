import { railSprite, daylight, gapPost, stickSprite, el } from '../../art/pieces.js';
import { animalEl } from '../../art/animals.js';
import { abs, mkDiv, piece, target, tray, text, ghost, genericDrop, genericCanDrop, STRIPE } from './base.js';
import { rails } from '../../rules/index.js';

const U = 72;
export function railsBoard(env) {
  const { ws, land, setup, job } = env; const W = land ? 1000 : 720; const rows = setup.gaps.length; const rowH = setup.yardMarks ? 150 : rows > 1 ? 130 : 150; const maxGap = Math.max(...setup.gaps);
  const X0 = Math.round((W - maxGap * U) / 2); const trayY = rows * rowH + 14; const lineMax = W - 70;
  // pool layout in the tray: wrap lines
  const sorted = [...setup.rails].sort((a, b) => a - b); const pos = {}; let x = 36; let y = trayY + 14; let lines = 1; for (const len of sorted) { const w = len * U + 8; if (x + w > lineMax + 30 && x > 40) { x = 36; y += 84; lines++; } pos[len] = [x, y]; x += w + 16; }
  const H = trayY + 28 + lines * 84 + 8;
  const root = mkDiv(ws, 'bd'); abs(root, 0, 0, W, H); const dyn = mkDiv(root, 'dyn', 0, 0, W, H); let pearl = null;
  // static: posts, sticks, the tray plank
  for (let i = 0; i < rows; i++) { const y0 = i * rowH; const g = setup.gaps[i]; mkDiv(root, 'sprw', X0 - 30, y0 + 34, 32, 96).appendChild(el(gapPost(80, 24), 32, 88)); const rp = mkDiv(root, 'sprw rpost', X0 + g * U + 2, y0 + 34, 32, 96); rp.appendChild(el(gapPost(80, 24), 32, 88)); rp.dataset.gap = i; mkDiv(root, 'sprw', X0 - 4, y0 - 2, g * U + 8, 34).appendChild(el(stickSprite(g, U, setup.yardMarks), g * U + 8, 34)); if (setup.yardMarks) for (let k = 1; k <= Math.floor(g / 3); k++) text(root, `${k} yard${k > 1 ? 's' : ''}`, X0 + k * 3 * U - 100, y0 + 120, { size: 17, w: 100, align: 'right', color: 'var(--paper)' }); }
  tray(root, 18, trayY, W - 36, 28 + lines * 84 + 4, STRIPE[job.chapter]);
  if (land && rows === 1 || (land && rows === 2)) { pearl = animalEl('pearl', 112, 'idle'); abs(pearl, X0 + setup.gaps[0] * U + 40, 36 + (rows > 1 ? 0 : 0), pearl.w, 112); pearl.style.pointerEvents = 'none'; root.appendChild(pearl); }
  for (let i = 0; i < rows; i++) target(root, `gap:${i}`, X0 - 6, i * rowH + 30, setup.gaps[i] * U + 12, 92, `Gap ${i + 1}, ${setup.gaps[i]} feet`);
  const api = {
    w: W, h: H, root,
    render(p, ev) {
      dyn.textContent = '';
      for (let i = 0; i < rows; i++) { let cx = X0; const y0 = i * rowH; for (const len of p.placed[i]) { const b = piece(dyn, `placed:${len}`, railSprite(len, U), cx - 3, y0 + 34, len * U + 8, 80, { label: `Rail, ${len} feet, in gap ${i + 1}` }); if (ev?.placedLen === len && ev.gap === i) b.classList.add('pop'); cx += len * U; }
        const left = setup.gaps[i] - p.placed[i].reduce((a, b) => a + b, 0); if (left > 0) { const d = mkDiv(dyn, 'day', cx, y0 + 38, left * U, 72); d.appendChild(el(daylight(left * U, 72), left * U, 72)); d.style.pointerEvents = 'none'; } else { const k = mkDiv(dyn, 'tick', X0 + setup.gaps[i] * U / 2 - 20, y0 + 40, 40, 40); k.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M6 21 L15 30 L34 9" fill="none" stroke="#14173F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; k.style.opacity = '.0'; } }
      const pool = rails.pool(setup, p); const used = {}; for (const len of sorted) { const idx = pool.filter((x) => x === len).length; used[len] = (used[len] || 0); }
      const seen = {}; for (const len of pool) { seen[len] = (seen[len] || 0) + 1; const [px, py] = pos[len] || [36, trayY + 14]; const off = (seen[len] - 1) * 6; piece(dyn, `rail:${len}`, railSprite(len, U), px - 3 + off, py - 2 + off, len * U + 8, 80, { label: `Rail, ${len} feet` }); }
      const done = rails.solved(setup, p); root.classList.toggle('solved', done);
      if (pearl) { pearl.setPose(done ? 'glad' : 'idle'); pearl.style.transition = 'left 1600ms ease-in-out'; pearl.style.left = `${done ? Math.max(8, X0 - pearl.w - 40) : X0 + setup.gaps[0] * U + 40}px`; }
    },
    canDrop: (a, b) => genericCanDrop(env, a, b),
    drop(from, to, info) { const g = from.startsWith('rail:') ? from : from; const r = genericDrop(env, from, to, info); if (r.res?.refused && r.res.fb === 'rails-long') { const gi = +(to || 'gap:0').split(':')[1]; const len = +from.split(':')[1]; const used = env.get().placed[gi].reduce((a, b) => a + b, 0); const over = used + len - setup.gaps[gi]; const gx = X0 + setup.gaps[gi] * U; ghost(root, gx - 2, gi * rowH + 38, over * U + 4, 72, 1100); const post = root.querySelector(`.rpost[data-gap="${gi}"]`); post?.classList.add('shudder'); setTimeout(() => post?.classList.remove('shudder'), 500); } return r; },
    ref(ref) { return dyn.querySelector(`[data-ref="${ref}"]`) || root.querySelector(`[data-ref="${ref}"]`); },
    hints(g) { return [g.from, g.to].filter(Boolean); },
    destroy() { root.remove(); },
  };
  return api;
}
