// Three blocks round a yard on Eriksberg's quay, one part after the other: pipeline/blocks/quay_courts.py cuts them up. What is seen and what only assumed: docs/reference/quay-courts.md.
import { LAMELLA } from '../styles.js';
import { all, keepDecks, nameLooks, settleHouses } from './settle.js';

const SOUTH = [0, -1], WHITE = '#dfddd5', PALE = '#dcc4b2', BROWN = '#a8714a', RED = '#8c5b52', GREY_BLUE = '#8397a3', TILES = '#b3835f', BRICK = '#9a7363';
const rails = (to) => ({ cols: ['#e6e6e1'], every: 3, min: 9, to });
const home = (more) => ({ style: LAMELLA, fresh: 1, walls: [WHITE], ...more });
const flat = (deck, more) => home({ roof: 'flat', deck: [deck], cap: deck, ...more });
const ridged = (sheet, ridge, balcony, more) => home({ roof: 'gabled', pitch: 0.28, sheet, ridge, balcony, ...more });
/** A house at the end of a row: hipped towards the water. */
const last = (ridge) => ridged(RED, ridge, rails(SOUTH), { hipAt: SOUTH });
/** A lower house of the block of brick and plaster: brick to the street, plaster to the yard, tiles above. */
const low = (street, ridge, ...more) => home({ roof: 'gabled', pitch: 0.28, felt: TILES, ridge, clad: { col: BRICK, brick: 1, faces: [street, ...more].map((to) => ({ to })) }, balcony: rails(street.map((c) => -c)) });
const CURVE = [0.6, -0.8], WEST_LEG = [-0.19, 0.98], EAST_LEG = [0.05, 1];

// Middle of each part, x east and z south in metres and its look. Their solar panels are in solar-west.js.
const PARTS = [
  // West: high corners under pale flat roofs, wings under a low ridge of orange-brown sheet, two pink links with a terrace on top.
  ...all(flat(PALE, { balcony: rails(SOUTH) }), [[-2848.2, 554.4], [-2869.1, 560.3], [-2889.9, 567], [-2872.2, 603.6], [-2841.9, 594.2]]),
  ...all(flat('#c9a598', { noPlant: 1, plain: 1 }), [[-2859.7, 555.5], [-2879.5, 561.8]]),
  [-2881.4, 584.2, ridged(BROWN, [-0.35, 0.94], rails(), { pitch: 0.2 })], [-2843.8, 572.6, ridged(BROWN, WEST_LEG, rails(), { pitch: 0.2 })],
  // East: ridged houses of red sheet, the northern ones round the bend of the street, and flat stairs of grey-blue sheet between them.
  [-2825, 544.3, ridged(RED, [0.85, 0.52], rails(CURVE))], [-2809.1, 532.4, ridged(RED, [0.74, 0.67], rails())],
  [-2795.4, 517.8, ridged(RED, [0.62, 0.78], rails())],
  [-2776.3, 523.9, ridged(RED, EAST_LEG, rails())], [-2777.6, 544.9, ridged(RED, EAST_LEG, rails())],
  [-2778.4, 561.7, ridged(RED, EAST_LEG, rails())], [-2778.7, 569.1, ridged(RED, EAST_LEG)],
  [-2822.3, 554.2, ridged(RED, WEST_LEG)], [-2819.6, 569.5, ridged(RED, WEST_LEG, rails())],
  [-2780.2, 581.1, last(EAST_LEG)], [-2814.2, 587.8, last(WEST_LEG)],
  // Further east: corners and ends under red sheet, mostly higher than the houses under tiles between them.
  [-2750.1, 524.9, ridged(RED, [-0.02, 1], rails())], [-2755.6, 570.4, last([0.06, 1])], [-2718.2, 561.8, last([-0.02, 1])], [-2715.9, 526.9, ridged(RED, [0, 1], rails())],
  [-2755.3, 546.3, low([-1, 0.05], [0.09, 1], [-0.67, -0.74])], [-2734.4, 524.8, low([0.22, 0.98], [0.98, -0.22])], [-2717.6, 540.2, low([1, 0.05], [0, 1])],
  ...all(flat(GREY_BLUE, { noPlant: 1 }), [[-2817.1, 539.3], [-2801.4, 524.6], [-2784.3, 519.4], [-2776.9, 534.9], [-2778, 554.6], [-2778.8, 573.2], [-2821.6, 559], [-2816.7, 580.5]]),
];

const { LOOKS, named } = nameLooks('quayCourt', PARTS);
export { LOOKS };
export const settle = (buildings) => {
  const found = settleHouses(buildings, named, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
};
