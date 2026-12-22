/** Picture icons for buttons, chips, and cards: walnut on paper, like the hub. */

import { toySvg } from './toys.js';

const I = '#5E4632';

function svg(body, box = '0 0 64 64') {
  return `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
}

const ICONS = {
  wood: svg(`<rect x="12" y="26" width="40" height="16" rx="8" fill="#C9A77C" stroke="${I}" stroke-width="3"/><ellipse cx="46" cy="34" rx="5" ry="7" fill="#E6D5B8" stroke="${I}" stroke-width="2.4"/><path d="M18 31 H38 M18 37 H34" stroke="${I}" stroke-width="2" stroke-linecap="round"/>`),
  logs: svg(`<g fill="#C9A77C" stroke="${I}" stroke-width="3"><circle cx="22" cy="42" r="9"/><circle cx="42" cy="42" r="9"/><circle cx="32" cy="26" r="9"/></g><g fill="none" stroke="#6a4a26" stroke-width="1.6"><circle cx="22" cy="42" r="3.5"/><circle cx="42" cy="42" r="3.5"/><circle cx="32" cy="26" r="3.5"/></g>`),
  beam: svg(`<path d="M8 28 H56 V40 H8 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M14 34 H50" stroke="${I}" stroke-width="1.6" opacity="0.5"/>`),
  stick: svg(`<path d="M12 48 L50 16" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M12 48 L50 16" stroke="#C9A77C" stroke-width="4" stroke-linecap="round"/><path d="M34 30 L42 36" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  water: svg(`<path d="M32 8 C32 8 14 30 14 40 a18 18 0 0 0 36 0 C50 30 32 8 32 8Z" fill="#93AAB7" stroke="${I}" stroke-width="3"/><path d="M24 40 a8 8 0 0 0 8 8" fill="none" stroke="#F5EFE4" stroke-width="3" stroke-linecap="round"/>`),
  rock: svg(`<path d="M10 46 V32 Q10 28 14 28 H50 Q54 28 54 32 V46Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M20 28 V20 Q20 16 24 16 H40 Q44 16 44 20 V28" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M16 34 H48" stroke="#F5EFE4" stroke-width="2.4" stroke-linecap="round"/>`),
  eggs: svg(`<ellipse cx="24" cy="36" rx="10" ry="14" fill="#F5EFE4" stroke="${I}" stroke-width="3"/><ellipse cx="40" cy="34" rx="10" ry="14" fill="#F5EFE4" stroke="${I}" stroke-width="3"/>`),
  milk: svg(`<path d="M24 10 H40 L44 24 V54 H20 V24 Z" fill="#F5EFE4" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="28" width="20" height="16" fill="#E6D5B8"/>`),
  pecans: svg(`<path d="M12 30 Q24 14 36 30 Q24 48 12 30Z" fill="#C9A77C" stroke="${I}" stroke-width="3"/><path d="M28 36 Q40 20 52 36 Q40 54 28 36Z" fill="#b98f5e" stroke="${I}" stroke-width="3"/><path d="M24 20 V40 M40 26 V46" stroke="${I}" stroke-width="2"/>`),
  seeds: svg(`<path d="M16 24 H48 L44 54 H20 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M16 24 Q32 14 48 24" fill="none" stroke="${I}" stroke-width="3"/><g fill="#9DB08F" stroke="${I}" stroke-width="2"><ellipse cx="27" cy="38" rx="4" ry="6"/><ellipse cx="37" cy="42" rx="4" ry="6"/></g>`),
  hay: svg(`<circle cx="32" cy="36" r="18" fill="#e3c270" stroke="${I}" stroke-width="3"/><circle cx="32" cy="36" r="9" fill="none" stroke="#D4A857" stroke-width="2.4"/><circle cx="32" cy="36" r="3" fill="#D4A857"/>`),
  loft: svg(`<path d="M8 30 H56 V56 H8 Z" fill="#C98A6A" stroke="${I}" stroke-width="3"/><path d="M8 30 L32 10 L56 30" fill="#93AAB7" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="22" width="16" height="12" fill="#e3c270" stroke="${I}" stroke-width="2.4"/><circle cx="32" cy="46" r="7" fill="#e3c270" stroke="${I}" stroke-width="2.4"/>`),
  honey: svg(`<path d="M20 20 H44 V50 Q44 56 38 56 H26 Q20 56 20 50 Z" fill="#D4A857" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M18 14 H46 V22 H18 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M26 32 H38" stroke="#F5EFE4" stroke-width="3" stroke-linecap="round"/>`),
  greens: svg(`<g fill="#86a765" stroke="${I}" stroke-width="3"><circle cx="24" cy="30" r="11"/><circle cx="40" cy="30" r="11"/><circle cx="32" cy="22" r="11"/></g><path d="M32 36 V54" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  pumpkins: svg(`<ellipse cx="32" cy="38" rx="22" ry="16" fill="#dc8a3c" stroke="${I}" stroke-width="3"/><path d="M26 24 Q22 38 26 52 M38 24 Q42 38 38 52" fill="none" stroke="${I}" stroke-width="2" opacity="0.5"/><path d="M32 22 V14 Q36 10 40 12" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  saw: svg(`<path d="M8 40 H40 L48 28 H16 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M40 36 H58" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M12 40 l3 4 l3 -4 l3 4 l3 -4 l3 4 l3 -4 l3 4 l3 -4" fill="none" stroke="${I}" stroke-width="1.6"/>`),
  crosscut: svg(`<path d="M10 34 Q32 44 54 34 V28 H10 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M6 20 V40 M58 20 V40" stroke="${I}" stroke-width="6" stroke-linecap="round"/><path d="M6 20 V40 M58 20 V40" stroke="#C9A77C" stroke-width="2.6" stroke-linecap="round"/>`),
  wheelbarrow: svg(`<path d="M14 24 H48 L42 40 H20 Z" fill="#9DB08F" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="48" r="7" fill="#E6D5B8" stroke="${I}" stroke-width="3"/><path d="M42 40 L46 48 M20 40 L16 52 M14 24 L6 20" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  lantern: svg(`<path d="M24 14 Q32 6 40 14" fill="none" stroke="${I}" stroke-width="3"/><path d="M22 16 H42 L40 46 H24 Z" fill="#f2c46a" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M18 48 H46" stroke="${I}" stroke-width="4" stroke-linecap="round"/><path d="M32 24 V38" stroke="#fff6d8" stroke-width="4" stroke-linecap="round"/>`),
  hammer: svg(`<rect x="28" y="26" width="8" height="30" rx="2" fill="#C9A77C" stroke="${I}" stroke-width="3"/><rect x="14" y="12" width="36" height="16" rx="4" fill="${I}"/>`),
  blanket: svg(`<path d="M10 16 H54 V48 Q32 56 10 48 Z" fill="#93AAB7" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M10 28 H54 M10 38 H54" stroke="#F5EFE4" stroke-width="3"/>`),
  ice: svg(`<path d="M8 40 Q32 30 56 40 V50 H8 Z" fill="#dfe8ec" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M20 38 L26 44 L32 36 L38 42" fill="none" stroke="#93AAB7" stroke-width="2.4"/><path d="M40 8 L46 30" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M34 12 Q42 4 52 10" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>`),
  sun: svg(`<circle cx="32" cy="32" r="13" fill="#D4A857" stroke="${I}" stroke-width="3"/><path d="M32 8 V13 M32 51 V56 M8 32 H13 M51 32 H56 M15 15 L19 19 M45 45 L49 49 M15 49 L19 45 M45 19 L49 15" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  moon: svg(`<path d="M40 10 A22 22 0 1 0 54 44 A17 17 0 1 1 40 10Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle cx="16" cy="16" r="2" fill="${I}"/><circle cx="24" cy="8" r="1.5" fill="${I}"/>`),
  speaker: svg(`<path d="M12 24 H24 L38 12 V52 L24 40 H12 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M45 24 Q51 32 45 40 M50 18 Q60 32 50 46" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`),
  hat: svg(`<ellipse cx="32" cy="40" rx="24" ry="8" fill="#C9A77C" stroke="${I}" stroke-width="3"/><path d="M18 38 H46 V24 Q32 18 18 24 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><rect x="18" y="33" width="28" height="4" fill="${I}"/><circle cx="26" cy="35" r="2" fill="#D4A857"/><circle cx="32" cy="35" r="2" fill="#D4A857"/><circle cx="38" cy="35" r="2" fill="#D4A857"/>`),
  calendar: svg(`<rect x="10" y="14" width="44" height="40" rx="6" fill="#F5EFE4" stroke="${I}" stroke-width="3"/><path d="M10 26 H54" stroke="${I}" stroke-width="3"/><path d="M22 8 V18 M42 8 V18" stroke="${I}" stroke-width="4" stroke-linecap="round"/><g fill="#9DB08F"><rect x="16" y="32" width="8" height="7" rx="2"/><rect x="28" y="32" width="8" height="7" rx="2"/></g><g fill="#D4A857"><rect x="40" y="32" width="8" height="7" rx="2"/></g><g fill="#C98A6A"><rect x="16" y="42" width="8" height="7" rx="2"/></g><g fill="#93AAB7"><rect x="28" y="42" width="8" height="7" rx="2"/></g>`),
  grain: svg(`<path d="M32 54 V14" stroke="${I}" stroke-width="3" stroke-linecap="round"/><g fill="#D4A857" stroke="${I}" stroke-width="2.6"><ellipse cx="24" cy="22" rx="8" ry="5"/><ellipse cx="40" cy="28" rx="8" ry="5"/><ellipse cx="24" cy="34" rx="8" ry="5"/><ellipse cx="40" cy="40" rx="8" ry="5"/></g>`),
  brush: svg(`<rect x="28" y="8" width="8" height="26" rx="3" fill="#C9A77C" stroke="${I}" stroke-width="3"/><path d="M18 34 H46 V44 H18 Z" fill="#9DB08F" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M22 44 V54 M28 44 V54 M34 44 V54 M40 44 V54" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>`),
  gift: svg(`<path d="M32 52 C14 40 10 30 16 22 C22 14 30 18 32 24 C34 18 42 14 48 22 C54 30 50 40 32 52Z" fill="#C98A6A" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`),
  heart: svg(`<path d="M32 52 C14 40 10 30 16 22 C22 14 30 18 32 24 C34 18 42 14 48 22 C54 30 50 40 32 52Z" fill="#C98A6A" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`),
  fence: svg(`<path d="M14 16 V52 M50 16 V52" stroke="${I}" stroke-width="9" stroke-linecap="round"/><path d="M14 16 V52 M50 16 V52" stroke="#C9A77C" stroke-width="5" stroke-linecap="round"/><path d="M8 28 H56 M8 40 H56" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M8 28 H56 M8 40 H56" stroke="#C9A77C" stroke-width="4" stroke-linecap="round"/>`),
  rail: svg(`<rect x="6" y="26" width="52" height="12" rx="5" fill="#C9A77C" stroke="${I}" stroke-width="3"/><path d="M12 32 H52" stroke="${I}" stroke-width="1.4" opacity="0.5"/>`),
  can: svg(`<path d="M16 26 H40 V50 Q40 54 36 54 H20 Q16 54 16 50 Z" fill="#93AAB7" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M40 32 L54 20" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M20 26 Q28 12 36 26" fill="none" stroke="${I}" stroke-width="3"/><g fill="#93AAB7"><circle cx="56" cy="26" r="2"/><circle cx="58" cy="32" r="2"/></g>`),
  basket: svg(`<path d="M10 30 H54 L48 54 H16 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M18 30 Q32 6 46 30" fill="none" stroke="${I}" stroke-width="3"/><g fill="#86a765" stroke="${I}" stroke-width="2"><circle cx="24" cy="28" r="6"/><circle cx="34" cy="26" r="6"/></g><circle cx="44" cy="28" r="5" fill="#dc8a3c" stroke="${I}" stroke-width="2"/>`),
  bucket: svg(`<path d="M18 20 Q32 4 46 20" fill="none" stroke="${I}" stroke-width="3"/><path d="M16 20 H48 L44 54 H20 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="21" rx="16" ry="4" fill="#93AAB7" stroke="${I}" stroke-width="2.4"/><path d="M18 34 H46" stroke="${I}" stroke-width="2"/>`),
  tank: svg(`<path d="M8 30 V48 Q32 58 56 48 V30" fill="#93AAB7" stroke="${I}" stroke-width="3"/><ellipse cx="32" cy="30" rx="24" ry="8" fill="#5d7784" stroke="${I}" stroke-width="3"/><path d="M40 8 V26" stroke="${I}" stroke-width="3"/><path d="M40 26 q2 4 0 6" stroke="#93AAB7" stroke-width="3" fill="none"/>`),
  wagon: svg(`<path d="M8 26 H56 L50 42 H14 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="46" r="8" fill="#F5EFE4" stroke="${I}" stroke-width="3"/><circle cx="44" cy="46" r="8" fill="#F5EFE4" stroke="${I}" stroke-width="3"/>`),
  wheel: svg(`<circle cx="32" cy="32" r="18" fill="none" stroke="${I}" stroke-width="4"/><circle cx="32" cy="32" r="4" fill="${I}"/><path d="M32 14 V50 M14 32 H50 M19 19 L45 45 M45 19 L19 45" stroke="${I}" stroke-width="2.6"/>`),
  scale: svg(`<path d="M32 14 V50 M16 50 H48" stroke="${I}" stroke-width="3" stroke-linecap="round"/><path d="M12 22 H52" stroke="${I}" stroke-width="3"/><path d="M12 22 L22 36 H2 Z" fill="#D4A857" stroke="${I}" stroke-width="3"/><path d="M52 22 L62 36 H42 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3"/>`),
  ribbon: svg(`<path d="M24 36 L16 58 L26 52 L30 60 L34 40 Z M40 36 L48 58 L38 52 L34 60 L30 40 Z" fill="#93AAB7" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="32" cy="26" r="16" fill="#93AAB7" stroke="${I}" stroke-width="3"/><circle cx="32" cy="26" r="8" fill="#F5EFE4" stroke="${I}" stroke-width="2.4"/>`),
  cloud: svg(`<path d="M16 40 a10 10 0 0 1 2 -20 a14 14 0 0 1 26 -2 a10 10 0 0 1 4 22 Z" fill="#E6D5B8" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M24 46 L20 56 M34 46 L30 56 M44 46 L40 56" stroke="#93AAB7" stroke-width="3" stroke-linecap="round"/>`),
  bluebonnet: svg(`<path d="M32 58 V30" stroke="${I}" stroke-width="3" stroke-linecap="round"/><path d="M32 48 Q22 44 20 36 M32 44 Q42 40 44 32" fill="none" stroke="#9DB08F" stroke-width="3" stroke-linecap="round"/><g fill="#6f7ca3" stroke="${I}" stroke-width="2"><circle cx="32" cy="12" r="4"/><circle cx="27" cy="19" r="4.5"/><circle cx="37" cy="19" r="4.5"/><circle cx="26" cy="27" r="5"/><circle cx="38" cy="27" r="5"/></g><circle cx="32" cy="10" r="2.5" fill="#F5EFE4"/>`),
  leaf: svg(`<path d="M12 50 Q10 22 34 12 Q54 8 54 8 Q52 34 40 46 Q28 56 12 50Z" fill="#C98A6A" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M12 50 L40 22" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/>`),
  snow: svg(`<g stroke="${I}" stroke-width="3.4" stroke-linecap="round"><path d="M32 8 V56 M11 20 L53 44 M11 44 L53 20"/></g><g stroke="#93AAB7" stroke-width="2.4" stroke-linecap="round"><path d="M26 12 L32 18 L38 12 M26 52 L32 46 L38 52"/></g>`),
  home: svg('<path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 28 V52 H46 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'),
  back: svg('<path d="M40 14 L18 32 L40 50" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
  play: svg(`<path d="M20 12 L50 32 L20 52 Z" fill="#9DB08F" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>`),
  check: svg(`<circle cx="32" cy="32" r="24" fill="#9DB08F" stroke="${I}" stroke-width="3"/><path d="M20 33 L29 42 L45 24" fill="none" stroke="#F5EFE4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  arrow: svg(`<path d="M12 32 H48 M36 20 L50 32 L36 44" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  replay: svg(`<path d="M48 32 A16 16 0 1 1 42 20" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M34 12 L46 18 L38 28" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  barnIn: svg(`<path d="M8 30 H56 V56 H8 Z" fill="#C98A6A" stroke="${I}" stroke-width="3"/><path d="M8 30 L32 10 L56 30" fill="#93AAB7" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M24 56 V38 H40 V56" fill="${I}"/><path d="M14 46 H22 M18 42 L22 46 L18 50" stroke="#F5EFE4" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  bench: svg(`<path d="M12 50 V36 M52 50 V36" stroke="${I}" stroke-width="4" stroke-linecap="round"/><path d="M8 32 H56 V38 H8 Z M10 20 H54 V26 H10 Z" fill="#C9A77C" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`),
};

const TOY_ICON = {
  garden: 'garden', well: 'well', windmill: 'windmill', barn: 'barn', bridge: 'bridge', hive: 'hive',
  woodpile: 'woodpile', run: 'coop', coop: 'coop', goat: 'goat', kid: 'kid', dog: 'dog', ducks: 'ducks',
  horse: 'horse', calf: 'calf', mule: 'mule', chickens: 'chickens', audrey: 'audrey',
};

const TOY_OPTIONS = {
  garden: { beds: [{ crop: 'greens', stage: 2 }, { crop: 'greens', stage: 3 }] },
  windmill: { level: 1 },
  barn: { level: 1 },
  well: { level: 1 },
  run: { run: true },
  woodpile: { stacked: 6 },
  hive: { honey: true },
  chickens: { box: '-40 -20 80 50' },
};

/** An icon by name; builds and animals come from the toy box. */
export function icon(name, variant = 'midday') {
  if (ICONS[name]) return ICONS[name];
  if (TOY_ICON[name]) return toySvg(TOY_ICON[name], { variant, size: 64, ...(TOY_OPTIONS[name] || {}) });
  return ICONS.heart;
}

export function hasIcon(name) {
  return Boolean(ICONS[name] || TOY_ICON[name]);
}

const BADGE_ICON = {
  'goat-keeper': 'goat',
  'fence-mender': 'fence',
  'early-riser': 'sun',
  'steady-hands': 'wagon',
  'fair-trader': 'scale',
  'wood-chopper': 'wood',
  'water-hauler': 'water',
  'kind-hands': 'brush',
  'well-digger': 'well',
  'green-thumb': 'greens',
  'windmill-hand': 'windmill',
  'hay-maker': 'hay',
  'storm-shelter': 'barnIn',
  'pecan-picker': 'pecans',
  partners: 'crosscut',
  'bee-keeper': 'honey',
  'blue-ribbon': 'ribbon',
  'warm-hearth': 'logs',
  'whole-year': 'calendar',
};

export function badgeIcon(id) {
  return icon(BADGE_ICON[id] || 'hat');
}
