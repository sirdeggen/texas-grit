import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FIRST_GAP,
  applyStep,
  HAMMER_TAPS,
  chop,
  collectGift,
  easeWind,
  freshState,
  goalCount,
  goalsFor,
  hammer,
  hintFor,
  nextStep,
  pack,
  placeRail,
  rest,
  ride,
  shelter,
  solveMorning,
  tend,
  trade,
} from '../src/games/texas-grit/model.js';
import { TRIPS } from '../src/games/texas-grit/mornings.js';
import { createSpeech } from '../src/games/texas-grit/speech.js';
import {
  balancedFor,
  balancedLayout,
  heavySideFor,
  layoutFromZones,
  lopsidedLayout,
  simulate,
} from '../src/games/texas-grit/wagon.js';
import { games } from '../src/games/registry.js';

const gameSource = readFileSync(new URL('../src/games/texas-grit/game.js', import.meta.url), 'utf8');
const metaSource = readFileSync(new URL('../src/games/texas-grit/meta.js', import.meta.url), 'utf8');
const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };

function solved(state) {
  return solveMorning(state, wagon).state;
}

test('the hub lists Texas Grit once, and the wagon solver loads with the game', () => {
  const hits = games.filter((game) => game.id === 'texas-grit');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, 'Grit');
  assert.equal(hits[0].tone, 'oak');
  assert.match(String(hits[0].load), /texas-grit\/game\.js/);
  assert.match(gameSource, /import\('\.\/wagon\.js'\)/);
  assert.doesNotMatch(gameSource, /import [^;]*from '\.\/wagon\.js'/);
  assert.match(metaSource, /viewBox="0 0 160 150"/);
  assert.match(metaSource, /#5E4632/);
  assert.doesNotMatch(metaSource, /sparkle|glitter|confetti/i);
});

test('the first morning is not finished, and the goat is out through the gap', () => {
  const state = freshState();
  assert.equal(state.current, 'fence');
  assert.deepEqual(state.done, {});
  assert.equal(state.animals.goat.home, false);
  assert.equal(state.badges.length, 0);
  assert.deepEqual(
    state.rails.map((up, index) => (up ? -1 : index)).filter((index) => index >= 0),
    FIRST_GAP,
  );
  assert.equal(hintFor(state).spot, 'mesquite-a');
  assert.deepEqual(goalsFor(state).map((goal) => goalCount(state, goal)), [0, 0]);
});

test('First Fence is finished by chopping three rails and setting them in the gap', () => {
  let poor = freshState();
  const gap = poor.rails.findIndex((up) => !up);
  const refused = placeRail(poor, gap);
  assert.equal(refused.event.type, 'need');
  assert.equal(refused.state.rails[gap], false);
  poor = chop(poor, 'mesquite-a').state;
  poor = chop(poor, 'mesquite-a').state;
  assert.equal(poor.resources.wood, 0);
  poor = chop(poor, 'mesquite-a').state;
  assert.equal(poor.resources.wood, 1);
  assert.equal(nextStep(poor).spot, 'mesquite-a', 'the checklist asks for three pieces of wood first');
  poor = placeRail(poor, gap).state;
  assert.equal(poor.done.fence, undefined);
  assert.equal(poor.animals.goat.home, false);

  const done = solved(freshState());
  assert.equal(done.done.fence, true);
  assert.equal(done.animals.goat.home, true);
  assert.equal(done.rails.every(Boolean), true);
  assert.ok(done.badges.includes('goat-keeper'));
  assert.equal(done.badges.includes('fence-mender'), false);
  assert.equal(nextStep(done).act, 'rest');
});

test('After the Norther needs six rails hammered home and the hens in the coop', () => {
  let state = rest(solved(freshState())).state;
  assert.equal(state.current, 'norther');
  assert.equal(state.storm.phase, 'blow');
  assert.equal(state.storm.broken.length, 6);
  assert.equal(state.storm.guided, true);
  assert.equal(hammer(state, state.storm.broken[0]).event.type, 'noop');
  state = easeWind(state).state;
  assert.equal(state.storm.phase, 'work');

  const [first] = state.storm.broken;
  let taps = state;
  for (let i = 0; i < HAMMER_TAPS - 1; i += 1) taps = hammer(taps, first).state;
  assert.equal(taps.rails[first], false);
  assert.equal(taps.stats.railsMended, 0);

  let mended = state;
  for (const index of state.storm.broken.slice()) {
    for (let i = 0; i < HAMMER_TAPS; i += 1) mended = hammer(mended, index).state;
  }
  assert.equal(mended.done.norther, undefined, 'the hens still need the coop');
  assert.ok(mended.storm);
  mended = shelter(mended, 'chickens').state;
  assert.equal(mended.done.norther, true);
  assert.equal(mended.storm, null);
  assert.equal(mended.animals.chickens.sheltered, true);
  assert.equal(mended.stats.railsMended, 6);
  assert.ok(mended.badges.includes('fence-mender'));
});

test('Market Day balances the wagon and trades for the saw, and a tipped load keeps everything', () => {
  let state = rest(solved(rest(solved(freshState())).state)).state;
  assert.equal(state.current, 'market');
  assert.equal(nextStep(state).spot, 'chickens');
  for (const care of ['fed', 'watered']) state = tend(state, 'chickens', care).state;
  state = collectGift(state, 'chickens').state;
  for (const care of ['fed', 'watered', 'brushed']) state = tend(state, 'goat', care).state;
  state = collectGift(state, 'goat').state;
  while (state.resources.pecans < 1) state = applyStep(state, nextStep(state), wagon).state;
  assert.equal(nextStep(state).spot, 'wagon');

  const early = trade(state);
  assert.equal(early.event.type, 'need-ride');
  assert.equal(early.state.tools.saw, false);

  const tipped = ride(pack(state, lopsidedLayout()).state, simulate);
  assert.equal(tipped.event.type, 'tipped');
  assert.equal(tipped.state.resources.eggs, 1);
  assert.equal(tipped.state.resources.milk, 1);
  assert.equal(tipped.state.resources.pecans, 1);
  assert.equal(tipped.state.tools.saw, false);
  assert.equal(tipped.state.badges.includes('steady-hands'), false);

  const steady = ride(pack(tipped.state, balancedLayout()).state, simulate).state;
  const traded = trade(steady).state;
  assert.equal(traded.done.market, true);
  assert.equal(traded.tools.saw, true);
  assert.equal(traded.resources.eggs, 0);
  assert.ok(traded.badges.includes('steady-hands'));
  assert.ok(traded.badges.includes('fair-trader'));
});

test('every wagon trip has one steady way to load, and a heavy side tips', () => {
  const taught = layoutFromZones({ eggs: 'left', milk: 'middle', pecans: 'right' });
  const steady = simulate(taught);
  assert.equal(steady.stable, true);
  assert.equal(simulate(balancedLayout()).stable, true);
  assert.equal(simulate(layoutFromZones({ milk: 'left', eggs: 'middle', pecans: 'right' })).stable, false);
  const piled = simulate(lopsidedLayout());
  assert.equal(piled.stable, false);
  assert.deepEqual(steady.frames, simulate(taught).frames);
  assert.ok(steady.frames.length > piled.frames.length);
  assert.ok(steady.maxLean < 0.22);
  assert.ok(piled.maxLean > 0.22);
  for (const [trip, spec] of Object.entries(TRIPS)) {
    assert.equal(simulate(balancedFor(spec.cargo)).stable, true, `${trip} balanced`);
    assert.equal(simulate(heavySideFor(spec.cargo)).stable, false, `${trip} heavy side`);
    const middle = balancedFor(spec.cargo).find((item) => item.id === spec.heavy);
    assert.ok(middle.x > 80 && middle.x < 120, `${trip} keeps ${spec.heavy} in the middle`);
  }
});

test('read-aloud uses the shared voice and stays quiet without any voice', async () => {
  // No Web Speech and no audio here: every call is safe and says nothing.
  const speech = createSpeech(null);
  assert.deepEqual(await speech.speak('Hello'), { how: 'none', done: false });
  assert.deepEqual(await speech.speak(''), { how: 'none', done: false });
  assert.doesNotThrow(() => speech.prepare(['The goat stays.']));
  assert.doesNotThrow(() => speech.cancel());
  speech.destroy();
  assert.deepEqual(await speech.speak('After Home.'), { how: 'none', done: false });
  assert.doesNotThrow(() => speech.destroy());
  assert.match(gameSource, /createSpeech\(audio\)/, 'the game hands its shared audio to the voice');
});
