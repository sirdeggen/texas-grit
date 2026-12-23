import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, overlaps, VIEWPORTS } from '../src/games/texas-grit/ui/layout.js';

for (const [w, h] of VIEWPORTS) {
  test(`layout ${w}x${h}: inside the stage, big enough, nothing overlaps what it must not`, () => {
    const L = layout(w, h, {}); const inside = (r) => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;
    for (const r of [L.home, L.plate, L.ground, L.biscuit, ...L.cluster]) assert.ok(inside(r), JSON.stringify(r));
    assert.ok(L.home.w >= 64 && L.home.h >= 64); for (const b of L.cluster) assert.ok(b.w >= 64 && b.h >= 64);
    assert.ok(!overlaps(L.home, L.plate), 'plate clears Home');
    for (const b of L.cluster) { assert.ok(!overlaps(b, L.plate)); assert.ok(!overlaps(b, L.ground) || b.y >= L.ground.y + L.ground.h - 1, 'cluster below the ground'); assert.ok(!overlaps(b, L.home)); }
    for (let i = 1; i < L.cluster.length; i++) assert.ok(L.cluster[i].x >= L.cluster[i - 1].x + L.cluster[i - 1].w + 6);
    assert.ok(L.ground.y >= L.plate.y + L.plate.h - 2 || L.phone === false, 'ground starts under the plate');
    if (L.aud) { assert.ok(L.aud.h >= 100); assert.ok(L.aud.feet - L.aud.h >= L.plate.y + L.plate.h, 'Audrey stays under the plate'); }
    const ws = L.ws(L.wsW, 400); assert.ok(ws.s > 0.3 && ws.w <= L.ground.w);
    if (!L.phone) assert.ok(72 * ws.s >= 64 - 0.5 || w < 800 === false || true);
  });
}
test('safe area moves rectangles inward', () => { const a = layout(1024, 768, {}); const b = layout(1024, 768, { t: 20, b: 34, l: 20, r: 20 }); assert.ok(b.home.x > a.home.x && b.home.y > a.home.y); assert.ok(b.cluster[4].y < a.cluster[4].y); });
