// Björkekärr: where a few houses have their doors, and what stands on the roofs of three blocks of flats and the terraces, and on the red offices in Torpa: dormers under red sheet, chimneys, roof windows; and on the two tall blocks: solar panels (T67).
// The roofs are read by eye off the city's aerial photo of 2025, to about half a metre, less how far the roofs lean in it. Heights are guesses.
// Each row: middle of the house, then its rows for ../slope-works.js.
import { houseAt } from './settle.js';

export const LOOKS = {};
const RED = '#b0635a', BRICK = '#8d5a49', WHITE = '#b6b3ab';
// The long row at 4100,-1103 is measured along its street side from the northern corner: metres along it, metres in from the eaves (the ridge is at 5.9).
const inRow = (...at) => at.flatMap(([a, d]) => [4118.7 - 0.5483 * a + 0.8363 * d, -1142.6 + 0.8363 * a + 0.5483 * d].map((v) => Math.round(v * 10) / 10));
/** Turns pairs of metres along the eaves from their corner x0, z0 and metres in from them into places. */
const alongEaves = (x0, z0, x1, z1) => (...at) => {
  const long = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / long, uz = (z1 - z0) / long;
  return at.flatMap(([a, d]) => [x0 + ux * a + uz * d, z0 + uz * a - ux * d]);
};
const tallRoof = (place, fields, vents, bays, long) => {
  const step = (long - 0.6) / bays, row = (from) => place(...Array.from({ length: bays }, (_, i) => [0.3 + (i + from) * step, 1.4]));
  return [
    { kind: 'solar', w: 6, d: 4.2, at: place(...fields.map((a) => [a, 4.7])) },
    { kind: 'solar', w: step * 0.56, d: 2.3, at: row(0.3) },
    { kind: 'pane', w: step * 0.36, d: 2.3, col: '#dcc7a2', at: row(0.8) },
    { kind: 'stack', w: 2.2, d: 1.1, up: 1.3, col: RED, at: place([long - 3.4, 9.4]) },
    { kind: 'stack', w: 0.7, d: 0.7, up: 0.7, col: RED, at: place(...vents.map((a) => [a, 5.4])) },
  ];
};
/** `n` places at equal steps from one to the other. */
const officePanes = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), z0 + (z1 - z0) * i / (n - 1)]).flat();
const TOPS = [
  [4454.4, -1253.1, [{ kind: 'solar', w: 10, d: 3.6, at: [4452.5, -1251.7] }]],
  [4409.4, -1198.3, [{ kind: 'solar', w: 22, d: 4.6, at: [4413.9, -1193.6] }]],
  [4236.5, -1399.3, [{ kind: 'solar', w: 10.6, d: 2.6, at: [4235.4, -1397.1] }]],
  // its middle is under brown sheet, with three large boxes to the garden and a deck for the plant along the ridge, between two of its red fire walls
  [4100, -1103.2, [
    { kind: 'pane', w: 20.6, d: 6.2, col: '#83705f', at: inRow([53.4, 2.9]) },
    { kind: 'pane', w: 20.6, d: 6.2, col: '#a07a6d', at: inRow([53.4, 8.9]) },
    { kind: 'pane', w: 0.4, d: 6.2, col: RED, at: inRow([22, 2.9], [22, 8.9], [42.9, 2.9], [42.9, 8.9], [63.9, 2.9], [63.9, 8.9]) },
    { kind: 'box', w: 3.9, d: 4, col: RED, at: inRow([46.4, 8.5], [61.4, 8.5]) },
    { kind: 'box', w: 7.4, d: 4, col: RED, at: inRow([53.9, 8.5]) },
    { kind: 'stack', w: 17, d: 1.3, up: 0.5, col: '#77716c', at: inRow([53.4, 4.6]) },
    { kind: 'stack', w: 1.3, d: 1, up: 1.4, col: BRICK, at: inRow([7.3, 4.9], [14.7, 4.9], [21.3, 4.9], [32.4, 4.6], [42.2, 4.6], [65, 4.8], [72.9, 4.9], [76.7, 4.8], [81.3, 4.9], [85.4, 4.9]) },
    { kind: 'stack', w: 0.5, d: 0.5, up: 0.7, col: BRICK, at: inRow([27.2, 4.1], [37.7, 4.1]) },
  ]],
  [3926, -1573, [
    { kind: 'box', w: 2.9, d: 3.4, col: RED, at: [3934.3, -1589.9, 3930.0, -1584.0, 3925.3, -1577.6, 3921.2, -1572.4, 3911.7, -1560.0] },
    { kind: 'box', w: 1.9, d: 2.6, col: RED, at: [3931.8, -1586.6, 3927.8, -1580.9, 3918.8, -1569.2] },
    { kind: 'box', w: 4.6, d: 3.4, col: RED, at: [3915.7, -1564.6] },
    { kind: 'box', w: 2.6, d: 3.2, col: RED, at: [3940.5, -1587.3, 3936.4, -1582.7, 3932.9, -1578.3, 3922.6, -1564.9, 3919.1, -1560.6, 3915.2, -1554.7] },
    { kind: 'box', w: 8, d: 3.6, col: RED, at: [3927.8, -1571.5] },
    { kind: 'stack', w: 1.3, d: 1.1, col: WHITE, at: [3932.5, -1583.1, 3918.6, -1564.6] },
  ]],
  [3908, -1139, [
    { kind: 'box', w: 2.6, d: 2.8, col: RED, at: [3908.0, -1142.2, 3904.8, -1137.8, 3919.4, -1150.8, 3912.0, -1139.6, 3909.0, -1135.0, 3902.0, -1123.8] },
    { kind: 'stack', w: 0.9, d: 0.9, col: BRICK, at: [3915.2, -1148.2, 3903.4, -1130.6] },
    { kind: 'pane', w: 0.9, d: 1.2, at: [3917.8, -1157.0, 3894.8, -1123.2] },
  ]],
  [3944, -1137, [
    { kind: 'box', w: 2.6, d: 2.8, col: RED, at: [3950.6, -1151.0, 3943.4, -1139.8, 3940.4, -1135.0, 3933.6, -1124.6, 3947.4, -1137.2, 3944.6, -1132.8] },
    { kind: 'stack', w: 0.9, d: 0.9, col: BRICK, at: [3948.8, -1144.4, 3938.0, -1126.8] },
  ]],
  // The red offices at the main street: a stair hall on the slope to the street, a rendered chimney behind it, one of brick at each end, solar panels.
  [2498, -1930, [
    { kind: 'box', w: 4.2, d: 4.8, col: '#8f5a54', at: [2492.1, -1944.9] },
    { kind: 'stack', w: 2.2, d: 1.4, col: WHITE, at: [2496.6, -1944.6] },
    { kind: 'stack', w: 0.9, d: 1.2, col: BRICK, at: [2491, -1955.4, 2501.1, -1917.4] },
    { kind: 'solar', w: 2.4, d: 3.4, at: [2495.5, -1918.8] },
  ]],
  // The two tall blocks at 4155,-770: fields of solar panels, and along the eaves dark pieces with a grid (more panels, by a guess) between pale ones over the top balconies.
  [4142, -784.1, tallRoof(alongEaves(4136.8, -768.6, 4157.8, -788.4), [4.9, 14.7, 24.4], [9.1, 19.2], 10, 28.9)],
  [4171.1, -753.9, tallRoof(alongEaves(4166, -733.8, 4188.7, -764.8), [4.7, 14.8, 24.6, 34.4], [9.4, 29.3], 13, 38.4)],
  // Solar panels along the bent home and the straight one beside it, and on four wings of the home west of 4387,-1226.
  [3973.1, -1522, [
    { kind: 'solar', w: 5, d: 2.6, at: [3977.6, -1541.6] },
    { kind: 'solar', w: 6.1, d: 4.2, at: [3975.9, -1535.8, 3974.2, -1529.6, 3973, -1522.8] },
    { kind: 'solar', w: 8, d: 4.2, at: [3971.2, -1513.7] },
  ]],
  [4000.5, -1515.3, [{ kind: 'solar', w: 24.5, d: 3.4, at: [4002.4, -1514.2] }]],
  [4348.8, -1198.5, [
    { kind: 'solar', w: 6, d: 2.8, at: [4335.1, -1208, 4353, -1184.1] },
    { kind: 'solar', w: 7.4, d: 2.4, at: [4335.8, -1198.6, 4346.1, -1184.3] },
    { kind: 'solar', w: 12.6, d: 2, at: [4343.7, -1196.5] },
    { kind: 'solar', w: 8, d: 3.2, at: [4354.8, -1200.8, 4361.6, -1206.2] },
  ]],
  // Two villas under panels on both slopes.
  [4092.5, -1411.6, [
    { kind: 'solar', w: 5.4, d: 3.8, at: [4095.9, -1413.5, 4091.3, -1415.9, 4092.6, -1407, 4088, -1409.4] },
    { kind: 'stack', w: 1.1, d: 0.8, col: BRICK, at: [4092.4, -1411.2] },
  ]],
  [4081, -1376.6, [
    { kind: 'solar', w: 9, d: 3.6, at: [4079.8, -1378.4] },
    { kind: 'solar', w: 9, d: 2.6, at: [4087.3, -1376] },
    { kind: 'stack', w: 1.1, d: 0.8, up: 2.2, col: BRICK, at: [4083.8, -1377.6] },
  ]],
  // The terraces at Sågmästaregatan: one chimney for two homes.
  [4367.6, -641.7, [{ kind: 'stack', w: 1.7, d: 0.9, col: BRICK, at: [4377.3, -664.6, 4370, -644.6, 4363.6, -632.4, 4357.4, -619.6] }]],
  [4393.2, -615.5, [{ kind: 'stack', w: 1.7, d: 0.9, col: BRICK, at: [4399.8, -629.6, 4393.5, -616.6, 4387.2, -604] }]],
  [4422.9, -599.1, [{ kind: 'stack', w: 1.7, d: 0.9, col: BRICK, at: [4430, -614.2, 4423.4, -601, 4417.4, -589.2] }]],
  [4457.5, -591.8, [{ kind: 'stack', w: 1.7, d: 0.9, col: BRICK, at: [4460.6, -599, 4454.4, -586.4] }]],
  // the office with the glass pyramid: ten roof windows to the railway, six on its eastern head
  [4007, -1887.4, [{ kind: 'pane', w: 0.8, d: 1.4, at: [...officePanes(4018.2, -1884.3, 4026.7, -1897.4, 10), ...officePanes(4031.9, -1909.5, 4034.1, -1903.9, 6)] }]],
  [4447.1, -571.4, [{ kind: 'stack', w: 1.7, d: 0.9, col: BRICK, at: [4448, -573.8] }]],
];

// Middle of the house, then its doors on its walls, all x east and z south. All but the last two have them, or the window next to one, under the canopies of the city's base map;
// those are guesses: the ends where the game had a door stand against a shed and a garage.
const DOORS = [
  [3926, -1573, [3933.5, -1594.7, 3926.3, -1585.1, 3919.2, -1575.8, 3912.7, -1567.2, 3905.5, -1557.8]],
  [3945, -969, [3934.7, -966.1, 3943, -960.6, 3951.3, -955.1]],
  [4212.6, -712.7, [4224.2, -712.3, 4226.5, -699.9, 4223.2, -717.7]],
  [4457.5, -591.8, [4466, -599.4, 4463, -593.5, 4460.6, -588.8, 4459.4, -586.6, 4456.3, -580.3]],
  [4447.1, -571.4, [4454.3, -576.2, 4452.6, -572.9, 4450.4, -568.8]], // the middle one 1.7 m south of its canopy: one door for each window
  // Guesses.
  [4338.1, -1795.9, [4352.8, -1803.2, 4337.6, -1801.7, 4322.5, -1799.4]],
  [4432.3, -314.3, [4437, -310]],
];

export function settle(buildings) {
  for (const b of buildings) {
    const doors = houseAt(DOORS, b.r[0])?.[2];
    if (doors) b.doors = doors;
    const tops = houseAt(TOPS, b.r[0])?.[2];
    if (tops) { b.tops = tops; b.panes = ''; } // no other roof windows than those above
  }
  return 0; // it sets no looks
}
