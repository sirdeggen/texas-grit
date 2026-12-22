import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANCHOR_IDS,
  CHROME,
  IPAD_VIEWS,
  MIN_TAP,
  SCENES,
  fitScene,
  layoutSpots,
  stageBox,
} from '../src/games/texas-grit/layout.js';
import { ANIMAL_IDS, BUILD_IDS, RAIL_COUNT, ROCKS, TREES } from '../src/games/texas-grit/model.js';

const REQUIRED = [
  ...TREES, ...ROCKS, 'pecan', 'creek', 'hay', ...ANIMAL_IDS, ...BUILD_IDS.filter((id) => id !== 'run'),
  'audrey', 'wagon', 'coop', 'goat-out',
  ...Array.from({ length: RAIL_COUNT }, (_, index) => `rail-${index}`),
];

function overlap(a, b) {
  return a.left < b.left + b.w && b.left < a.left + a.w && a.top < b.top + b.h && b.top < a.top + a.h;
}

test('both scenes place every tappable thing, in the same ids', () => {
  for (const [name, scene] of Object.entries(SCENES)) {
    const ids = Object.keys(scene.anchors).sort();
    assert.deepEqual(ids, [...ANCHOR_IDS].sort(), name);
    for (const id of REQUIRED) assert.ok(scene.anchors[id], `${name} has ${id}`);
  }
});

test('on every iPad the whole scene is on screen, below the top bar and beside the tray', () => {
  for (const [width, height, safe] of IPAD_VIEWS) {
    const box = stageBox(width, height, safe);
    const label = `${width}x${height} ${JSON.stringify(safe)}`;
    assert.ok(box.left >= safe.left && box.top >= safe.top + CHROME.bar, label);
    assert.ok(box.left + box.stageW <= width - safe.right - (box.landscape ? CHROME.side : 0), label);
    assert.ok(box.top + box.stageH <= height - safe.bottom - (box.landscape ? 0 : CHROME.row), label);
    const fit = fitScene(box.stageW, box.stageH, box.landscape);
    assert.ok(fit.ox >= -0.5 && fit.oy >= -0.5, `${label} scene fits`);
    assert.ok(fit.scene.w * fit.s <= box.stageW + 0.5 && fit.scene.h * fit.s <= box.stageH + 0.5, label);
    for (const spot of layoutSpots(fit)) {
      assert.ok(spot.left >= 0 && spot.top >= 0, `${spot.id} inside the stage at ${label}`);
      assert.ok(spot.left + spot.w <= box.stageW, `${spot.id} inside on the right at ${label}`);
      assert.ok(spot.top + spot.h <= box.stageH, `${spot.id} inside at the bottom at ${label}`);
      const sx = (spot.x - fit.ox) / fit.s;
      const sy = (spot.y - fit.oy) / fit.s;
      assert.ok(sx > 0 && sx < fit.scene.w && sy > 0 && sy < fit.scene.h, `${spot.id} in the scene at ${label}`);
    }
  }
});

test('every tap spot is at least 80 px and no two of them overlap, on every iPad', () => {
  for (const [width, height, safe] of IPAD_VIEWS) {
    const box = stageBox(width, height, safe);
    const fit = fitScene(box.stageW, box.stageH, box.landscape);
    const spots = layoutSpots(fit);
    const label = `${width}x${height}`;
    for (const spot of spots) {
      assert.ok(spot.w >= MIN_TAP && spot.h >= MIN_TAP, `${spot.id} at ${label}`);
    }
    for (let i = 0; i < spots.length; i += 1) {
      for (let j = i + 1; j < spots.length; j += 1) {
        assert.equal(overlap(spots[i], spots[j]), false, `${spots[i].id} overlaps ${spots[j].id} at ${label}`);
      }
    }
  }
});

test('the pen, the stream, and the pool sit where the rails, bridge, and creek are', () => {
  for (const [name, scene] of Object.entries(SCENES)) {
    const { pen, anchors } = scene;
    assert.equal(anchors['rail-3'][0], pen.x0, name);
    assert.equal(anchors['rail-4'][0], pen.x1, name);
    assert.equal(anchors['rail-1'][1], pen.y0, name);
    assert.equal(anchors['rail-6'][1], pen.y1, name);
    for (const id of ['goat', 'kid']) {
      const [x, y] = anchors[id];
      assert.ok(x > pen.x0 && x < pen.x1 && y > pen.y0 && y < pen.y1, `${name} ${id} in the pen`);
    }
    const [bx, by] = anchors.bridge;
    assert.ok(scene.stream.some(([x, y]) => Math.abs(x - bx) < 20 && Math.abs(y - by) < 30), `${name} bridge on the stream`);
    const [cx, cy] = anchors.creek;
    assert.ok(Math.abs(cx - scene.pool.cx) < scene.pool.rx && Math.abs(cy - scene.pool.cy) < scene.pool.ry * 1.5, `${name} bucket at the pool`);
    for (const [, [x, y]] of Object.entries(anchors)) {
      assert.ok(y > scene.horizon - 70, `${name} everything stands on the land`);
      assert.ok(x > 40 && x < scene.w - 40);
    }
  }
});
