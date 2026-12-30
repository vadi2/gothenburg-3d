// The square round the common house of the allotments in Kungsladugård (T28), after the city's aerial photo of 2025 (CC0), to about half a metre: paving from house to house, a fenced pen for small
// children, tables to eat at, a strip of red brick, a round bed under the flagpole and sand to play on. Which sort a toy is, is a guess. Metres, x east and z south.
import { placesOf } from './skar-play.js';

const disc = (x, z, r) => Array.from({ length: 18 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 9), z + r * Math.sin((i * Math.PI) / 9)]);
const SQUARE = [[-2198.8, 2345.6], [-2196.6, 2345.6], [-2196.2, 2348.2], [-2196.4, 2351.2], [-2194.4, 2353.8], [-2192, 2353.6], [-2186, 2361], [-2186.6, 2364.6], [-2187.3, 2368.2], [-2183.4, 2372.8], [-2195.3, 2387.3], [-2204, 2397.3], [-2209.2, 2403],
  [-2212.7, 2404.4], [-2218.7, 2405.4], [-2225.3, 2405.6], [-2229.2, 2403.4], [-2230.2, 2393.4], [-2229.6, 2389], [-2226, 2383.4], [-2216, 2372.8], [-2207.7, 2363.4], [-2198.6, 2353]];
const PLAY = [[-2174.6, 2370.2], [-2166.2, 2372.4], [-2166.8, 2381.6], [-2178.4, 2374.8], [-2180.6, 2371.2]];
const SANDY = [[-2186.6, 2364.2], [-2184.2, 2361.6], [-2182.6, 2360.8], [-2182.3, 2363.4], [-2181.2, 2365.8], [-2178.8, 2366.8], [-2176.4, 2366.4], [-2174.4, 2367.6], [-2174.4, 2369.4], [-2180.6, 2371.2], [-2183.4, 2372.8], [-2187.3, 2368.2]];
const PEN = [[-2214, 2384.1], [-2214.1, 2383.2], [-2209.1, 2377.7], [-2207.8, 2377.6], [-2202.3, 2382.3], [-2202.1, 2383.4], [-2206.4, 2389], [-2209, 2389]];
const POLE = [-2192.1, 2348.8];

/** For BESIDE in features/pitches.js; the later is seen. */
export const ALLOTMENT_GROUND = [
  ['yardgrey', SQUARE],
  ['paved', SANDY], ['paved', PLAY],
  ['sand', disc(-2179.3, 2363.7, 3)],
  ['court', PEN],
  ['johannebergRed', [[-2203.4, 2370.2], [-2195.4, 2362.6], [-2194.2, 2363.8], [-2202.2, 2371.4]]],
  ['mud', disc(...POLE, 2.9)],
];
/** Nothing is planted there by chance. */
export const ALLOTMENT_KEPT = [SQUARE, SANDY, PLAY, disc(-2179.3, 2363.7, 3.4), disc(...POLE, 3.6)];

const ALONG = 0.8; // the long tables stand along the square
/** For placePlay(). */
export const allotmentPlay = (ctx) => placesOf(ctx, [
  [-2207, 2372, 18, [
    ['rocker', -2205.2, 2380.8, 0.4, 0.3, 0], ['rocker', -2210.4, 2381.2, 1.2, 0.7, 2],
    ['greenTable', -2202.8, 2363.6, ALONG, 0.3, 3], ['greenTable', -2201.8, 2365.1, ALONG, 0.6, 3], ['greenTable', -2200.1, 2360.3, ALONG, 0.8, 3], ['greenTable', -2199.1, 2361.8, ALONG, 0.4, 3],
    ['greenTable', -2213.6, 2377.4, ALONG, 0.5, 3], ['greenTable', -2216.1, 2380, ALONG, 0.2, 3],
  ]],
  [-2175, 2371, 14, [['swings', -2169.6, 2376, -0.1, 0.4, 3], ['rocker', -2174.3, 2373.4, 0.5, 0.6, 1], ['rocker', -2183.4, 2367.2, 0.9, 0.3, 0], ['greenBench', -2171.8, 2371.4, -0.25, 0.5, 0]]],
]);

/** What stands in the lists of gardens.js: list, x, z, turn, luck (which also picks its colour). */
export const ALLOTMENT_THINGS = [
  ['table', -2193.6, 2360.7, 0.85, 0.6], ['table', -2189.6, 2364.2, 0.85, 0.7],
  ...Array.from({ length: 7 }, (_, i) => { const a = (i * 2 * Math.PI) / 7 + 0.3; return ['roses', POLE[0] + 1.75 * Math.cos(a), POLE[1] + 1.75 * Math.sin(a), -a, (i * 0.382) % 1]; }),
];

/** Clipped hedges round it, open where a path goes out, at the lamp by (-2193, 2386) and before the door of the cottage at (-2208, 2357): from, to, how wide and high, m. */
export const ALLOTMENT_HEDGES = [
  [[-2183.4, 2374.4], [-2191.9, 2384.6]], [[-2196.8, 2390.4], [-2204.2, 2399]], [[-2204.2, 2399], [-2208.6, 2403.4]],
  [[-2217, 2372], [-2222.4, 2377.8]], [[-2209, 2363], [-2214.8, 2369.6]], [[-2200.2, 2353.4], [-2204.3, 2358]], [[-2205.9, 2359.8], [-2207.2, 2361.2]], [[-2231.2, 2391.6], [-2230.4, 2402.4]],
].map(([a, b]) => ({ a, b, wide: 0.6, h: 1.1, kind: 'hedge' }));
