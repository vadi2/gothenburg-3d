// The square in Brunnsbo (T72), after the city's aerial photo of 2025, to about 0.2 m. See docs/reference/brunnsbo.md.
const X = [214.2, 219.5, 224.5, 229.6, 234.7, 239.7, 244.8, 249.7, 254.9], Z = [-2382.2, -2377.2, -2372, -2367, -2361.9, -2356.9, -2352, -2347, -2341.9, -2336.9, -2331.9, -2326.8, -2321.9];
const HALF = 0.37, WALL = -2357.2, EAST = 259.4, SOUTH = -2321.5; // m: half as wide as a band; the front of the hall, the house in the east, the car park

/** The lawn in the middle, inside the low wall that the city's survey has (plot-edges.json), as it has the hedges: west, north, east, south. */
export const LAWN = [225.4, -2341.1, 238.7, -2327.7];
const box = (w, n, e, s) => [[w, n], [e, n], [e, s], [w, s]];
/** A band as wide as the others along x or z, without what lies under the lawn. */
const across = (z, west) => (z > LAWN[1] && z < LAWN[3] ? [[west, LAWN[0]], [LAWN[2], EAST]] : [[west, EAST]]).map(([a, b]) => ['concrete', box(a, z - HALF, b, z + HALF)]);
const along = (x, north, south) => (x > LAWN[0] && x < LAWN[2] ? [[north, LAWN[1]], [LAWN[3], south]] : [[north, south]]).map(([a, b]) => ['concrete', box(x - HALF, a, x + HALF, b)]);

/** Part of BRUNNSBO_GROUND in brunnsbo-play.js: bands of darker slabs every 5 m between the pale fields, and the lawn. */
export const SQUARE_GROUND = [
  ...X.flatMap((x) => along(x, x > 244 ? Z[0] : WALL, x < 219 ? -2347 : SOUTH)),
  ...Z.flatMap((z) => across(z, z < WALL ? 244.8 : z < -2346 ? 214.2 : 219.5)),
  ['grass', box(...LAWN)],
];

/** Long seats of planks: from, to, and whether they lie on a low wall (the survey's, along the hedge: drawn with the seat, which keeps yards.js from building it). */
export const SEATS = [[[245.05, -2345.3], [245.05, -2332.7], true], [[226.4, -2341.8], [237.8, -2341.8]]];
/** Tables for table tennis in the yard of Brunnsboskolan: the middle of both short ends. */
export const TABLES = [[[27.8, -2432], [30.2, -2433.2]], [[29.1, -2428.1], [31.5, -2429.3]]];
