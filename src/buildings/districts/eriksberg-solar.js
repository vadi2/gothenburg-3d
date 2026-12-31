// Solar panels on Eriksberg's flat roofs, and what stands beside them: the plateau block at -3593,879, the curved house at -2785,392 and the five white point houses by Sannegården's park.
// Read off the city's aerial photo of 2025 against its base map (both CC0), right to about half a metre: docs/reference/eriksberg.md.
// Strips of panels as in eriksberg-panels.js: [x, z, x, z, width] from the middle of one end to that of the other, metres.
/** A white box, `w` by `d` round x, z. */
const hood = ([x, z, w = 1.1, d = 1.1]) => ({ at: [x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2], skin: 'white', walls: 1 });

export const PLATEAU = { noPlant: 1, solar: { at: [
  [-3611.6, 866.8, -3575.5, 853.3, 2.6], [-3584.1, 853.7, -3575.8, 850.6, 1.3], [-3606.6, 870.1, -3590.1, 864.2, 1.3], [-3602.6, 870.3, -3582.6, 863, 1.3], [-3588.4, 863.4, -3583.1, 861.5, 1.3], [-3572.4, 856.6, -3567.9, 901, 3.6],
  [-3576.6, 873.5, -3575.3, 888.3, 3.4], [-3615.8, 879.2, -3612, 890.1, 3.2], [-3611.7, 890.9, -3607.3, 903.7, 3.2], [-3611.1, 877.5, -3607.4, 888.5, 3.2], [-3606.9, 889.4, -3605, 894.8, 3.1], [-3594.2, 900.8, -3574.6, 899, 1.5],
  [-3599.3, 903.3, -3581.6, 901.7, 1.4], [-3599.5, 901.7, -3595.7, 901.4, 1.2], [-3579.7, 901.3, -3574.7, 900.8, 1.4], [-3604.3, 905.8, -3592.1, 904.5, 1.3], [-3604.3, 907.3, -3570.5, 904.3, 1.3], [-3600.4, 908.5, -3570.5, 905.7, 1.3],
  [-3586.6, 903.7, -3574.3, 902.5, 1.3],
] }, works: [ // of these the photo shows little more than the shadows
  [-3578.2, 865.4, 3.2, 1], [-3575.7, 895, 3.3, 1], [-3609.1, 872.7, 2.6, 1], [-3602.6, 898.9, 3.4, 1.1], [-3578.8, 868.8, 1, 1.8], [-3614.3, 877.9, 1, 2.5],
  [-3572.9, 902.9, 1, 2.5],
].map(hood) };

/** Five fields on the curve, three rows on the wing at its northern end, a white box by each stairwell. */
export const CURVE = { noPlant: 1, solar: { at: [
  [-2797.3, 362.1, -2794.4, 366.8, 4.1], [-2791.2, 369.7, -2786.8, 380, 4.6], [-2784.4, 384.3, -2780.5, 394.4, 5.4], [-2779, 399.7, -2775.7, 409.5, 5.1], [-2774.5, 415.4, -2772.8, 426.2, 5.5], [-2782.8, 357.5, -2770.3, 357.5, 1.35],
  [-2782.8, 359.1, -2770.3, 359.1, 1.35], [-2777.3, 360.4, -2770.3, 360.4, 1.2],
] }, works: [[-2794.4, 368.6], [-2787.3, 382.1], [-2781.3, 396.9], [-2777.0, 412.5]].map(hood) };

const TOP = 3; // m, a floor
/** The top floor of a point house `low` metres high, set back behind terraces: `ring` in metres east and south. */
const topFloor = (low, ring, panels) => ({
  tower: { ring: ring.map((v, i) => i % 2 ? -v : v), h: low + TOP, wall: '#dfdfdb', cap: '#d9dad6', deck: '#d2d4d2', noPlant: 1 },
  solar: { at: panels.map((strip) => [...strip, TOP]) },
});
/** Four of them have the same plan; `x`, `z`: the north-western corner of the house. */
const alike = (low, x, z, panels) => topFloor(low, [[4.2, 1.8], [13.8, 1.8], [13.8, 5.3], [16.3, 5.3], [16.3, 7.5], [22, 7.5], [22, 16.5], [4.2, 16.5]].flatMap(([u, v]) => [x + u, z + v]), panels);
export const POINTS = {
  pointNorthWest: alike(20, -2755.1, 358.2, [[-2748.4, 360, -2748.4, 373.9, 2.2], [-2746.1, 365.3, -2746.1, 373.9, 2.2], [-2743.7, 368.7, -2743.7, 373.9, 2.3], [-2746, 360.1, -2746, 361.6, 2.2], [-2737.4, 368.8, -2737.4, 374.1, 2.2], [-2735, 367, -2735, 374.1, 2.2]]),
  pointSouthWest: alike(20.2, -2751.3, 405.3, [[-2743.6, 407.9, -2743.6, 421.7, 2.1], [-2741.2, 416.5, -2741.2, 421.7, 2.3], [-2735.7, 416.5, -2735.7, 418.3, 2.2], [-2733.4, 416.5, -2733.4, 421.6, 2.2], [-2731.1, 414.8, -2731.1, 421.6, 2.2]]),
  pointNorth: alike(20.1, -2717.8, 358.7, [[-2710.7, 360.7, -2710.7, 374.6, 2.3], [-2708.2, 369.4, -2708.2, 374.6, 2.3], [-2699.8, 369.4, -2699.8, 374.6, 2.3], [-2697.4, 367.8, -2697.4, 374.6, 2.3]]),
  pointSouth: alike(20.3, -2712, 405.4, [[-2703.8, 408, -2703.8, 421.8, 2.3], [-2701.5, 416.6, -2701.5, 421.8, 2.3], [-2693.7, 416.6, -2693.7, 421.8, 2.3], [-2691.3, 415, -2691.3, 421.8, 2.3]]),
  pointEast: topFloor(20.7, [-2675.3, 377.1, -2664.8, 377.1, -2664.8, 393.6, -2675.3, 393.6], [[-2672.6, 377.5, -2672.6, 393.1, 4.8], [-2667.9, 389.7, -2667.9, 393.1, 4.6]]),
};

/** The low row of homes at -2779,313: `tops` for ../slope-works.js, on both sides of its ridge. */
export const ROW_TOPS = [
  { kind: 'solar', w: 3.1, d: 3.7, at: [-2781.3, 322.3] },
  { kind: 'solar', w: 5.2, d: 4.1, at: [-2776.3, 323.4] },
  { kind: 'solar', w: 2.8, d: 3.4, at: [-2781.6, 318.8] },
  { kind: 'pane', w: 2.8, d: 3.5, at: [-2781.7, 311.6, -2781.7, 326.1, -2781.7, 333.4] }, // glazed wells
  { kind: 'stack', w: 0.4, d: 0.4, up: 0.6, col: '#c9ced0', at: [-2779.2, 297.3, -2779.2, 304.7, -2779.2, 311.9, -2779.2, 319.1, -2779.2, 326.4, -2779.2, 333.6] },
];
