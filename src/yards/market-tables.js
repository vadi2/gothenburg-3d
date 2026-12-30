// The fields of café tables round the market hall on Kungstorget, and before Palacehuset's veranda by Brunnsparken, for features/shops/table-fields.js. No three.js here.
// Outlines, the direction of the rows and the colours are read off the city's aerial photo of 2025 (CC0), x east and z south in metres, to about half a metre (docs/reference/busy-places-from-above.md).
// How the chairs look from the side, and how many tables stand in a row, are guesses.
import { distSqToSegment, pointInRing } from '../core/geo.js';

export const REACH = 0.95; // m: from the middle of a table to the back of a chair
const HALL = 0.51, AISLE_WAY = 0.522, HOTEL = 0.52, EAST = -0.945, VERANDA = -1.29; // which way the rows look away from the wall behind them: x = sin, z = cos
/** The footway along the hall: people walk through between the tables, as on the photo. From, to. */
export const AISLES = [[27.9, 459.5, 113.6, 410.2], [23.3, 461.9, 27.9, 459.5]];
const AISLE = REACH + 1.2; // half of the drawn footway

/** ring: where they stand, chairs included. step: from one table to the next, along the rows and across. look: see LOOKS in table-fields.js. */
const FIELDS = [
  { ring: [82.2, 422.5, 97, 414, 98.9, 417.2, 84.1, 425.8], along: AISLE_WAY, step: [2, 1.87], look: 'dark' }, // before the long side: between the wall and the footway,
  { ring: [86, 427.5, 101.7, 418.4, 103.7, 421.9, 88, 430.9], along: AISLE_WAY, step: [2, 2], look: 'dark' },         // and beyond it
  { ring: [28.6, 435.6, 33.6, 433.2, 38.2, 434.6, 41.2, 441, 39.6, 443.8, 35.4, 444.6], along: HALL, step: [2, 2], look: 'dark' }, // off the south-western corner
  { ring: [41, 440, 48.6, 440, 49.8, 442, 46.4, 444.8, 41.8, 443.2], along: HALL, step: [2, 2], look: 'dark' },      // round it
  { ring: [53.6, 437.9, 65.8, 431.1, 66.9, 432.9, 54.6, 439.7], along: HALL, step: [2, 2], look: 'dark' },         // along the edge of the awnings, as far as the gate
  { ring: [18.6, 411.2, 19.8, 407.2, 24, 406.4, 27.6, 412.6, 20.4, 416.4], along: HALL, step: [2, 2], look: 'wicker' }, // at the western end
  { ring: [19.4, 418.2, 28.6, 413.6, 31.8, 420.6, 22, 426.4], along: HALL, step: [2, 2], look: 'wicker' },
  { ring: [52.4, 377.6, 77.4, 364.6, 78.6, 367, 53.6, 380], along: HOTEL, step: [2, 2], look: 'dark' },             // under the awnings of the long roof in the north
  { ring: [88.6, 361.6, 107, 351.6, 111.4, 354.4, 108.2, 360, 99, 366, 91.6, 367.4], along: HOTEL, step: [2, 2], look: 'dark' }, // before the hotel
  { ring: [106.4, 337.4, 109.6, 336.8, 115.6, 345, 113.4, 348.2, 107.4, 350.4], along: HOTEL, step: [2, 2], look: 'red' },
  { ring: [106.5, 382, 116.5, 395.8, 114.8, 397, 104.9, 383.2], along: EAST, step: [2, 2], look: 'wicker' },     // along the house east of the lane
  { ring: [117.6, 397.4, 126.1, 409.1, 124.4, 410.3, 116, 398.6], along: EAST, step: [2, 2], look: 'wicker' },
  { ring: [128.8, 412.8, 137.3, 424.6, 135.7, 425.8, 127.1, 414], along: EAST, step: [2, 2], look: 'dark' },
  { ring: [183.4, 16.2, 192.2, 13.4, 194.6, 24.4, 197.2, 34.6, 188.6, 37.4], along: VERANDA, step: [2.05, 2.15], look: 'orange' }, // before Palacehuset's veranda
];
/** The round orange seats in the middle of the square, and the tubs of green round them. */
export const LOUNGES = [[68.8, 459.2], [66.9, 463], [70.6, 462.4], [71.6, 464.6], [72.9, 461.2], [74.2, 463.3], [68.5, 465.5], [72.5, 467.2], [75.9, 467], [77.4, 463.2], [78.5, 465.8], [80.6, 463.3]];
export const TUBS = [[64.4, 462.8], [64.8, 465.4], [76.2, 469.3], [78.4, 468.2], [85.6, 465.6], [65.6, 458.6]];

/** Glass screens in black steel frames, from post to post: between the two halves of the field before the hall's long side, and across its eastern end. On the aerial photo of 2025 no other field has any. */
export const SCREENS = [[86.06, 427.44, 101.68, 418.46], [101.71, 418.5, 103.64, 421.86], [99.6, 414.9, 100.43, 416.33]];

/** Every table of a field: rows along the wall, centred, wherever a whole set fits. */
function fill({ ring, along, step, look }, field) {
  const sin = Math.sin(along), cos = Math.cos(along), uv = [];
  for (let i = 0; i < ring.length; i += 2) uv.push(-ring[i] * cos + ring[i + 1] * sin, ring[i] * sin + ring[i + 1] * cos);
  const world = (u, v) => [-u * cos + v * sin, u * sin + v * cos];
  const span = (k) => { const at = uv.filter((_, i) => i % 2 === k); return [Math.min(...at) + REACH, Math.max(...at) - REACH]; };
  const line = ([a, b], d) => { const n = Math.max(1, Math.floor((b - a) / d) + 1); return Array.from({ length: n }, (_, i) => (a + b) / 2 + (i - (n - 1) / 2) * d); };
  const inside = (u, v) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => pointInRing(u + a * REACH * 0.85, v + b * REACH * 0.85, uv));
  return line(span(1), step[1]).flatMap((v) => line(span(0), step[0]).filter((u) => inside(u, v)).map((u) => { const [x, z] = world(u, v); return { x, z, rot: along, look, field }; }))
    .filter(({ x, z }) => AISLES.every((s) => distSqToSegment(x, z, ...s) > AISLE * AISLE));
}
/** [{ x, z, rot, look, field }] */
export const TABLES = FIELDS.flatMap(fill);
