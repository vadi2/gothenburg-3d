// The building site between the flats in Åby, Mölndal (T59). Its outline is OpenStreetMap's (landuse=construction); no photo from above that the game may use reaches so far south, so what stands on it, the fence and the gate are made up. Format: ../far.js.
import { fence } from '../kviberg-grounds.js';
import { cores } from '../stacks.js';

export const COURTS = [
  ['#87837a', [[2142.5, 6036.5], [2175.5, 6021], [2193, 6058], [2191, 6094], [2188.5, 6118], [2166, 6115.5], [2165.5, 6109.5], [2154, 6109.5], [2154, 6101.5], [2143.5, 6101], [2148.6, 6063.5]]],
];

export const GOODS = [
  ...[0, 1, 2].map((i) => ['hut', 2152.4 + 7.2 * i, 6035.6 - 3.4 * i, 25, '#d9d8d2']), ['container', 2177.1, 6030.7, -65, '#4d6b80'], ['container', 2180.3, 6037.4, -65, '#8a4a3a'],
  ['timber', 2184.5, 6072, 4, '#b99a6c', 4.8, 1.1], ['timber', 2184.4, 6077.6, 4, '#c2a273', 4.8, 1.1], ['skip', 2184, 6086, 4, '#8d938c', 5.6, 2.2],
];
export const HEAPS = [[2160.5, 6096.5, 5.6, 4, 2.3, 10, '#7f7460'], [2172, 6100.5, 4.6, 3.6, 1.8, -20, '#8c8474']];
export const BLOCKS = [
  ...cores(GOODS), [2160, 6052, 5.8, 1, 0.8, 26, '#c3c1b8'], [2160.6, 6050.6, 5.8, 1, 0.8, 26, '#b9b7ae'],
  // from the gate in the east round by the south and west: open there from z 6095 to 6101
  ...fence([[2190, 6101], [2188, 6117], [2166.8, 6114.8], [2166.2, 6108.8], [2154.8, 6108.8], [2154.8, 6100.8], [2144.2, 6100.3], [2149.2, 6063.6], [2143.3, 6036.8], [2175.2, 6021.9], [2192.3, 6058.2], [2190.4, 6095]], 2, 11),
];
