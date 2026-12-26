// Garages and sheds of eastern Toltorp and of the villas beyond the southern edge (T63): which wall has the gate, off the aerial photo of 2021, where the game's
// own rule (the end towards the nearest street, garage-lanes.js) turned it away from the drive, or knows no street near enough. Floors and all other gates: garage-floors.js.
import { chance } from '../classify.js';
import { PALETTE } from '../colours.js';
import { PLAIN } from '../styles.js';
import { LOOKS as VILLAS } from './toltorp-far-villas.js';
import { boxMiddle, houseAt } from './settle.js';

// The middle, x east and z south in m, and the way the gate looks: east, north.
const GATES = [
  [1351.7, 4331.1, -0.74, -0.67], [1206.4, 4357.4, 0.93, 0.36], [1551.2, 4410.1, 0.00, -1.00], [1457.8, 4420.0, 0.82, -0.57], [1521.5, 4566.0, -0.66, -0.75],
  [1368.7, 4572.4, -0.66, -0.75], [1379.4, 4573.1, -0.65, -0.76], [1613.5, 4633.9, -0.73, -0.68], [1629.2, 4650.1, -0.75, -0.66], [1687.9, 4685.8, -0.87, 0.50],
  [1685.3, 4692.9, -0.85, 0.53], [1238.8, 4407.2, 0.56, -0.83], [1237.0, 4422.2, 0.81, 0.58], [1269.5, 4475.1, 0.88, 0.47], [1280.5, 4486.4, 0.49, -0.87],
  [1292.4, 4508.5, 0.88, 0.47], [1305.6, 4529.1, 0.88, 0.48], [1318.3, 4555.2, -0.47, 0.88], [1304.3, 4628.9, 0.51, -0.86], [1280.0, 3668.8, -0.84, 0.54],
  [1091.5, 3608.7, -0.08, 1.00], [1041.0, 3530.9, -0.55, -0.84], [1989.2, 3479.8, -0.03, 1.00], [1691.2, 3286.8, -1.00, -0.04], [1876.8, 3396.1, 0.38, 0.92],
  [1909.5, 3651.1, 0.62, 0.78], [1804.5, 3719.1, 0.50, 0.87], [1847.6, 3655.8, -0.77, 0.63], [1721.7, 3671.8, 0.14, 0.99], [1437.2, 3688.7, 0.24, -0.97],
  [1806.3, 3917.5, -1.00, 0.03], [1891.7, 3803.3, 0.99, 0.12], [1980.5, 3567.0, 0.45, -0.89],
];
// Mapped as garages, but in a lawn or a wood without a drive, against a house, or a hut on a car park.
const SHEDS = [
  [1544.8, 4447.2], [1447.8, 4478.9], [1528.3, 4549.0], [1577.8, 4586.4], [1327.8, 4606.0], [1399.2, 4675.7], [1434.2, 4692.1], [1325.7, 4422.1],
  [1040.0, 4533.1], [1265.4, 3313.5], [1995.8, 3362.3], [1859.8, 3408.8], [1910.5, 3489.6], [1464.5, 3765.3], [1635.8, 3900.2], [1773.5, 3749.2],
  [1902.5, 3863.6], [1816.3, 3875.3],
];
const AREA = [1000, 3250, 2000, 4700]; // x0, z0, x1, z1, m
const VILLA_EDGE = 4316; // z, m: from here on garages have the colours of toltorp-far-villas.js

const nameOf = ([x, z]) => `tgGate${x},${z}`;
export const LOOKS = Object.fromEntries(GATES.map((g) => [nameOf(g), { style: PLAIN, walls: g[1] > VILLA_EDGE ? VILLAS.tfShed.walls : PALETTE[PLAIN], gates: [g[2], g[3]] }]));

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.look || b.mh || (b.c !== 'garage' && b.c !== 'shed')) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] || x >= AREA[2] || z < AREA[1] || z >= AREA[3]) continue;
    if (houseAt(SHEDS, b.r[0])) b.c = 'shed';
    const gate = houseAt(GATES, b.r[0]);
    if (gate) { b.look = nameOf(gate); b.h = Math.round(26 + 3 * chance(b)); found++; } // as high as settleHeights() makes the others
    if (b.c === 'shed' || gate) b.g = 1; // a guess, which the traced ones do not say: only those get doors
  }
  return found;
}
