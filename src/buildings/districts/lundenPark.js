// Lunden round its park: Prästgårdsängen's three slabs and atrium houses of 1965, the schools on Kärralundsgatan, the test houses on
// Skillnadsgatan, and Pauli backe's terraces of 1978. Sources: docs/reference/lunden.md. PLACES in ../suburbs.js says where the atrium
// houses and the terraces stand.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

/** `parts` between the piers, `every` bays (3.3 m) wide, so that a pier (`half` its width, as a part of the wall) stands between two windows. Walls of green copper between piers of dark pebble-faced concrete, gables of the same, a green storey set back on the roof. */
const slab = (hall, parts, every, half) => ({
  style: LAMELLA, hall, walls: ['#68756f'], seed: 80, gable: '#6d635f', fields: { col: '#6d635f', at: Array.from({ length: parts + 1 }, (_, i) => [i / parts - half, i / parts + half].map((v) => Math.min(1, Math.max(0, v)))) }, foot: [2.9, '#625954'],
  roof: 'flat', felt: '#4d5257', cap: '#6f8a82', board: 0.8, set: [2.4, 3.2, '#7d978e'], balcony: { cols: ['#7b7069'], every, from: every >> 1, long: 1 },
});
/** The test houses: plain upright boards and a low roof, felt in truth and grey sheet here. */
const boards = (wall) => ({ style: WOOD, walls: [wall], brick: 1, roof: 'gabled', pitch: 0.2, sheet: '#5b5f62', plain: 1 });
const school = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], brick: 1, tiles: 1, ...more });

export const LOOKS = {
  lpSlab9: slab(9, 17, 3, 0.005), lpSlab9short: slab(9, 8, 4, 0.008), lpSlab8: slab(8, 8, 4, 0.008),
  lpShop: { style: LAMELLA, plain: 1, hall: 1, walls: ['#6d635f'], roof: 'flat', cap: '#6f8a82', board: 0.9 },
  // One floor of red brick round a courtyard, black boards up to the roof.
  atrium: { style: LAMELLA, plain: 1, hall: 1, walls: ['#96584a', '#8e5244'], brick: 1, roof: 'flat', cap: '#4a423d', board: 0.85, felt: '#4a4d50' },
  atriumCopper: { style: LAMELLA, plain: 1, hall: 1, walls: ['#96584a'], brick: 1, roof: 'flat', cap: '#4a423d', board: 0.85, felt: '#7fa294' },
  atriumGarages: { style: PLAIN, walls: ['#4a423d'], roof: 'flat', felt: '#4a4d50' },
  // Dark brown brick, white boards along a flat roof of gravel.
  pauliBacke: { style: LAMELLA, plain: 1, walls: ['#4e3a34', '#553e36'], brick: 1, roof: 'flat', cap: '#d3d2ce', board: 0.62, stack: 1, felt: '#77787a' },
  oldLunden: school('#5d3a30', { hall: 4, foot: [3, '#8d887e'] }),
  oldLundenGym: school('#5d3a30', { hall: 2, foot: [1.2, '#8d887e'] }),
  newLunden: school('#b99a66', { hall: 2 }),
  // The sports hall: pale yellow panels without windows. The wings beside it: tiles over plaster of the same colour.
  lundenHall: { style: LAMELLA, plain: 1, blind: 1, walls: ['#dccf9f'], gable: '#dccf9f', roof: 'flat', cap: '#8b8c88', felt: '#4d5257' },
  lundenWings: { style: LAMELLA, plain: 1, tiles: 1, walls: ['#dccf9f'], hall: 2, felt: '#b4603f' },
  lpPavilion: { style: LAMELLA, plain: 1, hall: 2, walls: ['#d8d6ce'], roof: 'flat', cap: '#e6e6e2', felt: '#b1b5b2' },
  lpPavilionLink: { style: LAMELLA, plain: 1, hall: 1, walls: ['#d8d6ce'], roof: 'flat', cap: '#e6e6e2', felt: '#b1b5b2' },
  lpTestBrown: boards('#5f4a3d'), lpTestRed: boards('#74402f'), lpTestGrey: boards('#74726a'),
  lpTestCement: { style: LAMELLA, plain: 1, hall: 2, walls: ['#b9bab4'], roof: 'flat', cap: '#5b5f62', felt: '#5b5f62' },
};

// The middle of the box round each house (metres east and south), its look.
const HOUSES = [
  [2398, 99, 'lpSlab9'], [2442, 206, 'lpSlab9short'], [2465, -26, 'lpSlab8'], [2406, 282, 'lpShop'], [2455, 281, 'lpShop'],
  [2523, -37, 'oldLunden'], [2496, -3, 'oldLundenGym'], [2650, -85, 'newLunden'],
  [2604, -7, 'lundenWings'], [2606, 50, 'lundenHall'], [2604, 80, 'lpPavilion'], [2604, 99, 'lpPavilionLink'], [2617, 117, 'lpPavilion'],
  [2508, 345, 'atriumCopper'], [2736, 293, 'atriumGarages'], [2751, 293, 'atriumGarages'],
  // Skillnadsgatan and its two short streets, 13 houses. The colours are assumed: the photos are black and white.
  [2791, 87, 'lpTestBrown'], [2814, 90, 'lpTestRed'], [2834, 94, 'lpTestGrey'], [2856, 93, 'lpTestCement'], [2788, 110, 'lpTestGrey'],
  [2802, 129, 'lpTestRed'], [2824, 121, 'lpTestBrown'], [2846, 125, 'lpTestRed'], [2794, 160, 'lpTestBrown'], [2815, 158, 'lpTestGrey'],
  [2843, 146, 'lpTestBrown'], [2838, 164, 'lpTestRed'], [2827, 191, 'lpTestBrown'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
