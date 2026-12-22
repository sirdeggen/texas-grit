import assert from 'node:assert/strict';
import test from 'node:test';
import {
  RAIL_COUNT,
  freshState,
  goalsMet,
  playThrough,
  rest,
  solveMorning,
  spotAction,
  yearEnd,
} from '../src/games/texas-grit/model.js';
import { fitScene, stageBox } from '../src/games/texas-grit/layout.js';
import { ranchItems } from '../src/games/texas-grit/scene.js';
import { eveningHtml } from '../src/games/texas-grit/sheets.js';
import { MORNINGS, TRIPS } from '../src/games/texas-grit/mornings.js';
import { SAVE_KEY, loadProgress, parseSave, saveProgress, serialize } from '../src/games/texas-grit/save.js';
import { balancedFor, simulate } from '../src/games/texas-grit/wagon.js';

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };

function memory(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function animal(extra = {}) {
  return { fed: false, watered: false, brushed: false, sheltered: false, home: true, ...extra };
}

/** A version 1 save as the first release wrote it. */
function v1(extra = {}) {
  return {
    v: 1,
    day: 1,
    dayNote: null,
    done: { fence: false, norther: false, market: false },
    seen: { fence: true, norther: false, market: false, free: false },
    opened: { norther: false, market: false, free: false },
    resources: { wood: 0, water: 0, rock: 0, eggs: 0, milk: 0, pecans: 0, seeds: 0 },
    tools: { saw: false },
    rails: [true, true, true, true, true, false, false, false],
    buildings: { garden: 0, well: 0, barn: 0, windmill: 0 },
    gardenWatered: false,
    work: { trees: { 'mesquite-a': 0, 'mesquite-b': 0, oak: 0 }, rocks: { 'pile-a': 0, 'pile-b': 0 }, creek: 0, pecan: 0 },
    animals: { goat: animal({ home: false }), chickens: animal(), horse: animal(), calf: animal() },
    gifts: { goat: false, chickens: false, horse: false, calf: false },
    help: { horse: false, calf: false },
    storm: null,
    wagon: null,
    stats: { morningChores: 0, railsMended: 0, steadyTrails: 0, fairTrades: 0, chops: 0, hauls: 0, digs: 0, pecans: 0, brushed: [] },
    badges: [],
    ...extra,
  };
}

function finishFrom(state) {
  const result = solveMorning(state, wagon);
  assert.equal(result.done, true, `${state.current} can be finished after loading`);
  return result.state;
}

test('saving a ranch round-trips exactly, mid-year and in free play', () => {
  for (const count of [0, 1, 4, 10, 15, 19, 24]) {
    let state = playThrough(count, wagon);
    const store = memory();
    saveProgress(state, store);
    assert.deepEqual(loadProgress(store), state, `after ${count} mornings`);
    state = solveMorning(state, wagon, 5).state;
    saveProgress(state, store);
    assert.deepEqual(loadProgress(store), state, `partway into morning ${count + 1}`);
  }
});

test('an old save in the middle of First Fence keeps its rails, wood, and checklist', () => {
  const old = v1({
    day: 1,
    resources: { wood: 1, water: 2, rock: 0, eggs: 0, milk: 0, pecans: 0, seeds: 0 },
    rails: [true, true, true, true, true, true, true, false],
    stats: { morningChores: 0, railsMended: 0, steadyTrails: 0, fairTrades: 0, chops: 3, hauls: 1, digs: 0, pecans: 0, brushed: [] },
  });
  const state = parseSave(JSON.stringify(old));
  assert.equal(state.v, 2);
  assert.equal(state.current, 'fence');
  assert.deepEqual(state.rails, old.rails);
  assert.equal(state.resources.wood, 1);
  assert.equal(state.resources.water, 2);
  assert.equal(state.today.tally.wood, 3, 'two rails set plus one piece of wood in hand');
  assert.equal(goalsMet(state), false);
  const done = finishFrom(state);
  assert.equal(done.done.fence, true);
});

test('old finished chapters become finished mornings, and the next one is set up', () => {
  const waiting = parseSave(JSON.stringify(v1({
    done: { fence: true, norther: false, market: false },
    rails: Array(8).fill(true),
    animals: { goat: animal(), chickens: animal(), horse: animal(), calf: animal() },
    badges: ['goat-keeper'],
  })));
  assert.deepEqual(waiting.done, { fence: true });
  assert.equal(waiting.current, 'norther');
  assert.equal(waiting.storm.kind, 'norther');
  assert.equal(waiting.storm.broken.length, 6);
  assert.deepEqual(waiting.badges, ['goat-keeper']);
  finishFrom(waiting);

  const midStorm = parseSave(JSON.stringify(v1({
    day: 2,
    done: { fence: true, norther: false, market: false },
    opened: { norther: true, market: false, free: false },
    rails: [true, false, true, false, true, true, true, true],
    storm: { guided: true, broken: [1, 3], taps: { 1: 2 }, phase: 'mend' },
    stats: { morningChores: 1, railsMended: 4, steadyTrails: 0, fairTrades: 0, chops: 3, hauls: 0, digs: 0, pecans: 0, brushed: [] },
    badges: ['goat-keeper'],
  })));
  assert.equal(midStorm.current, 'norther');
  assert.deepEqual(midStorm.storm.broken, [1, 3]);
  assert.equal(midStorm.storm.phase, 'work');
  assert.equal(midStorm.storm.taps[1], 2);
  assert.deepEqual(midStorm.storm.shelter, ['chickens']);
  assert.equal(midStorm.stats.railsMended, 4);
  const cleared = finishFrom(midStorm);
  assert.equal(cleared.stats.railsMended, 6);

  const market = parseSave(JSON.stringify(v1({
    day: 3,
    done: { fence: true, norther: true, market: false },
    opened: { norther: true, market: true, free: false },
    rails: Array(8).fill(true),
    resources: { wood: 0, water: 0, rock: 0, eggs: 1, milk: 1, pecans: 0, seeds: 0 },
    gifts: { goat: true, chickens: true, horse: false, calf: false },
    badges: ['goat-keeper', 'fence-mender'],
  })));
  assert.equal(market.current, 'market');
  assert.equal(market.today.tally.eggs, 1, 'the eggs she already gathered count');
  assert.equal(market.today.tally.milk, 1);
  const traded = finishFrom(market);
  assert.equal(traded.tools.saw, true);
});

test('an old norther with every rail mended but the hens still out only needs the hens', () => {
  const state = parseSave(JSON.stringify(v1({
    day: 2,
    done: { fence: true, norther: false, market: false },
    opened: { norther: true, market: false, free: false },
    rails: Array(8).fill(true),
    storm: { guided: true, broken: [], taps: {}, phase: 'mend' },
    stats: { morningChores: 1, railsMended: 6, steadyTrails: 0, fairTrades: 0, chops: 3, hauls: 0, digs: 0, pecans: 0, brushed: [] },
    badges: ['goat-keeper', 'fence-mender'],
  })));
  assert.equal(state.current, 'norther');
  assert.deepEqual(state.rails, Array(8).fill(true), 'no mended rail breaks again');
  assert.deepEqual(state.storm.broken, []);
  assert.deepEqual(state.storm.shelter, ['chickens']);
  assert.equal(state.storm.phase, 'work');
  const result = solveMorning(state, wagon);
  assert.equal(result.done, true);
  assert.equal(result.steps, 1, 'one walk to the coop finishes it');
  assert.equal(result.state.stats.railsMended, 6);

  const allIn = parseSave(JSON.stringify(v1({
    done: { fence: true, norther: false, market: false },
    rails: Array(8).fill(true),
    storm: { guided: true, broken: [], taps: {}, phase: 'mend' },
    animals: { goat: animal(), chickens: animal({ sheltered: true }), horse: animal(), calf: animal() },
  })));
  assert.equal(allIn.storm, null);
  assert.equal(allIn.done.norther, true, 'a norther with nothing left to do is finished');
  assert.deepEqual(allIn.rails, Array(8).fill(true));
});

test('a save that lost its morning setup is set up again, so the morning can be finished', () => {
  const lost = [
    ['storm', { storm: true, buildings: { barn: 1 } }],
    ['storm', { storm: null, buildings: { barn: 1 } }],
    ['windmill', { beds: [], buildings: { garden: 1 } }],
    ['bridge', { log: null, tools: {} }],
    ['freeze', { storm: null, ice: false }],
    ['fence', { rails: Array(8).fill(true) }],
  ];
  for (const [current, extra] of lost) {
    const state = parseSave(JSON.stringify({ v: 2, day: 5, current, ...extra }));
    assert.equal(state.current, current);
    assert.equal(solveMorning(state, wagon).done, true, `${current} can be finished after loading`);
  }
  // A save that can already be finished is left exactly as it was.
  const midway = solveMorning(playThrough(10, wagon), wagon, 3).state;
  assert.deepEqual(parseSave(JSON.stringify(midway)), midway);
});

test('an old free-play ranch lands on morning four with everything it built', () => {
  const old = v1({
    day: 9,
    done: { fence: true, norther: true, market: true },
    seen: { fence: true, norther: true, market: true, free: true },
    opened: { norther: true, market: true, free: true },
    resources: { wood: 4, water: 3, rock: 2, eggs: 2, milk: 1, pecans: 5, seeds: 3 },
    tools: { saw: true },
    rails: Array(8).fill(true),
    buildings: { garden: 2, well: 1, barn: 1, windmill: 0 },
    gardenWatered: true,
    animals: { goat: animal(), chickens: animal(), horse: animal(), calf: animal() },
    stats: { morningChores: 4, railsMended: 10, steadyTrails: 2, fairTrades: 2, chops: 14, hauls: 6, digs: 7, pecans: 5, brushed: ['goat', 'horse'] },
    badges: ['goat-keeper', 'fence-mender', 'steady-hands', 'fair-trader', 'wood-chopper', 'water-hauler', 'well-digger', 'early-riser'],
  });
  const state = parseSave(JSON.stringify(old));
  assert.deepEqual(state.done, { fence: true, norther: true, market: true });
  assert.equal(state.current, 'seeds');
  assert.equal(state.day, 9);
  assert.equal(state.tools.saw, true);
  assert.deepEqual(state.rails, old.rails);
  for (const [key, value] of Object.entries(old.resources)) assert.equal(state.resources[key], value, key);
  assert.equal(state.buildings.garden, 2);
  assert.equal(state.buildings.well, 1);
  assert.equal(state.buildings.barn, 1);
  assert.equal(state.beds.length, 3, 'the old garden gets its beds');
  assert.deepEqual(state.badges, old.badges);
  assert.equal(state.stats.chops, 14);
  assert.deepEqual(state.stats.brushed, ['goat', 'horse']);
  assert.equal(state.stats.mornings, 3);
  assert.equal(goalsMet(state), false);
  // The rest of the year still plays through from here.
  let current = state;
  for (let i = 3; i < MORNINGS.length; i += 1) {
    assert.equal(current.current, MORNINGS[i].id);
    current = rest(finishFrom(current)).state;
  }
  assert.equal(current.current, 'free');
  assert.ok(current.badges.includes('fence-mender'));
});

test('an old save caught in a free-play norther keeps the storm to mend', () => {
  const state = parseSave(JSON.stringify(v1({
    day: 6,
    done: { fence: true, norther: true, market: true },
    opened: { norther: true, market: true, free: true },
    tools: { saw: true },
    rails: [true, false, true, true, false, true, false, false],
    storm: { guided: false, broken: [1, 4, 6, 7], taps: {}, phase: 'blow' },
  })));
  assert.equal(state.current, 'seeds');
  assert.deepEqual(state.storm.broken, [1, 4, 6, 7]);
  assert.deepEqual(state.storm.shelter, []);
  finishFrom(state);
});

test('junk, missing, and hand-edited saves start fresh or get cleaned', () => {
  for (const raw of [null, '', 'nope', '{}', '[]', '42', '{"v":3}', '{"v":"1"}', '{"v":1', 'null']) {
    const state = parseSave(raw);
    assert.equal(state.v, 2, String(raw));
    assert.equal(state.current, 'fence');
  }
  const messy = parseSave(JSON.stringify({
    v: 2,
    day: -4,
    current: 'moon-landing',
    done: { fence: true, nonsense: true, norther: 'yes' },
    resources: { wood: -3, eggs: 2.9, honey: 'lots', water: 1e12 },
    tools: { saw: 1, lantern: true },
    rails: [true, true],
    buildings: { garden: 99, barn: -1, castle: 3 },
    beds: [{ crop: 'cactus', stage: 9 }, { crop: 'greens', stage: 7, watered: 'yes' }, 'dirt'],
    herd: ['goat', 'dragon', 'dog', 'dog'],
    animals: { goat: { fed: 'yes' }, unicorn: { fed: true } },
    storm: { kind: 'tornado', broken: [0, 99, 'x'], taps: { 0: 50 }, phase: 'spin', shelter: ['goat', 'yeti'] },
    wagon: { trip: 'moon', packed: [{ id: 'eggs', x: 1 }, { id: 'milk', x: 'left' }] },
    log: { cut: 400 },
    tank: 99,
    stacked: -2,
    today: { tally: { wood: 5, '__proto__': 3, 'build:barn': 1, 'x y': 2 }, first: 'dance' },
    badges: ['made-up', 'goat-keeper', 'goat-keeper'],
    stats: { chops: 'many', brushed: ['goat', 'yeti', 'goat'] },
  }));
  assert.equal(messy.day, 1);
  assert.equal(messy.current, 'fence');
  assert.deepEqual(messy.done, { fence: true });
  assert.equal(messy.resources.wood, 0);
  assert.equal(messy.resources.eggs, 2);
  assert.equal(messy.resources.honey, 0);
  assert.ok(messy.resources.water <= 9999);
  assert.equal(messy.tools.saw, false);
  assert.equal(messy.tools.lantern, true);
  assert.equal(messy.rails.length, RAIL_COUNT);
  assert.equal(messy.buildings.garden, 3);
  assert.equal(messy.buildings.barn, 0);
  assert.equal('castle' in messy.buildings, false);
  assert.equal(messy.beds.length, 4);
  assert.deepEqual(messy.beds[0], { crop: null, stage: 0, watered: false });
  assert.deepEqual(messy.beds[1], { crop: 'greens', stage: 3, watered: false });
  assert.deepEqual(messy.herd, ['goat', 'chickens', 'horse', 'calf', 'mule', 'dog']);
  assert.equal(messy.animals.goat.fed, false);
  assert.equal('unicorn' in messy.animals, false);
  assert.equal(messy.storm.kind, 'norther');
  assert.deepEqual(messy.storm.broken, []);
  assert.deepEqual(messy.storm.shelter, ['goat']);
  assert.equal(messy.storm.phase, 'blow');
  assert.equal(messy.wagon, null);
  assert.ok(messy.log.cut < 6);
  assert.equal(messy.tank, 0);
  assert.equal(messy.stacked, 0);
  assert.deepEqual(messy.today.tally, { wood: 5, 'build:barn': 1 });
  assert.equal(messy.today.first, null);
  assert.deepEqual(messy.badges, ['goat-keeper']);
  assert.equal(messy.stats.chops, 0);
  assert.deepEqual(messy.stats.brushed, ['goat']);
  assert.doesNotThrow(() => solveMorning(messy, wagon));

  const freeJunk = parseSave(JSON.stringify({ v: 2, current: 'free', free: { goals: [{ key: 'rob-bank', need: 3 }] } }));
  assert.ok(freeJunk.free.goals.length >= 2, 'free play without chores gets new ones');
  assert.ok(freeJunk.free.goals.every((goal) => ['wood', 'water', 'rock', 'care', 'gift', 'pecans', 'hay', 'honey', 'stack'].includes(goal.key)));
});

test('a blocked or missing store never breaks the game', () => {
  const broken = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('full'); },
  };
  assert.equal(loadProgress(broken).current, 'fence');
  assert.doesNotThrow(() => saveProgress(freshState(), broken));
  const store = memory({ [SAVE_KEY]: '{"v":1,"done":{"fence":true}}' });
  assert.equal(loadProgress(store).current, 'norther');
});

/**
 * A real save written by the game before the rancher was Audrey (when her spot on
 * the ranch was still called 'josie'): the evening after the last morning of the year.
 * Nothing in a save names her, so it loads as it was, and she is Audrey now.
 */
const BEFORE_AUDREY =
  '{"v":2,"day":24,"current":"year","freeDay":0,"done":{"fence":true,"norther":true,"market":true,"seeds":true,"well":true,"kid":true,"windmill":true,"ta' +
  'nk":true,"barn":true,"hay":true,"storm":true,"market2":true,"dog":true,"pecans":true,"pumpkins":true,"bridge":true,"hive":true,"fair":true,"firewood":' +
  'true,"freeze":true,"bench":true,"run":true,"ducks":true,"year":true},"seen":{},"seenFree":-1,"today":{"tally":{"care":4,"care:goat":1,"care:chickens":' +
  '1,"care:horse":1,"care:calf":1,"gift":3,"gift:goat":1,"milk":1,"gift:chickens":1,"eggs":2,"gift:horse":1},"first":"tend"},"free":null,"resources":{"wo' +
  'od":0,"water":5,"rock":0,"eggs":6,"milk":1,"pecans":6,"seeds":1,"hay":2,"honey":1,"greens":3,"pumpkins":0,"beam":0},"tools":{"saw":true,"wheelbarrow":' +
  'true,"lantern":true,"crosscut":true},"rails":[true,true,true,true,true,true,true,true],"buildings":{"garden":2,"well":1,"windmill":2,"barn":2,"bridge"' +
  ':1,"hive":1,"woodpile":1,"bench":1,"run":1},"beds":[{"crop":null,"stage":0,"watered":false},{"crop":"pumpkin","stage":3,"watered":false},{"crop":null,' +
  '"stage":0,"watered":false}],"work":{"trees":{"mesquite-a":0,"mesquite-b":0,"oak":0},"rocks":{"pile-a":0,"pile-b":0},"creek":0,"pecan":0,"hay":0,"ice":' +
  '0},"herd":["goat","chickens","horse","calf","mule","kid","dog","ducks"],"animals":{"goat":{"fed":true,"watered":true,"brushed":true,"sheltered":false,' +
  '"home":true,"blanket":false},"kid":{"fed":false,"watered":false,"brushed":false,"sheltered":false,"home":true,"blanket":false},"chickens":{"fed":true,' +
  '"watered":true,"brushed":false,"sheltered":false,"home":true,"blanket":false},"horse":{"fed":true,"watered":true,"brushed":true,"sheltered":false,"hom' +
  'e":true,"blanket":false},"calf":{"fed":true,"watered":false,"brushed":true,"sheltered":false,"home":true,"blanket":false},"mule":{"fed":false,"watered' +
  '":false,"brushed":false,"sheltered":false,"home":true,"blanket":false},"dog":{"fed":false,"watered":false,"brushed":false,"sheltered":false,"home":tru' +
  'e,"blanket":false},"ducks":{"fed":false,"watered":false,"brushed":false,"sheltered":false,"home":true,"blanket":false}},"gifts":{"goat":true,"kid":fal' +
  'se,"chickens":true,"horse":true,"calf":false,"mule":false,"dog":false,"ducks":false},"help":{"horse":true,"calf":false,"mule":false,"rested":true},"st' +
  'orm":null,"wagon":null,"log":null,"tank":4,"honey":true,"stacked":6,"ice":false,"stats":{"morningChores":7,"railsMended":6,"steadyTrails":3,"fairTrade' +
  's":3,"chops":34,"hauls":9,"digs":15,"pecans":7,"harvests":3,"hay":4,"sheltered":6,"honey":2,"sawn":1,"ribbons":1,"stacked":6,"blankets":1,"mornings":2' +
  '4,"brushed":["goat","kid","horse","calf"]},"badges":["goat-keeper","fence-mender","steady-hands","fair-trader","well-digger","water-hauler","wood-chop' +
  'per","windmill-hand","hay-maker","early-riser","storm-shelter","green-thumb","pecan-picker","partners","bee-keeper","blue-ribbon","warm-hearth","kind-' +
  'hands","whole-year"]}';

test('a save from before the rancher was Audrey loads unchanged, and she is Audrey now', () => {
  const loaded = parseSave(BEFORE_AUDREY);
  const raw = JSON.parse(BEFORE_AUDREY);
  assert.equal(loaded.v, 2);
  assert.equal(loaded.current, 'year');
  assert.equal(loaded.day, raw.day);
  assert.deepEqual(loaded.done, raw.done);
  assert.deepEqual(loaded.badges, raw.badges);
  assert.deepEqual(loaded.buildings, raw.buildings);
  assert.deepEqual(loaded.resources, raw.resources);
  assert.deepEqual(loaded.stats, raw.stats);
  assert.deepEqual(parseSave(serialize(loaded)), loaded, 'saving it again keeps it the same');
  assert.doesNotMatch(serialize(loaded), /josie/i);

  // The ranch knows her by her own name: her spot is 'audrey' and a tap on her still answers.
  const box = stageBox(1024, 768);
  const fit = fitScene(box.stageW, box.stageH, true);
  const day = ranchItems({ state: loaded, scene: fit.scene, variant: 'golden' }).items.map((item) => item.key);
  assert.ok(day.includes('audrey'));
  assert.equal(day.includes('josie'), false);
  assert.equal(typeof spotAction(loaded, 'audrey').say, 'string');

  // It is the evening after the whole year: Audrey and Mommy on the bench, and Daddy with them.
  assert.equal(yearEnd(loaded), true);
  const evening = eveningHtml(loaded);
  for (const who of ['audrey', 'mommy', 'daddy']) assert.match(evening, new RegExp(`data-who="${who}"`), who);
  const next = rest(loaded).state;
  assert.equal(yearEnd(next), false, 'the next evening is Audrey and Mommy again');
});
