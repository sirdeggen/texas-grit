// The Evening Round: what each animal needs in each season (true: mules shed in spring, hens drink more in heat, calves eat hay in the cold).
export const SUPPLIES = [['water', 'Water', 'bucket'], ['hay', 'Hay', 'hay'], ['brush', 'Brush', 'brush'], ['shade', 'Shade', 'shade'], ['blanket', 'Blanket', 'blanket'], ['milk', 'Milk', 'milk'], ['corn', 'Corn', 'corn'], ['straw', 'Straw', 'straw']];
export const NEEDS = {
  pickle: { spring: ['brush', 'Pickle is shedding her winter coat. Brush her.', 'Pickle is brushed and glossy.'], summer: ['shade', 'Pickle is hot. Hang shade.', 'Pickle is cool in the shade.'], fall: ['hay', 'Pickle is hungry. Give her hay.', 'Pickle has her hay.'], winter: ['blanket', 'Pickle is cold. Cover her with a blanket.', 'Pickle is warm in her blanket.'] },
  pearl: { spring: ['hay', 'Pearl is hungry. Give her hay.', 'Pearl has her hay.'], summer: ['water', 'Pearl is thirsty. Fill her bucket.', 'Pearl has cool water.'], fall: ['hay', 'Pearl is hungry. Give her hay.', 'Pearl has her hay.'], winter: ['straw', 'Pearl hates a wet floor. Spread straw.', 'Pearl has a dry floor.'] },
  hens: { spring: ['water', 'The hens are thirsty. Fill the trough.', 'The hens have fresh water.'], summer: ['water', 'Hot days make hens thirsty. Fill the trough.', 'The hens have fresh water.'], fall: ['corn', 'The hens are hungry. Scatter corn.', 'The hens are fed.'], winter: ['straw', 'The hens want a warm coop. Spread straw.', 'The hens have a warm coop.'] },
  button: { spring: ['milk', 'Button is hungry for milk.', 'Button has her milk.'], summer: ['water', 'Button is thirsty. Fill her bucket.', 'Button has cool water.'], fall: ['hay', 'Button is hungry. Give her hay.', 'Button has her hay.'], winter: ['hay', 'Button is cold and hungry. Give her hay.', 'Button is warm and fed.'] },
};
export const SEASON_OF = { 1: 'spring', 2: 'summer', 3: 'fall', 4: 'winter', 5: 'winter', 6: 'spring' };
export const HOUR_OF = { 1: 0, 2: 2, 3: 3, 4: 1, 5: 4, 6: 0 };
