// What stands on the flat tops of the new houses by the main road in Länsmansgården and of the shops at Länsmanstorget, read off the city's aerial photo of 2025 (CC0): `works`, see ../roof-works.js. Heights are a guess from the shadows.
// Places in metres, x east and z south. docs/reference/lansmansgarden-west.md
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Part of a roof with the corners A, B, C, D, for `at`: from u0 to u1 along A-B and from v0 to v1 towards D-C. */
const part = ([a, b, c, d], u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => mix(mix(a, b, u), mix(d, c, u), v));

const RISE = 4; // m, of the ridges of the bent house
/** One arm of the bent house: a ridge along it, hipped gables towards the yard and panels between them, each [from, to] as a part of A-B, the side to the streets. */
const arm = (roof, gables, panels) => [
  { at: part(roof, 0, 1, 0, 1), skin: 'slate', walls: 0.05, rise: RISE },
  ...gables.map(([u0, u1]) => { const [ax, az, bx, bz, cx, cz, dx, dz] = part(roof, u0, u1, 0.5, 1); return { at: [ax, az, dx, dz, cx, cz, bx, bz], skin: 'slate', walls: 0.05, rise: RISE, hip: [0, 0.55] }; }),
  ...panels.map(([u0, u1]) => ({ at: part(roof, u0, u1, 0.95, 0.56), skin: 'panel', walls: 0.1 * RISE + 0.2, rise: 0.78 * RISE, ridge: 1 })), // from the edge up to the ridge, 0.2 m above the slope
];
/** The bent house: the ridges of its two arms meet at the bend. */
export const BENT = [
  ...arm([[-4095.9, -3206.7], [-4063.2, -3209.5], [-4062, -3195.6], [-4086.2, -3193.5]], [[0.6, 0.89]], [[0.1, 0.56], [0.91, 0.99]]),
  ...arm([[-4095.9, -3206.7], [-4116.2, -3160.2], [-4103.2, -3154.6], [-4086.2, -3193.5]], [[0.36, 0.56], [0.74, 0.92]], [[0.05, 0.16], [0.18, 0.34], [0.57, 0.72], [0.93, 0.99]]),
];

/** The long houses of 2021. A-B is the side to the wood, under one strip of grey sheet; the side to the road is a row of slopes that rise to the west: [from, to in m from the northern end, rise, skin]. */
const long = (roof, steps) => {
  const [a, b] = roof, far = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [
    { at: part(roof, 0.005, 0.995, 0.02, 0.45), skin: 'steel', walls: 0.3 },
    ...steps.map(([from, to, rise, skin]) => ({ at: part(roof, from / far + 0.002, to / far - 0.002, 0.46, 0.98), skin, walls: 0.1, rise, ridge: 1 })),
  ];
};
export const LONG_NORTH = long([[-4014.9, -3350.4], [-4033.6, -3308.4], [-4046.2, -3314], [-4027.6, -3356]], [[0, 7, 1.2, 'slate'], [7, 12, 2.2, 'sheet'], [12, 26, 1.2, 'slate'], [26, 30.5, 0.4, 'slate'], [30.5, 35.5, 2.2, 'sheet'], [35.5, 46, 1.2, 'slate']]);
export const LONG_SOUTH = long([[-4037.2, -3301.1], [-4064.5, -3239.6], [-4077.3, -3245.3], [-4050, -3306.8]], [
  [0, 9.8, 1.2, 'slate'], [9.8, 14.5, 2.2, 'sheet'], [14.5, 19.5, 0.4, 'slate'], [19.5, 31, 1.2, 'slate'], [31, 36, 2.2, 'sheet'], [36, 45.5, 0.4, 'slate'], [45.5, 52, 1.2, 'slate'], [52, 57, 2.2, 'sheet'], [57, 67.3, 1.2, 'slate'],
]);

/** The shops: the lower part in the west under dark felt with plant on it, a joint of green glass, and a higher part on the white hall. Heights count from where the roof would lie behind a parapet, and this one has none: its roof is that much higher. */
export const SHOPS = [
  { at: [-4415.7, -2932.4, -4396.6, -2929.4, -4400.9, -2903.3, -4419.8, -2906.3], skin: 'slate', walls: 0.78 },
  { at: [-4396.4, -2929.4, -4392.2, -2928.8, -4395.6, -2908.6, -4399.8, -2909.2], skin: 'green', walls: 1.1, rise: 0.8 },
  { at: [-4413, -2921, -4408, -2920.2, -4408.7, -2915.6, -4413.7, -2916.4], skin: 'light', walls: 2.3 }, { at: [-4407.8, -2915.2, -4406, -2914.9, -4406.3, -2913, -4408.1, -2913.3], skin: 'white', walls: 1.7 },
  { at: [-4375.8, -2918.6, -4354.4, -2915.4, -4355.6, -2906.4, -4377.2, -2909.6], skin: 'white', walls: 3.1 },
];
/** Rows of solar panels on that hall, as `solar` has them: [x, z, x, z, width, metres above where a parapet would hide the roof] */
export const SHOP_CELLS = [
  [-4382.6, -2938.5, -4386, -2915.4, 2.3, 0.55], [-4377.4, -2938, -4380.6, -2919.6, 2.3, 0.55], [-4372.2, -2937.4, -4374.6, -2925, 2.3, 0.55], [-4367, -2936.6, -4368, -2931.6, 2.3, 0.55], [-4368.6, -2929.4, -4369.4, -2924.2, 2.3, 0.55],
  [-4361.6, -2935.8, -4364, -2923.4, 2.3, 0.55], [-4356.2, -2935, -4358.6, -2922.6, 2.3, 0.55], [-4351.4, -2932, -4353.4, -2921.4, 2.3, 0.55],
];
