// The parking decks of western Hisingen, and two in Majorna, with cars on their roofs. Outlines from the map; the asphalt, the stair houses on it, and where the cars
// stand off the city's aerial photo of 2025 (docs/reference/parking-decks-west.md). Their open sides are drawn as dark walls between bands of concrete; not seen from the street.
import { INDUSTRY } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const CONCRETE = '#a9a79f', SHADE = '#3b3c3c', STAIRS = '#8f969b';
const closed = (deck, more) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: SHADE, walls: [SHADE], roof: 'flat', cap: CONCRETE, board: 1.1, deck: [deck], noPlant: 1, ...more });
/** For cars. `street`: the roof lies as high above the lowest corner as the house is high, which is what ../../features/roof-cars.js goes by. */
const open = (deck, more) => closed(deck, { paved: 1, street: 1, ...more });
const stairs = (h, ...rings) => rings.map((ring) => ({ ring, h, wall: STAIRS, gable: STAIRS, blind: 1, cap: STAIRS, noPlant: 1 }));

export const LOOKS = {
  parkFour: open('#968f83', { hall: 4, bands: { col: CONCRETE, from: 0, to: 0.4 }, tower: stairs(13, [-2930.7, 764.7, -2926.3, 764.7, -2926.3, 761.2, -2930.7, 761.2]) }),
  parkTwo: open('#8a8784', { hall: 2, bands: { col: CONCRETE, from: 0, to: 0.4 }, tower: stairs(7.4, [-3925.9, 2307.8, -3917, 2307.8, -3917.9, 2300.6, -3921.4, 2300.6, -3921.8, 2296.1, -3932.6, 2297.8, -3932, 2303.7, -3926.1, 2303.3], [-3935.9, 2280.3, -3924.8, 2278.9, -3925.4, 2273, -3936.2, 2274.4]) }),
  parkSmall: open('#8a8784'),
  parkMoss: closed('#6b5f35', { gable: CONCRETE, walls: [CONCRETE], board: 0.4, planted: 1 }), // a closed garage under moss
};

// [x east, y north, look, height in m where the map only guesses it], see settlePostwar()
const HOUSES = [
  [-2912, 790, 'parkFour'], [-3925, 2300, 'parkTwo'], [-3847, 2246, 'parkSmall', 2.4], [-2642, -400, 'parkMoss'],
  [-2820, -1720, 'parkSmall', 4], [-2755, -1222, 'parkSmall', 4.7], // Majorna: as high as the street behind the first, and as the slope to Oscarsleden behind the second
];

/** The cars: a point on the deck, the way they stand, and the middle of each, moved in by up to a metre where the outline of the map cuts it. All in metres, x east, y north. */
export const CARS = [
  { on: [-2912, 790], way: [1, 0], cars: [[-2927.2, 820], [-2927.2, 815.8], [-2927.2, 813.3], [-2927.2, 810.8], [-2927.1, 808.3], [-2927.1, 805.8], [-2927.1, 803.3], [-2927.1, 800.8], [-2927.1, 798.2], [-2927, 795.7], [-2927, 793.2], [-2926.9, 785.2], [-2926.9, 782.7], [-2926.9, 780.1], [-2926.9, 777.6], [-2926.9, 775.1], [-2926.8, 772.6], [-2926.8, 770.1], [-2916.3, 816.3], [-2916.3, 813.8], [-2916.3, 811.3], [-2916.3, 808.8], [-2916.3, 806.3], [-2916.3, 803.8], [-2916.3, 801.3], [-2916.3, 798.8], [-2916.3, 793], [-2916.3, 785.8], [-2916.3, 780.8], [-2916.3, 778.2], [-2916.3, 775.5], [-2916.3, 770.5], [-2910.3, 818.5], [-2910.3, 815.8], [-2910.3, 813.3], [-2910.3, 810.8], [-2910.3, 808.3], [-2910.3, 803.3], [-2910.3, 798.5], [-2910.3, 796], [-2910.3, 791], [-2910.3, 788.5], [-2910.3, 785.8], [-2910.3, 783.3], [-2910.3, 780.8], [-2910.3, 778.3], [-2910.3, 775.7], [-2899.2, 820], [-2899.2, 815.8], [-2899.2, 813.3], [-2899.2, 810.8], [-2899.1, 808.3], [-2899.1, 805.8], [-2899.1, 803.3], [-2899.1, 800.8], [-2899, 795.8], [-2899, 793.3], [-2899, 790.8], [-2899, 788.5], [-2899, 786], [-2899, 783.5], [-2899, 777.2], [-2899, 773.5], [-2899, 771], [-2899, 765.8]] },
  { on: [-2912, 790], way: [0, 1], cars: [[-2919.5, 762], [-2917, 762], [-2914.5, 762], [-2912, 762], [-2909.5, 762], [-2907, 762]] },
  { on: [-3925, 2300], way: [0.99, -0.14], cars: [[-3939.2, 2307.2], [-3940.2, 2301.3], [-3940.7, 2298.3], [-3941.9, 2289.1], [-3943.4, 2278.6], [-3930.1, 2294.9], [-3925.9, 2286.4], [-3913.4, 2294.6], [-3898.7, 2279.1], [-3899.8, 2274.4]] },
  { on: [-3847, 2246], way: [0.85, -0.53], cars: [[-3832.3, 2258.4], [-3834.9, 2254.1], [-3849.6, 2251.3], [-3854.6, 2243.1], [-3842.3, 2243.1]] },
  { on: [-2820, -1720], way: [0.54, -0.84], cars: [[-2834.5, -1722.1], [-2829.8, -1719.2], [-2824.1, -1715.5], [-2822.2, -1714], [-2818.1, -1711.1], [-2816.1, -1710.1], [-2812, -1707.5], [-2808.1, -1718.2], [-2813.7, -1722.8], [-2822.2, -1727.6], [-2819.8, -1726.5], [-2828.2, -1730.8]] },
  { on: [-2755, -1222], way: [0.57, -0.82], cars: [[-2755.2, -1212.6], [-2778.5, -1229.5], [-2758.3, -1226.5]] },
  { on: [-2755, -1222], way: [0.82, 0.57], cars: [[-2733.6, -1210.4]] },
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) b.rc = undefined; // `deck` instead of the colour in the layer 'roofs'
  return found;
}
