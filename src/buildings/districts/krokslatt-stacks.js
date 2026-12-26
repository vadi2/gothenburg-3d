// Balconies of the flats in southern Krokslätt where they really hang. The city's base map (CC0) has the small roof over the top one of every stack; the aerial photos of 2019 to 2025 lean four
// different ways and show the rest, and what the walls look like. See docs/reference/krokslatt-roofs.md. Written by hand from those two, no script fills it.
import { LAMELLA } from '../styles.js';
import { LOOKS as BURAS } from './buras.js';
import { LOOKS as GULDHEDEN } from './guldheden.js';
import { LOOKS as ROOFS } from './krokslatt-roofs.js';
import { LOOKS as MILE } from './molndalsvagen.js';
import { houseAt } from './settle.js';

const WHITE = '#e4e3dd', CREAM = '#e6dcc0', WOOD = '#c9b08a', GLASS = '#c4cdcf', SEDUM = '#7d6a3e';
/** White flats of 2010s round a courtyard: smooth walls, a flat roof under plants. */
const court = (felt, more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: ['#dfe0dc'], roof: 'flat', felt, cap: '#c9cbc8', board: 0.35, ...more });
const RUSKEN = { ...BURAS.burasRusken, walls: ['#cdbf90'] }, SLAB = { ...BURAS.burasSlabBrown, walls: ['#e4dccf'] };

// For each house: [x, z, the look it is made from, colour of the balconies, walls, doors]. A wall: [east, north, its length in metres, where its stacks hang: parts of the length from left to right as seen from outside].
// The wall with most of them comes first: the entrances are on the other side. `doors`: x east and z south, under the white canopies that the photo of 2023 shows.
const HOUSES = [
  // Kvarteret Rusken: slabs with six stacks to the west, the last one alone, and one on the southern end; the stepped row with three to the garden.
  [1787, 2940, RUSKEN, WHITE, [[-0.95, -0.32, 43, 0.01, 0.17, 0.34, 0.49, 0.66, 0.94], [0.32, -0.95, 11, 0.82]], [1787.6, 2926, 1791, 2936.1, 1795.3, 2948.9]],
  [1832, 2928, RUSKEN, WHITE, [[-0.95, -0.31, 44, 0.01, 0.18, 0.34, 0.49, 0.66, 0.93], [0.31, -0.95, 11, 0.87]], [1833.5, 2913.4, 1836.9, 2923.8, 1841, 2936.8]],
  [1878, 2915, RUSKEN, WHITE, [[-0.95, -0.3, 43, 0.01, 0.18, 0.35, 0.5, 0.67, 0.94], [0.3, -0.95, 11, 0.86]], [1879.3, 2900.3, 1882.6, 2910.6, 1886.8, 2923.7]],
  [1734, 2941, RUSKEN, WHITE, [[-0.99, 0.13, 72, 0.05, 0.13, 0.23, 0.32, 0.42, 0.51, 0.61, 0.7, 0.8, 0.94], [-0.13, -0.99, 12, 0.8]], [1743.3, 2912.5, 1741, 2926.8, 1739.3, 2937.3, 1736.5, 2953.8, 1734.8, 2964.5]],
  [1759, 2879, RUSKEN, WHITE, [[-0.93, -0.37, 45, 0.02, 0.15, 0.3, 0.43, 0.58, 0.71], [0.37, -0.93, 11, 0.92]]],
  [1865, 2844, RUSKEN, WHITE, [[-0.94, -0.34, 70, 0.01, 0.12, 0.23, 0.32, 0.42, 0.51, 0.62, 0.71, 0.82, 0.92]]],
  [1768, 2850, RUSKEN, WHITE, [[0.46, -0.89, 20, 0.17, 0.53, 0.83]]],
  [1785, 2837, RUSKEN, WHITE, [[0.47, -0.88, 21, 0.19, 0.5, 0.85]]],
  [1801, 2824, RUSKEN, WHITE, [[0.46, -0.89, 21, 0.16, 0.51, 0.83]]],
  [1818, 2811, RUSKEN, WHITE, [[0.46, -0.89, 21, 0.18, 0.49, 0.84]]],
  [1835, 2797, RUSKEN, WHITE, [[0.47, -0.88, 22, 0.14, 0.46, 0.77]]],
  // Pale slabs by Fridkullagatan, their stacks in pairs. The first three after the photo of 2021 alone.
  [1478, 2694, SLAB, '#dedcd4', [[0.22, -0.98, 59, 0.26, 0.375, 0.48, 0.565, 0.705, 0.79, 0.96], [-0.98, -0.22, 11, 0.9]]],
  [1482, 2739, { ...ROOFS.krokRoofDormers, walls: ['#ded0c2'] }, '#dedcd4', [[0.14, -0.99, 51.3, 0.2, 0.28, 0.42, 0.48, 0.6, 0.67, 0.81, 0.87]]],
  [1549, 2763, SLAB, '#dedcd4', [[-0.22, -0.98, 58, 0.06, 0.24, 0.3, 0.48, 0.54, 0.72, 0.78, 0.97]]],
  [1699, 2963, { ...BURAS.burasPaleHipped, walls: [CREAM] }, '#d9d7ce', [[-0.99, 0.12, 34.6, 0.05, 0.25, 0.38, 0.58, 0.71, 0.91], [-0.99, 0.11, 35.6, 0.04, 0.18, 0.36, 0.57, 0.7, 0.88]]],
  [944, 3235, GULDHEDEN.slabPlanted, '#e4e4df', [[-1, -0.02, 37, 0.06, 0.23, 0.5, 0.76], [1, 0.02, 37, 0.39, 0.61, 0.94], [0.02, -1, 19, 0.17, 0.84]]],
  // The white flats round a courtyard, see pipeline/blocks/krokslatt_courtyard.py.
  [1890, 2475, court(SEDUM), WHITE, [[-0.94, -0.34, 11, 0.52], [-0.34, 0.94, 25, 0.5], [0.34, -0.94, 12, 0.2, 0.5, 0.8]]],
  [1893, 2502, court('#a89f8d', { planted: 0 }), WHITE, [[-0.94, -0.34, 40, 0.01, 0.17, 0.3, 0.45, 0.55, 0.7, 0.84]]],
  [1907, 2524, court(SEDUM), WHITE, [[-0.94, -0.34, 11, 0.63], [0.34, -0.94, 25.5, 0.55]]],
  [1913, 2467, court(SEDUM), WHITE, [[-0.94, -0.34, 10, 0.92]]],
  [1918, 2481, court(SEDUM), WHITE, [[-0.94, -0.34, 21, 0.42, 0.74]]],
  [1927, 2505, court('#6c7478'), WHITE, [[-0.94, -0.34, 32, 0.22, 0.42, 0.72]]],
  // Mölndalsvägen: two blocks round gardens, and the slabs by the river.
  [1903, 2694, MILE.mileWingWest, WOOD, [[0.94, 0.34, 77, 0.1, 0.15, 0.22, 0.27, 0.33, 0.39, 0.46, 0.5, 0.57, 0.63, 0.7, 0.74, 0.81, 0.86, 0.94], [-0.94, -0.35, 69, 0.19, 0.46, 0.72, { cols: [GLASS], wide: 1 }], [0.34, -0.94, 13, 0.28]]],
  [1916, 2644, MILE.mileWing, WOOD, [[0.34, -0.94, 42, 0.05, 0.17, 0.33, 0.46, 0.54, 0.67, 0.83, 0.95]]],
  [1920, 2680, MILE.mileGardenHouse, WOOD, [[0.34, -0.94, 19, 0.09, 0.39, 0.6, 0.9]]],
  [1937, 2660, MILE.mileWingEast, WOOD, [[-0.94, -0.35, 18, 0.1, 0.4, 0.62, 0.92]]],
  [1936, 2716, MILE.mileWing, WOOD, [[0.35, -0.94, 24, 0.23, 0.77], [-0.35, 0.94, 24, 0.11, 0.89], [-0.94, -0.34, 12, 0.77], [0.94, 0.34, 12, 0.22]]],
  [1937, 2766, MILE.mileYard, '#b9bfc0', [[0.35, -0.94, 30, 0.29, 0.46, 0.62, 0.79, 0.96], [-0.35, 0.94, 34, 0.71], [0.37, -0.93, 11, 0.17], [0.37, -0.93, 12.3, 0.82], [0.94, 0.35, 14, 0.15, 0.84], [-0.94, -0.35, 13, 0.12, 0.8], [-0.94, -0.35, 16, 0.38, 0.85], [-0.94, -0.35, 7, 0.49]]],
  [1961, 2758, MILE.mileYard, '#b9bfc0', [[1, 0.09, 36, 0.31, 0.6, 0.8, 0.98], [0.95, 0.3, 19, 0.38, 0.74], [0.35, -0.94, 15, 0.3, 0.79], [-0.35, 0.94, 13, 0.24], [-1, -0.09, 9, 0.62], [-1, -0.08, 14, 0.74], [-0.93, -0.38, 7, 0.77], [0.37, -0.93, 8, 0.65]]],
  [2018, 2950, MILE.mileCream, '#d5d6d2', [[-0.94, -0.35, 60, 0.12, 0.31, 0.39], [-0.85, -0.52, 45, 0.09, 0.23, 0.71], [0.28, -0.96, 22, 0.47], [0.34, -0.94, 13, 0.52]]],
  [2091, 2678, MILE.mileRiver, '#d8e0e3', [[-0.35, 0.94, 34, 0.15, 0.31, 0.48, 0.64, 0.81, 0.95], [0.35, -0.94, 34, 0.24, 0.54, 0.69]]],
  [2093, 2724, MILE.mileRiver, '#d8e0e3', [[-0.94, -0.35, 51, 0.11, 0.34, 0.57, 0.77]]],
  [2136, 2695, MILE.mileRiver, '#d8e0e3', [[0.94, 0.34, 31, 0.15, 0.34, 0.47, 0.73, 0.86], [-0.94, -0.34, 31, 0.21, 0.79, { wide: 1 }]]],
  [2132, 2726, MILE.mileRiverSouth, ['#dfe3e2', '#3f7392'], [[0.34, -0.94, 46, 0.08, 0.21, 0.31, 0.43, 0.53, 0.68, 0.91]]],
];

const PLAY = 0.6; // m: how far the length of a wall may be from the one in the table
/** The `balcony` of a look, see ../suburbs.js, for one wall of the table. */
function stacksOn([east, north, long, ...at], colour) {
  const more = typeof at.at(-1) === 'object' ? at.pop() : null, [min, max] = [long - PLAY, long + PLAY];
  return { cols: [colour].flat(), to: [east, north], min, max, at, every: 1, from: 0, ...more };
}

const name = (i) => `krokStacks${i}`;
export const LOOKS = Object.fromEntries(HOUSES.map(([, , look, colour, walls], i) => [name(i), { ...look, balcony: walls.map((w) => stacksOn(w, colour)) }]));
const NAMED = HOUSES.map(([x, z, look, , , doors], i) => [x, z, { look: name(i), felt: look.felt, doors }]);

/** Runs after krokslatt-roofs.js, whose colours of roofs stay. Returns how many houses it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 9000 || x > 21700 || y > -24000 || y < -33000) continue;
    const house = houseAt(NAMED, b.r[0])?.[2];
    if (!house || b.h < 80) continue; // a car park has the same middle as a block of flats around it
    found++;
    b.look = house.look;
    b.rc ??= house.felt;
    if (LOOKS[house.look].roof === 'flat') b.rs = 'flat';
    if (house.doors) b.doors = house.doors;
  }
  return found;
}
