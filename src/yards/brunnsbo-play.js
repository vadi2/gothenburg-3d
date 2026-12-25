// The yards of Brunnsboskolan and of the housing estate south of it (T72), after the city's aerial photo of 2025, to about half a metre: what the ground is
// made of, and what stands on the playgrounds. Where each thing stands is seen; which sort it is was partly guessed from its shadow. See docs/reference/brunnsbo.md.
import { SQUARE_GROUND } from './brunnsbo-square.js';
import { disc, TOWER_GROUND } from './brunnsbo-towers.js';
import { placesOf, thingsIn } from './skar-play.js';

const LINE = 0.05, SQUARE = 0.54; // m: half as wide as a painted line, and a square of the chess board
function line(x0, z0, x1, z1) {
  const l = Math.hypot(x1 - x0, z1 - z0), u = (-(z1 - z0) / l) * LINE, v = ((x1 - x0) / l) * LINE;
  return ['white', [[x0 + u, z0 + v], [x1 + u, z1 + v], [x1 - u, z1 - v], [x0 - u, z0 - v]]];
}
/** The white squares of a chess board painted round (x, z). */
function chess(x, z, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (i, k) => [x + ((i - 4) * c - (k - 4) * s) * SQUARE, z + ((i - 4) * s + (k - 4) * c) * SQUARE];
  return Array.from({ length: 64 }, (_, n) => [n % 8, n >> 3]).filter(([i, k]) => (i + k) % 2 === 0).map(([i, k]) => ['white', [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)]]);
}

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const BRUNNSBO_GROUND = [
  ['asphalt', [[430.3, -2369.9], [388.1, -2320.5], [391, -2318], [412.5, -2342.4], [434.6, -2366.2]]], // before the garages by Romangatan, to the kerb
  ['asphalt', [[385, -2316.7], [341, -2264.3], [343.5, -2262.1], [387.5, -2314.4]]],
  ['mud', disc(50.2, -2507.4, 11.8)], // Brunnsboskolan: the round pit, bushes round it
  ['sand', disc(50.2, -2507.4, 9.5)],
  ['concrete', [[38.8, -2504.4], [49, -2508.4], [52.5, -2519.2], [53.7, -2519], [50.1, -2508], [48.6, -2494.6], [47.3, -2494.8], [48.6, -2507.1], [39, -2503.5]]], // the ways through it
  ['green', disc(35.8, -2535.2, 5.8)],
  ['green', disc(61.4, -2462, 6.1)],
  ['sand', [[28, -2501.2], [33.4, -2503.4], [36.4, -2496.4], [30.6, -2493.6]]],
  ['green', [[24.4, -2456.2], [30.4, -2458.4], [33.4, -2461.8], [41.8, -2465], [42.8, -2461], [41.6, -2456.2], [38.8, -2452], [34.6, -2448.6], [29.2, -2445.6]]],
  ['sand', [[16.6, -2453.2], [24.4, -2456.2], [29.2, -2445.6], [21.4, -2442]]],
  ['mud', [[11.8, -2462.2], [16, -2464.4], [31.6, -2469.4], [33.4, -2462.2], [30.4, -2458.6], [24.4, -2456.4], [17.8, -2454.8]]], // beds
  ['mud', disc(46.6, -2477.8, 4.9, 3.6)],
  ['mud', disc(61.1, -2489.2, 4)],
  ['mud', [[34.2, -2474], [40, -2477.6], [41.4, -2474], [33.4, -2470]]],
  ['redgravel', [[31.6, -2469.4], [41.4, -2474], [45.4, -2468.2], [41.8, -2465.2], [33.6, -2462.2]]],
  ['concrete', [[-3.2, -2525.2], [-1.6, -2524.8], [-3.6, -2518.4], [-4.5, -2510.2], [-2.4, -2505.3], [1.8, -2502.4], [5.7, -2502.4], [9.4, -2505.4], [11, -2507.8], [10.6, -2509.7], [11.7, -2511], [13.4, -2511.4], [14.9, -2510.2], [15, -2508.5], [14.1, -2506.8], [11.4, -2504.4], [7, -2500.8], [1.4, -2500.6], [-3.7, -2504], [-6.1, -2509.8], [-5.1, -2518.6]]], // a way that ends in a round place on the lawn
  ['asphalt', [[34.6, -2426.2], [104.2, -2461.6], [106.6, -2456.7], [37.1, -2421.4]]], // the running track, three lanes
  ['redgravel', [[104.2, -2461.6], [114.3, -2466.7], [116.8, -2461.9], [106.6, -2456.7]]],
  line(35.4, -2426.2, 104.3, -2461.2),
  line(36.1, -2424.8, 105, -2459.8),
  line(36.9, -2423.4, 105.7, -2458.5),
  line(37.6, -2422, 106.4, -2457.1),
  line(103, -2460.6, 105.2, -2456.4),
  line(46.7, -2489.9, 47, -2485.8), // four squares
  line(46.7, -2489.9, 50.8, -2490.2), // four squares
  line(48.7, -2490, 49, -2486),
  line(46.8, -2487.9, 50.9, -2488.1),
  line(50.8, -2490.2, 51.1, -2486.1),
  line(47, -2485.8, 51.1, -2486.1),
  ['sand', [[-82.4, -2324.6], [-72.6, -2324.6], [-72.6, -2311.4], [-86.6, -2311.2], [-87.8, -2315.4], [-85, -2319.6]]], // the yard of the western block
  ['slab', disc(-92.8, -2313.6, 4.6, 4.3)],
  ['redgravel', [[-105.8, -2337], [-99.8, -2337], [-99.8, -2328.4], [-105.8, -2328.4]]],
  ['asphalt', [[-188, -2314.8], [-185, -2316.6], [-180.8, -2318.2], [-172.6, -2313.6], [-175.4, -2305.8], [-180.2, -2302.2], [-183.2, -2306.4], [-186.6, -2312.6]]], // west of the lane: chess, and a place with seats
  ...chess(-179.8, -2309.6, -0.12),
  ['slab', [[-159.2, -2326.8], [-157.4, -2331], [-152.6, -2334], [-150.2, -2330.4], [-147.2, -2322.6], [-148.4, -2320.2], [-153.2, -2319.6], [-158.6, -2323.2]]],
  ['teal', [[-154.4, -2326.6], [-151.4, -2327.4], [-150.1, -2322.6], [-153.2, -2321.4]]],
  ['sand', [[-0.2, -2340], [9.4, -2339.4], [10, -2328.6], [4.6, -2328], [1.6, -2330.4]]], // the yard of the middle block
  ['slab', [[15.6, -2309.4], [21.4, -2309.4], [21.4, -2302.2], [17.2, -2302.2], [15.6, -2302.8]]],
  ['sand', [[107.2, -2340], [111.4, -2340.2], [113.4, -2338.6], [109, -2329.8], [107, -2330.4]]], // the yard of the eastern block
  ['sand', [[110.2, -2330.6], [117.4, -2330.4], [117.4, -2326.2], [107.2, -2326.6]]],
  ['redgravel', [[115.6, -2324.4], [123.4, -2324.4], [123.4, -2317], [115.6, -2317.2]]],
  ['sand', [[-104, -2379], [-88.6, -2378.6], [-88.9, -2370.2], [-102.4, -2370.2]]], // the long block in the north-west
  ['sand', [[-54.2, -2389.8], [-47, -2394.6], [-36.2, -2394.8], [-36.2, -2392.6], [-51.2, -2385.8]]],
  ['redgravel', [[-51.2, -2400.6], [-36.8, -2400.6], [-36.8, -2395.2], [-47, -2394.6], [-54.2, -2390.4], [-56, -2395.2]]],
  ['redgravel', [[109.6, -2396.4], [113.4, -2396.2], [114, -2387.4], [116.4, -2386.8], [117, -2375.8], [111.6, -2376], [108.2, -2382], [108, -2387], [109.6, -2388]]], // the northern block
  ['sand', [[111.6, -2364], [119.4, -2364], [119.4, -2350.8], [113.4, -2350.8], [111.4, -2356.8]]],
  ['slab', disc(88.2, -2382.8, 3.4)],
  ['mud', disc(99, -2381.3, 3.2)],
  ['green', [[299.2, -2387.6], [301.2, -2387.4], [311.4, -2385.2], [311, -2372.6], [300, -2372.8]]], // between the two slabs
  ['sand', disc(307.2, -2384.6, 3.2, 2.2)],
  ['sand', disc(302.2, -2378.2, 1.7, 2)],
  ['court', [[305.6, -2394.6], [310, -2394.6], [310, -2388.8], [305.6, -2388.8]]],
  ['sand', [[342.4, -2490.6], [349.4, -2490.6], [349.6, -2469.2], [346, -2470.4], [343.6, -2472.8], [342.2, -2477.6]]], // west of the northern slab
  ['sand', [[284.8, -2532.8], [291.4, -2536.6], [298, -2533.4], [299.2, -2528], [293.2, -2523.8], [286, -2524.4], [283.8, -2528]]], // between the point blocks
  ['concrete', [[405, -2209.8], [410.4, -2212.6], [416.4, -2212.8], [422.4, -2209.2], [425, -2202], [423.6, -2196], [420, -2190], [416.4, -2185.8], [411.6, -2184.6], [405, -2198.4]]], // the playground at the end of the terraces
  ['sand', [[411, -2208], [412.8, -2209.8], [422.4, -2205], [421.8, -2201.4], [418.4, -2199], [413.2, -2202]]],
  ['court', [[398.4, -2197.2], [405, -2198.4], [408, -2196.6], [412.8, -2192.4], [414.6, -2187.6], [411.6, -2185.2], [406.8, -2185], [400.8, -2188.2], [398.2, -2193.6]]],
  ['pink', disc(407.4, -2206.8, 2.3)],
  ['teal', disc(407.4, -2206.8, 1.7)],
  ['green', disc(413.2, -2196.6, 1.2)],
  ['pink', disc(410.4, -2197.8, 0.7)],
  ...SQUARE_GROUND, ...TOWER_GROUND,
];

/** Playgrounds the map does not have: middle, how far they reach, their things as [sort, x, z, rot, luck, paint], see play-models.js. */
const PLACES = [
  [39, -2484, 55, [['logs', 35.8, -2535.2, 0.4, 0.3, 3], ['tower', 46.2, -2513.6, 0.5, 0.4, 3], ['rocker', 42.2, -2510, 0.3, 0.6, 3], ['tower', 45.2, -2502.8, 2, 0.7, 3], ['rocker', 32.2, -2499, 0.4, 0.2, 1], ['pyramid', 23.2, -2450.2, 0.5, 0.5, 2], ['logs', 35.2, -2455.6, 0.3, 0.6, 3], ['rocker', 39.4, -2461.2, 0, 0.2, 2], ['rocker', 30.8, -2449.6, 1, 0.8, 2], ['nest', 61.4, -2462.4, 1.2, 0.4, 2]]], // the school
  [-79, -2345, 60, [['swings', -77.8, -2323, 0, 0.3, 3], ['tower', -78.8, -2316, 1.2, 0.4, 3], ['rocker', -81.8, -2318.4, 0.3, 0.5, 0], ['logs', -74.8, -2318.4, 1.6, 0.2, 3], ['swings', -100.2, -2375.4, 0, 0.7, 3], ['tower', -92, -2375.4, 2.8, 0.3, 0], ['rocker', -45, -2390, 0.5, 0.6, 1]]], // the western yard, and the one north of it
  [113, -2341, 23, [['swings', 115.4, -2360.2, 1.6, 0.4, 3], ['rocker', 109, -2335, 0.2, 0.3, 1], ['swings', 113.4, -2328.5, 1.6, 0.8, 3]]], // the eastern yards
  [377, -2683, 30, [['tower', 360.6, -2686.2, 0.5, 0.4, 3], ['swings', 358, -2679.6, 0.4, 0.3, 3], ['rocker', 354.6, -2684, 0.4, 0.5, 1], ['tower', 392.4, -2685.4, 0.6, 0.6, 0], ['nest', 397.6, -2682, 0.3, 0.3, 0], ['rocker', 396, -2688.4, 0.8, 0.4, 2]]], // between the pale towers
];

/** What stands on the playgrounds the map has. */
const GIVEN = [
  [['nest', 252.6, -2450.4, 0.3, 0.4, 0], ['rocker', 249.1, -2452.4, 0.2, 0.3, 1], ['rocker', 254.6, -2446.4, 1, 0.7, 0]],
  [['tower', 347, -2476.4, 0.2, 0.5, 1], ['swings', 344, -2486.6, 1.6, 0.4, 1]],
  [['tower', 288.2, -2528.2, 0.6, 0.4, 0], ['rocker', 295, -2532.8, 0.7, 0.2, 1], ['logs', 291.8, -2527, 0.2, 0.6, 3]],
  [['tower', 302.2, -2389.8, 0.4, 0.6, 2], ['nest', 302.2, -2378.2, 0, 0.3, 2], ['nest', 307, -2378.6, 0, 0.7, 2], ['rocker', 305.8, -2384, 0, 0.4, 0], ['rocker', 308.6, -2385.4, 1, 0.7, 1]],
  [['tower', 403.2, -2194.2, 1.5, 0.5, 1], ['sandpit', 408.4, -2190.8, 0, 0.4, 3], ['rocker', 415.4, -2204.8, 0.3, 0.3, 0], ['rocker', 410.9, -2191.2, 1, 0.6, 1]],
];

const PIT = [50.2, -2507.4, 10.6]; // the ring round the sand: middle and radius
const WAYS = [1.75, 2.88, 4.95]; // rad from east to south: where one walks through it
const STEP = Math.PI / 9, onRing = (a) => [PIT[0] + PIT[2] * Math.cos(a), PIT[1] + PIT[2] * Math.sin(a)];
/** Low shrubs in the beds of the school's yard: from, to and how wide, in world metres. features/brunnsbo-beds.js. */
export const BRUNNSBO_BEDS = [
  ...Array.from({ length: 18 }, (_, i) => [i * STEP, (i + 1) * STEP]).filter(([a, b]) => !WAYS.some((w) => w > a - 0.1 && w < b + 0.1))
    .map(([a, b]) => [onRing(a), onRing(b), 1.5]),
  [[14.2, -2458.4], [31.0, -2464.8], 2.2],
  [[19.0, -2456.2], [28.0, -2459.6], 1.8],
  [[14.8, -2461.5], [31.0, -2467.6], 1.8],
  [[43.2, -2477.8], [50.1, -2477.8], 3],
];

export const brunnsboPlay = (ctx) => placesOf(ctx, PLACES);

/** What stands on one of these playgrounds; nothing more where one of PLACES lies; null on another. inside(x, z): is that on the playground? */
export function brunnsboThings(ctx, inside) {
  for (const things of GIVEN) { const found = thingsIn(ctx, inside, things); if (found) return found; }
  return PLACES.some(([, , , things]) => things.some(([, x, z]) => inside(x, z))) ? [] : null;
}
