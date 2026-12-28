// What stands on the flat tops of the new houses by the main road in Länsmansgården and of the shops at Länsmanstorget, read off the city's aerial photo of 2025 (CC0): `works`, see ../roof-works.js. Heights are a guess from the shadows.
// Places in metres, x east and z south. docs/reference/lansmansgarden-west.md
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Part of a roof with the corners A, B, C, D, for `at`: from u0 to u1 along A-B and from v0 to v1 towards D-C. */
const part = ([a, b, c, d], u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => mix(mix(a, b, u), mix(d, c, u), v));

/** The bent house: a ridge over each arm, that meet at the bend, two hipped gables towards the yard on the long arm and one on the short, and panels between them. A-B is the side to the streets. */
const RISE = 4;
const arm = (roof, gables, panels) => [
  { at: part(roof, 0, 1, 0, 1), skin: 'slate', walls: 0.05, rise: RISE },
  ...gables.map(([u0, u1]) => { const [ax, az, bx, bz, cx, cz, dx, dz] = part(roof, u0, u1, 0.5, 1); return { at: [ax, az, dx, dz, cx, cz, bx, bz], skin: 'slate', walls: 0.05, rise: RISE, hip: [0, 0.55] }; }),
  ...panels.map(([u0, u1]) => { const [ax, az, bx, bz, cx, cz, dx, dz] = part(roof, u0, u1, 0.56, 0.95); return { at: [dx, dz, cx, cz, bx, bz, ax, az], skin: 'panel', walls: 0.05 * 2 * RISE + 0.2, rise: 0.39 * 2 * RISE, ridge: 1 }; }),
];
export const BENT = [
  ...arm([[-4095.9, -3206.7], [-4063.2, -3209.5], [-4062, -3195.6], [-4086.2, -3193.5]], [[0.6, 0.89]], [[0.1, 0.56], [0.91, 0.99]]),
  ...arm([[-4095.9, -3206.7], [-4116.2, -3160.2], [-4103.2, -3154.6], [-4086.2, -3193.5]], [[0.36, 0.56], [0.74, 0.92]], [[0.05, 0.16], [0.18, 0.34], [0.57, 0.72], [0.93, 0.99]]),
];

/** The long houses of 2021. A-B is the side to the wood, under one strip of pale sheet; the side to the road is a row of slopes that rise to the west: [from, to in m from the northern end, rise, skin]. */
const long = (roof, steps) => {
  const [a, b] = roof, far = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [
    { at: part(roof, 0.005, 0.995, 0.02, 0.45), skin: 'sheet', walls: 0.3 },
    ...steps.map(([from, to, rise, skin]) => ({ at: part(roof, from / far + 0.002, to / far - 0.002, 0.46, 0.98), skin, walls: 0.1, rise, ridge: 1 })),
  ];
};
export const LONG_NORTH = long([[-4014.9, -3350.4], [-4033.6, -3308.4], [-4046.2, -3314], [-4027.6, -3356]], [[0, 7, 1.2, 'slate'], [7, 12, 2.2, 'steel'], [12, 26, 1.2, 'slate'], [26, 30.5, 0.4, 'slate'], [30.5, 35.5, 2.2, 'steel'], [35.5, 46, 1.2, 'slate']]);
export const LONG_SOUTH = long([[-4037.2, -3301.1], [-4064.5, -3239.6], [-4077.3, -3245.3], [-4050, -3306.8]], [
  [0, 9.8, 1.2, 'slate'], [9.8, 14.5, 2.2, 'steel'], [14.5, 19.5, 0.4, 'slate'], [19.5, 31, 1.2, 'slate'], [31, 36, 2.2, 'steel'], [36, 45.5, 0.4, 'slate'], [45.5, 52, 1.2, 'slate'], [52, 57, 2.2, 'steel'], [57, 67.3, 1.2, 'slate'],
]);

/** The shops: the lower part in the west under dark felt with plant on it, a joint of green glass, and a higher part on the white hall. */
export const SHOPS = [
  { at: [-4417, -2932.6, -4396.6, -2929.4, -4400.9, -2903.3, -4419.8, -2906.3], skin: 'slate', walls: 0.06 },
  { at: [-4396.4, -2929.4, -4392.2, -2928.8, -4395.6, -2908.6, -4399.8, -2909.2], skin: 'green', walls: 0.4, rise: 0.8 },
  { at: [-4413, -2921, -4408, -2920.2, -4408.7, -2915.6, -4413.7, -2916.4], skin: 'light', walls: 1.6 }, { at: [-4407.8, -2915.2, -4406, -2914.9, -4406.3, -2913, -4408.1, -2913.3], skin: 'white', walls: 1 },
  { at: [-4375.8, -2918.6, -4354.4, -2915.4, -4355.6, -2906.4, -4377.2, -2909.6], skin: 'white', walls: 2.4 },
];
/** Rows of solar panels on that hall, as `solar` has them: [x, z, x, z, width] */
export const SHOP_CELLS = [
  [-4382.6, -2938.5, -4386, -2915.4, 2.3], [-4377.4, -2938, -4380.6, -2919.6, 2.3], [-4372.2, -2937.4, -4374.6, -2925, 2.3], [-4367, -2936.6, -4368, -2931.6, 2.3], [-4368.6, -2929.4, -4369.4, -2924.2, 2.3],
  [-4361.6, -2935.8, -4364, -2923.4, 2.3], [-4356.2, -2935, -4358.6, -2922.6, 2.3], [-4351.4, -2932, -4353.4, -2921.4, 2.3],
];
