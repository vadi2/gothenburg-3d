// Jakobsdalsgatan's four blocks of 1928 to 1932 (N. Olsson, G. Ålander and others) round green courts: red or yellow brick, five to six floors, a roof of its own for every house.
// The blocks are cut in pipeline/blocks/jakobsdalsgatan.py. Roofs off the city's aerial photo of 2025; which house is red and which yellow is seen only where a wall
// leans into the photo: docs/reference/skar.md says where that is. 20 of the 36 roofs change colour at the ridge: docs/reference/skar-north.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#85584a', DARK = '#73493f', YELLOW = '#b39b74', PALE = '#c2b18e';
const CREAM = '#d9cba3'; // render towards the court
const IRON = '#3b3d3c';
const SLATE = '#4a5158', SHEET = '#96483f'; // five of the six roofs of the northern block: to the street, and to the court

// [x, z, wall, colour of the roof, 1 for tiles and 0 for sheet, wall towards the court or 0; and where the slope to the court has another colour:
// that colour, always sheet, and a point in the court, x and z, that this slope falls to]
const HOUSES = [
  // the northern block, open to the south
  [1794, 1155, RED, SLATE, 0, CREAM, SHEET, 1808, 1160], [1794, 1178, RED, SLATE, 0, 0, SHEET, 1815, 1178], [1803, 1199, RED, SLATE, 0, 0, SHEET, 1808, 1180], [1821, 1146, RED, SLATE, 0, CREAM, SHEET, 1815, 1165], [1832, 1162, RED, SLATE, 0, 0, SHEET, 1815, 1165], [1832, 1179, YELLOW, '#60696f', 0],
  // the one south of it
  [1837, 1206, YELLOW, '#775e60', 0, CREAM], [1861, 1198, RED, '#46474b', 0, CREAM, '#85665f', 1853, 1225], [1869, 1213, YELLOW, '#8d9aa0', 0, CREAM], [1876, 1238, YELLOW, '#626b71', 0, CREAM], [1880, 1265, PALE, '#b9623f', 1, 0, '#94433b', 1860, 1250],
  [1859, 1272, YELLOW, '#93544e', 0], [1840, 1278, YELLOW, '#8dac9d', 0, 0, '#524a4e', 1840, 1250], [1820, 1283, RED, '#7f5f56', 0], [1812, 1266, RED, '#b45a3b', 1], [1808, 1251, RED, '#b8603f', 1], [1808, 1236, YELLOW, '#7e5d56', 0, CREAM], [1833, 1226, CREAM, '#909ca2', 0],
  // the one with two courts
  [1826, 1319, RED, '#88484a', 0, CREAM], [1843, 1312, RED, '#5c5256', 0, CREAM, '#a08478', 1843, 1340], [1859, 1307, DARK, '#43474b', 0, CREAM, '#a0544e', 1864, 1335], [1876, 1303, RED, '#4b464a', 0, CREAM, '#a0504a', 1881, 1330], [1894, 1302, RED, '#6a564a', 0, CREAM, '#b5613f', 1886, 1318],
  [1902, 1321, RED, '#8b494c', 0, CREAM], [1909, 1339, RED, '#a96b3f', 1], [1915, 1360, RED, '#8a4841', 0], [1897, 1371, RED, '#90524d', 0], [1880, 1373, YELLOW, '#7c8787', 0, 0, '#6d5a5b', 1890, 1360], [1867, 1353, RED, '#7f8689', 0, 0, '#8d443c', 1890, 1335], [1839, 1358, YELLOW, '#7c8385', 0, 0, '#9a6259', 1850, 1340], [1831, 1339, RED, '#727a7d', 0, 0, '#8d443c', 1850, 1335],
  // the southern one
  [1889, 1408, RED, '#4d555a', 0, CREAM, '#a0534b', 1905, 1415], [1906, 1400, RED, '#54443f', 0, CREAM, '#a24e48', 1908, 1420], [1926, 1395, RED, '#59616a', 0, CREAM, '#cfd0ca', 1912, 1415], [1937, 1417, RED, '#5e6966', 0, 0, '#9c5049', 1917, 1388], [1893, 1430, RED, '#5a6368', 0],
];

// What stands out of the fronts, by eye from the same photo, where the walls lean into it or a lid shows beyond the eaves: [x, z, side, [what, first window seen from the street, windows wide,
// sheet of the bay, its lid]]. Bays are clad in copper, green or still brown, or painted in the colour of the roof. Walls with neither here may have some that the photo hides.
const N = [-0.3, 0.95], E = [0.955, 0.3], S = [0.28, -0.96], W = [-0.97, -0.24]; // the blocks stand up to 9 degrees askew from these
const GREEN = '#80978b', PATINA = '#a3b5ab', BROWN = '#695249', RUST = '#80574c';
const bay = (k, n, hex = GREEN, lid = PATINA) => ({ kind: 'sheetbay', k, n, hex, lid }), iron = (k, n = 1) => ({ kind: 'ironstack', k, n, hex: IRON });
const FRONTS = [
  [1794, 1155, W, bay(2, 1, BROWN, RUST)], [1803, 1199, W, bay(3, 1)], [1803, 1199, S, bay(0, 1), iron(5, 2)], [1821, 1146, E, bay(3, 1, BROWN, RUST)],
  [1832, 1162, E, bay(1, 1)], [1832, 1179, E, bay(2, 1, BROWN, RUST)], [1832, 1179, S, iron(5, 2)],
  [1837, 1206, W, bay(2, 1)], [1880, 1265, S, bay(3, 2, '#b9b6a2', '#aebcc4'), iron(5)], [1859, 1272, S, iron(0), bay(2, 1), iron(5)], [1840, 1278, S, iron(2, 2)],
  [1820, 1283, W, bay(3, 1)], [1820, 1283, S, iron(0), iron(2), bay(4, 1), iron(6)], [1808, 1236, W, bay(3, 1)],
  [1826, 1319, W, bay(3, 2, BROWN, RUST)], [1909, 1339, E, bay(2, 2, BROWN, '#a96b3f')], [1915, 1360, E, bay(2, 2, BROWN, RUST)], [1915, 1360, S, iron(0), iron(2, 2)],
  [1897, 1371, S, iron(1, 2)], [1880, 1373, S, bay(2, 2, '#b5c0b1', '#8f868c')], [1880, 1373, W, bay(2, 2, GREEN, '#8f868c')], [1867, 1353, S, iron(0, 2)],
  [1839, 1358, W, bay(1, 2, '#c9c3b2', '#cfc9ba')], [1839, 1358, S, iron(1), bay(2, 2, RUST, '#b0655a'), iron(4)],
  [1889, 1408, N, bay(1, 1, BROWN, '#b0655a')], [1926, 1395, E, bay(2, 2, '#7d8784', '#a3a9a6')], [1926, 1395, N, bay(1, 2, '#7d8784', '#b9bbb4')],
  [1937, 1417, S, iron(3)], [1893, 1430, S, bay(2, 2, BROWN, '#4c5459')],
];
const COURTS = [[1806, 1175], [1845, 1240], [1845, 1340], [1892, 1345], [1912, 1425]], STONE = '#a39d90';
const courtOf = (x, z) => COURTS.reduce((p, q) => (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(p[0] - x, p[1] - z) ? q : p));
// Houses with a wall towards the yard that does not face its middle: the ways these walls face, [east, north].
const YARD_WALLS = { '1833x1226': [S, E], '1902x1321': [[-0.94, -0.34]], '1867x1353': [[-0.95, -0.3], [0.94, 0.33]] };
/** The way from the house at x, z to its yard, [east, north]. */
const inwards = (x, z) => { const [cx, cz] = courtOf(x, z), d = Math.hypot(cx - x, cz - z); return [(cx - x) / d, (z - cz) / d]; };
/** The art of the house at x, z: its fronts, and stone round the doors to the street: not in short walls, which stand in a corner of a yard, nor on the side of 1833, 1226 that looks across one. */
const artOf = (x, z) => {
  const [cx, cz] = courtOf(x, z), away = [cx, -cz];
  return [...FRONTS.filter((f) => f[0] === x && f[1] === z).flatMap(([, , to, ...parts]) => parts.map((p) => ({ ...p, to, min: 11, away }))), { kind: 'stoneportal', stone: STONE, away, min: 5, ...(x === 1833 && { skip: E }) }];
};

export const LOOKS = {};
const listed = HOUSES.map(([x, z, wall, roof, tiled, court, inner, atX, atZ]) => {
  const look = `jakobsdal${x}x${z}`;
  LOOKS[look] = { style: LAMELLA, walls: [wall], brick: wall === CREAM ? 0 : 1, foot: [1.1, '#8b857c'], roof: 'gabled', pitch: 0.55, tiles: 1, joined: [7, 0.55], rail: IRON, art: artOf(x, z), balcony: (YARD_WALLS[`${x}x${z}`] ?? [inwards(x, z)]).map((to) => ({ cols: [IRON], every: 6, min: 14, from: 1, to, both: 1 })), ...(tiled ? { felt: roof } : { sheet: roof }), ...(court && { yard: court }), ...(inner && { sheetBy: { col: inner, at: [[atX, atZ]] } }) };
  return [x, z, look];
});

export const settle = (buildings) => settleHouses(buildings, listed, LOOKS);
