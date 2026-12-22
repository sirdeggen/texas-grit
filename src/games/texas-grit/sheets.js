/**
 * Cards over the ranch, as HTML strings. Every card leads with pictures:
 * icon goals, icon costs, icon rewards. Words are there for the grown-up
 * and are read aloud; no button is words alone.
 */

import { VOICE_CREDIT } from '../../sound.js';
import { icon, badgeIcon } from './art.js';
import { BADGES } from './badges.js';
import { MORNINGS, SEASONS, TRIPS, buildName, goalLine, morningById } from './mornings.js';
import {
  ANIMALS,
  BUILD,
  NAMES,
  careDone,
  costOf,
  giftReady,
  goalCount,
  goalsFor,
  isFree,
  offerFor,
  seasonOf,
  tripFor,
  unlockedLevel,
  yearEnd,
} from './model.js';
import { paintStrip } from './paint.js';
import { T, toyColors, toySvg } from './toys.js';

const f = (n) => Math.round(n * 10) / 10;

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function button(act, iconName, label, extra = '', cls = 'tg-wide') {
  return `<button class="${cls}" type="button" data-act="${act}" aria-label="${esc(label)}"${extra}>${icon(iconName)}</button>`;
}

function pips(have, need) {
  let out = '';
  for (let i = 0; i < need; i += 1) out += `<i class="${i < have ? 'on' : ''}"></i>`;
  return `<span class="tg-pips" aria-hidden="true">${out}</span>`;
}

export function goalChip(state, goal, index, { tap = true } = {}) {
  const have = goalCount(state, goal);
  const done = have >= goal.need;
  const label = `${goalLine(goal)}${done ? ' Done.' : ''}`;
  const tag = tap ? 'button' : 'div';
  const act = tap ? ` type="button" data-goal="${index}"` : '';
  return `<${tag} class="tg-goal${done ? ' is-done' : ''}"${act} aria-label="${esc(label)}">
    <span class="tg-goal-art">${icon(goal.icon)}</span>
    ${goal.need > 1 ? pips(have, goal.need) : ''}
    ${done ? `<span class="tg-tick">${icon('check')}</span>` : ''}
  </${tag}>`;
}

/** Where each toy's feet touch the ground, so its shadow sits under it. */
const FEET = { rail: 9, bridge: 16, garden: 29, hay: 29, coop: 31, woodpile: 30, tree: 31 };

/** The long saw is wide enough to cast a shadow under each person at it. */
const SHADOWS = {
  sawing: () => [-70, 0, 70],
};

/** A small painted strip for the top of a card, with a few toys standing in its meadow. */
export function vignette({ variant = 'dawn', season = 'spring', toys = [], seed = 3 }) {
  const W = 640;
  const H = 160;
  const strip = paintStrip({ variant, season, W, H, hz: 98, seed, id: `vg${seed}${variant[0]}` });
  const p = strip.palette;
  const k = toyColors(variant);
  const side = p.sun.x < 0.5 ? -1 : 1;
  const people = toys.map(([kind, x, scale = 1, o = {}]) => {
    const body = T[kind](k, o);
    const feet = FEET[kind] ?? 30;
    const shadows = (SHADOWS[kind]?.(o) || [0]).map((dx) => `<ellipse cx="${f(dx - side * 10)}" cy="${feet}" rx="30" ry="5.5" fill="${p.shadow}" opacity="${p.shadowA}"/>`).join('');
    return `<g transform="translate(${x} 120) scale(${scale * 0.9})">${shadows}<g class="tk-halo" color="${k.halo}">${body}</g>${body}</g>`;
  }).join('');
  return `<svg class="tg-vignette" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs>${strip.defs}<style>.tk-halo *{fill:currentColor!important;stroke:currentColor!important;stroke-width:5.5px!important;stroke-linejoin:round}.tk-halo [fill="none"]{fill:none!important}.tk-halo .tg-peg{display:none!important}</style></defs>
${strip.body}${people}${strip.front}</svg>`;
}

const NEW_THING = {
  fence: ['rail', { len: 60 }],
  norther: ['rail', { len: 60, mode: 'broken' }],
  market: ['wagon', { loaded: true }],
  seeds: ['garden', { beds: [{ crop: 'greens', stage: 1 }, { crop: 'greens', stage: 2 }] }],
  well: ['well', { level: 1 }],
  kid: ['kid', {}],
  windmill: ['windmill', { level: 1 }],
  tank: ['windmill', { level: 2, full: true }],
  barn: ['barn', { level: 1 }],
  hay: ['hay', { bales: 2 }],
  storm: ['barn', { level: 1, open: true, inside: ['horse', 'calf', 'goat'] }],
  market2: ['wagon', { loaded: true }],
  dog: ['dog', {}],
  pecans: ['tree', { kind: 'pecan', harvest: true }],
  pumpkins: ['garden', { beds: [{ crop: 'pumpkin', stage: 3 }, { crop: 'pumpkin', stage: 2 }, { crop: null, stage: 0 }] }],
  bridge: ['bridge', { log: true }],
  hive: ['hive', { honey: true }],
  fair: ['wagon', { loaded: true }],
  firewood: ['woodpile', { stacked: 9 }],
  freeze: ['horse', { blanket: true }],
  bench: ['bench', {}],
  run: ['coop', { run: true }],
  ducks: ['ducks', {}],
  year: ['barn', { level: 2 }],
};

/** In town: Audrey, the loaded wagon, and a friend at a stall. Everybody at the fair gets a ribbon; Audrey wears hers once she has traded for it. */
const inTown = (keeper, mine = false) => (me) => [me(185, { ribbon: mine }), ['wagon', 305, 1, { loaded: true }], ['stall', 455, 1, keeper]];
const BELLA = { who: 'bella' };
const withMommy = (me) => [me(200), ['person', 290, 1.1, { who: 'mommy' }], ['bench', 420, 1.1, {}]];

/**
 * Mornings whose story names someone: who stands on the card with Audrey.
 * Everything on the ranch is still hers to build; the others visit, lend, trade, and sit with her.
 */
const COMPANY = {
  seeds: {
    intro: (me) => [me(200), ['person', 300, 1.1, { who: 'hugh', hold: 'seeds' }], ['garden', 430, 1, NEW_THING.seeds[1]]],
  },
  market: { intro: inTown(BELLA), done: inTown(BELLA) },
  market2: { intro: inTown(BELLA), done: inTown(BELLA) },
  bridge: {
    intro: (me, state) => [['person', 150, 1.1, { who: 'tristan', wave: true }], ['sawing', 375, 1.05, { badges: state.badges.length }]],
    done: (me) => [me(190), ['bridge', 320, 1, {}], ['person', 450, 1.1, { who: 'daddy' }]],
  },
  fair: {
    intro: inTown({ who: 'olivia', fair: true }),
    done: inTown({ who: 'olivia', fair: true, ribbon: true }, true),
  },
  bench: { intro: withMommy, done: withMommy },
  year: {
    intro: (me) => [['person', 165, 1.1, { who: 'mommy' }], me(255), ['person', 345, 1.1, { who: 'daddy' }], ['barn', 480, 1, { level: 2 }]],
  },
};

function meFor(state) {
  return (x, o = {}) => ['audrey', x, 1.1, { badges: state.badges.length, ...o }];
}

/** The toys on a morning card or its note card: Audrey, the new thing, and anyone the story names. */
export function cardToys(state, morningId, stage = 'intro') {
  const me = meFor(state);
  const custom = COMPANY[morningId]?.[stage];
  if (custom) return custom(me, state);
  const [kind, options] = NEW_THING[morningId] || ['audrey', {}];
  const scale = kind === 'windmill' ? 0.72 : 1;
  if (stage === 'done') return [me(250), [kind, 380, scale, { level: 2, ...options, mode: 'up' }]];
  return [me(250), [kind, 380, scale, { level: 1, side: -1, ...options }]];
}

function seasonPips(state, morning, replay) {
  const list = MORNINGS.filter((item) => item.season === morning.season);
  return `<div class="tg-steps" aria-hidden="true">${list.map((item) => {
    const done = state.done[item.id] && !(replay && item.id === morning.id);
    const here = item.id === morning.id;
    return `<span class="${done ? 'is-done' : ''}${here ? ' is-here' : ''}">${icon(item.icon)}</span>`;
  }).join('')}</div>`;
}

function goalsRow(state, goals) {
  return `<div class="tg-card-goals">${goals.map((goal, index) => goalChip(state, goal, index, { tap: false })).join('')}</div>`;
}

/** The morning card: season, the new thing, the story, the picture checklist, and Go. */
export function introHtml(state, { replay = false } = {}) {
  const season = seasonOf(state);
  const seasonInfo = SEASONS.find((item) => item.id === season);
  if (isFree(state)) {
    const storm = state.storm;
    return `<div class="tg-card-top">${icon(seasonInfo.icon)}<span class="tg-day" aria-label="Day ${state.day}">${state.day}</span></div>
      ${vignette({ variant: storm ? stormVariant(storm.kind) : 'dawn', season, toys: [['audrey', 280, 1.1], ['mule', 380, 0.9, {}]] })}
      <p>${esc(freeLine(state))}</p>
      ${goalsRow(state, goalsFor(state))}
      <div class="tg-actions">${button('speak', 'speaker', 'Read aloud')}${button('start', 'play', 'Start the day', '', 'tg-wide tg-go')}</div>`;
  }
  const morning = morningById(state.current);
  const toys = cardToys(state, morning.id, 'intro');
  return `<div class="tg-card-top">${icon(seasonInfo.icon)}${seasonPips(state, morning, replay)}${replay ? `<span class="tg-replay-mark">${icon('replay')}</span>` : ''}</div>
    ${vignette({ variant: state.storm ? stormVariant(state.storm.kind) : 'dawn', season, toys })}
    <p>${esc(morning.story)}</p>
    ${goalsRow(state, morning.goals)}
    <div class="tg-actions">${button('speak', 'speaker', 'Read aloud')}${button('start', 'play', 'Start the morning', '', 'tg-wide tg-go')}</div>`;
}

export function stormVariant(kind) {
  if (kind === 'thunder') return 'storm';
  if (kind === 'freeze') return 'freeze';
  return 'norther';
}

export function freeLine(state) {
  const storm = state.storm;
  if (storm?.kind === 'norther') return `A norther knocked ${storm.broken.length === 1 ? 'one rail' : `${countWord(storm.broken.length)} rails`} loose. Hammer them home, then do the chores.`;
  if (storm?.kind === 'thunder') return 'A summer storm is coming. Walk the animals into the barn, then do the chores.';
  if (storm?.kind === 'freeze') return 'A cold snap froze the water. Blanket the horse and break the ice, then do the chores.';
  return `A new day on the ranch. Here are today's chores. Rest whenever you like.`;
}

function countWord(n) {
  return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
}

/** What this morning brought: new builds, tools, and badges, as pictures. */
export function rewardsFor(before, after) {
  const out = [];
  for (const id of Object.keys(BUILD)) {
    if (after.buildings[id] > before.buildings[id]) out.push(id === 'windmill' && after.buildings[id] > 1 ? 'tank' : id === 'barn' && after.buildings[id] > 1 ? 'loft' : id);
  }
  for (const id of ['saw', 'wheelbarrow', 'lantern']) {
    if (after.tools[id] && !before.tools[id]) out.push(id);
  }
  for (const id of ['kid', 'dog', 'ducks']) {
    if (after.herd.includes(id) && !before.herd.includes(id)) out.push(id);
  }
  if (after.stats.ribbons > before.stats.ribbons && (before.badges.includes('blue-ribbon') || !after.badges.includes('blue-ribbon'))) out.push('ribbon');
  for (const id of after.badges) {
    if (!before.badges.includes(id)) out.push(`badge:${id}`);
  }
  return out.slice(0, 6);
}

export function doneHtml(state, { rewards = [], replay = false } = {}) {
  const season = seasonOf(state);
  const morning = isFree(state) ? null : morningById(state.current);
  const line = morning ? morning.note : 'The chores are done. The evening is yours.';
  const seasonEnd = morning && MORNINGS.filter((item) => item.season === morning.season).pop().id === morning.id;
  const toys = morning ? cardToys(state, morning.id, 'done') : [['audrey', 250, 1.1, { badges: state.badges.length }]];
  const gifts = rewards.map((item) => {
    const badge = item.startsWith('badge:');
    return `<span class="tg-reward${badge ? ' is-badge' : ''}">${badge ? badgeIcon(item.slice(6)) : icon(item)}</span>`;
  }).join('');
  const next = replay
    ? button('replay-end', 'arrow', 'Back to the ranch', '', 'tg-wide tg-go')
    : button('rest', 'moon', 'Rest for the night', '', 'tg-wide tg-go');
  return `<div class="tg-card-top">${icon(SEASONS.find((item) => item.id === season).icon)}${morning ? seasonPips(state, morning, false) : ''}</div>
    ${vignette({ variant: 'golden', season, toys })}
    <p>${esc(line)}${seasonEnd && !replay ? ` ${esc(seasonLine(season))}` : ''}</p>
    ${gifts ? `<div class="tg-rewards">${gifts}</div>` : ''}
    <div class="tg-actions">${button('stay', 'back', 'Keep working')}${button('speak', 'speaker', 'Read aloud')}${next}</div>`;
}

export function seasonLine(season) {
  if (season === 'spring') return 'That was spring. Summer is next.';
  if (season === 'summer') return 'That was summer. Fall is next.';
  if (season === 'fall') return 'That was fall. Winter is next.';
  return 'That was winter. Spring comes around again.';
}

/** The evening's words: Audrey and Mommy on the bench, and Daddy too at the end of the year. */
export function eveningLine(state) {
  if (state.buildings.bench < 1) return 'The animals are settling down. Good night, ranch.';
  if (yearEnd(state)) return 'Audrey, Mommy, and Daddy at the bench. The stars come out over everything she built.';
  return 'Audrey and Mommy sit on the bench. The stars come out over the ranch.';
}

export function eveningHtml(state) {
  const bench = state.buildings.bench > 0;
  const family = yearEnd(state);
  const toys = bench
    // With Daddy standing behind, the bench is drawn a little smaller so his head stays inside the short evening strip.
    ? [['bench', 320, family ? 1.05 : 1.2, { sitting: true, family }]]
    : [['audrey', 290, 1.05, { badges: state.badges.length }], ['dog', 370, 0.9]].filter(([kind]) => kind !== 'dog' || state.herd.includes('dog'));
  if (state.tools.lantern) toys.push(['lantern', 430, 1.3]);
  return `${bench ? vignette({ variant: 'moon', season: seasonOf(state), toys }) : ''}
    <p>${esc(eveningLine(state))}</p>
    <div class="tg-actions">${button('speak', 'speaker', 'Read aloud')}${button('morning', 'sun', 'Next morning', '', 'tg-wide tg-go')}</div>`;
}

const CARE_ICON = { fed: 'grain', watered: 'water', brushed: 'brush' };
const CARE_WORD = { fed: 'Feed', watered: 'Water', brushed: 'Brush' };
const GIFT_ICON = { milk: 'milk', eggs: 'eggs', wood: 'stick', help: 'heart' };

function careButtons(state, id) {
  const spec = ANIMALS[id];
  return spec.cares.map((care) => {
    const on = state.animals[id][care];
    return `<button class="tg-care${on ? ' is-on' : ''}" type="button" data-act="care" data-care="${care}" aria-label="${CARE_WORD[care]}${on ? ', done' : ''}">${icon(CARE_ICON[care])}${on ? `<span class="tg-tick">${icon('check')}</span>` : ''}</button>`;
  }).join('');
}

export function animalHtml(state, id) {
  const spec = ANIMALS[id];
  const cared = careDone(state, id);
  const giftIcon = GIFT_ICON[spec.gift] || 'heart';
  const gift = giftReady(state, id)
    ? `<button class="tg-care tg-gift" type="button" data-act="gift" aria-label="Take the gift">${icon(id === 'chickens' && state.buildings.run ? 'eggs' : giftIcon)}</button>`
    : spec.gift && state.gifts[id]
      ? `<span class="tg-care is-on tg-gift-done" aria-label="Given today">${icon(giftIcon)}<span class="tg-tick">${icon('check')}</span></span>`
      : spec.gift
        ? `<span class="tg-care tg-gift-wait" aria-label="Gift when cared for">${icon(giftIcon)}</span>`
        : '';
  const storm = state.storm;
  let extra = '';
  if (storm && storm.phase === 'work' && id === 'horse' && storm.kind === 'freeze' && !state.animals.horse.blanket) {
    extra += `<button class="tg-care tg-extra" type="button" data-act="blanket" aria-label="Put on the blanket">${icon('blanket')}</button>`;
  }
  const art = id === 'chickens' ? toySvg('chickens', { size: 180, box: '-40 -20 80 50' }) : toySvg(id, { size: 170, blanket: state.animals.horse?.blanket && id === 'horse' });
  return `<div class="tg-animal-art${cared ? ' is-happy' : ''}">${art}${cared ? `<span class="tg-heart">${icon('heart')}</span>` : ''}</div>
    <div class="tg-actions tg-cares">${careButtons(state, id)}${extra}${gift ? `<span class="tg-arrow">${icon('arrow')}</span>${gift}` : ''}</div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}</div>`;
}

export function animalLine(state, id) {
  const spec = ANIMALS[id];
  const name = NAMES[id];
  if (id === 'mule') return 'The mule carries the toolbox. Feed her, water her, and brush her, and she will help you dig.';
  if (careDone(state, id)) {
    if (giftReady(state, id)) {
      if (spec.gift === 'milk') return 'She is happy. Take the milk.';
      if (spec.gift === 'eggs') return id === 'ducks' ? 'The ducks laid an egg. Take it.' : 'The hens are happy. Take the eggs.';
      if (spec.gift === 'wood') return 'She wants to play. Throw a stick, and she brings back wood.';
      return id === 'horse' ? 'The horse will help. Your next chop or haul brings two.' : 'The calf will help. Your next rail takes fewer taps.';
    }
    return `${name[0].toUpperCase()}${name.slice(1)} ${id === 'chickens' || id === 'ducks' ? 'are' : 'is'} cared for today.`;
  }
  const want = spec.cares.filter((care) => !state.animals[id][care]).map((care) => CARE_WORD[care].toLowerCase());
  return `${name[0].toUpperCase()}${name.slice(1)} ${id === 'chickens' || id === 'ducks' ? 'need' : 'needs'} you to ${want.join(' and ')}.`;
}

const TOOL_SAY = {
  saw: 'The saw. Every tree takes one chop less.',
  wheelbarrow: 'The wheelbarrow. It carries two buckets of water at a time.',
  lantern: 'The lantern. It lights up the barn in the evening.',
  crosscut: "The long saw from Tristan's family. It takes two people, one on each handle.",
  hammer: 'The hammer. Three taps set a rail.',
  axe: 'The axe. For chopping mesquite.',
};

export function toolLine(id) {
  return TOOL_SAY[id] || '';
}

export function muleHtml(state) {
  const tools = ['hammer', ...['saw', 'wheelbarrow', 'lantern', 'crosscut'].filter((id) => state.tools[id])];
  const toolButtons = tools.map((id) => `<button class="tg-tool" type="button" data-act="tool" data-tool="${id}" aria-label="${esc(toolLine(id))}">${icon(id)}</button>`).join('');
  const gift = giftReady(state, 'mule')
    ? `<span class="tg-arrow">${icon('arrow')}</span><button class="tg-care tg-gift" type="button" data-act="gift" aria-label="Thank the mule">${icon('heart')}</button>`
    : '';
  return `<div class="tg-animal-art">${toySvg('mule', { size: 170 })}</div>
    <div class="tg-toolbox" aria-label="Toolbox">${toolButtons}</div>
    <div class="tg-actions tg-cares">${careButtons(state, 'mule')}${gift}</div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}</div>`;
}

export function costChips(state, cost, { size = '' } = {}) {
  return Object.entries(cost).map(([res, amount]) => {
    const have = state.resources[res] || 0;
    const short = have < amount;
    return `<span class="tg-cost${short ? ' is-short' : ''}${size}" aria-label="${amount} ${res}${short ? `, have ${have}` : ''}">${icon(res)}<b>${amount}</b></span>`;
  }).join('');
}

export function buildHtml(state, id) {
  const cost = costOf(state, id);
  const level = state.buildings[id] + 1;
  const open = unlockedLevel(state, id) >= level;
  const toy = id === 'run'
    ? toySvg('coop', { size: 150, run: true })
    : toySvg(id, { size: 150, level, beds: id === 'garden' ? [{ crop: 'greens', stage: 2 }, { crop: 'greens', stage: 3 }] : null, stacked: 6 });
  const afford = cost && Object.entries(cost).every(([res, amount]) => (state.resources[res] || 0) >= amount);
  return `<div class="tg-animal-art">${toy}</div>
    <div class="tg-costs">${cost ? costChips(state, cost, { size: ' is-big' }) : ''}</div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}${open && cost ? `<button class="tg-wide tg-go${afford ? '' : ' is-wait'}" type="button" data-act="build" data-id="${id}" aria-label="Build ${esc(buildName(id, level))}">${icon('hammer')}</button>` : ''}</div>`;
}

export function buildLine(state, id) {
  const cost = costOf(state, id);
  if (!cost) return '';
  const level = state.buildings[id] + 1;
  const words = Object.entries(cost).map(([res, amount]) => `${amount} ${res === 'beam' ? 'log beam' : res}`).join(' and ');
  const what = {
    garden: 'Seeds grow into greens and pumpkins here.',
    well: level > 1 ? 'A crank brings up two buckets at a time.' : 'Water, one tap away.',
    windmill: level > 1 ? 'The tank fills with water every morning.' : 'The wind pulls water up for the trough.',
    barn: level > 1 ? 'Hay in the loft feeds the horse and the calf every morning.' : 'The animals stay safe and dry in a storm.',
    bridge: 'Water from the creek in one dip.',
    hive: 'Honey every morning, and the garden grows faster.',
    woodpile: 'Stack wood here, and take it back when you need it.',
    bench: 'Sit with Mommy in the evening, and wake up rested.',
    run: 'Happy hens lay two eggs.',
  }[id];
  return `${buildName(id, level)[0].toUpperCase()}${buildName(id, level).slice(1)}. It needs ${words}. ${what}`;
}

/** The woodpile card: what is stacked, and a log to take back when a build needs wood. */
export function woodpileHtml(state) {
  const n = state.stacked;
  return `<div class="tg-animal-art">${toySvg('woodpile', { size: 150, stacked: n })}</div>
    <div class="tg-costs"><span class="tg-cost is-big" aria-label="${n} logs on the pile">${icon('logs')}<b>${n}</b></span></div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}${n > 0 ? `<button class="tg-wide tg-go" type="button" data-act="take" aria-label="Take a log back">${icon('wood')}${icon('arrow')}</button>` : ''}</div>`;
}

export function woodpileLine(state) {
  if (state.stacked < 1) return 'The woodpile is empty. Chop wood, and stack it here.';
  const logs = state.stacked === 1 ? 'one log' : `${countWord(state.stacked)} logs`;
  if (state.stacked >= 12) return `The woodpile is full: ${logs}. Take a log back when you need wood.`;
  return `The woodpile holds ${logs}. Take a log back when you need wood.`;
}

export function marketHtml(state) {
  const offer = offerFor(state);
  if (!offer) return '';
  const give = Object.keys(offer.give).map((id) => `<span class="tg-reward">${icon(id)}</span>`).join('');
  const get = offer.tool ? icon(offer.tool) : icon('seeds');
  // Bella keeps a stall on market days; Olivia is at the county fair with her ribbon, and Audrey's is the one the trade offers.
  const toys = inTown(offer.trip === 'fair' ? { who: 'olivia', fair: true, ribbon: true } : BELLA)(meFor(state));
  return `${vignette({ variant: 'midday', season: seasonOf(state), toys })}
    <div class="tg-trade"><div class="tg-rewards">${give}</div><span class="tg-arrow">${icon('arrow')}</span>
    <button class="tg-offer" type="button" data-act="trade" aria-label="Trade">${get}${offer.ribbon ? `<span class="tg-offer-extra">${icon('ribbon')}</span>` : ''}</button></div>
    <div class="tg-actions">${button('speak', 'speaker', 'Read aloud')}</div>`;
}

export function marketLine(state) {
  const offer = offerFor(state);
  if (!offer) return '';
  if (offer.trip === 'fair') return 'The county fair! Everybody gets a ribbon, Olivia too. Trade what you brought for a lantern.';
  if (offer.tool === 'saw') return 'Bella has a saw, for what you earned. Tap it to trade.';
  if (offer.tool === 'wheelbarrow') return 'Bella has a wheelbarrow, for what you earned. Tap it to trade.';
  return 'Bella has seeds, for what you brought. Tap them to trade.';
}

const GRIP = '<svg viewBox="0 0 40 64" aria-hidden="true"><rect x="8" y="4" width="24" height="56" rx="12" fill="#E6D5B8" stroke="#5E4632" stroke-width="4"/><path d="M14 18 H26 M14 28 H26 M14 38 H26 M14 48 H26" stroke="#C9A77C" stroke-width="3" stroke-linecap="round"/></svg>';

export function sawHtml(state) {
  const cut = state.log?.cut || 0;
  // The picture says who is on each handle: Audrey on one end, Daddy on the other.
  return `${vignette({ variant: 'midday', season: seasonOf(state), toys: [['sawing', 320, 1.05, { badges: state.badges.length }]] })}
    <div class="tg-saw" data-cut="${cut}" style="--cut:${cut}">
      <svg class="tg-log" viewBox="0 0 400 150" aria-hidden="true">
        <path d="M30 118 Q24 78 38 58 H362 Q376 78 370 118 Z" fill="#C9A77C" stroke="#5E4632" stroke-width="5" stroke-linejoin="round"/>
        <ellipse cx="36" cy="88" rx="16" ry="30" fill="#E6D5B8" stroke="#5E4632" stroke-width="4"/>
        <ellipse cx="36" cy="88" rx="7" ry="14" fill="none" stroke="#C9A77C" stroke-width="2.5"/>
        <path d="M70 76 H170 M230 100 H330 M90 102 H150" stroke="#5E4632" stroke-width="2" opacity="0.4"/>
        <rect class="tg-kerf" x="194" y="58" width="12" height="${f(cut * 10)}" fill="#5E4632"/>
      </svg>
      <div class="tg-blade"><svg viewBox="0 0 420 60" aria-hidden="true"><path d="M20 20 Q210 40 400 20 V36 Q210 56 20 36 Z" fill="#E6D5B8" stroke="#5E4632" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 38 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7" fill="none" stroke="#5E4632" stroke-width="2"/></svg>
        <button class="tg-handle" type="button" data-hand="left" aria-label="Left handle">${GRIP}</button>
        <button class="tg-handle" type="button" data-hand="right" aria-label="Right handle">${GRIP}</button>
      </div>
      <div class="tg-strokes" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i class="${i < cut ? 'on' : ''}"></i>`).join('')}</div>
    </div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}</div>`;
}

export function almanacHtml(main, { replayId = null } = {}) {
  const rows = SEASONS.map((season) => {
    const tiles = MORNINGS.filter((morning) => morning.season === season.id).map((morning) => {
      const done = Boolean(main.done[morning.id]);
      const here = main.current === morning.id;
      const playing = replayId === morning.id;
      const cls = `tg-day-tile${done ? ' is-done' : ''}${here ? ' is-here' : ''}${playing ? ' is-playing' : ''}${!done && !here ? ' is-later' : ''}`;
      const tag = done || here ? 'button' : 'div';
      const act = done ? ` type="button" data-act="replay" data-id="${morning.id}"` : here ? ' type="button" data-act="today"' : '';
      const label = done ? `Play ${morning.id} again` : here ? 'Today' : 'Later';
      return `<${tag} class="${cls}"${act} aria-label="${label}">${icon(morning.icon)}${done ? `<span class="tg-tick">${icon('check')}</span>` : ''}</${tag}>`;
    }).join('');
    return `<div class="tg-season tg-season-${season.id}"><span class="tg-season-icon" aria-label="${season.name}">${icon(season.icon)}</span>${tiles}</div>`;
  }).join('');
  const free = isFree(main)
    ? `<div class="tg-free-row"><button class="tg-day-tile is-here" type="button" data-act="today" aria-label="Today">${icon(SEASONS.find((item) => item.id === seasonOf(main)).icon)}<span class="tg-day">${main.day}</span></button></div>`
    : '';
  // The voice model's license asks that computer-made speech says so; the almanac is where a
  // grown-up looks over the ranch year.
  return `<div class="tg-almanac">${rows}${free}</div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}</div>
    <p class="tg-voice-credit">${VOICE_CREDIT}</p>`;
}

export function almanacLine(main) {
  const done = MORNINGS.filter((morning) => main.done[morning.id]).length;
  if (done >= MORNINGS.length) return 'A whole year on the ranch. Tap any morning to play it again.';
  return `The ranch almanac. ${done} of ${MORNINGS.length} mornings done. Tap a finished morning to play it again. Nothing is ever lost.`;
}

export function badgesHtml(state) {
  const marks = BADGES.map((badge) => {
    const have = state.badges.includes(badge.id);
    return have
      ? `<button class="tg-badge" type="button" data-act="say" data-say="${esc(badge.say)}" aria-label="${esc(badge.name)}">${badgeIcon(badge.id)}<span>${esc(badge.name)}</span></button>`
      : '<span class="tg-badge is-empty" aria-hidden="true"></span>';
  }).join('');
  return `<div class="tg-hero">${toySvg('audrey', { size: 120, badges: state.badges.length })}</div>
    <div class="tg-badges">${marks}</div>
    <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}</div>`;
}

export function badgesLine(state) {
  if (!state.badges.length) return "Brass badges go on Audrey's hatband, one for each kind of hard work.";
  return `Brass badges for work Audrey did herself. ${state.badges.length} on her hatband so far.`;
}

export function wagonCargo(state) {
  const trip = tripFor(state);
  return trip ? TRIPS[trip].cargo : [];
}
