import test from 'node:test';
import assert from 'node:assert/strict';
import { SETTING_OF } from '../src/games/texas-grit/art/settings.js';
import { PUZZLES } from '../src/games/texas-grit/data/puzzles.js';

// the two full-screen jobs (the sky and the map) draw their own place; every other job has one behind its board
const FULL = new Set(['polaris', 'find-button']);
test('every board job has a place of its own with a ground line low in the board', () => {
  for (const id of Object.keys(PUZZLES)) {
    if (FULL.has(id)) { assert.ok(!SETTING_OF[id], `${id} draws its own place`); continue; }
    const s = SETTING_OF[id]; assert.ok(s, `${id} has a setting`); assert.ok(s[1] >= 0.7 && s[1] <= 0.95, `${id} ground line ${s[1]}`);
  }
});
test('each family of jobs has its own setting, so no two chapters share a backdrop', () => {
  const byChapter = {}; for (const [id, [kind]] of Object.entries(SETTING_OF)) (byChapter[PUZZLES[id].chapter] ||= new Set()).add(kind);
  const all = Object.values(byChapter).map((s) => [...s]); const flat = all.flat(); assert.ok(new Set(flat).size >= 6, `settings: ${[...new Set(flat)]}`);
  assert.deepEqual([...byChapter[1]], ['pen']); assert.deepEqual([...byChapter[2]], ['yard']);
});
