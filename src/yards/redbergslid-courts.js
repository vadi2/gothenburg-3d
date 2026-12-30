// Three closed yards and a school's in Redbergslid, and the one of the second new block at Guldkällegatan (T28), after the city's aerial photo of 2025 (CC0), to about half a metre: paths, paved places, hedges, shrubs and huts.
// Half of each yard lies in shade in the photo and is read less surely. Which sort a thing is and what grows in a bed is a guess. Metres, x east and z south.
import { bedRows } from './bed-rows.js';
import { placesOf } from './skar-play.js';
import { band, soft } from './slottsskogen-ground.js';

const path = (half, ...line) => band(soft(line, true), half);

const NEW_YARD = [[-3240, 2335.6], [-3261.7, 2316.1], [-3271, 2322.5], [-3283.1, 2335.8], [-3262.6, 2354.2], [-3252.2, 2342.6], [-3249, 2345.6]]; // from wall to wall
const NEW_BEDS = [[[-3264.8, 2326.8], [-3260.8, 2323.8], [-3254, 2330], [-3254.4, 2335.6], [-3260.8, 2335.8], [-3261.8, 2331]], [[-3257.4, 2322], [-3255.6, 2321.8], [-3247.4, 2329.6], [-3248.6, 2331]], [[-3279, 2332.2], [-3275.4, 2330.6], [-3276.6, 2333], [-3278.6, 2333.4]]];

/** For BESIDE in features/pitches.js; the later is seen. */
export const REDBERG_GROUND = [
  // the long yard, x 2628 to 2703
  ['yardgrey', [[2633, -1261], [2640, -1260.2], [2652, -1260.6], [2657, -1257.6], [2647.3, -1249.8], [2629.5, -1261.8]]], ['yardgrey', path(1.3, [2640, -1260.6], [2646, -1266.8], [2652, -1271], [2660, -1276.8], [2669, -1282.2], [2679, -1287.4], [2688, -1292.6], [2694, -1297])],
  ['yardgrey', band([[2646.6, -1250.8], [2700, -1288]], 1)], ['schoolslab', band([[2629.6, -1262.8], [2676.8, -1296.4]], 0.8)], ['schoolslab', [[2676, -1288], [2681, -1286.2], [2681.6, -1283.6], [2676.8, -1283]]],
  ['schoolslab', path(0.9, [2677.4, -1297], [2674.2, -1300.6], [2673.4, -1306], [2672.4, -1311])], ['schoolslab', band([[2683, -1318], [2691.8, -1300.4], [2694, -1296.6]], 1.1)], ['pathstone', path(0.8, [2677.4, -1296.8], [2682.6, -1295.6], [2690.6, -1301.4])],
  // the southern one, x 2680 to 2730
  ['schoolslab', band([[2681, -1226.4], [2719.4, -1254]], 0.9)], ['yardgrey', band([[2682, -1226.2], [2696, -1215.8], [2728.4, -1238.8]], 1.2)], ['yardgrey', soft([[2699.4, -1235.4], [2704, -1236.4], [2709.6, -1234.8], [2712.4, -1231], [2708, -1225.4], [2703, -1229.6]])], ['yardstone', [[2714.6, -1240.8], [2718.6, -1243], [2720.2, -1240.2], [2716.2, -1238]]],
  // the western one, x 2565 to 2612
  ['yardgrey', band([[2567.2, -1303.6], [2584, -1293.6], [2597.4, -1285.2]], 1.1)], ['pathstone', path(0.9, [2584.6, -1294], [2587.6, -1298.4], [2591, -1302.4])], ['pathstone', path(0.7, [2590.4, -1288.6], [2595, -1292.6], [2597, -1296.6], [2598, -1302])],
  ['pathstone', soft([[2585.4, -1315.8], [2588.6, -1317.8], [2593, -1311], [2596, -1311], [2600, -1306], [2594.8, -1300], [2590.4, -1302.8], [2591, -1306.6]])],
  // the yard of Redbergsskolan: a square of sand by the wall
  ['playsand', [[2589.7, -1227.6], [2594.6, -1224.1], [2592.8, -1221], [2587.4, -1224.7]]],
  // the new block at Guldkällegatan
  ['grass', NEW_YARD],
  ['palestone', [[-3276.8, 2329], [-3271, 2323], [-3261.7, 2316.7], [-3241.4, 2335], [-3245.6, 2338.4], [-3262, 2322.6], [-3265.6, 2325.8], [-3268.6, 2325.6]]],
  ['pathstone', path(0.8, [-3276.2, 2341], [-3275.6, 2335.6], [-3273.2, 2332.2], [-3270.4, 2330], [-3266.4, 2329.2], [-3263.8, 2331], [-3262.6, 2334.6], [-3261.2, 2346])], ['pathstone', band([[-3266.8, 2325], [-3267, 2329.4]], 0.8)], ['pathstone', band([[-3275.6, 2334.2], [-3280.6, 2334.6]], 0.6)],
  ...NEW_BEDS.map((ring) => ['mud', ring]),
];

/** The parts read off the photo: nothing is planted there by chance. */
export const REDBERG_KEPT = [[[2684.5, -1320.2], [2667.4, -1308.4], [2676, -1296.9], [2627.8, -1262.5], [2647.2, -1248.8], [2703.3, -1288.1]], [[2720, -1256.1], [2679.2, -1226.5], [2696.1, -1213.7], [2730.9, -1238.9]], [[2564.6, -1304.2], [2589.4, -1321.6], [2604, -1304.5], [2612.5, -1293.3], [2597.9, -1283]], NEW_YARD];

/** What stands in the lists of gardens.js: list, x, z, turn, luck (which also picks its colour). */
export const REDBERG_THINGS = [['shed', 2721, -1246.6, 0.95, 0.2], ['shed', 2698.6, -1223.4, 0.95, 0.6], ['shed', 2597, -1312.6, 0.6, 0.4], ['shed', 2602.2, -1299.6, 0.95, 0.8], ['shed', 2678.8, -1284.8, 0.95, 0.5]];

const DARK = [0.12, 0.2, 0.075]; // evergreen, linear
/** Hedges and rows of shrubs: both ends, how wide and high, sort. */
const ROWS = [
  [[2645, -1271.9], [2660.6, -1283], 0.5, 0.8, 'hedge'], [[2662, -1284], [2674.4, -1292.8], 0.5, 0.8, 'hedge'], [[2684.4, -1309.6], [2690.4, -1299.4], 0.7, 1.2, 'hedge'], [[2650, -1254.6], [2664, -1264.4], 1.2, 1], [[2672, -1270], [2690, -1282.6], 1.2, 1],
  [[2704, -1223], [2712, -1228.7], 1.2, 1], [[2685, -1231.8], [2690, -1235.4], 0.9, 0.8], [[2698, -1241.4], [2712, -1251.4], 1.3, 1.1],
].map(([[ax, az], [bx, bz], wide, h, kind = 'shrubs'], i) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (i * 0.382) % 1 }));
/** Bushes: x, z, how wide and high, and whether they keep their leaves in winter. */
const BUSHES = [
  [2638.6, -1266.2, 2.6, 2, 1], [2641, -1264, 3.2, 2.4], [2648.6, -1270, 2.2, 1.7], [2655.4, -1277.6, 2.4, 1.8], [2657, -1276.2, 1.8, 1.4], [2652, -1275, 1.6, 1.3, 1], [2664.6, -1283, 1.7, 1.4, 1], [2674, -1289.6, 2.2, 1.8], [2683, -1311.6, 1.8, 1.6],
  [2687, -1227.4, 2.4, 2], [2690.4, -1226, 2, 1.6], [2689.6, -1229.8, 2.6, 2.2], [2717, -1249.8, 2.6, 2.2], [2713.6, -1247.4, 2, 1.6], [2706, -1231.6, 1.8, 1.4, 1], [2717.6, -1244.6, 2.2, 1.6],
  [2581.9, -1312.4, 1, 0.9, 1], [2583, -1311.2, 1, 1, 1], [2582.3, -1308.2, 0.8, 0.7, 1], [2577, -1311, 1.4, 1.2, 1], [2571.6, -1307.6, 1.8, 1.5], [2592.4, -1298.4, 1.8, 1.4], [2601.6, -1306.6, 1.4, 1.2, 1],
].map(([x, z, wide, h, dark], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: (i * 0.382) % 1, ...(dark && { tint: DARK }) }));
/** What seen-courts.js plants. */
export const REDBERG_SHRUBS = [...ROWS, ...BUSHES, ...bedRows(NEW_BEDS).map(([x, z, dx, dz, len], i) => ({ x, z, rot: Math.atan2(dx, dz), len, wide: 1.1, h: 0.5 + 0.35 * ((i * 0.618) % 1), kind: 'shrubs', luck: (i * 0.382) % 1 }))];

/** For placePlay(): tables and benches. */
export const redbergPlay = (ctx) => placesOf(ctx, [
  [2665, -1282, 45, [['greenBench', 2658, -1265.6, 0.8, 0.3, 0], ['greenTable', 2646, -1257, 0.95, 0.5, 0], ['greenTable', 2679, -1306, 0.6, 0.7, 0], ['greenBench', 2671.4, -1286, 0.95, 0.4, 0]]],
  [2705, -1235, 30, [['greenTable', 2717.4, -1240.5, 0.95, 0.4, 0], ['greenTable', 2705, -1233, 0.95, 0.7, 0], ['greenBench', 2709, -1236.6, 0.95, 0.2, 0]]],
  [2588, -1300, 30, [['greenTable', 2590.6, -1304.4, 0.95, 0.4, 0], ['greenTable', 2588, -1302.2, 0.95, 0.7, 0], ['greenBench', 2594.6, -1308, 0.95, 0.3, 0]]],
  [2578, -1212, 30, [...Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return ['greenBench', 2566 + 2.5 * Math.sin(a), -1201.7 + 2.5 * Math.cos(a), a, 0.3, 0]; }), ['bar', 2591.6, -1224.6, 0.6, 0.4, 0]]], // eight sides round an open middle
  [-3264, 2332, 25, [['greenTable', -3268.4, 2333.6, 0.6, 0.4, 0], ['greenBench', -3258.6, 2338.4, 0.4, 0.6, 0], ['greenTable', -3272.6, 2325.6, 0.6, 0.8, 0]]],
]);
