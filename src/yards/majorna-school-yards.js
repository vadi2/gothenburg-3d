// The yards of Kungsladugårdsskolan and Sannaskolan (T39), after the city's aerial photo of 2025 (CC0), to about half a metre.
// Seen from above only: which sort some of the play equipment is, is a guess.
import { placesOf } from './skar-play.js';

const round = (x, z, rx, rz = rx, n = 20) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * 2 * Math.PI; return [x + rx * Math.cos(a), z + rz * Math.sin(a)]; });

// Kungsladugårdsskolan
const PLAY_STRIP = [[-2675.7, 2472.1], [-2669.3, 2475], [-2675.7, 2484.3], [-2685, 2490], [-2697, 2507], [-2702, 2504.3], [-2687, 2484.3], [-2680, 2480]];
const CORNER_BED = [[-2691.2, 2453.2], [-2686.4, 2453.8], [-2679.4, 2462], [-2684.4, 2461.6]];
// Sannaskolan
const SANNA_YARD = [[-3114.2, 2434.4], [-3107, 2440.8], [-3087, 2458], [-3081.7, 2460.8], [-3076, 2471], [-3073.6, 2482], [-3073.3, 2496.7], [-3077, 2506], [-3083.3, 2511.4], [-3098.3, 2509.2], [-3107, 2502], [-3118.3, 2489], [-3131.6, 2486], [-3137.6, 2479.6], [-3147.6, 2470.6]];
const RUBBER = round(-3093.4, 2469.8, 8.2);
const HOUSE_BEDS = [[[-3121.9, 2441.6], [-3121.7, 2448.4], [-3130, 2459.4], [-3138.4, 2460.4]], [[-3106.4, 2440], [-3087.4, 2456.9], [-3092.2, 2457.2], [-3098.6, 2452]]];
const BEANS = [round(-3111.8, 2467.4, 3.9, 3.3, 12), round(-3104.4, 2466.4, 3.9, 3.5, 12)];
const TREE_BEDS = [[-3126.4, 2462.2], [-3121.6, 2474.8], [-3106.2, 2448.4], [-3118, 2462]].map(([x, z]) => round(x, z, 1.9, 1.9, 10));
const LITTLE_BEDS = [round(-3128.8, 2516, 3.7, 2.7, 12), round(-3137.4, 2523.6, 3, 2.2, 12)];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const SCHOOL_YARD_GROUND = [
  ['stone', [[-2733, 2498], [-2695, 2451.4], [-2663.2, 2460.2], [-2665.6, 2469.6], [-2653, 2472.8], [-2647.4, 2474.4], [-2650, 2481], [-2664.3, 2484.3], [-2695.7, 2518.6], [-2711, 2532], [-2713.4, 2536]]],
  ['asphalt', [[-2668.5, 2475.7], [-2664.3, 2484.3], [-2695.7, 2518.6], [-2715, 2528.6], [-2715.7, 2522], [-2701.4, 2512.9]]],
  ['schoolslab', PLAY_STRIP], ['bark', CORNER_BED], ['dust', round(-2713.9, 2507, 4.3)],
  ['asphalt', SANNA_YARD],
  ['scrub', [[-2697, 2524], [-2664, 2491], [-2656, 2499], [-2647, 2501], [-2637, 2512], [-2641, 2537], [-2689, 2541], [-2704, 2532]]], // worn earth under the trees, with the mounds that are not here yet
  ...HOUSE_BEDS.map((b) => ['bark', b]), ...BEANS.map((b) => ['bark', b]), ...TREE_BEDS.map((b) => ['bark', b]),
  ['courtgreen', RUBBER], // the green court south of it is in pitches.json
  ['sand', round(-3079.4, 2502, 3.4, 3.8, 14)],
  ['asphalt', [[-3132, 2488.4], [-3123.6, 2494.6], [-3118, 2502], [-3117, 2511], [-3122, 2520], [-3131, 2526], [-3140, 2536], [-3147, 2542], [-3160, 2530], [-3165.6, 2527.6]]],
  ['grass', round(-3131.6, 2506.4, 8.6, 6.6)], ['grass', round(-3149.6, 2529.6, 4, 6.4, 14)],
  ['mist', [[-3138, 2509], [-3130.4, 2509.4], [-3125, 2512], [-3124.4, 2517], [-3131, 2519.6], [-3137, 2517.4], [-3139.4, 2513]]],
  ...LITTLE_BEDS.map((b) => ['bark', b]),
  // the preschool beside it
  ['dust', [[-3128, 2527], [-3117, 2523.6], [-3107, 2526.4], [-3085, 2546.4], [-3098, 2563], [-3111, 2577], [-3121, 2572], [-3131, 2560], [-3137, 2549]]], ['sand', round(-3114, 2549, 3.4, 2.8, 12)],
];

/** What the invented bushes and people keep out of. */
export const SCHOOL_YARD_KEPT = [SCHOOL_YARD_GROUND[0][1], SANNA_YARD];

/** [x, z, how far they reach, [[sort, x, z, rot, luck, paint]]], see play-models.js. */
const PLACES = [
  [-2690, 2488, 26, [
    ['tower', -2676.6, 2478, 0.4, 0.6, 3], ['swings', -2685, 2485.9, 0.9, 0.3, 3], ['bar', -2689.4, 2490.4, 0.6, 0.4, 3], ['logs', -2698.4, 2502, 0.7, 0.6, 3], ['greenTable', -2707.6, 2492.6, 0.4, 0.4, 3], ['greenTable', -2718.6, 2486.6, 0.7, 0.7, 3],
  ]],
  [-3100, 2466, 24, [
    ['logs', -3096.2, 2468, 0.4, 0.5, 3], ['bar', -3090.4, 2466.6, 1, 0.4, 3], ['rocker', -3088.4, 2471.4, 0.4, 0.4, 0], ['rocker', -3098, 2472.6, 1.4, 0.7, 1], ['greenTable', -3118, 2452.6, 0.7, 0.4, 3], ['greenTable', -3114.2, 2455, 0.7, 0.8, 3],
  ]],
  [-3108, 2546, 22, [['tower', -3105.4, 2543, 0.4, 0.4, 1], ['swings', -3112, 2560, 0.8, 0.5, 1]]],
];
export const schoolYardPlay = (ctx) => placesOf(ctx, PLACES);

const shrubs = (a, b, wide = 1.6, h = 0.8) => ({ a, b, wide, h, kind: 'shrubs' });
const across = (ring, wide, h) => { const xs = ring.map(([x]) => x), z = ring.reduce((s, p) => s + p[1], 0) / ring.length; return shrubs([Math.min(...xs) + 1, z], [Math.max(...xs) - 1, z], wide, h); };
/** Bushes and hedges, planted by features/masthugget-play.js: from, to, how wide and how high, m. */
export const SCHOOL_YARD_HEDGES = [
  shrubs([-2688.6, 2455], [-2682.4, 2460.6], 1.8), ...BEANS.map((b) => across(b, 3, 0.7)), ...LITTLE_BEDS.map((b) => across(b, 2.4, 0.7)),
  shrubs([-3124, 2446.6], [-3129, 2455.4], 2.6), shrubs([-3131, 2457], [-3134.6, 2459.4], 1.4), shrubs([-3099.6, 2450.4], [-3093, 2455], 1.4),
];

const none = { wall: [], blocks: [], steel: [], hedge: [] };
/** For traced-fences.js: the fence on two sides of the place with many corners in Kungsladugårdsskolan's yard, and the round frame of dark wood in it. How high they are, is a guess. Dm, x east and y north. */
export const SCHOOL_PLACE_EDGES = { ...none, look: { tall: 0.5, luck: 0.4 }, area: [-27100, -24550, -26860, -24550, -26860, -24780, -27100, -24780], fence: [], railing: [[-26995, -24577, -26890, -24667], [-26893, -24683, -26943, -24753, -27065, -24755, -27077, -24732]] };
export const SCHOOL_FRAME_EDGES = {
  ...none, look: { tall: 0.4, luck: 0.92 }, area: [-27020, -24670, -26950, -24670, -26950, -24738, -27020, -24738], railing: [],
  fence: [Array.from({ length: 11 }, (_, i) => [-26984 + 27 * Math.cos((i / 5) * Math.PI), -24704 + 27 * Math.sin((i / 5) * Math.PI)]).flat()],
};
