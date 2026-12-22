import { loop } from '../../kit/motion.js';
import { hits } from '../../kit/touch.js';
import { block, PALETTE } from '../../kit/wood.js';
import { badgeIcon, icon } from './art.js';
import { createRanchSound } from './soundscape.js';
import { badgeById } from './badges.js';
import './game.css';
import { fitScene, spotRect, toScreen } from './layout.js';
import { MORNINGS, TRIPS, buildName, morningById } from './mornings.js';
import {
  ANIMALS,
  BUILD,
  applyStep,
  blanket,
  build,
  buildSpot,
  collectGift,
  costOf,
  dayDone,
  easeWind,
  freshState,
  goalCount,
  goalsFor,
  isFree,
  mergeReplay,
  nextStep,
  pack,
  placeRail,
  playThrough,
  rest,
  ride,
  sawLog,
  see,
  seasonOf,
  shakePecan,
  spotAction,
  startReplay,
  stepForGoal,
  takeWood,
  tend,
  trade,
  trayBuilds,
  tripFor,
} from './model.js';
import { bindPress, hushPointers } from '../../press.js';
import { paintBackdrop, paintBird, paintFrame, paintLife, paintSpotlight, paintStrip, paintSunbeam, paintWarmth } from './paint.js';
import { ranchItems, visibleSpots, wheelAt } from './scene.js';
import {
  almanacHtml,
  almanacLine,
  animalHtml,
  animalLine,
  badgesHtml,
  badgesLine,
  buildHtml,
  buildLine,
  button,
  costChips,
  doneHtml,
  eveningHtml,
  goalChip,
  introHtml,
  marketHtml,
  marketLine,
  muleHtml,
  rewardsFor,
  sawHtml,
  stormVariant,
  toolLine,
  woodpileHtml,
  woodpileLine,
} from './sheets.js';
import { clearedLine, goalChipLine, linesAhead, sheetLine } from './lines.js';
import { loadProgress, saveProgress } from './save.js';
import { LINES, createSpeech } from './speech.js';
import { toySvg } from './toys.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SPOT_NAMES = {
  'mesquite-a': 'Mesquite tree', 'mesquite-b': 'Mesquite tree', oak: 'Old oak', pecan: 'Pecan tree',
  'pile-a': 'Rock pile', 'pile-b': 'Rock pile', creek: 'Creek', hay: 'Hay meadow', audrey: 'Audrey',
  wagon: 'Wagon', coop: 'Chicken coop', mule: 'Mule and toolbox',
};
const MAX_FLYERS = 6;

export function mount(root, { audio, onHome }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const speech = createSpeech(audio);
  const sound = createRanchSound(audio);
  const dev = devOptions();
  let alive = true;
  let main = loadProgress();
  let replay = null;
  let fit = null;
  let paintKey = '';
  let ranchOrder = '';
  let ranchMap = new Map();
  let barSig = '';
  let sideSig = '';
  let sheetSig = '';
  let lastOpen = '';
  let aheadKey = '';
  let wagonApi = null;
  let bedApi = null;
  let wagonPromise = null;
  let bed = null;
  let bedStop = null;
  let bedUnlisten = null;
  let dropKey = null;
  let raf = 0;
  let resizeObs = null;
  let flyers = 0;
  let lastSpotPointer = -Infinity;
  const timers = new Set();
  const pointers = new Map();
  const drags = new Set();
  const pictures = new Map();
  const spotEls = new Map();
  let quietUntil = -Infinity;
  let celebration = 0;
  const ui = {
    sheet: null,
    phase: 'day',
    piece: null,
    focusGoal: null,
    doneDismissed: false,
    celebrating: false,
    spoken: new Set(),
    before: structuredClone(main),
    load: null,
    cargo: null,
    trail: null,
    pecanTap: { at: -Infinity, id: null },
  };

  root.innerHTML = `
    <section class="screen tg" data-game="texas-grit" data-ready="0" aria-label="Texas Grit">
      <header class="tg-bar">
        <button class="home-btn" type="button" aria-label="Home">${icon('home')}</button>
        <div class="tg-goals" role="group" aria-label="Today"></div>
        <button class="tg-icon-btn tg-speak" type="button" aria-label="Read aloud">${icon('speaker')}</button>
        <button class="tg-icon-btn tg-almanac-btn" type="button" aria-label="Almanac">${icon('calendar')}</button>
        <button class="tg-icon-btn tg-hat" type="button" aria-label="Hatband">${icon('hat')}</button>
      </header>
      <div class="tg-body">
        <div class="tg-stage">
          <div class="tg-host tg-paint"></div>
          <div class="tg-host tg-life-host"></div>
          <div class="tg-host tg-fxback"></div>
          <div class="tg-host tg-ranch"></div>
          <div class="tg-host tg-front"></div>
          <div class="tg-spots"></div>
          <div class="tg-host tg-fx"></div>
        </div>
        <div class="tg-side">
          <div class="tg-goods"></div>
          <div class="tg-tray"></div>
        </div>
      </div>
      <div class="tg-sheet" hidden></div>
      <div class="tg-ribbon" hidden></div>
    </section>
  `;

  const screen = root.querySelector('.tg');
  const goalsEl = screen.querySelector('.tg-goals');
  const hatBtn = screen.querySelector('.tg-hat');
  const stage = screen.querySelector('.tg-stage');
  const paintEl = screen.querySelector('.tg-paint');
  const lifeEl = screen.querySelector('.tg-life-host');
  const fxBackEl = screen.querySelector('.tg-fxback');
  const ranchEl = screen.querySelector('.tg-ranch');
  const frontEl = screen.querySelector('.tg-front');
  const spotsEl = screen.querySelector('.tg-spots');
  const fxEl = screen.querySelector('.tg-fx');
  const goodsEl = screen.querySelector('.tg-goods');
  const trayEl = screen.querySelector('.tg-tray');
  const sheetEl = screen.querySelector('.tg-sheet');
  const ribbonEl = screen.querySelector('.tg-ribbon');
  if (reduced) screen.classList.add('is-still');

  bindPress(screen.querySelector('.home-btn'), () => {
    audio.unlockFromGesture();
    speech.cancel();
    if (replay) finishReplay(false);
    onHome();
  });
  bindPress(screen.querySelector('.tg-speak'), () => {
    audio.unlockFromGesture();
    speech.speak(currentLine());
  });
  bindPress(screen.querySelector('.tg-almanac-btn'), () => {
    audio.unlockFromGesture();
    openSheet({ type: 'almanac' });
    speech.speak(almanacLine(main));
  });
  bindPress(hatBtn, () => {
    audio.unlockFromGesture();
    hatBtn.classList.remove('is-fresh');
    openSheet({ type: 'badges' });
    speech.speak(badgesLine(active()));
  });

  // Remember every finger, so the click a tap sends afterwards never presses what a closing card uncovered.
  // The finger that chose Grit on the hub counts too: its lift and click land here, on whatever spot is under it.
  notePointer();
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) {
    window.addEventListener(type, notePointer, { capture: true, passive: true });
  }
  window.addEventListener('pointerup', onPointerGone, true);
  window.addEventListener('pointercancel', onPointerGone, true);
  goalsEl.addEventListener('pointerdown', onGoalDown);
  goalsEl.addEventListener('click', swallow);
  spotsEl.addEventListener('pointerdown', onSpotDown);
  spotsEl.addEventListener('click', onSpotClick);
  document.addEventListener('visibilitychange', onVisibility);

  if (import.meta.env.DEV) bootDev();
  render();
  screen.dataset.ready = '1';

  if (window.ResizeObserver) {
    resizeObs = new ResizeObserver(() => {
      if (!alive) return;
      fit = null;
      render();
    });
    resizeObs.observe(stage);
  }

  return {
    destroy() {
      alive = false;
      speech.destroy();
      stopBed();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      resizeObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      for (const type of ['pointerdown', 'pointerup', 'pointercancel']) {
        window.removeEventListener(type, notePointer, { capture: true });
      }
      window.removeEventListener('pointerup', onPointerGone, true);
      window.removeEventListener('pointercancel', onPointerGone, true);
      for (const finish of [...drags]) finish(null);
      pointers.clear();
      screen.remove();
      for (const url of pictures.values()) URL.revokeObjectURL(url);
      pictures.clear();
    },
  };

  /* ------------------------------------------------------------ state */

  function active() {
    return replay ? replay.state : main;
  }

  function store() {
    try {
      saveProgress(replay ? mergeReplay(main, replay.start, replay.state) : main);
    } catch {
      // Progress stays in memory if the save cannot be written.
    }
  }

  function later(fn, ms) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (alive) fn();
    }, ms);
    timers.add(timer);
    return timer;
  }

  function swallow(event) {
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
  }

  function onVisibility() {
    const hidden = document.visibilityState === 'hidden';
    screen.classList.toggle('is-paused', hidden);
    if (hidden) {
      speech.cancel();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (ui.trail) ui.trail.index = ui.trail.frames.length - 1;
    } else if (ui.trail && ui.sheet?.type === 'trail' && !ui.trail.finished) {
      paintTrailFrame(true);
    }
  }

  /* ------------------------------------------------------------ commits and feedback */

  function commit(result, opts = {}) {
    if (!result) return null;
    const { event } = result;
    const before = active();
    if (result.state === before) {
      nope(event, opts);
      return event;
    }
    if (replay) replay.state = result.state;
    else main = result.state;
    store();
    react(event, result.badges, before);
    render();
    return event;
  }

  function nope(event) {
    if (event.type === 'need') {
      const missing = event.missing || [];
      const [res, short] = missing[0] || [];
      bounceGoods(missing.map(([key]) => key));
      sound.miss();
      if (res) {
        speech.speak(`You need ${short} more ${res === 'beam' ? 'beam' : res}.`);
        const step = nextStepFor(res);
        if (step) glowOnce(step.spot);
      }
      return;
    }
    if (event.type === 'later') speech.speak('Not yet. That comes later in the year.');
    if (event.type === 'frozen') speech.speak('It is frozen. Tap it three times to break the ice.');
    if (event.type === 'empty' && event.spot === 'windmill') speech.speak('The tank is empty for today. It fills again tomorrow morning.');
    if (event.type === 'empty' && event.spot === 'hive') speech.speak('The bees made their honey for today. More tomorrow.');
    if (event.type === 'full') speech.speak('The woodpile is full.');
    if (event.type === 'growing') speech.speak('The garden is growing. Rest tonight, and see it tomorrow.');
    if (event.type === 'storm-first') speech.speak('The storm comes first.');
  }

  function nextStepFor(res) {
    const s = active();
    const step = nextStep({ ...s, today: { ...s.today, tally: {} }, free: { goals: [{ key: res, need: 99, icon: res }], done: false }, current: 'free', storm: null });
    return step?.act ? step : null;
  }

  function react(event, badges, before) {
    const s = active();
    const spot = event.spot;
    if (event.type === 'tap') {
      wiggle(spot);
      showPips(spot, event.taps, event.need);
      tapSound(spot, event);
    }
    if (event.type === 'gain') {
      wiggle(spot);
      if (event.from !== 'pile') flyToGoods(spot, event.res, event.gain);
      gainSound(event.res);
      if (event.sawn) {
        speech.speak(LINES.sawn);
        sunbeam('bridge');
      }
    }
    if (event.type === 'placed') {
      sound.place();
      dropKey = spot;
      wiggle(spot);
      if (event.closed) walkGoatHome();
    }
    if (event.type === 'mended') {
      sound.place();
      dropKey = spot;
      wiggle(spot);
    }
    if (event.type === 'sheltered') {
      walkInto(event.animal, event.into);
      animalSound(event.animal);
    }
    if (event.type === 'built') {
      sound.build();
      dropKey = event.id === 'run' ? 'coop' : event.id;
      sunbeam(event.id === 'run' ? 'coop' : event.id);
      ui.piece = null;
      if (ui.sheet?.type === 'build') ui.sheet = null;
    }
    if (event.type === 'planted' || event.type === 'watered') {
      wiggle('garden');
      if (event.type === 'watered') sound.water();
      else sound.plant();
    }
    if (event.type === 'stacked') {
      wiggle('woodpile');
      dropKey = 'woodpile';
      sound.stack();
    }
    if (event.type === 'ice') {
      sound.ice();
      wiggle(spot);
    }
    if (event.type === 'blanket') {
      sound.blanket();
      wiggle('horse');
    }
    if (event.type === 'tended') {
      animalSound(event.animal);
      if (event.ready) sound.gift();
    }
    if (event.type === 'gift') {
      sound.gift();
      if (event.res) flyToGoods(event.animal, event.res, event.gain);
    }
    if (event.type === 'traded') {
      sound.day();
      ui.sheet = null;
    }
    if (event.type === 'stroke') sound.saw();
    if (event.cleared) {
      sound.morning();
      sunbeam('goat');
      speech.speak(clearedLine(event.cleared));
    }
    const goalsBefore = goalsFor(before);
    for (const goal of goalsFor(s)) {
      const was = goalsBefore.find((item) => item.key === goal.key);
      if (was && goalCount(before, was) < was.need && goalCount(s, goal) >= goal.need && !event.finished) {
        sound.goal();
        later(() => pulseGoal(goal.key), 30);
        if (ui.focusGoal === goal.key) ui.focusGoal = null;
      }
    }
    if (badges?.length) showRibbon(badges[0]);
    if (event.finished) celebrate(spot || 'audrey', event.finished);
  }

  /** Light breaks through onto the work. The end of a season lights the whole ranch, one place at a time. */
  function celebrate(spot, finished) {
    celebration += 1;
    const token = celebration;
    const playing = replay;
    ui.celebrating = true;
    ui.sheet = null;
    sound.day();
    const morning = morningById(finished);
    const seasonEnd = morning && MORNINGS.filter((item) => item.season === morning.season).pop().id === morning.id && !replay;
    const tour = seasonEnd ? ['barn', 'goat', 'windmill', 'audrey'].filter((id) => id !== spot && (id !== 'barn' || active().buildings.barn) && (id !== 'windmill' || active().buildings.windmill)) : [];
    later(() => {
      sunbeam(spot, true);
      addFx(paintBird({ variant: 'golden', fit: ensureFit(), reduced }), 7200);
      addFx(paintWarmth({ variant: 'golden', reduced }), 3000);
    }, 60);
    if (!reduced) {
      tour.forEach((id, index) => later(() => sunbeam(id), 900 + index * 800));
      if (seasonEnd) later(() => addFx(paintBird({ variant: 'golden', fit: ensureFit(), reduced }), 7200), 1800);
    }
    const wait = reduced ? 1200 : seasonEnd ? 900 + tour.length * 800 + 1400 : 2900;
    later(() => {
      // Only the light show that is still running opens its note card, and never over another card.
      if (token !== celebration) return;
      ui.celebrating = false;
      const s = active();
      if (replay === playing && ui.phase === 'day' && !ui.sheet && s.current === finished && dayDone(s)) {
        ui.sheet = { type: 'done', rewards: rewardsFor(ui.before, s) };
      }
      render();
    }, wait);
  }

  /** Stop a light show early: the rest of the day moved on (evening, a replay, home). */
  function endCelebration() {
    celebration += 1;
    ui.celebrating = false;
  }

  /* ------------------------------------------------------------ sounds */

  function tapSound(spot, event) {
    if (event.what === 'hammer') sound.tap('hammer');
    else if (event.what === 'ice') sound.tap('ice');
    else if (spot === 'creek' || spot === 'bridge') sound.tap('water');
    else if (spot === 'pecan' || spot === 'hay') sound.tap(spot === 'hay' ? 'hay' : 'pecan');
    else sound.tap(spot?.startsWith('pile') ? 'rock' : 'chop');
  }

  function gainSound(res) {
    sound.gain(res);
  }

  function animalSound(id) {
    sound.animal(id);
  }

  /* ------------------------------------------------------------ the scene */

  function ensureFit() {
    if (fit) return fit;
    const rect = stage.getBoundingClientRect();
    const width = Math.max(200, Math.round(rect.width));
    const height = Math.max(200, Math.round(rect.height));
    fit = fitScene(width, height, width > height);
    return fit;
  }

  function currentVariant(s) {
    if (dev.paint) return dev.paint;
    if (ui.phase === 'evening') return 'moon';
    if (s.storm) return stormVariant(s.storm.kind);
    if (dayDone(s)) return 'golden';
    const sheet = shownSheet(s);
    if (sheet?.type === 'intro') return 'dawn';
    return 'midday';
  }

  function render() {
    if (!alive) return;
    const s = active();
    screen.dataset.phase = ui.phase;
    screen.dataset.morning = s.current;
    screen.classList.toggle('is-replay', Boolean(replay));
    renderBar(s);
    renderSide(s);
    renderScene(s);
    renderSheet(s);
    renderHint(s);
    prepareAhead(s);
  }

  /** Have the voice make the lines this screen will likely say next, before the tap. */
  function prepareAhead(s) {
    const lines = linesAhead({ state: s, main, sheet: shownSheet(s), phase: ui.phase, replay: Boolean(replay) });
    const key = lines.join('\n');
    if (key === aheadKey) return;
    aheadKey = key;
    speech.prepare(lines);
  }

  function renderScene(s) {
    const current = ensureFit();
    const variant = currentVariant(s);
    const season = dev.season || seasonOf(s);
    const wheel = s.buildings.windmill > 0;
    const key = `${variant}|${season}|${current.width}x${current.height}|${wheel}`;
    if (key !== paintKey) {
      const first = !paintKey;
      paintKey = key;
      // The painting and its frame are static: each becomes one picture, drawn once and kept for this light,
      // so the browser rasterizes it a single time and only cross-fades pictures afterwards.
      const layer = (host, key, draw) => {
        const { url, markup } = picture(key, draw);
        const next = document.createElement('div');
        next.className = 'tg-layer';
        const img = document.createElement('img');
        img.className = 'tg-img';
        img.alt = '';
        img.draggable = false;
        img.decoding = 'async';
        img.src = url;
        const ready = img.decode ? img.decode() : Promise.resolve();
        if (first) {
          // The very first painting shows at once, drawn inline, and turns into its picture when that is ready.
          next.innerHTML = markup || draw();
          const swap = () => {
            if (alive && next.isConnected) next.replaceChildren(img);
          };
          ready.then(swap, swap);
        } else {
          next.appendChild(img);
        }
        if (!first && !reduced) next.classList.add('is-fading');
        host.appendChild(next);
        const old = [...host.children].filter((child) => child !== next);
        if (first || reduced) {
          old.forEach((child) => child.remove());
          return;
        }
        let cleared = false;
        const clear = () => {
          if (cleared) return;
          cleared = true;
          next.classList.remove('is-fading');
          next.style.transition = 'none';
          old.forEach((child) => child.remove());
        };
        const reveal = () => {
          if (!alive || cleared) return;
          requestAnimationFrame(() => next.classList.remove('is-fading'));
          later(clear, 2400);
        };
        next.addEventListener('transitionend', (event) => {
          if (event.target === next) clear();
        });
        // Fade in only once the new picture is ready, so the old one never blinks away.
        ready.then(reveal, reveal);
      };
      layer(paintEl, `back|${key}`, () => paintBackdrop({ variant, season, scene: current.scene, view: current.view, id: 'tgp' }));
      layer(frontEl, `front|${key}`, () => paintFrame({ variant, season, scene: current.scene, view: current.view, id: 'tgf' }));
      lifeEl.innerHTML = paintLife({ variant, season, fit: current, reduced, wheel: wheel ? wheelAt(current.scene) : null });
      const light = fxBackEl.querySelector('.tg-light');
      light?.remove();
      fxBackEl.insertAdjacentHTML('afterbegin', paintSpotlight({ variant, fit: current }));
    }
    paintRanch(s, variant, current);
    placeSpots(s, current);
  }

  /** A painted layer as a picture, kept for the few lights of this day and let go after. */
  function picture(key, draw) {
    const kept = pictures.get(key);
    if (kept) {
      pictures.delete(key);
      pictures.set(key, kept);
      return { url: kept, markup: null };
    }
    const markup = draw();
    const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    pictures.set(key, url);
    while (pictures.size > 10) {
      const [oldKey, oldUrl] = pictures.entries().next().value;
      pictures.delete(oldKey);
      URL.revokeObjectURL(oldUrl);
    }
    return { url, markup };
  }

  function paintRanch(s, variant, current) {
    const { head, items } = ranchItems({ state: s, scene: current.scene, variant, liveWheel: true, evening: ui.phase === 'evening' });
    const v = current.view;
    const order = `${variant}|${v.x}|${v.y}|${v.w}|${v.h}|${items.map((item) => item.key).join(',')}`;
    if (order !== ranchOrder) {
      ranchOrder = order;
      ranchEl.innerHTML = `<svg class="tg-ranch-svg" xmlns="${SVG_NS}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" preserveAspectRatio="none" aria-hidden="true">${head}${items.map((item) => item.svg).join('')}</svg>`;
      ranchMap = new Map(items.map((item) => [item.key, item.svg]));
      arrive(ranchEl);
      return;
    }
    const svg = ranchEl.firstElementChild;
    for (const item of items) {
      if (ranchMap.get(item.key) === item.svg) continue;
      const old = svg.querySelector(`[data-k="${item.key}"]`);
      const holder = document.createElementNS(SVG_NS, 'svg');
      holder.innerHTML = item.svg;
      if (old && holder.firstElementChild) old.replaceWith(holder.firstElementChild);
      ranchMap.set(item.key, item.svg);
    }
    arrive(ranchEl);
  }

  /** A rail or a building that just went up eases down onto its place. */
  function arrive(host) {
    const key = dropKey;
    dropKey = null;
    if (!key || reduced) return;
    const toy = host.querySelector(`[data-k="${key}"] .tg-toy`);
    toy?.classList.add('is-arriving');
  }

  function spotAnchor(s, id) {
    if (id === 'goat') return s.animals.goat.home ? 'goat' : 'goat-out';
    return id;
  }

  function spotLabel(s, id) {
    if (id.startsWith('rail-')) {
      const index = Number(id.slice(5));
      if (s.storm?.broken?.includes(index)) return 'Broken rail';
      return 'Gap in the fence';
    }
    if (ANIMALS[id]) return id === 'chickens' ? 'Hens' : id === 'kid' ? 'Little kid' : id[0].toUpperCase() + id.slice(1);
    if (BUILD[id]) {
      if (id === 'bridge' && s.log) return 'Big log';
      return s.buildings[id] > 0 ? buildName(id, 1) : `Build ${buildName(id, s.buildings[id] + 1)}`;
    }
    return SPOT_NAMES[id] || id;
  }

  function placeSpots(s, current) {
    const ids = new Set(visibleSpots(s));
    for (const [id, el] of spotEls) {
      if (!ids.has(id)) {
        el.remove();
        spotEls.delete(id);
      }
    }
    const ghosts = new Set(trayBuilds(s));
    for (const id of ids) {
      let el = spotEls.get(id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'tg-spot';
        el.dataset.spot = id;
        spotsEl.appendChild(el);
        spotEls.set(id, el);
      }
      const rect = spotRect(current, spotAnchor(s, id));
      el.style.left = `${rect.left}px`;
      el.style.top = `${rect.top}px`;
      el.style.width = `${rect.w}px`;
      el.style.height = `${rect.h}px`;
      el.setAttribute('aria-label', spotLabel(s, id));
      const index = id.startsWith('rail-') ? Number(id.slice(5)) : -1;
      el.classList.toggle('is-broken', index >= 0 && Boolean(s.storm?.broken?.includes(index)));
      el.classList.toggle('is-gap', index >= 0 && !s.storm && !s.rails[index]);
      el.classList.toggle('is-ghost', Boolean(BUILD[id]) && s.buildings[id] < 1 && ghosts.has(id) && !(id === 'bridge' && s.log));
    }
  }

  function spotCenter(id) {
    const s = active();
    const current = ensureFit();
    const anchorId = spotAnchor(s, id === 'sky' ? 'goat' : id);
    const point = current.scene.anchors[anchorId];
    if (!point) return null;
    return toScreen(current, point[0], point[1]);
  }

  function renderHint(s) {
    const light = fxBackEl.querySelector('.tg-light');
    const sheet = shownSheet(s);
    let spot = null;
    if (!sheet && ui.phase === 'day' && !ui.celebrating) {
      if (ui.piece) spot = ui.piece === 'run' ? 'coop' : ui.piece === 'rail' ? `rail-${s.rails.findIndex((up) => !up)}` : ui.piece;
      if (!spot && ui.focusGoal) {
        const goal = goalsFor(s).find((item) => item.key === ui.focusGoal);
        const step = goal && stepForGoal(s, goal);
        if (step) spot = step.spot;
        else ui.focusGoal = null;
      }
      if (!spot) spot = nextStep(s).spot;
      if (spot === 'chickens' && s.animals.chickens.sheltered) spot = 'coop';
      if (spot === 'sky') spot = null;
    }
    for (const [id, el] of spotEls) el.classList.toggle('is-hint', id === spot);
    if (!light) return;
    const center = spot ? spotCenter(spot) : null;
    if (!center) {
      light.classList.add('is-off');
      return;
    }
    light.classList.remove('is-off');
    light.style.transform = `translate(${Math.round(center.x)}px, ${Math.round(center.y + 22 * ensureFit().s)}px)`;
  }

  function glowOnce(spot) {
    const el = spotEls.get(spot);
    if (!el) return;
    el.classList.remove('is-call');
    void el.offsetWidth;
    el.classList.add('is-call');
    later(() => el.classList.remove('is-call'), 2400);
  }

  /* ------------------------------------------------------------ effects */

  function addFx(html, ms, host = fxEl) {
    if (!html) return null;
    const holder = document.createElement('div');
    holder.className = 'tg-fx-item';
    holder.innerHTML = html;
    host.appendChild(holder);
    later(() => holder.remove(), ms);
    return holder;
  }

  function sunbeam(spot, big = false) {
    const center = spot && ensureFit().scene.anchors[spotAnchor(active(), spot)];
    if (!center) return;
    const variant = currentVariant(active());
    const holder = addFx(paintSunbeam({ variant, fit: ensureFit(), x: center[0], y: center[1], reduced, id: `tgb${Date.now() % 100000}` }), big ? 3800 : 3000, fxBackEl);
    holder?.classList.add('is-beam');
  }

  function toyEl(key) {
    return ranchEl.querySelector(`[data-t="${key}"]`);
  }

  /** Motion on a toy waits for the redraw that follows a tap, so it moves the toy that stays. */
  function afterDraw(fn) {
    queueMicrotask(() => {
      if (alive) fn();
    });
  }

  function wiggle(spot) {
    if (!spot || reduced) return;
    afterDraw(() => shake(spot));
  }

  function shake(spot) {
    const el = toyEl(spot);
    if (!el?.animate) return;
    el.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(-5deg)' },
      { transform: 'rotate(4deg)' },
      { transform: 'rotate(0deg)' },
    ], { duration: 320, easing: 'ease-out' });
  }

  function showPips(spot, taps, need) {
    const center = spotCenter(spot);
    if (!center) return;
    const size = ensureFit().tap;
    const html = `<div class="tg-tap-pips" style="left:${Math.round(center.x)}px;top:${Math.round(center.y - size / 2 - 6)}px">${Array.from({ length: need }, (_, i) => `<i class="${i < taps ? 'on' : ''}"></i>`).join('')}</div>`;
    fxEl.querySelectorAll(`.tg-tap-pips[data-spot="${spot}"]`).forEach((el) => el.parentElement?.remove());
    const holder = addFx(html, 1300);
    holder?.firstElementChild?.setAttribute('data-spot', spot);
  }

  function flyToGoods(spot, res, gain = 1) {
    const from = spotCenter(spot);
    const chip = goodsEl.querySelector(`[data-res="${res}"]`);
    if (!from || flyers >= MAX_FLYERS) return;
    const stageRect = stage.getBoundingClientRect();
    const target = chip?.getBoundingClientRect();
    const tx = target ? target.left + target.width / 2 - stageRect.left : from.x;
    const ty = target ? target.top + target.height / 2 - stageRect.top : from.y - 80;
    const el = document.createElement('div');
    el.className = 'tg-flyer';
    el.innerHTML = `${icon(res)}${gain > 1 ? `<b>${gain}</b>` : ''}`;
    el.style.left = `${Math.round(from.x)}px`;
    el.style.top = `${Math.round(from.y)}px`;
    fxEl.appendChild(el);
    flyers += 1;
    let landed = false;
    const done = () => {
      if (landed) return;
      landed = true;
      el.remove();
      flyers = Math.max(0, flyers - 1);
      chip?.classList.remove('is-got');
      if (chip) {
        void chip.offsetWidth;
        chip.classList.add('is-got');
      }
    };
    if (reduced || !el.animate) {
      later(done, 350);
      return;
    }
    const dx = tx - from.x;
    const dy = ty - from.y;
    const anim = el.animate([
      { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
      { transform: 'translate(-50%, -110%) scale(1.1)', opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.7)`, opacity: 0.9 },
    ], { duration: 820, easing: 'cubic-bezier(.4,0,.2,1)' });
    anim.onfinish = done;
    later(done, 1200);
  }

  function walkInto(animal, into) {
    const from = spotCenter(animal);
    const to = spotCenter(into === 'coop' ? 'coop' : 'barn');
    if (!from || !to) return;
    const el = document.createElement('div');
    el.className = 'tg-walker';
    el.innerHTML = toySvg(animal === 'chickens' ? 'chickens' : animal, { size: Math.round(70 * ensureFit().s), box: animal === 'chickens' ? '-40 -20 80 50' : undefined });
    el.style.left = `${Math.round(from.x)}px`;
    el.style.top = `${Math.round(from.y)}px`;
    fxEl.appendChild(el);
    if (reduced || !el.animate) {
      later(() => el.remove(), 200);
      return;
    }
    el.animate([
      { transform: 'translate(-50%, -50%)', opacity: 1 },
      { transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px)) scale(0.6)`, opacity: 0 },
    ], { duration: 900, easing: 'ease-in-out' }).onfinish = () => el.remove();
    later(() => el.remove(), 1400);
  }

  function walkGoatHome() {
    if (!reduced) afterDraw(goatHome);
  }

  function goatHome() {
    const current = ensureFit();
    const from = current.scene.anchors['goat-out'];
    const to = current.scene.anchors.goat;
    const el = toyEl('goat');
    if (!el?.animate) return;
    const scale = Number(/scale\(([\d.]+)\)/.exec(el.parentElement?.getAttribute('transform') || '')?.[1]) || 1;
    const dx = (from[0] - to[0]) / scale;
    const dy = (from[1] - to[1]) / scale;
    el.animate([
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: 'translate(0px, 0px)' },
    ], { duration: 1400, easing: 'ease-in-out' });
  }

  function pulseGoal(key) {
    const goals = goalsFor(active());
    const index = goals.findIndex((goal) => goal.key === key);
    const el = goalsEl.querySelector(`[data-goal="${index}"]`);
    if (!el?.animate || reduced) return;
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
  }

  function bounceGoods(keys) {
    for (const key of keys) {
      const chip = goodsEl.querySelector(`[data-res="${key}"]`);
      if (!chip) continue;
      chip.classList.remove('is-need');
      void chip.offsetWidth;
      chip.classList.add('is-need');
    }
  }

  function showRibbon(id) {
    const badge = badgeById(id);
    if (!badge) return;
    ribbonEl.innerHTML = `${badgeIcon(id)}<span>${badge.name}</span>`;
    ribbonEl.hidden = false;
    hatBtn.classList.add('is-fresh');
    sound.ribbon();
    later(() => {
      ribbonEl.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------ top bar and side */

  function renderBar(s) {
    const goals = goalsFor(s);
    let html = '';
    let sig = '';
    if (ui.phase === 'evening') {
      sig = 'evening';
    } else if (!isFree(s) && dayDone(s) && !ui.celebrating) {
      sig = `rest|${replay ? 1 : 0}`;
      html = `<button class="tg-rest" type="button" data-act="rest" aria-label="${replay ? 'Back to the ranch' : 'Rest for the night'}">${icon('check')}${icon(replay ? 'arrow' : 'moon')}</button>`;
    } else {
      sig = goals.map((goal) => `${goal.key}:${goalCount(s, goal)}`).join(',') + (isFree(s) ? `|free${s.storm ? 's' : ''}${dayDone(s) ? 'd' : ''}` : '') + (ui.celebrating ? '|c' : '');
      html = goals.map((goal, index) => goalChip(s, goal, index)).join('');
      if (isFree(s) && !ui.celebrating) html += `<button class="tg-rest tg-rest-small${dayDone(s) ? ' is-ready' : ''}" type="button" data-act="rest" aria-label="Rest for the night">${icon('moon')}</button>`;
    }
    if (sig === barSig) return;
    barSig = sig;
    goalsEl.innerHTML = html;
  }

  function onGoalDown(event) {
    const el = event.target.closest('button');
    if (!el) return;
    swallow(event);
    audio.unlockFromGesture();
    if (el.dataset.act === 'rest') {
      askRest();
      return;
    }
    const goal = goalsFor(active())[Number(el.dataset.goal)];
    if (!goal) return;
    ui.focusGoal = goal.key;
    const step = stepForGoal(active(), goal);
    speech.speak(goalChipLine(active(), goal));
    render();
    if (step) glowOnce(step.spot === 'chickens' && active().animals.chickens.sheltered ? 'coop' : step.spot);
  }

  function renderSide(s) {
    const always = ['wood', 'water', 'rock'];
    const rows = always.map((key) => [key, s.resources[key]]);
    for (const key of ['eggs', 'milk', 'pecans', 'seeds', 'hay', 'honey', 'greens', 'pumpkins', 'beam']) {
      if (s.resources[key] > 0) rows.push([key, s.resources[key]]);
    }
    const pieces = trayPieces(s);
    const sig = `${rows.map((row) => row.join(':')).join(',')}|${pieces.map((piece) => `${piece.id}${ui.piece === piece.id ? '*' : ''}:${JSON.stringify(piece.cost)}:${canPay(s, piece.cost)}`).join(',')}|${ui.phase}`;
    if (sig === sideSig) return;
    sideSig = sig;
    goodsEl.classList.toggle('is-dense', rows.length > 8);
    goodsEl.innerHTML = rows.map(([key, count]) => `<div class="tg-good" data-res="${key}" aria-label="${count} ${key}">${icon(key)}<span>${count}</span></div>`).join('');
    trayEl.replaceChildren();
    if (ui.phase === 'evening') return;
    for (const piece of pieces) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tg-piece${ui.piece === piece.id ? ' is-on' : ''}${canPay(s, piece.cost) ? '' : ' is-short'}`;
      btn.dataset.piece = piece.id;
      btn.setAttribute('aria-label', piece.id === 'rail' ? 'Fence rail, one wood' : buildLine(s, piece.id));
      const art = piece.id === 'rail' ? icon('rail') : piece.id === 'run' ? toySvg('coop', { size: 60, run: true }) : toySvg(piece.id, { size: 60, level: s.buildings[piece.id] + 1, stacked: 4, beds: piece.id === 'garden' ? [{ crop: 'greens', stage: 2 }, { crop: 'greens', stage: 3 }] : null });
      btn.innerHTML = `<span class="tg-piece-art">${art}</span><span class="tg-piece-cost">${costChips(s, piece.cost)}</span>`;
      btn.addEventListener('pointerdown', onPieceDown);
      btn.addEventListener('click', swallow);
      trayEl.appendChild(btn);
    }
  }

  function canPay(s, cost) {
    return Object.entries(cost).every(([key, amount]) => (s.resources[key] || 0) >= amount);
  }

  function trayPieces(s) {
    const items = [];
    if (!s.storm && s.rails.some((up) => !up)) items.push({ id: 'rail', cost: { wood: 1 } });
    const goalBuilds = goalsFor(s).filter((goal) => goal.key.startsWith('level:')).map((goal) => goal.key.split(':')[1]);
    const builds = trayBuilds(s).sort((a, b) => Number(goalBuilds.includes(b)) - Number(goalBuilds.includes(a)));
    for (const id of builds) items.push({ id, cost: costOf(s, id) });
    return items.slice(0, screen.clientWidth > screen.clientHeight ? 4 : 3);
  }

  /**
   * Follow one finger dragging a picture. The finger is tracked on the window by
   * its pointerId, so a partner's tap that redraws the tray or the card never
   * drops it, and two people can drag at the same time.
   */
  function startDrag(event, art, { onEnd, reveal = 12 }) {
    const pointer = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const handle = event.currentTarget;
    try {
      handle.setPointerCapture(pointer);
    } catch {
      // Some browsers refuse capture on a synthetic pointer; the window still hears the finger.
    }
    const ghost = document.createElement('div');
    ghost.className = 'tg-ghost';
    ghost.innerHTML = art;
    ghost.style.transform = `translate(${Math.round(startX)}px, ${Math.round(startY)}px)`;
    ghost.hidden = reveal > 0;
    screen.appendChild(ghost);
    let moved = false;
    const move = (ev) => {
      if (ev.pointerId !== pointer) return;
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > reveal) {
        moved = true;
        ghost.hidden = false;
      }
      ghost.style.transform = `translate(${Math.round(ev.clientX)}px, ${Math.round(ev.clientY)}px)`;
    };
    // The handle may be redrawn under the finger and lose its capture; the window still hears the lift.
    const finish = (ev) => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true);
      drags.delete(finish);
      ghost.remove();
      if (!alive || !ev || ev.type !== 'pointerup') return;
      onEnd(ev, moved || Math.hypot(ev.clientX - startX, ev.clientY - startY) > reveal);
    };
    const end = (ev) => {
      if (ev.pointerId === pointer) finish(ev);
    };
    drags.add(finish);
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
  }

  function onPieceDown(event) {
    swallow(event);
    audio.unlockFromGesture();
    if (shownSheet(active()) || performance.now() < quietUntil) return;
    const piece = event.currentTarget.dataset.piece;
    const art = event.currentTarget.querySelector('.tg-piece-art')?.innerHTML || '';
    startDrag(event, art, {
      onEnd: (ev, moved) => {
        const hit = document.elementFromPoint(ev.clientX, ev.clientY);
        const spot = hit?.closest?.('[data-spot]')?.dataset.spot;
        if (moved && spot && !shownSheet(active()) && dropPiece(piece, spot)) return;
        if (!moved || !shownSheet(active())) choosePiece(piece);
      },
    });
  }

  function choosePiece(piece) {
    const s = active();
    ui.piece = ui.piece === piece ? null : piece;
    if (ui.piece) {
      speech.speak(piece === 'rail' ? 'A fence rail. Tap a gap in the fence to set it.' : `${buildLine(s, piece)} Tap its place on the ranch, or drag it there.`);
    }
    render();
  }

  function dropPiece(piece, spot) {
    const s = active();
    if (piece === 'rail' && spot.startsWith('rail-')) {
      ui.piece = null;
      commit(placeRail(s, Number(spot.slice(5))));
      return true;
    }
    if (buildSpot(piece) === spot) {
      commit(build(s, piece));
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------ taps on the ranch */

  function onSpotDown(event) {
    const el = event.target.closest('[data-spot]');
    if (!el) return;
    if (event.cancelable) event.preventDefault();
    audio.unlockFromGesture();
    lastSpotPointer = performance.now();
    // Just after a card closes, a finger still on its way down belongs to the card.
    if (lastSpotPointer < quietUntil) return;
    const id = el.dataset.spot;
    const others = [...pointers].filter(([pointerId, item]) => pointerId !== event.pointerId && item.id === id).length;
    pointers.set(event.pointerId, { id });
    onSpot(id, { pointerId: event.pointerId, others });
  }

  /** Every lifted finger is forgotten, wherever it lifts: on its spot, off it, or on a spot that is gone. */
  function onPointerGone(event) {
    pointers.delete(event.pointerId);
  }

  function notePointer() {
    lastSpotPointer = performance.now();
  }

  function onSpotClick(event) {
    swallow(event);
    if (performance.now() - lastSpotPointer < 700) return;
    const el = event.target.closest('[data-spot]');
    if (el) onSpot(el.dataset.spot, { pointerId: -1, others: 0 });
  }

  function onSpot(id, { pointerId, others }) {
    const s = active();
    if (ui.phase === 'evening') {
      if (ANIMALS[id]) {
        animalSound(id);
        showZ(id);
      }
      return;
    }
    if (shownSheet(s) || ui.celebrating) return;
    if (ui.piece) {
      const piece = ui.piece;
      if (piece === 'rail' ? id.startsWith('rail-') : buildSpot(piece) === id) {
        dropPiece(piece, id);
        return;
      }
      ui.piece = null;
    }
    const action = spotAction(s, id);
    if (action.sheet) {
      openCard(action.sheet);
      return;
    }
    if (action.say !== undefined) {
      wiggle(id);
      if (action.say) speech.speak(action.say);
      if (action.glow) glowOnce(action.glow);
      return;
    }
    if (action.act === 'rest') {
      askRest();
      return;
    }
    if (action.act === 'shake') {
      const now = performance.now();
      const together = others > 0 || (ui.pecanTap.id !== pointerId && now - ui.pecanTap.at < 150);
      ui.pecanTap = { at: now, id: pointerId };
      commit(shakePecan(s, { together }));
      return;
    }
    commit(applyStep(s, action));
  }

  /** Open a card from a tap on the ranch, and say what it is. */
  function openCard(sheet) {
    const s = active();
    if (sheet.type === 'wagon' || sheet.type === 'market') {
      openWagon();
      return;
    }
    if (sheet.type === 'animal') {
      openAnimal(sheet.id);
      return;
    }
    openSheet(sheet);
    if (sheet.type === 'build') speech.speak(buildLine(s, sheet.id));
    if (sheet.type === 'saw') speech.speak(LINES.saw);
    if (sheet.type === 'woodpile') speech.speak(woodpileLine(s));
    if (sheet.type === 'mule') {
      animalSound('mule');
      speech.speak(animalLine(s, 'mule'));
    }
  }

  function showZ(id) {
    const center = spotCenter(id);
    if (!center) return;
    addFx(`<div class="tg-z" style="left:${Math.round(center.x)}px;top:${Math.round(center.y - 30)}px">z z</div>`, 1600);
  }

  function openAnimal(id) {
    openSheet({ type: 'animal', id });
    animalSound(id);
    speech.speak(animalLine(active(), id));
  }

  /* ------------------------------------------------------------ cards */

  function openSheet(sheet) {
    ui.sheet = sheet;
    ui.piece = null;
    render();
  }

  function shownSheet(s) {
    if (ui.sheet) return ui.sheet;
    if (ui.phase === 'evening') return { type: 'evening' };
    if (ui.celebrating) return null;
    if (s.storm?.phase === 'blow') return { type: 'intro' };
    if (isFree(s) ? s.seenFree !== s.freeDay : !s.seen[s.current]) return { type: 'intro' };
    if (dayDone(s) && !ui.doneDismissed) return { type: 'done', rewards: rewardsFor(ui.before, s) };
    return null;
  }

  function cardLine(sheet, s) {
    return sheetLine(sheet, s, { replay: Boolean(replay), main });
  }

  function currentLine() {
    const s = active();
    const sheet = shownSheet(s);
    if (sheet) return cardLine(sheet, s);
    return nextStep(s).say;
  }

  function renderSheet(s) {
    const sheet = shownSheet(s);
    if (!sheet) {
      stopBed();
      if (!sheetEl.hidden) {
        sheetEl.hidden = true;
        sheetEl.replaceChildren();
        // The second tap of a double tap on a card's button must not also press what it uncovered.
        quietUntil = performance.now() + 350;
        hushPointers(300);
      }
      sheetSig = '';
      lastOpen = '';
      return;
    }
    const sig = sheetSignature(sheet, s);
    if (sig === sheetSig && !sheetEl.hidden) return;
    stopBed();
    sheetSig = sig;
    sheetEl.hidden = false;
    const card = document.createElement('div');
    const openKey = `${sheet.type}|${sheet.id || ''}`;
    card.className = `tg-card tg-card-${sheet.type}${openKey === lastOpen ? ' is-steady' : ''}`;
    lastOpen = openKey;
    card.innerHTML = sheetHtml(sheet, s);
    sheetEl.replaceChildren(card);
    bindSheet(card, sheet);
    if (sheet.type === 'wagon') armBed(card);
    autoRead(sheet, s);
  }

  function sheetSignature(sheet, s) {
    const base = `${sheet.type}|${sheet.id || ''}|${replay ? 'r' : ''}`;
    if (sheet.type === 'animal' || sheet.type === 'mule') {
      const id = sheet.type === 'mule' ? 'mule' : sheet.id;
      return `${base}|${JSON.stringify(s.animals[id])}|${s.gifts[id]}|${s.storm?.kind || ''}`;
    }
    if (sheet.type === 'build') return `${base}|${s.buildings[sheet.id] || 0}|${JSON.stringify(s.resources)}`;
    if (sheet.type === 'woodpile') return `${base}|${s.stacked}|${s.resources.wood}`;
    if (sheet.type === 'wagon') return `${base}|${JSON.stringify(ui.load)}|${ui.cargo}|${Boolean(wagonApi)}`;
    if (sheet.type === 'trail') return `${base}|${sheet.stamp}`;
    if (sheet.type === 'saw') return base;
    if (sheet.type === 'intro' || sheet.type === 'done') return `${base}|${s.current}|${s.day}|${s.storm?.phase || ''}`;
    if (sheet.type === 'almanac') return `${base}|${JSON.stringify(main.done)}|${main.current}`;
    return base;
  }

  function sheetHtml(sheet, s) {
    if (sheet.type === 'intro') return introHtml(s, { replay: Boolean(replay) });
    if (sheet.type === 'done') return doneHtml(s, { rewards: sheet.rewards || rewardsFor(ui.before, s), replay: Boolean(replay) });
    if (sheet.type === 'evening') return eveningHtml(s);
    if (sheet.type === 'animal') return animalHtml(s, sheet.id);
    if (sheet.type === 'mule') return muleHtml(s);
    if (sheet.type === 'build') return buildHtml(s, sheet.id);
    if (sheet.type === 'wagon') return wagonHtml(s);
    if (sheet.type === 'trail') return trailHtml(sheet);
    if (sheet.type === 'market') return marketHtml(s);
    if (sheet.type === 'saw') return sawHtml(s);
    if (sheet.type === 'woodpile') return woodpileHtml(s);
    if (sheet.type === 'almanac') return almanacHtml(main, { replayId: replay?.id || null });
    if (sheet.type === 'badges') return badgesHtml(s);
    return '';
  }

  function autoRead(sheet, s) {
    let key = null;
    if (sheet.type === 'intro') key = `intro|${s.current}|${s.day}|${replay ? 'r' : ''}`;
    if (sheet.type === 'done') key = `done|${s.current}|${s.day}`;
    if (sheet.type === 'evening') key = `evening|${s.day}`;
    if (!key || ui.spoken.has(key)) return;
    ui.spoken.add(key);
    speech.speak(cardLine(sheet, s));
  }

  function bindSheet(card, sheet) {
    card.querySelectorAll('button[data-act]').forEach((btn) => {
      const act = btn.dataset.act;
      if (act === 'cargo') {
        btn.addEventListener('pointerdown', (event) => startCargoDrag(event, btn.dataset.id));
        btn.addEventListener('click', swallow);
        return;
      }
      bindPress(btn, (event) => {
        audio.unlockFromGesture();
        onSheetAct(act, btn, sheet, event);
      }, { repeat: act === 'care' || act === 'zone' || act === 'take' });
    });
    if (sheet.type === 'saw') bindSaw(card);
    if (sheet.type === 'trail') startTrail(card, sheet);
  }

  function onSheetAct(act, btn, sheet, event) {
    const s = active();
    if (act === 'speak') {
      speech.speak(cardLine(sheet, s));
      return;
    }
    if (act === 'close') {
      ui.sheet = null;
      render();
      return;
    }
    if (act === 'start') {
      let result = see(s, isFree(s) ? 'free' : s.current);
      if (result.state.storm?.phase === 'blow') {
        const eased = easeWind(result.state);
        result = { ...eased, badges: [...result.badges, ...eased.badges] };
      }
      ui.sheet = null;
      ui.before = structuredClone(result.state);
      speech.cancel();
      if (result.state === s) render();
      else commit(result);
      sound.morning();
      return;
    }
    if (act === 'stay') {
      ui.doneDismissed = true;
      ui.sheet = null;
      render();
      return;
    }
    if (act === 'rest') {
      askRest(true);
      return;
    }
    if (act === 'replay-end') {
      finishReplay(true);
      return;
    }
    if (act === 'morning') {
      wakeUp();
      return;
    }
    if (act === 'care') {
      commit(tend(s, sheet.id || 'mule', btn.dataset.care));
      return;
    }
    if (act === 'gift') {
      commit(collectGift(s, sheet.id || 'mule'));
      return;
    }
    if (act === 'blanket') {
      commit(blanket(s));
      return;
    }
    if (act === 'tool') {
      speech.speak(toolLine(btn.dataset.tool));
      return;
    }
    if (act === 'build') {
      const event = commit(build(s, btn.dataset.id));
      if (event?.type === 'need') {
        card(btn)?.querySelectorAll('.tg-cost.is-short').forEach((chip) => {
          chip.classList.remove('is-need');
          void chip.offsetWidth;
          chip.classList.add('is-need');
        });
      }
      return;
    }
    if (act === 'trade') {
      commit(trade(s));
      return;
    }
    if (act === 'take') {
      commit(takeWood(s));
      if (active().stacked < 1) {
        ui.sheet = null;
        render();
      }
      return;
    }
    if (act === 'replay') {
      beginReplay(btn.dataset.id);
      return;
    }
    if (act === 'today') {
      if (replay) finishReplay(true);
      else {
        ui.sheet = null;
        render();
      }
      return;
    }
    if (act === 'say') {
      speech.speak(btn.dataset.say);
      return;
    }
    if (act === 'zone') {
      dropInZone(btn.dataset.zone, event);
      return;
    }
    if (act === 'ride') {
      rideTrail();
      return;
    }
    if (act === 'trail-done') {
      if (sheet.stable) {
        ui.sheet = { type: 'market' };
        speech.speak(marketLine(active()));
      } else {
        ui.sheet = { type: 'wagon' };
        ui.load = loadFromState();
      }
      ui.trail = null;
      render();
    }
  }

  function card(el) {
    return el.closest('.tg-card');
  }

  /* ------------------------------------------------------------ rest, evening, morning */

  function askRest(fromCard = false) {
    const s = active();
    if (replay) {
      if (dayDone(s)) finishReplay(true);
      return;
    }
    if (s.storm) {
      speech.speak('The storm comes first.');
      return;
    }
    if (!isFree(s) && !dayDone(s)) {
      speech.speak('Finish the morning first.');
      return;
    }
    endCelebration();
    ui.phase = 'evening';
    ui.sheet = null;
    ui.piece = null;
    ui.focusGoal = null;
    if (!fromCard) speech.cancel();
    sound.evening();
    render();
  }

  function wakeUp() {
    const result = rest(main);
    if (result.state === main) {
      ui.phase = 'day';
      render();
      return;
    }
    main = result.state;
    store();
    ui.phase = 'day';
    ui.doneDismissed = false;
    ui.before = structuredClone(main);
    ui.sheet = null;
    sound.morning();
    if (result.badges?.length) showRibbon(result.badges[0]);
    render();
  }

  /* ------------------------------------------------------------ replays */

  function beginReplay(id) {
    if (replay) finishReplay(false);
    const sandbox = startReplay(main, id);
    if (!sandbox) return;
    endCelebration();
    replay = { id, start: sandbox, state: sandbox };
    ui.phase = 'day';
    ui.doneDismissed = false;
    ui.before = structuredClone(sandbox);
    ui.sheet = null;
    render();
  }

  function finishReplay(show) {
    if (!replay) return;
    main = mergeReplay(main, replay.start, replay.state);
    replay = null;
    endCelebration();
    store();
    ui.sheet = null;
    ui.doneDismissed = true;
    ui.before = structuredClone(main);
    if (show) {
      sound.morning();
      render();
    }
  }

  /* ------------------------------------------------------------ the long saw */

  function bindSaw(cardEl) {
    const blade = cardEl.querySelector('.tg-blade');
    const kerf = cardEl.querySelector('.tg-kerf');
    const strokes = cardEl.querySelectorAll('.tg-strokes i');
    const holds = { left: null, right: null };
    let offset = 0;
    let end = 0;
    let told = false;
    const range = () => Math.max(36, blade.getBoundingClientRect().width * 0.13);
    const both = () => Boolean(holds.left && holds.right);
    const place = () => {
      blade.style.transform = `translateX(${Math.round(offset)}px)`;
      blade.classList.toggle('is-held', both());
      cardEl.querySelectorAll('.tg-handle').forEach((el) => {
        el.classList.toggle('is-held', Boolean(holds[el.dataset.hand]));
        el.classList.toggle('is-waiting', !holds[el.dataset.hand] && Boolean(holds.left || holds.right));
      });
    };
    const stroke = () => {
      const s = active();
      if (!s.log) return;
      const result = sawLog(s);
      const event = commit(result);
      const cut = active().log?.cut ?? 6;
      if (kerf) kerf.setAttribute('height', String(cut * 10));
      cardEl.querySelector('.tg-saw')?.style.setProperty('--cut', String(cut));
      strokes.forEach((el, i) => el.classList.toggle('on', i < cut));
      dust(blade);
      if (event?.sawn) {
        later(() => {
          ui.sheet = null;
          render();
        }, reduced ? 200 : 900);
      }
    };
    cardEl.querySelectorAll('.tg-handle').forEach((el) => {
      const hand = el.dataset.hand;
      el.addEventListener('pointerdown', (event) => {
        swallow(event);
        audio.unlockFromGesture();
        try {
          el.setPointerCapture(event.pointerId);
        } catch {
          // Capture is a nicety; moves still arrive while the finger stays on the handle.
        }
        holds[hand] = { id: event.pointerId, grab: event.clientX, from: offset };
        if (!both() && !told) {
          later(() => {
            if (!both() && (holds.left || holds.right) && ui.sheet?.type === 'saw') {
              told = true;
              speech.speak(LINES.sawAlone);
            }
          }, 1400);
        }
        if (both()) sound.saw();
        place();
      });
      el.addEventListener('pointermove', (event) => {
        const hold = holds[hand];
        if (!hold || hold.id !== event.pointerId) return;
        if (!both() || hold.grab === null) {
          hold.grab = event.clientX;
          hold.from = offset;
          return;
        }
        const r = range();
        offset = Math.max(-r, Math.min(r, hold.from + event.clientX - hold.grab));
        if (offset > r * 0.7 && end !== 1) {
          if (end !== 0) stroke();
          end = 1;
        } else if (offset < -r * 0.7 && end !== -1) {
          if (end !== 0) stroke();
          end = -1;
        }
        place();
      });
      const release = (event) => {
        const hold = holds[hand];
        if (!hold || hold.id !== event.pointerId) return;
        holds[hand] = null;
        const other = holds[hand === 'left' ? 'right' : 'left'];
        if (other) {
          other.from = offset;
          other.grab = null;
        }
        place();
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);
      el.addEventListener('click', swallow);
    });
    place();
  }

  function dust(el) {
    if (reduced) return;
    const rect = el.getBoundingClientRect();
    const host = sheetEl.getBoundingClientRect();
    for (let i = 0; i < 4; i += 1) {
      const bit = document.createElement('i');
      bit.className = 'tg-dust-bit';
      bit.style.left = `${Math.round(rect.left - host.left + rect.width / 2 + (Math.random() - 0.5) * 30)}px`;
      bit.style.top = `${Math.round(rect.top - host.top + rect.height * 0.7)}px`;
      sheetEl.appendChild(bit);
      bit.animate?.([
        { transform: 'translate(0, 0)', opacity: 0.9 },
        { transform: `translate(${Math.round((Math.random() - 0.5) * 60)}px, ${Math.round(40 + Math.random() * 40)}px)`, opacity: 0 },
      ], { duration: 700, easing: 'ease-out' });
      later(() => bit.remove(), 720);
    }
  }

  /* ------------------------------------------------------------ the wagon */

  function loadWagon() {
    if (wagonApi && bedApi) return Promise.resolve(wagonApi);
    if (!wagonPromise) {
      wagonPromise = Promise.all([import('./wagon.js'), import('./bed.js')]).then(([wagon, bedMod]) => {
        wagonApi = wagon;
        bedApi = bedMod;
        return wagon;
      });
    }
    return wagonPromise;
  }

  function stopBed() {
    bedStop?.();
    bedStop = null;
    bedUnlisten?.();
    bedUnlisten = null;
    bed?.destroy();
    bed = null;
  }

  /** Where each crate rests right now, or the last place the child set. */
  function currentLoad() {
    const load = { ...(ui.load || loadFromState()) };
    if (!bed) return load;
    for (const item of bed.placements()) load[item.id] = item.x;
    return load;
  }

  function crateFace(id) {
    const spec = wagonApi?.CARGO[id];
    if (!spec) return icon(id);
    const fill = {
      eggs: PALETTE.paper,
      milk: PALETTE.birch,
      pecans: PALETTE.oak,
      greens: PALETTE.sage,
      honey: PALETTE.ochre,
      pumpkins: PALETTE.clay,
    }[id] || PALETTE.oak;
    const woodW = Math.round(spec.w * 1.35);
    const woodH = Math.round(spec.h * 1.15);
    const face = block({ w: woodW, h: woodH, fill, id: `crate-${id}`, label: id })
      .replace(/viewBox="[^"]+"/, `viewBox="14 8 ${woodW} ${woodH}"`);
    return `<div class="tg-crate-face">${face}<span>${icon(id)}</span></div>`;
  }

  /** Crates are bodies. A fresh one falls onto the plank; the others stay where they settled. */
  function armBed(card) {
    stopBed();
    if (!bedApi || !wagonApi) return;
    const loads = card.querySelector('.tg-loads');
    const bedEl = card.querySelector('.tg-bed');
    if (!loads || !bedEl) return;
    bed = bedApi.createBed();
    const fresh = ui.fresh;
    ui.fresh = null;
    for (const [id, x] of Object.entries(ui.load || {})) {
      if (typeof x !== 'number') continue;
      const spec = wagonApi.CARGO[id];
      if (!spec) continue;
      bed.place(id, x + spec.w / 2, { drop: fresh === id && !reduced });
    }
    const paint = () => {
      if (!bed) return;
      const width = loads.clientWidth;
      const height = loads.clientHeight;
      if (width < 8 || height < 8) return;
      const scale = width / wagonApi.BED_W;
      for (const item of bed.items()) {
        const el = loads.querySelector(`[data-cargo="${item.id}"]`);
        if (!el) continue;
        const w = item.w * scale;
        const h = item.h * scale;
        const left = item.x * scale;
        // The plank is the strip under the load area. Sit the wood on it.
        const top = height - (bedApi.FLOOR - item.y) * scale + 16;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.transform = `translate(${left + w / 2}px, ${top + h / 2}px) rotate(${item.angle}rad) translate(${-w / 2}px, ${-h / 2}px)`;
      }
      const lean = wagonApi.previewLean(bed.placements());
      const deg = Math.max(-10, Math.min(10, lean * (180 / Math.PI)));
      bedEl.style.transition = 'none';
      bedEl.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      const bubble = card.querySelector('.tg-bubble');
      if (bubble) bubble.style.left = `${(50 + Math.max(-40, Math.min(40, lean * 220))).toFixed(1)}%`;
    };
    const remember = () => {
      if (!bed) return;
      const next = { ...(ui.load || {}) };
      for (const item of bed.placements()) next[item.id] = Math.round(item.x * 10) / 10;
      ui.load = next;
      ui.fresh = null;
      sheetSig = sheetSignature({ type: 'wagon' }, active());
    };
    if (reduced) {
      for (let i = 0; i < 180; i += 1) bed.step(16);
      paint();
      remember();
      if (fresh) sound.thud(wagonApi.CARGO[fresh]?.mass || 1);
      return;
    }
    bedUnlisten = bed.onContact((hit) => sound.thud(hit.mass));
    let still = 0;
    bedStop = loop((dt) => {
      if (!alive || ui.sheet?.type !== 'wagon' || !bed) {
        stopBed();
        return;
      }
      bed.step(dt);
      paint();
      if (!bed.resting()) {
        still = 0;
        return;
      }
      still += 1;
      if (still < 10) return;
      remember();
      bedUnlisten?.();
      bedUnlisten = null;
      const stop = bedStop;
      bedStop = null;
      stop?.();
    });
    paint();
  }

  function openWagon() {
    const s = active();
    const trip = tripFor(s);
    if (!trip) {
      wiggle('wagon');
      speech.speak('The wagon waits for market day.');
      return;
    }
    if (s.wagon?.atMarket) {
      openSheet({ type: 'market' });
      speech.speak(marketLine(s));
      return;
    }
    ui.load = loadFromState();
    ui.cargo = null;
    openSheet({ type: 'wagon' });
    speech.speak(LINES.wagon);
    loadWagon().then(() => {
      if (alive && ui.sheet?.type === 'wagon' && !bed) {
        sheetSig = '';
        render();
      }
    });
  }

  function cargoList(s) {
    const trip = tripFor(s);
    return trip ? TRIPS[trip].cargo : [];
  }

  function loadFromState() {
    const s = active();
    const load = Object.fromEntries(cargoList(s).map((id) => [id, null]));
    for (const item of s.wagon?.packed || []) {
      if (Object.prototype.hasOwnProperty.call(load, item.id)) load[item.id] = item.x;
    }
    return load;
  }

  /** The wagon from the side on the painted road: the mule in front, the bed and its wheels tilting together. */
  function wagonSide(inner, lean = 0, id = 'tgwv') {
    const s = active();
    const light = currentVariant(s) === 'dawn' ? 'midday' : currentVariant(s);
    const season = dev.season || seasonOf(s);
    // The road and the mule stay still, so they are one picture; only the bed moves over it.
    const back = picture(`wagon|${id}|${light}|${season}`, () => {
      const strip = paintStrip({ variant: light, season, W: 600, H: 210, hz: 112, seed: 5, id, road: true });
      return `<svg xmlns="${SVG_NS}" viewBox="0 0 600 210" width="600" height="210"><defs>${strip.defs}</defs>${strip.body}
        <ellipse cx="80" cy="176" rx="46" ry="7" fill="${strip.palette.shadow}" opacity="${strip.palette.shadowA}"/>
        <g transform="translate(76 138) scale(1.25)"><g transform="scale(-1 1)">${toyBody('mule')}</g></g>
        <path d="M122 152 L178 158" stroke="#5E4632" stroke-width="5" stroke-linecap="round"/>
        ${strip.front}</svg>`;
    });
    const deg = Math.max(-10, Math.min(10, lean * (180 / Math.PI)));
    const wheel = (x) => `<g transform="translate(${x} 30)"><circle r="23" fill="#F5EFE4" stroke="#5E4632" stroke-width="6"/><path d="M-21 0H21M0 -21V21M-15 -15L15 15M-15 15L15 -15" stroke="#5E4632" stroke-width="3"/><circle r="5" fill="#C9A77C" stroke="#5E4632" stroke-width="2.5"/></g>`;
    return `<div class="tg-wagon-view">
      <img class="tg-wagon-back" src="${back.url}" alt="" draggable="false">
      <div class="tg-bed" style="transform:rotate(${deg.toFixed(2)}deg)">${inner}<svg class="tg-wheels" viewBox="0 0 240 60" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${wheel(34)}${wheel(206)}</svg></div>
    </div>`;
  }

  function toyBody(kind) {
    const svg = toySvg(kind, { size: 10 });
    return svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<style>.*?<\/style>/, '');
  }

  function loadBox(id, x, extra = '') {
    if (!wagonApi) return '';
    const spec = wagonApi.CARGO[id];
    const left = (x / wagonApi.BED_W) * 100;
    const width = (spec.w / wagonApi.BED_W) * 100;
    return `<div class="tg-load" data-cargo="${id}" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%;height:${Math.round(spec.h * 1.1)}px${extra}">${crateFace(id)}</div>`;
  }

  function liveBox(id) {
    return `<div class="tg-load is-live" data-cargo="${id}">${crateFace(id)}</div>`;
  }

  function wagonHtml(s) {
    const load = ui.load || loadFromState();
    const cargo = cargoList(s);
    const placed = Object.entries(load).filter(([, x]) => typeof x === 'number').map(([id, x]) => ({ id, x }));
    const lean = wagonApi && placed.length ? wagonApi.previewLean(placed) : 0;
    const bubble = 50 + Math.max(-40, Math.min(40, lean * 220));
    const zones = ['left', 'middle', 'right'].map((zone) => `<button class="tg-zone" type="button" data-act="zone" data-zone="${zone}" aria-label="${zone} of the wagon"></button>`).join('');
    const boxes = placed.map(({ id }) => liveBox(id)).join('');
    const dock = cargo.map((id) => {
      const have = s.resources[id] > 0;
      return `<button class="tg-cargo${ui.cargo === id ? ' is-on' : ''}${have ? '' : ' is-missing'}${load[id] != null ? ' is-placed' : ''}" type="button" data-act="cargo" data-id="${id}" aria-label="${id}">${icon(id)}</button>`;
    }).join('');
    const ready = cargo.every((id) => load[id] != null && s.resources[id] > 0);
    return `<div class="tg-level" aria-hidden="true"><i class="tg-bubble" style="left:${bubble.toFixed(1)}%"></i></div>
      ${wagonSide(`${zones}<div class="tg-loads">${boxes}</div>`)}
      <div class="tg-dock">${dock}</div>
      <div class="tg-actions">${button('close', 'back', 'Back')}${button('speak', 'speaker', 'Read aloud')}<button class="tg-wide tg-go${ready ? '' : ' is-wait'}" type="button" data-act="ride" aria-label="Ride to town">${icon('wheel')}</button></div>`;
  }

  function dropInZone(zone, event) {
    const s = active();
    if (!wagonApi) return;
    const id = ui.cargo || cargoList(s).find((item) => (currentLoad()[item] == null));
    if (!id) return;
    if (s.resources[id] < 1) {
      speech.speak(`First get the ${id}.`);
      return;
    }
    const spec = wagonApi.CARGO[id];
    const next = currentLoad();
    let center = wagonApi.ZONES[zone];
    const bedEl = sheetEl.querySelector('.tg-bed');
    const rect = bedEl?.getBoundingClientRect();
    const finger = event?.clientX;
    if (rect && Number.isFinite(finger) && rect.width > 0) {
      const at = ((finger - rect.left) / rect.width) * wagonApi.BED_W;
      const third = wagonApi.ZONES.middle - wagonApi.ZONES.left;
      if (Math.abs(at - center) < third * 0.72) center = at;
    }
    next[id] = Math.max(2, Math.min(wagonApi.BED_W - spec.w - 2, center - spec.w / 2));
    ui.load = next;
    ui.cargo = null;
    ui.fresh = id;
    render();
  }

  function startCargoDrag(event, id) {
    swallow(event);
    audio.unlockFromGesture();
    const s = active();
    if (s.resources[id] < 1) {
      const step = nextStepFor(id);
      speech.speak(`First get the ${id}.${step ? ` ${step.say}` : ''}`);
      return;
    }
    startDrag(event, icon(id), {
      reveal: 0,
      onEnd: (ev, moved) => {
        if (ui.sheet?.type !== 'wagon') return;
        const bed = sheetEl.querySelector('.tg-bed');
        const rect = bed?.getBoundingClientRect();
        const nearBed = rect && hits(rect, ev.clientX, ev.clientY, 36);
        if (moved && nearBed && wagonApi) {
          const spec = wagonApi.CARGO[id];
          const ratio = (ev.clientX - rect.left) / rect.width;
          const x = Math.max(2, Math.min(wagonApi.BED_W - spec.w - 2, ratio * wagonApi.BED_W - spec.w / 2));
          ui.load = { ...currentLoad(), [id]: x };
          ui.cargo = null;
          ui.fresh = id;
        } else if (!moved) {
          ui.cargo = ui.cargo === id ? null : id;
        }
        render();
      },
    });
  }

  async function rideTrail() {
    const api = await loadWagon();
    if (!alive) return;
    const s = active();
    const load = currentLoad();
    const cargo = cargoList(s);
    const missing = cargo.find((id) => load[id] == null);
    if (missing) {
      ui.cargo = missing;
      speech.speak(s.resources[missing] > 0 ? `Put the ${missing} on the wagon.` : `First get the ${missing}.`);
      render();
      return;
    }
    const packed = pack(s, cargo.map((id) => ({ id, x: load[id] })));
    if (packed.event.type !== 'packed') {
      const need = cargo.find((id) => s.resources[id] < 1);
      speech.speak(need ? `First get the ${need}.` : LINES.wagon);
      return;
    }
    const result = ride(packed.state, api.simulate);
    if (replay) replay.state = result.state;
    else main = result.state;
    store();
    ui.trail = { frames: result.event.result.frames, index: 0, stable: result.event.type === 'arrived' };
    ui.sheet = { type: 'trail', stable: ui.trail.stable, stamp: Date.now() };
    sound.roll();
    if (result.badges?.length) showRibbon(result.badges[0]);
    render();
  }

  function trailHtml(sheet) {
    return `<div class="tg-trail${reduced ? ' is-still' : ''}">
        ${wagonSide('<div class="tg-loads"></div>', 0, 'tgtr')}
        <div class="tg-road"><i></i></div>
      </div>
      <p class="tg-trail-line"></p>
      <div class="tg-actions tg-trail-actions" hidden>${sheet.stable
        ? button('trail-done', 'arrow', 'Into town', '', 'tg-wide tg-go')
        : button('trail-done', 'wagon', 'Load it again', '', 'tg-wide tg-go')}</div>`;
  }

  function startTrail(cardEl) {
    if (!ui.trail) return;
    if (reduced) ui.trail.index = ui.trail.frames.length - 1;
    const skip = () => {
      if (ui.trail) ui.trail.index = ui.trail.frames.length - 1;
    };
    cardEl.querySelector('.tg-trail')?.addEventListener('pointerdown', skip);
    paintTrailFrame(true);
  }

  function paintTrailFrame(loop) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    const trail = ui.trail;
    const view = sheetEl.querySelector('.tg-trail');
    if (!trail || !view || !wagonApi) return;
    let last = 0;
    const draw = (now) => {
      raf = 0;
      if (!alive || !ui.trail || ui.sheet?.type !== 'trail') return;
      if (now - last >= 70 || trail.index >= trail.frames.length - 1) {
        last = now;
        const frame = trail.frames[Math.min(trail.index, trail.frames.length - 1)];
        drawFrame(view, frame);
        if (trail.index >= trail.frames.length - 1) {
          finishTrail(view);
          return;
        }
        trail.index += 1;
      }
      if (loop && document.visibilityState !== 'hidden') raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }

  function drawFrame(view, frame) {
    if (!frame) return;
    const bed = view.querySelector('.tg-bed');
    const loads = view.querySelector('.tg-loads');
    const deg = Math.max(-10, Math.min(10, frame.lean * (180 / Math.PI)));
    bed.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    loads.innerHTML = frame.items.map((item) => {
      const off = item.aboard ? '' : ';transform:translateY(46px) rotate(18deg);opacity:0.7';
      return loadBox(item.id, Math.max(-40, Math.min(wagonApi.BED_W, item.x)), off);
    }).join('');
  }

  function finishTrail(view) {
    view.classList.add('is-stopped');
    if (!ui.trail || ui.trail.finished) return;
    ui.trail.finished = true;
    const actions = sheetEl.querySelector('.tg-trail-actions');
    const line = sheetEl.querySelector('.tg-trail-line');
    if (line) line.textContent = ui.trail?.stable ? LINES.arrived : LINES.tipped;
    if (actions) actions.hidden = false;
    speech.speak(ui.trail?.stable ? LINES.arrived : LINES.tipped);
    if (ui.trail?.stable) sound.arrive();
    else sound.tip();
  }

  /* ------------------------------------------------------------ dev hooks */

  function bootDev() {
    if (!dev.on) return;
    const wagon = {
      simulate: null,
      layoutFor: null,
    };
    const loadSync = async () => {
      const [mod, bedMod] = await Promise.all([import('./wagon.js'), import('./bed.js')]);
      wagon.simulate = mod.simulate;
      wagon.layoutFor = (trip) => mod.balancedFor(TRIPS[trip].cargo);
      bedApi = bedMod;
      return mod;
    };
    const apply = (next, sheet = null, extra = () => {}) => {
      main = next;
      replay = null;
      ui.before = structuredClone(main);
      ui.sheet = sheet;
      extra();
      store();
      render();
    };
    loadSync().then((mod) => {
      wagonApi = mod;
      if (!alive) return;
      const reached = (n) => playThrough(Math.max(0, n), wagon, freshState());
      if (dev.morning) {
        const index = Math.max(1, Math.min(MORNINGS.length + 1, dev.morning));
        const next = reached(index - 1);
        if (dev.seen) next.seen[next.current] = true;
        if (dev.seen && next.storm?.phase === 'blow') Object.assign(next, easeWind(next).state);
        apply(next);
        return;
      }
      const mode = dev.grit;
      if (!mode) return;
      if (mode === 'fence') apply(freshState());
      else if (mode === 'storm') apply(reached(1));
      else if (mode === 'wagon') {
        let next = reached(2);
        next.seen.market = true;
        let guard = 0;
        while (next.resources.pecans < 1 || next.resources.eggs < 1 || next.resources.milk < 1) {
          const step = nextStep(next);
          if (step.act === 'trip' || guard > 60) break;
          next = applyStep(next, step, wagon).state;
          guard += 1;
        }
        apply(next, { type: 'wagon' }, () => {
          ui.load = loadFromState();
        });
      } else if (mode === 'trade') {
        // In town with a steady wagon: at=2 the spring market, at=11 the summer market, at=17 the county fair.
        let next = reached(Number(dev.at || 2));
        next.seen[next.current] = true;
        let guard = 0;
        while (guard < 200) {
          const step = nextStep(next);
          if (!step.act || step.act === 'trip' || step.act === 'rest') break;
          next = applyStep(next, step, wagon).state;
          guard += 1;
        }
        const trip = tripFor(next);
        if (trip) next = ride(pack(next, wagon.layoutFor(trip)).state, () => ({ stable: true, frames: [] })).state;
        apply(next, next.wagon?.atMarket ? { type: 'market' } : null);
      } else if (mode === 'saw') {
        const next = reached(15);
        next.seen.bridge = true;
        apply(next, { type: 'saw' });
      } else if (mode === 'free' || mode === 'badges' || mode === 'almanac') {
        const next = reached(24);
        next.seenFree = next.freeDay;
        apply(next, mode === 'free' ? null : { type: mode });
      } else if (mode === 'evening') {
        apply(applyAll(reached(Number(dev.at || 8)), wagon), null, () => {
          ui.phase = 'evening';
        });
      } else if (mode === 'done') {
        const next = applyAll(reached(Number(dev.at || 5)), wagon);
        apply(next);
      }
    });
  }

  function applyAll(state, wagon) {
    let next = state;
    next.seen[next.current] = true;
    if (next.storm?.phase === 'blow') next = easeWind(next).state;
    let guard = 0;
    while (!dayDone(next) && guard < 600) {
      const step = nextStep(next);
      if (!step.act || step.act === 'rest') break;
      next = applyStep(next, step, wagon).state;
      guard += 1;
    }
    return next;
  }
}

function devOptions() {
  if (!import.meta.env.DEV) return { on: false };
  try {
    const query = new URLSearchParams(window.location.search);
    const morning = Number(query.get('morning')) || 0;
    const grit = query.get('grit');
    return {
      on: Boolean(morning || grit),
      morning,
      grit,
      seen: query.has('seen'),
      at: query.get('at'),
      paint: query.get('paint'),
      season: query.get('season'),
    };
  } catch {
    return { on: false };
  }
}
