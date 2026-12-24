// Jakobsdalsgatan's four blocks of 1928 to 1932 (N. Olsson, G. Ålander and others) round green courts: red or yellow brick, five to six floors, a roof of its own for every house.
// The blocks are cut in pipeline/blocks/jakobsdalsgatan.py. Roofs off the city's aerial photo of 2025; which house is red and which yellow is seen only where a wall
// leans into the photo: docs/reference/skar.md says where that is.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#85584a', DARK = '#73493f', YELLOW = '#b39b74', PALE = '#c2b18e';
const CREAM = '#d9cba3'; // render towards the court
const IRON = '#3b3d3c';

// [x, z, wall, colour of the roof, 1 for tiles and 0 for sheet, wall towards the court]
const HOUSES = [
  // the northern block, open to the south
  [1794, 1155, RED, '#874a45', 0, CREAM], [1794, 1178, RED, '#555d63', 0], [1803, 1199, RED, '#575f65', 0], [1821, 1146, RED, '#8b4d48', 0, CREAM], [1832, 1162, RED, '#555d63', 0], [1832, 1179, YELLOW, '#60696f', 0],
  // the one south of it
  [1837, 1206, YELLOW, '#775e60', 0, CREAM], [1861, 1198, RED, '#765b5c', 0, CREAM], [1869, 1213, YELLOW, '#8d9aa0', 0, CREAM], [1876, 1238, YELLOW, '#626b71', 0, CREAM], [1880, 1265, PALE, '#b9623f', 1],
  [1859, 1272, YELLOW, '#93544e', 0], [1840, 1278, YELLOW, '#8dac9d', 0], [1820, 1283, RED, '#7f5f56', 0], [1812, 1266, RED, '#b45a3b', 1], [1808, 1251, RED, '#b8603f', 1], [1808, 1236, YELLOW, '#7e5d56', 0, CREAM], [1833, 1226, CREAM, '#909ca2', 0],
  // the one with two courts
  [1826, 1319, RED, '#88484a', 0, CREAM], [1843, 1312, RED, '#a08478', 0, CREAM], [1859, 1307, DARK, '#8c514c', 0, CREAM], [1876, 1303, RED, '#8d504b', 0, CREAM], [1894, 1302, RED, '#b65f41', 1, CREAM],
  [1902, 1321, RED, '#8b494c', 0, CREAM], [1909, 1339, RED, '#a96b3f', 1], [1915, 1360, RED, '#8a4841', 0], [1897, 1371, RED, '#90524d', 0], [1880, 1373, YELLOW, '#82908f', 0], [1867, 1353, RED, '#7d4741', 0], [1839, 1358, YELLOW, '#8b9691', 0], [1831, 1339, RED, '#727a7d', 0],
  // the southern one
  [1889, 1408, RED, '#586164', 0, CREAM], [1906, 1400, RED, '#8b4e4b', 0, CREAM], [1926, 1395, RED, '#cfd0ca', 0, CREAM], [1937, 1417, RED, '#606a6d', 0], [1893, 1430, RED, '#5a6368', 0],
];

const ENDS = new Set([1803, 1832, 1937, 1893]); // x of the houses that end a row: their roofs slope on that side too

export const LOOKS = {};
const listed = HOUSES.map(([x, z, wall, roof, tiled, court]) => {
  const look = `jakobsdal${x}x${z}`;
  LOOKS[look] = { style: LAMELLA, walls: [wall], brick: wall === CREAM ? 0 : 1, foot: [1.1, '#8b857c'], roof: ENDS.has(x) ? 'hipped' : 'gabled', pitch: 0.55, tiles: 1, joined: [7, 0.55], rail: IRON, balcony: { cols: [IRON], every: 6, min: 14, from: 1 }, ...(tiled ? { felt: roof } : { sheet: roof }), ...(court && { yard: court }) };
  return [x, z, look];
});

export const settle = (buildings) => settleHouses(buildings, listed, LOOKS);
