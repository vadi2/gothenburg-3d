// Olskroken north of Redbergsvägen, built anew about 1982: pale walls the colour of sand, stacks of white balconies, brown roofs.
// Read off the city's aerial photo, where the walls that face south lean into view: docs/reference/olskroken.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const block = (wall, felt) => ({ style: LAMELLA, walls: [wall], balcony: { cols: ['#e8e6df'], every: 3, min: 6 }, felt });

export const LOOKS = {
  torgSand: block('#d2bb99', '#8b7a6d'), torgPale: block('#d9c6a5', '#918173'), torgApricot: block('#cba887', '#8a7560'),
  // The bent house beside the railway bridge: the upper floors set back all round, under red sheet.
  torgRed: { style: LAMELLA, walls: ['#cbab8e'], roof: 'flat', felt: '#ad6a63', cap: '#8f5048', set: [6.5, 4.5, '#b98a72'] },
  // The long bent block at Redbergsplatsen: cream walls behind rows of white balconies, a ridge of orange tiles.
  platsWhite: { ...block('#ddd5c0', '#b4683f'), balcony: { cols: ['#e8e6df'], every: 2, min: 6 }, tiles: 1 },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [1902, -1042, 'torgSand'], [1911, -990, 'torgPale'], [1896, -941, 'torgSand'], [1854, -912, 'torgPale'], [1819, -951, 'torgSand'],
  [1828, -882, 'torgPale'], [1897, -881, 'torgSand'], [1937, -942, 'torgPale'], [1957, -983, 'torgSand'],
  [1967, -882, 'torgApricot'], [2004, -896, 'torgApricot'], [1820, -843, 'torgRed', 145, 1], [2109, -921, 'platsWhite'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
