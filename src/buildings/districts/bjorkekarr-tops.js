// Björkekärr: where a few houses have their doors, and what stands on the roofs of three blocks of flats: dormers under red sheet, chimneys, roof windows (T67).
// The roofs are read by eye off the city's aerial photo of 2025, to about half a metre, less how far the roofs lean in it. Heights are guesses.
// Each row: middle of the house, then its rows for ../slope-works.js.
import { houseAt } from './settle.js';

export const LOOKS = {};
const RED = '#b0635a', BRICK = '#8d5a49', WHITE = '#b6b3ab';
const TOPS = [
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
];

// Middle of the house, then its doors on its walls, all x east and z south. The first three have them under the canopies of the city's base map;
// the two others are guesses: the ends where the game had a door stand against a shed and a garage.
const DOORS = [
  [3926, -1573, [3933.5, -1594.7, 3926.3, -1585.1, 3919.2, -1575.8, 3912.7, -1567.2, 3905.5, -1557.8]],
  [3945, -969, [3934.7, -966.1, 3943, -960.6, 3951.3, -955.1]],
  [4212.6, -712.7, [4224.2, -712.3, 4226.5, -699.9, 4223.2, -717.7]],
  [4338.1, -1795.9, [4352.8, -1803.2, 4337.6, -1801.7, 4322.5, -1799.4]],
  [4432.3, -314.3, [4432.5, -309.9]],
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
