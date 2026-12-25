// The square in Brunnsbo, the hedges on it and round the church (T72), after the city's aerial photo of 2025, to about 0.2 m. See docs/reference/brunnsbo.md.
const X = [214.2, 219.5, 224.5, 229.6, 234.7, 239.7, 244.8, 249.7, 254.9], Z = [-2382.2, -2377.2, -2372, -2367, -2361.9, -2356.9, -2352, -2347, -2341.9, -2336.9, -2331.9, -2326.8, -2321.9];
const HALF = 0.37, WALL = -2357.2, EAST = 259.4, SOUTH = -2321.5; // m: half as wide as a band; the front of the hall, the house in the east, the car park

/** The lawn in the middle, inside its kerb: west, north, east, south. */
export const LAWN = [225.6, -2341, 238.6, -2327.8];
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

/** Hedges: from, to, how wide and how high. */
export const HEDGES = [
  [[246.4, -2346.3], [246.4, -2332.3], 1.7, 1],
  [[197.8, -2345], [206.3, -2345], 1.7, 0.9], [[208.6, -2345], [217.2, -2345], 1.7, 0.9],
  // round the church's ground, open at its porch, at the path to it and in the south-east
  [[182.6, -2339.6], [188.2, -2339.6], 1.3, 1.2], [[195.8, -2339.6], [218, -2339.6], 1.3, 1.2],
  [[175.6, -2339.4], [180.4, -2339.4], 1.3, 1.2], [[175.4, -2338.8], [175.4, -2305.2], 1.1, 1.2], [[175.4, -2305], [212.6, -2305], 1.1, 1.2],
  [[218.2, -2339], [218.2, -2330.6], 1.3, 1.2], [[217.6, -2325.2], [216.4, -2319], 1.1, 1.2], [[216.4, -2319], [215.4, -2315.6], 1.1, 1.2], [[214.4, -2313.6], [212.6, -2305.4], 1.1, 1.2],
];
/** Long seats of planks on concrete feet: from, to. One along the hedge, one along the lawn's northern kerb. */
export const SEATS = [[[245, -2346.6], [245, -2332.2]], [[226.4, -2341.7], [237.8, -2341.7]]];
/** Tables for table tennis in the yard of Brunnsboskolan: the middle of both short ends. */
export const TABLES = [[[27.8, -2432], [30.2, -2433.2]], [[29.1, -2428.1], [31.5, -2429.3]]];
