// The villas on the hill in Tuve north of z -3565, and the low houses joined by their garages east of them, on the far side of the height grid of the city: public/data/far-houses.json, the area "tuve" of
// pipeline/far_houses.py, built by src/features/eastern-estates.js. The shape of their roofs, read off the city's aerial photo of 2025, where the map tells none. x east and z south, m.
import { PLAIN, WOOD } from '../styles.js';
import { WHITE } from './grimmered.js';
import { houseAt } from './settle.js';

/** One low slope from the wall by the garage down to the garden in the east-south-east: about 0.9 m over 8 m in the city's survey. That their walls are white is a guess. */
const slope = (wall) => ({ style: WOOD, walls: [wall], roof: 'skillion', pitch: 0.24, falls: [2000, 2300], plain: 1 });
/** A garage between the low houses, with a gate the way `d` of far-houses.json, in eighths of a turn from east over north. Its pale boards are a guess. */
const garage = (d) => ({ style: PLAIN, walls: ['#dcd9cf', '#cfccc2', '#b9b8b1'], roof: 'flat', gates: [Math.cos((d * Math.PI) / 4), Math.sin((d * Math.PI) / 4)] });
const LOW_HOUSES = [-29200, 38800]; // dm: east and north of here
/** A steep roof of about 45 degrees on low walls, by the shadows in the aerial photo, with roof windows in a row; two windows up in each gable. Walls of pale boards are a guess: no photo from the street was found. */
const steep = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled', pitch: 1, steep: 1, dormers: 'gables', lights: 1, stack: 0 });
const BOARDS = ['#d9d0bd', '#e4dfd1', '#cdc3ae', '#ddd8cc'], ROWS = [-21100, 40700, -18900, 44120]; // dm: west, south, east, north of the ten rows at Håkansdal, area "tuverows"
export const LOOKS = Object.fromEntries([...BOARDS.map((wall, i) => [`tuveSteep${i}`, steep(wall)]), ...WHITE.map((wall, i) => [`tuveSlope${i}`, slope(wall)]), ...Array.from({ length: 8 }, (_, d) => [`tuveGarage${d}`, garage(d)])]);

const ROOFS = {
  gabled: [
    [-2898.2, -3988.1], [-2885.8, -3984.1], [-2873.5, -3980.0], [-2871.7, -3948.2], [-2685.6, -3945.4], [-3179.2, -4003.2], [-2926.3, -4002.3], [-3105.3, -3996.8],
    [-2986.8, -3983.1], [-3141.9, -3957.7], [-2975.1, -3936.0], [-3055.9, -3931.2], [-3009.4, -3905.1], [-2828.6, -3899.8], [-2829.1, -3863.9], [-2706.9, -3861.6],
    [-2933.6, -3855.1], [-2683.2, -3853.4], [-3214.3, -3851.4], [-2660.9, -3846.4], [-3036.1, -3843.1], [-3089.4, -3840.0], [-3227.3, -3821.3], [-3058.9, -3817.7],
    [-2873.7, -3816.1], [-3035.0, -3809.8], [-2963.4, -3800.3], [-2885.2, -3780.6], [-2996.6, -3761.6], [-2895.9, -3738.9], [-3206.1, -3733.6], [-2961.7, -3723.4],
    [-3044.1, -3700.8], [-3053.9, -3602.2], [-2997.3, -3596.8], [-3045.3, -3585.9],
    [-2896.5, -3922.0] // a garage
  ],
  winged: [ // each wing with a ridge of its own
    [-3052.1, -3977.6], [-2984.2, -3958.3], [-3123.7, -3944.3], [-2941.1, -3939.6], [-3225.8, -3933.8], [-2994.3, -3926.1], [-3074.8, -3896.7], [-2797.1, -3891.6],
    [-2909.8, -3889.6], [-3022.7, -3883.2], [-2615.9, -3832.0], [-2589.6, -3821.2], [-2907.4, -3811.1], [-3003.5, -3791.4], [-3172.4, -3786.8], [-2942.2, -3766.8],
    [-3110.0, -3766.5], [-3070.7, -3740.8], [-3032.2, -3721.9], [-3080.4, -3719.8], [-3188.5, -3719.5], [-2928.6, -3718.9], [-2990.2, -3718.1], [-3051.5, -3679.8],
    [-3060.3, -3659.8], [-3068.8, -3639.9], [-3087.1, -3614.8], [-3094.6, -3587.1], [-3124.8, -3581.2]
  ],
  across: [ // the ridge across the long side
    [-2798.4, -3985.2], [-2774.8, -3977.5], [-2802.7, -3972.6], [-2742.7, -3966.8], [-2778.9, -3964.9], [-2806.8, -3959.9], [-2718.9, -3958.9], [-2746.8, -3954.1],
    [-2723.0, -3946.3], [-2750.7, -3941.5], [-2691.4, -3925.3], [-2655.6, -3916.6], [-2695.7, -3912.5], [-2659.8, -3904.6], [-2699.9, -3900.6], [-2664.2, -3892.2],
    [-2704.1, -3887.9], [-3183.6, -3956.0], [-2782.9, -3949.8], [-3243.9, -3946.4], [-2727.1, -3933.6], [-3033.9, -3930.1], [-3070.8, -3923.7], [-3118.5, -3910.8],
    [-3154.1, -3856.6], [-3145.1, -3849.3], [-2968.8, -3754.8]
  ],
  hipped: [
    [-3112.8, -3967.2], [-3203.9, -3877.3], [-3219.1, -3869.6], [-3095.0, -3811.7], [-3058.1, -3770.1], [-3198.3, -3674.9], [-3157.2, -3612.8], [-3214.2, -3686.9]
  ],
  flat: [
    [-2840.6, -3947.8], [-2778.9, -3957.9], [-2783.2, -3925.2], [-2821.2, -3940.4], [-2764.3, -3919.0], [-2894.2, -3965.2], [-2658.9, -3925.3], [-3141.3, -3592.3],
    [-3117.8, -3916.4], [-2810.0, -3858.4], [-3223.7, -3829.4], [-3129.1, -3905.5]
  ],
  slope: [
    [-2908.7, -3960.7], [-2890.1, -3954.3], [-2837.1, -3936.9], [-2816.4, -3929.9], [-2797.4, -3923.6], [-2778.4, -3917.3], [-2759.5, -3911.1], [-2741.8, -3904.9],
    [-2926.8, -3966.4]
  ],
  garage: [[-3243.0, -3972.2]], // flat, for two cars; the map has it as a villa
};
const GABLES = { winged: 'W', across: 'V' }; // in the words of gables.js
const HOUSES = Object.entries(ROOFS).flatMap(([shape, places]) => places.map(([x, z]) => [x, z, shape]));

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (!b.mh && !b.look && x > ROWS[0] && x < ROWS[2] && y > ROWS[1] && y < ROWS[3]) {
      if (b.c === 'semidetached_house') { b.rs = 'gabled'; b.look = `tuveSteep${Math.abs(x + y) % BOARDS.length}`; found++; } else if (b.c === 'garage') { b.look = `tuveGarage${b.d}`; found++; } else b.rs = 'flat';
      continue;
    }
    if (b.mh || b.look || x < -32700 || x > -25000 || y < 35500 || y > 40300) continue; // dm
    if (b.c === 'annexe') { b.rs = 'flat'; continue; } // without a raised edge; walls from the house beside it: grimmered-annexes.js
    const shape = houseAt(HOUSES, b.r[0])?.[2];
    if (shape !== 'gabled' && b.c === 'garage' && b.d !== undefined && x > LOW_HOUSES[0] && y > LOW_HOUSES[1]) { b.look = `tuveGarage${b.d}`; found++; continue; }
    if (!shape) continue;
    if (GABLES[shape]) { b.rs = 'gabled'; b.gables = GABLES[shape]; }
    else if (shape === 'slope') b.look = `tuveSlope${found % WHITE.length}`;
    else if (shape === 'garage') { b.rs = 'flat'; b.c = 'garage'; b.g = 1; }
    else b.rs = shape;
    found++;
  }
  return found;
}
