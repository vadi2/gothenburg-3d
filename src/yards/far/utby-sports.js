// The sports ground of Utby and what lies between it and the river, x 4932 to 5172, z -3182 to -2955 (T56): two gravel pitches, a mini golf course, a ploughed field and plots beside it, the way down to the boat yard.
// Traced off the city's aerial photo of 2025 (CC0) to about half a metre. The two pitches of grass are in ../utby-yards.js; the boats: src/features/utby-boats.js. Guesses: how high lamps, fences and hedges are. docs/reference/savenas-utby.md
import { disc } from '../brunnsbo-towers.js';
import { fence, goals, mast } from '../kviberg-grounds.js';
import { way } from '../far-yards-plan.js';

const GRAVELLED = '#7f7066', WORN = '#8c877d', DRY = '#8b8058', SOIL = '#6c5e50', FURROW = '#5c4a3b', SAND = '#9b8d80', KERB = '#9b958c', FELT = '#2f7272';
const WEST = [[5060.5, -3075], [5098, -3079.5], [5106, -3016.5], [5068, -3011]], EAST = [[5104.5, -3080.5], [5136, -3086.5], [5144.5, -3024], [5115, -3019]];
/** The lanes of the mini golf: from the tee to the end, and whether that is round. */
const LANES = [
  [4967.6, -3028.3, 4966.1, -3038.3, 1], [4970.9, -3028.7, 4970.2, -3035.6], [4976.4, -3026.9, 4987.2, -3025, 1], [4991.1, -3025.3, 4991.7, -3037.2], [4998.3, -3024.7, 5006.2, -3032.6, 1], [5003.3, -3024.7, 5011.1, -3030.9],
  [5015.3, -3020.2, 5006, -3018.2, 1], [5009.1, -3013.3, 5021.7, -3013.9], [5010.9, -3008.6, 5019.4, -3008.9], [4977.2, -3011.1, 4978, -3002.2], [4991.1, -3010, 4981.9, -3006, 1], [4982.8, -2996.7, 4990, -3002.9, 1],
  [4978.3, -2998.3, 4978.7, -2992.8], [4982.2, -2991.4, 4996.4, -2992.8], [5001.3, -3002.2, 5001.3, -2991.1], [5007.8, -3000.9, 5006.1, -2992.2], [5013.7, -2998.3, 5013.3, -2989.4], [5002.8, -2986.4, 4992.5, -2987.5, 1],
];
const lanes = (colour, wide, round) => LANES.flatMap(([x0, z0, x1, z1, end]) => {
  const l = Math.hypot(x1 - x0, z1 - z0), more = (wide - 0.9) / 2, [dx, dz] = [((x1 - x0) / l) * more, ((z1 - z0) / l) * more];
  return [[colour, way(wide, [[x0 - dx, z0 - dz], [x1 + dx, z1 + dz]])], ...(end ? [[colour, disc(x1, z1, round)]] : [])];
});
/** Furrows: `n` from the first to the last, each from its northern end to its southern one. */
const furrows = (n, [ax, az], [bx, bz], [dx, dz]) => Array.from({ length: n }, (_, i) => { const x = ax + ((bx - ax) * i) / (n - 1), z = az + ((bz - az) * i) / (n - 1); return [FURROW, way(0.7, [[x, z], [x + dx, z + dz]])]; });

export const YARDS = [
  // The way along the pitches, and the yard of the club's houses with a strip of lawn in it
  [[[4922, -3057], [4931, -3059.8], [5000, -3070.8], [5030, -3075.5], [5041, -3080], [5100, -3087], [5131, -3090.5], [5150, -3093], [5164, -3095], [5165, -3090.5], [5149.5, -3088.5], [5152, -3063], [5158, -3062], [5158, -3055.5], [5153, -3054.5], [5155, -3034], [5145.5, -3034.5],
    [5143, -3055], [5137, -3084.5], [5100, -3081], [5060, -3076], [5040, -3073.5], [5000, -3065], [4931, -3054]], [[5146.3, -3053.5], [5150.5, -3054.5], [5152, -3037.5], [5148, -3037]]],
  // From the bridge down to the river, and past the boats
  [[[5045, -2996], [5062, -2995.5], [5080, -2998.3], [5110, -3000.5], [5140, -3005], [5152, -3007], [5168, -3011.5], [5171, -3006.5], [5158, -2999.5], [5150, -2991.5], [5125, -2984.5], [5100, -2981], [5120, -2987.5], [5132, -2991], [5134, -2995], [5128, -2997], [5092, -2993.5], [5045, -2991.5]]],
];
export const COURTS = [
  [SAND, [[4944, -3024], [4945.5, -3035], [4953, -3039.5], [4959, -3037], [4959.5, -3012], [4954, -3010], [4950, -3018]]], // before the mini golf
  [WORN, [[5049.5, -2990.8], [5091, -2991.5], [5092.5, -2980.8], [5100, -2980.5], [5119, -2981.5], [5119, -2969.5], [5107, -2967.3], [5080, -2961.8], [5070, -2961.3], [5050, -2960.5]]], // the boat yard
  [WORN, [[4978, -2966], [5010, -2972.5], [5038, -2985], [5049, -2989.5], [5049, -2958.5], [5030, -2956], [5020, -2954.5], [4968, -2954], [4968, -2961]]], // the sheds and boats west of it
  [GRAVELLED, WEST], [GRAVELLED, EAST], [SOIL, [[5009.5, -3066], [5040, -3070.5], [5054, -3070], [5060, -3032], [5050.5, -3031], [5049, -3048], [5009.5, -3047.5]]],
  [DRY, [[5060, -3008.5], [5106, -3014.5], [5115, -3017], [5150, -3021.5], [5152.5, -3012.5], [5140, -3006.5], [5108, -3001.8], [5075, -2998.6], [5064, -2998]]], // the bank below the pitches: tall dry grass
  ...lanes(KERB, 1.5, 1.35),
];
export const LINES = [
  ...lanes(FELT, 0.9, 1.05), ...furrows(13, [5011.5, -3064.5], [5037.2, -3068], [1.4, 15]), ...furrows(7, [5041.2, -3064.5], [5053.4, -3066.5], [2, 16]), ...furrows(5, [5051, -3047.3], [5057.4, -3048.6], [1.6, 15]),
];
/** Two pieces of ground with small plots. */
export const PLOTS = [[[4933, -3049.8], [4958.5, -3054.6]], [[4978.5, -3057], [5000, -3060.4]]];
export const HEDGES = [[[4974.7, -3022], [4981.7, -3022]], [[4982.8, -3021.7], [4988.7, -3021.4]], [[4978.3, -3010.9], [4992, -3015]]];

/** Where the goals stand: a corner of the pitch, the other end of its long side, the corner across. The gravel ones are smaller than the turf's. */
const PITCHES = [[, , [[4922.7, -3124.9], [5023.7, -3141.4], [4932.5, -3065.6]], 'full'], [, , [[5063, -3072.5], [5070, -3013.5], [5096.5, -3076.5]]], [, , [[5107, -3078.5], [5117, -3021.5], [5134, -3083.7]]]];
const LAMPS = [[[5080, -3045], [[5057.3, -3065], [5060.3, -3044], [5063.8, -3022], [5100.7, -3071], [5104.2, -3051], [5107.4, -3030]]], [[4978, -3103], [[5002, -3064.6], [4971, -3059.6], [4943.5, -3055.6]]]];
export const BLOCKS = [
  ...PITCHES.flatMap(goals), ...LAMPS.flatMap(([middle, spots]) => spots.flatMap(([x, z]) => mast(x, z, middle))),
  ...[[WEST[3], WEST[2]], [EAST[3], EAST[2]]].flatMap((ends) => fence(ends, 4, 1)), // behind the southern goals, on the edge of the bank
  [4973.3, -3004.8, 13.6, 2.8, 0.12, -82, '#d9dbd6', 2.5], // a roof before the clubhouse of the mini golf
  ...[[4972.3, -3011.3], [4974.7, -3011], [4973, -2998.6]].map(([x, z]) => [x, z, 0.1, 0.1, 2.5, 0, '#6d7478']),
];
/** Trees of far-trees.txt that would stand in the above, in a hedge or on a drive: m. */
export const FELLED = [[4925.5, -3057.5], [5094.5, -3012.5], [5019.5, -2960.5]];
