// The acceptance play for the gate (sparkle-studio/qa/gate.mjs): real pointer input, one job by drag and one by tap-tap,
// a reload in the middle of a job, Continue, and New game. It reads only window.__sparkleTest, which never changes play.
export async function play({ page, shot, reload, assert, tap, drag, viewport, browser }) {
  const T = (fn, ...a) => page.evaluate(fn, ...a);
  const state = () => T(() => window.__sparkleTest.state());
  const waitFor = async (pred, label, ms = 9000) => { const t0 = Date.now(); let s; for (;;) { s = await state(); if (pred(s)) return s; if (Date.now() - t0 > ms) throw new Error(`timed out waiting for ${label}; screen=${s.screen} busy=${s.busy} line="${(s.lineText || '').slice(0, 40)}"`); await page.waitForTimeout(80); } };
  const buttonAt = (name) => T((n) => window.__sparkleTest.button(n), name);
  const pointAt = (ref) => T((r) => window.__sparkleTest.point(r), ref);
  const waitButton = async (name, ms = 9000) => { const t0 = Date.now(); for (;;) { const p = await buttonAt(name); if (p) return p; if (Date.now() - t0 > ms) throw new Error(`button ${name} never appeared`); await page.waitForTimeout(80); } };
  const press = async (name) => { const p = await waitButton(name); await tap(p.x, p.y); await page.waitForTimeout(120); };
  const idle = (label) => waitFor((s) => !s.busy, label || 'the screen to settle', 9000);

  await waitFor((s) => s.screen === 'title', 'the title');
  const first = await state(); assert(first.hasSave === false, 'a fresh browser has no save');
  await press('begin');
  // the story, until the job board
  for (let guard = 0; guard < 60; guard++) {
    const s = await state(); if (s.screen === 'jobs') break;
    if (s.screen === 'notice') { for (let k = 0; k < 3; k++) { const p = await pointAt(`notice:${k}`); assert(p, `notice target ${k}`); await tap(p.x, p.y); await page.waitForTimeout(150); } await shot('notice'); await press('next'); await page.waitForTimeout(250); continue; }
    if (s.screen === 'talk') { if (guard === 2) await shot('talk'); const line = s.line; const beat = s.beat; await press('next'); await waitFor((n) => n.screen !== 'talk' || n.line !== line || n.beat !== beat, 'the next line', 4000).catch(() => {}); await page.waitForTimeout(380); continue; }
    await page.waitForTimeout(150);
  }
  await waitFor((s) => s.screen === 'jobs', 'the job board'); await page.waitForTimeout(500); await shot('jobs');

  const perform = async (g, tapTap) => {
    const a = await pointAt(g.from); assert(a, `no point for ${g.from}`); const before = JSON.stringify((await state()).pieces);
    if (g.kind === 'drag') { const b = await pointAt(g.to); assert(b, `no point for ${g.to}`); if (tapTap) { await tap(a.x, a.y); await page.waitForTimeout(120); await tap(b.x, b.y); } else await drag(a.x, a.y, b.x, b.y, 12); }
    else await tap(a.x, a.y);
    await waitFor((s) => JSON.stringify(s.pieces) !== before || s.solved, `the move ${g.from} to ${g.to}`, 4000);
    await page.waitForTimeout(120);
  };
  const solveJob = async (id, tapTap) => {
    await waitFor((s) => s.puzzleId === id, `job ${id}`); await idle(); await page.waitForTimeout(450); await shot(`board-${id}`);
    for (let guard = 0; guard < 40; guard++) { const s = await state(); if (s.solved) break; const gs = await T(() => window.__sparkleTest.next()); if (!gs.length) { await page.waitForTimeout(400); continue; } await perform(gs[0], tapTap); }
    await waitFor((s) => s.solved, `${id} solved`); await waitButton('jobs-next', 6000); await page.waitForTimeout(300); await shot(`solved-${id}`);
  };
  const tile = await waitButton('job:first-rail'); await tap(tile.x, tile.y);
  await solveJob('first-rail', false);
  await press('jobs-next'); await solveJob('two-rails', true);
  await press('jobs-next');
  await waitFor((s) => s.puzzleId === 'two-gaps', 'two-gaps'); await idle(); await page.waitForTimeout(450);
  for (let k = 0; k < 2; k++) { const gs = await T(() => window.__sparkleTest.next()); await perform(gs[0], false); }
  await shot('half');
  await reload(); await waitFor((s) => s.screen === 'title', 'the title after a reload'); const t = await state(); assert(t.canContinue, 'Continue is offered after a reload');
  await shot('title-continue'); await press('continue');
  const back = await waitFor((s) => s.screen === 'puzzle' && s.puzzleId === 'two-gaps', 'the job we left'); const placed = back.pieces.placed.flat().length; assert(placed === 2, `the two rails are still placed (${placed})`);
  await idle(); await shot('continued');
  await reload(); await waitFor((s) => s.screen === 'title', 'the title again');
  const solvedCount = (await state()).done.length; assert(solvedCount >= 2, `at least two jobs are saved (${solvedCount})`);
  await press('new'); await waitFor((s) => s.screen === 'confirm', 'the new game question'); await shot('confirm'); await press('confirm-new');
  const fresh = await waitFor((s) => s.screen === 'title' && s.done.length === 0, 'a fresh title'); assert(fresh.hasSave === false, 'no save after a new game');
  return { solved: solvedCount, continued: true, reset: true };
}
