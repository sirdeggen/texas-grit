import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_STACK,
  applyStep,
  build,
  dayDone,
  easeWind,
  freshState,
  goalCount,
  goalsFor,
  nextStep,
  playThrough,
  rest,
  solveMorning,
  spotAction,
  stackWood,
  startReplay,
  takeWood,
} from '../src/games/texas-grit/model.js';
import { MORNINGS, TRIPS } from '../src/games/texas-grit/mornings.js';
import { visibleSpots } from '../src/games/texas-grit/scene.js';
import { balancedFor, simulate } from '../src/games/texas-grit/wagon.js';

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };

/** Does a tap on the hinted place do what the hint says? */
function tapMatches(state, step) {
  const action = spotAction(state, step.spot);
  const [first] = step.args || [];
  if (step.act === 'trip') return action.sheet?.type === 'wagon' || action.sheet?.type === 'market';
  if (step.act === 'tend' || step.act === 'gift') {
    return first === 'mule' ? action.sheet?.type === 'mule' : action.sheet?.type === 'animal' && action.sheet.id === first;
  }
  if (step.act === 'build') return action.sheet?.type === 'build' && action.sheet.id === first;
  if (step.act === 'saw') return action.sheet?.type === 'saw';
  if (!action.act) return false;
  return JSON.stringify(applyStep(state, action, wagon).state) === JSON.stringify(applyStep(state, step, wagon).state);
}

/** Follow the glow the way a child would: tap the lit place, and check it does the hinted thing. */
function followGlow(start, label) {
  let state = start;
  let steps = 0;
  while (!dayDone(state) && steps < 600) {
    const step = nextStep(state);
    assert.ok(step.act && step.act !== 'rest', `${label}: the glow has somewhere to go (${step.say})`);
    if (step.act === 'ease') {
      assert.equal(step.spot, 'sky');
      state = easeWind(state).state;
    } else {
      assert.ok(visibleSpots(state).includes(step.spot), `${label}: ${step.act} glows on ${step.spot}, which is drawn and tappable`);
      assert.ok(tapMatches(state, step), `${label}: a tap on ${step.spot} does ${step.act}, not ${JSON.stringify(spotAction(state, step.spot))}`);
      state = applyStep(state, step, wagon).state;
    }
    steps += 1;
  }
  assert.ok(dayDone(state), `${label} is finished by following the glow`);
  return state;
}

test('following the glow through the whole year, a tap always does what the hint says', () => {
  let state = freshState();
  for (const morning of MORNINGS) {
    state = rest(followGlow(state, morning.id)).state;
  }
  assert.equal(state.current, 'free');
});

test('free days keep the glow honest through norther, thunder, and freeze', () => {
  let state = playThrough(24, wagon);
  const storms = new Set();
  for (let day = 0; day < 60; day += 1) {
    if (state.storm) {
      storms.add(state.storm.kind);
      const worked = easeWind(state).state;
      const step = nextStep(worked);
      assert.ok(['hammer', 'shelter', 'blanket', 'ice'].includes(step.act), `free day ${state.freeDay}: the ${state.storm.kind} comes before the chores (${step.act})`);
    }
    state = rest(followGlow(state, `free day ${state.freeDay}`)).state;
  }
  assert.deepEqual([...storms].sort(), ['freeze', 'norther', 'thunder']);
});

test('the chicken run glows on the coop, where it is built', () => {
  let state = playThrough(21, wagon);
  assert.equal(state.current, 'run');
  state.seen.run = true;
  state.resources.wood = 3;
  const step = nextStep(state);
  assert.equal(step.act, 'build');
  assert.equal(step.spot, 'coop');
  assert.deepEqual(spotAction(state, 'coop').sheet, { type: 'build', id: 'run' });
});

test('every morning can be played again after a long time in free play', () => {
  let main = playThrough(24, wagon);
  for (let day = 0; day < 40; day += 1) main = rest(solveMorning(main, wagon).state).state;
  main.stacked = MAX_STACK;
  main.rails = main.rails.map((up, index) => up && index !== 2);
  for (const morning of MORNINGS) {
    const sandbox = startReplay(main, morning.id);
    if (morning.id !== 'fence' && morning.id !== 'norther') {
      assert.ok(sandbox.rails.every(Boolean), `${morning.id} replay starts with a whole fence`);
    }
    followGlow(sandbox, `replay ${morning.id}`);
  }
  assert.equal(startReplay(main, 'fence').rails.filter((up) => !up).length, 3);
});

test('a log taken back off the woodpile does not count twice when it goes back up', () => {
  let state = playThrough(18, wagon);
  assert.equal(state.current, 'firewood');
  state.seen.firewood = true;
  state.resources = { ...state.resources, wood: 3, rock: 1 };
  state = build(state, 'woodpile').state;
  assert.equal(state.buildings.woodpile, 1);
  state.resources.wood = 1;
  const stack = goalsFor(state).find((goal) => goal.key === 'stack');
  state = stackWood(state).state;
  assert.equal(goalCount(state, stack), 1);
  for (let i = 0; i < 5; i += 1) {
    state = takeWood(state).state;
    state = stackWood(state).state;
  }
  assert.equal(goalCount(state, stack), 1, 'taking one log off and on again is still one log');
  assert.equal(state.stats.stacked, 1);
  assert.equal(state.stacked, 1);
  assert.equal(dayDone(state), false);
  // With no wood in hand, a tap on the pile opens its card instead of taking a log.
  state.resources.wood = 0;
  assert.deepEqual(spotAction(state, 'woodpile'), { sheet: { type: 'woodpile' } });
});
