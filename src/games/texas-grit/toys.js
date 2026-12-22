/**
 * The toys: everything you can touch on the ranch. Walnut outlines and hub
 * colors, so they read as toys on top of the painting. Each body is drawn
 * around its anchor in scene units, feet near y = 30.
 */

import { audreyToy, personToy } from './people.js';

export const INK = '#5E4632';
export const HUB = {
  paper: '#F5EFE4',
  birch: '#E6D5B8',
  oak: '#C9A77C',
  walnut: '#5E4632',
  sage: '#9DB08F',
  clay: '#C98A6A',
  sky: '#93AAB7',
  ochre: '#D4A857',
};

const HALO = {
  dawn: '#fdf1e4',
  midday: '#fbf4e2',
  golden: '#fff2d6',
  norther: '#faf0da',
  storm: '#f3efe2',
  freeze: '#f7f4ee',
  moon: '#c8bb86',
};

const f = (n) => Math.round(n * 10) / 10;

export function circ(cx, cy, r) {
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`;
}

/** Colors for the toys. Hub palette by day; dimmed at night, still outlined and haloed. */
export function toyColors(variant = 'midday') {
  if (variant === 'moon') {
    return {
      ink: '#2f241a', paper: '#cfc3a2', birch: '#b3a684', oak: '#998260', sage: '#76825f', clay: '#9a6a52',
      sky: '#6f8087', ochre: '#c49d50', mule: '#857560', horse: '#63462f', soil: '#3a2e1f', dog: '#a88a5c',
      mesq: '#6b7658', mesqLit: '#8f9068', live: '#56634a', liveLit: '#7a825e', pecan: '#637150', pecanLit: '#878a63',
      hay: '#b39a58', halo: HALO.moon, lamp: '#f2c46a', night: true, water: '#2f3a3c', pumpkin: '#b87a3c', greens: '#6f8a55',
    };
  }
  const warm = variant === 'golden' || variant === 'dawn';
  return {
    ink: INK,
    paper: warm ? '#fbf0dc' : HUB.paper,
    birch: warm ? '#ecd6b2' : HUB.birch,
    oak: warm ? '#d0a672' : HUB.oak,
    sage: HUB.sage,
    clay: warm ? '#cf8661' : HUB.clay,
    sky: HUB.sky,
    ochre: HUB.ochre,
    mule: '#a8937c',
    horse: '#83583a',
    dog: '#c8a26a',
    soil: '#6a4a26',
    mesq: '#a5b085',
    mesqLit: '#d2d4a2',
    live: '#80936b',
    liveLit: '#b3bf8f',
    pecan: '#93a47a',
    pecanLit: '#c4c898',
    hay: '#e3c270',
    halo: HALO[variant] || HALO.midday,
    lamp: '#f2c46a',
    water: '#5d7784',
    pumpkin: '#dc8a3c',
    greens: '#86a765',
  };
}

export const WHEEL = { x: -4, y: -70, r: 22 };

export function wheelBody(k, r = WHEEL.r) {
  let blades = '';
  const n = 14;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const a2 = a + 0.2;
    blades += `M${f(Math.cos(a) * r * 0.3)} ${f(Math.sin(a) * r * 0.3)}L${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}L${f(Math.cos(a2) * r)} ${f(Math.sin(a2) * r)}Z`;
  }
  return `<path d="${blades}" fill="${k.paper}" stroke="${k.ink}" stroke-width="1.4" stroke-linejoin="round"/><circle r="${f(r)}" fill="none" stroke="${k.ink}" stroke-width="2.6"/><circle r="${f(r * 0.3)}" fill="none" stroke="${k.ink}" stroke-width="2"/><circle r="3.4" fill="${k.ink}"/>`;
}

function hen(k, x = 0, flip = 1, y = 0) {
  const I = k.ink;
  return `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-2 12v8M4 12v8" stroke="${k.ochre}" stroke-width="2.5" stroke-linecap="round"/>
<path d="M-14 -4L-21 -14L-16 1Z" fill="${I}"/>
<path d="M-13 1Q-15 -11 -3 -11Q5 -19 11 -11Q15 -3 11 5Q5 13 -5 11Q-14 9 -13 1Z" fill="${k.clay}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M4 -17q2 -5 4 0q2 -5 4 0" fill="${k.clay}" stroke="${I}" stroke-width="1.8"/>
<path d="M13 -12l6 2l-6 2z" fill="${k.ochre}"/><circle cx="8" cy="-11" r="1.4" fill="${I}"/>
<path d="M-5 -1q6 4 10 -2" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/></g>`;
}

function duck(k, x, flip = 1, y = 0) {
  const I = k.ink;
  return `<g transform="translate(${x} ${y}) scale(${flip} 1)">
<path d="M-15 2Q-16 -8 -4 -8Q2 -8 6 -4L8 -14Q10 -21 17 -19Q22 -17 20 -11L26 -9L20 -6Q16 -4 14 0Q16 10 2 11H-8Q-16 10 -15 2Z" fill="${k.paper}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M11 -18Q14 -22 19 -19Q17 -15 12 -13Z" fill="${k.sage}"/>
<path d="M20 -11L26 -9L20 -6Z" fill="${k.ochre}" stroke="${I}" stroke-width="1.6" stroke-linejoin="round"/>
<circle cx="16" cy="-14" r="1.4" fill="${I}"/>
<path d="M-8 -2q7 5 13 0" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/></g>`;
}

/** A rail or post: oak, a pale top edge, and two grain lines. */
function woodBar(k, x, y, w, h) {
  const r = Math.min(6, w / 2, h / 2);
  const I = k.ink;
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${k.oak}" stroke="${I}" stroke-width="3"/>
    <rect x="${f(x + 1.5)}" y="${f(y + 1.2)}" width="${f(Math.max(2, w - 3))}" height="${f(Math.max(2, h * 0.32))}" rx="${f(Math.max(1, r - 1))}" fill="#fff" opacity="0.28"/>
    <path d="M${f(x + 4)} ${f(y + h * 0.58)} H${f(x + w - 4)} M${f(x + 6)} ${f(y + h * 0.8)} H${f(x + w * 0.7)}" stroke="${I}" stroke-width="1.15" opacity="0.32" stroke-linecap="round" fill="none"/>`;
}

function railBody(k, len, vertical, mode) {
  const I = k.ink;
  const rect = (x, y, w, h) => woodBar(k, x, y, w, h);
  if (mode === 'up') {
    return vertical
      ? `${rect(-6, -len / 2, 12, len)}<path d="M0 ${f(-len / 2 + 8)}V${f(len / 2 - 8)}" stroke="${I}" stroke-width="1.4" opacity="0.4"/>`
      : `${rect(-len / 2, -6, len, 12)}<path d="M${f(-len / 2 + 8)} 0H${f(len / 2 - 8)}" stroke="${I}" stroke-width="1.4" opacity="0.4"/>`;
  }
  if (mode === 'broken') {
    const half = len * 0.42;
    const turn = vertical ? 'rotate(90)' : '';
    return `<g transform="${turn}"><g transform="translate(${f(-len / 2 + half / 2)} 4) rotate(14)">${rect(-half / 2, -6, half, 12)}</g>
<g transform="translate(${f(len / 2 - half / 2)} 7) rotate(-18)">${rect(-half / 2, -6, half, 12)}</g></g>
<circle r="12" fill="none" stroke="${k.clay}" stroke-width="3.5"/>`;
  }
  return vertical
    ? `<rect x="-6" y="${f(-len / 2)}" width="12" height="${f(len)}" rx="5" fill="none" stroke="${k.halo}" stroke-width="3" stroke-dasharray="7 6"/>`
    : `<rect x="${f(-len / 2)}" y="-6" width="${f(len)}" height="12" rx="5" fill="none" stroke="${k.halo}" stroke-width="3" stroke-dasharray="7 6"/>`;
}

/** A mesquite or pecan in winter: forked bare limbs and a few leaves hanging on, dim by moonlight. */
function bareTree(k, kind, o) {
  const I = k.ink;
  const trunk = kind === 'pecan' ? 'M0 30V-8' : 'M-2 30Q-4 14 -12 0M0 30Q2 12 12 -4';
  const limbs = kind === 'pecan'
    ? 'M0 -8L-14 -30M0 -8L12 -34M0 6L-13 -8M0 0L11 -12M-14 -30L-21 -41M-14 -30L-8 -45M12 -34L19 -46M12 -34L5 -47M-13 -8L-22 -14M11 -12L21 -18'
    : 'M-12 0L-25 -12M-12 0L-9 -19M12 -4L23 -16M12 -4L6 -22M0 18Q-1 4 2 -12M2 -12L-4 -26M2 -12L9 -27M-25 -12L-31 -16M23 -16L29 -22';
  const remnant = k.night ? '#6b685a' : '#8a8470';
  const clumps = kind === 'pecan'
    ? circ(-19, -38, 5) + circ(14, -42, 4.5) + circ(-12, -8, 4)
    : circ(-24, -12, 5) + circ(6, -22, 4.5) + circ(24, -16, 4) + circ(-4, -26, 3.6);
  const cuts = Array.from({ length: o.nicks || 0 }, (_, i) => `M${-5 + i * 2} ${16 - i * 6}l8 4`).join('');
  const nutCount = kind === 'pecan' ? Math.max(0, 3 - (o.shaken || 0)) : 0;
  const nuts = [[-12, -20], [8, -28], [16, -34]].slice(0, nutCount).map(([x, y]) => circ(x, y, 3.2)).join('');
  return `<path d="${trunk}" fill="none" stroke="${I}" stroke-width="10" stroke-linecap="round"/>
<path d="${limbs}" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${trunk}" fill="none" stroke="${k.soil}" stroke-width="5" stroke-linecap="round"/>
<path d="${limbs}" fill="none" stroke="${k.soil}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${clumps}" fill="${remnant}" stroke="${I}" stroke-width="2.2"/>
${cuts ? `<path d="${cuts}" stroke="${k.paper}" stroke-width="2.4" stroke-linecap="round"/>` : ''}
${nuts ? `<path d="${nuts}" fill="${k.oak}" stroke="${I}" stroke-width="1.8"/>` : ''}`;
}

/** Toy bodies. Each returns SVG drawn around (0, 0). */
export const T = {
  audrey(k, o = {}) {
    return audreyToy(k, o);
  },
  person(k, o = {}) {
    return personToy(k, o);
  },
  mule(k) {
    const I = k.ink;
    return `<path d="M-18 13v16M-8 14v15M12 14v15M21 13v16" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M26 -3Q34 3 31 13" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
<path d="M-24 2Q-26 -12 -8 -12H16Q28 -12 26 4L24 14H-22Z" fill="${k.mule}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-18 -6L-30 -22Q-36 -30 -44 -26L-46 -18Q-44 -12 -36 -12L-24 2Z" fill="${k.mule}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-33 -27L-38 -46L-29 -30ZM-28 -26L-26 -45L-23 -28Z" fill="${k.mule}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/>
<ellipse cx="-43" cy="-19" rx="5" ry="5.5" fill="${k.birch}"/><circle cx="-36" cy="-24" r="1.5" fill="${I}"/>
<path d="M-12 -12H16V-3H-12Z" fill="${k.clay}" stroke="${I}" stroke-width="2.5"/>
<path d="M-9 -26H13V-12H-9Z" fill="${k.oak}" stroke="${I}" stroke-width="2.6"/>
<path d="M-3 -26V-31H7V-26" fill="none" stroke="${I}" stroke-width="2.4"/><path d="M-9 -19H13" stroke="${I}" stroke-width="1.6"/>
<path d="M18 -34L12 -16" stroke="${I}" stroke-width="3" stroke-linecap="round"/><path d="M13 -38L23 -34L21 -30L11 -34Z" fill="${I}"/>`;
  },
  goat(k) {
    const I = k.ink;
    return `<path d="M-16 13v16M-6 15v15M6 15v15M15 13v16" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-22 -3l-6 -7" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="-2" cy="3" rx="22" ry="13" fill="${k.paper}" stroke="${I}" stroke-width="3"/>
<ellipse cx="-8" cy="-1" rx="9" ry="5" fill="#fff" opacity="0.33"/>
<ellipse cx="-8" cy="0" rx="7" ry="5" fill="${k.oak}" opacity="0.55"/>
<path d="M22 -18Q20 -30 12 -32M28 -18Q30 -30 24 -34" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
<path d="M13 -4Q17 -20 27 -19Q36 -17 34 -7Q32 1 24 2Z" fill="${k.paper}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M19 -13L10 -10L17 -6Z" fill="${k.birch}" stroke="${I}" stroke-width="2" stroke-linejoin="round"/>
<path d="M30 1l1 8l-5 -6z" fill="${I}"/><circle cx="27" cy="-11" r="1.6" fill="${I}"/>`;
  },
  kid(k) {
    const I = k.ink;
    return `<g transform="translate(0 8) scale(0.72)"><path d="M-14 13v18M-5 14v17M6 14v17M14 13v18" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M-20 -4l-5 -6" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="-2" cy="3" rx="19" ry="12" fill="${k.oak}" stroke="${I}" stroke-width="3.4"/>
<ellipse cx="4" cy="1" rx="7" ry="5" fill="${k.paper}" opacity="0.8"/>
<path d="M13 -5Q16 -20 26 -19Q35 -17 33 -7Q31 1 23 1Z" fill="${k.oak}" stroke="${I}" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M18 -14L9 -12L16 -8Z" fill="${k.birch}" stroke="${I}" stroke-width="2" stroke-linejoin="round"/>
<path d="M22 -19q-1 -5 3 -7M27 -18q1 -5 5 -6" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
<circle cx="27" cy="-11" r="1.9" fill="${I}"/><circle cx="31" cy="-6" r="1.4" fill="${k.clay}"/></g>`;
  },
  chickens(k, o = {}) {
    if (o.sheltered) return '';
    return `<g transform="translate(0 10)">${hen(k, -15, 1)}${hen(k, 16, -1)}</g>`;
  },
  horse(k, o = {}) {
    const I = k.ink;
    const blanket = o.blanket
      ? `<path d="M-18 -16H14Q18 -6 14 8H-18Q-22 -4 -18 -16Z" fill="${k.sky}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M-18 -4H14M-18 2H14" stroke="${k.paper}" stroke-width="2" opacity="0.8"/>`
      : '';
    return `<path d="M-20 13v16M-10 14v15M12 14v15M20 13v16" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M-20 25v4M12 25v4" stroke="${k.paper}" stroke-width="4.5"/>
<path d="M-26 -8Q-37 -4 -33 11" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
<path d="M-26 -4Q-26 -16 -12 -16H14Q24 -16 26 -6V8Q24 14 16 14H-18Q-26 14 -26 6Z" fill="${k.horse}" stroke="${I}" stroke-width="3"/>${blanket}
<path d="M14 -12L23 -33Q27 -41 35 -39L44 -29Q46 -23 40 -21L32 -23L28 -7Z" fill="${k.horse}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M17 -14L24 -35" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
<path d="M27 -39l1 -8l5 6z" fill="${k.horse}" stroke="${I}" stroke-width="2" stroke-linejoin="round"/>
<path d="M36 -36L42 -27" stroke="${k.paper}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="-32" r="1.7" fill="${k.paper}"/>`;
  },
  calf(k) {
    const I = k.ink;
    return `<path d="M-16 13v15M-6 14v14M8 14v14M16 13v15" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M-22 -4Q-30 0 -27 10" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-22 -2Q-22 -14 -8 -14H12Q22 -14 22 -2V8Q20 14 12 14H-14Q-22 14 -22 6Z" fill="${k.oak}" stroke="${I}" stroke-width="3"/>
<path d="M-12 -14Q-4 -6 -12 2Q-18 4 -21 -2Q-22 -12 -12 -14Z" fill="${k.paper}" opacity="0.9"/>
<path d="M22 -20Q10 -29 5 -22M30 -21Q42 -31 47 -22" fill="none" stroke="${I}" stroke-width="6.5" stroke-linecap="round"/>
<path d="M22 -20Q10 -29 5 -22M30 -21Q42 -31 47 -22" fill="none" stroke="${k.paper}" stroke-width="3" stroke-linecap="round"/>
<path d="M16 -10Q20 -22 30 -20Q36 -18 35 -8Q33 0 26 0Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="33" cy="-5" rx="5" ry="4.5" fill="${k.birch}"/><circle cx="27" cy="-13" r="1.6" fill="${I}"/>`;
  },
  dog(k) {
    const I = k.ink;
    return `<path d="M-14 12v17M14 16v13M-4 16v13" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M-20 4Q-32 -2 -30 -14" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M-20 4Q-32 -2 -30 -14" fill="none" stroke="${k.dog}" stroke-width="3" stroke-linecap="round"/>
<path d="M-20 18Q-24 2 -12 -4H6Q18 -6 20 6L18 20Q6 24 -8 22Q-18 22 -20 18Z" fill="${k.dog}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-6 -2q4 6 10 2M-12 6q4 5 9 1" fill="none" stroke="${I}" stroke-width="1.6" opacity="0.5"/>
<path d="M8 -6Q6 -24 18 -26Q30 -27 30 -14Q30 -4 20 -2Z" fill="${k.dog}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M12 -22Q4 -22 5 -10Q9 -12 12 -16Z" fill="${k.oak}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/>
<ellipse cx="29" cy="-13" rx="4" ry="3.4" fill="${I}"/><circle cx="21" cy="-18" r="1.7" fill="${I}"/>
<path d="M22 -5q3 4 7 1" fill="none" stroke="${I}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M4 -4H18" stroke="${k.clay}" stroke-width="3.4" stroke-linecap="round"/>`;
  },
  ducks(k) {
    return `<g transform="translate(0 10)">${duck(k, -18, 1)}${duck(k, 16, 1, 4)}</g>`;
  },
  tree(k, o = {}) {
    const I = k.ink;
    const kind = o.kind || 'mesquite';
    const side = o.side || -1;
    const nicks = o.nicks || 0;
    let trunk;
    let crown;
    let fill;
    let litC;
    if (kind === 'oak') {
      trunk = 'M-3 30Q-2 12 -12 -4M3 30Q4 12 14 -6';
      crown = [[-26, -16, 15], [-10, -28, 17], [10, -30, 17], [26, -18, 15], [-16, -8, 13], [16, -6, 13], [0, -16, 16]];
      fill = k.live;
      litC = k.liveLit;
    } else if (kind === 'pecan') {
      trunk = 'M0 30V-10M0 4L-9 -8M0 -2L8 -14';
      crown = [[-14, -30, 14], [0, -44, 15], [14, -30, 14], [-11, -14, 12], [11, -14, 12], [0, -26, 15]];
      fill = k.pecan;
      litC = k.pecanLit;
    } else {
      trunk = 'M-3 30Q-6 12 -14 -2M-1 30Q2 10 12 -6M0 20Q-2 6 1 -10';
      crown = [[-24, -12, 11], [-10, -20, 12], [6, -22, 12], [20, -14, 11], [-16, -4, 9], [12, -4, 9], [-2, -12, 11]];
      fill = k.mesq;
      litC = k.mesqLit;
    }
    if (o.season === 'fall') {
      fill = kind === 'pecan' ? '#b9a25a' : kind === 'mesquite' ? '#b7a868' : fill;
      litC = kind === 'pecan' ? '#e2c77a' : litC;
    }
    if (o.season === 'winter' && kind !== 'oak') return bareTree(k, kind, o);
    const d = crown.map(([x, y, r]) => circ(x, y, r)).join('');
    const lit = crown.filter(([, y]) => y < -8).map(([x, y, r]) => circ(x + side * r * 0.3, y - r * 0.3, r * 0.55)).join('');
    const cuts = Array.from({ length: nicks }, (_, i) => `M${-5 + i * 2} ${16 - i * 6}l8 4`).join('');
    const nutCount = kind === 'pecan' ? Math.max(0, 3 - (o.shaken || 0)) : 0;
    const nuts = [[-12, -22], [8, -36], [14, -20]].slice(0, nutCount).map(([x, y]) => circ(x, y, 3.4)).join('');
    const fallen = kind === 'pecan' && o.harvest
      ? `<path d="${circ(-16, 30, 3)}${circ(-8, 32, 3)}${circ(12, 31, 3)}${circ(20, 29, 3)}" fill="${k.oak}" stroke="${I}" stroke-width="1.6"/>`
      : '';
    return `<path d="${trunk}" fill="none" stroke="${I}" stroke-width="${kind === 'oak' ? 11 : 9}" stroke-linecap="round"/>
<path d="${trunk}" fill="none" stroke="${k.soil}" stroke-width="${kind === 'oak' ? 6 : 4.5}" stroke-linecap="round"/>
<path d="${d}" fill="${I}" stroke="${I}" stroke-width="6"/><path d="${d}" fill="${fill}"/>
<path d="${lit}" fill="${litC}" opacity="0.8"/>
${cuts ? `<path d="${cuts}" stroke="${k.paper}" stroke-width="2.4" stroke-linecap="round"/>` : ''}
${nuts ? `<path d="${nuts}" fill="${k.oak}" stroke="${I}" stroke-width="1.8"/>` : ''}${fallen}`;
  },
  rocks(k, o = {}) {
    const I = k.ink;
    const dug = o.dug || 0;
    const top = dug >= 2 ? '' : 'M-12 10V-1Q-12 -5 -8 -5H9Q13 -5 13 -1V10Z';
    return `<path d="M-23 29V13Q-23 9 -19 9H-1Q3 9 3 13V29ZM1 29V17Q1 13 5 13H20Q24 13 24 17V29Z${top}" fill="${k.birch}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-19 12H-1M5 16H20${dug >= 2 ? '' : 'M-8 -2H9'}" stroke="${k.paper}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-20 21H-2M4 23H21${dug >= 2 ? '' : 'M-9 4H10'}" stroke="${k.oak}" stroke-width="1.8" stroke-linecap="round"/>
${dug === 1 ? `<path d="M16 2l6 -6M19 6l7 -3" stroke="${I}" stroke-width="2" stroke-linecap="round"/>` : ''}`;
  },
  coop(k, o = {}) {
    const I = k.ink;
    const peek = o.sheltered
      ? `<circle cx="0" cy="10" r="5" fill="${k.clay}" stroke="${I}" stroke-width="2"/><path d="M4 10l4 1l-4 2z" fill="${k.ochre}"/>`
      : '';
    const run = o.run
      ? `<path d="M-40 30V12M-28 30V12M28 30V12M40 30V12M-44 16H-24M24 16H44M-44 25H-24M24 25H44" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-40 12H-28M28 12H40" stroke="${k.oak}" stroke-width="2"/>`
      : '';
    return `${run}<path d="M-19 30V17M19 30V17" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M8 18L24 30" stroke="${I}" stroke-width="6" stroke-linecap="round"/><path d="M8 18L24 30" stroke="${k.oak}" stroke-width="2.5" stroke-linecap="round"/>
<path d="M-25 -2H25V18H-25Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-12 -2V18M12 -2V18" stroke="${I}" stroke-width="1.5" opacity="0.45"/>
<path d="M-6 18V6Q0 1 6 6V18Z" fill="${I}"/>${peek}
<path d="M-31 0L0 -21L31 0Z" fill="${k.clay}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`;
  },
  well(k, o = {}) {
    const I = k.ink;
    const crank = o.level > 1 ? `<path d="M18 -17H27V-8" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="-8" r="2.4" fill="${k.oak}" stroke="${I}" stroke-width="1.6"/>` : '';
    return `<path d="M-18 8V-24M18 8V-24" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M-18 8V-24M18 8V-24" stroke="${k.oak}" stroke-width="3" stroke-linecap="round"/>
<path d="M-26 -22L0 -38L26 -22Z" fill="${k.clay}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M0 -24V-6" stroke="${I}" stroke-width="1.6"/><path d="M-4 -7H4L3 1H-3Z" fill="${k.oak}" stroke="${I}" stroke-width="2"/>${crank}
<ellipse cx="0" cy="7" rx="24" ry="8" fill="${k.water}"/>
<path d="M-24 7V24Q0 34 24 24V7Q0 17 -24 7Z" fill="${k.birch}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-24 16Q0 25 24 16M-12 12V21M10 13V22M-2 21V30" fill="none" stroke="${k.oak}" stroke-width="1.8"/>
<ellipse cx="0" cy="7" rx="24" ry="8" fill="none" stroke="${I}" stroke-width="3"/>`;
  },
  garden(k, o = {}) {
    const I = k.ink;
    const beds = o.beds && o.beds.length ? o.beds : [{ crop: null, stage: 0 }, { crop: null, stage: 0 }];
    const n = beds.length;
    const w = n > 4 ? 13 : n > 3 ? 15 : 18;
    const gap = 3;
    const x0 = -((n * w + (n - 1) * gap) / 2);
    let soil = '';
    let wet = '';
    let plants = '';
    beds.forEach((bed, i) => {
      const x = x0 + i * (w + gap);
      const row = `M${f(x)} 10h${w}v18h${-w}z`;
      if (bed.watered) wet += row;
      else soil += row;
      const cx = x + w / 2;
      if (!bed.crop) return;
      if (bed.stage === 1) {
        plants += `<path d="M${f(cx - 4)} 12q4 -4 8 0" fill="none" stroke="${k.oak}" stroke-width="2.6" stroke-linecap="round"/>`;
      } else if (bed.stage === 2) {
        plants += `<path d="M${f(cx)} 12v-9m0 3q-5 -5 -7 -2m7 2q5 -5 7 -2" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/><path d="M${f(cx)} 12v-9m0 3q-5 -5 -7 -2m7 2q5 -5 7 -2" fill="none" stroke="${k.sage}" stroke-width="2.2" stroke-linecap="round"/>`;
      } else if (bed.crop === 'pumpkin') {
        plants += `<path d="M${f(cx - 6)} 10q6 -6 12 0" fill="none" stroke="${k.sage}" stroke-width="2.4"/><ellipse cx="${f(cx)}" cy="14" rx="${f(w * 0.46)}" ry="8" fill="${k.pumpkin}" stroke="${I}" stroke-width="2.6"/><path d="M${f(cx)} 7v-4" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/><path d="M${f(cx - 3)} 8q-1 6 0 12M${f(cx + 3)} 8q1 6 0 12" fill="none" stroke="${I}" stroke-width="1.2" opacity="0.5"/>`;
      } else {
        plants += `<path d="${circ(cx - 4, 6, 5)}${circ(cx + 4, 6, 5)}${circ(cx, 1, 6)}" fill="${k.greens}" stroke="${I}" stroke-width="2.4"/>`;
      }
    });
    return `${soil ? `<path d="${soil}" fill="${k.soil}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>` : ''}
${wet ? `<path d="${wet}" fill="#3e2c18" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>` : ''}${plants}`;
  },
  wagon(k, o = {}) {
    const I = k.ink;
    const wheel = (x) => `<g transform="translate(${x} 18)"><circle r="11" fill="${k.birch}" stroke="${I}" stroke-width="3.2"/><circle r="7.5" fill="none" stroke="${I}" stroke-width="1.4" opacity="0.45"/><path d="M-9 0H9M0 -9V9M-6 -6L6 6M-6 6L6 -6" stroke="${I}" stroke-width="1.8"/><circle r="3.2" fill="${k.oak}" stroke="${I}" stroke-width="1.8"/><circle cx="-3" cy="-3" r="2" fill="#fff" opacity="0.45"/></g>`;
    const load = o.loaded ? `<path d="M-22 -6V-16H-8V-6ZM-4 -6V-22H8V-6ZM12 -6V-14H24V-6Z" fill="${k.paper}" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/>` : '';
    return `<path d="M30 8L44 14" stroke="${I}" stroke-width="4" stroke-linecap="round"/>${load}
<path d="M-32 -6H32L28 12H-28Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-28 -4 H26 L24 2 H-26 Z" fill="#fff" opacity="0.22"/>
<path d="M-26 2 H26 M-24 7 H22" stroke="${I}" stroke-width="1.2" opacity="0.28" stroke-linecap="round"/>${wheel(-18)}${wheel(18)}`;
  },
  bucket(k, o = {}) {
    const I = k.ink;
    const ice = o.ice ? `<path d="M-30 30L-18 22L-4 28L10 20L26 27" fill="none" stroke="${k.paper}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const level = o.fill ? 4 - Math.min(1, o.fill) * 3 : 4;
    return `${ice}<path d="M-13 4Q0 -16 13 4" fill="none" stroke="${I}" stroke-width="2.5"/>
<path d="M-12 4H12L9 26H-9Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-11 10H11M-10 20H10" stroke="${I}" stroke-width="2"/>
<ellipse cx="0" cy="${level}" rx="12" ry="3.4" fill="${k.sky}" stroke="${I}" stroke-width="2.4"/>`;
  },
  barn(k, o = {}) {
    const I = k.ink;
    const open = o.open || o.level > 1;
    const loft = o.level > 1
      ? `<path d="M-7 -17H7V-6H-7Z" fill="${k.hay}" stroke="${I}" stroke-width="2.4"/><path d="M-5 -9h10M-4 -13h8" stroke="${k.ochre}" stroke-width="1.6"/>`
      : `<path d="M-7 -17H7V-6H-7Z" fill="${k.night ? k.lamp : I}" stroke="${I}" stroke-width="2.4"/>`;
    const peeks = (o.inside || []).slice(0, 3).map((id, i) => {
      const x = -6 + i * 6;
      const color = id === 'horse' ? k.horse : id === 'calf' ? k.oak : k.paper;
      return `<circle cx="${x}" cy="${14 + (i % 2) * 3}" r="4.5" fill="${color}" stroke="${I}" stroke-width="1.8"/>`;
    }).join('');
    const door = open
      ? `<path d="M-12 30V4H12V30Z" fill="${k.night ? k.lamp : I}" stroke="${I}" stroke-width="3"/>${peeks}<path d="M-12 4L-22 8V30L-12 30Z" fill="${k.oak}" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/>`
      : `<path d="M-12 30V4H12V30Z" fill="${k.oak}" stroke="${I}" stroke-width="3"/><path d="M-12 4L12 30M12 4L-12 30" stroke="${I}" stroke-width="2"/>`;
    return `<path d="M-36 30V-6H36V30Z" fill="${k.clay}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-24 -6V30M-12 -6V4M12 -6V4M24 -6V30" stroke="${I}" stroke-width="1.4" opacity="0.35"/>
<path d="M-36 30V17H36V30Z" fill="${k.birch}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-26 17V23M-6 23V30M14 17V23M28 23V30M-36 23H36" stroke="${k.oak}" stroke-width="1.8"/>
<path d="M-44 -2L0 -35L44 -2Z" fill="${k.sky}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-30 -8 L-4 -28 L8 -16" fill="#fff" opacity="0.28"/>
<path d="M-30 -12L-2 -32M-16 -4L6 -30" stroke="${k.paper}" stroke-width="1.8" opacity="0.5" stroke-linecap="round"/>
${loft}${door}`;
  },
  windmill(k, o = {}) {
    const I = k.ink;
    const water = o.ice ? k.paper : k.water;
    const tank = o.level > 1
      ? `<path d="M14 18V30Q30 35 46 30V18" fill="${k.sky}" stroke="${I}" stroke-width="2.6"/><ellipse cx="30" cy="18" rx="16" ry="5" fill="${o.full ? water : k.soil}" stroke="${I}" stroke-width="2.6"/>${o.ice ? `<path d="M20 17l6 2l5 -3l6 2" fill="none" stroke="${k.sky}" stroke-width="1.6"/>` : ''}<path d="M4 -6Q12 -4 16 12" fill="none" stroke="${I}" stroke-width="2.2"/>`
      : `<path d="M8 26H24V30H8Z" fill="${k.oak}" stroke="${I}" stroke-width="2.2"/>`;
    const wheel = o.liveWheel ? '' : `<g transform="translate(${WHEEL.x} ${WHEEL.y})">${wheelBody(k)}</g>`;
    return `${tank}<path d="M-16 30L-5 -58M16 30L5 -58" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M-13.5 18L12.5 -2M13.5 18L-12.5 -2M-11 -2L9.5 -22M11 -2L-9.5 -22M-8.5 -22L7 -42M8.5 -22L-7 -42M-14.5 18H14.5M-11.5 -2H11.5M-8.5 -22H8.5M-6 -42H6" fill="none" stroke="${I}" stroke-width="1.8"/>
<path d="M-9 -58H9" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M4 -70H30" stroke="${I}" stroke-width="3"/><path d="M24 -79H42V-62H24Z" fill="${k.oak}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/>
<rect x="-5" y="-74" width="13" height="9" rx="2" fill="${k.oak}" stroke="${I}" stroke-width="2.4"/>${wheel}`;
  },
  bridge(k, o = {}) {
    const I = k.ink;
    if (o.log) {
      const cut = o.cut || 0;
      const kerf = cut ? `<path d="M2 ${f(-12 + (6 - cut) * 0)}V${f(-12 + cut * 4)}" stroke="${I}" stroke-width="3" stroke-linecap="round"/>` : '';
      return `<path d="M-42 10Q-44 -4 -38 -12H38Q44 -4 42 10Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="-40" cy="-1" rx="6" ry="11" fill="${k.birch}" stroke="${I}" stroke-width="2.6"/><ellipse cx="-40" cy="-1" rx="2.5" ry="5" fill="none" stroke="${k.oak}" stroke-width="1.6"/>
<path d="M-28 -6H-6M10 2H30M-20 4H-4" stroke="${I}" stroke-width="1.4" opacity="0.45"/>
<path d="M22 -12L30 -22M26 -12L36 -20" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${kerf}`;
    }
    return `<path d="M-44 14Q0 -18 44 14" fill="none" stroke="${I}" stroke-width="12" stroke-linecap="round"/>
<path d="M-44 14Q0 -18 44 14" fill="none" stroke="${k.oak}" stroke-width="7" stroke-linecap="round"/>
<path d="M-30 5v-16M-12 -2v-17M8 -3v-17M26 3v-16" stroke="${I}" stroke-width="3.4" stroke-linecap="round"/>
<path d="M-34 -9Q0 -32 34 -9" fill="none" stroke="${I}" stroke-width="3.4" stroke-linecap="round"/>
<path d="M-40 18V28M40 18V28" stroke="${I}" stroke-width="5" stroke-linecap="round"/>`;
  },
  hive(k, o = {}) {
    const I = k.ink;
    const honey = o.honey ? `<path d="M-4 -2h8v8a4 4 0 0 1 -8 0z" fill="${k.ochre}" stroke="${I}" stroke-width="2"/>` : '';
    return `<path d="M-14 30V18M14 30V18" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
<path d="M-20 18H20V4H-20Z" fill="${k.paper}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-18 4H18V-10H-18Z" fill="${k.birch}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-22 -10H22L18 -18H-18Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-6 18V14H6V18" fill="${I}"/>${honey}
<path d="M26 -20q3 -3 6 0M20 -28q3 -3 6 0" fill="none" stroke="${I}" stroke-width="1.8" stroke-linecap="round"/>
<ellipse cx="29" cy="-17" rx="3" ry="2" fill="${k.ochre}" stroke="${I}" stroke-width="1.2"/>`;
  },
  bench(k, o = {}) {
    const I = k.ink;
    const legs = `<path d="M-52 30V8M52 30V8M-46 30V14M46 30V14" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`;
    const seat = `<path d="M-64 4H66V11H-64Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M-58 5 H58" stroke="#fff" stroke-width="1.6" opacity="0.35" stroke-linecap="round"/><path d="M-54 8 H40" stroke="${I}" stroke-width="1.1" opacity="0.28" stroke-linecap="round"/>`;
    const back = `<path d="M-60 -16H62V-8H-60ZM-60 -3H62V1H-60Z" fill="${k.oak}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M-54 -16V4M54 -16V4" stroke="${I}" stroke-width="3.4" stroke-linecap="round"/>`;
    if (!o.sitting) return `${legs}${seat}${back}`;
    // Evenings: Mommy and Audrey sit side by side, their laps on the seat and their boots hanging in front.
    // The pegs are scaled to the seat. Audrey takes the right-hand seat, the side the evening card never covers.
    // The evening after the whole year, Daddy stands just behind her.
    const sitter = (who, x, layer) => `<g transform="translate(${x} 0) scale(0.7)">${who === 'audrey' ? audreyToy(k, { pose: 'sit', layer }) : personToy(k, { who, pose: 'sit', layer })}</g>`;
    const behind = o.family ? `<g transform="translate(34 2) scale(0.82)">${personToy(k, { who: 'daddy' })}</g>` : '';
    return `${behind}${back}${sitter('mommy', -32, 'upper')}${sitter('audrey', 20, 'upper')}${legs}${seat}${sitter('mommy', -32, 'lower')}${sitter('audrey', 20, 'lower')}`;
  },
  /** A market stall under an awning, or a fair table under bunting, with a friend behind it. */
  stall(k, o = {}) {
    const I = k.ink;
    const fair = o.fair;
    const posts = `<path d="M-36 30V-62M36 30V-62" stroke="${I}" stroke-width="6" stroke-linecap="round"/><path d="M-36 30V-62M36 30V-62" stroke="${k.oak}" stroke-width="2.6" stroke-linecap="round"/>`;
    let roof;
    if (fair) {
      const flags = [-30, -18, -6, 6, 18].map((x, i) => `<path d="M${x} ${-60 + (i === 0 || i === 4 ? 1 : 3)}H${x + 12}L${x + 6} ${-50 + (i === 0 || i === 4 ? 1 : 3)}Z" fill="${[k.clay, k.ochre, k.sky, k.sage, k.clay][i]}" stroke="${I}" stroke-width="1.8" stroke-linejoin="round"/>`).join('');
      roof = `<path d="M-36 -61Q0 -54 36 -61" fill="none" stroke="${I}" stroke-width="2"/>${flags}`;
    } else {
      const stripes = [-38, -22, -6, 10, 26].map((x) => `<path d="M${x} -70H${x + 8}V-60H${x}Z" fill="${k.paper}"/>`).join('');
      const scallops = Array.from({ length: 6 }, (_, i) => `M${-42 + i * 14} -60a7 5 0 0 0 14 0`).join('');
      roof = `<path d="M-42 -70H42V-60H-42Z" fill="${k.sky}"/>${stripes}<path d="${scallops}" fill="${k.sky}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-42 -70H42V-60H-42Z" fill="none" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/>`;
    }
    const keeper = o.who ? `<g transform="translate(0 8) scale(0.62)">${personToy(k, { who: o.who, ribbon: o.ribbon })}</g>` : '';
    const goods = fair
      ? `<ellipse cx="-20" cy="-4" rx="11" ry="8" fill="${k.pumpkin}" stroke="${I}" stroke-width="2.4"/><path d="M-20 -12V-16" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/><path d="M14 -10H26L25 1H15Z" fill="${k.ochre}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 -12H27" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M-30 -6H-10L-12 2H-28Z" fill="${k.oak}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/><path d="${circ(-24, -8, 4)}${circ(-16, -9, 4)}" fill="${k.greens}" stroke="${I}" stroke-width="1.8"/><path d="${circ(16, -3, 3.4)}${circ(23, -3, 3.4)}" fill="${k.paper}" stroke="${I}" stroke-width="1.8"/>`;
    return `${posts}${roof}${keeper}${goods}<path d="M-38 2H38V9H-38Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-35 9H35V21H-35Z" fill="${k.birch}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-32 21V30M32 21V30" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`;
  },
  /** The big log with the long saw across it: Audrey holds one handle, Daddy the other. */
  sawing(k, o = {}) {
    const I = k.ink;
    const log = `<path d="M-42 30Q-44 16 -38 8H38Q44 16 42 30Z" fill="${k.oak}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="-40" cy="19" rx="6" ry="11" fill="${k.birch}" stroke="${I}" stroke-width="2.6"/><ellipse cx="-40" cy="19" rx="2.5" ry="5" fill="none" stroke="${k.oak}" stroke-width="1.6"/>
<path d="M-28 16H-6M10 23H30M-20 25H-4" stroke="${I}" stroke-width="1.4" opacity="0.45"/>`;
    // A straight blade tipped a little, from Audrey's handle (low) to Daddy's (high), teeth along its lower edge.
    const edge = (x) => 7 - ((x + 53) * 5) / 105;
    let teeth = `M-50 ${f(edge(-50))}`;
    for (let x = -50; x < 47; x += 6) teeth += `L${x + 3} ${f(edge(x + 3) + 3.2)}L${x + 6} ${f(edge(x + 6))}`;
    const saw = `<path d="M-53 1L52 -4V2L-53 7Z" fill="${k.paper}" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="${teeth}" fill="${k.paper}" stroke="${I}" stroke-width="1.4" stroke-linejoin="round"/>
<rect x="-57" y="-7" width="7" height="18" rx="3.5" fill="${k.oak}" stroke="${I}" stroke-width="2.4"/>
<rect x="49.5" y="-17" width="7" height="18" rx="3.5" fill="${k.oak}" stroke="${I}" stroke-width="2.4"/>`;
    return `${log}${saw}<g transform="translate(-62 8) scale(0.68)">${audreyToy(k, { badges: o.badges })}</g><g transform="translate(66 8) scale(0.68)">${personToy(k, { who: 'daddy' })}</g>`;
  },
  woodpile(k, o = {}) {
    const I = k.ink;
    const n = Math.max(0, Math.min(12, o.stacked || 0));
    let logs = '';
    let rings = '';
    for (let i = 0; i < n; i += 1) {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const x = -15 + col * 10 + (row % 2) * 3;
      const y = 22 - row * 9;
      logs += circ(x, y, 5);
      rings += circ(x, y, 2);
    }
    return `<path d="M-28 30V-12M28 30V-12" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
<path d="M-32 -12L0 -24L32 -12" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-26 29H26" stroke="${I}" stroke-width="3"/>
${logs ? `<path d="${logs}" fill="${k.oak}" stroke="${I}" stroke-width="2.2"/><path d="${rings}" fill="none" stroke="${k.soil}" stroke-width="1.2"/>` : ''}`;
  },
  hay(k, o = {}) {
    const I = k.ink;
    const bales = Math.max(0, Math.min(3, o.bales || 0));
    let grass = '';
    for (let i = 0; i < 11; i += 1) {
      const x = -34 + i * 6.8;
      const h = 16 + ((i * 7) % 5) * 3;
      grass += `M${f(x)} 28q2 ${-h * 0.6} ${f(4 - (i % 3) * 2)} ${-h}`;
    }
    let roll = '';
    for (let i = 0; i < bales; i += 1) {
      const x = -22 + i * 20;
      roll += `<g transform="translate(${x} 18)"><circle r="10" fill="${k.hay}" stroke="${I}" stroke-width="2.6"/><circle r="5" fill="none" stroke="${k.ochre}" stroke-width="1.6"/></g>`;
    }
    return `<path d="${grass}" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
<path d="${grass}" fill="none" stroke="${k.hay}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-38 28H38" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${roll}`;
  },
  post(k) {
    const I = k.ink;
    return `<rect x="-6" y="-22" width="12" height="52" rx="3" fill="${k.oak}" stroke="${I}" stroke-width="3"/>
<circle cy="-30" r="9" fill="${k.ochre}" stroke="${I}" stroke-width="3"/>`;
  },
  rail(k, o = {}) {
    return railBody(k, o.len || 80, Boolean(o.vertical), o.mode || 'up');
  },
  fencePost(k) {
    return woodBar(k, -5, -20, 10, 34);
  },
  lantern(k) {
    const I = k.ink;
    return `<path d="M-6 -14Q0 -22 6 -14" fill="none" stroke="${I}" stroke-width="2.4"/><path d="M-8 -12H8L6 10H-6Z" fill="${k.lamp}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-10 10H10" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`;
  },
};

const HALO_STYLE = '.tk-halo *{fill:currentColor!important;stroke:currentColor!important;stroke-width:5.5px!important;stroke-linejoin:round;stroke-dasharray:none!important;opacity:1!important}.tk-halo [fill="none"]{fill:none!important}.tk-halo .tg-peg{display:none!important}';

const BOX = {
  windmill: '-48 -98 96 134',
  audrey: '-42 -72 84 112',
  person: '-48 -88 96 128',
  garden: '-44 -22 88 56',
  barn: '-50 -42 100 78',
  well: '-34 -44 68 80',
  goat: '-34 -40 74 72',
  kid: '-30 -30 64 64',
  tree: '-44 -64 88 98',
  mule: '-52 -50 90 84',
  dog: '-36 -32 72 66',
  ducks: '-40 -22 80 50',
  hive: '-28 -34 64 68',
  bench: '-78 -78 160 118',
  woodpile: '-36 -30 72 64',
  bridge: '-50 -26 100 60',
  hay: '-42 -20 84 52',
  coop: '-46 -26 92 62',
  horse: '-40 -50 90 84',
};

/** A single toy as its own small SVG (cards, the tray, the almanac). */
export function toySvg(kind, { variant = 'midday', size = 96, ...o } = {}) {
  const k = toyColors(variant);
  const body = T[kind](k, o);
  const box = o.box || BOX[kind] || '-50 -50 100 84';
  return `<svg viewBox="${box}" width="${size}" height="${size}" aria-hidden="true"><style>${HALO_STYLE}</style><g class="tk-halo" color="${k.halo}">${body}</g>${body}</svg>`;
}

export { HALO_STYLE };
