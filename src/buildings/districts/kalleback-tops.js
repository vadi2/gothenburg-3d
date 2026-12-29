// What stands on the roofs of Kallebäck's towers (T54): set-back top floors, terraces cut one floor deep, walls round a roof terrace.
// Read off the city's aerial photo of 2025, the levels off its survey of roofs and the length of the shadows; see docs/reference/kalleback.md.
import { FRESH } from '../styles.js';

export const MINT = '#b0d6c1'; // the green sheet of three slabs
const OUT = 0.04; // the upper walls stand this far outside those below, in metres, so that the two don't flicker

/** A tower seen from the air: its corners north-west, north-east and south-west, [x east, z south] in metres. Points on it are [along the north side, down the west side], from 0 to 1. */
function roof(nw, ne, sw) {
  const u = [ne[0] - nw[0], ne[1] - nw[1]], v = [sw[0] - nw[0], sw[1] - nw[1]], outU = OUT / Math.hypot(...u), outV = OUT / Math.hypot(...v);
  const edge = (t, by) => (t === 0 ? -by : t === 1 ? 1 + by : t);
  /** For the look's `tower`: up to `h` metres. */
  const part = (points, h, wall, cap = wall, more) => ({
    ring: points.flatMap(([a, b]) => { const s = edge(a, outU), t = edge(b, outV); return [nw[0] + u[0] * s + v[0] * t, -(nw[1] + u[1] * s + v[1] * t)]; }), h, wall, cap, style: FRESH, ...more,
  });
  return { part, box: (u0, v0, u1, v1, ...rest) => part([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], ...rest) };
}
const blind = (wall) => ({ gable: wall, blind: 1 });

/** Smörgatan's towers: terraces on both corners to the north behind walls, between them a low top, a higher part to the south and its front higher still. `h`: the terraces, the walls stand 2.1 m above. */
function smorgatan(nw, ne, sw, h, wall) {
  const { part, box } = roof(nw, ne, sw), t = 0.045;
  return [
    part([[0, 0], [0.27, 0], [0.27, t], [t, t], [t, 0.55], [0, 0.55]], h + 2.1, wall, wall, blind(wall)),
    part([[0.73, 0], [1, 0], [1, 0.55], [1 - t, 0.55], [1 - t, t], [0.73, t]], h + 2.1, wall, wall, blind(wall)),
    box(0.29, 0.32, 0.71, 0.55, h + 2.3, wall),
    box(0, 0.53, 1, 1, h + 2.8, wall),
    box(0, 0.94, 1, 1, h + 5, wall),
  ];
}

/** The red towers of the 1960s: a low top of grey sheet with a red edge. */
const red = (nw, ne, sw) => [roof(nw, ne, sw).box(0.125, 0.335, 0.91, 0.655, 43.6, '#7d8488', '#9c665e', blind('#7d8488'))];

/** The pale slabs: three lift houses of brown brick, `at` these parts of the length from the west. `h`: the slab's height. */
const lifts = (nw, ne, sw, h, at) => at.map((a) => roof(nw, ne, sw).box(a, 0.07, a + 0.09, 0.52, h + 2.6, '#85665a', '#727d82', { brick: 1, ...blind('#85665a') }));

/** The slabs under green sheet: two broad lift houses and a narrow one between them in the same sheet, `at` these parts of the length and the depth; `vents`: grey boxes along the north side. */
const green = (nw, ne, sw, h, at, vents = []) => [
  ...at.map(([u0, v0, u1, v1]) => roof(nw, ne, sw).box(u0, v0, u1, v1, h + 2.2, MINT, MINT, { deck: MINT, ...blind(MINT) })),
  ...vents.map((u) => roof(nw, ne, sw).box(u, 0.05, u + 0.065, 0.36, h + 1.6, '#8b8583', '#77706e', { deck: '#77706e', ...blind('#8b8583') })),
];

/** The yellow towers: one long lift house down the middle, aslant like the tower. */
function longLift([x, z], h) {
  const point = (a, b) => [x - 0.496 * a + 0.868 * b, -(z + 0.868 * a + 0.496 * b)], wall = '#5a5f61';
  return [{ ring: [[-5.5, -2.1], [-5.5, 2.1], [5.5, 2.1], [5.5, -2.1]].flatMap(([a, b]) => point(a, b)), h: h + 2.4, wall, cap: '#6b6f70', style: FRESH, ...blind(wall) }];
}

function redPanels() {
  const { part, box } = roof([2703.4, 3027.7], [2724.7, 3020.5], [2709.6, 3044.7]), wall = '#70504b', edge = '#7c4a46';
  return [
    part([[0.035, 0], [0.235, 0], [0.235, 0.51], [0.74, 0.51], [0.74, 0], [1, 0], [1, 1], [0, 1], [0, 0.04]], 45.5, wall, edge),
    box(0.21, 0.51, 0.745, 0.89, 47.9, '#4b4f53', edge),
    box(0.7, 0.02, 0.745, 0.51, 47.9, '#4b4f53', edge, blind('#4b4f53')),
  ];
}

function copperEdge() {
  const { part } = roof([2771.7, 3041.6], [2788.4, 3048.2], [2764.3, 3060.1]), wall = '#7b857c', edge = '#c39a72', t = 0.05;
  return [
    part([[0, 0], [1, 0], [1, 1], [1 - t, 1], [1 - t, t], [0, t]], 31, wall, edge, blind(wall)),
    part([[0, t], [t, t], [t, 1 - t], [1 - t, 1 - t], [1 - t, 1], [0, 1]], 31, wall, edge, blind(wall)),
    part([[0.121, 0.451], [0.715, 0.141], [0.78, 0.795], [0.147, 0.867]], 32, '#4a4d4c'),
  ];
}

function brownRibs() {
  const { box, part } = roof([2682.1, 2964.8], [2701.1, 2958.3], [2688.3, 2982]), wall = '#5b5450', edge = '#dcdcd8';
  return [
    part([[0.6, 0.33], [1, 0.33], [1, 1], [0, 1], [0, 0], [0.6, 0]], 45.4, wall, edge),
    part([[0, 0], [0.6, 0], [0.6, 0.75], [0.34, 0.75], [0.34, 0.325], [0, 0.325]], 48.6, wall, '#8f989d'),
    box(0.62, 0, 1, 0.055, 45.4, wall, edge, blind(wall)),
  ];
}

/** A row of TOPS whose parts are measured from the tower's own height, `h` decimetres. */
const above = (h, make) => ({ h, tower: make(h / 10) });

/** By look: the parts on the roof, and `h`, the tower's own height in decimetres below them. */
export const TOPS = {
  kalSlabNorth: above(273, (h) => lifts([2471.6, 2516.7], [2533.1, 2512.8], [2472.4, 2529.7], h, [0.15, 0.443, 0.785])),
  kalSlabMiddle: above(270, (h) => lifts([2489.5, 2563.1], [2551, 2559.2], [2490.3, 2576.1], h, [0.15, 0.443, 0.785])),
  kalSlabSouth: above(269, (h) => lifts([2507.3, 2610.1], [2568.8, 2606.1], [2508.1, 2623.1], h, [0.14, 0.435, 0.785])),
  kalSlabEven: above(265, (h) => lifts([2525.9, 2657.6], [2586.8, 2653.7], [2526.7, 2669.2], h, [0.17, 0.465, 0.825])),
  kalGreenRoofRed: above(280, (h) => green([2571.4, 2774.9], [2631.6, 2771.4], [2572.1, 2788.8], h, [[0.165, 0.1, 0.26, 0.85], [0.457, 0.04, 0.52, 0.6], [0.745, 0.08, 0.835, 0.6]], [0.27, 0.527, 0.67])),
  kalGreenRoof: above(274, (h) => green([2589.9, 2822.5], [2650.2, 2819], [2590.7, 2835.8], h, [[0.165, 0.12, 0.255, 0.9], [0.46, 0.06, 0.53, 0.42], [0.74, 0.1, 0.83, 0.75]])),
  kalGreenRoofJogs: above(279, (h) => green([2608.4, 2870.1], [2668.7, 2866.6], [2609.1, 2882.2], h, [[0.15, 0.08, 0.25, 0.9], [0.45, 0.04, 0.525, 0.88], [0.74, 0.08, 0.84, 0.88]])),
  kalCreamTower: above(340, (h) => longLift([2571.2, 2511.7], h)),
  kalCreamTowerSouth: above(328, (h) => longLift([2609.7, 2555.7], h)),
  kalRedTower: { h: 405, tower: red([2580.4, 2719.8], [2598, 2718.9], [2581.4, 2739.8]) },
  kalRedTowerNorth: { h: 403, tower: red([2587, 2686.4], [2604.6, 2685.5], [2588, 2706.4]) },
  kalGreenRibs: { h: 466, tower: [roof([2740.3, 2977.6], [2754.7, 2963.8], [2752.7, 2990.6]).box(0.09, 0.255, 0.75, 0.69, 50.1, '#50585a', '#8d9599')] },
  kalRedPanels: { h: 425, tower: redPanels() },
  kalCopperEdge: { h: 290, tower: copperEdge() },
  kalBrownRibs: { h: 423, tower: brownRibs() },
  kalWhiteGold: above(413, (h) => smorgatan([2766.7, 3229.8], [2788.7, 3225.7], [2769.9, 3247.6], h, '#d9dce0')),
  kalGreenGold: above(482, (h) => smorgatan([2779.4, 3271.8], [2800.1, 3263.3], [2786.2, 3288.3], h, '#505c55')),
  kalDarkGold: above(362, (h) => smorgatan([2765.3, 3187.4], [2787.8, 3187.4], [2765.4, 3205.5], h, '#4b4a4d')),
};
