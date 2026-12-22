import assert from 'node:assert/strict';
import test from 'node:test';
import { createBed, FLOOR } from '../src/games/texas-grit/bed.js';
import { BED_W, CARGO, ZONES } from '../src/games/texas-grit/wagon.js';

function settle(bed, steps = 280) {
  for (let i = 0; i < steps; i += 1) bed.step(16);
}

function boxOverlap(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return 0;
  return w * h;
}

test('a crate falls onto the plank and stays on the side it was dropped', () => {
  const bed = createBed();
  bed.place('eggs', ZONES.left, { drop: true });
  bed.place('pumpkins', ZONES.right, { drop: true });
  settle(bed);
  assert.equal(bed.resting(), true);
  const eggs = bed.items().find((item) => item.id === 'eggs');
  const pumpkins = bed.items().find((item) => item.id === 'pumpkins');
  assert.ok(eggs.y + eggs.h >= FLOOR - 3, 'eggs rest on the plank');
  assert.ok(eggs.x + eggs.w < BED_W / 2, 'a left drop stays on the left');
  assert.ok(pumpkins.x > BED_W / 2, 'a right drop stays on the right');
  assert.ok(Math.abs(eggs.angle) <= 0.28);
  assert.equal(boxOverlap(eggs, pumpkins), 0);
  const placed = bed.placements();
  assert.equal(placed.length, 2);
  assert.ok(placed.every((item) => item.x >= -1 && item.x <= BED_W - CARGO[item.id].w + 1));
  bed.destroy();
  assert.deepEqual(bed.items(), []);
});

test('two crates dropped on the same spot cannot occupy it', () => {
  const bed = createBed();
  bed.place('milk', ZONES.middle, { drop: true });
  bed.place('honey', ZONES.middle, { drop: true });
  settle(bed, 320);
  const [a, b] = bed.items();
  const overlap = boxOverlap(a, b);
  const area = Math.min(a.w * a.h, b.w * b.h);
  assert.ok(overlap < area * 0.15, `crates still overlap by ${overlap.toFixed(1)}`);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 8, 'they moved apart');
  bed.destroy();
});
