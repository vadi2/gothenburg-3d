// What stands in the yards of Gamlestaden north of the old edge of the map: the stadium's wall and terraces, the cages of the ball courts, tables, goals, sheds and allotments; and the ground under some of it.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south. Heights are guesses, from shadows where there are any. far-yards-plan.js takes all of it in; the fences of steel mesh are in traced-fences.js (T74).

const deg = (dx, dz) => (Math.atan2(-dz, dx) * 180) / Math.PI;
const between = (line, use) => line.slice(1).flatMap(([x1, z1], i) => { const [x0, z0] = line[i], long = Math.hypot(x1 - x0, z1 - z0); return use(x0, z0, (x1 - x0) / long, (z1 - z0) / long, long); });
/** Boxes along a line, none longer than `piece`, so that they follow the ground; `out` metres to its left as one walks along it with north up. */
const along = (line, wide, tall, colour, { piece = 5, out = 0, lift } = {}) => between(line, (x, z, dx, dz, long) => {
  const n = Math.ceil(long / piece), step = long / n;
  return Array.from({ length: n }, (_, i) => [x + dx * step * (i + 0.5) + dz * out, z + dz * step * (i + 0.5) - dx * out, step + (long > 3 ? 0.06 : 0), wide, tall, deg(dx, dz), colour, lift]);
});

const WALL = '#c9c8c2', CONCRETE = '#8f8c85', STEEL = '#8b9396', WHITE = '#e4e5e2', TIMBER = '#7a6a57';

/** The white wall round the stadium. In the west a fence takes its place. */
const SOUTH = [[2891, -2962.6], [2876.7, -2961.3], [2853.3, -2956.3], [2826.7, -2949.7], [2801.7, -2941.7], [2788.6, -2936.9]];
const NORTH = [[2921.4, -2982.4], [2924.2, -2996.7], [2925, -3016.7], [2922.5, -3035], [2917.5, -3045], [2910.8, -3052.5], [2901.7, -3057.8], [2891.7, -3060.7], [2876.7, -3058.8], [2843.3, -3051.7], [2810, -3044.2], [2790, -3040], [2778.3, -3035.8], [2770, -3030.3], [2764.2, -3024.2], [2761.3, -3018.3], [2760.4, -3011.7]];

/** Steps for those who watch: the line of the lowest, each behind it higher. */
const terrace = (line, steps, sign) => Array.from({ length: steps }, (_, i) => along(line, 0.72, 0.16 + 0.17 * i, i % 2 ? CONCRETE : '#98958d', { out: sign * 0.7 * i })).flat();

/** A goal whose posts stand `wide` apart round (x, z); its net hangs from bars behind them, `back` metres to the side `turn` points to (degrees, 0 east, 90 north). */
const goal = (x, z, turn, wide, high, back) => {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = -Math.sin(a), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], w = wide / 2;
  return [
    ...[-w, w].flatMap((v) => [[...at(0, v), 0.12, 0.12, high, turn, WHITE], [...at(back, v), 0.06, 0.06, high * 0.6, turn, STEEL], [...at(back / 2, v), back, 0.05, 0.05, turn, STEEL, 0.02]]),
    [...at(0, 0), 0.12, wide + 0.12, 0.12, turn, WHITE, high], [...at(back, 0), 0.06, wide, 0.06, turn, STEEL, high * 0.6],
  ];
};

/** The cage round a ball court: boards at the foot, rails over them and posts, higher behind the goals; a way in at the middle of each side in `open`. */
const cage = (ring, ends, open) => ring.flatMap((p, k) => {
  const q = ring[(k + 1) % ring.length], tall = ends.includes(k) ? 2.6 : 1.1, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], long = Math.hypot(q[0] - p[0], q[1] - p[1]), gap = 0.8 / long;
  const parts = open.includes(k) ? [[p, mid.map((m, i) => m - (q[i] - p[i]) * gap)], [mid.map((m, i) => m + (q[i] - p[i]) * gap), q]] : [[p, q]];
  return parts.flatMap((line) => [
    ...along(line, 0.12, 0.6, TIMBER, { piece: 4 }),
    ...Array.from({ length: Math.round((tall - 0.6) / 0.25) }, (_, i) => along(line, 0.04, 0.04, STEEL, { piece: 6, lift: 0.8 + i * 0.25 })).flat(),
    ...between(line, (x, z, dx, dz, l) => { const n = Math.max(1, Math.round(l / 2.5)); return Array.from({ length: n + 1 }, (_, i) => [x + (dx * l * i) / n, z + (dz * l * i) / n, 0.08, 0.08, tall + 0.05, deg(dx, dz), STEEL]); }),
  ]);
});

/** A table with a bench on either side. */
const table = (x, z, turn, long = 1.8) => {
  const a = (turn * Math.PI) / 180, nx = Math.sin(a), nz = Math.cos(a);
  return [[x, z, long, 0.75, 0.06, turn, '#b9b4a8', 0.7], ...[-1, 1].map((s) => [x + nx * 0.75 * s, z + nz * 0.75 * s, long, 0.3, 0.05, turn, '#b9b4a8', 0.42]), [x, z, long * 0.7, 0.5, 0.7, turn, '#6f7375']];
};
/** A roof on four posts: over a bench by the pitch, over sand. */
const shelter = (x, z, long, wide, high, turn, colour) => {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [[x, z, long, wide, 0.12, turn, colour, high], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = (i * (long - 0.4)) / 2, v = (j * (wide - 0.4)) / 2; return [x + u * c + v * s, z - u * s + v * c, 0.1, 0.1, high, turn, STEEL]; })];
};
/** A pole with a board and a ring for basketball, which looks to `turn`. */
const basket = (x, z, turn) => { const a = (turn * Math.PI) / 180, c = Math.cos(a), s = -Math.sin(a); return [[x, z, 0.14, 0.14, 3.1, turn, STEEL], [x + c * 0.5, z + s * 0.5, 1, 0.08, 0.08, turn, STEEL, 3], [x + c, z + s, 0.05, 1.5, 0.95, turn, WHITE, 2.85], [x + c * 1.25, z + s * 1.25, 0.45, 0.45, 0.03, turn, '#b5532f', 3.02]]; };

const SOIL = ['#4b3b2c', '#54432f', '#5d4c36', '#443628'];
/** A raised bed in its frame. */
const bed = ([[x0, z0], [x1, z1]], wide, i) => [...along([[x0, z0], [x1, z1]], wide + 0.12, 0.2, TIMBER), ...along([[x0, z0], [x1, z1]], wide - 0.06, 0.24, SOIL[i % 4])];
/** A plot of an allotment: a frame of boards, and ridges with furrows between them. Some lie fallow. */
const plot = ([x, z, long, wide], i) => {
  const a = (PLOTS_TURN * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c + v * s, z - u * s + v * c], n = Math.max(2, Math.round(long / 1.25));
  return [[x, z, long, wide, 0.12, PLOTS_TURN, i % 5 === 3 ? '#5f4f3b' : '#85745c'], ...(i % 5 === 3 ? [] : Array.from({ length: n }, (_, k) => [...at(((k + 0.5) / n - 0.5) * long, 0), 0.8, wide - 0.4, 0.22, PLOTS_TURN, SOIL[(i + k) % 4]]))];
};
const PLOTS_TURN = -21;
const PLOTS = [
  [2374.4, -3265.3, 6.6, 4.4], [2371.8, -3260.8, 5.6, 4], [2363, -3239, 5.8, 3.8], [2379.2, -3258.2, 5.4, 3.8], [2377.6, -3253.4, 5.4, 4.2], [2375.6, -3249.2, 5.2, 3.4], [2373, -3245.2, 5.4, 3.6], [2370.8, -3240.8, 5.4, 3.4], [2369.6, -3236.2, 6, 3.6], [2368, -3231.4, 6, 3.6],
  [2386.4, -3258.4, 4.4, 3.8], [2384.2, -3250.8, 4.6, 3.4], [2382.2, -3246, 5, 3.6], [2380, -3241.6, 5.4, 3.6], [2378.4, -3237.4, 5.6, 3.8], [2374.4, -3219.2, 4, 3.6], [2382.6, -3216.4, 9.6, 4.6],
];
const BEDS = [
  [[2495.6, -2790.4], [2491.4, -2777]], [[2497.8, -2788], [2494.2, -2775.6]], [[2499.2, -2784], [2496.6, -2775]], [[2500.4, -2778.4], [2499.2, -2773.8]], [[2504.6, -2783.2], [2501.8, -2772.4]], [[2506.9, -2782.6], [2504.2, -2771.8]], [[2509.6, -2781.8], [2507.2, -2771.2]], [[2512.4, -2781.2], [2509.6, -2770.8]], [[2514.8, -2780.2], [2512.4, -2770.4]],
];
const SHORT = [[2506.5, -2790.6], [2509.8, -2790], [2512.3, -2788.8], [2514.7, -2788.4], [2517.3, -2787.5], [2520, -2786.7], [2522.5, -2785.9], [2508.2, -2786.4], [2516, -2783.4]];

const YARD = { small: [[2739, -2783.6], [2751, -2784], [2749, -2758.6], [2736.4, -2760.6]], south: [[2730.6, -2739.6], [2750.6, -2739.6], [2750.4, -2729], [2730.4, -2729]] };
const TENNIS = [[2759.3, -3062.1], [2774.3, -3064.3], [2776, -3055], [2761.1, -3052.1]];
const GREEN = [[2778, -3065.6], [2781, -3068], [2797, -3069.6], [2800.6, -3067.6], [2800.8, -3060], [2798, -3057.2], [2781, -3055.2], [2778.4, -3057.6]]; // the court of artificial grass beside it
const eight = Array.from({ length: 9 }, (_, i) => [2754.3 + 3.2 * Math.cos((i * Math.PI) / 4 + 0.35), -3055.1 + 3.2 * Math.sin((i * Math.PI) / 4 + 0.35)]);
const STAND_NORTH = [[[2782.4, -3031.4], [2821.6, -3040.2]], [[2843.6, -3047.4], [2890, -3057.4]]], STAND_SOUTH = [[2887.4, -2974.8], [2808.6, -2954.8]];

/** As BLOCKS in far-yards-plan.js. */
export const GAMLESTADEN_THINGS = [
  // The stadium
  ...along(SOUTH, 0.2, 1.5, WALL), ...along(NORTH, 0.2, 1.7, WALL), ...STAND_NORTH.flatMap((line) => terrace(line, 5, 1)), ...terrace(STAND_SOUTH, 5, 1),
  ...shelter(2824.2, -3041.6, 6.4, 1.8, 2.1, 13, '#6f7577'), ...shelter(2849.2, -3047, 6.4, 1.8, 2.1, 13, '#6f7577'), [2854.8, -2964.6, 3.4, 2.6, 2.4, 14, '#575c5e'],
  ...goal(2789, -2996.6, 192, 7.32, 2.44, 1.6), ...goal(2901, -3003.6, 12, 7.32, 2.44, 1.6),
  // The large pitch of artificial grass
  ...goal(2559.3, -3049.6, 192.5, 7.32, 2.44, 1.6), ...goal(2657.7, -3072.6, 12.5, 7.32, 2.44, 1.6),
  // Gamlestadsskolan: two cages, long tables beside the northern one, seats round a tree and round a bed
  ...cage(YARD.small, [0, 2], [1, 3]), ...cage(YARD.south, [1, 3], [0, 2]), ...[-2777.6, -2770.6, -2763.6].flatMap((z) => table(2753.4, z, 86, 4.4)),
  ...[20, 70, 140, 190, 250, 300].map((a) => [2710.3 + 3.9 * Math.cos((a * Math.PI) / 180), -2823.2 + 3.9 * Math.sin((a * Math.PI) / 180), 2.9, 0.6, 0.45, 90 - a, '#a39c90']),
  ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => [2687.4 + 2.3 * Math.cos((a * Math.PI) / 180), -2782.2 + 2.3 * Math.sin((a * Math.PI) / 180), 1.8, 0.5, 0.45, 90 - a, '#a39c90']),
  // Nylöseskolan: a court between low nets, a cage, a ring of boards for a ball game, baskets, a table
  ...cage(TENNIS, [], [0, 2]), ...cage(GREEN, [3, 7], [1, 5]), ...along(eight, 0.12, 0.8, '#5b5f61'), ...basket(2782, -3073.2, 262), ...basket(2791.8, -3076, 262), ...table(2760, -3046.8, 5),
  // The nursery by the park: a roof over the sand
  [2447.6, -2986.6, 3.8, 3.8, 2.4, 8, '#8e9190'],
  // The allotments by the wood and those between the slabs
  ...PLOTS.flatMap(plot), ...BEDS.flatMap((line, i) => bed(line, 1.2, i)), ...SHORT.flatMap(([x, z], i) => bed([[x + 0.35, z - 1.3], [x - 0.35, z + 1.3]], 1.2, i + 2)),
];

/** As YARDS there: the way round the stadium inside its wall, and the place at its clubhouse. */
export const GAMLESTADEN_STADIUM = [
  [[[2787.4, -2939.6], [2776.7, -2961.7], [2766.7, -2985], [2764.2, -3001.7], [2765.3, -3015], [2770, -3025], [2778.3, -3033.3], [2782, -3031.6], [2774.2, -3025], [2770, -3016.7], [2768.7, -3005], [2770.3, -2991.7], [2775, -2978.3], [2783.3, -2964], [2793.3, -2958.3], [2810, -2954.6], [2797, -2945.6]]],
  [[[2809, -2950.4], [2853.3, -2961.2], [2885, -2970.8], [2888, -2976.2], [2911.6, -2982.4], [2911.6, -2970.4], [2893.4, -2968.6], [2893, -2963.8], [2885.6, -2964.8], [2853.6, -2958.2], [2823, -2950.8], [2799, -2944.8]]],
  [[[2917.4, -2985], [2920.8, -2985.2], [2923.6, -2997], [2924.4, -3016.6], [2922, -3034.8], [2917, -3044.6], [2910.4, -3051.8], [2901.4, -3057], [2891.7, -3059.4], [2891.4, -3057.6], [2901, -3055], [2908.4, -3049.8], [2914.6, -3042.6], [2919, -3033.6], [2921.4, -3016.6], [2920.6, -2997.4]]],
];

/** As COURTS there. */
export const GAMLESTADEN_SOFT = [
  // The nursery's yard; a deck before the old school; the play ground and the ground of the allotment between the slabs
  ['#a08a76', [[2441, -3002], [2450.5, -3002], [2454, -2991], [2456, -2984], [2457.6, -2977], [2462, -2973], [2464.4, -2968], [2464, -2962], [2460, -2954], [2461.5, -2945], [2452, -2941.4], [2450, -2941.6], [2448.6, -2958], [2447.2, -2972.5], [2448.6, -2973.5], [2447.8, -2981.5], [2446, -2981.5], [2443, -2992]]],
  ['#9a9282', [[2706, -2839], [2713.6, -2834.8], [2724.6, -2855], [2723.6, -2859.6]]],
  ['#8b7a68', [[2496.3, -2798], [2525, -2786], [2524.4, -2782], [2515.6, -2780], [2512, -2769.8], [2490.2, -2776]]],
  ['#94836f', [[2540, -2783], [2559.6, -2777.4], [2556, -2768], [2537, -2773.6]]],
  ['#7f6c60', [[2355.4, -3209.6], [2362.6, -3224], [2369.4, -3242], [2374.6, -3254], [2380.6, -3269.4], [2379.2, -3269.8], [2373.2, -3254.6], [2368, -3242.6], [2361.2, -3224.6], [2354.2, -3210.4]]],
];

/** As PLAY there. Which thing it is, is partly a guess; that one stands there is seen. */
export const GAMLESTADEN_MORE_PLAY = [
  ['tower', 2452.6, -2980.2, 0.2, 0.4, 1], ['nest', 2451, -2992.6, 0.3, 0.3, 1], ['swings', 2446.6, -2996.6, 1.5, 0.5, 3], ['tower', 2457.6, -2965.6, 0.1, 0.6, 0], ['sandpit', 2456, -2949.4, 0.1, 0.5, 1],
  ['swings', 2544.6, -2778.6, 0.3, 0.4, 3], ['tower', 2553.8, -2773, 0.4, 0.5, 1], ['bar', 2800.4, -3050.6, 0.1, 0.5, 1],
];

/** Fences of steel mesh, decimetres, x east and y north: along the eastern edge of the schoolyard, west of the stadium, round the nursery's yard. */
export const GAMLESTADEN_FENCES = {
  wall: [], blocks: [], fence: [], railing: [], hedge: [], area: [22900, 25000, 29900, 25000, 29900, 32600, 22900, 32600], look: { tall: 0.6, luck: 0.2 },
  steel: [
    [27690, 28680, 27632, 28300, 27583, 28000, 27560, 27630, 27548, 27300, 27536, 27130], [27604, 30110, 27633, 29908, 27750, 29650, 27872, 29400],
    [24508, 30030, 24550, 29910, 24572, 29840, 24586, 29775, 24630, 29735, 24652, 29680, 24650, 29616, 24610, 29540, 24624, 29448, 24520, 29406],
  ],
};
