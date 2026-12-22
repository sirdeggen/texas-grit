import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { CAST, SKIN } from '../src/cast.js';
import { BADGES } from '../src/games/texas-grit/badges.js';
import { IPAD_VIEWS, fitScene, stageBox } from '../src/games/texas-grit/layout.js';
import { meta } from '../src/games/texas-grit/meta.js';
import { freshState, nextStep, playThrough, rest, solveMorning, spotAction, yearEnd } from '../src/games/texas-grit/model.js';
import { MORNINGS, TRIPS, goalLine } from '../src/games/texas-grit/mornings.js';
import { ranchItems } from '../src/games/texas-grit/scene.js';
import {
  badgesHtml,
  badgesLine,
  buildLine,
  doneHtml,
  eveningHtml,
  eveningLine,
  introHtml,
  marketHtml,
  marketLine,
  rewardsFor,
  sawHtml,
  toolLine,
} from '../src/games/texas-grit/sheets.js';
import { portrait } from '../src/kit/wood.js';
import { LINES } from '../src/games/texas-grit/speech.js';
import { T, toyColors } from '../src/games/texas-grit/toys.js';
import { balancedFor, simulate } from '../src/games/texas-grit/wagon.js';

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };
const DIR = new URL('../src/games/texas-grit/', import.meta.url);
const SOURCES = readdirSync(DIR).filter((name) => /\.(js|css)$/.test(name)).map((name) => [name, readFileSync(new URL(name, DIR), 'utf8')]);

/** Every `<g data-who="…">` group in some markup, with everything nested inside it. */
function people(markup) {
  const found = [];
  const open = /<g data-who="([a-z]+)">/g;
  let match;
  while ((match = open.exec(markup))) {
    let depth = 1;
    const tag = /<g\b|<\/g>/g;
    tag.lastIndex = open.lastIndex;
    let end = markup.length;
    let t;
    while ((t = tag.exec(markup))) {
      depth += t[0] === '</g>' ? -1 : 1;
      if (depth === 0) {
        end = t.index;
        break;
      }
    }
    found.push({ who: match[1], body: markup.slice(open.lastIndex, end) });
  }
  return found;
}

/** Everyone drawn looks like themselves: the one skin tone, and their own hair from the cast. */
function looksLikeThemselves(markup, label) {
  const drawn = people(markup);
  for (const { who, body } of drawn) {
    assert.ok(CAST[who], `${label}: ${who} is in the cast`);
    assert.ok(body.includes(`fill="${SKIN}"`), `${label}: ${who} has the shared skin tone`);
    // A sitting person's lower half is only the lap, shins and hands; the upper half carries the head and hair.
    const lowerHalf = body.includes('data-lap');
    if (!lowerHalf) assert.ok(body.includes(`fill="${CAST[who].hair}"`), `${label}: ${who} has ${CAST[who].hair} hair`);
  }
  return new Set(drawn.map((item) => item.who));
}

/** Every line the game says or prints for the grown-up, gathered by playing a whole year. */
function everyLine() {
  const lines = [...Object.values(LINES)];
  for (const morning of MORNINGS) lines.push(morning.story, morning.note, ...morning.goals.map(goalLine));
  for (const badge of BADGES) lines.push(badge.name, badge.say);
  for (const id of ['saw', 'wheelbarrow', 'lantern', 'crosscut', 'hammer', 'axe']) lines.push(toolLine(id));
  let state = freshState();
  for (let i = 0; i < MORNINGS.length; i += 1) {
    lines.push(nextStep(state).say, badgesLine(state), eveningLine(state));
    for (const id of ['garden', 'well', 'windmill', 'barn', 'bridge', 'hive', 'bench', 'woodpile', 'run']) lines.push(buildLine(state, id));
    for (const spot of ['audrey', 'bench', 'barn', 'wagon']) lines.push(spotAction(state, spot).say || '');
    if (state.wagon?.trip || TRIPS[state.current]) {
      const town = structuredClone(state);
      town.wagon = { trip: state.current, packed: [], rode: 'steady', atMarket: true };
      lines.push(marketLine(town));
    }
    state = solveMorning(state, wagon).state;
    lines.push(eveningLine(state), badgesLine(state));
    state = rest(state).state;
  }
  return lines.filter(Boolean);
}

test('no one is called Josie, no neighbor goes unnamed, and nobody is nine years old', () => {
  for (const [name, text] of [...SOURCES, ['meta.js tile', meta.icon]]) {
    assert.doesNotMatch(text, /josie/i, name);
    assert.doesNotMatch(text, /\bneighbou?rs?\b/i, name);
    assert.doesNotMatch(text, /years?[\s-]old|\bage\b/i, name);
    // "nine" may only be a counting word in a list of numbers, never her age.
    assert.doesNotMatch(text.replace(/'nine'/g, ''), /\bnine\b/i, name);
  }
  for (const line of everyLine()) {
    assert.doesNotMatch(line, /josie|neighbou?r|\bnine\b/i, line);
  }
});

test('the story names Audrey\'s people where they come in, and she still builds it all herself', () => {
  const story = (id) => MORNINGS.find((morning) => morning.id === id);
  assert.match(story('seeds').story, /^Hugh sent some seeds over for the ranch\./);
  assert.match(story('market').story, /Bella/);
  assert.match(story('market2').story, /Bella/);
  assert.match(story('bridge').story, /Tristan's family lent the long saw/);
  assert.match(story('bridge').story, /Daddy holds the other handle/);
  assert.match(story('fair').story, /Olivia/);
  assert.match(story('fair').note, /Olivia/);
  assert.match(story('bench').story, /Mommy/);
  assert.match(story('year').story, /Mommy and Daddy/);
  assert.match(story('year').note, /Audrey built with her own hands/);
  assert.match(story('bridge').note, /Audrey built the bridge with her own hands/);
  assert.match(LINES.saw, /Daddy holds the other/);
  const fair = playThrough(17, wagon);
  fair.wagon = { trip: 'fair', packed: [], rode: 'steady', atMarket: true };
  assert.match(marketLine(fair), /Everybody gets a ribbon, Olivia too/);
  for (const text of [...MORNINGS.flatMap((morning) => [morning.story, morning.note]), ...Object.values(LINES)]) {
    // Short enough for the card at every iPad size (checked in the browser at 1024x768, 768x1024, 1133x744 and 1366x1024).
    assert.ok(text.length <= 160, `${text.length}: ${text}`);
  }
});

test('every person drawn has the one skin tone and their own hair, in every light', () => {
  for (const variant of ['dawn', 'midday', 'golden', 'norther', 'storm', 'freeze', 'moon']) {
    const k = toyColors(variant);
    for (const who of Object.keys(CAST)) {
      const markup = who === 'audrey' ? T.audrey(k, { badges: 3, ribbon: true }) : T.person(k, { who, wave: who === 'tristan', ribbon: true });
      assert.deepEqual([...looksLikeThemselves(markup, `${who} ${variant}`)], [who]);
      if (who === 'audrey') looksLikeThemselves(T.audrey(k, { hat: false }), `audrey without her hat ${variant}`);
      for (const layer of ['upper', 'lower']) {
        const sitting = who === 'audrey' ? T.audrey(k, { pose: 'sit', layer }) : T.person(k, { who, pose: 'sit', layer });
        looksLikeThemselves(sitting, `${who} sitting ${layer} ${variant}`);
      }
    }
    looksLikeThemselves(T.bench(k, { sitting: true, family: true }), `bench ${variant}`);
    looksLikeThemselves(T.sawing(k, {}), `saw ${variant}`);
    looksLikeThemselves(T.stall(k, { who: 'bella' }) + T.stall(k, { who: 'olivia', fair: true, ribbon: true }), `stalls ${variant}`);
  }
});

test('the cast colours come only from src/cast.js, never copied into the game', () => {
  const colours = [SKIN, ...Object.values(CAST).map((person) => person.hair)];
  for (const [name, text] of SOURCES) {
    for (const colour of colours) assert.equal(text.toLowerCase().includes(colour.toLowerCase()), false, `${name} copies ${colour}`);
  }
  assert.ok(meta.icon.includes(SKIN) && meta.icon.includes(CAST.audrey.hair), 'the hub tile shows Audrey too');
});

test('each person is on the cards where the story brings them, and looks like themselves there', () => {
  const box = stageBox(1024, 768);
  const fit = fitScene(box.stageW, box.stageH, true);
  const expected = {
    seeds: ['audrey', 'hugh'],
    market: ['audrey', 'bella'],
    market2: ['audrey', 'bella'],
    bridge: ['audrey', 'daddy', 'tristan'],
    fair: ['audrey', 'olivia'],
    bench: ['audrey', 'mommy'],
    year: ['audrey', 'daddy', 'mommy'],
  };
  let state = freshState();
  for (const morning of MORNINGS) {
    const intro = looksLikeThemselves(introHtml(state), `${morning.id} intro`);
    assert.deepEqual([...intro].sort(), expected[morning.id] || ['audrey'], `${morning.id} morning card`);
    if (morning.id === 'bridge') {
      const saw = looksLikeThemselves(sawHtml(state), 'saw');
      assert.deepEqual([...saw].sort(), ['audrey', 'daddy'], 'Audrey on one handle, Daddy on the other');
    }
    const before = state;
    state = solveMorning(state, wagon).state;
    const done = looksLikeThemselves(doneHtml(state, { rewards: rewardsFor(before, state) }), `${morning.id} done`);
    assert.ok(done.has('audrey'), `${morning.id}: Audrey is on her note card`);
    const evening = looksLikeThemselves(eveningHtml(state), `${morning.id} evening`);
    const bench = state.buildings.bench > 0;
    assert.deepEqual([...evening].sort(), bench ? (morning.id === 'year' ? ['audrey', 'daddy', 'mommy'] : ['audrey', 'mommy']) : [], `${morning.id} evening`);
    for (const evening2 of [false, true]) {
      const items = ranchItems({ state, scene: fit.scene, variant: evening2 ? 'moon' : 'golden', evening: evening2 }).items.map((item) => item.svg).join('');
      const onRanch = looksLikeThemselves(items, `${morning.id} ranch`);
      assert.ok(onRanch.has('audrey'), `${morning.id}: Audrey is on the ranch`);
      assert.equal(onRanch.has('daddy'), evening2 && yearEnd(state), `${morning.id}: Daddy comes out at the end of the year`);
      assert.equal(onRanch.has('mommy'), evening2 && bench, `${morning.id}: Mommy sits on the bench in the evening`);
    }
    state = rest(state).state;
  }
  for (const [at, who] of [[2, 'bella'], [11, 'bella'], [17, 'olivia']]) {
    const town = playThrough(at, wagon);
    town.wagon = { trip: town.current, packed: [], rode: 'steady', atMarket: true };
    const drawn = looksLikeThemselves(marketHtml(town), `${town.current} market`);
    assert.deepEqual([...drawn].sort(), ['audrey', who], `${town.current}: ${who} is in town`);
  }
  assert.deepEqual([...looksLikeThemselves(badgesHtml(state), 'hatband')], ['audrey']);
});

/** The shared peg: cloth height and the head circle, from the portrait the ranch embeds. */
function pegMeasure(who) {
  const svg = portrait(who, { id: `measure-${who}` });
  const heights = [...svg.matchAll(/<rect [^>]*height="([\d.]+)"/g)].map((match) => Number(match[1]));
  const head = svg.match(/<circle cx="80" cy="([\d.]+)" r="([\d.]+)"/);
  const shown = T.person(toyColors('golden'), { who }).match(/<svg[^>]*width="([\d.]+)" height="([\d.]+)"/);
  return {
    body: Math.max(...heights),
    top: Number(head[1]) - Number(head[2]),
    width: Number(shown[1]),
    height: Number(shown[2]),
  };
}

test('grown-ups are bigger all over: the shared dolls are taller, and the ranch draws them that way', () => {
  const mommy = pegMeasure('mommy');
  const daddy = pegMeasure('daddy');
  const audreySvg = T.audrey(toyColors('golden'), {});
  const audreyBox = audreySvg.match(/<svg[^>]*width="([\d.]+)" height="([\d.]+)"/);
  const audrey = {
    ...pegMeasure('audrey'),
    width: Number(audreyBox[1]),
    height: Number(audreyBox[2]),
  };
  assert.ok(mommy.body >= audrey.body * 1.2, 'Mommy\'s wooden body is taller');
  assert.ok(mommy.top <= audrey.top - 6, 'her head starts higher in the portrait');
  assert.ok(daddy.height > audrey.height * 1.1, 'Daddy stands taller than Audrey on the ranch');
  assert.ok(mommy.width > audrey.width, 'a grown-up doll is wider too');
  assert.match(audreySvg, /grit-audrey-/, 'Audrey is the shared peg, with her own filter id');
});

test('the evening card never cuts Audrey in half on the ranch bench, on any landscape iPad', () => {
  const css = readFileSync(new URL('game.css', DIR), 'utf8');
  const cardW = Number(css.match(/\.tg-card-evening \{\s*width: min\((\d+)px/)[1]);
  const state = playThrough(23, wagon);
  const seat = Number(T.bench(toyColors('moon'), { sitting: true }).match(/<g transform="translate\((-?[\d.]+) [^)]*\)(?: scale\([\d.]+\))?"><g data-who="audrey">/)[1]);
  // Half the seated peg, hat included. The bench scales her down onto the seat.
  const reach = 24.5;
  for (const [width, height, safe] of IPAD_VIEWS.filter(([w, h]) => w > h)) {
    const box = stageBox(width, height, safe);
    const fit = fitScene(box.stageW, box.stageH, box.landscape);
    const item = ranchItems({ state, scene: fit.scene, variant: 'moon', evening: true }).items.find((i) => i.key === 'bench');
    const [, bx, sc] = item.svg.match(/^<g data-k="bench" transform="translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+)\)">/).map(Number);
    const left = box.left + fit.ox + (bx + (seat - reach) * sc) * fit.s;
    const right = box.left + fit.ox + (bx + (seat + reach) * sc) * fit.s;
    const edge = width / 2 + Math.min(cardW, width - 28) / 2;
    assert.ok(right <= edge || left >= edge, `${width}x${height}: Audrey (${Math.round(left)}-${Math.round(right)}) straddles the card edge at ${edge}`);
  }
});

test('at the county fair Audrey trades for her ribbon: Olivia already wears hers, and Audrey wears one on the note card', () => {
  // Each person is drawn twice, once for the cream halo and once on top, so count them once.
  const ribbons = (markup) => [...new Set(people(markup).filter(({ body }) => body.includes('r="4.2"')).map(({ who }) => who))].sort();
  const town = playThrough(17, wagon);
  town.wagon = { trip: 'fair', packed: [], rode: 'steady', atMarket: true };
  assert.match(marketHtml(town), /tg-offer-extra/, 'the trade offers a ribbon');
  assert.deepEqual(ribbons(marketHtml(town)), ['olivia']);
  const before = playThrough(17, wagon);
  const after = solveMorning(before, wagon).state;
  assert.deepEqual(ribbons(doneHtml(after, { rewards: rewardsFor(before, after) })), ['audrey', 'olivia']);
  assert.deepEqual(ribbons(introHtml(before)), [], 'nobody has a ribbon yet on the morning card');
});
