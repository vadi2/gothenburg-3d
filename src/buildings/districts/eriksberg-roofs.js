// What stands and lies on the flat and low roofs of Eriksberg and Sannegården, piece by piece for `works` of the looks in eriksberg.js, sannegard.js and schools-west.js.
// Read off the city's aerial photo of 2025, moved by up to 4 m from the lean of the roofs in it onto the outlines of the map. Heights are guesses from the shadows.

/** Four corners on a roof, `u0` to `u1` metres from the corner [x, y] of the house along its long side `way` (a unit vector, east and north) and `v0` to `v1` to the left of it. */
export const patch = ([x, y], [dx, dy], u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [x + dx * u - dy * v, y + dy * u + dx * v]);
/** The same for `works`, which counts metres to the south. */
export const south = (ring) => ring.map((v, i) => (i % 2 ? -v : v));
/** Pieces on one house, whose long side begins at the corner [x, z] and runs `way`. */
const on = ([x, z], way) => (skin, u0, u1, v0, v1, walls, more) => ({ at: south(patch([x, -z], way, u0, u1, v0, v1)), skin, walls, ...more });

/** The head of a stair, 4 m wide and 6 m long with one round end: a white rim round a grey top. `[x, z]` the middle, `way` to the round end. */
const roundHead = ([x, z], way) => {
  const part = on([x, z], way), half = 1.9, end = 1.1;
  const nose = (skin, wide, tip, walls) => { const [a, b, c, d] = [[1.4, -wide], [1.4, wide], [3.1, tip], [3.1, -tip]].map(([u, v]) => [x + way[0] * u - way[1] * v, z - way[1] * u - way[0] * v]); return { at: [...a, ...b, ...c, ...d], skin, walls }; };
  return [part('white', -2.9, 1.4, -half, half, 1.1), nose('white', half, end, 1.1), part('zinc', -2.6, 1.4, -half + 0.3, half - 0.3, 1.16), nose('zinc', half - 0.3, end - 0.3, 1.16)];
};

// The long white house by Sannegården's park: heads of the stairs in white, a terrace along the south side a step below them, the round end under blue-grey sheet.
const long = on([-2753, 114.9], [0.966, 0.257]);
export const LONG_ROOF = [
  ...[14.9, 36, 56.1, 77].map((u) => long('white', u - 1.3, u + 1.3, -5.6, -1.2, 1.5)), long('white', 45, 46.4, -4.4, -1.6, 0.9),
  long('concrete', 0.6, 79.5, -13.4, -10, 0.07), long('white', 0.4, 79.5, -10, -9.75, 0.8),
  { at: [-2674.8, 94.8, -2667.9, 96.1, -2665.2, 102.4, -2670.9, 105.6], skin: 'zinc', walls: 0.5 },
];

/** The rows by the park, from the corner [x, z] southwards: over every home a square of dark glass by the western eaves. */
export const rowRoof = (x, z0, z1) => Array.from({ length: Math.round((z1 - z0) / 6) }, (_, i) => z0 + 3 + i * 6).filter((z) => z < z1 - 1.5)
  .map((z) => ({ at: [x + 1.6, z - 1.3, x + 4.4, z - 1.3, x + 4.4, z + 1.3, x + 1.6, z + 1.3], skin: 'panel', walls: 1.12 }));

// Three houses by the slanting street in Sannegården: dark felt, stairs with round ends, white terraces towards the street and the south.
const STREET = [-0.804, -0.593], slant = on([-2588, 178.5], [0.593, -0.804]), slantSouth = on([-2552.8, 225.8], [0.603, -0.798]), square = on([-2566.2, 181.6], [0.988, -0.152]);
export const SLANT_ROOF = [slant('white', 0.5, 53, -11.4, -8.3, 0.08), ...[[-2586.4, 186.9], [-2576.7, 201.9], [-2565, 216.9]].flatMap((p) => roundHead(p, STREET))];
export const SLANT_SOUTH_ROOF = [slantSouth('white', 0.8, 19, -11, -8.4, 0.08), ...roundHead([-2551.7, 235.2], STREET)];
export const SQUARE_ROOF = [square('white', 1, 42, -11.2, -8.2, 0.08), ...[[-2554, 186.6], [-2535, 189.3]].flatMap((p) => roundHead(p, [-0.152, -0.988]))];

/** The office by the shipyard's old school: a narrow ridge down the middle of its grey-green roof, and a room for plant at the south end. */
export const SHIP_ROOF = [
  { at: [-2849.6, 398, -2848.9, 398, -2850.3, 422, -2851, 422], skin: 'slate', walls: 0.3 },
  { at: [-2853.4, 421.4, -2847.5, 421.9, -2848.4, 432.8, -2854.3, 432.3], skin: 'steel', walls: 2.2 },
  { at: [-2855, 432.3, -2849.4, 432.8, -2850, 439.6, -2855.6, 439.1], skin: 'steel', walls: 1.1 },
];
/** The brick office on the quay: a terrace of planks let into the north-western slope, a room for plant to the south. */
export const SHAFT_ROOF = [
  { at: [-3052.6, 632.6, -3048.6, 631.6, -3046.4, 640.2, -3050.4, 641.2], skin: 'timber', walls: 2.3 },
  { at: [-3047.5, 663.4, -3041.4, 661.8, -3040, 667.2, -3046.1, 668.8], skin: 'slate', walls: 3.6 },
];
/** Behind the shipyard's halls: white sheet on the southern half, rooms for plant on the dark northern one. */
const bar = on([-3104.8, 428.6], [0.938, -0.348]);
// Counted from 0.7 m under the edge of the wall below the set-back storey, which is 3 m high.
export const HALLS_ROOF = [bar('white', 2.2, 39.6, -11.7, -6.6, 3.9), bar('zinc', 6, 11.5, -5.6, -2.4, 5), bar('zinc', 26, 33.5, -5.6, -2.4, 5)];
/** The shops west of the halls: two raised parts, half cones in the photo, and a white room for plant. */
export const SHOPS_ROOF = [
  { at: [-3294.4, 407.5, -3287.6, 406.1, -3286.2, 413, -3293, 414.4], skin: 'slate', walls: 0.3, rise: 1.3, hip: 0.5 },
  { at: [-3286.4, 446.4, -3280, 445.1, -3278.7, 451.5, -3285.1, 452.8], skin: 'slate', walls: 0.3, rise: 1.3, hip: 0.5 },
  { at: [-3279, 446, -3270.8, 444.4, -3269, 453.8, -3277.2, 455.4], skin: 'white', walls: 2.2 },
];
/** The tower of 2024: a frame of red sheet round a pale terrace, in it a room under a red roof (counted like the halls', its set-back part is 11.7 m high); on the low part a room in brown on a pale terrace. */
export const TOWER_TOP = [
  { at: [-2968.4, 409.6, -2957.6, 409.8, -2957.8, 421.4, -2968.6, 421.2], skin: 'landalaBrown', walls: 12.5 },
  { at: [-2968, 410, -2958, 410.2, -2958.2, 421, -2968.2, 420.8], skin: 'cream', walls: 12.55 },
  { at: [-2966.6, 411.4, -2959.4, 411.5, -2959.6, 419.6, -2966.8, 419.5], skin: 'landalaBrown', walls: 12.8 },
];
export const TOWER_LOW = [{ at: [-2949, 411.5, -2943.6, 411.5, -2943.2, 419.4, -2948.8, 419.8], skin: 'landalaBrown', walls: 2.6 }];
