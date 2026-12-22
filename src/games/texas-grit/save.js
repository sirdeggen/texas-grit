import { knownBadge } from './badges.js';
import { MORNING_IDS, TRIPS } from './mornings.js';
import {
  ANIMAL_IDS,
  BASE_HERD,
  BUILD,
  BUILD_IDS,
  CROPS,
  FIRST_GAP,
  ICE_TAPS,
  MAX_BEDS,
  MAX_STACK,
  RAIL_COUNT,
  RESOURCES,
  ROCKS,
  SAW_STROKES,
  STAT_KEYS,
  STORM_KINDS,
  TOOLS,
  TREES,
  beginMorning,
  bedsFor,
  canFinish,
  freshState,
  goalsFor,
  wrapUp,
} from './model.js';

export const SAVE_KEY = 'sparkle-texas-grit';

const MAX_COUNT = 9999;
const TALLY_KEY = /^(?:[a-z]+|(?:care|gift|build|draw):[a-z]+)$/;
const FREE_KEYS = new Set(['wood', 'water', 'rock', 'care', 'gift', 'pecans', 'hay', 'honey', 'stack']);
const FREE_ICONS = { wood: 'wood', water: 'water', rock: 'rock', care: 'brush', gift: 'gift', pecans: 'pecans', hay: 'hay', honey: 'honey', stack: 'logs' };

function whole(value, fallback = 0, max = MAX_COUNT) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(0, Math.floor(value)));
}

function flag(value) {
  return value === true;
}

function plain(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function cleanRails(raw, fallback) {
  return Array.isArray(raw) && raw.length === RAIL_COUNT ? raw.map((up) => up === true) : fallback;
}

function cleanBadges(raw) {
  const badges = [];
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (knownBadge(id) && !badges.includes(id)) badges.push(id);
    }
  }
  return badges;
}

function cleanWork(raw, base) {
  const work = plain(raw);
  const trees = { ...base.trees };
  for (const id of TREES) trees[id] = whole(work.trees?.[id], 0, 2);
  const rocks = { ...base.rocks };
  for (const id of ROCKS) rocks[id] = whole(work.rocks?.[id], 0, 2);
  return {
    trees,
    rocks,
    creek: whole(work.creek, 0, 1),
    pecan: whole(work.pecan, 0, 2),
    hay: whole(work.hay, 0, 1),
    ice: whole(work.ice, 0, ICE_TAPS - 1),
  };
}

function cleanStorm(raw, rails, { keepEmpty = false } = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const storm = raw;
  const kind = STORM_KINDS.includes(storm.kind) ? storm.kind : 'norther';
  const broken = [];
  if (Array.isArray(storm.broken)) {
    for (const index of storm.broken) {
      if (Number.isInteger(index) && index >= 0 && index < RAIL_COUNT && !rails[index] && !broken.includes(index)) broken.push(index);
    }
  }
  const taps = {};
  for (const index of broken) taps[index] = whole(storm.taps?.[index], 0, 2);
  const shelter = [];
  if (Array.isArray(storm.shelter)) {
    for (const id of storm.shelter) {
      if (ANIMAL_IDS.includes(id) && !shelter.includes(id)) shelter.push(id);
    }
  }
  const guided = flag(storm.guided);
  if (!broken.length && !shelter.length && kind !== 'freeze' && !keepEmpty) return null;
  return {
    kind,
    guided,
    broken,
    taps,
    phase: storm.phase === 'work' || storm.phase === 'mend' ? 'work' : 'blow',
    shelter,
  };
}

function cleanWagon(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.packed)) return null;
  const trip = Object.prototype.hasOwnProperty.call(TRIPS, raw.trip) ? raw.trip : 'market';
  const cargo = TRIPS[trip].cargo;
  const packed = [];
  const seen = new Set();
  for (const item of raw.packed) {
    if (!item || !cargo.includes(item.id) || seen.has(item.id)) continue;
    if (typeof item.x !== 'number' || !Number.isFinite(item.x)) continue;
    seen.add(item.id);
    packed.push({ id: item.id, x: Math.max(-200, Math.min(400, item.x)) });
  }
  if (packed.length !== cargo.length) return null;
  const rode = raw.rode === 'steady' || raw.rode === 'tipped' ? raw.rode : null;
  return { trip, packed, rode, atMarket: flag(raw.atMarket) && rode === 'steady' };
}

function cleanStats(raw) {
  const stats = plain(raw);
  const out = {};
  for (const key of STAT_KEYS) out[key] = whole(stats[key]);
  out.brushed = [];
  if (Array.isArray(stats.brushed)) {
    for (const id of stats.brushed) {
      if (ANIMAL_IDS.includes(id) && !out.brushed.includes(id)) out.brushed.push(id);
    }
  }
  return out;
}

function cleanAnimals(raw, base) {
  const animals = {};
  for (const id of ANIMAL_IDS) {
    const info = plain(raw?.[id]);
    animals[id] = {
      fed: flag(info.fed),
      watered: flag(info.watered),
      brushed: flag(info.brushed),
      sheltered: flag(info.sheltered),
      home: info.home === undefined ? base[id].home : flag(info.home),
      blanket: flag(info.blanket),
    };
  }
  return animals;
}

function cleanBeds(raw, level) {
  const beds = [];
  if (Array.isArray(raw)) {
    for (const item of raw.slice(0, MAX_BEDS)) {
      const bed = plain(item);
      const crop = CROPS.includes(bed.crop) ? bed.crop : null;
      const stage = crop ? Math.max(1, whole(bed.stage, 1, 3)) : 0;
      beds.push({ crop, stage, watered: crop ? flag(bed.watered) : false });
    }
  }
  while (beds.length < bedsFor(level)) beds.push({ crop: null, stage: 0, watered: false });
  return level > 0 ? beds : [];
}

function cleanTally(raw) {
  const tally = {};
  for (const [key, value] of Object.entries(plain(raw))) {
    if (TALLY_KEY.test(key)) tally[key] = whole(value, 0, 999);
  }
  return tally;
}

function cleanFree(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.goals)) return null;
  const goals = [];
  for (const item of raw.goals.slice(0, 4)) {
    const goal = plain(item);
    if (!FREE_KEYS.has(goal.key) || goals.some((other) => other.key === goal.key)) continue;
    goals.push({ key: goal.key, need: Math.max(1, whole(goal.need, 1, 6)), icon: FREE_ICONS[goal.key] });
  }
  return goals.length ? { goals, done: flag(raw.done) } : null;
}

function cleanBuildings(raw) {
  const buildings = {};
  for (const id of BUILD_IDS) buildings[id] = whole(raw?.[id], 0, BUILD[id].length);
  return buildings;
}

function cleanResources(raw) {
  const resources = {};
  for (const key of RESOURCES) resources[key] = whole(raw?.[key]);
  return resources;
}

function cleanDone(raw) {
  const done = {};
  for (const id of MORNING_IDS) {
    if (flag(raw?.[id])) done[id] = true;
  }
  return done;
}

function sanitizeV2(raw) {
  const base = freshState();
  const current = raw.current === 'free' || MORNING_IDS.includes(raw.current) ? raw.current : base.current;
  const rails = cleanRails(raw.rails, base.rails);
  const buildings = cleanBuildings(raw.buildings);
  const herd = [...BASE_HERD];
  if (Array.isArray(raw.herd)) {
    for (const id of raw.herd) {
      if (ANIMAL_IDS.includes(id) && !herd.includes(id)) herd.push(id);
    }
  }
  const tools = {};
  for (const id of TOOLS) tools[id] = flag(raw.tools?.[id]);
  const gifts = {};
  for (const id of ANIMAL_IDS) gifts[id] = flag(raw.gifts?.[id]);
  const today = plain(raw.today);
  const log = raw.log && typeof raw.log === 'object' ? { cut: whole(raw.log.cut, 0, SAW_STROKES - 1) } : null;
  const tankMax = buildings.windmill >= 2 ? 4 : buildings.windmill >= 1 ? 2 : 0;
  const free = current === 'free' ? cleanFree(raw.free) : null;
  const state = {
    v: 2,
    day: Math.max(1, whole(raw.day, 1)),
    current,
    freeDay: whole(raw.freeDay),
    done: cleanDone(raw.done),
    seen: cleanDone(raw.seen),
    seenFree: typeof raw.seenFree === 'number' && Number.isFinite(raw.seenFree) ? Math.max(-1, Math.floor(raw.seenFree)) : -1,
    today: {
      tally: cleanTally(today.tally),
      first: today.first === 'tend' || today.first === 'gather' || today.first === 'build' ? today.first : null,
    },
    free,
    resources: cleanResources(raw.resources),
    tools,
    rails,
    buildings,
    beds: cleanBeds(raw.beds, buildings.garden),
    work: cleanWork(raw.work, base.work),
    herd,
    animals: cleanAnimals(raw.animals, base.animals),
    gifts,
    help: {
      horse: flag(raw.help?.horse),
      calf: flag(raw.help?.calf),
      mule: flag(raw.help?.mule),
      rested: flag(raw.help?.rested),
    },
    storm: cleanStorm(raw.storm, rails),
    wagon: cleanWagon(raw.wagon),
    log,
    tank: whole(raw.tank, 0, tankMax),
    honey: flag(raw.honey) && buildings.hive >= 1,
    stacked: whole(raw.stacked, 0, MAX_STACK),
    ice: flag(raw.ice),
    stats: cleanStats(raw.stats),
    badges: cleanBadges(raw.badges),
  };
  if (current === 'free' && !free) return beginMorning(state);
  // A guided morning whose setup was lost (a storm, the big log, a ripe crop) is set up again.
  return settleLoaded(state);
}

/**
 * A version 1 save had three chapters and free play. Finished chapters become
 * finished mornings; resources, buildings, rails, badges, and stats come along.
 */
function migrateV1(raw) {
  const base = freshState();
  const done = {
    fence: flag(raw.done?.fence),
    norther: flag(raw.done?.norther),
    market: flag(raw.done?.market),
  };
  const current = !done.fence ? 'fence' : !done.norther ? 'norther' : !done.market ? 'market' : 'seeds';
  const rails = cleanRails(raw.rails, base.rails);
  const buildings = cleanBuildings(raw.buildings);
  const animals = cleanAnimals(raw.animals, base.animals);
  if (done.fence) animals.goat.home = true;
  else animals.goat.home = rails.every(Boolean);
  // The old guided norther stayed open until the hens were in, even with every rail mended.
  const guidedNorther = current === 'norther' && flag(raw.storm?.guided);
  const storm = cleanStorm(raw.storm, rails, { keepEmpty: guidedNorther });
  if (storm) {
    storm.kind = 'norther';
    storm.shelter = storm.guided ? ['chickens'] : [];
    if (storm.guided && animals.chickens.sheltered) storm.shelter = [];
  }
  const openStorm = storm && (storm.broken.length || storm.shelter.length) ? storm : null;
  const wagon = cleanWagon({ ...plain(raw.wagon), trip: done.market ? 'free' : 'market' });
  const seen = {};
  for (const id of ['fence', 'norther', 'market']) {
    if (flag(raw.seen?.[id])) seen[id] = true;
  }
  const resources = cleanResources(raw.resources);
  let state = {
    ...base,
    day: Math.max(1, whole(raw.day, 1)),
    current,
    done: Object.fromEntries(Object.entries(done).filter(([, value]) => value)),
    seen,
    resources,
    tools: { ...base.tools, saw: flag(raw.tools?.saw) },
    rails,
    buildings,
    beds: cleanBeds([], buildings.garden),
    work: cleanWork(raw.work, base.work),
    animals,
    help: { ...base.help, horse: flag(raw.help?.horse), calf: flag(raw.help?.calf) },
    storm: openStorm,
    wagon,
    stats: cleanStats(raw.stats),
    badges: cleanBadges(raw.badges),
  };
  state.stats.mornings = Object.keys(state.done).length;
  const opened = plain(raw.opened);
  if (current === 'norther' && !raw.storm) state = beginMorning(state);
  if (current === 'seeds') state = beginMorning(state);
  // Count what a chapter in progress already has, so the checklist starts where the child left off.
  const tally = {};
  if (current === 'fence') {
    const placed = FIRST_GAP.filter((index) => rails[index]).length;
    tally.wood = Math.min(3, placed + resources.wood);
  }
  if (current === 'market' && (opened.market || done.norther)) {
    for (const id of ['eggs', 'milk', 'pecans']) tally[id] = Math.min(1, resources[id]);
  }
  state.today = { tally, first: null };
  for (const goal of goalsFor(state)) {
    if (tally[goal.key] > goal.need) tally[goal.key] = goal.need;
  }
  return settleLoaded(state);
}

/** Finish a morning whose checklist is already complete, and set up again one that lost its setup. */
function settleLoaded(state) {
  if (state.current === 'free' || state.done[state.current]) return state;
  const settled = wrapUp(state);
  if (settled.done[settled.current] || canFinish(settled)) return settled;
  return beginMorning(settled);
}

export function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return freshState();
  if (raw.v === 1) return migrateV1(raw);
  if (raw.v === 2) return sanitizeV2(raw);
  return freshState();
}

export function serialize(state) {
  return JSON.stringify(state);
}

export function parseSave(raw) {
  if (typeof raw !== 'string' || !raw) return freshState();
  try {
    return sanitize(JSON.parse(raw));
  } catch {
    return freshState();
  }
}

export function loadProgress(storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return freshState();
  try {
    return parseSave(store.getItem(SAVE_KEY));
  } catch {
    return freshState();
  }
}

export function saveProgress(state, storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return;
  try {
    store.setItem(SAVE_KEY, serialize(state));
  } catch {
    // A full or blocked store keeps the game playing; progress just is not kept.
  }
}
