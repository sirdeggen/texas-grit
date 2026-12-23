// window.__sparkleTest: lets a play script find what to do next. It reads and describes; it never changes how the game plays.
import { PUZZLES } from './data/puzzles.js';

export function installTestHook(app) {
  const centre = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width && !r.height) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const BTN = { home: 'home', back: 'back', next: 'next', help: 'help', undo: 'undo', again: 'again', hear: 'hear', 'jobs-next': 'jobs-next', 'job-board': 'job-board', finish: 'finish', jobs: 'jobs', new: 'new', 'confirm-new': 'confirm-new', keep: 'keep', begin: 'begin', continue: 'continue' };
  const find = (name) => { const sel = `[data-btn="${name}"]`; const el = app.stage.querySelector(sel); return el && getComputedStyle(el).visibility !== 'hidden' ? el : null; };
  window.__sparkleTest = {
    state() {
      const s = app.state; const h = app.hooks || {};
      return { screen: app.screenName, chapter: s.at?.chapter || s.chapter, beat: s.at?.beat, line: s.at?.line, puzzleId: h.puzzleId || null, solved: h.solved ? !!h.solved() : false, busy: !!app.busy, done: [...s.done], hasSave: app.hasSave(), canContinue: app.hasSave(), selected: h.selected ? h.selected() : null, pieces: h.pieces ? h.pieces() : null, hint: h.hint ? h.hint() : 0, voice: s.settings.voice, sound: s.settings.sound, lineText: h.lineText ? h.lineText() : '' };
    },
    button(name) { if (name.startsWith('job:')) return app.hooks.tile ? app.hooks.tile(name.slice(4)) : null; if (name.startsWith('choice:')) return centre(find(name)); if (app.hooks.button && ['begin', 'continue', 'new', 'free', 'ranch', 'grownups', 'voice', 'sound'].includes(name)) return app.hooks.button(name); return centre(find(BTN[name] || name)); },
    point(ref) { return app.hooks.point ? app.hooks.point(ref) : null; },
    next() { return app.hooks.next ? app.hooks.next() : []; },
    solution() { return app.hooks.solution ? app.hooks.solution() : []; },
    scene() { const i = app.sceneInfo; const L = app.L; return { hour: i?.hour || null, season: i?.season || null, w: L.w, h: L.h, orientation: L.land ? 'landscape' : 'portrait', ground: L.ground, groundTop: L.groundTop }; },
    jobs: Object.keys(PUZZLES),
  };
}
