// The terraces, the flats and the garages at the top of Tuve, x -2000 to -1700, z -5150 to -4380 (T65). Outlines and eaves are the city's survey, party walls and roofs are read off its aerial photo of 2025 (CC0),
// and so is on which side the gardens and the paths lie. Walls, windows and doors are a guess: no photo from the street was at hand. The villas have only their roofs, from the words in the list. docs/reference/tuve-top.md
import { LAMELLA, PLAIN } from '../styles.js';
import { boxMiddle, settleHouses } from './settle.js';

const NORTH = [0, 1], SOUTH = [0, -1], EAST = [1, 0], WEST = [-1, 0]; // east and north
const WHITE = '#e6e4de', NOWHERE = 99;
const window = (win, u, w, ...y) => ({ win, u, w, y });
/** A home of a terrace, `unit` m wide: the parts of its front to the path and to the garden, see terrace.js. */
const home = (wall, unit, path, garden, front, back, more) => ({ style: LAMELLA, seed: 6, walls: [wall], blind: 1, gable: wall, roof: 'gabled', pitch: 0.1, plain: 1, stack: 0,
  terrace: { unit, white: WHITE, fronts: [{ to: path, parts: front }, { to: garden, parts: back }] }, ...more });

/** Two floors, 9.4 m wide, round the gardens between two rows; a field of dark boards between the windows. */
const wide = (path, garden) => home('#c9bda2', 9.4, path, garden,
  [{ door: '#5d4636', u: 4.2, w: 1, over: 1 }, window(1, 5.6, 0.6, 1, 2.1), { board: '#6b5a4a', u: 0.6, w: 3.2, y: [2.35, 3.45], raised: 1 }, window(3, 0.6, 3.2, 0.95, 2.2), window(2, 6.8, 1.8, 0.95, 2.2), window(3, 0.6, 3.2, 3.6, 4.7), window(1, 4.3, 0.8, 3.6, 4.7), window(2, 6.8, 1.8, 3.6, 4.7)],
  [window(3, 0.8, 3.2, 0.3, 2.2), { door: '#8b8f8c', u: 4.4, w: 0.95, glass: 1 }, window(2, 6.2, 2, 0.95, 2.2), { board: '#6b5a4a', u: 0.8, w: 7.4, y: [2.35, 3.45], raised: 1 }, window(2, 0.9, 2, 3.6, 4.7), window(2, 3.8, 2, 3.6, 4.7), window(2, 6.2, 2, 3.6, 4.7)], { brick: 1, sheet: '#5d6b76' });
/** Two floors, 5.6 m wide. */
const narrow = home('#d9d4c6', 5.5, NORTH, SOUTH,
  [{ door: '#5b6b72', u: 0.6, w: 1, over: 1 }, window(2, 2.6, 1.9, 0.95, 2.1), window(1, 0.7, 0.8, 3.5, 4.6), window(2, 2.6, 1.9, 3.5, 4.6)],
  [{ door: '#8b8f8c', u: 0.5, w: 0.95, glass: 1 }, window(3, 1.8, 2.9, 0.3, 2.1), window(2, 0.5, 1.6, 3.5, 4.6), window(2, 3, 1.7, 3.5, 4.6)], { sheet: '#8499a6' });
/** One floor and rooms under the roof, each home a step above the next. */
const green = (unit, path, garden) => home('#e0dbce', unit, path, garden,
  [{ door: '#6d4a35', u: 0.7, w: 1, over: 1 }, window(2, 2.6, 1.6, 0.95, 2.1), window(1, 5, 0.9, 1.1, 2.1)],
  [{ door: '#8b8f8c', u: 0.6, w: 0.95, glass: 1 }, window(3, 2, 3, 0.3, 2.1), window(2, 5.5, 1.3, 0.95, 2.1)]);

export const LOOKS = {
  tuveTopWest: wide(WEST, EAST), tuveTopEast: wide(EAST, WEST), tuveTopNarrow: narrow,
  tuveTopGreenWest: green(8.7, EAST, WEST), tuveTopGreenNorth: green(7.7, NORTH, SOUTH), tuveTopGreenEast: green(7.8, [0.98, -0.19], [-0.98, 0.19]),
  /** Three floors above a cellar that shows: the stairs on the west side, where the paths are, the balconies over the little gardens on the east. */
  tuveTopFlats: { style: LAMELLA, walls: ['#d2c8b4'], brick: 0, roof: 'flat', felt: '#667784', cap: WHITE, stack: 0, sober: 1, lights: 0, noPlant: 1,
    balcony: { cols: [WHITE], from: NOWHERE, to: EAST }, dress: { stacks: [{ to: EAST, every: 8.8, w: 4, deep: 1.4, rail: WHITE, field: '#b9c0c0' }] } },
  tuveTopGarages: { style: PLAIN, plain: 1, walls: ['#cfcabd'], roof: 'flat', gates: [-0.93, 0.35] }, // the row in the north-east; the others know their drive from pipeline/garage_fronts.py
};

const BIG = [[-1989.3, -4955.7, 'tuveTopFlats'], [-1995.7, -4767.8, 'tuveTopFlats'], [-1958.1, -4734, 'tuveTopFlats'], [-1759.1, -5054.8, 'tuveTopGarages']]; // x, z, look
/** The terraces: x and z of the box round the middles of a row or of several, and the look. Between two rows lie their gardens, outside them the paths. */
const ROWS = [
  ...[[-1905, -4775, -1901, -4743], [-1897.5, -4730, -1893.5, -4698], [-1890, -4685, -1886, -4652], [-1849, -4820, -1844.5, -4788], [-1829.5, -4775, -1825, -4742], [-1821.5, -4729, -1817.5, -4697], [-1830, -4684, -1826, -4652]].map((at) => [at, 'tuveTopWest']),
  ...[[-1877.5, -4775, -1873, -4743], [-1870, -4730, -1865.5, -4698], [-1862.5, -4685, -1858, -4652], [-1821, -4820, -1816.5, -4788], [-1801.5, -4775, -1797, -4742], [-1794, -4729, -1789.5, -4697], [-1802.5, -4684, -1798, -4652]].map((at) => [at, 'tuveTopEast']),
  [[-1970, -5104, -1942, -5046], 'tuveTopNarrow'], [[-1848, -5049, -1842, -5009], 'tuveTopGreenWest'], [[-1828, -5047, -1791, -5041], 'tuveTopGreenNorth'], [[-1787, -5034, -1777, -5006], 'tuveTopGreenEast'],
];

/** Gives the terraces, the flats and one row of garages their looks. Before western-villas.js, which gives the villas their roofs. Returns how many it found. */
export function settle(buildings) {
  let found = settleHouses(buildings, BIG, LOOKS);
  for (const b of buildings) {
    if (b.c !== 'terrace' || !b.words || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]), row = ROWS.find(([[x0, z0, x1, z1]]) => x > x0 && x < x1 && z > z0 && z < z1);
    if (!row) continue;
    b.look = row[1]; b.rs = 'gabled'; b.gables = b.words;
    found++;
  }
  return found;
}
