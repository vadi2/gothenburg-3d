// Olskroken north of Redbergsvägen, built anew about 1982: pale walls the colour of sand, stacks of white balconies, brown roofs.
// Read off the city's aerial photo, where the walls that face south lean into view: docs/reference/olskroken.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const block = (walls, more) => ({ style: LAMELLA, walls: [walls], balcony: { cols: ['#e8e6df'], every: 3, from: 1, min: 6 }, ...more });

export const LOOKS = {
  torgSand: block('#d2bb99'), torgPale: block('#d9c6a5'), torgApricot: block('#cba887'),
  // The long house between the square and the railway: red sheet over two set-back floors.
  torgRed: { style: LAMELLA, plain: 1, walls: ['#cbab8e'], roof: 'gabled', sheet: '#a9615a' },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [1902, -1042, 'torgSand'], [1911, -990, 'torgPale'], [1896, -941, 'torgSand'], [1854, -912, 'torgPale'], [1819, -951, 'torgSand'],
  [1828, -882, 'torgPale'], [1897, -881, 'torgSand'], [1937, -942, 'torgPale'], [1957, -983, 'torgSand'],
  [1967, -882, 'torgApricot'], [2004, -896, 'torgApricot'], [1820, -843, 'torgRed'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
