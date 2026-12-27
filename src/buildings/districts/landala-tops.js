// What stands on four roofs of Landala (T59): `b.tops`, see ../slope-works.js. Read off the city's aerial photo of 2025, to about a metre; how high it stands is a guess from the shadows.
import { houseAt } from './settle.js';

const PALE = '#dfe0dc', DARK = '#34373a';
/** A fan or another machine of white sheet, `w` along the eaves. */
const machine = (w, d, up, ...at) => ({ kind: 'stack', w, d, up, col: PALE, at });
const sheet = (col, w, d, x, z, way) => ({ kind: 'pane', col, w, d, at: [x, z], way });
const chimney = (...at) => ({ kind: 'stack', w: 1.2, d: 0.9, up: 1.2, at });

// The middle of the house (x, z), then its list.
export const TOPS = [
  // Landala torg, the northern roof: a shaft with a long machine by the seam between the two.
  [218.5, 1557.3, [sheet(DARK, 6.5, 2.4, 215.8, 1568), machine(5.6, 1.5, 1.6, 217, 1570.2), machine(2.2, 1.4, 1.3, 210.8, 1572.6)]],
  // The southern one: a lower roof with two fans, a dark step before it, a row of small machines along the seam.
  [246, 1567, [
    sheet('#77706d', 13, 2, 245.4, 1558.6), sheet(DARK, 15, 0.9, 246.2, 1561), sheet('#77655f', 17, 3.8, 247.4, 1563.9), sheet('#77655f', 17, 3.4, 249.5, 1567),
    machine(1.7, 1.4, 1.6, 251.4, 1562.8, 247, 1568.6), machine(1, 1.1, 1.1, 227.2, 1567.2, 228.5, 1566.4, 229.8, 1565.5, 231.1, 1564.7, 232.4, 1563.8),
    sheet('#c4c5bf', 16, 0.35, 226, 1572.4), sheet('#8a948c', 2.2, 2.2, 221, 1589.6),
  ]],
  // The northern end of the block by the pond: five red dormers in a row to the north, two pointed ones to the street, a broad one to the yard. The row stands closer than in the photo: here a hip begins at 303.7.
  [294, 1996, [
    { kind: 'box', col: '#94473f', w: 1.5, d: 2.2, at: [289.7, 1988.4, 292.8, 1988.4, 295.9, 1988.4, 299, 1988.4, 302.1, 1988.4] },
    { kind: 'gable', col: '#a2603f', w: 1.8, d: 2.2, at: [284.6, 1997.5, 284.8, 2002.5] },
    { kind: 'box', col: '#94473f', w: 2.6, d: 2.2, at: [291.2, 2001.8] },
    chimney(288.4, 1998.5, 297.9, 1992.6),
  ]],
  // The nursery's flat house: a pale strip along the northern side, vents.
  [374.4, 1687.2, [sheet('#8d8f87', 17.6, 2.4, 371.9, 1683.4, [-0.53, 0.85]), { kind: 'stack', w: 0.6, d: 0.6, up: 0.5, col: DARK, way: [-0.53, 0.85], at: [371.6, 1687.2, 371.8, 1691, 381, 1687.4] }]],
];

/** Gives these houses what stands on their roofs. Returns how many were found. */
export function settleTops(buildings) {
  let found = 0;
  for (const b of buildings) {
    const line = !b.mh && houseAt(TOPS, b.r[0]);
    if (line) { b.tops = line[2]; found++; }
  }
  return found;
}
