// Four yards in Sandarna and Majorna (T39), after the city's aerial photo of 2025 (CC0), to about half a metre: the play yard under the blasted rock by Fixfabrikens gata with its broad steps to sit on, the yard of
// Sandarna's care home, the garden behind the wall by the slip road to Älvsborgsbron, and the materials yard on Guldkällegatan. Seen from above only: heights, and what lies in a stack, are guesses.
// The ground goes to features/pitches.js, the goods to terrain-yards.js, the cars and the rest to features/sandarna-yards.js, the bare rock to placed-rocks.js. Metres, x east and z south.
import { LINNE_GROUND } from './linnefabriken-yards.js';

const ring = (x, z, r, n = 20) => Array.from({ length: n }, (_, i) => { const a = (-i / n) * 2 * Math.PI; return [+(x + r * Math.cos(a)).toFixed(2), +(z + r * Math.sin(a)).toFixed(2)]; });
const OVER_PATH = 1.6; // dm above the ground: over the map's footways
/** A painted grid of `n` by `m` fields, `u` by `v` m each, from its corner along two directions. */
const grid = ([x, z], [ax, az], [bx, bz], n, m, u, v, w = 0.08) => {
  const at = (s, t) => [x + ax * s + bx * t, z + az * s + bz * t], bar = (s0, t0, s1, t1) => ['painted', [at(s0 - w, t0 - w), at(s1 + w, t0 - w), at(s1 + w, t1 + w), at(s0 - w, t1 + w)], undefined, 0.6];
  return [...Array.from({ length: n + 1 }, (_, i) => bar(i * u, 0, i * u, m * v)), ...Array.from({ length: m + 1 }, (_, j) => bar(0, j * v, n * u, j * v))];
};

const CUT = [
  ['greygravel', [[-3438.6, 2421], [-3434.5, 2419.4], [-3430.8, 2430], [-3425.4, 2439.8], [-3429.6, 2442.4], [-3424.8, 2455], [-3420.4, 2454], [-3416.4, 2463], [-3422, 2473], [-3427.4, 2468.4], [-3433.4, 2449], [-3439.4, 2428]]],
  ['stone', [[-3434.5, 2419.4], [-3432.8, 2419.4], [-3428, 2431], [-3424.6, 2437.4], [-3425.4, 2439.8], [-3430.8, 2430]]],
  ['mist', [[-3431.4, 2420.6], [-3429, 2420.8], [-3419.6, 2435], [-3420.2, 2438.8], [-3424.6, 2437.2], [-3428, 2431]]],
  ['palestone', [[-3424.6, 2437.4], [-3420.2, 2439], [-3417.2, 2440.4], [-3414.4, 2447.6], [-3417, 2451], [-3420.4, 2454], [-3420.4, 2450.4], [-3425.4, 2439.8]]],
  ['asphalt', [[-3420.4, 2454], [-3417, 2451], [-3414.4, 2447.6], [-3411.4, 2444.4], [-3410.2, 2455], [-3404.6, 2456], [-3404.8, 2463.6], [-3415, 2464.6], [-3419.6, 2459.6]]],
  ['stone', [[-3411.6, 2420], [-3406, 2416.4], [-3398, 2424], [-3398.4, 2431], [-3405, 2439.4], [-3407.6, 2436.6], [-3411, 2432.6]]],
];
const CARE = [
  ['avenyn', [[-3554, 2369.4], [-3531.4, 2390], [-3527, 2397], [-3533, 2399.4], [-3536.6, 2396], [-3538, 2391], [-3560.6, 2391], [-3562.4, 2389.4]], undefined, OVER_PATH],
  ['mint', [[-3558.2, 2380.4], [-3554.4, 2380.8], [-3555.6, 2388.6], [-3561, 2387.8]], undefined, OVER_PATH + 0.3],
];
const GARDEN = [
  ['scrub', ring(-2195.6, 985, 6.4)], ['stone', ring(-2194.7, 982.6, 2.6, 8), undefined, 0.6],
  ['stone', [[-2186.4, 977], [-2182.6, 975.4], [-2180.2, 979.6], [-2182.8, 981], [-2182.4, 988], [-2183.8, 988], [-2184.2, 981.6]]],
];
/** The lawn of the garden by the slip road, flat for pointInRing: terrain-tall-grass.js leaves it short, as it lies behind a wall. */
export const SANDARNA_MOWN = [-2211, 988.6, -2181, 970.6, -2175, 982, -2184, 1004, -2206, 1001];
export const SANDARNA_GROUND = [...CUT, ...CARE, ...GARDEN, ...LINNE_GROUND, ...grid([-3424.8, 2433.4], [0.98, -0.2], [0.2, 0.98], 2, 2, 1.25, 1.5), ...grid([-3436, 2419.8], [0.98, -0.2], [0.2, 0.98], 2, 3, 1, 1.1)];
/** What invented bushes and people keep out of. */
export const SANDARNA_KEPT = [...CUT, ...CARE, ...GARDEN.slice(1), ...LINNE_GROUND].map(([, r]) => r);

/** The blasted rock between the wall and the steps, for placed-rocks.js: x, z, half its length, turn, shape. */
export const CUT_ROCKS = [
  [-3436.6, 2424.6, 3.6, 1.2, 1], [-3434.4, 2428.4, 3.4, 1.4, 0], [-3435.9, 2431.5, 3.8, 1.35, 2], [-3433, 2434.6, 3.4, 1.1, 1], [-3433.5, 2437.9, 4, 1.25, 0], [-3431.8, 2440.6, 3.4, 1.3, 2], [-3431.9, 2444.5, 4, 1.2, 1],
  [-3430.2, 2447.2, 3.6, 1.35, 0], [-3429.6, 2450.9, 4, 1.25, 2], [-3428, 2453.4, 3.8, 1.1, 1], [-3427.4, 2457.4, 4.2, 1.3, 0], [-3425, 2458.4, 4, 0.9, 1], [-3425.4, 2463.5, 4.2, 1.2, 2], [-3422, 2462.4, 4, 0.8, 0], [-3423.4, 2467.8, 4, 0.9, 1],
];

/** The materials yard. The large stacks are blocks of pale stone or full white bags on pallets: which, the photo does not show. */
const rows = (x, z, turn, du, dv, n, m, skip = () => false) => {
  const c = Math.cos(turn), s = Math.sin(turn);
  return Array.from({ length: n * m }, (_, i) => [i % n, Math.floor(i / n)]).filter(([i, j]) => !skip(i, j)).map(([i, j]) => { const u = (i - (n - 1) / 2) * du, v = (j - (m - 1) / 2) * dv; return [+(x + u * c + v * s).toFixed(2), +(z - u * s + v * c).toFixed(2)]; });
};
const STREET = -0.74; // rad: the yard lies along Guldkällegatan
export const SANDARNA_GOODS = [
  ['container', -0.7, ['slate'], 1, [1.24, 1, 1.38], ...rows(-3405.7, 2190.2, -0.7, 3.06, 0, 5, 1)], // five cabins side by side under grey roofs
  ['timber', STREET, ['white', 'white', 'pale'], 1, [1, 1, 0.24], ...rows(-3357.8, 2227.4, STREET, 1.32, 1.3, 6, 6)],
  ['timber', STREET, ['white', 'white', 'pale'], 1, [1, 1, 0.24], ...rows(-3357.6, 2242, STREET, 1.32, 1.3, 7, 4, (i, j) => j < 2 && i > 4)],
  ['container', 0.35, ['blue'], 1, [1, 1, 1], [-3384.8, 2227.4]],
  ['container', 0.1, ['slate'], 1, [1.1, 0.8, 0.8], [-3364, 2234.6]],
  ['skip', 0.4, ['rust'], 1, null, [-3379.6, 2192.2]], ['skip', 0.1, ['orange'], 1, [0.9, 0.9, 0.6], [-3367.7, 2238.4], [-3365.4, 2240.4]],
  ['pallets', 0.2, null, 1, null, [-3370, 2229.4], [-3368.7, 2231.8], [-3367.3, 2233.4], [-3370.2, 2232.6], [-3382.6, 2222.6], [-3380.6, 2223.6], [-3378.2, 2222.8], [-3376.4, 2216.2], [-3377.6, 2214.6]],
  ['timber', 0.9, ['wood', 'pale'], 1, null, [-3388.4, 2239], [-3387.4, 2237.7]],
  ['pipes', 0.8, null, 1, null, [-3385, 2233.4]],
];
/** features/terrain-yards.js makes nothing up here: from the houses to the street. */
export const SANDARNA_WORKS = [[-3425, 2182, -3408, 2160, -3336, 2226, -3330, 2262, -3392, 2262, -3400, 2239, -3388, 2224, -3424, 2191]];

/** Cars on the bare ground (five more stand south and south-west of the house, where the game has a wall and grass): which way they point, their middles. */
export const SANDARNA_CARS = [
  [[0.4, -0.917], [[-3402.8, 2182.4], [-3399.2, 2185.6]]], [[0.95, 0.3], [[-3388.2, 2207]]], [[0.7, -0.71], [[-3339.4, 2244.8]]],
];
/** The yellow machine: x, z, the way it looks in rad. In the photo it stands 19 m and the pipes 12 m further south-west, where the game's ground is a bank. */
export const SANDARNA_LOADER = [-3380.6, 2233, 0.8];

/** Four broad steps of concrete to sit on, falling to the east: the middle of the lowest one, the way along them, how long, how deep and how high each is. */
export const SEATS = { at: [-3422.9, 2445.4], along: [0.4, 0.917], long: 11.6, deep: 1.2, high: 0.42, n: 4 };
/** The pale ledges round the paved place below: their corners. */
export const LEDGES = [[[-3419.6, 2441.6], [-3416.8, 2441.2], [-3414.4, 2447.6], [-3417.8, 2450.6]]];
/** The care home's yard: the pale square cloth, two round parasols; x, z, half its width or its radius. */
export const CLOTH = [-3546.8, 2383.2, 1.95], PARASOLS = [[-3548.6, 2387.4, 1.3], [-3543.2, 2386.4, 1.3]];
/** The little garden house with its eight-sided floor: middle, along its longer side, half its length and half its width. */
export const ARBOUR = { at: [-2194.65, 982.3], turn: -0.5, half: [1.9, 1.45] };
