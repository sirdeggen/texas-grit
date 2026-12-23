// The way through the story: which beat plays when, and what comes after it (docs/DESIGN.md 2.3b and 9.3).
import { PUZZLES, CHAPTERS } from './data/puzzles.js';
import { CHAPTER_STORY, LINES, EPILOGUE, fill, MIGRATED_LINE } from './story.js';

export const chapterJobs = (ch) => CHAPTERS[ch - 1].puzzles;
export const jobsOnBoard = (ch, state) => {
  const all = chapterJobs(ch); const done = (id) => state.done.includes(id);
  if (ch === 2) return all.filter((id) => id !== 'true-count' || (done('ten-and-ones') && done('tie-a-ten')));
  if (ch === 5) { const next = all.find((id) => !done(id)); return all.filter((id) => done(id) || id === next); }
  return all;
};
export const suggested = (ch, state) => jobsOnBoard(ch, state).find((id) => !state.done.includes(id)) || null;
export function nextJobAfter(ch, id, state) { const all = chapterJobs(ch); const left = all.filter((j) => j !== id && !state.done.includes(j) && jobsOnBoard(ch, { ...state, done: [...state.done, id] }).includes(j)); const after = left.find((j) => all.indexOf(j) > all.indexOf(id)); return after || left[0] || null; }
export const chapterDone = (ch, state) => chapterJobs(ch).every((id) => state.done.includes(id));
const brandName = (s) => ({ plain: '', bar: 'Bar ', rocking: 'Rocking ', lazy: 'Lazy ', circle: 'Circle ', diamond: 'Diamond ', box: 'Box ', flying: 'Flying ' }[s.brand.mod] + s.brand.letter);

/** The lines, scene and continuation of a beat key such as 'open', 'afterNotice', 'mid:chime', 'after:windbreak', 'before:two-winds', 'close'. */
export function beatOf(ch, key, state) {
  const cs = CHAPTER_STORY[ch]; const L = (ids) => ids.map((id) => LINES[id]).filter(Boolean);
  if (key === 'open') return { lines: L(cs.open), scene: cs.scene };
  if (key === 'afterNotice') return { lines: L(cs.afterNotice), scene: cs.scene };
  if (key === 'close') { const ids = ch === 3 ? ['3.21'] : ch === 1 && !state.seen.mid.includes('tl1') ? ['1.20', '1.23', '1.22'] : cs.close; return { lines: L(ids), scene: ch === 5 ? 'calm-dusk' : cs.scene, kind: 'close' }; }
  if (key === 'close2') return { lines: L(['3.23']), scene: cs.scene, kind: 'close' };
  if (key.startsWith('mid:')) { const m = cs.mid.find((b) => (b.job ? `mid:${b.job}` : 'mid:third') === key); return { lines: L(m.lines), scene: m.choice?.scene === 'chime-porch' ? 'chime-porch' : cs.scene, choice: m.choice || null }; }
  if (key.startsWith('after:')) { const id = key.slice(6); const a = cs.afterJob[id]; if (!a) return { lines: [], scene: cs.scene }; let ids = [...(a.wrong && state.choices.slip === 'wrong-first' ? a.wrong : []), ...a.lines]; return { lines: L(ids), scene: a.scene || cs.scene }; }
  if (key.startsWith('before:')) { const id = key.slice(7); const a = cs.before?.[id]; return a ? { lines: L(a.lines), scene: a.scene } : { lines: [], scene: cs.scene }; }
  if (key.startsWith('choice:')) { const [, k, opt] = key.split(':'); const m = cs.mid.find((b) => b.choice?.key === k); const o = m.choice.options.find((x) => x.id === opt); return { lines: L(o.lines), scene: m.choice.scene }; }
  if (key === 'epilogue') return { lines: EPILOGUE.map((id) => { const l = LINES[id]; return { ...l, text: fill(l.text, { brand: brandName(state) }) }; }), scene: 'spring-return', kind: 'epilogue' };
  if (key === 'migrated') return { lines: [LINES[MIGRATED_LINE]], scene: cs.scene };
  return { lines: [], scene: cs.scene };
}

export function startChapter(app, ch) {
  app.update((s) => { s.chapter = Math.max(s.chapter, ch); s.board = null; });
  app.sitting = app.sitting || 0; app.go('talk', { chapter: ch, beat: 'open', line: 0 });
}
export function showJobs(app, ch) {
  // a job she finished (maybe before a reload) may still owe its story beat: it plays before the board
  for (const id of chapterJobs(ch)) { if (!app.state.done.includes(id)) continue; const key = `after:${id}`; const b = beatOf(ch, key, app.state); if (b.lines.length && !app.state.seen.mid.includes(key)) return playBeat(app, ch, key, 0, { then: 'jobs' }); }
  app.update((s) => { s.at = { screen: 'jobs', chapter: ch, beat: 'jobs', line: 0, job: null }; s.board = null; }); app.go('jobs', { chapter: ch });
}
export function playBeat(app, ch, key, line = 0, extra = {}) { app.go('talk', { chapter: ch, beat: key, line, ...extra }); }

/** She presses a job tile: mid beats first (unseen), then the job. */
export function openJob(app, ch, id) {
  const s = app.state; const cs = CHAPTER_STORY[ch];
  app.update((st) => { if (!st.seen.mid.includes(`o:${id}`)) st.seen.mid.push(`o:${id}`); });
  const opened = app.state.seen.mid.filter((k) => k.startsWith('o:') && chapterJobs(ch).includes(k.slice(2))).length;
  let beat = null;
  for (const m of cs.mid) { const key = m.job ? `mid:${m.job}` : 'mid:third'; if (app.state.seen.mid.includes(key)) continue; if ((m.job && m.job === id) || (m.third && opened >= 3)) { beat = key; break; } }
  if (!beat && cs.before?.[id] && !app.state.seen.mid.includes(`before:${id}`)) beat = `before:${id}`;
  if (beat) return playBeat(app, ch, beat, 0, { job: id });
  startJob(app, id);
}
export function startJob(app, id) { app.go('puzzle', { id }); }

/** After a job: Next job or Job board both pass through that job's `after` beat, then land on the board. */
export function afterJob(app, ch, id, wantNext, finish = false) {
  app.cancelSpeech(); const key = `after:${id}`; const b = beatOf(ch, key, app.state);
  if (finish && chapterDone(ch, app.state)) { app.update((s) => { s.at = { screen: 'talk', chapter: ch, beat: 'close', line: 0, job: null }; }); }
  if (b.lines.length && !app.state.seen.mid.includes(key)) return playBeat(app, ch, key, 0, { then: finish ? 'close' : 'jobs' });
  if (finish && chapterDone(ch, app.state)) return playBeat(app, ch, 'close', 0);
  if (wantNext) { const nx = nextJobAfter(ch, id, app.state); if (nx) return openJob(app, ch, nx); }
  showJobs(app, ch);
}

/** What follows a beat. */
export function beatDone(app, ch, key, params = {}) {
  const mark = (k) => app.update((s) => { if (!s.seen.mid.includes(k)) s.seen.mid.push(k); });
  if (key === 'open') { const cs = CHAPTER_STORY[ch]; app.update((s) => { s.at = { screen: 'notice', chapter: ch, beat: 'notice', line: 0, job: null }; }); return app.go('notice', { chapter: ch }); }
  if (key === 'afterNotice') return showJobs(app, ch);
  if (key.startsWith('mid:')) { mark(key); const b = beatOf(ch, key, app.state); if (b.choice) return app.go('choice', { chapter: ch, key, choice: b.choice, job: params.job }); return startJob(app, params.job || app.state.at.job); }
  if (key.startsWith('choice:')) return startJob(app, params.job || app.state.at.job);
  if (key.startsWith('before:')) { mark(key); return startJob(app, params.job || key.slice(7)); }
  if (key.startsWith('after:')) { mark(key); if (params.then === 'close') return playBeat(app, ch, 'close', 0); return showJobs(app, ch); }
  if (key === 'close') { if (ch === 3) return app.go('scatter', { chapter: ch }); return finishChapter(app, ch); }
  if (key === 'close2') return finishChapter(app, ch);
  if (key === 'epilogue') { app.update((s) => { s.chapter = 6; s.at = { screen: 'epilogue', chapter: 6, beat: 'rest', line: 0, job: null }; }); return app.go('rest', { chapter: 6 }); }
  if (key === 'migrated') { app.update((s) => { s.migrated = false; }); return resume(app, true); }
  return showJobs(app, ch);
}
export function finishChapter(app, ch) { app.sitting = (app.sitting || 0) + 1; app.update((s) => { s.chapter = Math.max(s.chapter, Math.min(6, ch + 1)); s.at = { screen: 'rest', chapter: ch, beat: 'rest', line: 0, job: null }; }); if (app.sitting === 3 && !app.pausedOnce) { app.pausedOnce = true; return app.go('pause', { chapter: ch }); } return app.go('rest', { chapter: ch }); }

/** Continue: back to exactly where she was. */
export function resume(app, skipMigrated = false) {
  const s = app.state; const at = s.at;
  if (s.migrated && !skipMigrated) return playBeat(app, at.chapter, 'migrated', 0);
  const ch = Math.max(1, Math.min(5, at.chapter));
  switch (at.screen) {
    case 'talk': return playBeat(app, ch, at.beat, at.line, { job: at.job });
    case 'notice': return app.go('notice', { chapter: ch });
    case 'puzzle': return app.go('puzzle', { id: at.job });
    case 'choice': return beatDone(app, ch, at.beat, { job: at.job });
    case 'scatter': return app.go('scatter', { chapter: ch });
    case 'rest': return app.go('rest', { chapter: at.chapter });
    case 'epilogue': return app.go('rest', { chapter: 6 });
    default: return showJobs(app, ch);
  }
}
export function newGame(app) {
  app.update((s) => { s.chapter = 1; s.at = { screen: 'talk', chapter: 1, beat: 'open', line: 0, job: null }; s.done = []; s.board = null; s.seen = { notice: [], mid: [] }; s.choices = { chime: null, pulley: null, slip: null }; s.seeds = []; s.view = { hour: 0, season: 'spring' }; s.from = 0; s.migrated = false; });
  app.sitting = 0; app.pausedOnce = false;
}
export const jobTitle = (id) => PUZZLES[id].title;
export const chapterTitle = (ch) => CHAPTERS[ch - 1]?.title || 'Spring again';
