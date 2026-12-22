import { awardBadges } from './badges.js';
import { MORNINGS, SEASON_IDS, TRIPS, buildName, morningById, morningIndex } from './mornings.js';

export const RAIL_COUNT = 8;
/** The first pen is whole except these three rails. The goat walks out there. */
export const FIRST_GAP = [5, 6, 7];
export const TREES = ['mesquite-a', 'mesquite-b', 'oak'];
export const ROCKS = ['pile-a', 'pile-b'];
export const CHOP_TAPS = 3;
export const SAW_CHOP_TAPS = 2;
export const HAUL_TAPS = 2;
export const DIG_TAPS = 3;
export const PECAN_TAPS = 3;
export const HAMMER_TAPS = 3;
export const HAY_TAPS = 2;
export const ICE_TAPS = 3;
export const SAW_STROKES = 6;
export const MAX_BEDS = 6;
export const MAX_STACK = 12;
export const FREE_STORM_EVERY = 5;

export const ANIMALS = {
  goat: { cares: ['fed', 'watered', 'brushed'], gift: 'milk', shelter: 'barn' },
  kid: { cares: ['fed', 'watered', 'brushed'], gift: null, shelter: 'barn' },
  chickens: { cares: ['fed', 'watered'], gift: 'eggs', shelter: 'coop' },
  horse: { cares: ['fed', 'watered', 'brushed'], gift: 'help', shelter: 'barn' },
  calf: { cares: ['fed', 'brushed'], gift: 'help', shelter: 'barn' },
  mule: { cares: ['fed', 'watered', 'brushed'], gift: 'help', shelter: 'barn' },
  dog: { cares: ['fed', 'watered'], gift: 'wood', shelter: 'barn' },
  ducks: { cares: ['fed'], gift: 'eggs', shelter: null },
};
export const ANIMAL_IDS = Object.keys(ANIMALS);
export const BASE_HERD = ['goat', 'chickens', 'horse', 'calf', 'mule'];
export const CARES = ['fed', 'watered', 'brushed'];

export const BUILD = {
  garden: [
    { wood: 2, water: 1 },
    { wood: 2, water: 1 },
    { wood: 2, water: 2 },
  ],
  well: [
    { rock: 4 },
    { rock: 2, wood: 2 },
  ],
  windmill: [
    { wood: 4, rock: 3 },
    { rock: 3, wood: 2 },
  ],
  barn: [
    { wood: 5, rock: 2 },
    { wood: 2, hay: 2 },
  ],
  bridge: [{ beam: 1, rock: 2 }],
  hive: [{ wood: 2 }],
  woodpile: [{ wood: 2, rock: 1 }],
  bench: [{ wood: 3 }],
  run: [{ wood: 3 }],
};
export const BUILD_IDS = Object.keys(BUILD);

export const RESOURCES = ['wood', 'water', 'rock', 'eggs', 'milk', 'pecans', 'seeds', 'hay', 'honey', 'greens', 'pumpkins', 'beam'];
export const TOOLS = ['saw', 'wheelbarrow', 'lantern', 'crosscut'];
export const CROPS = ['greens', 'pumpkin'];
export const STORM_KINDS = ['norther', 'thunder', 'freeze'];
export const STAT_KEYS = [
  'morningChores', 'railsMended', 'steadyTrails', 'fairTrades', 'chops', 'hauls', 'digs', 'pecans',
  'harvests', 'hay', 'sheltered', 'honey', 'sawn', 'ribbons', 'stacked', 'blankets', 'mornings',
];

function zeros(keys) {
  return Object.fromEntries(keys.map((key) => [key, 0]));
}

function freshAnimal() {
  return { fed: false, watered: false, brushed: false, sheltered: false, home: true, blanket: false };
}

export function freshToday() {
  return { tally: {}, first: null };
}

export function freshState() {
  const animals = Object.fromEntries(ANIMAL_IDS.map((id) => [id, freshAnimal()]));
  animals.goat.home = false;
  return {
    v: 2,
    day: 1,
    current: 'fence',
    freeDay: 0,
    done: {},
    seen: {},
    seenFree: -1,
    today: freshToday(),
    free: null,
    resources: zeros(RESOURCES),
    tools: Object.fromEntries(TOOLS.map((id) => [id, false])),
    rails: Array.from({ length: RAIL_COUNT }, (_, index) => !FIRST_GAP.includes(index)),
    buildings: zeros(BUILD_IDS),
    beds: [],
    work: {
      trees: zeros(TREES),
      rocks: zeros(ROCKS),
      creek: 0,
      pecan: 0,
      hay: 0,
      ice: 0,
    },
    herd: [...BASE_HERD],
    animals,
    gifts: Object.fromEntries(ANIMAL_IDS.map((id) => [id, false])),
    help: { horse: false, calf: false, mule: false, rested: false },
    storm: null,
    wagon: null,
    log: null,
    tank: 0,
    honey: false,
    stacked: 0,
    ice: false,
    stats: { ...zeros(STAT_KEYS), brushed: [] },
    badges: [],
  };
}

/* ------------------------------------------------------------ helpers */

const clone = (state) => structuredClone(state);

function noop(state, type = 'noop', extra = {}) {
  return { state, event: { type, ...extra }, badges: [] };
}

function bump(state, key, amount = 1) {
  state.today.tally[key] = (state.today.tally[key] || 0) + amount;
}

function first(state, kind) {
  if (state.today.first) return;
  state.today.first = kind;
  if (kind === 'tend') state.stats.morningChores += 1;
}

export function isFree(state) {
  return state.current === 'free';
}

/** The evening after the last morning of the year, when Mommy and Daddy both come out to the bench. */
export function yearEnd(state) {
  return state.current === 'year' && Boolean(state.done.year);
}

export function currentMorning(state) {
  return isFree(state) ? null : morningById(state.current);
}

export function seasonOf(state) {
  if (isFree(state)) return SEASON_IDS[Math.floor(state.freeDay / 6) % SEASON_IDS.length];
  return currentMorning(state)?.season || 'spring';
}

export function has(state, id) {
  return state.herd.includes(id);
}

export function bedsFor(level) {
  return level > 0 ? level + 1 : 0;
}

export function tankCapacity(state) {
  if (state.buildings.windmill >= 2) return 4;
  if (state.buildings.windmill >= 1) return 2;
  return 0;
}

/** Where the ice sits in a freeze: the stock tank if there is one, or the creek. */
export function iceSpot(state) {
  return state.buildings.windmill >= 2 ? 'windmill' : 'creek';
}

export function canAfford(resources, cost) {
  return Object.entries(cost).every(([key, amount]) => (resources[key] || 0) >= amount);
}

export function pay(resources, cost) {
  const next = { ...resources };
  for (const [key, amount] of Object.entries(cost)) next[key] -= amount;
  return next;
}

/** What is still missing for a cost, as [resource, short] pairs. */
export function missingFor(resources, cost) {
  return Object.entries(cost)
    .filter(([key, amount]) => (resources[key] || 0) < amount)
    .map(([key, amount]) => [key, amount - (resources[key] || 0)]);
}

export function chopsNeeded(state) {
  return state.tools.saw ? SAW_CHOP_TAPS : CHOP_TAPS;
}

export function careDone(state, id) {
  const spec = ANIMALS[id];
  return Boolean(spec) && spec.cares.every((care) => state.animals[id][care]);
}

export function giftReady(state, id) {
  const spec = ANIMALS[id];
  return Boolean(spec?.gift) && has(state, id) && careDone(state, id) && !state.gifts[id];
}

export function unlockedLevel(state, id) {
  const max = BUILD[id] ? BUILD[id].length : 1;
  if (isFree(state)) return max;
  const upto = morningIndex(state.current);
  let level = 0;
  for (let i = 0; i <= upto && i < MORNINGS.length; i += 1) {
    level = Math.max(level, MORNINGS[i].setup?.unlock?.[id] || 0);
  }
  return Math.min(max, level);
}

export function costOf(state, id) {
  const costs = BUILD[id];
  if (!costs) return null;
  const level = state.buildings[id];
  if (level >= costs.length) return null;
  return costs[level];
}

/** Buildings that can go up right now, for the tray. */
export function trayBuilds(state) {
  return BUILD_IDS.filter((id) => state.buildings[id] < unlockedLevel(state, id));
}

function ripeBed(state, crop) {
  return state.beds.findIndex((bed) => bed.stage === 3 && (!crop || bed.crop === crop));
}

function emptyBed(state) {
  return state.beds.findIndex((bed) => !bed.crop);
}

function thirsty(state) {
  return state.beds.some((bed) => bed.crop && bed.stage > 0 && bed.stage < 3 && !bed.watered);
}

function cropFor(state) {
  return seasonOf(state) === 'fall' ? 'pumpkin' : 'greens';
}

function growBeds(state) {
  const want = bedsFor(state.buildings.garden);
  while (state.beds.length < want) state.beds.push({ crop: null, stage: 0, watered: false });
}

function addBed(state, bed) {
  if (state.beds.length >= MAX_BEDS) return false;
  state.beds.push(bed);
  return true;
}

/* ------------------------------------------------------------ goals */

export function goalsFor(state) {
  if (isFree(state)) return state.free?.goals || [];
  return currentMorning(state)?.goals || [];
}

export function goalCount(state, goal) {
  const { key, need } = goal;
  if (key.startsWith('level:')) {
    const [, id, level] = key.split(':');
    return (state.buildings[id] || 0) >= Number(level) ? need : 0;
  }
  if (key === 'rail') return Math.max(0, need - state.rails.filter((up) => !up).length);
  if (key === 'mend') return state.storm ? Math.max(0, need - state.storm.broken.length) : need;
  if (key === 'coop') return state.animals.chickens.sheltered ? need : 0;
  return Math.min(need, state.today.tally[key] || 0);
}

export function goalsMet(state) {
  const goals = goalsFor(state);
  return goals.length > 0 && goals.every((goal) => goalCount(state, goal) >= goal.need);
}

export function dayDone(state) {
  if (isFree(state)) return Boolean(state.free?.done);
  return Boolean(state.done[state.current]);
}

export function stormOpen(state) {
  return Boolean(state.storm);
}

/** Every action ends here: finish the morning if its goals are met, then award badges. */
function settle(next, event) {
  let done = event;
  if (!dayDone(next) && !stormOpen(next) && goalsMet(next)) {
    if (isFree(next)) {
      next.free = { ...next.free, done: true };
    } else {
      next.done[next.current] = true;
      next.stats.mornings = MORNINGS.filter((morning) => next.done[morning.id]).length;
    }
    done = { ...event, finished: next.current };
  }
  const awarded = awardBadges(next);
  return { state: awarded.state, event: done, badges: awarded.fresh };
}

/** A little extra from an animal's help, or from a rested morning. */
function boost(state, helper) {
  if (helper && state.help[helper]) {
    state.help[helper] = false;
    return 1;
  }
  if (state.help.rested) {
    state.help.rested = false;
    return 1;
  }
  return 0;
}

/* ------------------------------------------------------------ gathering */

export function chop(state, treeId) {
  if (!TREES.includes(treeId)) return noop(state);
  const next = clone(state);
  first(next, 'gather');
  const need = chopsNeeded(next);
  const have = (next.work.trees[treeId] || 0) + 1;
  if (have < need) {
    next.work.trees[treeId] = have;
    return settle(next, { type: 'tap', spot: treeId, taps: have, need });
  }
  next.work.trees[treeId] = 0;
  const gain = 1 + boost(next, 'horse');
  next.resources.wood += gain;
  bump(next, 'wood', gain);
  next.stats.chops += 1;
  return settle(next, { type: 'gain', res: 'wood', gain, spot: treeId });
}

function frozen(state, source) {
  return state.ice && iceSpot(state) === (source === 'tank' ? 'windmill' : 'creek');
}

export function haul(state, source = 'creek') {
  if (source === 'well' && state.buildings.well < 1) return noop(state);
  if (source !== 'well' && source !== 'creek') return noop(state);
  if (source === 'creek' && frozen(state, 'creek')) return noop(state, 'frozen', { spot: 'creek' });
  const next = clone(state);
  first(next, 'gather');
  const spot = source === 'well' ? 'well' : 'creek';
  if (source === 'creek') {
    const need = next.buildings.bridge ? 1 : HAUL_TAPS;
    const have = next.work.creek + 1;
    if (have < need) {
      next.work.creek = have;
      return settle(next, { type: 'tap', spot, taps: have, need });
    }
    next.work.creek = 0;
  }
  let gain = 1 + boost(next, 'horse');
  if (next.tools.wheelbarrow) gain += 1;
  if (source === 'well' && next.buildings.well >= 2) gain += 1;
  next.resources.water += gain;
  bump(next, 'water', gain);
  if (source === 'well') bump(next, 'draw:well', gain);
  next.stats.hauls += 1;
  return settle(next, { type: 'gain', res: 'water', gain, spot, source });
}

export function drawTank(state) {
  if (state.buildings.windmill < 1) return noop(state);
  if (frozen(state, 'tank')) return noop(state, 'frozen', { spot: 'windmill' });
  if (state.tank < 1) return noop(state, 'empty', { spot: 'windmill' });
  const next = clone(state);
  first(next, 'gather');
  const gain = Math.min(next.tank, next.tools.wheelbarrow ? 2 : 1);
  next.tank -= gain;
  next.resources.water += gain;
  bump(next, 'water', gain);
  bump(next, 'draw:tank', gain);
  next.stats.hauls += 1;
  return settle(next, { type: 'gain', res: 'water', gain, spot: 'windmill', source: 'tank' });
}

export function dig(state, pileId) {
  if (!ROCKS.includes(pileId)) return noop(state);
  const next = clone(state);
  first(next, 'gather');
  const have = (next.work.rocks[pileId] || 0) + 1;
  if (have < DIG_TAPS) {
    next.work.rocks[pileId] = have;
    return settle(next, { type: 'tap', spot: pileId, taps: have, need: DIG_TAPS });
  }
  next.work.rocks[pileId] = 0;
  const gain = 1 + boost(next, 'mule');
  next.resources.rock += gain;
  bump(next, 'rock', gain);
  next.stats.digs += 1;
  return settle(next, { type: 'gain', res: 'rock', gain, spot: pileId });
}

/** One shake. Two hands on the tree at once shake loose an extra handful. */
export function shakePecan(state, { together = false } = {}) {
  const next = clone(state);
  first(next, 'gather');
  const have = next.work.pecan + 1;
  if (have < PECAN_TAPS) {
    next.work.pecan = have;
    return settle(next, { type: 'tap', spot: 'pecan', taps: have, need: PECAN_TAPS });
  }
  next.work.pecan = 0;
  const gain = 1 + (together ? 1 : 0);
  next.resources.pecans += gain;
  bump(next, 'pecans', gain);
  next.stats.pecans += gain;
  return settle(next, { type: 'gain', res: 'pecans', gain, spot: 'pecan', together });
}

export function hayOpen(state) {
  return unlockedLevel(state, 'hay') >= 1 || Boolean(state.done.hay);
}

export function rakeHay(state) {
  if (!hayOpen(state)) return noop(state, 'later');
  const next = clone(state);
  first(next, 'gather');
  const have = next.work.hay + 1;
  if (have < HAY_TAPS) {
    next.work.hay = have;
    return settle(next, { type: 'tap', spot: 'hay', taps: have, need: HAY_TAPS });
  }
  next.work.hay = 0;
  next.resources.hay += 1;
  bump(next, 'hay');
  next.stats.hay += 1;
  return settle(next, { type: 'gain', res: 'hay', gain: 1, spot: 'hay' });
}

export function collectHoney(state) {
  if (state.buildings.hive < 1) return noop(state);
  if (!state.honey) return noop(state, 'empty', { spot: 'hive' });
  const next = clone(state);
  first(next, 'gather');
  next.honey = false;
  next.resources.honey += 1;
  bump(next, 'honey');
  next.stats.honey += 1;
  return settle(next, { type: 'gain', res: 'honey', gain: 1, spot: 'hive' });
}

/* ------------------------------------------------------------ fence and storms */

export function placeRail(state, index) {
  if (!Number.isInteger(index) || index < 0 || index >= RAIL_COUNT) return noop(state);
  if (state.rails[index] || state.storm) return noop(state);
  if (state.resources.wood < 1) return noop(state, 'need', { cost: { wood: 1 }, missing: [['wood', 1]], spot: `rail-${index}` });
  const next = clone(state);
  first(next, 'build');
  next.resources.wood -= 1;
  next.rails[index] = true;
  bump(next, 'rail');
  const closed = next.rails.every(Boolean);
  if (closed) next.animals.goat.home = true;
  return settle(next, { type: 'placed', index, spot: `rail-${index}`, closed });
}

export function pickRails(up, count, day) {
  const standing = [];
  for (let index = 0; index < up.length; index += 1) {
    if (up[index]) standing.push(index);
  }
  const out = [];
  if (!standing.length || count < 1) return out;
  const start = day % standing.length;
  const step = Math.max(1, Math.floor(standing.length / count));
  let cursor = start;
  let spins = 0;
  while (out.length < count && out.length < standing.length && spins < standing.length * 2) {
    const id = standing[cursor % standing.length];
    if (!out.includes(id)) out.push(id);
    cursor += step;
    spins += 1;
  }
  for (const id of standing) {
    if (out.length >= count) break;
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

function barnHerd(state) {
  return ['horse', 'calf', 'goat'].filter((id) => has(state, id));
}

function startStorm(state, kind, guided) {
  let broken = [];
  let shelter = [];
  if (kind === 'norther') {
    broken = pickRails(state.rails, guided ? 6 : 4, state.day);
    for (const index of broken) state.rails[index] = false;
    if (guided) shelter = ['chickens'];
  } else if (kind === 'thunder') {
    shelter = state.buildings.barn >= 1 ? barnHerd(state) : [];
    if (guided) shelter.push('chickens');
    if (!shelter.length) return;
  } else if (kind === 'freeze') {
    state.ice = true;
    state.work.ice = 0;
    state.animals.horse.blanket = false;
    if (guided) shelter = ['chickens'];
  }
  for (const id of ANIMAL_IDS) state.animals[id].sheltered = false;
  const taps = Object.fromEntries(broken.map((index) => [index, 0]));
  state.storm = { kind, guided, broken, taps, phase: 'blow', shelter };
}

function stormCleared(state) {
  const storm = state.storm;
  if (!storm) return false;
  if (storm.broken.length) return false;
  if (storm.shelter.some((id) => !state.animals[id]?.sheltered)) return false;
  if (storm.kind === 'freeze' && (!state.animals.horse.blanket || state.ice)) return false;
  return true;
}

/** Clear the storm if everything it asked for is done. The barn animals walk back out. */
function checkStorm(next) {
  if (!stormCleared(next)) return null;
  const kind = next.storm.kind;
  next.storm = null;
  for (const id of ANIMAL_IDS) {
    if (ANIMALS[id].shelter === 'barn') next.animals[id].sheltered = false;
  }
  return kind;
}

export function easeWind(state) {
  if (!state.storm || state.storm.phase !== 'blow') return noop(state);
  const next = clone(state);
  next.storm.phase = 'work';
  const cleared = checkStorm(next);
  return settle(next, { type: 'ease', cleared });
}

export function hammer(state, index) {
  if (!state.storm || state.storm.phase !== 'work') return noop(state);
  if (!state.storm.broken.includes(index)) return noop(state);
  const next = clone(state);
  first(next, 'build');
  const need = next.help.calf ? 2 : HAMMER_TAPS;
  const taps = (next.storm.taps[index] || 0) + 1;
  next.storm.taps[index] = taps;
  const spot = `rail-${index}`;
  if (taps < need) return settle(next, { type: 'tap', spot, taps, need, what: 'hammer' });
  next.rails[index] = true;
  next.storm.broken = next.storm.broken.filter((rail) => rail !== index);
  delete next.storm.taps[index];
  next.stats.railsMended += 1;
  bump(next, 'mend');
  if (next.help.calf) next.help.calf = false;
  const left = next.storm.broken.length;
  const cleared = checkStorm(next);
  return settle(next, { type: 'mended', index, spot, left, cleared });
}

export function canShelter(state, id) {
  const storm = state.storm;
  if (!storm || storm.phase !== 'work' || !has(state, id) || state.animals[id]?.sheltered) return false;
  return storm.shelter.includes(id);
}

export function shelter(state, id) {
  if (!canShelter(state, id)) return noop(state);
  const next = clone(state);
  first(next, 'tend');
  next.animals[id].sheltered = true;
  const into = ANIMALS[id].shelter === 'coop' ? 'coop' : 'barn';
  if (id === 'goat' && has(next, 'kid')) next.animals.kid.sheltered = true;
  bump(next, into);
  next.stats.sheltered += 1;
  const cleared = checkStorm(next);
  return settle(next, { type: 'sheltered', animal: id, into, spot: into, cleared });
}

export function blanket(state) {
  if (state.storm?.kind !== 'freeze' || state.storm.phase !== 'work' || state.animals.horse.blanket) return noop(state);
  const next = clone(state);
  first(next, 'tend');
  next.animals.horse.blanket = true;
  bump(next, 'blanket');
  next.stats.blankets += 1;
  const cleared = checkStorm(next);
  return settle(next, { type: 'blanket', spot: 'horse', cleared });
}

export function breakIce(state) {
  if (!state.ice) return noop(state);
  if (state.storm && state.storm.phase === 'blow') return noop(state);
  const next = clone(state);
  first(next, 'tend');
  const spot = iceSpot(next);
  const have = next.work.ice + 1;
  if (have < ICE_TAPS) {
    next.work.ice = have;
    return settle(next, { type: 'tap', spot, taps: have, need: ICE_TAPS, what: 'ice' });
  }
  next.work.ice = 0;
  next.ice = false;
  next.tank = tankCapacity(next);
  bump(next, 'ice');
  const cleared = checkStorm(next);
  return settle(next, { type: 'ice', spot, cleared });
}

/* ------------------------------------------------------------ animals */

export function tend(state, animalId, care) {
  const spec = ANIMALS[animalId];
  if (!spec || !has(state, animalId) || !spec.cares.includes(care)) return noop(state);
  if (state.animals[animalId][care]) return noop(state, 'already', { animal: animalId, care });
  const next = clone(state);
  first(next, 'tend');
  next.animals[animalId][care] = true;
  if (care === 'brushed' && !next.stats.brushed.includes(animalId)) next.stats.brushed.push(animalId);
  const ready = careDone(next, animalId);
  if (ready) {
    bump(next, 'care');
    bump(next, `care:${animalId}`);
  }
  return settle(next, { type: 'tended', animal: animalId, care, ready, spot: animalId });
}

export function collectGift(state, animalId) {
  if (!giftReady(state, animalId)) return noop(state);
  const spec = ANIMALS[animalId];
  const next = clone(state);
  first(next, 'tend');
  next.gifts[animalId] = true;
  bump(next, 'gift');
  bump(next, `gift:${animalId}`);
  let res = null;
  let gain = 0;
  if (spec.gift === 'milk') {
    res = 'milk';
    gain = 1;
  } else if (spec.gift === 'eggs') {
    res = 'eggs';
    gain = animalId === 'chickens' && next.buildings.run >= 1 ? 2 : 1;
  } else if (spec.gift === 'wood') {
    res = 'wood';
    gain = 1;
  } else {
    next.help[animalId] = true;
  }
  if (res) {
    next.resources[res] += gain;
    bump(next, res, gain);
  }
  return settle(next, { type: 'gift', animal: animalId, gift: spec.gift, res, gain, spot: animalId });
}

/* ------------------------------------------------------------ building */

export function build(state, id) {
  const costs = BUILD[id];
  if (!costs) return noop(state);
  const level = state.buildings[id];
  if (level >= costs.length) return noop(state);
  if (level >= unlockedLevel(state, id)) return noop(state, 'later');
  const cost = costs[level];
  if (!canAfford(state.resources, cost)) {
    return noop(state, 'need', { cost, missing: missingFor(state.resources, cost), spot: id });
  }
  const next = clone(state);
  first(next, 'build');
  next.resources = pay(next.resources, cost);
  next.buildings[id] = level + 1;
  bump(next, `build:${id}`);
  if (id === 'garden') growBeds(next);
  if (id === 'windmill') next.tank = tankCapacity(next);
  if (id === 'hive') next.honey = true;
  if (id === 'run') next.gifts.chickens = false;
  return settle(next, { type: 'built', id, level: level + 1, spot: id });
}

/* ------------------------------------------------------------ garden */

export function plant(state) {
  const bed = emptyBed(state);
  if (state.buildings.garden < 1 || bed < 0) return noop(state);
  if (state.resources.seeds < 1) return noop(state, 'need', { cost: { seeds: 1 }, missing: [['seeds', 1]], spot: 'garden' });
  const next = clone(state);
  first(next, 'tend');
  next.resources.seeds -= 1;
  next.beds[bed] = { crop: cropFor(next), stage: 1, watered: false };
  bump(next, 'plant');
  return settle(next, { type: 'planted', bed, crop: next.beds[bed].crop, spot: 'garden' });
}

export function waterGarden(state) {
  if (state.buildings.garden < 1 || !thirsty(state)) return noop(state);
  if (state.resources.water < 1) return noop(state, 'need', { cost: { water: 1 }, missing: [['water', 1]], spot: 'garden' });
  const next = clone(state);
  first(next, 'tend');
  next.resources.water -= 1;
  for (const bed of next.beds) {
    if (bed.crop && bed.stage > 0 && bed.stage < 3) bed.watered = true;
  }
  bump(next, 'waterbed');
  return settle(next, { type: 'watered', spot: 'garden' });
}

export function harvest(state) {
  const bed = ripeBed(state);
  if (bed < 0) return noop(state);
  const next = clone(state);
  first(next, 'gather');
  const crop = next.beds[bed].crop;
  const res = crop === 'pumpkin' ? 'pumpkins' : 'greens';
  const gain = crop === 'pumpkin' ? 1 : 2;
  next.beds[bed] = { crop: null, stage: 0, watered: false };
  next.resources[res] += gain;
  next.resources.seeds += 1;
  bump(next, res, gain);
  bump(next, 'harvest');
  next.stats.harvests += 1;
  return settle(next, { type: 'gain', res, gain, spot: 'garden', harvest: crop });
}

/** One tap on the garden does the most useful thing: pick, plant, then water. */
export function tendGarden(state) {
  if (state.buildings.garden < 1) return noop(state);
  if (ripeBed(state) >= 0) return harvest(state);
  if (emptyBed(state) >= 0 && state.resources.seeds > 0) return plant(state);
  if (thirsty(state)) return waterGarden(state);
  if (emptyBed(state) >= 0) return noop(state, 'need', { cost: { seeds: 1 }, missing: [['seeds', 1]], spot: 'garden' });
  return noop(state, 'growing', { spot: 'garden' });
}

/* ------------------------------------------------------------ woodpile and the big log */

export function stackWood(state) {
  if (state.buildings.woodpile < 1) return noop(state);
  if (state.stacked >= MAX_STACK) return noop(state, 'full', { spot: 'woodpile' });
  if (state.resources.wood < 1) return noop(state, 'need', { cost: { wood: 1 }, missing: [['wood', 1]], spot: 'woodpile' });
  const next = clone(state);
  first(next, 'build');
  next.resources.wood -= 1;
  next.stacked += 1;
  // A log taken back off the pile today goes back up without counting twice.
  const taken = next.today.tally.taken || 0;
  if (taken > 0) next.today.tally.taken = taken - 1;
  else {
    bump(next, 'stack');
    next.stats.stacked += 1;
  }
  return settle(next, { type: 'stacked', spot: 'woodpile', stacked: next.stacked, again: taken > 0 });
}

/** Take a split log back off the woodpile. Nothing stored is ever lost. */
export function takeWood(state) {
  if (state.buildings.woodpile < 1 || state.stacked < 1) return noop(state);
  const next = clone(state);
  next.stacked -= 1;
  next.resources.wood += 1;
  bump(next, 'taken');
  return settle(next, { type: 'gain', res: 'wood', gain: 1, spot: 'woodpile', from: 'pile' });
}

/** One stroke of the long saw. The game only counts strokes while two hands hold it. */
export function sawLog(state) {
  if (!state.log || !state.tools.crosscut) return noop(state);
  const next = clone(state);
  first(next, 'gather');
  next.log.cut += 1;
  if (next.log.cut < SAW_STROKES) return settle(next, { type: 'stroke', spot: 'bridge', cut: next.log.cut, need: SAW_STROKES });
  next.log = null;
  next.resources.beam += 1;
  bump(next, 'saw');
  bump(next, 'beam');
  next.stats.sawn += 1;
  return settle(next, { type: 'gain', res: 'beam', gain: 1, spot: 'bridge', sawn: true });
}

/* ------------------------------------------------------------ the wagon */

export function tripFor(state) {
  const morning = currentMorning(state);
  if (morning?.setup?.trip) return morning.setup.trip;
  if (state.done.market) return 'free';
  return null;
}

export function cargoReady(state, trip = tripFor(state)) {
  if (!trip) return false;
  return TRIPS[trip].cargo.every((id) => state.resources[id] >= 1);
}

export function offerFor(state) {
  const trip = state.wagon?.trip || tripFor(state);
  if (!trip) return null;
  const spec = TRIPS[trip];
  const give = Object.fromEntries(spec.cargo.map((id) => [id, 1]));
  if (spec.tool && !state.tools[spec.tool]) {
    return { trip, give, tool: spec.tool, ribbon: Boolean(spec.ribbon) };
  }
  return { trip, give, resource: { seeds: 2 }, ribbon: Boolean(spec.ribbon) };
}

export function pack(state, placements) {
  const trip = tripFor(state);
  if (!trip || !Array.isArray(placements)) return noop(state, 'need-cargo');
  const want = [...TRIPS[trip].cargo].sort().join(',');
  const ids = placements.map((item) => item?.id).sort().join(',');
  if (ids !== want || !cargoReady(state, trip)) return noop(state, 'need-cargo');
  if (placements.some((item) => typeof item.x !== 'number' || !Number.isFinite(item.x))) return noop(state, 'need-cargo');
  const next = clone(state);
  next.wagon = {
    trip,
    packed: placements.map((item) => ({ id: item.id, x: item.x })),
    rode: null,
    atMarket: false,
  };
  return settle(next, { type: 'packed' });
}

export function ride(state, simulate) {
  if (!state.wagon?.packed) return noop(state, 'need-cargo');
  const result = simulate(state.wagon.packed);
  const next = clone(state);
  if (result.stable) {
    next.wagon = { ...next.wagon, rode: 'steady', atMarket: true };
    next.stats.steadyTrails += 1;
    return settle(next, { type: 'arrived', result });
  }
  next.wagon = { ...next.wagon, rode: 'tipped', atMarket: false };
  return settle(next, { type: 'tipped', result });
}

export function trade(state) {
  if (!state.wagon?.atMarket) return noop(state, 'need-ride');
  const offer = offerFor(state);
  if (!canAfford(state.resources, offer.give)) return noop(state, 'need', { cost: offer.give, missing: missingFor(state.resources, offer.give) });
  const next = clone(state);
  first(next, 'build');
  next.resources = pay(next.resources, offer.give);
  if (offer.tool) next.tools[offer.tool] = true;
  if (offer.resource) {
    for (const [key, amount] of Object.entries(offer.resource)) next.resources[key] += amount;
  }
  if (offer.ribbon) next.stats.ribbons += 1;
  next.stats.fairTrades += 1;
  bump(next, 'trade');
  next.wagon = null;
  return settle(next, { type: 'traded', trip: offer.trip, tool: offer.tool || null, resource: offer.resource || null, ribbon: offer.ribbon });
}

/* ------------------------------------------------------------ mornings */

export function see(state, id) {
  if (id === 'free') {
    if (state.seenFree === state.freeDay) return noop(state);
    const next = clone(state);
    next.seenFree = next.freeDay;
    return settle(next, { type: 'seen', id });
  }
  if (!morningById(id) || state.seen[id]) return noop(state);
  const next = clone(state);
  next.seen[id] = true;
  return settle(next, { type: 'seen', id });
}

function ensureBuilt(state, id, level) {
  if (state.buildings[id] >= level) return;
  state.buildings[id] = level;
  if (id === 'garden') growBeds(state);
  if (id === 'windmill') state.tank = tankCapacity(state);
  if (id === 'hive') state.honey = true;
}

function ensureEmptyBeds(state, count) {
  if (state.buildings.garden < 1) return;
  growBeds(state);
  let empty = state.beds.filter((bed) => !bed.crop).length;
  while (empty < count && addBed(state, { crop: null, stage: 0, watered: false })) empty += 1;
}

function ensureGrowing(state) {
  ensureBuilt(state, 'garden', 1);
  if (state.beds.some((bed) => bed.crop && bed.stage > 0 && bed.stage < 3)) return;
  const sprout = { crop: cropFor(state), stage: 2, watered: false };
  const bed = emptyBed(state);
  if (bed >= 0) state.beds[bed] = sprout;
  else if (!addBed(state, sprout)) state.beds[0] = sprout;
}

function ensureRipe(state, crop) {
  ensureBuilt(state, 'garden', 1);
  if (ripeBed(state, crop) >= 0) return;
  const ripe = { crop, stage: 3, watered: false };
  let bed = state.beds.findIndex((item) => item.crop === crop);
  if (bed < 0) bed = emptyBed(state);
  if (bed >= 0) state.beds[bed] = ripe;
  else if (!addBed(state, ripe)) state.beds[0] = ripe;
}

function applySetup(state, morning) {
  const setup = morning.setup || {};
  if (setup.gap) {
    for (const index of FIRST_GAP) state.rails[index] = false;
    state.animals.goat.home = false;
  }
  if (setup.herd && !state.herd.includes(setup.herd)) state.herd.push(setup.herd);
  for (const [id, level] of Object.entries(setup.needs || {})) ensureBuilt(state, id, level);
  for (const [id, amount] of Object.entries(setup.grant || {})) {
    state.resources[id] = Math.max(state.resources[id], amount);
  }
  for (const id of setup.tools || []) state.tools[id] = true;
  if (setup.emptyBeds) ensureEmptyBeds(state, setup.emptyBeds);
  if (setup.growing) ensureGrowing(state);
  if (setup.ripe) ensureRipe(state, setup.ripe);
  if (setup.log && !state.log) state.log = { cut: 0 };
  if (setup.storm) startStorm(state, setup.storm, true);
}

/** Night on the ranch: the garden grows, the tank fills, and everyone wakes up hungry. */
function nightfall(state) {
  const next = clone(state);
  next.day += 1;
  for (const id of ANIMAL_IDS) {
    next.animals[id] = { ...next.animals[id], fed: false, watered: false, brushed: false, sheltered: false, blanket: false };
  }
  next.gifts = Object.fromEntries(ANIMAL_IDS.map((id) => [id, false]));
  next.help = { horse: false, calf: false, mule: false, rested: next.buildings.bench >= 1 };
  const grow = next.buildings.hive >= 1 ? 2 : 1;
  for (const bed of next.beds) {
    if (bed.crop && bed.stage > 0 && bed.stage < 3 && bed.watered) bed.stage = Math.min(3, bed.stage + grow);
    bed.watered = false;
  }
  if (next.buildings.barn >= 2) {
    next.animals.horse.fed = true;
    next.animals.calf.fed = true;
  }
  next.tank = tankCapacity(next);
  next.honey = next.buildings.hive >= 1;
  next.ice = false;
  next.wagon = null;
  next.work = { ...next.work, creek: 0, pecan: 0, hay: 0, ice: 0 };
  next.today = freshToday();
  next.free = null;
  return next;
}

function rngFor(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Chores for a free day, picked from what this ranch can do in this season. */
export function freeGoals(state) {
  const season = seasonOf(state);
  const pool = [
    { key: 'wood', need: 3, icon: 'wood' },
    { key: 'water', need: 2, icon: 'water' },
    { key: 'rock', need: 2, icon: 'rock' },
    { key: 'care', need: 2, icon: 'brush' },
    { key: 'gift', need: 2, icon: 'gift' },
  ];
  if (season === 'fall') pool.push({ key: 'pecans', need: 3, icon: 'pecans' });
  if (season === 'summer' && hayOpen(state)) pool.push({ key: 'hay', need: 2, icon: 'hay' });
  if (state.buildings.hive >= 1) pool.push({ key: 'honey', need: 1, icon: 'honey' });
  if (season === 'winter' && state.buildings.woodpile >= 1 && state.stacked <= MAX_STACK - 3) {
    pool.push({ key: 'stack', need: 3, icon: 'logs' });
  }
  const rnd = rngFor(state.day * 31 + state.freeDay);
  const picked = [];
  while (picked.length < 3 && pool.length) {
    const [goal] = pool.splice(Math.floor(rnd() * pool.length), 1);
    picked.push(goal);
  }
  return picked;
}

function freeStorm(state) {
  if (state.freeDay % FREE_STORM_EVERY !== FREE_STORM_EVERY - 1) return;
  const season = seasonOf(state);
  if (season === 'summer') startStorm(state, 'thunder', false);
  else if (season === 'winter') startStorm(state, 'freeze', false);
  else startStorm(state, 'norther', false);
}

function openMorning(state) {
  if (isFree(state)) {
    state.free = { goals: freeGoals(state), done: false };
    freeStorm(state);
    return state;
  }
  applySetup(state, morningById(state.current));
  return state;
}

/** Set up the current morning on a copy (used when an old save lands on a new morning). */
export function beginMorning(state) {
  return openMorning(clone(state));
}

export function rest(state) {
  if (stormOpen(state)) return noop(state, 'storm-first');
  if (!isFree(state) && !dayDone(state)) return noop(state);
  const next = nightfall(state);
  if (isFree(next)) {
    next.freeDay += 1;
  } else {
    const index = morningIndex(next.current);
    next.current = MORNINGS[index + 1]?.id || 'free';
    if (next.current === 'free') next.freeDay = 0;
  }
  openMorning(next);
  return settle(next, { type: 'morning', id: next.current, day: next.day, storm: next.storm?.kind || null });
}

/* ------------------------------------------------------------ replays */

/**
 * Play a finished morning again on a copy of the ranch. The copy is set up the
 * way that morning began, so its goals are fresh; the real ranch is not touched.
 */
export function startReplay(main, id) {
  const morning = morningById(id);
  if (!morning || !main.done[id]) return null;
  const sandbox = nightfall(main);
  sandbox.day = main.day;
  sandbox.current = id;
  sandbox.storm = null;
  sandbox.log = null;
  sandbox.done = { ...main.done, [id]: false };
  sandbox.seen = { ...main.seen, [id]: false };
  for (const goal of morning.goals) {
    if (!goal.key.startsWith('level:')) continue;
    const [, target, level] = goal.key.split(':');
    const lower = Math.max(0, Number(level) - 1);
    if (sandbox.buildings[target] > lower) sandbox.buildings[target] = lower;
    if (target === 'garden') sandbox.beds = sandbox.beds.slice(0, bedsFor(lower));
    if (target === 'windmill') sandbox.tank = tankCapacity(sandbox);
    if (target === 'hive' && lower < 1) sandbox.honey = false;
  }
  // The replay starts from a whole fence; the fence and storm mornings break what they need.
  sandbox.rails = sandbox.rails.map(() => true);
  sandbox.animals.goat.home = true;
  if (morning.goals.some((goal) => goal.key === 'stack')) sandbox.stacked = 0;
  openMorning(sandbox);
  return sandbox;
}

/** Bring home what a replay earned. Nothing the real ranch had is ever taken away. */
export function mergeReplay(main, start, end) {
  const next = clone(main);
  for (const key of RESOURCES) {
    const delta = end.resources[key] - start.resources[key];
    if (delta > 0) next.resources[key] += delta;
  }
  for (const key of STAT_KEYS) {
    if (key === 'mornings') continue;
    const delta = end.stats[key] - start.stats[key];
    if (delta > 0) next.stats[key] += delta;
  }
  for (const id of end.stats.brushed) {
    if (!next.stats.brushed.includes(id)) next.stats.brushed.push(id);
  }
  for (const id of TOOLS) next.tools[id] = next.tools[id] || end.tools[id];
  const morning = morningById(start.current);
  const targets = new Set((morning?.goals || []).filter((goal) => goal.key.startsWith('level:')).map((goal) => goal.key.split(':')[1]));
  for (const id of BUILD_IDS) {
    if (targets.has(id)) continue;
    if (end.buildings[id] > start.buildings[id] && end.buildings[id] > next.buildings[id]) {
      next.buildings[id] = end.buildings[id];
      if (id === 'garden') growBeds(next);
    }
  }
  for (const id of end.badges) {
    if (!next.badges.includes(id)) next.badges.push(id);
  }
  return awardBadges(next).state;
}

/* ------------------------------------------------------------ hints and the solver */

const CARE_SAY = {
  fed: (name) => `Feed ${name}.`,
  watered: (name) => `Give ${name} some water.`,
  brushed: (name) => `Brush ${name}.`,
};

export const NAMES = {
  goat: 'the goat',
  kid: 'the little kid',
  chickens: 'the hens',
  horse: 'the horse',
  calf: 'the calf',
  mule: 'the mule',
  dog: 'the dog',
  ducks: 'the ducks',
};

const GIFT_SAY = {
  milk: 'Take the milk.',
  eggs: 'Take the eggs.',
  wood: 'Throw a stick. She brings back wood.',
  help: 'Say thank you. They will help you.',
};

function careStep(state, id) {
  if (!has(state, id)) return null;
  // A tap on an animal the storm asks for walks it to shelter; one in the barn cannot be reached.
  if (canShelter(state, id)) return null;
  if (state.animals[id].sheltered && ANIMALS[id].shelter === 'barn') return null;
  const spec = ANIMALS[id];
  const spot = id === 'chickens' && state.animals.chickens.sheltered ? 'coop' : id;
  for (const care of spec.cares) {
    if (!state.animals[id][care]) return { spot, act: 'tend', args: [id, care], say: CARE_SAY[care](NAMES[id]) };
  }
  if (giftReady(state, id)) return { spot, act: 'gift', args: [id], say: GIFT_SAY[spec.gift] };
  return null;
}

function treeStep(state) {
  let best = 'mesquite-a';
  for (const id of TREES) {
    if (state.work.trees[id] > state.work.trees[best]) best = id;
  }
  return { spot: best, act: 'chop', args: [best], say: best === 'oak' ? 'Chop the old oak limb.' : 'Chop the mesquite.' };
}

function pileStep(state) {
  const best = state.work.rocks['pile-b'] > state.work.rocks['pile-a'] ? 'pile-b' : 'pile-a';
  return { spot: best, act: 'dig', args: [best], say: 'Dig rock from the pile.' };
}

function waterStep(state) {
  if (state.buildings.windmill >= 1 && state.tank > 0 && !frozen(state, 'tank')) {
    return { spot: 'windmill', act: 'tank', say: 'Draw water from the tank.' };
  }
  if (state.buildings.well >= 1) return { spot: 'well', act: 'haul', args: ['well'], say: 'Draw water from the well.' };
  if (frozen(state, 'creek')) return { spot: 'creek', act: 'ice', say: 'Break the ice first.' };
  return { spot: 'creek', act: 'haul', args: ['creek'], say: 'Haul water from the creek.' };
}

function gatherStep(state, res) {
  if (res === 'wood') return treeStep(state);
  if (res === 'rock') return pileStep(state);
  if (res === 'water') return waterStep(state);
  if (res === 'pecans') return { spot: 'pecan', act: 'shake', say: 'Shake the pecan tree.' };
  if (res === 'hay') return hayOpen(state) ? { spot: 'hay', act: 'rake', say: 'Cut the tall grass and roll a bale.' } : null;
  if (res === 'honey') {
    if (state.buildings.hive < 1) return unlockedLevel(state, 'hive') >= 1 ? buildStep(state, 'hive') : null;
    return state.honey ? { spot: 'hive', act: 'honey', say: 'Take honey from the hive.' } : null;
  }
  if (res === 'eggs') return careStep(state, 'chickens') || careStep(state, 'ducks');
  if (res === 'milk') return careStep(state, 'goat');
  if (res === 'greens') return ripeBed(state, 'greens') >= 0 ? { spot: 'garden', act: 'harvest', say: 'Pick the greens.' } : null;
  if (res === 'pumpkins') return ripeBed(state, 'pumpkin') >= 0 ? { spot: 'garden', act: 'harvest', say: 'Pick the pumpkin.' } : null;
  if (res === 'beam') return state.log ? { spot: 'bridge', act: 'saw', say: 'Saw the big log with Daddy.' } : null;
  if (res === 'seeds') return ripeBed(state) >= 0 ? { spot: 'garden', act: 'harvest', say: 'Pick what is ripe. It gives seeds.' } : null;
  return null;
}

/** Where a build stands on the ranch. The chicken run goes up around the coop. */
export function buildSpot(id) {
  return id === 'run' ? 'coop' : id;
}

function buildStep(state, id) {
  const cost = costOf(state, id);
  if (!cost) return null;
  if (canAfford(state.resources, cost)) {
    const level = state.buildings[id] + 1;
    return { spot: buildSpot(id), act: 'build', args: [id], say: `Build ${buildName(id, level)}.` };
  }
  for (const [res] of missingFor(state.resources, cost)) {
    const step = gatherStep(state, res);
    if (step) return step;
  }
  return null;
}

function tradeStep(state) {
  const trip = tripFor(state);
  if (!trip) return null;
  if (state.wagon?.atMarket || cargoReady(state, trip)) return { spot: 'wagon', act: 'trip', args: [trip], say: 'Load the wagon, and ride to town.' };
  for (const res of TRIPS[trip].cargo) {
    if (state.resources[res] >= 1) continue;
    const step = gatherStep(state, res);
    if (step) return step;
  }
  return null;
}

function anyCareStep(state, wantGift) {
  const order = ['goat', 'chickens', 'horse', 'calf', 'mule', 'dog', 'kid', 'ducks'];
  if (wantGift) {
    for (const id of order) {
      const step = giftReady(state, id) && careStep(state, id);
      if (step) return step;
    }
  }
  for (const id of order) {
    if (!has(state, id)) continue;
    if (wantGift && (!ANIMALS[id].gift || state.gifts[id])) continue;
    if (!wantGift && careDone(state, id)) continue;
    const step = careStep(state, id);
    if (step) return step;
  }
  return null;
}

function mendStep(state) {
  const index = state.storm?.broken?.[0];
  if (index === undefined) return null;
  return { spot: `rail-${index}`, act: 'hammer', args: [index], say: 'Find the broken rail and tap it home.' };
}

function shelterStep(state, into) {
  for (const id of state.storm?.shelter || []) {
    if (state.animals[id].sheltered) continue;
    if (into === 'coop' && id !== 'chickens') continue;
    if (into === 'barn' && id === 'chickens') continue;
    if (id === 'chickens') return { spot: 'chickens', act: 'shelter', args: ['chickens'], say: 'Walk the hens into the coop.' };
    return { spot: id, act: 'shelter', args: [id], say: `Walk ${NAMES[id]} into the barn.` };
  }
  if (into === 'coop' && state.storm && !state.animals.chickens.sheltered) {
    return { spot: 'chickens', act: 'shelter', args: ['chickens'], say: 'Walk the hens into the coop.' };
  }
  return null;
}

function blanketStep(state) {
  if (state.storm?.kind !== 'freeze' || state.animals.horse.blanket) return null;
  return { spot: 'horse', act: 'blanket', say: 'Put the warm blanket on the horse.' };
}

function iceStep(state) {
  if (!state.ice) return null;
  return { spot: iceSpot(state), act: 'ice', say: 'Break the ice on the water.' };
}

function stormStep(state) {
  const storm = state.storm;
  if (!storm) return null;
  if (storm.phase === 'blow') return { spot: 'sky', act: 'ease', say: 'A storm is passing. It will ease.' };
  return mendStep(state) || shelterStep(state) || blanketStep(state) || iceStep(state);
}

function stepFor(state, goal) {
  const { key } = goal;
  if (key.startsWith('level:')) return buildStep(state, key.split(':')[1]);
  if (key.startsWith('care:')) return careStep(state, key.slice(5));
  if (key.startsWith('gift:')) return careStep(state, key.slice(5));
  if (key === 'draw:well') return state.buildings.well ? { spot: 'well', act: 'haul', args: ['well'], say: 'Draw water from the well.' } : buildStep(state, 'well');
  if (key === 'draw:tank') {
    if (frozen(state, 'tank')) return { spot: 'windmill', act: 'ice', say: 'Break the ice first.' };
    return state.tank > 0 ? { spot: 'windmill', act: 'tank', say: 'Draw water from the stock tank.' } : buildStep(state, 'windmill');
  }
  if (key === 'rail') {
    if (state.resources.wood < 1) return treeStep(state);
    const gap = state.rails.findIndex((up) => !up);
    return gap < 0 ? null : { spot: `rail-${gap}`, act: 'rail', args: [gap], say: 'Set a rail in the gap.' };
  }
  if (key === 'mend') return mendStep(state);
  if (key === 'coop') return shelterStep(state, 'coop');
  if (key === 'barn') return shelterStep(state, 'barn');
  if (key === 'blanket') return blanketStep(state);
  if (key === 'ice') return iceStep(state);
  if (key === 'care') return anyCareStep(state, false);
  if (key === 'gift') return anyCareStep(state, true);
  if (key === 'plant' || key === 'waterbed' || key === 'harvest') {
    // The same order a tap on the garden follows: pick, then plant, then water.
    if (key !== 'harvest' && state.buildings.garden < 1) return buildStep(state, 'garden');
    if (ripeBed(state) >= 0) return { spot: 'garden', act: 'harvest', say: key === 'harvest' ? 'Pick what is ripe.' : 'Pick what is ripe first.' };
    if (key === 'harvest') return null;
    if (emptyBed(state) >= 0 && state.resources.seeds > 0) return { spot: 'garden', act: 'plant', say: 'Plant a seed in the garden.' };
    if (key === 'waterbed' && thirsty(state)) {
      if (state.resources.water < 1) return waterStep(state);
      return { spot: 'garden', act: 'water-garden', say: 'Water the garden.' };
    }
    return null;
  }
  if (key === 'trade') return tradeStep(state);
  if (key === 'saw') return state.log ? { spot: 'bridge', act: 'saw', say: 'Saw the big log with Daddy, one of you on each handle.' } : null;
  if (key === 'stack') {
    if (state.buildings.woodpile < 1) return buildStep(state, 'woodpile');
    if (state.resources.wood < 1) return treeStep(state);
    return { spot: 'woodpile', act: 'stack', say: 'Stack wood on the woodpile.' };
  }
  return gatherStep(state, key);
}

/** A storm the chores did not plan for comes first, as its card says. */
function stormFirst(state) {
  const storm = state.storm;
  return Boolean(storm) && (storm.phase === 'blow' || !storm.guided);
}

/** The next useful thing to do, as a place to glow and an action to take. */
export function nextStep(state) {
  if (stormFirst(state)) {
    const step = stormStep(state);
    if (step) return step;
  }
  for (const goal of goalsFor(state)) {
    if (goalCount(state, goal) >= goal.need) continue;
    const step = stepFor(state, goal);
    if (step) return { ...step, goal: goal.key };
  }
  const storm = stormStep(state);
  if (storm) return storm;
  if (dayDone(state)) {
    return { spot: state.buildings.bench ? 'bench' : 'audrey', act: 'rest', say: 'The work is done. Rest when you are ready.' };
  }
  return { spot: 'audrey', act: null, say: 'The ranch is yours. Do what needs doing.' };
}

/** The step for one goal chip, when someone taps it. */
export function stepForGoal(state, goal) {
  if (goalCount(state, goal) >= goal.need) return null;
  const step = (stormFirst(state) && stormStep(state)) || stepFor(state, goal);
  return step ? { ...step, goal: goal.key } : null;
}

export function hintFor(state) {
  const step = nextStep(state);
  return { spot: step.spot, say: step.say };
}

/** Run one step the way a player would. `wagon` supplies simulate and a balanced layout. */
export function applyStep(state, step, wagon) {
  const args = step.args || [];
  switch (step.act) {
    case 'chop': return chop(state, args[0]);
    case 'dig': return dig(state, args[0]);
    case 'haul': return haul(state, args[0]);
    case 'tank': return drawTank(state);
    case 'shake': return shakePecan(state);
    case 'rake': return rakeHay(state);
    case 'honey': return collectHoney(state);
    case 'rail': return placeRail(state, args[0]);
    case 'hammer': return hammer(state, args[0]);
    case 'ease': return easeWind(state);
    case 'shelter': return shelter(state, args[0]);
    case 'blanket': return blanket(state);
    case 'ice': return breakIce(state);
    case 'tend': return tend(state, args[0], args[1]);
    case 'gift': return collectGift(state, args[0]);
    case 'build': return build(state, args[0]);
    case 'plant': return plant(state);
    case 'water-garden': return waterGarden(state);
    case 'harvest': return harvest(state);
    case 'stack': return stackWood(state);
    case 'take': return takeWood(state);
    case 'garden': return tendGarden(state);
    case 'saw': return sawLog(state);
    case 'rest': return rest(state);
    case 'trip': {
      let current = state;
      if (!current.wagon?.atMarket) {
        current = pack(current, wagon.layoutFor(args[0])).state;
        current = ride(current, wagon.simulate).state;
      }
      return trade(current);
    }
    default: return noop(state);
  }
}

/**
 * What one tap on a place of the ranch does: the rule the game follows, kept
 * here so the hints can be checked against it. Returns { act, args } for an
 * action, { sheet } for a card to open, or { say, glow } for a word and a glow.
 */
export function spotAction(state, id) {
  if (id.startsWith('rail-')) {
    const index = Number(id.slice(5));
    return state.storm?.broken?.includes(index) ? { act: 'hammer', args: [index] } : { act: 'rail', args: [index] };
  }
  if (TREES.includes(id)) return { act: 'chop', args: [id] };
  if (ROCKS.includes(id)) return { act: 'dig', args: [id] };
  if (id === 'pecan') return { act: 'shake' };
  if (id === 'hay') return { act: 'rake' };
  if (id === 'creek') return frozen(state, 'creek') ? { act: 'ice' } : { act: 'haul', args: ['creek'] };
  if (BUILD[id] && id !== 'run') {
    const hinted = nextStep(state);
    const upgrade = hinted.act === 'build' && hinted.spot === id && state.buildings[id] > 0;
    if (upgrade || (state.buildings[id] < 1 && !(id === 'bridge' && state.log))) return { sheet: { type: 'build', id } };
  }
  if (id === 'bridge') return state.log ? { sheet: { type: 'saw' } } : { act: 'haul', args: ['creek'] };
  if (id === 'well') return { act: 'haul', args: ['well'] };
  if (id === 'windmill') return frozen(state, 'tank') ? { act: 'ice' } : { act: 'tank' };
  if (id === 'garden') return { act: 'garden' };
  if (id === 'hive') return { act: 'honey' };
  if (id === 'woodpile') {
    if (state.resources.wood > 0 && state.stacked < MAX_STACK) return { act: 'stack' };
    if (state.stacked > 0) return { sheet: { type: 'woodpile' } };
    return { say: 'Chop wood, then stack it here.', glow: treeStep(state).spot };
  }
  if (id === 'bench') return dayDone(state) ? { act: 'rest' } : { say: 'A good bench. Sit here with Mommy tonight, when the work is done.' };
  if (id === 'barn') {
    return { say: state.buildings.barn > 1 ? 'Hay in the loft feeds the horse and the calf every morning.' : 'The barn keeps everyone dry in a storm.' };
  }
  if (id === 'coop') {
    if (canShelter(state, 'chickens')) return { act: 'shelter', args: ['chickens'] };
    if (state.buildings.run < 1 && trayBuilds(state).includes('run')) return { sheet: { type: 'build', id: 'run' } };
    return { sheet: { type: 'animal', id: 'chickens' } };
  }
  if (id === 'wagon') {
    if (!tripFor(state)) return { say: 'The wagon waits for market day.' };
    return { sheet: { type: state.wagon?.atMarket ? 'market' : 'wagon' } };
  }
  if (id === 'audrey') {
    const step = nextStep(state);
    return { say: step.say, glow: step.spot !== 'audrey' ? step.spot : null };
  }
  if (ANIMALS[id]) {
    if (canShelter(state, id)) return { act: 'shelter', args: [id] };
    if (id === 'horse' && state.storm?.kind === 'freeze' && state.storm.phase === 'work' && !state.animals.horse.blanket) return { act: 'blanket' };
    return { sheet: id === 'mule' ? { type: 'mule' } : { type: 'animal', id } };
  }
  return { say: '' };
}

/** A wagon that always rides steady, for checking a save can still be finished. */
const STEADY_WAGON = {
  layoutFor: (trip) => TRIPS[trip].cargo.map((id, index) => ({ id, x: index * 80 })),
  simulate: () => ({ stable: true, frames: [] }),
};

/** Whether the hints alone can still finish this morning. */
export function canFinish(state) {
  return solveMorning(state, STEADY_WAGON).done;
}

/** A loaded ranch whose checklist is already complete finishes its morning now. */
export function wrapUp(state) {
  return settle(clone(state), { type: 'load' }).state;
}

/** Play the current morning to its end with the hints alone. */
export function solveMorning(state, wagon, limit = 600) {
  let current = state;
  let steps = 0;
  while (!dayDone(current) && steps < limit) {
    const step = nextStep(current);
    if (!step.act || step.act === 'rest') break;
    current = applyStep(current, step, wagon).state;
    steps += 1;
  }
  return { state: current, steps, done: dayDone(current) };
}

/** Play from a fresh ranch through the given number of mornings, resting between them. */
export function playThrough(count, wagon, state = freshState()) {
  let current = state;
  for (let i = 0; i < count; i += 1) {
    if (isFree(current)) break;
    current = solveMorning(current, wagon).state;
    current = rest(current).state;
  }
  return current;
}
