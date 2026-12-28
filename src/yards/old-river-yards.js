// The timber yard before the long store at (3440, -2420) by the old river, and the yard among the garages east of it (T67). Off the city's aerial photo of 2025, to about half a metre; how high the packs lie is a guess. Metres, x east and z south.
// The ground: pipeline/old_river_banks.py. The garages: pipeline/old-river-garages.json.

/** Yards in which features/terrain-yards.js invents nothing. */
export const WORKS = [
  [3362, -2374, 3396, -2400, 3412, -2380, 3448, -2408, 3476, -2398, 3470, -2388, 3405, -2350, 3390, -2328, 3382, -2332, 3364, -2364],
  [3446, -2408, 3475, -2463, 3489, -2476, 3509, -2470, 3528, -2483, 3544, -2468, 3543, -2440, 3521, -2426, 3510, -2420, 3472, -2400],
];

const ACROSS = 0.765, ALONG = ACROSS + Math.PI / 2; // how the long packs lie, square to the row they make

export const GOODS = [
  ['timber', ACROSS, ['fresh', 'fresh', 'wood', 'fresh', 'wood', 'wood'], 2, [1, 1, 2.1],
    [3391, -2385], [3389.9, -2384], [3388.7, -2382.9], [3387.5, -2381.9], [3386.3, -2380.8], [3385.2, -2379.7], [3384, -2378.6], [3382.8, -2377.5], [3381.6, -2376.5], [3380.4, -2375.4], [3379.2, -2374.3], [3378, -2373.2]],
  ['timber', ACROSS, ['wood', 'grey', 'fresh'], 2, [1, 0.9, 0.7], [3374.6, -2373], [3373.4, -2371.9], [3372.2, -2370.8], [3377.2, -2370.2], [3376, -2369.1], [3374.8, -2368], [3378.6, -2365.5], [3377.4, -2364.4]],
  ['pallets', ACROSS, null, 1, null, [3391.5, -2391], [3392.9, -2392.2], [3394.2, -2393.3], [3373.5, -2352], [3377.8, -2345]],
  // along the lean-to of the store: under tarpaulins, and pipes and beams behind the lane
  ['pallets', ALONG, ['sky', 'white', 'blue', 'white'], 1, [1.4, 1.2, 1.6], [3422.5, -2377.5], [3424.5, -2379.2], [3429.5, -2381.5], [3431.5, -2383.2], [3438, -2388.5], [3442, -2392]],
  ['timber', ALONG, ['grey', 'wood', 'pale'], 1, [1, 0.6, 1.1], [3447.5, -2382], [3449.5, -2386], [3457, -2390.5], [3461.5, -2394.5], [3466.5, -2396]],
  // among the garages: a yellow container, a pile of planks by the way out
  ['container', 0.62, ['yellow'], 1, null, [3534.2, -2464.2]],
  ['skip', 0.62, ['sky'], 1, null, [3538, -2467]],
  ['timber', 2.2, ['white', 'grey'], 1, [1, 0.5, 1.2], [3543.5, -2446]],
];

const row = (turn, long, wide) => (...at) => at.map(([x, z]) => [x, z, turn, long, wide]); // the first number: degrees from east to north

/** Those by the garages: four and five nose to the wood's edge, the others where they were left. */
export const CARS = [
  ...row(32, 5, 2.4)([3495.3, -2457], [3496.6, -2453.6], [3525.4, -2449.7], [3522, -2443.6], [3531.7, -2470.9], [3512.3, -2439.6], [3538.7, -2447.5]),
  ...row(128, 4.8, 2.4)([3535.5, -2439.6], [3532.4, -2438.4], [3529.4, -2436.8]),
  ...row(140, 4.6, 2.4)([3507, -2434.5], [3510.5, -2433.5], [3514, -2432.5]),
];
