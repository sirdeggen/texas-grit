/**
 * The ranch is laid out once per orientation in scene units. The painting, the
 * toys, and the invisible tap spots all use these same numbers, and the whole
 * scene is scaled as one piece into the stage, so a thing is always tappable
 * exactly where it is drawn.
 */

export const MIN_TAP = 80;
export const MAX_TAP = 116;
/** A tap spot is this many scene units across, and never less than MIN_TAP pixels. */
export const HOT_UNITS = 98;

/** Screen chrome, shared with game.css. */
export const CHROME = {
  padX: 14,
  padY: 12,
  bar: 84,
  gap: 10,
  side: 120,
  row: 104,
};

const LANDSCAPE = {
  w: 1000,
  h: 700,
  horizon: 222,
  near: 610,
  anchors: {
    windmill: [185, 180],
    barn: [310, 185],
    oak: [440, 180],
    hay: [560, 195],
    pecan: [680, 180],
    hive: [790, 195],
    horse: [70, 300],
    calf: [185, 300],
    'rail-0': [350, 300],
    'rail-1': [450, 300],
    'rail-2': [550, 300],
    chickens: [710, 300],
    coop: [815, 300],
    'mesquite-b': [915, 290],
    bridge: [128, 400],
    'rail-3': [295, 400],
    goat: [400, 400],
    kid: [500, 400],
    'rail-4': [605, 400],
    garden: [720, 400],
    well: [840, 400],
    'mesquite-a': [70, 500],
    'pile-b': [185, 500],
    'rail-5': [350, 500],
    'rail-6': [450, 500],
    'rail-7': [550, 500],
    woodpile: [710, 500],
    bench: [815, 500],
    'goat-out': [915, 500],
    creek: [75, 605],
    ducks: [185, 610],
    audrey: [300, 600],
    mule: [405, 605],
    dog: [510, 605],
    wagon: [640, 605],
    'pile-a': [780, 605],
  },
  pen: { x0: 295, y0: 300, x1: 605, y1: 500 },
  stream: [[116, 222], [124, 262], [134, 300], [124, 350], [128, 400], [134, 452], [122, 520], [104, 572]],
  pool: { cx: 118, cy: 628, rx: 128, ry: 44 },
  lane: [[632, 650], [700, 612], [762, 552], [768, 450], [762, 350], [752, 262], [745, 222]],
  ledges: [[248, 262, 58], [588, 676, 92], [958, 468, 48]],
  shadows: [[210, 468, 190, 58], [770, 560, 160, 52]],
  /** Open meadow where wildflowers drift: [x, y, rx, ry, density]. */
  blooms: [[235, 430, 55, 40, 1.2], [520, 252, 110, 14, 0.9], [880, 252, 70, 12, 0.8], [938, 410, 42, 55, 1.1], [330, 674, 90, 18, 1.4], [600, 678, 120, 16, 1.3], [250, 262, 60, 10, 0.7]],
};

const PORTRAIT = {
  w: 820,
  h: 880,
  horizon: 205,
  near: 800,
  anchors: {
    windmill: [100, 165],
    barn: [225, 165],
    oak: [350, 160],
    hay: [475, 175],
    pecan: [600, 160],
    hive: [720, 175],
    horse: [120, 275],
    chickens: [520, 275],
    coop: [630, 275],
    'mesquite-b': [740, 280],
    calf: [120, 380],
    'rail-0': [280, 380],
    'rail-1': [380, 380],
    'rail-2': [480, 380],
    garden: [630, 380],
    well: [735, 380],
    bridge: [65, 485],
    'rail-3': [230, 485],
    goat: [330, 485],
    kid: [430, 485],
    'rail-4': [530, 485],
    woodpile: [630, 485],
    bench: [735, 485],
    'mesquite-a': [120, 590],
    'rail-5': [280, 590],
    'rail-6': [380, 590],
    'rail-7': [480, 590],
    'pile-a': [630, 590],
    'pile-b': [120, 695],
    audrey: [250, 695],
    mule: [355, 695],
    dog: [460, 695],
    wagon: [590, 695],
    creek: [75, 800],
    ducks: [185, 800],
    'goat-out': [300, 800],
  },
  pen: { x0: 230, y0: 380, x1: 530, y1: 590 },
  stream: [[52, 205], [46, 260], [58, 320], [50, 400], [62, 485], [52, 560], [40, 640], [58, 720], [78, 766]],
  pool: { cx: 128, cy: 818, rx: 130, ry: 42 },
  lane: [[590, 740], [650, 690], [682, 640], [684, 540], [682, 430], [686, 330], [676, 250], [668, 205]],
  ledges: [[345, 296, 70], [745, 604, 58], [430, 836, 110]],
  shadows: [[340, 300, 190, 52], [600, 650, 170, 60]],
  blooms: [[350, 318, 90, 16, 1], [165, 470, 35, 40, 1.1], [772, 612, 40, 40, 1.1], [520, 814, 110, 22, 1.4], [722, 792, 60, 30, 1.2], [470, 228, 120, 12, 0.8]],
};

export const SCENES = { landscape: LANDSCAPE, portrait: PORTRAIT };

const KINDS = {
  windmill: 'build', barn: 'build', garden: 'build', well: 'build', bridge: 'build',
  hive: 'build', bench: 'build', woodpile: 'build',
  oak: 'tree', pecan: 'tree', 'mesquite-a': 'tree', 'mesquite-b': 'tree',
  'pile-a': 'rock', 'pile-b': 'rock', creek: 'water', hay: 'field',
  goat: 'animal', kid: 'animal', chickens: 'animal', horse: 'animal', calf: 'animal',
  mule: 'animal', dog: 'animal', ducks: 'animal', 'goat-out': 'animal',
  audrey: 'audrey', wagon: 'wagon', coop: 'coop',
};

export const ANCHOR_IDS = Object.keys(LANDSCAPE.anchors);

export function anchorKind(id) {
  if (id.startsWith('rail-')) return 'rail';
  return KINDS[id] || 'thing';
}

export function sceneFor(landscape) {
  return landscape ? LANDSCAPE : PORTRAIT;
}

/** Toys grow a little as they come toward you. */
export function depthScale(scene, y) {
  const t = Math.max(0, Math.min(1, (y - scene.horizon) / (scene.near - scene.horizon)));
  return 0.84 + t * 0.24;
}

export function anchor(scene, id) {
  const point = scene.anchors[id];
  if (!point) return null;
  return { id, x: point[0], y: point[1], kind: anchorKind(id), scale: depthScale(scene, point[1]) };
}

const NO_SAFE = { top: 0, right: 0, bottom: 0, left: 0 };

/** Where the painted stage sits on screen, matching the flex layout in game.css. */
export function stageBox(width, height, safe = NO_SAFE) {
  const landscape = width > height;
  const left = safe.left + CHROME.padX;
  const top = safe.top + CHROME.padY + CHROME.bar + CHROME.gap;
  const innerW = width - safe.left - safe.right - CHROME.padX * 2;
  const innerH = height - safe.top - safe.bottom - CHROME.padY * 2 - CHROME.bar - CHROME.gap;
  const stageW = Math.max(200, innerW - (landscape ? CHROME.side + CHROME.gap : 0));
  const stageH = Math.max(200, innerH - (landscape ? 0 : CHROME.row + CHROME.gap));
  return { landscape, left, top, stageW, stageH };
}

export function tapSize(scale) {
  return Math.max(MIN_TAP, Math.min(MAX_TAP, Math.round(HOT_UNITS * scale)));
}

/** Fit the whole scene inside the stage; the painting fills the rest of the view. */
export function fitScene(stageW, stageH, landscape = stageW > stageH) {
  const scene = sceneFor(landscape);
  const s = Math.min(stageW / scene.w, stageH / scene.h);
  const ox = (stageW - scene.w * s) / 2;
  const oy = (stageH - scene.h * s) / 2;
  return {
    scene,
    landscape,
    s,
    ox,
    oy,
    width: stageW,
    height: stageH,
    tap: tapSize(s),
    view: { x: -ox / s, y: -oy / s, w: stageW / s, h: stageH / s },
  };
}

export function toScreen(fit, x, y) {
  return { x: fit.ox + x * fit.s, y: fit.oy + y * fit.s };
}

export function spotRect(fit, id) {
  const point = fit.scene.anchors[id];
  if (!point) return null;
  const { x, y } = toScreen(fit, point[0], point[1]);
  const size = fit.tap;
  return {
    id,
    kind: anchorKind(id),
    x,
    y,
    left: Math.round(x - size / 2),
    top: Math.round(y - size / 2),
    w: size,
    h: size,
  };
}

export function layoutSpots(fit, ids = ANCHOR_IDS) {
  return ids.map((id) => spotRect(fit, id)).filter(Boolean);
}

export const IPAD_VIEWS = [
  [1024, 768, NO_SAFE],
  [768, 1024, NO_SAFE],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, NO_SAFE],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];
