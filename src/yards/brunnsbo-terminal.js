// The yard of the lorry terminal north-east of Brunnsbo (T72), after the city's aerial photo of 2025: loading houses at the gates, bodies set down before them, and what waits along the
// southern edge. Where each stands and how long it is is seen, to about half a metre. The colours are those of the photo, without the names of firms. Metres, x east and z south.
const WHITE = '#e2e3e1', RED = '#9c4a3e', BLUE = '#2f7fae', SAND = '#cfc6b2', GREY = '#8f9598';

/** x, z of the rear end and of the front, colour of the cab, and of the trailer behind it: features/standing-lorries.js. */
export const LORRIES = [
  [1243, -2656, 1245.5, -2665, WHITE], [1255.5, -2653, 1258, -2662, WHITE], [1284, -2644.2, 1286.7, -2653.8, WHITE], [1306, -2638.6, 1308.6, -2648.2, WHITE], [1309.4, -2637, 1312, -2646.6, WHITE], [1311.9, -2634.8, 1316.5, -2651, WHITE, SAND],
  [1343, -2639, 1347.5, -2655.6, GREY, RED], [1330.4, -2690, 1328.1, -2680.6, WHITE], [1358.8, -2697, 1367.2, -2702.6, WHITE],
];
export const TRAILERS = [[1268, -2648.4, 1271.9, -2661.6, WHITE], [1271.5, -2647.8, 1275.3, -2661, WHITE], [1275, -2646.8, 1278.6, -2660, WHITE], [1318, -2634, 1322, -2647, SAND], [1347.3, -2640.6, 1351.4, -2654, SAND]];
export const VANS = [[1287, -2643.4, 1288.8, -2650, WHITE], [1290.2, -2642.4, 1292, -2649, WHITE]];
/** Cars, as in src/traffic/depots.js: which way they look, and where each stands. */
export const CARS = [
  [[0.25, -0.97], [[1248, -2661], [1260.3, -2657.2], [1263.8, -2658.4], [1297.4, -2646.2], [1300, -2643.4], [1328, -2647], [1334.6, -2646.8], [1337.8, -2646.2], [1341.4, -2647.2], [1335.8, -2678.6], [1342, -2677.6], [1347, -2677.8]]],
  [[-0.97, -0.25], [[1347.4, -2682], [1262, -2706.4], [1262.4, -2709], [1260, -2697.4], [1258.8, -2695], [1258, -2690.6]]],
  [[0.95, 0.27], [[1362.6, -2639], [1363.4, -2641.4], [1364.4, -2643.6], [1365.6, -2646], [1366.6, -2648.4]]],
];
/** Bodies of lorries that stand on their legs at the gates: rear, front, colour. */
export const BODIES = [
  [[1278.4, -2705.2], [1276, -2694.4], '#5f86a6'], [[1284, -2703.8], [1282.2, -2695.4], WHITE], [[1293.6, -2701], [1291.6, -2691], BLUE], [[1297.6, -2699.6], [1295.4, -2690.2], BLUE], [[1300.6, -2698.4], [1298.8, -2691.4], BLUE], [[1305.4, -2698.4], [1302.8, -2690], WHITE],
  [[1320, -2692.6], [1317.8, -2683.4], WHITE], [[1258.6, -2717], [1256, -2708.6], WHITE],
];
/** The loading houses along the southern wall, one at each gate, and the two open roofs beside them: features/brunnsbo-steel-yard.js. */
export const GATES = { from: [1270.4, -2709.7], to: [1332.2, -2692.8], n: 13, wide: 4, deep: 3.4, high: 3.6 };
export const ROOFS = [[1334.2, -2689.4, 3.2, 8.6, 3.75, '#5d6a6c'], [1340.2, -2686.6, 5.4, 8.6, 3.2, '#56666a']]; // x, z, across, along, height
export const TURN = -0.27; // of the hall
/** Flat trailers and a bare frame: rear, front, m across, colour. */
export const FLATS = [[[1366.2, -2682], [1367.8, -2668.6], 2.5, '#a99c86'], [[1376, -2697], [1373.4, -2686.4], 2.3, '#4a4d4e'], [[1359.6, -2656.4], [1357.6, -2650], 2.3, '#a99c86']];
