// Gubberoparken, 1937 to 1945: five or six floors of yellow brick under tiled roofs round a park, and the cinema Flamman: docs/reference/gubbero.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = { style: LAMELLA, walls: ['#b59c78', '#baa27f', '#b09671'], brick: 1, roof: 'gabled', tiles: 1, rail: '#c9c3b2' };

const CREAM = '#ded8c2', CINEMA = { style: LAMELLA, plain: 1, walls: [CREAM], roof: 'flat', hall: 1, shut: 1, noPlant: 1, cap: '#55565a', deck: ['#69727a'] };

export const LOOKS = {
  gubbero: YELLOW,
  gubberoTent: { ...YELLOW, felt: '#b8653f' }, // white in the aerial photo of 2025: a builders' tent
  gubberoShops: { style: MODERN, walls: ['#b9b1a1'], roof: 'flat', hall: 1, felt: '#a5a097' }, // one floor of shops, a terrace on top; it lies in shade in the aerial photo
  // 1935: smooth pale plaster; a band of tall windows round the foyer rises with the stairs behind it. The hall is higher.
  flammanFoyer: { ...CINEMA, art: [{ kind: 'flamman', wall: CREAM, min: 0.5, path: [[2065.2, 836.5], [2063.1, 837.2], [2060.4, 837.2], [2057, 835.3], [2055.8, 833.8], [2054.9, 831], [2055.2, 827.7], [2059.8, 818.9]], low: [0.6, 2.9], top: 4.9, rest: 4.8 },
    { kind: 'flammanEntrance', near: [2069.6, 835.7], min: 6, edge: [[2066.2, 834.8], [2072.9, 836.5], [2074.6, 837.5], [2072.7, 839.4], [2069.9, 840.5], [2068.8, 838.8], [2065.2, 836.5]] }] },
  flammanHall: { ...CINEMA, art: [{ kind: 'flamman', wall: CREAM, min: 0.5 }] },
};

// The middle of the box round each house (metres east and south) and its look. The houses of the inner rows and the five towards
// Redbergsvägen are yellow brick in the map already.
const HOUSES = [
  [1764, -749, 'gubbero'], [1774, -721, 'gubbero'], [1779, -701, 'gubbero'], [1783, -681, 'gubbero'], [1787, -661, 'gubbero'], // west of
  [1792, -641, 'gubbero'], [1796, -622, 'gubbero'], [1800, -603, 'gubbero'], [1804, -585, 'gubbero'], [1809, -565, 'gubbero'], // Kobbarnas Väg
  [1813, -544, 'gubbero'],
  [1949, -553, 'gubbero'], [1977, -619, 'gubbero'], [2006, -674, 'gubbero'], [2039, -723, 'gubbero'], [2074, -768, 'gubbero'], // on the slope in the east; hipped
  [2102, -747, 'gubbero'], [2146, -730, 'gubbero'],                                                                            // in OpenStreetMap, and that wins
  [1940, -557, 'gubberoShops'], [1968, -624, 'gubberoShops'], [1998, -680, 'gubberoShops'], [2030, -729, 'gubberoShops'], [2067, -774, 'gubberoShops'],
  [1911, -564, 'gubberoTent'], [2063.9, -823.6, 'flammanFoyer'], [2076.7, -827.5, 'flammanHall'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
