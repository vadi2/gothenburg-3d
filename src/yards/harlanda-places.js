// Small places between Härlanda's houses (T74), after the city's aerial photos of 2017, 2021 and 2025, to about half a metre: the play yard at Spelmansplatsen (3228, -932), the place to sit
// between Ribbingsgatan and Balsamingatan (3331, -769), and the yards behind two slabs (3270, -595 and 3308, -616), the first of them a nursery school's; and the shrubs in the round garden of the old prison (2962, -1012). Where each thing stands is seen; which sort it is, and how high the plants are, is a guess. docs/reference/harlanda.md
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
// The outline of the place to sit, along the back and along the street, and the low wall between: in pieces of 2 m.
const BACK = [[3321.9, -763.6], [3323.6, -768.8], [3327.6, -773.5], [3331.6, -776.3], [3334.9, -777.3]];
const STREET = [[3338.3, -775.2], [3338.8, -770], [3337.4, -764.6], [3335, -761.5], [3329.4, -759.6], [3321.9, -759.3]];
const FRONT = evenly(1.97, [[3321.8, -761.3], [3324.2, -761.6], [3326.5, -762.3], [3328.8, -763.6], [3331, -765.3], [3333, -767.4], [3334.6, -769.6], [3335.8, -772], [3336.7, -774.3]]);

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. They lie on one another, and the later is seen. */
export const PLACE_GROUND = [
  // the play yard: pale sand all over, a round paved middle
  ['sand', [[3218.6, -946], [3222.1, -946], [3222.4, -944.8], [3229.3, -945.9], [3236.1, -944.6], [3237.9, -935.7], [3230.6, -933.4], [3228.2, -928.9], [3229.3, -919.3], [3222.5, -916.1], [3214.3, -930], [3215.7, -931.4], [3215.7, -938.6], [3218.6, -942.9]]],
  ['court', circle(...MIDDLE, 5)],
  ['slab', circle(...MIDDLE, 2.4)],
  ['pink', circle(3230.6, -938.9, 1.1)],
  // the place to sit: planting at the back, a fan of four fields, planting in front of the low wall
  ['mud', [...BACK, [3334.9, -774.3], [3331.3, -772.1], [3328.1, -769.8], [3325.4, -766.8], [3323.2, -762.3]]],
  ['mud', [...FRONT, ...STREET]],
  ['slab', [[3323.1, -762.2], [3325.5, -766.9], [3330, -764.7], [3326.6, -762.5], [3324.2, -761.7]]],
  ['clay', [[3325.5, -766.9], [3328.1, -769.8], [3331.4, -765.8], [3330, -764.7]]],
  ['slab', [[3328.1, -769.8], [3331.3, -772.1], [3333, -767.6], [3331.4, -765.8]]],
  ['clay', [[3331.3, -772.1], [3334.9, -774.4], [3334.8, -769.9], [3333, -767.6]]],
  ['court', [[3334.9, -774.4], [3334.9, -776.6], [3336.7, -775.9], [3336.6, -774.3], [3335.7, -772], [3334.8, -769.9]]],
  // the nursery school: pale gravel with green rubber at both ends, the nook beside the next slab; that slab's own yard
  ['pale', [[3251.7, -585.8], [3255.4, -588.3], [3260.8, -582.3], [3262.5, -580.7], [3284.2, -592.5], [3286, -594.6], [3287.1, -591.7], [3286.7, -585], [3272.5, -577.5], [3263.5, -571.2], [3250, -581.5]]],
  ['mint', [[3250, -581.5], [3254.2, -583.8], [3259.2, -579], [3272.5, -579.8], [3272.3, -577.3], [3263.5, -571.2]]],
  ['mint', [[3280.2, -589], [3286, -591.9], [3286.9, -591.4], [3286.7, -585.2], [3281, -582.7]]],
  ['pale', [[3283.5, -602.9], [3289.6, -605.8], [3294.2, -606.2], [3299.2, -602.1], [3301.7, -600], [3298.8, -595.8], [3295, -597.9], [3288.8, -595.4]]],
  ['mint', [[3290.4, -603.3], [3294.6, -605.8], [3297.5, -601.5], [3293, -597.9]]],
  ['court', [[3307.1, -604.6], [3322.9, -614.2], [3325, -615.2], [3328.6, -609.8], [3312.3, -600.7], [3309, -604.6]]],
];

/** For KEPT there: these places as far as the pavements. Nothing is planted or laid there by chance, no drive either. */
export const PLACES = [
  [[3207.5, -943.5], [3222.5, -948.5], [3237.7, -950], [3239.1, -948], [3239.4, -907.8], [3225.3, -904.6], [3206.4, -940.3]],
  [...BACK, ...STREET],
  [[3251.7, -585.8], [3255.4, -588.3], [3260.8, -582.3], [3262.5, -580.7], [3284.2, -592.5], [3286, -594.6], [3287.1, -591.7], [3286.7, -585], [3272.5, -577.5], [3263.5, -571.2], [3250, -581.5]],
  [[3283.5, -602.9], [3289.6, -605.8], [3294.2, -606.2], [3299.2, -602.1], [3301.7, -600], [3298.8, -595.8], [3295, -597.9], [3288.8, -595.4]],
  [[3307.1, -604.6], [3322.9, -614.2], [3325, -615.2], [3328.6, -609.8], [3312.3, -600.7], [3309, -604.6]],
];

/** For place.js: middle, direction and length, height, and what grows there. The clipped hedges of the play yard, the one behind the place to sit and its two benches are in the map's own data. */
export const PLACE_ROWS = [];
const row = (points, high) => {
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], len = Math.hypot(bx - ax, bz - az);
    PLACE_ROWS.push([(ax + bx) / 2, (az + bz) / 2, (bx - ax) / len, (bz - az) / len, len, high, 'shrubs']);
  }
};
row([[3212.7, -932.2], [3214, -938.8], [3216.6, -944.8]], 1.9); // the thicket to the streets, two deep in the west
row([[3214.6, -933.4], [3214.7, -938.4], [3217.3, -943.6]], 1.6);
row([[3223.4, -947.3], [3230, -947.8], [3236.6, -947.6]], 1.8);
row([[3238.1, -946.4], [3238.6, -938.4]], 1.5);
row([[3324.2, -765.3], [3325.5, -767.9], [3328.6, -771.2], [3331.6, -773.5], [3334, -774.8]], 0.55);
row([[3322.6, -760.3], [3329, -761.1], [3333.4, -763.8], [3336, -767], [3337.4, -770.6], [3337.8, -773.8]], 0.6);
// the prison's round garden: shrubs across it, lower in front, and five round ones on the gravel
row([[2952.8, -1015.8], [2956.6, -1017.7], [2961.2, -1020.2], [2966.6, -1022.8], [2972.2, -1024.2]], 1.8);
row([[2958.1, -1017.5], [2963.8, -1019.2], [2969.7, -1021.3]], 0.8);
row([[2949.0, -1007.9], [2953.0, -1004.4], [2957.6, -1002.6], [2962.3, -1002.0], [2967.0, -1002.7], [2971.9, -1005.2], [2975.9, -1009.2], [2978.1, -1013.4]], 0.5); // low, along the wall
for (const [x, z] of [[2954.8, -1012.2], [2957.5, -1012.1], [2969.8, -1014.6], [2973.1, -1013.6], [2970.6, -1012.5]]) row([[x - 0.45, z], [x + 0.45, z]], 0.7);

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const YARD = [
  ['tower', 3218.9, -937.2, 2.4, 0.3, 1], ['rocker', 3220, -941.2, 0.5, 0.6, 0], ['rocker', 3224.3, -942.6, 0.2, 0.3, 1], ['rocker', 3224.6, -940.9, 1.1, 0.7, 0], ['nest', 3227.6, -942.9, 0, 0.4, 3], ['logs', 3232.3, -942.6, -0.5, 0.5, 3],
  ['rocker', 3233, -937.2, 0.8, 0.4, 2], ['greenTable', 3235.6, -938.2, 0.3, 0.5, 0], ['greenBench', 3234.6, -931.5, Math.PI, 0.5, 0],
  ['swings', 3218.8, -926.8, 0.4, 0.3, 3], ['swings', 3222.6, -925.6, 0.4, 0.7, 3], ['pyramid', 3225.4, -921.4, 0.3, 0.3, 1],
];
/** The nursery school's yard and nook, and the yard of the slab beside them. */
const NURSERY = [['sandpit', 3277.2, -587, 0.5, 0.4, 1], ['tower', 3264.2, -577.6, 2.6, 0.6, 2], ['rocker', 3284, -587.8, 0.4, 0.3, 0], ['rocker', 3281.8, -586.2, 1.3, 0.7, 2], ['logs', 3257.6, -580.6, 0.7, 0.5, 3]];
const NOOK = [['sandpit', 3287.8, -601.6, 0.5, 0.7, 3]];
const SLAB_YARD = [['tower', 3315.6, -605.4, 0.5, 0.2, 0], ['pyramid', 3323, -610.9, 0.5, 0.3, 1]];
/** Low, of rough granite, in front of the place to sit. */
const WALL = FRONT.slice(1).map(([x, z], i) => { const [ax, az] = FRONT[i]; return ['kerb', (ax + x) / 2, (az + z) / 2, Math.atan2(az - z, x - ax), (i * 0.37) % 1, 0]; });
const place = (ctx, things, edge = []) => {
  const at = onGround(ctx, things), mean = (k) => at.reduce((s, t) => s + t[k], 0) / at.length, x = mean('x'), z = mean('z');
  return { x, z, r: Math.max(...at.map((t) => Math.hypot(t.x - x, t.z - z))) + 4, edge, things: at };
};

/** The play yard and the wall, as play.js wants them. */
export const harlandaPlay = (ctx) => [
  // Boards where the sand meets grass, none where it meets a path.
  place(ctx, YARD, [[3216.2, -926.7, 3218.4, -923], [3218.4, -923, 3222.5, -916.1], [3222.5, -916.1, 3225.9, -917.7], [3225.9, -917.7, 3228.6, -919]]),
  place(ctx, WALL),
  place(ctx, NURSERY), place(ctx, NOOK), place(ctx, SLAB_YARD),
];
