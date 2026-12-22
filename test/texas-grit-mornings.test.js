import assert from 'node:assert/strict';
import test from 'node:test';
import { BADGES, awardBadges } from '../src/games/texas-grit/badges.js';
import {
  ANIMALS,
  BUILD,
  BUILD_IDS,
  RESOURCES,
  SAW_STROKES,
  blanket,
  breakIce,
  build,
  canShelter,
  collectGift,
  dayDone,
  drawTank,
  easeWind,
  freshState,
  goalCount,
  goalsFor,
  goalsMet,
  isFree,
  mergeReplay,
  nextStep,
  playThrough,
  rest,
  sawLog,
  seasonOf,
  shakePecan,
  shelter,
  solveMorning,
  startReplay,
  stepForGoal,
  tend,
  trayBuilds,
  unlockedLevel,
} from '../src/games/texas-grit/model.js';
import { MORNINGS, SEASONS, TRIPS, goalLine, morningById } from '../src/games/texas-grit/mornings.js';
import { balancedFor, simulate } from '../src/games/texas-grit/wagon.js';

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };

/** The start of every morning, reached by playing the year in order. */
function yearStarts() {
  const starts = [];
  let state = freshState();
  for (const morning of MORNINGS) {
    starts.push([morning, state]);
    state = rest(solveMorning(state, wagon).state).state;
  }
  return { starts, end: state };
}

const YEAR = yearStarts();

test('the year has 24 mornings in four seasons of six, and the first three keep their ids', () => {
  assert.equal(MORNINGS.length, 24);
  assert.deepEqual(MORNINGS.slice(0, 3).map((morning) => morning.id), ['fence', 'norther', 'market']);
  assert.equal(new Set(MORNINGS.map((morning) => morning.id)).size, 24);
  for (const season of SEASONS) {
    assert.equal(MORNINGS.filter((morning) => morning.season === season.id).length, 6, season.id);
  }
  for (const morning of MORNINGS) {
    assert.ok(morning.goals.length >= 2 && morning.goals.length <= 4, `${morning.id} has 2 to 4 goals`);
    assert.ok(morning.story.length > 20 && morning.note.length > 8, `${morning.id} has words to read aloud`);
    assert.ok(morning.icon, `${morning.id} has a picture`);
    for (const goal of morning.goals) {
      assert.ok(goal.icon, `${morning.id} ${goal.key} has an icon`);
      assert.ok(goal.need >= 1);
      assert.ok(goalLine(goal).length > 5, `${morning.id} ${goal.key} can be read aloud`);
    }
    const unlocks = Object.keys(morning.setup.unlock || {}).filter((id) => BUILD[id]);
    assert.ok(unlocks.length <= 2, `${morning.id} brings at most one new build`);
  }
});

test('no morning is finished at its start, and the hints alone finish every one', () => {
  for (const [morning, start] of YEAR.starts) {
    assert.equal(start.current, morning.id);
    assert.equal(goalsMet(start), false, `${morning.id} is not done at the start`);
    assert.equal(dayDone(start), false);
    assert.ok(goalsFor(start).some((goal) => goalCount(start, goal) < goal.need));
    const result = solveMorning(start, wagon);
    assert.equal(result.done, true, `${morning.id} can be finished (${JSON.stringify(nextStep(result.state))})`);
    assert.ok(result.steps > 0);
    assert.equal(result.state.done[morning.id], true);
    assert.equal(nextStep(result.state).act, 'rest');
  }
  assert.equal(YEAR.end.current, 'free');
  assert.equal(YEAR.end.stats.mornings, 24);
});

test('every morning can be finished with empty pockets: what it needs is found inside it', () => {
  for (const [morning, start] of YEAR.starts) {
    const poor = structuredClone(start);
    const grants = morning.setup.grant || {};
    for (const key of RESOURCES) poor.resources[key] = grants[key] || 0;
    const result = solveMorning(poor, wagon);
    assert.equal(result.done, true, `${morning.id} from nothing`);
  }
});

test('each goal chip points at something that moves that goal forward', () => {
  for (const [morning, start] of YEAR.starts) {
    for (const goal of goalsFor(start)) {
      const step = stepForGoal(start, goal);
      assert.ok(step, `${morning.id} ${goal.key} has a place to glow`);
      assert.ok(step.spot && step.say, `${morning.id} ${goal.key}`);
    }
  }
});

test('the ranch grows through the year: builds, animals, and tools', () => {
  const end = YEAR.end;
  assert.ok(BUILD_IDS.length >= 8);
  for (const id of ['garden', 'well', 'windmill', 'barn', 'bridge', 'hive', 'woodpile', 'bench', 'run']) {
    assert.ok(end.buildings[id] >= 1, `${id} was built`);
  }
  assert.equal(end.buildings.windmill, 2, 'the stock tank went up');
  assert.equal(end.buildings.barn, 2, 'the hayloft went up');
  assert.ok(Object.keys(ANIMALS).length >= 6);
  for (const id of ['kid', 'dog', 'ducks']) assert.ok(end.herd.includes(id), `${id} joined`);
  for (const id of ['saw', 'wheelbarrow', 'lantern', 'crosscut']) assert.equal(end.tools[id], true, id);
  assert.ok(end.badges.length >= 17, `badges: ${end.badges.length}`);
});

test('builds unlock with their mornings, and every build does something', () => {
  const fresh = freshState();
  assert.deepEqual(trayBuilds(fresh), []);
  assert.equal(build({ ...fresh, resources: { ...fresh.resources, rock: 9 } }, 'well').event.type, 'later');
  const [, seeds] = YEAR.starts.find(([morning]) => morning.id === 'seeds');
  assert.deepEqual(trayBuilds(seeds), ['garden']);
  assert.equal(unlockedLevel(YEAR.end, 'garden'), 3);

  let ranch = structuredClone(YEAR.end);
  ranch.resources = { ...ranch.resources, wood: 20, water: 20, rock: 20, seeds: 4 };
  // The well draws in one tap, the tank fills overnight, the hive gives honey.
  const night = rest(solveMorning(ranch, wagon).state).state;
  assert.equal(night.tank, 4);
  assert.equal(night.honey, true);
  assert.equal(night.help.rested, true, 'the bench leaves her rested');
  assert.equal(night.animals.horse.fed, true, 'the hayloft feeds the horse');
  // The run makes the hens lay two.
  let hens = night;
  for (const care of ANIMALS.chickens.cares) hens = tend(hens, 'chickens', care).state;
  const eggs = hens.resources.eggs;
  hens = collectGift(hens, 'chickens').state;
  assert.equal(hens.resources.eggs, eggs + 2);
});

test('the long saw needs its strokes, and the log becomes the bridge beam', () => {
  const [, start] = YEAR.starts.find(([morning]) => morning.id === 'bridge');
  assert.ok(start.log);
  assert.equal(start.tools.crosscut, true);
  let state = start;
  for (let i = 0; i < SAW_STROKES - 1; i += 1) state = sawLog(state).state;
  assert.equal(state.resources.beam, 0);
  state = sawLog(state).state;
  assert.equal(state.resources.beam, 1);
  assert.equal(state.log, null);
  assert.ok(state.badges.includes('partners'));
});

test('after the last morning the seasons keep turning in free play', () => {
  let state = YEAR.end;
  const seen = [];
  for (let day = 0; day < 26; day += 1) {
    assert.ok(isFree(state));
    seen.push(seasonOf(state));
    assert.ok(goalsFor(state).length >= 2);
    const result = solveMorning(state, wagon);
    assert.equal(result.done, true, `free day ${state.freeDay}`);
    state = rest(result.state).state;
  }
  assert.deepEqual([...new Set(seen)], ['spring', 'summer', 'fall', 'winter']);
});

test('replaying a finished morning starts it fresh and never takes anything away', () => {
  const main = YEAR.end;
  assert.equal(startReplay(freshState(), 'fence'), null);
  for (const morning of MORNINGS) {
    const sandbox = startReplay(main, morning.id);
    assert.ok(sandbox, morning.id);
    assert.equal(sandbox.current, morning.id);
    assert.equal(goalsMet(sandbox), false, `${morning.id} replay is fresh`);
    const played = solveMorning(sandbox, wagon);
    assert.equal(played.done, true, `${morning.id} replay can be finished`);
    const merged = mergeReplay(main, sandbox, played.state);
    for (const key of RESOURCES) assert.ok(merged.resources[key] >= main.resources[key], `${morning.id} keeps ${key}`);
    for (const id of BUILD_IDS) assert.ok(merged.buildings[id] >= main.buildings[id], `${morning.id} keeps ${id}`);
    for (const id of main.badges) assert.ok(merged.badges.includes(id));
    assert.deepEqual(merged.rails, main.rails);
    assert.equal(merged.current, main.current);
    assert.deepEqual(merged.done, main.done);
  }
});

test('playThrough reaches any morning for the dev hooks', () => {
  const eighth = playThrough(7, wagon);
  assert.equal(eighth.current, MORNINGS[7].id);
  assert.equal(morningById(eighth.current).season, 'summer');
});

test('badges wait for the effort they name', () => {
  assert.ok(BADGES.length >= 17 && BADGES.length <= 20);
  const stats = (extra) => ({ stats: { railsMended: 0, morningChores: 0, steadyTrails: 0, fairTrades: 0, chops: 0, hauls: 0, brushed: [], harvests: 0, hay: 0, sheltered: 0, pecans: 0, sawn: 0, honey: 0, ribbons: 0, stacked: 0, ...extra }, done: {}, buildings: { well: 0, windmill: 0 }, badges: [] });
  const earned = (id, state) => BADGES.find((badge) => badge.id === id).earned(state);
  assert.equal(earned('fence-mender', stats({ railsMended: 5 })), false);
  assert.equal(earned('fence-mender', stats({ railsMended: 6 })), true);
  assert.equal(earned('early-riser', stats({ morningChores: 2 })), false);
  assert.equal(earned('green-thumb', stats({ harvests: 1 })), false);
  assert.equal(earned('green-thumb', stats({ harvests: 2 })), true);
  assert.equal(earned('partners', stats({ sawn: 0 })), false);
  assert.equal(earned('partners', stats({ sawn: 1 })), true);
  assert.equal(earned('warm-hearth', stats({ stacked: 5 })), false);
  assert.equal(earned('windmill-hand', { ...stats({}), buildings: { windmill: 1 } }), false);
  assert.equal(earned('windmill-hand', { ...stats({}), buildings: { windmill: 2 } }), true);
  assert.equal(earned('whole-year', stats({})), false);
  assert.equal(earned('whole-year', { ...stats({}), done: { year: true } }), true);
  const once = awardBadges({ ...stats({ chops: 6 }), badges: [] });
  assert.deepEqual(once.fresh, ['wood-chopper']);
  assert.deepEqual(awardBadges(once.state).fresh, []);

  let state = freshState();
  state = tend(state, 'goat', 'fed').state;
  assert.equal(state.stats.morningChores, 1, 'tending first thing counts as an early start');
});

test('two hands on the pecan tree shake down an extra handful', () => {
  let alone = freshState();
  let together = freshState();
  for (let i = 0; i < 3; i += 1) {
    alone = shakePecan(alone).state;
    together = shakePecan(together, { together: true }).state;
  }
  assert.equal(alone.resources.pecans, 1);
  assert.equal(together.resources.pecans, 2);
});

test('storms ask for what they show: rails, the barn, the blanket, and the ice', () => {
  const find = (id) => YEAR.starts.find(([morning]) => morning.id === id)[1];
  const thunder = find('storm');
  assert.equal(thunder.storm.kind, 'thunder');
  assert.deepEqual(thunder.storm.shelter, ['horse', 'calf', 'goat', 'chickens']);
  assert.equal(rest(thunder).event.type, 'storm-first');
  let state = easeWind(thunder).state;
  for (const id of ['horse', 'calf', 'goat']) state = shelter(state, id).state;
  assert.ok(state.storm, 'the hens still need the coop');
  assert.equal(state.animals.kid.sheltered, true, 'the kid follows her mother into the barn');
  state = shelter(state, 'chickens').state;
  assert.equal(state.storm, null);
  assert.equal(state.done.storm, true);
  assert.equal(state.animals.horse.sheltered, false, 'the barn animals walk back out');

  const freeze = easeWind(find('freeze')).state;
  assert.equal(freeze.ice, true);
  assert.equal(drawTank(freeze).event.type, 'frozen');
  let thawed = blanket(freeze).state;
  for (let i = 0; i < 3; i += 1) thawed = breakIce(thawed).state;
  assert.equal(thawed.ice, false);
  assert.equal(thawed.tank, 4, 'the water runs again');
  thawed = shelter(thawed, 'chickens').state;
  assert.equal(thawed.storm, null);
  assert.equal(thawed.done.freeze, true);
});

test('rest waits for the morning to be done, and never loses anything overnight', () => {
  const start = freshState();
  assert.equal(rest(start).event.type, 'noop');
  const done = solveMorning(start, wagon).state;
  const night = rest(done).state;
  for (const key of RESOURCES) assert.ok(night.resources[key] >= done.resources[key], key);
  assert.deepEqual(night.badges, done.badges);
  assert.equal(night.day, done.day + 1);
});

test('a free-day norther names the rails it really broke', () => {
  let state = YEAR.end;
  while (!state.storm) state = rest(solveMorning(state, wagon).state).state;
  assert.equal(state.storm.guided, false);
  assert.ok(state.storm.kind === 'norther' || state.storm.kind === 'thunder' || state.storm.kind === 'freeze');
  if (state.storm.kind === 'norther') assert.equal(state.storm.broken.length, 4);
  const working = easeWind(state).state;
  for (const id of ['chickens', 'goat', 'horse']) {
    if (working.storm?.shelter.includes(id)) continue;
    assert.equal(canShelter(working, id), false, `${id} stays out when the storm does not ask`);
    const care = ANIMALS[id].cares.find((item) => !working.animals[id][item]);
    if (care) assert.equal(tend(working, id, care).event.type, 'tended', `${id} can still be cared for`);
  }
});

test('watered pumpkins ripen on their own by fair day, with the bees helping', () => {
  const [, hive] = YEAR.starts.find(([morning]) => morning.id === 'hive');
  assert.ok(goalsFor(hive).some((goal) => goal.key === 'waterbed'), 'the hive morning asks to water the pumpkins');
  const [, fair] = YEAR.starts.find(([morning]) => morning.id === 'fair');
  const ripe = fair.beds.filter((bed) => bed.crop === 'pumpkin' && bed.stage === 3);
  assert.ok(ripe.length >= 2, `both pumpkins she planted are ripe (${ripe.length})`);
});
