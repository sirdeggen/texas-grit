import { tileShapes, toSvg } from './art/icon-shapes.js';

/** The hub tile: the Texas Grit picture, wide, with Audrey's hat and golden ponytail in front of the sun. */
export const meta = {
  id: 'texas-grit',
  name: 'Grit',
  tone: 'oak',
  icon: toSvg(tileShapes(), 160, 150, { label: false }).replace(' width="160" height="150"', ''),
};
