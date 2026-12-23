// Drag and tap-tap for pieces on the work ground, with a keyboard path. Pieces are `.pc[data-ref]`, targets are `.tg[data-ref]`.
// The board answers canDrop(from, to) and drop(from, to|null, info); the engine only moves things and picks the nearest legal target.
const SLOP = 10; const TAP_MS = 400; const SNAP = 48;

export function createPointer(root, board, { reduced = false } = {}) {
  let held = null; let selected = null; let ghost = null; let raf = 0; let destroyed = false; let secondary = false;
  const scale = () => board.scale?.() || 1;
  const targetsFor = (ref) => [...root.querySelectorAll('.tg[data-ref]')].filter((t) => t.dataset.ref && board.canDrop(ref, t.dataset.ref));
  const clearGlow = () => { for (const t of root.querySelectorAll('.tg.legal,.tg.near')) t.classList.remove('legal', 'near'); };
  const glow = (ref) => { clearGlow(); for (const t of targetsFor(ref)) t.classList.add('legal'); };
  const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  function nearest(ref, px, py, pieceCenter) {
    let best = null; let bd = Infinity; const snap = SNAP * scale();
    for (const t of targetsFor(ref)) { const [cx, cy, r] = center(t); const inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
      const d = (inside ? 0 : Math.min(Math.hypot(cx - px, cy - py), pieceCenter ? Math.hypot(cx - pieceCenter[0], cy - pieceCenter[1]) : 1e9)) + (r.width * r.height) * 1e-7; const lim = inside ? 1e9 : snap + Math.min(r.width, r.height) / 2; if (d < bd && d <= lim) { bd = d; best = t; } }
    return best;
  }
  const deselect = () => { if (selected) { selected.classList.remove('sel'); selected = null; } clearGlow(); };
  const select = (el) => { deselect(); selected = el; el.classList.add('sel'); glow(el.dataset.ref); board.onSelect?.(el.dataset.ref); };
  function perform(from, to, info) { const r = board.drop(from, to, info); return r; }

  function down(e) {
    if (destroyed || board.busy?.()) return;
    const el = e.target.closest?.('.pc[data-ref]'); const tg = e.target.closest?.('.tg[data-ref]');
    if (held) { secondary = true; return; }
    if (!el) { if (tg && !selected && board.tapTarget) { board.tapTarget(tg.dataset.ref); return; } if (tg && selected && board.canDrop(selected.dataset.ref, tg.dataset.ref)) { e.preventDefault(); const from = selected.dataset.ref; deselect(); perform(from, tg.dataset.ref, { tap: true }); return; } if (selected) deselect(); return; }
    if (selected && el !== selected) { const t = nearest(selected.dataset.ref, e.clientX, e.clientY, null); if (t) { e.preventDefault(); const from = selected.dataset.ref; deselect(); perform(from, t.dataset.ref, { tap: true }); return; } }
    if (el.dataset.drag === '0') return;
    e.preventDefault(); try { el.setPointerCapture?.(e.pointerId); } catch { /* fine */ }
    const r = el.getBoundingClientRect(); held = { el, ref: el.dataset.ref, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - (r.left + r.width / 2), oy: e.clientY - (r.top + r.height / 2), t0: performance.now(), moved: false, x: 0, y: 0, tx: 0, ty: 0, wasSel: selected === el };
    secondary = false;
  }
  function move(e) {
    if (!held || e.pointerId !== held.id) return; const dx = e.clientX - held.sx; const dy = e.clientY - held.sy;
    if (!held.moved && Math.hypot(dx, dy) > SLOP) { held.moved = true; deselect(); held.el.classList.add('lifted'); board.onLift?.(held.ref, held.el); glow(held.ref); loop(); }
    if (held.moved) { held.tx = dx; held.ty = dy; if (reduced) { held.x = dx; held.y = dy; paint(); } const el = nearest(held.ref, e.clientX, e.clientY, center(held.el)); for (const t of root.querySelectorAll('.tg.near')) if (t !== el) t.classList.remove('near'); el?.classList.add('near'); }
  }
  function paint() { if (held) held.el.style.transform = `translate(${held.x}px,${held.y}px) scale(1.07)`; }
  function loop() { cancelAnimationFrame(raf); const step = () => { if (!held || !held.moved) return; held.x += (held.tx - held.x) * 0.38; held.y += (held.ty - held.y) * 0.38; paint(); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  function up(e) {
    if (!held || e.pointerId !== held.id) return; const h = held; held = null; cancelAnimationFrame(raf); clearGlow();
    const el = h.el; el.classList.remove('lifted'); try { el.releasePointerCapture?.(h.id); } catch { /* fine */ }
    if (!h.moved) { el.style.transform = ''; if (performance.now() - h.t0 < TAP_MS + 600) { if (h.wasSel) deselect(); else select(el); } return; }
    const tgt = nearest(h.ref, e.clientX, e.clientY, center(el)); const to = tgt ? tgt.dataset.ref : null;
    const settle = (ok) => { if (ok) { el.style.transform = ''; return; } el.style.transition = 'transform 260ms ease-in-out'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 280); };
    const before = el.getBoundingClientRect(); const res = perform(h.ref, to, { x: e.clientX, y: e.clientY, tap: false, free: !to, from: before });
    settle(res && res.accepted);
  }
  function cancel(e) { if (held && e.pointerId === held.id) { const h = held; held = null; h.el.classList.remove('lifted'); h.el.style.transform = ''; clearGlow(); } }
  function key(e) {
    const el = e.target; if (!(el instanceof HTMLElement)) return;
    if (e.key === 'Escape') { deselect(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && el.classList.contains('pc')) { e.preventDefault(); if (selected === el) deselect(); else select(el); }
    else if ((e.key === 'Enter' || e.key === ' ') && el.classList.contains('tg') && selected) { e.preventDefault(); const from = selected.dataset.ref; deselect(); perform(from, el.dataset.ref, { key: true }); }
    else if (selected && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const list = targetsFor(selected.dataset.ref); if (!list.length) return; const i = list.indexOf(document.activeElement); const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1; list[(i + dir + list.length) % list.length].focus(); }
  }
  root.addEventListener('pointerdown', down); root.addEventListener('pointermove', move); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', cancel); root.addEventListener('keydown', key);
  return { deselect, destroy() { destroyed = true; cancelAnimationFrame(raf); root.removeEventListener('pointerdown', down); root.removeEventListener('pointermove', move); root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', cancel); root.removeEventListener('keydown', key); }, get selected() { return selected?.dataset.ref || null; }, select, clear: deselect };
}
