// The sports ground of Tuvevallen and the playground in the wood west of it, traced off the city's survey and its aerial photo of 2025 (both CC0, T73): two pitches of red gravel with ball fences, the grey edge and the fence round the green one,
// the car park with its five rows. Guesses: how high the fences are, and what each thing to play on is. docs/reference/grinnekullen.md. Format: ../far.js. x east, z south, m.
import { bayGrid } from '../bay-grid.js';
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { fence } from '../kviberg-grounds.js';

const GRIT = '#a08c84', EDGE = '#77736d', ASPHALT = '#6e6e6d', TURF = '#5c7038', GRASS = '#5f7040', SAND = '#a08c84', PATH = '#827e76', GREEN = '#4c7350', YELLOW = '#b08a35', ROCK = '#8b8781';
const WEST = [[-3112.6, -4959.5], [-3103, -4961.3], [-3092, -4959], [-3079, -4956.5], [-3079.5, -4946], [-3082.5, -4928], [-3085.6, -4907], [-3088, -4902], [-3098, -4903], [-3108, -4907.5], [-3120.5, -4909.5], [-3121.5, -4918], [-3116.5, -4938]];
const EAST = [[-3069.5, -4941], [-3060, -4939.5], [-3030, -4932], [-2993.5, -4925], [-2994, -4920], [-3001, -4884.5], [-3003.4, -4882], [-3077, -4897.2], [-3074, -4901], [-3065.6, -4935.5]];
/** The fence round the green pitch, and what of the ground inside is not in pitches.json: grey on three sides, turf up to the car park in the south. */
const FENCE = [[-3157.5, -4902.3], [-3084.3, -4887], [-3108.8, -4777], [-3111, -4768.8], [-3178.2, -4781.3], [-3180.6, -4793.5]];
const [NW, NE, SE, SW] = [[-3154.2, -4898.9], [-3087.1, -4883.8], [-3111, -4777.7], [-3178.1, -4792.8]];
/** The car park; the drive from the pitches comes in at its north-eastern corner. */
const LOT = [[-3189.5, -4767], [-3181, -4774.3], [-3178.6, -4779.8], [-3135, -4770.8], [-3118, -4767], [-3109, -4776], [-3104.5, -4777], [-3099.5, -4772], [-3099.5, -4764.5], [-3104, -4760], [-3111, -4759.5], [-3121, -4752.5], [-3131, -4740.5], [-3141.5, -4724.5],
  [-3146.8, -4709], [-3148, -4702.8], [-3152.2, -4703.4], [-3185.5, -4710.8], [-3185, -4712.9], [-3190, -4760]];
const LAWNS = [[[-3128.3, -4756.8], [-3121.2, -4754.6], [-3121.6, -4752.8], [-3131, -4742], [-3137.6, -4743.4], [-3135.6, -4750.6], [-3130, -4749.8]], [[-3137.4, -4741.6], [-3132.8, -4739.8], [-3133, -4737.8], [-3141, -4726.7], [-3146.2, -4728], [-3144.6, -4735.5], [-3139.4, -4734.8]]];

/** Off the photo, on which two cars stood there. */
export const ROWS = [
  [-3175.6, -4774.6, -3140.8, -4766.8, 15, 77.4, 4], [-3180.6, -4763.9, -3131.6, -4753.2, 20, 77.4, 6], [-3180, -4759, -3137.4, -4749.6, 18, 77.4, 4], [-3180.4, -4747.2, -3141, -4738.4, 17, 77.4, 6], [-3180.4, -4742.2, -3148.4, -4735.1, 14, 77.4, 4],
  [-3180.9, -4729.4, -3149.4, -4722.3, 13, 77.3, 4], [-3182.1, -4724.8, -3150.6, -4717.4, 13, 76.8, 4], [-3183.3, -4713.3, -3153.1, -4706.6, 13, 77.5, 4],
];
const LANE = [[-3318, -4649], [-3306, -4660], [-3292, -4669], [-3281, -4679], [-3270, -4682.6], [-3255, -4684.6], [-3243, -4688], [-3236.6, -4693], [-3237.4, -4697.6], [-3245, -4704], [-3250, -4712], [-3251.6, -4722], [-3255, -4730], [-3262, -4732.6], [-3295, -4733.6], [-3300, -4735.6], [-3322, -4749]];
const TRACK = [[-3283.6, -4706], [-3280, -4716.6], [-3273.4, -4717.6], [-3271.4, -4706], [-3275.5, -4697], [-3277.6, -4687], [-3281, -4685], [-3284.8, -4688], [-3284.4, -4697]];
const YARD = [[-3278, -4675.6], [-3270, -4680.4], [-3262, -4681.4], [-3252, -4674.6], [-3247, -4672], [-3244, -4657], [-3254, -4655], [-3268, -4662.4], [-3276, -4666]];

export const COURTS = [
  [GRIT, WEST], [GRIT, EAST], [EDGE, [NW, NE, FENCE[1], FENCE[0]]], [EDGE, [NW, FENCE[0], FENCE[5], SW]], [EDGE, [NE, SE, FENCE[2], FENCE[1]]], [TURF, [SW, FENCE[4], FENCE[3], SE]],
  [ASPHALT, LOT, ...LAWNS], [SAND, TRACK], [SAND, YARD],
];
/** The round beds at the western ends of the rows, 8 m long. */
const ENDS = [[-3185.4, -4762.6], [-3186.6, -4746], [-3184.8, -4727.4]].map(([x, z]) => disc(0, 0, 1).map(([u, v]) => [x + u * 2.1, z + v * 4]));
export const LINES = [...bayGrid(ROWS), ...ENDS.map((bed) => [GRASS, bed]), [PATH, way(2.8, LANE)], [GREEN, disc(-3261.4, -4665, 4)], [GREEN, disc(-3249.8, -4667.6, 4)], [YELLOW, disc(-3253.6, -4660.4, 3)]];
export const BLOCKS = [...fence(FENCE, 4), ...fence([[-3066.4, -4936], [-3074.8, -4901]], 5, 1), ...fence([[-2992.8, -4920], [-3000.6, -4884.6]], 5, 1), ...fence([[-3078, -4897.8], [-2998, -4879.4]], 1.2, 1), ...fence([[-3125.5, -4904.8], [-3090, -4896.8]], 3, 1)];
/** West of the first pitch. */
export const HEDGES = [[[-3126.6, -4921], [-3121.6, -4942], [-3117, -4960]]];
export const PLAY = [
  ['bar', -3278, -4711, 0.4, 0.5, 0], ['swings', -3277.6, -4704.6, 1.3, 0.5, 1], ['logs', -3280, -4694.6, 1.4, 0.5, 2], ['tower', -3261.4, -4665, 0.5, 0.5, 3], ['nest', -3249.8, -4667.6, 0.5, 0.5, 2], ['rocker', -3253.6, -4660.4, 0.2, 0.5, 1],
];
/** The bare rock between the lane and the track. */
export const HEAPS = [[-3262, -4714, 5.5, 3, 1, 20, ROCK], [-3269, -4691.5, 5.5, 2.4, 0.9, -30, ROCK]];
export const PATHLESS = [LOT], WALKLESS = [LOT];
