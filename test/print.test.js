import test from 'node:test';
import assert from 'node:assert/strict';
import { cutCells, stroke, BRAND_SAYS } from '../src/games/texas-grit/ui/print.js';
import { blank, N, encode, decode } from '../src/games/texas-grit/print/bits.js';
import { BRAND_MODS } from '../src/games/texas-grit/save.js';

test('a new block is fully uncut and the three gouges cut different amounts', () => {
  const sizes = {}; for (const [k, r] of [['fine', 0.9], ['round', 2.0], ['wide', 3.4]]) { const b = blank(); sizes[k] = cutCells(b, 24, 24, r); assert.equal(b.filter((x) => x === 0).length, sizes[k]); }
  assert.ok(sizes.fine < sizes.round && sizes.round < sizes.wide); assert.ok(sizes.fine >= 1);
});
test('patch puts ink back', () => { const b = blank(); stroke(b, [5, 5], [30, 30], 2, 0); const cut = b.filter((x) => x === 0).length; assert.ok(cut > 20); stroke(b, [5, 5], [30, 30], 3, 1); assert.equal(b.filter((x) => x === 0).length, 0); });
test('a stroke is continuous: samples every half cell', () => { const b = blank(); stroke(b, [2, 2], [40, 2], 0.9, 0); for (let x = 2; x < 40; x++) assert.equal(b[2 * N + x], 0, `cell ${x}`); });
test('the block survives base64', () => { const b = blank(); stroke(b, [3, 40], [44, 8], 2, 0); assert.deepEqual(decode(encode(b)), b); });
test('all 8 brand modifiers on 26 letters read right (208 names)', () => { const names = new Set(); for (const m of BRAND_MODS) for (let i = 0; i < 26; i++) { const t = BRAND_SAYS[m](String.fromCharCode(65 + i)); names.add(t); assert.ok(t.endsWith(String.fromCharCode(65 + i))); } assert.equal(names.size, 208); assert.equal(BRAND_SAYS.rocking('A'), 'Rocking A'); assert.equal(BRAND_SAYS.plain('A'), 'A'); });
