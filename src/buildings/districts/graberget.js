// Gråberget, house by house, from the city's heritage study for its 2011 planning programme (Antikvariskt planeringsunderlag, Gråberget),
// whose map sorts every house by kind: yellow plastered slabs of 1950 with point houses in turn yellow and red along Kabelgatan, slabs of
// the same age clad since in brick or slabs of pebbles, and the large yellow brick blocks of the 1960s and 70s at Blåsutgatan and
// Seglaregatan. Heights are the city's survey; the floors of the point houses and the large blocks are from the study and its photos, the others follow
// from the height. The houses in the study's photos have the fronts and colours seen there, docs/reference/graberget.md says what is assumed.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const YELLOW = '#d9c48f', RED = '#96584a';
const point = (wall, rail) => ({ style: LAMELLA, walls: [wall], rail, roof: 'hipped', tiles: 1 });
const WHITE = '#dcdad2', SHEET = '#b4b8b8', ORANGE = '#d3a04a', MINT = '#a9c9b4', PEBBLES = '#8b8a86', BROWN = '#3f3029', SOUND = 6; // SOUND: of the shader's details, paint that holds
const YARD = [-0.92, -0.38];
const BLASUT = { style: LAMELLA, walls: ['#b28a51'], brick: 1, rail: PEBBLES, board: 0.7 };
const SEGLARE = { style: LAMELLA, plain: 1, walls: ['#b28a51'], brick: 1, roof: 'flat', cap: '#c9ccc9', board: 0.7 };
/** Fronts for the walls with these middles, [east, north]: loggias between piers of brick for some, open galleries for others. */
const byTurns = (loggias, galleries) => [
  ...loggias.map((near) => ({ near, every: 8, parts: [{ from: 0, upto: 0.45, loggias: '#dfded8', n: 1, deep: 0.6 }, { from: 0.45, upto: 1, bands: 1, every: 4.4, gap: 0.9, frame: WHITE }] })),
  ...galleries.map((near) => ({ near, parts: [{ from: 0.02, upto: 0.98, gallery: '#c1b197', every: 6 }] })),
];
export const LOOKS = {
  graYellow: point(YELLOW, RED), graRed: point(RED, YELLOW),
  graSlab: { style: LAMELLA, walls: [YELLOW, '#dccb9e'], rail: '#d8cfb4', roof: 'hipped', tiles: 1 },
  graClad: { style: LAMELLA, walls: ['#c0a093', '#cdb9a0', '#c9ae9f'], roof: 'gabled', tiles: 1 },                    // slabs of pink or beige pebbles
  graCladBrick: { style: LAMELLA, walls: ['#b0584a'], brick: 1, roof: 'gabled', tiles: 1 },                            // new red brick, Blåsutgatan
  graCladYellow: { style: LAMELLA, walls: ['#c39a55'], brick: 1, roof: 'gabled', tiles: 1 },
  graRock: { style: LAMELLA, walls: ['#98604f'], brick: 1, roof: 'hipped', tiles: 1 },                                // red brick on the rock at the northern way in
  graCentre: { style: LAMELLA, walls: ['#b08d55'], brick: 1, plain: 1, roof: 'flat', cap: '#4a4038' },                 // shops on one floor
  // The gallery house round a yard and the end of the slab beside it, 1979; four slabs with bands of windows up one side of each end wall.
  blasutYard: { ...BLASUT, roof: 'gabled', pitch: 0.12, sheet: MINT, cap: MINT, dress: { fronts: [
    ...[[-2657, -1600], [-2644, -1632]].map((near) => ({ to: YARD, near, parts: [{ from: 0, upto: 1, gallery: PEBBLES, every: 7 }] })),
    { to: YARD, near: [-2653, -1624], parts: [{ from: 0, upto: 1, bare: 1, line: '#c9c6bd' }] },
    { to: [-0.38, 0.92], max: 6, parts: [{ from: 0, upto: 1, bare: 1, line: '#c9c6bd' }] }, { to: [0.38, -0.92], max: 6, parts: [{ from: 0, upto: 1, bare: 1, line: '#c9c6bd' }] },
    ...[[0.93, 0.37], [-0.98, -0.21], [0.98, 0.21]].map((to) => ({ to, min: 30, parts: [{ from: 0, upto: 1, boxes: PEBBLES, every: 9 }] })),
  ] } },
  blasutEnd: { ...BLASUT, roof: 'hipped', tiles: 1, felt: '#c9784c' },
  blasut: { ...BLASUT, roof: 'flat', cap: '#4a4038', dress: { fronts: [[-0.98, -0.2], [0.98, 0.2]].map((to) => ({ to, min: 20, parts: [{ from: 0, upto: 1, boxes: PEBBLES, every: 9 }] })).concat([[-0.2, 0.98], [0.2, -0.98]].map((to) => ({ to, max: 16,
    parts: [{ from: 0, upto: 0.05, bare: 1 }, { from: 0.05, upto: 0.37, bands: 1, every: 5, gap: 0.2, frame: BROWN }, { from: 0.37, upto: 1, bare: 1 }] }))) } },
  // Seglaregatan: galleries on one side of the tall ones, sheet and yellow loggias on the other; loggias behind white corrugated sheet and galleries by turns on the long low ones.
  seglare: { ...SEGLARE, dress: { fronts: [
    { to: [0.93, -0.36], min: 20, parts: [
      { from: 0, upto: 0.06, bare: 1 }, { from: 0.06, upto: 0.44, gallery: '#c1b197', post: WHITE, every: 6 }, { from: 0.42, upto: 0.56, stairs: WHITE, edge: '#e0be55' },
      { from: 0.54, upto: 0.94, gallery: '#c1b197', post: WHITE, every: 6 }, { from: 0.94, upto: 1, bare: 1 }] },
    { to: [-0.93, 0.36], min: 20, parts: [
      { from: 0, upto: 0.94, ground: '#a7a49b' }, { from: 0, upto: 0.38, first: 1, bands: SHEET, every: 3.4, frame: WHITE }, { from: 0.38, upto: 0.49, first: 1, loggias: ORANGE },
      { from: 0.49, upto: 0.83, first: 1, bands: SHEET, every: 3.4, frame: WHITE }, { from: 0.83, upto: 0.94, first: 1, loggias: ORANGE }] },
  ] } },
  seglareNorth: { ...SEGLARE, dress: { fronts: byTurns([[-2895, -1826], [-2827, -1769], [-2801, -1750], [-2855, -1812]], [[-2866, -1801], [-2822, -1783], [-2799, -1764], [-2884, -1833]]) } },
  seglareSouth: { ...SEGLARE, dress: { fronts: byTurns([[-2919, -1897], [-2875, -1916], [-2831, -1928]], [[-2908, -1890], [-2882, -1927], [-2836, -1941]]) } },
  // Two old wooden houses: the sailmaker's with a dormer to the street, and the one that was moved here in 1964, with a gable over its middle.
  sailmaker: { style: WOOD, seed: SOUND, walls: ['#d3a557'], roof: 'gabled', dormers: 'gables', tiles: 1, foot: [1.1, '#9a968c'] },
  captain: { style: WOOD, seed: SOUND, walls: ['#ddcf9f'], roof: 'gabled', dormers: 'gables', tiles: 1, corners: '#e6e4de', foot: [0.8, '#9b9b98'] },
  graLow: { style: LAMELLA, walls: ['#b08d55'], brick: 1, plain: 1, roof: 'hipped', tiles: 1 },                         // the nursery, one floor
  cistern: { style: PLAIN, walls: ['#8b8a83'], roof: 'flat', cap: '#77766f', board: 0.5 },                             // 1940: a tank of concrete above ground
};

// Middle of each house on the map (x east, z south, metres), its look, its floors where the study says how many.
const HOUSES = [
  // Point houses, downhill to uphill along Kabelgatan
  [-2554, 1730, 'graYellow', 7], [-2531, 1787, 'graRed', 7], [-2509, 1842, 'graYellow', 7], [-2491, 1897, 'graRed', 7], [-2480, 1953, 'graYellow', 7],
  [-2471, 2012, 'graRed', 7], [-2465, 2059, 'graYellow', 5], [-2432, 2090, 'graRed', 3], [-2392, 2078, 'graYellow', 3],
  [-2375, 2028, 'graRed', 3], [-2369, 1978, 'graYellow', 3], [-2378, 1938, 'graRed', 3],
  // Slabs at Kabelgatan and Vantgatan
  [-2457, 1838, 'graSlab'], [-2396, 1807, 'graSlab'], [-2356, 1877, 'graSlab'], [-2432, 1977, 'graSlab'], [-2337, 2008, 'graSlab'], [-2359, 2093, 'graSlab'], [-2423, 2133, 'graSlab'],
  // Clad: Vantgatan's end, Ärlegatan, Märlspiksgatan, the three north of Blåsutgatan
  [-2454, 1770, 'graClad'], [-2708, 2014, 'graCladYellow'], [-2657, 2067, 'graCladYellow'], [-2630, 2129, 'graCladYellow'],
  [-2570, 2028, 'graClad'], [-2521.4, 1979.6, 'graClad'], [-2510, 2034, 'graClad'], [-2499, 2082, 'graClad'], [-2540, 2105, 'graClad'],
  [-2763, 1592, 'graRock', 5], [-2755, 1624, 'graClad'], [-2743.1, 1654, 'graCladBrick'], [-2548.3, 1967.4, 'graCentre', 1],
  // Blåsutgatan. The row along Kabelgatan is in majorna-slopes.js
  [-2671, 1603, 'blasutYard', 6], [-2702.5, 1644.3, 'blasutEnd'], [-2654, 1678, 'blasut', 7], [-2694, 1686, 'blasut', 7], [-2733, 1694, 'blasut', 7], [-2770, 1707, 'blasut', 5],
  // Seglaregatan: three tall ones, two long low ones
  [-2768, 1809, 'seglare', 7], [-2822, 1858, 'seglare', 7], [-2791, 1915, 'seglare', 7], [-2842.8, 1799.6, 'seglareNorth'], [-2871, 1910, 'seglareSouth'],
  [-2571, 1707, 'sailmaker', 1], [-2733, 1568, 'captain', 2],
  [-2394, 1894, 'graLow', 1],
  [-2665, 1859, 'cistern'],
];
// Gables across the ridge, see gables.js.
const GABLES = { blasutYard: 'W', sailmaker: 'D@0:3', captain: 'U@0:5.6' };

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, floors]) => [x, z, look, undefined, undefined, undefined, floors]), LOOKS);
  for (const b of buildings) if (GABLES[b.look]) b.gables = GABLES[b.look];
  return found;
}
