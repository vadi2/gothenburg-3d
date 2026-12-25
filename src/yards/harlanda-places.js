// Two small places between Härlanda's villas (T74), after the city's aerial photos of 2017, 2021 and 2025, to about half a metre: the play yard at Spelmansplatsen (3228, -932) and the place to sit
// between Ribbingsgatan and Balsamingatan (3331, -769). Where each thing stands is seen; which sort it is, and how high the plants are, is a guess. docs/reference/harlanda.md
import { onGround } from './skar-play.js';

const circle = (x, z, r) => Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * i) / 8; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });
/** The points at every `step` metres along a line. */
function evenly(step, line) {
  const out = [line[0]];
  let left = step;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], len = Math.hypot(bx - ax, bz - az);
    for (; left <= len; left += step) out.push([ax + ((bx - ax) * left) / len, az + ((bz - az) * left) / len]);
    left -= len;
  }
  return out;
}
const MIDDLE = [3225.9, -935.4]; // of the round part of the play yard
// From the west to the north-east, seen from the street.
const FRONT = evenly(1.97, [[3321.8, -761.3], [3324.2, -761.6], [3326.5, -762.3], [3328.8, -763.6], [3331, -765.3], [3333, -767.4], [3334.6, -769.6], [3335.8, -772], [3336.7, -774.3]]); // in pieces of the wall's 2 m

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. They lie on one another, and the later is seen. */
export const PLACE_GROUND = [
  // the play yard: pale sand all over, a round paved middle
  ['sand', [[3218.6, -946], [3222.1, -946], [3222.4, -944.8], [3229.3, -945.9], [3236.1, -944.6], [3237.9, -935.7], [3230.6, -933.4], [3228.2, -928.9], [3229.3, -919.3], [3222.5, -916.1], [3214.3, -930], [3215.7, -931.4], [3215.7, -938.6], [3218.6, -942.9]]],
  ['court', circle(...MIDDLE, 5)],
  ['slab', circle(...MIDDLE, 2.4)],
  ['pink', circle(3230.6, -938.9, 1.1)],
  // the place to sit: planting at the back, a fan of four fields, planting in front of the low wall
  ['mud', [[3321.9, -763.6], [3323.6, -768.8], [3327.6, -773.5], [3331.6, -776.3], [3334.9, -777.3], [3334.9, -774.3], [3331.3, -772.1], [3328.1, -769.8], [3325.4, -766.8], [3323.2, -762.3]]],
  ['mud', [...FRONT, [3338.3, -775.2], [3338.8, -770], [3337.4, -764.6], [3335, -761.5], [3329.4, -759.6], [3321.9, -759.3]]],
  ['slab', [[3323.1, -762.2], [3325.5, -766.9], [3330, -764.7], [3326.6, -762.5], [3324.2, -761.7]]],
  ['clay', [[3325.5, -766.9], [3328.1, -769.8], [3331.4, -765.8], [3330, -764.7]]],
  ['slab', [[3328.1, -769.8], [3331.3, -772.1], [3333, -767.6], [3331.4, -765.8]]],
  ['clay', [[3331.3, -772.1], [3334.9, -774.4], [3334.8, -769.9], [3333, -767.6]]],
  ['court', [[3334.9, -774.4], [3334.9, -776.6], [3336.7, -775.9], [3336.6, -774.3], [3335.7, -772], [3334.8, -769.9]]],
];

/** For KEPT there: the two places as far as the pavements. Nothing is planted or laid there by chance, no drive either. */
export const PLACES = [
  [[3207.5, -943.5], [3222.5, -948.5], [3237.7, -950], [3239.1, -948], [3239.4, -907.8], [3225.3, -904.6], [3206.4, -940.3]],
  [[3321.9, -763.6], [3323.6, -768.8], [3327.6, -773.5], [3331.6, -776.3], [3334.9, -777.3], [3338.3, -775.2], [3338.8, -770], [3337.4, -764.6], [3335, -761.5], [3329.4, -759.6], [3321.9, -759.3]],
];

/** For place.js: middle, direction and length, height, and what grows there. The clipped hedges of the play yard and the two benches of the place to sit are in the map's own data. */
export const PLACE_ROWS = [];
const row = (points, high, kind) => {
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], len = Math.hypot(bx - ax, bz - az);
    PLACE_ROWS.push([(ax + bx) / 2, (az + bz) / 2, (bx - ax) / len, (bz - az) / len, len, high, kind]);
  }
};
row([[3212.7, -932.2], [3214, -938.8], [3216.6, -944.8]], 1.9, 'shrubs'); // the thicket to the streets, two deep in the west
row([[3214.6, -933.4], [3214.7, -938.4], [3217.3, -943.6]], 1.6, 'shrubs');
row([[3223.4, -947.3], [3230, -947.8], [3236.6, -947.6]], 1.8, 'shrubs');
row([[3238.1, -946.4], [3238.6, -938.4]], 1.5, 'shrubs');
row([[3322.6, -764.4], [3324.4, -768.8], [3328.1, -773.1], [3331.9, -775.8], [3334.6, -776.7]], 1.2, 'hedge');
row([[3324.2, -765.3], [3325.5, -767.9], [3328.6, -771.2], [3331.6, -773.5], [3334, -774.8]], 0.55, 'shrubs');
row([[3322.6, -760.3], [3329, -761.1], [3333.4, -763.8], [3336, -767], [3337.4, -770.6], [3337.8, -773.8]], 0.6, 'shrubs');

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const YARD = [
  ['tower', 3218.9, -937.2, 2.4, 0.3, 1], ['rocker', 3220, -941.2, 0.5, 0.6, 0], ['rocker', 3224.3, -942.6, 0.2, 0.3, 1], ['rocker', 3224.6, -940.9, 1.1, 0.7, 0], ['nest', 3227.6, -942.9, 0, 0.4, 3], ['logs', 3232.3, -942.6, -0.5, 0.5, 3],
  ['rocker', 3233, -937.2, 0.8, 0.4, 2], ['greenTable', 3235.6, -938.2, 0.3, 0.5, 0], ['greenBench', 3234.6, -931.5, Math.PI, 0.5, 0],
  ['swings', 3218.7, -927.3, 0.34, 0.3, 3], ['swings', 3222.3, -928.6, 0.34, 0.7, 3], ['pyramid', 3225.4, -921.8, 0.3, 0.3, 1],
];
/** Low, of rough granite, in front of the place to sit. */
const WALL = FRONT.slice(1).map(([x, z], i) => { const [ax, az] = FRONT[i]; return ['kerb', (ax + x) / 2, (az + z) / 2, Math.atan2(az - z, x - ax), (i * 0.37) % 1, 0]; });
const place = (ctx, things, edge = []) => {
  const at = onGround(ctx, things), mean = (k) => at.reduce((s, t) => s + t[k], 0) / at.length, x = mean('x'), z = mean('z');
  return { x, z, r: Math.max(...at.map((t) => Math.hypot(t.x - x, t.z - z))) + 4, edge, things: at };
};

/** Is that the playground at Spelmansplatsen? inside(x, z): is that in it? */
export const isSpelmansplatsen = (inside) => inside(3220, -941.2);
export const harlandaPlay = (ctx) => [
  place(ctx, YARD, [[3214.6, -929.4, 3218.4, -923], [3218.4, -923, 3222.5, -916.1], [3222.5, -916.1, 3225.9, -917.7], [3225.9, -917.7, 3229.3, -919.3], [3229.3, -919.3, 3228.8, -924.1], [3228.8, -924.1, 3228.3, -928]]),
  place(ctx, WALL),
];
