// Skår north of z 1700: dormers of Jakobsdalsgatan's blocks, of two villas and of the long house at 2556,1344, one by one off the city's aerial photo of 2025, moved back by the lean of the houses in it.
// Where the game's roof ends in a hip that the real one does not have, they stand up to two metres to the side, some with a window less, and five by a neighbour are left out.
// That their fronts have windows, and how many, is a guess; so are the dormers on slopes that lie in deep shadow there: none are listed. docs/reference/skar-north.md
import { houseAt } from './settle.js';

const RED = '#a4483f', WHITE = '#dfe0da', PINK = '#c39a8c', GREY = '#5d676f', PALE = '#8d979c', ORANGE = '#b9623f';

// [x, z of the house's middle, [x, z of the middle of a front, windows side by side, colour], …]
const HOUSES = [
  // the northern block, to the east
  [1832, 1162, [1836.2, 1157.2, 1, RED]], [1832, 1179, [1840.6, 1177.5, 2, GREY]],
  // the one south of it
  [1808, 1236, [1806, 1229.8, 3, '#8d7a6c'], [1811.8, 1227.7, 2, '#6d6a62']], [1833, 1226, [1823, 1224.4, 2, GREY]],
  [1869, 1213, [1873.9, 1207.5, 1, PALE], [1873.8, 1210.2, 1, PALE], [1874.4, 1213.2, 1, PALE], [1875.7, 1215.6, 1, PALE]],
  [1876, 1238, [1877.9, 1225, 2, GREY], [1880.1, 1233, 2, GREY], [1882.8, 1242.6, 2, GREY], [1884.7, 1248.1, 2, GREY]],
  // the one with two courts
  [1843, 1312, [1840, 1307.9, 1, PINK], [1843.2, 1307, 1, PINK]], [1859, 1307, [1858.5, 1313.6, 4, RED]],
  [1876, 1303, [1872, 1298.6, 1, PINK], [1875.2, 1297.8, 1, PINK], [1873, 1310.4, 1, RED], [1876.5, 1308.4, 3, RED], [1881, 1307.7, 1, RED]],
  [1894, 1302, [1904.3, 1307.2, 1, ORANGE]], [1902, 1321, [1907.5, 1318.4, 1, RED], [1910.6, 1324.4, 1, RED]], [1909, 1339, [1916.5, 1341.8, 1, ORANGE]],
  [1897, 1371, [1896, 1378, 1, RED]], [1915, 1360, [1909.1, 1373.5, 1, RED]],
  // the southern one
  [1889, 1408, [1883.3, 1410, 1, PINK]], [1906, 1400, [1908.9, 1392.5, 1, RED]],
  [1926, 1395, [1916.9, 1388.8, 2, WHITE], [1935.8, 1396.6, 2, WHITE], [1938, 1399.1, 1, WHITE]],
  [1937, 1417, [1940.6, 1406.6, 1, PINK], [1943.6, 1418, 1, PINK], [1929.6, 1424.4, 1, PINK]],
  // the corner in the south-east of the second block: the pale crown of its round bay
  [1880, 1265, [1886.5, 1270.8, 2, '#c3cbcd']],
  // villas
  [2141, 1004, [2138.5, 998.6, 3, '#8b979f'], [2147.7, 1001.6, 1, '#8b979f'], [2134.6, 1006.4, 1, '#8b979f']],
  [2286, 1165, ...[0, 1, 2, 3, 4].map((i) => [2280.4 + i * 0.5, 1162 + i * 2, 1, '#a9623c'])], // five in a row to the street
  // the long house: two broad ones to the east, one in each hipped end
  [2556, 1344, [2561.4, 1338.6, 2, '#8f7a6c'], [2561, 1348, 2, PALE], [2556.6, 1326.6, 2, PALE], [2555.2, 1361.4, 2, PALE]],
];

// Cut into the northern slope, with a red front above it; and the chimney.
const TOPS = [[2558, 948, { kind: 'stack', w: 0.9, d: 0.7, at: [2561.1, 947.6] }, { kind: 'terrace', w: 5.4, d: 2.6, at: [2557.8, 944.8], over: 1.4, col: '#8d4a42' }]];

const PANES = [[2556, 1344, 'W'], [2151, 1060, 'EW'], [2033, 1154, '']]; // roof windows in a row: the slopes that have them, no others; '': none

export const LOOKS = {}; // each keeps the look that its table gave it

export function settle(buildings) {
  for (const b of buildings) {
    if (b.mh) continue;
    b.perched ??= houseAt(HOUSES, b.r[0])?.slice(2);
    b.tops = houseAt(TOPS, b.r[0])?.slice(2) ?? b.tops;
    const panes = houseAt(PANES, b.r[0]);
    if (panes) b.panes = panes[2];
  }
  return 0; // counted where they got their look
}
