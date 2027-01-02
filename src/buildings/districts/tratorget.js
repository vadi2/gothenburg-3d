// Trätorget, 1953 to 1957, HSB's architects (T56): the shops under a green roof and those across the square, the cottage Lindekulla. The houses round it are in brick-estate.js.
// After text and photos in the city museum's programme and the photo from the air of 2025 (docs/reference/kalltorp.md, "Trätorget"). Those photos are black and white: tones are a guess.
import { MODERN, WOOD } from '../styles.js';
import { box } from './rosendal.js';
import { houseAt } from './settle.js';

const COPPER = '#a3c0ae';
const shops = (more) => ({ style: MODERN, walls: ['#a8644c'], brick: 1, blind: 1, gable: '#a8644c', noPlant: 1, street: 1, ...more });
// 3 m high, for room for a shop front, and a flatter roof than surveyed, so that it ends below the windows of the long house: the ground here is higher than in the survey
const row = shops({ roof: 'skillion', sheet: COPPER, falls: [9000, 860], pitch: 0.12, eaves: 0.2, shop: { to: [[1, 0]], h: 2.15, canopy: COPPER, portal: null } });

/** The floors of the row's three pieces, m above the sea: x, z of the middle. The square is level in the survey, 68.5 m, but the game's coarser ground climbs 1.5 m along the row: in one piece its southern end lay under the paving. */
const FLOORS = [[5107.15, -845.65, 69.85], [5106.05, -859.9, 69.45], [5105, -874.05, 69]];

export const HOUSES = [
  // The shops: one row under a single slope of green sheet against the long house and round its end, one across the square with a flat dark roof and solar panels
  ...FLOORS.map(([x, z]) => [x, z, row, 30, 1]),
  [5097.05, -881.15, shops({ roof: 'flat', felt: COPPER, cap: COPPER }), 41, 1],
  [5133.85, -857.6, shops({ roof: 'flat', felt: '#56626b', cap: '#3c4448', works: [box(5134.5, -860, 11.5, 5.5, 0.3, 'panel')], shop: { to: [[-1, 0], [0, 1]], h: 2.6, canopy: '#4d565b', portal: null } })],
  // Lindekulla, of the 1890s, one floor, pale boards, tiles
  [5246, -851, { style: WOOD, walls: ['#e6e0cd'], roof: 'gabled', tiles: 1, felt: '#c0663f', pitch: 0.65, dormers: 'gables' }],
];

/** The long house behind it: the survey has its eaves at 81.4 m and the roof of the shops at 71.2 to 72.2 m, so its three floors of homes begin above that, this many metres higher than the ground at its highest corner. */
const LONG = [[5099.3, -844.45, 1.9]];
export function settle(buildings) {
  for (const b of buildings) {
    const floor = houseAt(FLOORS, b.r[0]), homes = houseAt(LONG, b.r[0]);
    if (floor) { b.floor = floor[2]; b.exact = 1; }
    if (homes) b.cellar = homes[2];
  }
}
