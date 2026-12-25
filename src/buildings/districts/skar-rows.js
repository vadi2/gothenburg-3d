// The seven terraced rows between Gulsparvsgatan and the motorway in Skår: the colour of the tiles and of the dormers' own roofs, home by home, off the city's aerial photo of 2025: the middle value of
// the western slope, so that a dormer, a roof window or a chimney does not count; one value for homes that lie under one roof there. The dormers, in skar-roofs.js, are a quarter darker than there: sheet comes out light in the game.
// docs/reference/skar.md
import { houseAt } from './settle.js';

const WORN = '#9f8b7d', RUST = '#b68a74', BROWN = '#9a7c75', ROSE = '#b59086', SALMON = '#be8b74', CLAY = '#b88d75', MAUVE = '#706368', PINK = '#8a6b67';

// [x, z of the home's middle, tiles, colour of each dormer in the order of skar-roofs.js or one for all; 0: like the tiles]. Homes of these rows that are not here are plainly orange there, and had that colour already
const HOMES = [
  // 2380, 1980
  [2362, 1944, WORN], [2366, 1951, WORN], [2369, 1958, RUST], [2372, 1965, RUST], [2376, 1972, WORN], [2379, 1979, WORN], [2383, 1986, WORN], [2386, 1993, '#a58a78'],
  [2389, 2000, '#b08b76'], [2393, 2007, '#ae8a75'], [2396, 2014, '#b58d76'],
  // 2543, 2180
  [2540, 2164, '#b08b80', ['#793437']], [2542, 2173, '#aa8070'], [2544, 2182, '#a58478', ['#919596']], [2546, 2191, '#c9906f', ['#7a7d80']], [2548, 2200, '#be917d'], [2550, 2209, '#d6a088', ['#857d78']],
  // 2583, 2215
  [2578, 2194, '#958173', [0, '#82512d']], [2581, 2205, '#968176', ['#8d7c73']], [2583, 2216, '#a5806c', [PINK]], [2586, 2226, '#a97f66', [MAUVE, MAUVE, PINK, MAUVE]],
  // 2422, 2065
  [2411, 2044, '#9a8878'], [2414, 2050, '#9a8878'], [2417, 2056, CLAY], [2420, 2063, CLAY], [2424, 2069, CLAY], [2427, 2076, CLAY], [2430, 2082, '#958678'],
  // 2505, 2157
  [2498, 2133, BROWN], [2500, 2140, BROWN], [2502, 2146, BROWN], [2504, 2153, BROWN], [2506, 2160, BROWN], [2508, 2167, BROWN], [2511, 2174, BROWN], [2513, 2181, BROWN],
  // 2469, 2133
  [2463, 2113, ROSE], [2465, 2119, ROSE], [2467, 2126, ROSE, ['#9c9487']], [2469, 2133, ROSE], [2473, 2146, ROSE], [2475, 2153, ROSE],
  // 2338, 1914
  [2329, 1895, SALMON], [2331, 1900, SALMON], [2334, 1906, SALMON], [2336, 1911, SALMON], [2339, 1916, SALMON], [2342, 1921, SALMON], [2344, 1926, SALMON], [2347, 1932, SALMON],
];

export const LOOKS = {}; // each keeps the look that its table gave it

export function settle(buildings) {
  for (const b of buildings) {
    if (b.look !== 'skarTerrace') continue;
    const [, , tiles, tin] = houseAt(HOMES, b.r[0]) ?? [];
    if (tiles) b.rc = tiles;
    if (tin) b.tin = tin;
    if (b.gables?.includes('X')) b.panes = ''; // a roof window by lot came out half buried in the gable
  }
  return 0; // counted where they got their look
}
