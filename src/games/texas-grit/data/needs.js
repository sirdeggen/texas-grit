// The Evening Round: what each animal needs in each season (true: mules shed in spring, hens drink more in heat, calves eat hay in the cold).
export const SUPPLIES = [['water', 'Water bucket', 'bucket'], ['hay', 'Hay', 'hay'], ['brush', 'Brush', 'brush'], ['shade', 'Shade cloth', 'shade'], ['blanket', 'Blanket', 'blanket'], ['milk', 'Milk bottle', 'milk'], ['corn', 'Corn scoop', 'corn'], ['straw', 'Straw', 'straw']];
export const NEEDS = {
  pickle: { spring: ['brush', 'Pickle is shedding her winter coat. Brush her.'], summer: ['shade', 'Pickle is hot. Hang shade.'], fall: ['hay', 'Pickle is hungry. Give her hay.'], winter: ['blanket', 'Pickle is cold. Cover her with a blanket.'] },
  pearl: { spring: ['hay', 'Pearl is hungry. Give her hay.'], summer: ['water', 'Pearl is thirsty. Fill her bucket.'], fall: ['hay', 'Pearl is hungry. Give her hay.'], winter: ['straw', 'Pearl hates a wet floor. Spread straw.'] },
  hens: { spring: ['water', 'The hens are thirsty. Fill the trough.'], summer: ['water', 'Hot days make hens thirsty. Fill the trough.'], fall: ['corn', 'The hens are hungry. Scatter corn.'], winter: ['straw', 'The hens want a warm coop. Spread straw.'] },
  button: { spring: ['milk', 'Button is hungry for milk.'], summer: ['water', 'Button is thirsty. Fill her bucket.'], fall: ['hay', 'Button is hungry. Give her hay.'], winter: ['hay', 'Button is cold and hungry. Give her hay.'] },
};
export const SEASON_OF = { 1: 'spring', 2: 'summer', 3: 'fall', 4: 'winter', 5: 'winter', 6: 'spring' };
export const HOUR_OF = { 1: 0, 2: 2, 3: 3, 4: 1, 5: 4, 6: 0 };
