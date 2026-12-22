/**
 * A year on the ranch: 24 guided mornings in four seasons of six.
 * Pure data. model.js reads the goals and the setup; game.js reads the words and icons.
 *
 * A goal is { key, need, icon }. Most keys count things done this morning
 * (see goalCount in model.js). `level:<build>:<n>` asks for a building at level n.
 * Setup keys: gap, storm, trip, grant, herd, growing, ripe, emptyBeds, log, tools, needs, unlock.
 */

export const SEASONS = [
  { id: 'spring', icon: 'bluebonnet', name: 'Spring' },
  { id: 'summer', icon: 'sun', name: 'Summer' },
  { id: 'fall', icon: 'leaf', name: 'Fall' },
  { id: 'winter', icon: 'snow', name: 'Winter' },
];

export const SEASON_IDS = SEASONS.map((season) => season.id);

/** Wagon trips: what rides along, which load is heavy, and what it trades for. */
export const TRIPS = {
  market: { cargo: ['eggs', 'milk', 'pecans'], heavy: 'milk', tool: 'saw' },
  market2: { cargo: ['eggs', 'milk', 'greens'], heavy: 'milk', tool: 'wheelbarrow' },
  fair: { cargo: ['eggs', 'honey', 'pumpkins'], heavy: 'pumpkins', tool: 'lantern', ribbon: true },
  free: { cargo: ['eggs', 'milk', 'pecans'], heavy: 'milk', tool: null },
};

export const MORNINGS = [
  {
    id: 'fence',
    season: 'spring',
    icon: 'fence',
    story: 'The goat slipped out through a gap in the fence. Chop mesquite for rails, then set them in the gap.',
    note: 'The gap is closed. The goat stays.',
    goals: [
      { key: 'wood', need: 3, icon: 'wood' },
      { key: 'rail', need: 3, icon: 'rail' },
    ],
    setup: { gap: true },
  },
  {
    id: 'norther',
    season: 'spring',
    icon: 'hammer',
    story: 'A norther blew through in the night. Find the six broken rails and hammer each one home. Then walk the chickens to the coop.',
    note: 'The fence holds, and the chickens are in.',
    goals: [
      { key: 'mend', need: 6, icon: 'hammer' },
      { key: 'coop', need: 1, icon: 'coop' },
    ],
    setup: { storm: 'norther' },
  },
  {
    id: 'market',
    season: 'spring',
    icon: 'wagon',
    story: 'Market day in Bluebonnet Creek, and Bella will be there. Earn eggs, milk, and pecans. Set the heavy milk can in the middle of the wagon.',
    note: 'A fair trade with Bella. The saw is yours, and it cuts faster.',
    goals: [
      { key: 'eggs', need: 1, icon: 'eggs' },
      { key: 'milk', need: 1, icon: 'milk' },
      { key: 'pecans', need: 1, icon: 'pecans' },
      { key: 'trade', need: 1, icon: 'wagon' },
    ],
    setup: { trip: 'market' },
  },
  {
    id: 'seeds',
    season: 'spring',
    icon: 'garden',
    story: 'Hugh sent some seeds over for the ranch. Build a garden bed, plant the seeds, and give them a drink.',
    note: 'The seeds are in. Water them, and they will sprout.',
    goals: [
      { key: 'level:garden:1', need: 1, icon: 'garden' },
      { key: 'plant', need: 2, icon: 'seeds' },
      { key: 'waterbed', need: 1, icon: 'can' },
    ],
    setup: { unlock: { garden: 1 }, grant: { seeds: 2 }, emptyBeds: 2 },
  },
  {
    id: 'well',
    season: 'spring',
    icon: 'well',
    story: 'The creek is a long walk with a bucket. Dig rock and set the stones for a well by the pen.',
    note: 'Cool water, right by the pen.',
    goals: [
      { key: 'rock', need: 4, icon: 'rock' },
      { key: 'level:well:1', need: 1, icon: 'well' },
      { key: 'draw:well', need: 2, icon: 'bucket' },
    ],
    setup: { unlock: { well: 1 } },
  },
  {
    id: 'kid',
    season: 'spring',
    icon: 'kid',
    story: 'The goat had a baby in the night. Feed the little kid, give her water, and brush her soft coat. Her mother wants care too.',
    note: 'Two goats now, and the sprouts are up.',
    goals: [
      { key: 'care:kid', need: 1, icon: 'kid' },
      { key: 'care:goat', need: 1, icon: 'goat' },
      { key: 'waterbed', need: 1, icon: 'can' },
    ],
    setup: { herd: 'kid', growing: true },
  },
  {
    id: 'windmill',
    season: 'summer',
    icon: 'windmill',
    story: 'Summer is here, and the creek runs low. Build a windmill to pull water up from deep in the ground. The greens are ready to pick, too.',
    note: 'The windmill turns in the hot wind.',
    goals: [
      { key: 'wood', need: 4, icon: 'wood' },
      { key: 'rock', need: 3, icon: 'rock' },
      { key: 'level:windmill:1', need: 1, icon: 'windmill' },
      { key: 'harvest', need: 1, icon: 'basket' },
    ],
    setup: { unlock: { windmill: 1 }, ripe: 'greens' },
  },
  {
    id: 'tank',
    season: 'summer',
    icon: 'tank',
    story: 'The windmill needs a place to pour. Build a stock tank. It fills up every morning, and the animals can drink.',
    note: 'The tank will be full every morning.',
    goals: [
      { key: 'level:windmill:2', need: 1, icon: 'tank' },
      { key: 'draw:tank', need: 3, icon: 'bucket' },
    ],
    setup: { unlock: { windmill: 2 }, needs: { windmill: 1 } },
  },
  {
    id: 'barn',
    season: 'summer',
    icon: 'barn',
    story: 'A barn keeps the animals safe in a storm. Gather wood and rock and raise the barn.',
    note: 'The barn stands. Let the storms come.',
    goals: [
      { key: 'wood', need: 5, icon: 'wood' },
      { key: 'rock', need: 2, icon: 'rock' },
      { key: 'level:barn:1', need: 1, icon: 'barn' },
    ],
    setup: { unlock: { barn: 1 } },
  },
  {
    id: 'hay',
    season: 'summer',
    icon: 'hay',
    story: 'The meadow grass is tall and gold. Cut it and roll it into bales, then build a hayloft in the barn to keep them dry.',
    note: 'Hay in the loft. The horse and the calf will eat well.',
    goals: [
      { key: 'hay', need: 4, icon: 'hay' },
      { key: 'level:barn:2', need: 1, icon: 'loft' },
    ],
    setup: { unlock: { barn: 2, hay: 1 }, needs: { barn: 1 } },
  },
  {
    id: 'storm',
    season: 'summer',
    icon: 'cloud',
    story: 'Thunder is rolling over the hills. Walk the horse, the calf, and the goat into the barn, and the hens into the coop.',
    note: 'The storm passed, and everyone stayed dry.',
    goals: [
      { key: 'barn', need: 3, icon: 'barn' },
      { key: 'coop', need: 1, icon: 'coop' },
    ],
    setup: { storm: 'thunder', needs: { barn: 1 } },
  },
  {
    id: 'market2',
    season: 'summer',
    icon: 'wheelbarrow',
    story: 'Summer market, and Bella is there again. Pick the greens, and bring eggs and milk. Keep the heavy can in the middle of the wagon.',
    note: 'A wheelbarrow from Bella. It carries two at a time.',
    goals: [
      { key: 'greens', need: 1, icon: 'greens' },
      { key: 'eggs', need: 1, icon: 'eggs' },
      { key: 'milk', need: 1, icon: 'milk' },
      { key: 'trade', need: 1, icon: 'wagon' },
    ],
    setup: { trip: 'market2', ripe: 'greens' },
  },
  {
    id: 'dog',
    season: 'fall',
    icon: 'dog',
    story: 'A shaggy dog followed the wagon home, and she wants to stay. Give her food and water, and throw her a stick. Then care for two more animals.',
    note: 'The dog stays. She sleeps by the barn.',
    goals: [
      { key: 'care:dog', need: 1, icon: 'dog' },
      { key: 'gift:dog', need: 1, icon: 'stick' },
      { key: 'care', need: 3, icon: 'brush' },
    ],
    setup: { herd: 'dog' },
  },
  {
    id: 'pecans',
    season: 'fall',
    icon: 'pecans',
    story: 'The pecans are falling. Shake the big tree together, and fill the sack.',
    note: 'A full sack of pecans.',
    goals: [
      { key: 'pecans', need: 6, icon: 'pecans' },
      { key: 'eggs', need: 1, icon: 'eggs' },
    ],
    setup: {},
  },
  {
    id: 'pumpkins',
    season: 'fall',
    icon: 'pumpkins',
    story: 'Pumpkin seeds from the market. Build another garden bed, plant them, and give them water. They will be big by fair day.',
    note: 'Pumpkins take a while. Keep them watered.',
    goals: [
      { key: 'level:garden:2', need: 1, icon: 'garden' },
      { key: 'plant', need: 2, icon: 'seeds' },
      { key: 'waterbed', need: 1, icon: 'can' },
    ],
    setup: { unlock: { garden: 2 }, grant: { seeds: 2 }, emptyBeds: 2 },
  },
  {
    id: 'bridge',
    season: 'fall',
    icon: 'crosscut',
    story: "The wind brought down a big oak limb by the creek. Tristan's family lent the long saw. It takes two, so Daddy holds the other handle. Then build a bridge.",
    note: 'Daddy helped saw the beam. Audrey built the bridge with her own hands.',
    goals: [
      { key: 'saw', need: 1, icon: 'crosscut' },
      { key: 'level:bridge:1', need: 1, icon: 'bridge' },
    ],
    setup: { unlock: { bridge: 1 }, log: true, tools: ['crosscut'] },
  },
  {
    id: 'hive',
    season: 'fall',
    icon: 'hive',
    story: 'Wild bees are buzzing by the garden. Build them a hive, and they will make honey. Then give the pumpkins a drink.',
    note: 'The bees help the garden grow. The pumpkins will be ripe by fair day.',
    goals: [
      { key: 'wood', need: 2, icon: 'wood' },
      { key: 'level:hive:1', need: 1, icon: 'hive' },
      { key: 'honey', need: 1, icon: 'honey' },
      { key: 'waterbed', need: 1, icon: 'can' },
    ],
    setup: { unlock: { hive: 1 }, growing: true },
  },
  {
    id: 'fair',
    season: 'fall',
    icon: 'ribbon',
    story: 'County fair day, and Olivia will be there! Pick the biggest pumpkin, take honey, and gather eggs. Set the heavy pumpkin in the middle of the wagon.',
    note: 'Everybody got a ribbon: Audrey, Olivia, and even the pumpkin.',
    goals: [
      { key: 'pumpkins', need: 1, icon: 'pumpkins' },
      { key: 'honey', need: 1, icon: 'honey' },
      { key: 'eggs', need: 1, icon: 'eggs' },
      { key: 'trade', need: 1, icon: 'wagon' },
    ],
    setup: { trip: 'fair', ripe: 'pumpkin', needs: { hive: 1 } },
  },
  {
    id: 'firewood',
    season: 'winter',
    icon: 'woodpile',
    story: 'Cold weather is coming. Build a woodpile, and stack the firewood high.',
    note: 'A tall stack. The stove will stay warm.',
    goals: [
      { key: 'level:woodpile:1', need: 1, icon: 'woodpile' },
      { key: 'stack', need: 6, icon: 'logs' },
    ],
    setup: { unlock: { woodpile: 1 } },
  },
  {
    id: 'freeze',
    season: 'winter',
    icon: 'blanket',
    story: 'A blue norther brought the ice. Put a warm blanket on the horse, break the ice on the water, and bring the hens in.',
    note: 'Everyone is warm, and the water runs again.',
    goals: [
      { key: 'blanket', need: 1, icon: 'blanket' },
      { key: 'ice', need: 1, icon: 'ice' },
      { key: 'coop', need: 1, icon: 'coop' },
    ],
    setup: { storm: 'freeze' },
  },
  {
    id: 'bench',
    season: 'winter',
    icon: 'bench',
    story: 'Winter evenings are long. Build a bench by the barn, so you and Mommy can sit together and watch the sky.',
    note: 'A bench for two: Audrey and Mommy.',
    goals: [
      { key: 'wood', need: 3, icon: 'wood' },
      { key: 'level:bench:1', need: 1, icon: 'bench' },
    ],
    setup: { unlock: { bench: 1 } },
  },
  {
    id: 'run',
    season: 'winter',
    icon: 'run',
    story: 'The hens want room to scratch. Build them a run by the coop, and they will lay more eggs.',
    note: 'Happy hens, and more eggs.',
    goals: [
      { key: 'level:run:1', need: 1, icon: 'run' },
      { key: 'eggs', need: 2, icon: 'eggs' },
    ],
    setup: { unlock: { run: 1 } },
  },
  {
    id: 'ducks',
    season: 'winter',
    icon: 'ducks',
    story: 'Ducks flew down from the north and landed on the creek. Feed them, take the duck egg, and haul water for the troughs.',
    note: 'The ducks will stay until spring.',
    goals: [
      { key: 'care:ducks', need: 1, icon: 'ducks' },
      { key: 'gift:ducks', need: 1, icon: 'eggs' },
      { key: 'water', need: 4, icon: 'water' },
    ],
    setup: { herd: 'ducks' },
  },
  {
    id: 'year',
    season: 'winter',
    icon: 'hat',
    story: 'One whole year on the ranch. Care for the animals, take what they give, then sit with Mommy and Daddy and look at everything you built.',
    note: 'Everything here, Audrey built with her own hands. Happy year, rancher.',
    goals: [
      { key: 'care', need: 4, icon: 'brush' },
      { key: 'gift', need: 3, icon: 'gift' },
    ],
    setup: { unlock: { garden: 3, well: 2 } },
  },
];

export const MORNING_IDS = MORNINGS.map((morning) => morning.id);

const BY_ID = new Map(MORNINGS.map((morning, index) => [morning.id, { ...morning, index }]));

export function morningById(id) {
  return BY_ID.get(id) || null;
}

export function morningIndex(id) {
  const found = BY_ID.get(id);
  return found ? found.index : -1;
}

export function seasonOf(id) {
  return SEASONS.find((season) => season.id === id) || SEASONS[0];
}

/** Mornings of one season, in order. */
export function seasonMornings(seasonId) {
  return MORNINGS.filter((morning) => morning.season === seasonId);
}

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function count(n) {
  return NUMBER[n] || String(n);
}

const WORDS = {
  wood: (n) => `Chop ${count(n)} ${n === 1 ? 'piece' : 'pieces'} of wood.`,
  rock: (n) => `Dig ${count(n)} ${n === 1 ? 'rock' : 'rocks'}.`,
  water: (n) => `Haul ${count(n)} ${n === 1 ? 'bucket' : 'buckets'} of water.`,
  pecans: (n) => `Shake down ${count(n)} ${n === 1 ? 'handful' : 'handfuls'} of pecans.`,
  hay: (n) => `Roll ${count(n)} hay ${n === 1 ? 'bale' : 'bales'}.`,
  honey: () => 'Take a jar of honey from the hive.',
  eggs: (n) => (n === 1 ? 'Gather eggs from the hens.' : `Gather ${count(n)} eggs.`),
  milk: () => 'Care for the goat, then take the milk.',
  greens: () => 'Pick the greens in the garden.',
  pumpkins: () => 'Pick a pumpkin in the garden.',
  rail: (n) => `Set ${count(n)} rails in the gap.`,
  mend: (n) => `Hammer ${count(n)} broken rails.`,
  coop: () => 'Walk the chickens into the coop.',
  barn: (n) => `Walk ${count(n)} animals into the barn.`,
  care: (n) => `Care for ${count(n)} animals.`,
  gift: (n) => `Take ${count(n)} gifts from the animals.`,
  plant: (n) => `Plant ${count(n)} seeds.`,
  waterbed: () => 'Water the garden.',
  harvest: () => 'Pick what is ripe in the garden.',
  trade: () => 'Load the wagon and ride to town.',
  saw: () => 'Saw the big log with Daddy.',
  blanket: () => 'Put the blanket on the horse.',
  ice: () => 'Break the ice on the water.',
  stack: (n) => `Stack ${count(n)} logs on the woodpile.`,
  'draw:well': (n) => `Draw ${count(n)} buckets from the well.`,
  'draw:tank': (n) => `Draw ${count(n)} buckets from the stock tank.`,
};

const ANIMAL_NAMES = {
  goat: 'the goat',
  kid: 'the little kid',
  chickens: 'the hens',
  horse: 'the horse',
  calf: 'the calf',
  mule: 'the mule',
  dog: 'the dog',
  ducks: 'the ducks',
};

const BUILD_NAMES = {
  garden: 'a garden bed',
  well: 'the well',
  windmill: 'the windmill',
  barn: 'the barn',
  bridge: 'the bridge',
  hive: 'the beehive',
  woodpile: 'the woodpile',
  bench: 'the bench',
  run: 'the chicken run',
};

const LEVEL_NAMES = {
  'windmill:2': 'the stock tank',
  'barn:2': 'the hayloft',
  'garden:2': 'another garden bed',
  'garden:3': 'one more garden bed',
  'well:2': 'a crank for the well',
};

export function buildName(id, level = 1) {
  return LEVEL_NAMES[`${id}:${level}`] || BUILD_NAMES[id] || id;
}

/** One short spoken sentence for a goal chip. */
export function goalLine(goal) {
  const { key, need } = goal;
  if (key.startsWith('level:')) {
    const [, id, level] = key.split(':');
    return `Build ${buildName(id, Number(level))}.`;
  }
  if (key.startsWith('care:')) return `Care for ${ANIMAL_NAMES[key.slice(5)] || 'the animal'}.`;
  if (key.startsWith('gift:')) {
    const id = key.slice(5);
    return id === 'dog' ? 'Throw a stick for the dog.' : `Take what ${ANIMAL_NAMES[id] || 'the animal'} gives.`;
  }
  const words = WORDS[key];
  return words ? words(need) : '';
}

export { ANIMAL_NAMES };
