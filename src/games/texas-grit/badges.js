/** Brass hatband badges. Each one names the effort that earns it. */

export const BADGES = [
  {
    id: 'goat-keeper',
    name: 'Goat Keeper',
    say: 'Goat Keeper. She closed the gap, and the goat stayed.',
    earned: (state) => Boolean(state.done?.fence),
  },
  {
    id: 'fence-mender',
    name: 'Fence Mender',
    say: 'Fence Mender. She mended every rail the wind took.',
    earned: (state) => state.stats.railsMended >= 6,
  },
  {
    id: 'early-riser',
    name: 'Early Riser',
    say: 'Early Riser. She started the morning with the animals.',
    earned: (state) => state.stats.morningChores >= 3,
  },
  {
    id: 'steady-hands',
    name: 'Steady Hands',
    say: 'Steady Hands. The load stayed put on the bumpy trail.',
    earned: (state) => state.stats.steadyTrails >= 1,
  },
  {
    id: 'fair-trader',
    name: 'Fair Trader',
    say: 'Fair Trader. She traded what she had earned.',
    earned: (state) => state.stats.fairTrades >= 1,
  },
  {
    id: 'wood-chopper',
    name: 'Wood Chopper',
    say: 'Wood Chopper. Mesquite, one chop at a time.',
    earned: (state) => state.stats.chops >= 6,
  },
  {
    id: 'water-hauler',
    name: 'Water Hauler',
    say: 'Water Hauler. She carried water home.',
    earned: (state) => state.stats.hauls >= 4,
  },
  {
    id: 'kind-hands',
    name: 'Kind Hands',
    say: 'Kind Hands. She brushed every animal.',
    earned: (state) => state.stats.brushed.length >= 4,
  },
  {
    id: 'well-digger',
    name: 'Well Digger',
    say: 'Well Digger. She set the stones herself.',
    earned: (state) => state.buildings.well >= 1 && state.stats.digs >= 4,
  },
  {
    id: 'green-thumb',
    name: 'Green Thumb',
    say: 'Green Thumb. She grew food from a seed.',
    earned: (state) => state.stats.harvests >= 2,
  },
  {
    id: 'windmill-hand',
    name: 'Windmill Hand',
    say: 'Windmill Hand. She built the windmill and the tank it fills.',
    earned: (state) => state.buildings.windmill >= 2,
  },
  {
    id: 'hay-maker',
    name: 'Hay Maker',
    say: 'Hay Maker. She rolled the bales while the sun shone.',
    earned: (state) => state.stats.hay >= 4,
  },
  {
    id: 'storm-shelter',
    name: 'Safe and Dry',
    say: 'Safe and Dry. She brought everyone in from the storm.',
    earned: (state) => state.stats.sheltered >= 4,
  },
  {
    id: 'pecan-picker',
    name: 'Pecan Picker',
    say: 'Pecan Picker. She shook the big tree until the sack was full.',
    earned: (state) => state.stats.pecans >= 6,
  },
  {
    id: 'partners',
    name: 'Partners',
    say: 'Partners. Audrey and Daddy, one long saw.',
    earned: (state) => state.stats.sawn >= 1,
  },
  {
    id: 'bee-keeper',
    name: 'Bee Keeper',
    say: 'Bee Keeper. She gave the bees a home, and they gave her honey.',
    earned: (state) => state.stats.honey >= 1,
  },
  {
    id: 'blue-ribbon',
    name: 'Blue Ribbon',
    say: 'Blue Ribbon. Everybody at the fair got one: Audrey, Olivia, and even the pumpkin.',
    earned: (state) => state.stats.ribbons >= 1,
  },
  {
    id: 'warm-hearth',
    name: 'Warm Hearth',
    say: 'Warm Hearth. She stacked the firewood high for winter.',
    earned: (state) => state.stats.stacked >= 6,
  },
  {
    id: 'whole-year',
    name: 'A Whole Year',
    say: 'A Whole Year. Spring, summer, fall, and winter on her own ranch.',
    earned: (state) => Boolean(state.done?.year),
  },
];

const BADGE_IDS = new Set(BADGES.map((badge) => badge.id));

export function knownBadge(id) {
  return BADGE_IDS.has(id);
}

export function badgeById(id) {
  return BADGES.find((badge) => badge.id === id) || null;
}

/** Append any newly earned badges, in hatband order. */
export function awardBadges(state) {
  const have = new Set(state.badges);
  const fresh = [];
  for (const badge of BADGES) {
    if (have.has(badge.id)) continue;
    if (badge.earned(state)) fresh.push(badge.id);
  }
  if (!fresh.length) return { state, fresh };
  return { state: { ...state, badges: [...state.badges, ...fresh] }, fresh };
}
