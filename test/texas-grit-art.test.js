import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fitScene, stageBox } from '../src/games/texas-grit/layout.js';
import { ANIMAL_IDS, BUILD_IDS, freshState, playThrough, rest, solveMorning } from '../src/games/texas-grit/model.js';
import { MORNINGS, TRIPS } from '../src/games/texas-grit/mornings.js';
import { PAINT_SEASONS, VARIANTS, paintBackdrop, paintBird, paintFrame, paintLife, paintSpotlight, paintStrip, paintSunbeam, paintWarmth, palette } from '../src/games/texas-grit/paint.js';
import { ranchItems } from '../src/games/texas-grit/scene.js';
import {
  almanacHtml,
  animalHtml,
  animalLine,
  badgesHtml,
  buildHtml,
  doneHtml,
  eveningHtml,
  introHtml,
  marketHtml,
  muleHtml,
  rewardsFor,
  sawHtml,
} from '../src/games/texas-grit/sheets.js';
import { balancedFor, simulate } from '../src/games/texas-grit/wagon.js';

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };
const css = readFileSync(new URL('../src/games/texas-grit/game.css', import.meta.url), 'utf8');

function clean(html, label) {
  assert.doesNotMatch(html, /undefined|NaN|\[object/, label);
}

/** Every button shows a picture; words alone never make a button. */
function picturesOnButtons(html, label) {
  const buttons = html.match(/<button[\s\S]*?<\/button>/g) || [];
  for (const btn of buttons) {
    assert.match(btn, /<svg/, `${label}: ${btn.slice(0, 80)}`);
    assert.match(btn, /aria-label="[^"]+"/, `${label} button has a spoken name`);
  }
}

test('every morning card, note card, and evening card leads with pictures', () => {
  let state = freshState();
  for (const morning of MORNINGS) {
    const intro = introHtml(state);
    clean(intro, morning.id);
    picturesOnButtons(intro, morning.id);
    assert.equal((intro.match(/class="tg-goal(?: is-done)?"/g) || []).length, morning.goals.length, `${morning.id} shows its checklist`);
    const before = state;
    state = solveMorning(state, wagon).state;
    const done = doneHtml(state, { rewards: rewardsFor(before, state) });
    clean(done, `${morning.id} done`);
    picturesOnButtons(done, `${morning.id} done`);
    clean(eveningHtml(state), `${morning.id} evening`);
    state = rest(state).state;
  }
  const free = introHtml(state);
  clean(free, 'free');
  picturesOnButtons(free, 'free');
});

test('animal, mule, build, market, saw, almanac, and hatband cards are all pictures', () => {
  const year = playThrough(24, wagon);
  for (const id of ANIMAL_IDS.filter((item) => item !== 'mule')) {
    const html = animalHtml(year, id);
    clean(html, id);
    picturesOnButtons(html, id);
  }
  picturesOnButtons(muleHtml(year), 'mule');
  const early = playThrough(4, wagon);
  for (const id of [...BUILD_IDS]) {
    const html = buildHtml(early, id);
    clean(html, id);
    picturesOnButtons(html, id);
  }
  const market = playThrough(2, wagon);
  market.wagon = { trip: 'market', packed: [], rode: 'steady', atMarket: true };
  picturesOnButtons(marketHtml(market), 'market');
  const bridge = playThrough(15, wagon);
  const saw = sawHtml(bridge);
  clean(saw, 'saw');
  assert.equal((saw.match(/class="tg-handle"/g) || []).length, 2, 'two handles for two people');
  const almanac = almanacHtml(year);
  clean(almanac, 'almanac');
  picturesOnButtons(almanac, 'almanac');
  assert.equal((almanac.match(/tg-day-tile/g) || []).length, 25);
  picturesOnButtons(badgesHtml(year), 'badges');
});

test('the painting is drawn in every light and season, without filters, and the same every time', () => {
  for (const [width, height] of [[1024, 768], [768, 1024]]) {
    const box = stageBox(width, height);
    const fit = fitScene(box.stageW, box.stageH, box.landscape);
    for (const variant of VARIANTS) {
      for (const season of PAINT_SEASONS) {
        const back = paintBackdrop({ variant, season, scene: fit.scene, view: fit.view, id: 't' });
        assert.equal(back, paintBackdrop({ variant, season, scene: fit.scene, view: fit.view, id: 't' }));
        const front = paintFrame({ variant, season, scene: fit.scene, view: fit.view, id: 'f' });
        const life = paintLife({ variant, fit, wheel: { x: 100, y: 180, scale: 1 } });
        const fx = [paintSunbeam({ variant, fit, x: 400, y: 400 }), paintSpotlight({ variant, fit }), paintBird({ variant, fit }), paintWarmth({ variant })].join('');
        for (const [name, html] of [['back', back], ['front', front], ['life', life], ['fx', fx]]) {
          clean(html, `${variant} ${season} ${name}`);
          assert.doesNotMatch(html, /filter|feGaussian|feTurbulence|blur\(/i, `${variant} ${season} ${name}`);
        }
      }
    }
  }
});

test('the toys for a whole year have no gaps in their drawing', () => {
  let state = freshState();
  const box = stageBox(1024, 768);
  const fit = fitScene(box.stageW, box.stageH, true);
  for (let i = 0; i < MORNINGS.length; i += 1) {
    for (const variant of ['midday', 'golden', 'moon']) {
      const { head, items } = ranchItems({ state, scene: fit.scene, variant, liveWheel: true });
      clean(head + items.map((item) => item.svg).join(''), `${state.current} ${variant}`);
      assert.equal(new Set(items.map((item) => item.key)).size, items.length, 'toy keys are unique');
    }
    state = rest(solveMorning(state, wagon).state).state;
  }
});

test('on a bench evening Audrey sits on the bench and does not also stand in the yard', () => {
  const box = stageBox(1024, 768);
  const fit = fitScene(box.stageW, box.stageH, true);
  const year = playThrough(24, wagon);
  const keys = (state, evening) => ranchItems({ state, scene: fit.scene, variant: evening ? 'moon' : 'midday', evening }).items.map((item) => item.key);
  assert.equal(year.buildings.bench, 1);
  assert.equal(keys(year, true).includes('audrey'), false);
  assert.equal(keys(year, false).includes('audrey'), true);
  const early = playThrough(5, wagon);
  assert.equal(keys(early, true).includes('audrey'), true, 'without a bench she stands at her place');
});

test('motion is transform and opacity only, and reduced motion holds still', () => {
  assert.doesNotMatch(css, /filter\s*:/);
  const keyframes = css.match(/@keyframes[^{]+\{[\s\S]*?\n\}/g) || [];
  assert.ok(keyframes.length >= 10);
  for (const block of keyframes) {
    const props = [...block.matchAll(/([a-z-]+)\s*:/g)].map((match) => match[1]);
    for (const prop of props) assert.ok(prop === 'transform' || prop === 'opacity', `${prop} in ${block.slice(0, 40)}`);
  }
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('Home stays live above every card, and the evening card lets taps reach the ranch around it', () => {
  const rule = (selector) => {
    const at = css.indexOf(`\n${selector} {`);
    assert.ok(at >= 0, `${selector} rule`);
    return css.slice(at, css.indexOf('}', at));
  };
  const z = (selector) => Number(rule(selector).match(/z-index:\s*(\d+)/)?.[1]);
  assert.doesNotMatch(rule('.tg-bar'), /z-index/, 'the bar makes no layer of its own, so Home can rise out of it');
  assert.ok(z('.tg .home-btn') > z('.tg-sheet'));
  assert.ok(z('.tg-bar > *') < z('.tg-sheet'), 'the rest of the bar waits under a card');
  assert.match(rule('.tg-sheet:has(.tg-card-evening)'), /pointer-events:\s*none/);
  assert.match(rule('.tg-card-evening'), /pointer-events:\s*auto/);
});

/** CIE Lab of a hex color, for judging how far apart two colors look. */
function lab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lin = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  });
  const [r, g, b] = lin;
  const xyz = [
    (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047,
    r * 0.2126 + g * 0.7152 + b * 0.0722,
    (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883,
  ].map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}

function meanLab(colors) {
  const all = colors.map(lab);
  return [0, 1, 2].map((i) => all.reduce((sum, c) => sum + c[i], 0) / all.length);
}

test('each season paints its own country: spring, summer, fall, and winter meadows look plainly different', () => {
  for (const variant of ['midday', 'dawn', 'golden']) {
    const means = PAINT_SEASONS.map((season) => [season, meanLab(palette(variant, season).meadow)]);
    const need = variant === 'midday' ? 12 : 7;
    for (let i = 0; i < means.length; i += 1) {
      for (let j = i + 1; j < means.length; j += 1) {
        const [a, la] = means[i];
        const [b, lb] = means[j];
        const dE = Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2]);
        assert.ok(dE > need, `${variant}: ${a} and ${b} meadows differ by ${dE.toFixed(1)}`);
      }
    }
  }
  // Winter is cool and grey-lavender, spring green-gold, fall ochre.
  const [, springA] = lab(palette('midday', 'spring').meadow[1]);
  const [, , fallB] = lab(palette('midday', 'fall').meadow[1]);
  const [, winterA, winterB] = lab(palette('midday', 'winter').meadow[1]);
  assert.ok(springA < -5, 'spring leans green');
  assert.ok(fallB > 30, 'fall is ochre');
  assert.ok(Math.abs(winterA) < 5 && winterB < 12, 'winter is nearly grey');
});

test('card strips are painted with the same kit, the same every time', () => {
  for (const variant of VARIANTS) {
    for (const season of PAINT_SEASONS) {
      const strip = paintStrip({ variant, season, id: 's', road: true });
      const again = paintStrip({ variant, season, id: 's', road: true });
      assert.equal(strip.body + strip.front, again.body + again.front);
      clean(strip.defs + strip.body + strip.front, `${variant} ${season} strip`);
      assert.doesNotMatch(strip.body + strip.front, /filter|blur\(/i);
    }
  }
});

test('the words read aloud agree with the animals, and a ribbon is shown once', () => {
  const state = freshState();
  assert.match(animalLine(state, 'chickens'), /^The hens need you to feed and water\.$/);
  assert.match(animalLine(state, 'goat'), /^The goat needs you to /);
  const year = playThrough(24, wagon);
  assert.match(animalLine(year, 'ducks'), /^The ducks need you to feed\.$/);
  const before = playThrough(17, wagon);
  assert.equal(before.current, 'fair');
  const after = solveMorning(before, wagon).state;
  const rewards = rewardsFor(before, after);
  assert.ok(rewards.includes('badge:blue-ribbon'));
  assert.equal(rewards.includes('ribbon'), false, 'the blue ribbon badge is the ribbon');
});
