// The eastern half of the crane firm's yard by the river north-east of Brunnsbo, and the yard next to it (T72), after the city's aerial photo of 2025: gravel down to
// the quay, red lorries, containers in rows, rusty frames. Where things stand and how long they are is seen, to about half a metre; how high they are is judged from
// their shadows. The goods in the west of the yard are in brunnsbo-works.js, the masts and jibs in features/brunnsbo-cranes.js. Metres, x east and z south.
const RED = '#7e2426', WHITE = '#e2e3e1', DARK = '#3a4046', TEAL = '#3f7f8c', RUST = ['#6b4632', '#7b5138', '#573a2c'], STEEL = ['#8f979b'], PALE = ['#c3c1b6'];

const QUAY = [[1550, -2538.6], [1534.1, -2489]]; // the edge over the water, north to south
/** Part of BRUNNSBO_GROUND in brunnsbo-play.js. The last figure, in decimetres: over the asphalt that lies round the halls, and over each other. */
export const GROUND = [
  ['asphalt', [[1483.5, -2563], [1485, -2553], [1500, -2546], [1549.6, -2537], [1552.4, -2548], [1551.8, -2582], [1511, -2583], [1505, -2570]], null, 0.6], // the neighbour's yard
  ['greygravel', [[1396.5, -2571], [1410, -2571.5], [1452, -2560.5], ...QUAY, [1526.4, -2482.6], [1521.5, -2477], [1490, -2487], [1452, -2494], [1415, -2497.5], [1397, -2499], [1389.5, -2525], [1388.5, -2545]], null, 0.65],
  ['concrete', [...QUAY, [1532.4, -2489.6], [1548.3, -2539]], null, 0.75], // the quay's edge
];

/** As in brunnsbo-works.js. */
export const GOODS = [
  ['container', 1.27, ['slate'], 2, [1, 1, 1.5], [1510.4, -2550.3], [1509.6, -2547.8], [1508.8, -2545.3], [1508, -2542.8], [1507.2, -2540.3]], // a block of long ones by the fence
  ['container', 1.33, ['red'], 1, [1, 1, 1.35], [1505.9, -2537.2]],
  ['container', 1.33, ['red'], 1, null, [1503.9, -2534.4]],
  ['container', 1.33, ['red'], 2, null, [1518.3, -2546.9]],
  ['container', 1.33, ['white'], 2, null, [1517.6, -2544.2]],
  ['container', 1.33, ['red'], 1, null, [1516, -2540], [1515.3, -2537.3]],
  ['container', -0.24, ['slate'], 1, [1.2, 1, 1.45], [1525, -2541.5]],
  ['container', -0.2, ['white'], 1, [0.9, 0.9, 0.8], [1524, -2531.2]],
  ['container', -0.22, ['slate'], 1, [1, 1.1, 1.5], [1476.2, -2545.6], [1478.7, -2545], [1481.2, -2544.4], [1483.7, -2543.8]], // one roof over them all, east of the hall
  ['container', 1.33, ['white'], 1, null, [1480, -2551.8]],
  ['container', 1.33, ['white'], 1, [0.9, 0.9, 0.75], [1476.2, -2538.4]],
  ['container', 2.84, ['pale'], 1, null, [1489.2, -2540.6]],
  ['skip', 1.2, ['teal'], 1, [1.2, 1.2, 0.9], [1488.4, -2532.4]],
  ['skip', 1.2, ['pale'], 1, [1.2, 1.2, 1], [1491.4, -2535]],
  ['container', 1.33, ['white'], 1, [1, 1, 1.3], [1535.8, -2518.3]], // by the quay
  ['container', 1.33, ['red'], 1, [1, 1, 1.25], [1519.7, -2507.6]],
  ['skip', 1.33, ['rust'], 1, [1.5, 1.9, 1.6], [1514.1, -2496.3]],
  ['skip', 1.45, ['blue'], 1, [1.1, 1, 1], [1505.5, -2491.3], [1505.3, -2488.9]],
  ['container', 1.35, ['white'], 1, [0.9, 0.8, 0.6], [1520.6, -2478.6]],
  ['timber', -0.38, ['orange'], 2, [1.4, 1, 1.2], [1519.9, -2485.2]],
  ['container', -0.2, ['pale'], 2, [1.35, 0.9, 1.3], [1483.8, -2496.4]], // along the railway
  ['container', -0.25, ['red'], 1, [1, 0.8, 0.45], [1498.4, -2496.1], [1497, -2492.2]],
  ['timber', 1.42, ['orange', 'wood'], 1, [1.2, 0.9, 1], [1474.6, -2489.5], [1479.6, -2488.8], [1484.6, -2488.1]],
  ['timber', 0, ['wood', 'orange'], 2, null, [1492.8, -2496], [1494.2, -2496.2], [1495.6, -2496.4]],
  ['container', 1.5, ['red'], 1, [1, 0.9, 0.9], [1473.8, -2525.2]], // before the hall: old machines
  ['skip', 1.2, ['red'], 1, null, [1477.6, -2518.6]],
  ['skip', 0.4, ['yellow'], 1, [0.9, 1.2, 0.6], [1483.4, -2517.6]],
  ['skip', 0.1, ['red'], 1, [1, 1.4, 0.8], [1537.3, -2529.6]], // and small red ones in the corner by the water
  ['skip', 1.4, ['red', 'pale'], 1, [1, 1.2, 1.5], [1542.4, -2535.8], [1541.8, -2532.8]],
  // small things between the large ones: what they are is a guess
  ['pallets', 1.3, null, 2, null, [1531.4, -2526.6], [1532.7, -2526.3], [1534, -2526], [1524.6, -2524], [1525.9, -2523.7], [1480.2, -2530.2], [1481.5, -2529.9], [1486.6, -2517.2]],
  ['pallets', 0.2, null, 1, null, [1529.2, -2512.6], [1530.4, -2512.8], [1537.2, -2511.6], [1502.2, -2499.6], [1503.4, -2499.4]],
  ['drum', 1.3, null, 1, null, [1516.6, -2524.2], [1518.3, -2524.8], [1526.4, -2512.2], [1500.4, -2501.2], [1472.4, -2520.4]],
  ['pipes', 1.33, null, 1, null, [1527.2, -2499], [1527.8, -2496.4], [1491.6, -2501.6], [1494.4, -2501]],
];

/** Piles, as in brunnsbo-works.js. */
export const PILES = [[1489, -2493.4, 2.6, 4.6, 1.5, 0.1, 'rust'], [1501.6, -2495.6, 1.6, 3.4, 1.3, 0.2, 'rust'], [1524.6, -2486.2, 1.8, 4.6, 1.3, -0.4, 'rust'], [1531.6, -2505.8, 4.4, 1.4, 1.2, 0.25, 'dark'], [1475.6, -2512.4, 3.4, 1.6, 1, 0.3, 'dark']];

/** Frames, as PIECES in features/brunnsbo-cranes.js. */
export const FRAMES = [
  // four racks of frames, side by side
  ...[0, 1, 2, 3].map((i) => [[1509.6 + 3 * i, -2493.4 + 0.8 * i], [1507.7 + 3 * i, -2484.6 + 0.8 * i], 2.3, 1.3, 2, RUST]),
  [[1502.8, -2482.8], [1514.2, -2479.7], 1, 1, 1, [RED]],
  // by the quay: a pale jib, and long frames of trailers beside it
  [[1527.8, -2516.4], [1539.3, -2513.9], 2.4, 1.1, 1, PALE], [[1519.2, -2521.7], [1529.2, -2519.4], 2, 1.5, 1, RUST], [[1519.6, -2518.5], [1527.3, -2516.7], 1.7, 1.2, 1, RUST],
  [[1531, -2524.2], [1541, -2521.8], 1.8, 1.4, 1, STEEL], [[1530.2, -2509.3], [1537.6, -2507.5], 2, 1.2, 1, STEEL],
  // before the hall
  [[1477.4, -2526.6], [1490.8, -2523], 1.7, 1.8, 1, STEEL], [[1478.4, -2523.4], [1489.8, -2520.2], 1.8, 1.4, 1, RUST],
];

/** x, z of the rear end and of the front, and the colour. The bodies of the lorries, red with white edges, are drawn by features/brunnsbo-loading.js round those of the model, which carry the names of other firms. */
export const LORRIES = [[1524.6, -2509.9, 1515.2, -2512.1, RED], [1524, -2503.2, 1514.7, -2505.4, RED], [1535, -2500.3, 1525.7, -2502.9, RED]];
export const VANS = [
  [1492.4, -2542.4, 1494, -2537.2, RED], [1504.6, -2527.8, 1503.2, -2532, RED], // the crane firm's
  [1528.9, -2540.4, 1530.4, -2545, RED], [1532, -2539.2, 1533.5, -2543.6, RED], [1535.1, -2538.8, 1536.4, -2543.2, RED], [1530.4, -2532, 1531.7, -2536.6, RED],
  [1514.2, -2598, 1519.4, -2596.8, WHITE], [1513.6, -2595.2, 1518.8, -2594, WHITE], [1512.2, -2590.6, 1517.4, -2589.4, WHITE], [1515.4, -2583.8, 1510.2, -2585.2, WHITE], [1512.6, -2577.8, 1507.6, -2579.2, DARK], // and the neighbour's
  [1528, -2576.8, 1522.8, -2578.2, WHITE], [1528.2, -2574.2, 1523.3, -2575.5, TEAL], [1524, -2572.6, 1519, -2573.8, TEAL], [1525.4, -2563.8, 1520.2, -2565, WHITE], [1524.2, -2561, 1519, -2562.2, WHITE],
];
