// Yards round Kyrkbyn (T28), after the city's aerial photo of 2025 (CC0), to about half a metre: the western closed block on Douglasgatan, the preschool on Äringsgatan, and the residents' raised beds
// at (-3600, -348) and (-3293, 130). What grows in a bed, what a toy is and how high things are is a guess, as is what lay in the houses' shadow. Metres, x east and z south.
// The lawns and paths on Douglasgatan are in the map: pipeline/seen_ground.py.
import { soft } from './slottsskogen-ground.js';
import { placesOf } from './skar-play.js';

/** Four corners of a frame: its middle, how long and wide, and the direction of its long side. */
const frame = (x, z, long, wide, turn = 0) => {
  const u = [Math.cos(turn) * long / 2, Math.sin(turn) * long / 2], v = [-Math.sin(turn) * wide / 2, Math.cos(turn) * wide / 2];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * u[0] + j * v[0], z + i * u[1] + j * v[1]]);
};
const TILT = Math.atan2(3, 5.1); // the four rows east of the path at (-3600, -348)
/** Raised beds: middle, length, width, turn. Three rows west of that path, four slanting ones east of it, and the small ones between the slabs. */
const BEDS = [
  ...[-3608.1, -3606.1, -3604].flatMap((x) => [-351.6, -349.6, -347.6, -345.6].map((z) => [x, z, 1.25, 1.75])),
  ...[[-3591.8, -349.2, 2], [-3592.9, -347.3, 3], [-3593.2, -345.2, 3], [-3594.4, -343.4, 2]].flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => { const s = (i - (n - 1) / 2) * 1.95; return [x + s * Math.cos(TILT), z + s * Math.sin(TILT), 1.75, 1.2, TILT]; })),
  ...[[-3297.8, 125], [-3296.1, 125.3], [-3294.2, 125.7], [-3296.9, 127.2], [-3294.9, 127.5], [-3293.1, 127.9], [-3297.3, 128.8], [-3295.2, 129.2], [-3293.4, 129.5], [-3291.8, 130], [-3291.8, 131.4], [-3292.1, 132.8], [-3289.5, 129.2], [-3289.6, 130.6], [-3290, 133], [-3290.2, 134.4]]
    .map(([x, z]) => [x, z, 1.2, 0.85, 0.12]),
];
/** m, the earth in them above the ground. */
export const SOIL_UP = 0.29;
/** For features/brunnsbo-yards.js, which sets planks round them. */
export const KYRKBYN_FRAMES = BEDS.map((bed) => frame(...bed));

const PLACE_WEST = [[-3609.7, -357.4], [-3602.3, -357.8], [-3602.4, -342.6], [-3609.4, -342.6]], PLACE_EAST = [[-3597, -354.6], [-3589.6, -350.2], [-3589.4, -341.4], [-3597.6, -341.8]];
const SEAT_EAST = [[-3597.8, -357.6], [-3592.6, -358.4], [-3588, -355], [-3589.6, -350.6], [-3597, -354.8]];
const SAND_BY_BEDS = soft([[-3298.4, 137.4], [-3296.6, 135.9], [-3293, 136.1], [-3290.4, 136.4], [-3290.8, 141], [-3291.6, 146.2], [-3296.4, 145.3], [-3297.4, 141]]);
const TERRACE = [[-3291.8, 118.8], [-3287.9, 119.4], [-3288.6, 126.2], [-3292.6, 125.9]];

// The preschool: trodden sand west of the house, slabs along it, bare earth under the trees in the north.
const SCHOOL_YARD = [[-3475.3, -362], [-3466.6, -360.2], [-3468.9, -343], [-3459.2, -341], [-3453, -338.9], [-3453.9, -335.3], [-3457.4, -316], [-3460.1, -309.7], [-3464.4, -302.4], [-3480.2, -303.6], [-3479.4, -318], [-3477.6, -338], [-3475.3, -348]];
const SCHOOL_SAND = [[-3478, -333.6], [-3476.8, -329.4], [-3467.6, -331.4], [-3460.8, -329], [-3463.2, -320.4], [-3465.6, -319.8], [-3467.2, -308.8], [-3466.6, -303], [-3480, -303.6], [-3479.4, -318]];
const SCHOOL_SLABS = [[-3468.2, -337.6], [-3459.4, -339.9], [-3453.6, -338.6], [-3454.4, -335.2], [-3457.8, -316.4], [-3460.4, -310], [-3462.4, -310.6], [-3460, -326], [-3460.6, -329.2], [-3467, -331.2]];
const SCHOOL_EARTH = soft([[-3475, -345.6], [-3470.4, -345], [-3469.2, -341], [-3470, -338.4], [-3476.8, -339.6], [-3476, -343]]);

// The western block on Douglasgatan.
const ROUND_BED = soft([[-3123.4, -245.4], [-3121.6, -248], [-3118.6, -248.4], [-3116, -246.4], [-3115.8, -242.6], [-3118, -240.8], [-3121.8, -241.4]]);
const ARC_BED = [[-3134.9, -239.4], [-3132, -238.8], [-3129.4, -236.8], [-3128.2, -234], [-3128.8, -231.8], [-3131.2, -232.2], [-3132.4, -233], [-3132.4, -235.6], [-3134.9, -235.6]];

/** For BESIDE in features/pitches.js; the later is seen. Rings that overlap begin on the same side of x = -3600, where that file starts a new square. */
export const KYRKBYN_GROUND = [
  ['redgravel', PLACE_WEST], ['redgravel', PLACE_EAST], ['pathstone', SEAT_EAST], ['playsand', SAND_BY_BEDS], ['beachsand', [[-3292.7, 136.6], [-3290.5, 136.6], [-3290.7, 139.2], [-3292.7, 139.1]]], ['playstone', TERRACE],
  ['trodden', SCHOOL_EARTH], ['playstone', SCHOOL_SLABS], ['playsand', SCHOOL_SAND],
  ['playsand', [[-3144.4, -242.8], [-3137, -242.8], [-3137, -239.2], [-3144, -239.2]]], ['pathstone', [[-3135.6, -235.5], [-3132.6, -235.5], [-3132.6, -231.5], [-3135.6, -231.5]]],
  ['schoolslab', [[-3146, -204.4], [-3138.4, -204.4], [-3138.2, -197], [-3146, -197]]], ['pathstone', [[-3129.4, -210.8], [-3124.4, -210.4], [-3124.4, -206.2], [-3129.6, -206.2]]],
  ['mud', ROUND_BED], ['mud', ARC_BED],
];
/** Nothing is planted there by chance. */
export const KYRKBYN_KEPT = [[[-3610.6, -358.6], [-3588, -359], [-3587.4, -340.6], [-3610.4, -341.6]], [[-3484.6, -318], [-3479.4, -318], [-3477.6, -338], [-3482, -338]], [[-3299, 110], [-3286, 110], [-3290.6, 146.6], [-3298.6, 146]], SCHOOL_YARD, [[-3154.6, -250.6], [-3114.4, -251], [-3113.4, -182.8], [-3153.6, -182.2]]];

const row = ([[ax, az], [bx, bz], wide, h, kind = 'shrubs', bedded], i) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (i * 0.382) % 1, ...(bedded && { bedded: 1 }) });
const ROWS = [
  // Douglasgatan
  [[-3151.8, -226.4], [-3147.2, -226.4], 0.8, 1.1, 'hedge'], [[-3134, -238.4], [-3130.8, -236.8], 1.3, 1.3, 'shrubs', 1], [[-3130.2, -236.2], [-3129.2, -232.8], 1.3, 1.2, 'shrubs', 1], [[-3123.4, -213.6], [-3123.2, -206.8], 1, 1.3, 'hedge'],
  [[-3122.2, -242.8], [-3117.2, -242.2], 1.6, 1.2, 'shrubs', 1], [[-3121.4, -246.6], [-3117.4, -246.8], 1.8, 0.8, 'shrubs', 1], [[-3138, -199.8], [-3137.4, -196.6], 1.2, 1],
  // round the raised beds: low hedges
  [[-3602.1, -354.6], [-3602.1, -344.6], 0.6, 0.9, 'hedge', 1], [[-3610.2, -355], [-3610.1, -343.4], 0.6, 0.9, 'hedge', 1], [[-3609, -342.1], [-3602.8, -342.1], 0.6, 0.9, 'hedge', 1], [[-3609.4, -358], [-3603, -358.2], 0.6, 0.9, 'hedge', 1],
  [[-3597.7, -353.6], [-3597.7, -344.4], 0.6, 0.9, 'hedge', 1], [[-3596.8, -341.2], [-3590.2, -340.9], 0.6, 0.9, 'hedge', 1], [[-3588.6, -346.6], [-3588.4, -342.2], 1.1, 1, 'shrubs', 1], [[-3595.4, -353.9], [-3590.6, -351], 0.9, 0.7, 'shrubs', 1],
  [[-3298.6, 121.4], [-3293.4, 122.3], 1.3, 1.1],
  // the preschool's bank between the sand and the slabs
  [[-3464.2, -319], [-3465.4, -310.4], 1.6, 0.9],
].map(row);
const BUSHES = [[-3132.8, -228.6, 3.4, 2], [-3150, -245.4, 3.2, 1.8], [-3116.8, -221.2, 2, 1.4], [-3116.6, -209, 2, 1.4], [-3132.2, -217.6, 2.4, 1.6], [-3128, -217.4, 3, 2.2], [-3121.4, -196.6, 1.4, 1.1], [-3594.8, -359.4, 1.8, 1.2], [-3589.4, -356.8, 1.8, 1.3]]
  .map(([x, z, wide, h], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: (i * 0.382) % 1 }));
/** Two in three frames have grown; the rest are earth, as on the photo. */
const CROPS = BEDS.filter((_, i) => i % 3 < 2).map(([x, z, long, wide, turn = 0], i) => {
  const along = long > wide, a = turn + (along ? 0 : Math.PI / 2), s = Math.max(long, wide) / 2 - 0.15;
  return { ...row([[x - s * Math.cos(a), z - s * Math.sin(a)], [x + s * Math.cos(a), z + s * Math.sin(a)], Math.min(long, wide) * 0.7, 0.45 + 0.35 * ((i * 0.618) % 1), 'shrubs', 1], i), lift: SOIL_UP };
});
export const KYRKBYN_SHRUBS = [...ROWS, ...BUSHES, ...CROPS];

/** For placePlay(). */
export const kyrkbynPlay = (ctx) => placesOf(ctx, [
  [-3134, -220, 40, [['greenBench', -3133.2, -233.4, -1.57, 0.4, 0], ['rocker', -3140.4, -241, 0.6, 0.4, 1], ['greenTable', -3142.2, -200.8, 0.1, 0.6, 0], ['greenTable', -3126.9, -208.4, 0.1, 0.3, 0]]],
  [-3599, -350, 15, [['greenTable', -3606.6, -355.4, 1.57, 0.4, 0], ['greenBench', -3594, -356.6, 0.4, 0.6, 0]]],
  [-3293, 132, 18, [['rocker', -3295.8, 138.4, 0.3, 0.4, 1], ['bar', -3293.6, 142, 1.5, 0.6, 0], ['greenTable', -3289.9, 121.6, 0.1, 0.5, 0]]],
  [-3470, -325, 34, [['tower', -3477, -317.4, 0.1, 0.5, 2], ['rocker', -3473.4, -313, 0.6, 0.3, 1], ['swings', -3464.6, -324, 1.4, 0.6, 0], ['sandpit', -3472.6, -325.6, 0.1, 0.4, 0], ['greenBench', -3464.6, -327.6, 0.2, 0.7, 0], ['rocker', -3472.6, -308.2, 1.9, 0.8, 3]]],
]);
/** For traced-fences.js: the mesh fence round the preschool's yard, open where the path goes in. That it is mesh, and how high, is a guess. dm, x east and y north. */
export const PRESCHOOL_EDGES = {
  area: [-34860, 2950, -34560, 2950, -34560, 3680, -34860, 3680], look: { tall: 0.5, luck: 0.4 },
  steel: [[-34666, 3602, -34753, 3620, -34753, 3480, -34774, 3402], [-34780, 3365, -34794, 3180, -34804, 3034, -34645, 3006]],
};
