// The yards of the school with the stepped roof in Norra Biskopsgården, traced off the city's survey and its aerial photo of 2025 (both CC0, T73). What each thing to play on is was guessed from its shadow.
// The basketball court is in pitches.json; the boxes with bushes stand in the game already. docs/reference/biskopsgarden.md. Format: ../far.js. x east, z south, m.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';

const ASPHALT = '#6e6e6d', SAND = '#b89c7d', TURF = '#446f35', PALE = '#b8b09b', SLAB = '#a59d92', BLUE = '#2272a8', BARK = '#7d6a58', WHITE = '#c9cac4';
const PITCH = [[-3931.4, -2869.7], [-3917.9, -2869], [-3920, -2842.2], [-3933.8, -2843.6]];
// The asphalt runs round the basketball court of pitches.json, which lies lower; this closes it behind the northern basket
const BEHIND = [[-3916.6, -2871.8], [-3904, -2870.7], [-3904.45, -2867.6], [-3916.4, -2868.6]];
const PLAYGROUND = [[-3959.1, -2868.6], [-3965, -2863.9], [-3965, -2860.6], [-3961.9, -2856.3], [-3958, -2851.7], [-3954.7, -2848], [-3951.3, -2843.9], [-3947.8, -2839.8], [-3944.7, -2840], [-3940.8, -2843.6], [-3940.8, -2846.4]];
const SMALL = [[-3912.4, -2832.2], [-3908.6, -2827.6], [-3908.7, -2823.6], [-3913.3, -2824.6], [-3916, -2828], [-3916, -2831.8]];
const FAN = [[-3984.4, -2813.4], [-3994, -2814.4], [-4001, -2811], [-4004.5, -2807], [-4005.6, -2799], [-4004.8, -2794.2], [-3997.5, -2796.5], [-3996.7, -2801.6], [-3992, -2805.8], [-3987.8, -2805.2]], STAGE = disc(-3991, -2800, 4.7);
const LAWN = [[-3950.6, -2809.4], [-3936.9, -2820.4], [-3926, -2827.4], [-3917.5, -2827.4], [-3914, -2822.6], [-3909.4, -2821.4], [-3910.5, -2806.3], [-3910.8, -2798.5], [-3924.8, -2786.6], [-3932.3, -2787.5]];
const NORTH = [[-3969.1, -2861.1], [-3965.2, -2864.4], [-3959.6, -2869.6], [-3952.2, -2874.8], [-3944.9, -2871.2], [-3942.6, -2871.2], [-3940.8, -2874], [-3916.6, -2871.8], [-3916.4, -2868.6], [-3918.4, -2845.2], [-3906.45, -2844.2], [-3904.45, -2867.6], [-3904, -2870.7], [-3897.8, -2870.1], [-3905.3, -2785], [-3905.5, -2780], [-3908.8, -2747.5], [-3914, -2751], [-3925, -2760],
  [-3960, -2805], [-4008, -2764], [-4013.8, -2759], [-4015.6, -2767.5], [-4010.3, -2775.3], [-4007.3, -2802.5], [-4003.8, -2810], [-3998.8, -2814.6], [-3991.9, -2816.5], [-3973.1, -2815.4]];
const GARDEN = [-3991.5, -2711.5], ROUND = disc(...GARDEN, 13.5), INNER = disc(...GARDEN, 10.6), SPOT = disc(-3991.9, -2705.8, 4.2), GREEN = [[-4003.5, -2751], [-4004.5, -2731.5], [-3996, -2731], [-3999, -2746]];
const SOUTH = [[-4013.8, -2759], [-4008, -2764], [-3995, -2752], [-3970, -2722], [-3942, -2688], [-3945.5, -2684.8], [-3957, -2689.5], [-3964, -2690.5], [-4004.5, -2694.5], [-4010.6, -2694], [-4010, -2731], [-4012, -2745]];

export const COURTS = [
  [ASPHALT, BEHIND], [ASPHALT, NORTH, PITCH, PLAYGROUND, SMALL, FAN, STAGE, LAWN], [TURF, PITCH], [SAND, PLAYGROUND], [SAND, SMALL], [PALE, FAN], [SLAB, STAGE],
  [ASPHALT, SOUTH, ROUND, GREEN], [BARK, ROUND, INNER], [PALE, INNER, SPOT], [BLUE, SPOT], [TURF, GREEN],
];
const four = ([ax, az], [bx, bz], [cx, cz], [dx, dz]) => [[[ax, az], [bx, bz]], [[bx, bz], [cx, cz]], [[cx, cz], [dx, dz]], [[dx, dz], [ax, az]]];
/** On the asphalt: a track of three lanes along the east, squares to jump in. */
export const LINES = [
  ...[0, 1.03, 2.06, 3.1].map((k) => [WHITE, way(0.08, [[-3902.9 + k, -2869], [-3907.3 + k, -2806.4]])]),
  ...[[-3955.7, -2838.6], [-3963.8, -2831.8]].flatMap(([x, z]) => four([x - 2.8, z], [x, z - 2.6], [x + 2.8, z], [x, z + 2.6]).map((line) => [WHITE, way(0.1, line)])),
];
export const PLAY = [
  ['swings', -3955.5, -2857.5, 0.7, 0.5, 1], ['nest', -3952.5, -2851.5, 0.7, 0.5, 2], ['bar', -3949, -2854, 0.7, 0.5, 0], ['rocker', -3946, -2845, 0.2, 0.5, 3], ['rocker', -3912, -2828, 0.2, 0.5, 1], ['rocker', -4001, -2740, 0.4, 0.5, 2],
];
export const PATHLESS = [NORTH, SOUTH], WALKLESS = [SOUTH];
