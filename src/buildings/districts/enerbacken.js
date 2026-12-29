// Enerbacken in Mölndal, x 3195 to 3395 and z 4820 to 5155: slabs of three floors of 1964 in yellow brick on a hill, five of them bent round a park, drawn by the architects of HSB.
// Outlines: pipeline/enerbacken.json. What is known and what is a guess: docs/reference/enerbacken.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const YELLOW = '#cdb888', WHITE = '#dfddd4', DARK = '#4a4d4f', ROOF = '#4f5254';
/** Three floors, the bent ones over a basement with the entrances; the balconies on the side that faces `to`, away from them. */
const slab = (to, more) => ({ style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'gabled', bend: 1, felt: ROOF, pasted: 1, pitch: 0.14, steep: 1, soffit: DARK, cap: DARK, street: 1, lights: 0, stack: 0, grounded: 1,
  balcony: { cols: [WHITE], every: 2, from: 1, to }, ...more });
const garage = (gates) => ({ style: PLAIN, walls: [WHITE], roof: 'flat', cap: DARK, noPlant: 1, stack: 0, gates });
const low = (more) => ({ style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'flat', cap: DARK, plain: 1, noPlant: 1, stack: 0, grounded: 1, ...more });

export const LOOKS = {
  enerEast: slab([0.85, -0.53]),
  enerWest: slab([-0.96, 0.28]),
  enerWestSouth: slab([-0.84, -0.54]),
  enerSouth: slab([0.6, -0.8], { balcony: { cols: [WHITE], every: 2, from: 1, to: [0.6, -0.8], min: 11 } }), // none on the end that runs into the shop
  enerRow: slab([0.1, -0.99], { bend: undefined, street: undefined }),
  enerShop: low(),
  enerLow: low(),
  enerNursery: low(),
  enerGarageE: garage([1, 0]),
  enerGarageW: garage([-1, 0]),
  enerShed: { style: WOOD, walls: ['#6b5344'], roof: 'flat', felt: '#565a5c', cap: '#565a5c', noPlant: 1, stack: 0 },
};

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  enerEast: [[3274.1, 4937.1], [3318.2, 4976.0]],
  enerWest: [[3212.8, 5016.7]],
  enerWestSouth: [[3232.8, 5118.4]],
  enerSouth: [[3327.7, 5055.6]],
  enerRow: [[3362.9, 5113.4]],
  enerShop: [[3374.6, 5015.1]],
  enerLow: [[3274.5, 5094.6]],
  enerGarageE: [[3256.4, 4888.8], [3254.7, 4910.6], [3248.6, 4930.9]],
  enerGarageW: [[3325.9, 4913.8]],
  enerShed: [[3376.4, 4983.4]],
  enerNursery: [[3261.9, 4838.7]],
};

// Its doors, x and z in metres, in the order of their numbers.
const DOORS = [
  [3274.1, 4937.1, [3283.3, 4903.5, 3282.8, 4913.6, 3280.8, 4925.3, 3276.7, 4937.6, 3271.9, 4947.0, 3265.3, 4956.9, 3257.5, 4965.7]],
  [3318.2, 4976.0, [3334.5, 4937.7, 3333.6, 4950.3, 3330.2, 4964.2, 3324.9, 4977.6, 3316.7, 4989.1, 3306.4, 4999.1, 3294.2, 5009.3]],
  [3212.8, 5016.7, [3212.7, 5065.0, 3211.6, 5048.7, 3212.3, 5029.8, 3212.1, 5014.7, 3214.4, 5005.1, 3218.0, 4994.1, 3221.9, 4983.4, 3225.9, 4974.1]],
  [3232.8, 5118.5, [3254.4, 5139.3, 3244.8, 5128.6, 3235.3, 5115.8, 3227.1, 5102.2, 3221.1, 5089.2]],
  [3327.6, 5055.6, [3360.3, 5026.9, 3355.6, 5036.6, 3347.7, 5048.4, 3338.8, 5056.4, 3329.1, 5065.4, 3318.4, 5073.2, 3307.8, 5077.0, 3295.7, 5082.5, 3281.5, 5086.9]],
  [3374.6, 5015.1, [3385.2, 5020.0]],
];

export function settle(buildings) {
  settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
  for (const b of buildings) if (b.look?.startsWith('ener')) b.doors = houseAt(DOORS, b.r[0])?.[2];
}
