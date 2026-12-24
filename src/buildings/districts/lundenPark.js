// Lunden round its park: Prästgårdsängen's three slabs and atrium houses of 1965, the schools on Kärralundsgatan, the test houses on
// Skillnadsgatan, and Pauli backe's terraces of 1978. Sources: docs/reference/lunden.md. PLACES in ../suburbs.js says where the atrium
// houses and the terraces stand.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

/** Walls of green copper between piers of dark pebble-faced concrete, gables of the same, a green storey set back on the roof. */
const slab = (hall, parts) => ({
  style: LAMELLA, hall, walls: ['#68756f'], seed: 80, gable: '#6d635f', fields: { col: '#6d635f', at: Array.from({ length: parts + 1 }, (_, i) => [i / parts - 0.011, i / parts + 0.011].map((v) => Math.min(1, Math.max(0, v)))) }, foot: [2.9, '#625954'],
  roof: 'flat', felt: '#4d5257', cap: '#6f8a82', board: 0.8, set: [2.4, 3.2, '#7d978e'], balcony: { cols: ['#7b7069'], every: 4, from: 2, long: 1 },
});
/** The test houses: a low roof of felt, plain upright boards. */
const boards = (wall) => ({ style: WOOD, walls: [wall], brick: 1, roof: 'gabled', pitch: 0.2, sheet: '#5b5f62', plain: 1 });
const school = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], brick: 1, tiles: 1, ...more });

export const LOOKS = {
  lpSlab9: slab(9, 12), lpSlab9short: slab(9, 8), lpSlab8: slab(8, 8),
  lpShop: { style: LAMELLA, plain: 1, hall: 1, walls: ['#6d635f'], roof: 'flat', cap: '#6f8a82', board: 0.9 },
  // One floor of red brick round a courtyard, black boards up to the roof.
  atrium: { style: LAMELLA, plain: 1, hall: 1, walls: ['#96584a', '#8e5244'], brick: 1, roof: 'flat', cap: '#4a423d', board: 0.85, felt: '#4a4d50' },
  atriumGarages: { style: PLAIN, walls: ['#4a423d'], roof: 'flat', felt: '#4a4d50' },
  // Dark brown brick, white boards along a flat roof of gravel.
  pauliBacke: { style: LAMELLA, plain: 1, walls: ['#4e3a34', '#553e36'], brick: 1, roof: 'flat', cap: '#d3d2ce', board: 0.62, stack: 1, felt: '#77787a' },
  oldLunden: school('#5d3a30', { hall: 4, foot: [3, '#8d887e'] }),
  oldLundenGym: school('#5d3a30', { hall: 2, foot: [1.2, '#8d887e'] }),
  newLunden: school('#b99a66', { hall: 2 }),
  lpTestBrown: boards('#5f4a3d'), lpTestRed: boards('#74402f'), lpTestGrey: boards('#74726a'),
  lpTestCement: { style: LAMELLA, plain: 1, hall: 2, walls: ['#b9bab4'], roof: 'flat', cap: '#5b5f62', felt: '#5b5f62' },
};

// The middle of the box round each house (metres east and south), its look.
const HOUSES = [
  [2398, 99, 'lpSlab9'], [2442, 206, 'lpSlab9short'], [2465, -26, 'lpSlab8'], [2406, 282, 'lpShop'],
  [2523, -37, 'oldLunden'], [2496, -3, 'oldLundenGym'], [2650, -85, 'newLunden'],
  // Skillnadsgatan and its two short streets, 13 houses. The colours are assumed: the photos are black and white.
  [2791, 87, 'lpTestBrown'], [2814, 90, 'lpTestRed'], [2834, 94, 'lpTestGrey'], [2856, 93, 'lpTestCement'], [2788, 110, 'lpTestGrey'],
  [2802, 129, 'lpTestRed'], [2824, 121, 'lpTestBrown'], [2846, 125, 'lpTestRed'], [2794, 160, 'lpTestBrown'], [2815, 158, 'lpTestGrey'],
  [2843, 146, 'lpTestBrown'], [2838, 164, 'lpTestRed'], [2827, 191, 'lpTestBrown'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
