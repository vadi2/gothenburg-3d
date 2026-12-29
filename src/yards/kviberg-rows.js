// The gardens and lanes of the row houses at Kviberg (T68), for far-yards.js: a paved terrace for each home, red paving between the pairs, and asphalt from the parking bays to the doors in the north.
// Where they lie and how deep they are is read off the city's aerial photo of 2025; the photo shows the lanes in the shadow of the houses only. docs/reference/kviberg.md
import { DEEP, ROWS, layout } from '../buildings/districts/kviberg-rows.js';

const SLABS = ['#b9b4a8', '#aeaaa0', '#c2bcae', '#a9a297'], RED = '#94675a';
const LANE = 7.6; // m from the northern wall to the bays

export const ROW_LANES = [], ROW_TERRACES = [];
for (const [kind, rows] of Object.entries(ROWS)) for (const [r, row] of rows.entries()) {
  const { long, unit, spot } = layout(row), piece = (u0, u1, v0, v1) => [spot(u0, v0), spot(u1, v0), spot(u1, v1), spot(u0, v1)];
  ROW_LANES.push([piece(-0.5, long + 0.5, -DEEP - LANE, -DEEP)]);
  for (let i = 0; i < row.homes; i++) {
    const u0 = i * unit, u1 = u0 + unit, colour = SLABS[(i * 3 + r) % SLABS.length];
    if (kind === 'sheds') ROW_TERRACES.push([colour, piece(u0 + 0.15, u1 - 0.1, 0, (i * 5 + r) % 3 ? 3.6 : 4.5)]);
    else { // the first of a pair has the strip on its right
      const [a, b] = i % 2 ? [u0 + 0.6, u1 - 0.1] : [u0 + 0.1, u1 - 0.6];
      ROW_TERRACES.push([colour, piece(a, b, 0, 4)]);
      if (i % 2 === 0) ROW_TERRACES.push([RED, piece(b, u1 + (i + 1 < row.homes ? 0.6 : 0), 0, 4)]);
    }
  }
}
