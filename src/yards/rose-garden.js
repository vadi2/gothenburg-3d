// The clipped evergreens of the rose garden in Trädgårdsföreningen, and the hedge of the small garden east of the Palm House.
// Read off the city's aerial photo of 2025 (CC0): of the many cubes at the ends of the rose beds on the photo of 2021 these are left. Heights: by their shadows, roughly.
// Its gravel and beds: pipeline/garden_yard.py; features/loose-bushes.js hands the plants to yards.js. x east, z south, m.
import { row } from './linnegatan-west-gardens.js';

const TURN = 54; // degrees from north, clockwise: how the garden lies
// x, z, and how it is turned if not like the garden. A step aside, 1 m at most, where the game's path would run into one.
const CUBES = [
  [556.2, 80.2], [550.4, 91.6], [552.9, 89.9], [547.9, 93.4], [555.3, 93.2], [552.8, 94.8], [550.2, 96.8], [565.2, 93.3],
  [568.5, 91.4], [559.3, 77.8], [568, 72.1], [590.2, 76.9], [586.2, 87.2], [578.3, 92.4], [607.4, 59.9, 95], [610.3, 63.2, 95],
  [605.3, 66.1], [602.7, 68.2], [604.6, 71], [609, 71.5], [610.7, 74.2], [591.5, 45.1], [590.3, 49.5], [604.7, 47.9, 70],
  [601.1, 50.1, 70], [597.1, 53.4], [593.8, 54.8], [579.9, 56.4], [557.6, 75.3], [616.8, 61.4, 95],
];
const CUBE = 1.3, CUBE_HIGH = 1.05, APART = 1.1; // m; the last: from a cube's middle to the middle of a rose
const HIGH = 1.2, WIDE = 1, YEW = 0.05; // m; the last: the dark green of SORTS in yards.js

// Round the garden, along the middle of the hedge: from the north-western opening to the south-eastern one, both ways.
export const GARDEN_HEDGE = [
  [[566.7, 104.8], [563.8, 106.7], [569.8, 116.6], [572, 115.1]],
  [[568.2, 103.8], [570.9, 102], [577, 111.8], [573.4, 114.2]],
];

/** Is there a cube so near that no rose has room? */
export const byCube = (x, z) => CUBES.some(([cx, cz]) => Math.abs(cx - x) < APART && Math.abs(cz - z) < APART);

export const roseGardenHedges = () => [
  ...CUBES.map(([x, z, turn = TURN]) => ({ x, z, rot: Math.PI - (turn * Math.PI) / 180, len: CUBE, wide: CUBE, h: CUBE_HIGH, kind: 'hedge', luck: YEW })),
  ...GARDEN_HEDGE.flatMap((line) => line.slice(1).map((to, i) => row(line[i], to, { h: HIGH, wide: WIDE, luck: YEW }))),
];
