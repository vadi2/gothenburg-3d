// Gubberoparken, 1937 to 1945: six floors of yellow brick under tiled saddle roofs round a park, and the cinema Flamman: docs/reference/gubbero.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = ['#b59c78', '#baa27f', '#b09671'];

export const LOOKS = {
  gubbero: { style: LAMELLA, walls: YELLOW, brick: 1, roof: 'gabled', tiles: 1, rail: '#c9c3b2' },
  gubberoTent: { style: LAMELLA, walls: YELLOW, brick: 1, roof: 'gabled', tiles: 1, rail: '#c9c3b2', felt: '#b8653f' }, // white in the aerial photo of 2025: a builders' tent
  gubberoShops: { style: MODERN, walls: ['#b9b1a1'], roof: 'flat', hall: 1, felt: '#a5a097' }, // one floor of shops, a terrace on top; it lies in shade in the aerial photo
  flamman: { style: LAMELLA, plain: 1, walls: ['#d9cd9f'], roof: 'flat', hall: 1 }, // 1935: smooth plaster, yellow in the map
};

// The middle of the box round each house (metres east and south) and its look. The houses of the inner rows and the five towards
// Redbergsvägen are yellow brick in the map already.
const HOUSES = [
  [1764, -749, 'gubbero'], [1774, -721, 'gubbero'], [1779, -701, 'gubbero'], [1783, -681, 'gubbero'], [1787, -661, 'gubbero'], // west of
  [1792, -641, 'gubbero'], [1796, -622, 'gubbero'], [1800, -603, 'gubbero'], [1804, -585, 'gubbero'], [1809, -565, 'gubbero'], // Kobbarnas Väg
  [1813, -544, 'gubbero'],
  [1949, -553, 'gubbero'], [1977, -619, 'gubbero'], [2006, -674, 'gubbero'], [2039, -723, 'gubbero'], [2074, -768, 'gubbero'], // on the slope
  [2102, -747, 'gubbero'], [2146, -730, 'gubbero'],                                                                            // in the east
  [1940, -557, 'gubberoShops'], [1968, -624, 'gubberoShops'], [1998, -680, 'gubberoShops'], [2030, -729, 'gubberoShops'], [2067, -774, 'gubberoShops'],
  [1911, -564, 'gubberoTent'], [2075, -826, 'flamman'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
