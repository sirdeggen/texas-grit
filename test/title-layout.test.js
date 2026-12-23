import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, titleMenu, titleTop, noticeMark, overlaps } from '../src/games/texas-grit/ui/layout.js';
const SIZES = [[1024, 768], [1180, 820], [1366, 768], [1366, 1024], [1440, 900], [1728, 1000], [1920, 1080], [1920, 900], [2560, 1080], [2560, 1300], [3440, 1300], [1280, 600], [844, 390], [932, 430], [667, 375], [768, 1024], [744, 1133], [600, 1400], [520, 900], [390, 844], [375, 667]];
for (const safe of [{}, { t: 24, r: 44, b: 21, l: 44 }]) test(`every title button is whole, large and clear of the others at every window shape (safe area ${safe.b || 0})`, () => {
  for (const [w, h] of SIZES) {
    const L = layout(w, h, w > h ? safe : { t: safe.t, b: safe.b }); const m = titleMenu(L); const s = L.safe;
    const real = Object.fromEntries(['main', 'a', 'b', 'c'].map((n) => [n, { x: m[n].x, y: m[n].y, w: m[n].w * m.k, h: m[n].h * m.k }])); const all = { ...real, ...titleTop(L), home: L.home };
    for (const [n, r] of Object.entries(all)) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h - (s.b || 0), `${w}x${h}: ${n} leaves the window ${JSON.stringify(r)}`);
      assert.ok(r.w >= 60 && r.h >= 58, `${w}x${h}: ${n} is too small`);
      for (const [o, q] of Object.entries(all)) if (o !== n) assert.ok(!overlaps(r, q), `${w}x${h}: ${n} covers ${o}`);
    }
  }
});
test('a look-closer mark stays whole in the window and clear of the words and Next, wherever its thing is', () => {
  for (const [w, h] of SIZES) { const L = layout(w, h, {}); const pw = Math.min(L.land ? w * 0.62 : w - 260, w - 260); const words = { x: 116, w: pw, top: h - 116 }; const next = { x: w - 120, y: h - 108, w: 104, h: 84 };
    for (let fx = -0.1; fx <= 1.1; fx += 0.1) for (let fy = -0.1; fy <= 1.1; fy += 0.1) { const r = noticeMark(L, fx * w, fy * h, words);
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h, `${w}x${h}: mark leaves the window`); assert.ok(!overlaps(r, next) && !overlaps(r, { x: words.x, y: words.top, w: words.w, h: h - words.top }), `${w}x${h}: mark is covered`); } }
});
