/**
 * The toy layer of the ranch for one state, as keyed groups in scene units.
 * A game can replace only the groups whose markup changed after a tap.
 * Every toy gets a pool of light, a shadow cast away from the sun, and a
 * cream halo, so it reads as something to touch on top of the painting.
 */

import { ANCHOR_IDS, anchor } from './layout.js';
import { ANIMALS, BUILD, has, hayOpen, iceSpot, seasonOf, trayBuilds, yearEnd } from './model.js';
import { PALETTES } from './paint.js';
import { HALO_STYLE, T, toyColors } from './toys.js';

const f = (n) => Math.round(n * 10) / 10;

/** Toys are drawn a little larger than their parts, so they fill their tap spots. */
const TOY_SCALE = 1.16;

const BUILD_W = { garden: 34, well: 30, windmill: 30, barn: 46, bridge: 40, hive: 22, bench: 30, woodpile: 30 };

/** Which barn animals are in the barn right now. */
function inBarn(state) {
  return Object.keys(ANIMALS).filter((id) => ANIMALS[id].shelter === 'barn' && has(state, id) && state.animals[id].sheltered);
}

export function ranchItems({ state, scene, variant = 'midday', liveWheel = false, evening = false, id = 'tgr' }) {
  const p = PALETTES[variant] || PALETTES.midday;
  const k = toyColors(variant);
  const side = p.sun.x < 0.5 ? -1 : 1;
  const season = seasonOf(state);
  const items = [];
  const ghosts = new Set(evening ? [] : trayBuilds(state));

  const put = (key, at, body, o = {}) => {
    if (!at) return;
    const sc = at.scale * (o.scale || 1) * (o.fixed ? 1 : TOY_SCALE);
    const w = o.w || 30;
    const shadow = o.noShadow
      ? ''
      : `<ellipse cx="${f(-side * p.shadowLen * w * 0.55)}" cy="30" rx="${f(w * (0.62 + p.shadowLen * 0.45))}" ry="6" fill="${p.shadow}" opacity="${p.shadowA}"/>`;
    const pool = o.noPool ? '' : `<ellipse cy="28" rx="${f(w * 1.35)}" ry="${f(w * 0.42)}" fill="url(#${id}-pool)"/>`;
    const art = o.flip ? `<g transform="scale(-1 1)">${body}</g>` : body;
    const halo = o.noHalo ? '' : `<g class="tk-halo" color="${k.halo}">${art}</g>`;
    const inner = o.ghost
      ? `<g class="tk-ghost-under" color="${k.halo}">${art}</g><g class="tk-ghost" color="${k.ink}">${art}</g>`
      : `${pool}${shadow}<g class="tg-toy" data-t="${key}">${halo}${art}</g>`;
    items.push({
      key,
      y: at.y + (o.z || 0),
      svg: `<g data-k="${key}" transform="translate(${f(at.x + (o.dx || 0))} ${f(at.y + (o.dy || 0))}) scale(${f(sc * 100) / 100})">${inner}</g>`,
    });
  };
  const at = (anchorId) => anchor(scene, anchorId);

  // The pen: posts, then the rails between them
  const pen = scene.pen;
  const mid = [pen.x0 + (pen.x1 - pen.x0) / 3, pen.x0 + ((pen.x1 - pen.x0) * 2) / 3];
  for (const y of [pen.y0, pen.y1]) {
    for (const x of [pen.x0, ...mid, pen.x1]) {
      const base = anchor(scene, 'goat');
      const scale = base.scale * (y === pen.y0 ? 0.96 : 1.04);
      put(`post-${Math.round(x)}-${y}`, { x, y: y - 6, scale }, T.fencePost(k), { noShadow: true, noPool: true, w: 8, z: -1, fixed: true });
    }
  }
  const broken = new Set(state.storm?.broken || []);
  for (let i = 0; i < 8; i += 1) {
    const a = at(`rail-${i}`);
    const vertical = i === 3 || i === 4;
    const mode = broken.has(i) ? 'broken' : state.rails[i] ? 'up' : 'gap';
    const len = vertical ? (pen.y1 - pen.y0 - 34) / a.scale : ((pen.x1 - pen.x0) / 3 - 14) / a.scale;
    put(`rail-${i}`, { ...a, y: a.y - (vertical ? 0 : 6) }, T.rail(k, { len, vertical, mode }), {
      noShadow: true, noPool: true, noHalo: mode === 'gap', w: 20, z: vertical ? 0 : -2, fixed: true,
    });
  }

  // Buildings, and a dashed ghost where the next one will stand
  const level = state.buildings;
  const sheltered = inBarn(state);
  const build = (bid, body, o = {}) => {
    if (level[bid] > 0) put(bid, at(bid), body, { w: BUILD_W[bid] || 30, ...o });
    else if (ghosts.has(bid)) put(bid, at(bid), body, { ghost: true });
  };
  build('windmill', T.windmill(k, {
    level: Math.max(1, level.windmill),
    liveWheel: liveWheel && level.windmill > 0,
    full: state.tank > 0,
    ice: state.ice && iceSpot(state) === 'windmill',
  }), { noHalo: true });
  build('barn', T.barn(k, { level: Math.max(1, level.barn), open: sheltered.length > 0 || Boolean(state.storm), inside: sheltered }));
  build('well', T.well(k, { level: Math.max(1, level.well) }));
  build('garden', T.garden(k, { beds: level.garden > 0 ? state.beds : null }));
  build('hive', T.hive(k, { honey: state.honey }));
  // On a bench evening Audrey and Mommy sit on it; the evening after the whole year, Daddy stands behind them.
  build('bench', T.bench(k, { sitting: evening, family: evening && yearEnd(state) }));
  build('woodpile', T.woodpile(k, { stacked: state.stacked }));
  if (state.log) put('bridge', at('bridge'), T.bridge(k, { log: true, cut: state.log.cut }), { w: 40 });
  else build('bridge', T.bridge(k, {}), { noShadow: true });
  put('coop', at('coop'), T.coop(k, { sheltered: state.animals.chickens.sheltered, run: level.run > 0 }), { w: level.run > 0 ? 40 : 30 });
  if (!level.run && ghosts.has('run')) {
    const marks = 'M-40 30V12M-28 30V12M28 30V12M40 30V12M-44 16H-24M24 16H44';
    put('run', { ...at('coop'), y: at('coop').y + 1 }, `<path d="${marks}" stroke="${k.halo}" stroke-width="5" opacity="0.75"/><path d="${marks}" stroke="${k.ink}" stroke-width="2.4" stroke-dasharray="6 5" opacity="0.8"/>`, { noShadow: true, noPool: true, noHalo: true });
  }

  // Trees, rocks, the hay meadow, and the bucket at the pool
  const nick = (tree) => state.work.trees[tree] || 0;
  put('oak', at('oak'), T.tree(k, { kind: 'oak', side, nicks: nick('oak'), season }), { w: 34 });
  put('mesquite-a', at('mesquite-a'), T.tree(k, { kind: 'mesquite', side, nicks: nick('mesquite-a'), season }), { w: 30 });
  put('mesquite-b', at('mesquite-b'), T.tree(k, { kind: 'mesquite', side, nicks: nick('mesquite-b'), season }), { w: 30 });
  put('pecan', at('pecan'), T.tree(k, { kind: 'pecan', side, shaken: state.work.pecan, harvest: season === 'fall', season }), { w: 28 });
  put('pile-a', at('pile-a'), T.rocks(k, { dug: state.work.rocks['pile-a'] }), { w: 28 });
  put('pile-b', at('pile-b'), T.rocks(k, { dug: state.work.rocks['pile-b'] }), { w: 28 });
  if (hayOpen(state)) put('hay', at('hay'), T.hay(k, { bales: Math.min(3, state.resources.hay) }), { w: 36, noShadow: true });
  const creekIce = state.ice && iceSpot(state) === 'creek';
  put('creek', at('creek'), T.bucket(k, { ice: creekIce, fill: state.work.creek }), { w: 18, noShadow: true });

  // The animals, where they are this morning
  if (has(state, 'goat') && !state.animals.goat.sheltered) {
    put('goat', at(state.animals.goat.home ? 'goat' : 'goat-out'), T.goat(k), { w: 26 });
  }
  if (has(state, 'kid') && !state.animals.kid.sheltered) put('kid', at('kid'), T.kid(k), { w: 18, flip: true });
  if (has(state, 'chickens') && !state.animals.chickens.sheltered) put('chickens', at('chickens'), T.chickens(k, {}), { w: 30 });
  if (has(state, 'horse') && !state.animals.horse.sheltered) put('horse', at('horse'), T.horse(k, { blanket: state.animals.horse.blanket }), { w: 34 });
  if (has(state, 'calf') && !state.animals.calf.sheltered) put('calf', at('calf'), T.calf(k), { w: 30 });
  if (has(state, 'dog') && !state.animals.dog.sheltered) put('dog', at('dog'), T.dog(k), { w: 26 });
  if (has(state, 'ducks')) put('ducks', at('ducks'), T.ducks(k), { w: 30, noShadow: true, noPool: true });
  put('mule', at('mule'), T.mule(k), { w: 30, flip: true });
  put('wagon', at('wagon'), T.wagon(k, { loaded: Boolean(state.wagon?.packed) }), { w: 36 });
  // On a bench evening she is sitting on the bench.
  if (!(evening && level.bench > 0)) put('audrey', at('audrey'), T.audrey(k, { badges: state.badges.length }), { w: 22 });

  items.sort((a, b) => a.y - b.y);
  const lamp = k.night && state.tools.lantern && level.barn > 0
    ? `<ellipse cx="${f(at('barn').x)}" cy="${f(at('barn').y + 26)}" rx="80" ry="24" fill="url(#${id}-lamp)"/>`
    : '';
  if (lamp) items.unshift({ key: 'lamp', y: -1, svg: `<g data-k="lamp">${lamp}</g>` });
  const defs = `<radialGradient id="${id}-pool"><stop offset="0" stop-color="${p.pool}" stop-opacity="${p.poolA}"/><stop offset="0.55" stop-color="${p.pool}" stop-opacity="${f(p.poolA * 0.45 * 100) / 100}"/><stop offset="1" stop-color="${p.pool}" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}-lamp"><stop offset="0" stop-color="${k.lamp}" stop-opacity="0.55"/><stop offset="1" stop-color="${k.lamp}" stop-opacity="0"/></radialGradient>`;
  const style = `<style>${HALO_STYLE}.tk-ghost-under{opacity:.75}.tk-ghost-under *{fill:none!important;stroke:currentColor!important;stroke-width:5px!important}.tk-ghost{opacity:.8}.tk-ghost *{fill:none!important;stroke:currentColor!important;stroke-width:2.4px!important;stroke-dasharray:6 5}</style>`;
  return { head: `${style}<defs>${defs}</defs>`, items };
}

/** The places on the ranch that can be tapped right now; each one has a toy drawn on it. */
export function visibleSpots(state) {
  const out = [];
  const ghosts = new Set(trayBuilds(state));
  const broken = new Set(state.storm?.broken || []);
  for (const id of ANCHOR_IDS) {
    if (id === 'goat-out') continue;
    if (id.startsWith('rail-')) {
      const index = Number(id.slice(5));
      if (!state.rails[index] || broken.has(index)) out.push(id);
      continue;
    }
    if (ANIMALS[id]) {
      if (has(state, id) && !state.animals[id].sheltered) out.push(id);
      continue;
    }
    if (id === 'hay') {
      if (hayOpen(state)) out.push(id);
      continue;
    }
    if (id === 'bridge') {
      if (state.log || state.buildings.bridge > 0 || ghosts.has('bridge')) out.push(id);
      continue;
    }
    if (BUILD[id]) {
      if (state.buildings[id] > 0 || ghosts.has(id)) out.push(id);
      continue;
    }
    out.push(id);
  }
  return out;
}

/** The whole toy layer as one SVG, sharing the painting's viewBox. */
export function ranchSvg(options) {
  const { head, items } = ranchItems(options);
  const v = options.view;
  return `<svg class="tg-ranch" xmlns="http://www.w3.org/2000/svg" viewBox="${f(v.x)} ${f(v.y)} ${f(v.w)} ${f(v.h)}" preserveAspectRatio="none" aria-hidden="true">${head}${items.map((item) => item.svg).join('')}</svg>`;
}

/** Where the windmill wheel turns, for the living layer. */
export function wheelAt(scene) {
  const a = anchor(scene, 'windmill');
  return { x: a.x, y: a.y, scale: a.scale * TOY_SCALE };
}
