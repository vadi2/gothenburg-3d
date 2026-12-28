// Four places west of Grimmered, drawn after the city's aerial photo of 2025 (T70); before, they were lawn, the third a building site. The square by the old houses, (-4597, 2875), the preschool in Påvelund, (-4898, 3407),
// the storage yard inside the slip road, (-4160, 3435), and what stands between the cabins, (-4110, 2690). Outlines and places are traced, to about half a metre; how high things are is a guess.
// m, x east and z south; src/yards/far.js says what is read here.
import { disc } from '../brunnsbo-towers.js';
import { fence } from '../kviberg-grounds.js';
import { boards } from '../yard-things.js';

const RED_GRIT = '#a08c84', DUST = '#a89d8a', SAND = '#bb9779', WORN = '#857b5e', GRIT = '#76746d', PALE_GRIT = '#807c75', EARTH = '#7f7a70', RUBBER = '#8fb0ac';
const WHITE = '#dcdcd6', CONCRETE = '#a9a79f', STEEL = '#8d9290', DARK = '#33383a', BOARDS = '#6e5a48', SHEET = '#9ba1a3';

/** The preschool: a pit with a white edge, a climbing frame on sand, a mat of rubber, a round of stones, worn grass, and the rest trodden dust. */
const PIT = [[-4919.2, 3392.9], [-4913.3, 3392.9], [-4913.3, 3399.8], [-4919.2, 3399.8]];
const CLIMB = [[-4903.5, 3398.4], [-4896.2, 3400.9], [-4898.6, 3406.3], [-4906.3, 3405.4]];
const MAT = [[-4914.3, 3405.2], [-4909.9, 3405.6], [-4910.3, 3409], [-4911.8, 3412.2], [-4915, 3411.4]];
const ROUND = disc(-4882.3, 3413, 2.1);
const GRASS = [[-4906.8, 3406.6], [-4902.8, 3407.8], [-4902.8, 3418.5], [-4908, 3418.3], [-4910.2, 3417], [-4910, 3413.5], [-4908.3, 3411.5]];
const EAST = [[-4882, 3395], [-4875.8, 3396.4], [-4870, 3422.8], [-4879, 3424.2]];

export const COURTS = [
  // The square; its south-western corner is a yard behind the annexe
  [RED_GRIT, [[-4615.5, 2874], [-4613, 2880], [-4610, 2887], [-4607.9, 2893], [-4600, 2891.5], [-4596, 2887], [-4590, 2886], [-4585, 2884.5], [-4583, 2882.5], [-4577, 2880.5], [-4576.5, 2877], [-4581, 2872], [-4580.5, 2868], [-4582.5, 2863], [-4583.5, 2861.7]]],
  [DUST, [[-4924.4, 3392.5], [-4908, 3392.2], [-4910.2, 3400.5], [-4909.6, 3403.5], [-4906, 3397], [-4904, 3394.2], [-4897.5, 3393.6], [-4890.4, 3394.4], [-4894, 3405.5], [-4893.2, 3408], [-4897.2, 3404.6], [-4899.5, 3407.5], [-4902.8, 3407.8], [-4906.8, 3406.6],
    [-4908.3, 3411.5], [-4910, 3413.5], [-4910.2, 3417], [-4912.5, 3419.3], [-4915, 3426.2], [-4910.4, 3427.9], [-4908.2, 3430.8], [-4914.5, 3431.2], [-4917, 3436]], PIT, CLIMB, MAT],
  [SAND, PIT], [SAND, CLIMB], [RUBBER, MAT], [WORN, GRASS], [PALE_GRIT, ROUND],
  [WORN, [[-4890, 3395], [-4882, 3395], [-4879.9, 3415.5], [-4885, 3416.3], [-4887, 3414.5], [-4892.3, 3414.3], [-4893.2, 3408], [-4894, 3405.5]], ROUND],
  [DUST, EAST],
  // The storage yard: dark where the goods lie, paler where one drives in
  [GRIT, [[-4180, 3437], [-4178, 3434.8], [-4170, 3434.2], [-4158, 3435], [-4153, 3437], [-4153, 3443], [-4157, 3444], [-4166, 3443.5], [-4176, 3441.5]]],
  [PALE_GRIT, [[-4153, 3437], [-4147.2, 3437.2], [-4146.6, 3420], [-4145.4, 3414.5], [-4141.4, 3414.5], [-4141, 3419], [-4136.5, 3428], [-4134.5, 3437.5], [-4136, 3443.5], [-4143, 3444.3], [-4150, 3442.5], [-4153, 3443]]],
  // Between the cabins: the yard in the north, and trodden earth
  [PALE_GRIT, [[-4095.8, 2643], [-4091.5, 2635.8], [-4088.5, 2637.5], [-4079, 2644], [-4077.3, 2649.5], [-4079.2, 2651], [-4086.7, 2646.6], [-4090.5, 2648.8]]],
  [PALE_GRIT, [[-4119.5, 2663.2], [-4112.6, 2663.6], [-4113.4, 2668], [-4119, 2668.2]]], // under the car
  [EARTH, [[-4097, 2661.5], [-4091.5, 2662.5], [-4085.5, 2669], [-4084.5, 2675.5], [-4089.5, 2677], [-4099.5, 2668.5]]],
  [EARTH, [[-4095.5, 2684], [-4089.5, 2683.5], [-4082, 2697], [-4089, 2703], [-4098, 2698], [-4098, 2691.5]]],
  [EARTH, [[-4140, 2664], [-4136, 2664.5], [-4127, 2677.5], [-4128.5, 2679], [-4141, 2676.5]]],
  [EARTH, [[-4124.5, 2707], [-4117.5, 2706.5], [-4115, 2712.5], [-4121, 2718.5], [-4118, 2724], [-4124, 2725], [-4127, 2716]]],
];

/** Hopscotch on the preschool's dust. */
export const LINES = [[-4877.2, 3406.6], [-4876.5, 3408.6], [-4875.8, 3410.6], [-4875.1, 3412.6]].map(([x, z]) => [WHITE, [[x, z], [x + 1, z - 0.3], [x + 1.4, z + 1.1], [x + 0.4, z + 1.4]], [[x + 0.12, z + 0.08], [x + 0.5, z + 1.28], [x + 1.28, z + 1.03], [x + 0.91, z - 0.16]]]);

/** A shed of boards with a flat roof, turned like a block. */
const shed = (x, z, long, wide, tall, turn, roof) => [[x, z, long - 0.3, wide - 0.3, tall, turn, BOARDS], [x, z, long, wide, 0.12, turn, roof, tall]];
/** `n` slabs on edge side by side from (x0, z0) to (x1, z1), the middles of the first and the last. */
const slabs = (x0, z0, x1, z1, n, long, tall) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z0 + ((z1 - z0) * i) / (n - 1), 0.42, long, tall, 0, CONCRETE]);

export const BLOCKS = [
  // The preschool: the edge of the pit, a low fence round the climbing frame, a grey shed, a toy boat, a bench on the grass
  ...boards(WHITE, 0.3, 0.18, [...PIT, PIT[0]]), ...fence(CLIMB, 0.9),
  ...shed(-4896.2, 3394.2, 1.6, 2.1, 1.9, 0, SHEET),
  [-4912.4, 3408.4, 2.6, 1.1, 0.5, 75, '#c4603c'], [-4886.8, 3410.4, 1.7, 0.5, 0.45, 0, WHITE],
  // The storage yard: rows of concrete slabs on edge, and a few single barriers
  ...slabs(-4170.7, 3432.1, -4167.8, 3432.1, 6, 3.7, 0.8), ...slabs(-4166.2, 3432.2, -4158.9, 3432.6, 14, 3.9, 0.8), ...slabs(-4170.6, 3428.7, -4162.6, 3428.6, 11, 2.3, 1), ...slabs(-4148.8, 3448.4, -4143.6, 3448.6, 10, 3.9, 0.8),
  ...[3428.2, 3429.1, 3430].map((z) => [-4159.9, z, 4, 0.5, 1.2, -6, CONCRETE]), ...[3445, 3445.8].map((z) => [-4146.4, z, 4, 0.5, 0.8, 0, CONCRETE]),
  // a trailer without a load: its bed, the frame below, wheels and legs
  [-4144, 3428.4, 2.5, 14.4, 0.2, 0, '#87524c', 1], [-4144, 3428.4, 0.9, 14, 0.98, 0, DARK], ...[3431.2, 3432.5, 3433.8].flatMap((z) => [-4145, -4143].map((x) => [x, z, 0.35, 1, 1, 0, DARK])), ...[-4144.8, -4143.2].map((x) => [x, 3424, 0.15, 0.15, 1, 0, STEEL]),
  // Between the cabins: sheds, lean-tos and sheets the survey does not have
  ...shed(-4091.9, 2654.7, 4.8, 3.6, 2.3, 54, '#d8d5c8'), ...shed(-4089.6, 2668.8, 5.6, 3, 2, -39, '#c9c9c4'), ...shed(-4075.9, 2677.2, 7.8, 3.6, 2.2, -52, '#b9aea6'), ...shed(-4067.9, 2687.2, 3.6, 3.2, 2.1, 40, '#b5aca4'),
  ...shed(-4121.6, 2673.3, 4.6, 2, 2, 43, SHEET), ...shed(-4127.3, 2664.6, 3.4, 3.2, 2.1, 45, '#8a7fa8'), ...shed(-4114.3, 2681.5, 2.6, 1.6, 1.9, -35, WHITE), ...shed(-4086.6, 2696.3, 3.8, 1.9, 1.9, -50, WHITE),
  ...shed(-4125.1, 2710.9, 5, 2.3, 2, -60, '#7d7f7c'), ...shed(-4123.7, 2717.4, 3.4, 2, 2, 60, '#bccfd8'), ...shed(-4122.1, 2721.9, 2.4, 2, 1.9, -55, WHITE), ...shed(-4105, 2722, 4.6, 2.4, 1.9, -42, '#6f7470'),
  ...boards(BOARDS, 1.6, 0.08, [[-4132.8, 2692.6], [-4129.4, 2688.4], [-4123.6, 2682.4]]), ...boards('#4f463c', 1.6, 0.08, [[-4090.4, 2678.6], [-4086, 2675], [-4080.8, 2670.4]]),
  [-4086.5, 2676.8, 3.4, 1, 0.7, 48, WHITE], [-4096.4, 2670, 2.2, 1.2, 0.8, -39, '#5b86ad'], [-4092.2, 2672.2, 1.6, 1, 0.7, 20, STEEL], [-4090.6, 2694, 1.4, 1, 0.8, 30, '#4f7fae'],
];

/** Low piles, x, z, half their length and width, height, turn, colours: broken concrete in the storage yard, and what lies about between the cabins. */
export const HEAPS = [
  [-4174, 3432.7, 2.3, 1, 0.7, 5, [WHITE, CONCRETE]],
  ...[[-4095.7, 2666.6], [-4087.4, 2672.8], [-4097.2, 2694], [-4088.4, 2699.6], [-4137.6, 2672], [-4131.4, 2677], [-4120.6, 2707.8], [-4119.6, 2721.6], [-4125, 2668.6], [-4112.6, 2685.2]]
    .map(([x, z], i) => [x, z, 1 + 0.15 * (i % 3), 0.7, 0.5 + 0.1 * (i % 4), 47 * i, [BOARDS, STEEL, i % 2 ? '#8c4a3c' : WHITE]]),
];
/** Boards in piles between the cabins. */
export const TIMBER = [[-4111, 2684.2, 4.4, 1.2, 0.8, -40], [-4134.6, 2675.4, 5, 1.2, 0.7, -52]];

/** Something under black film. */
export const GOODS = [['pallets', -4154.9, 3433.6, 0, DARK, 2.6, 1.5]];
/** Cars that stand by themselves: where, and a point ahead. */
export const KERBS = [
  ...[[-4603.2, 2876], [-4595.8, 2877.7], [-4601, 2881.3], [-4600.2, 2886.4], [-4584.8, 2866], [-4583.6, 2868.8], [-4579.9, 2879.6]].map(([x, z], i) => [x, z, x + (i % 3 ? 3 : -3), z - (i % 3 ? 0.8 : -0.8), 1, 100]),
  [-4139.5, 3441.7, -4136.5, 3441.3, 1, 100], [-4116, 2665.6, -4113, 2665.8, 1, 100], [-4093.2, 2640.2, -4091.6, 2637.6, 1, 100], // the first and the last up to 1.2 m further from the lane of the map than in the photo
];
/** As PLAY in far-yards-plan.js. */
export const PLAY = [
  ['rocker', -4916.6, 3395.4, 0.4, 0.3, 1], ['tower', -4911.6, 3397, 1.6, 0.4, 2], ['nest', -4901.4, 3402.6, 0.3, 0.6, 0], ['rocker', -4899.4, 3396.6, 1.2, 0.7, 1], ['rocker', -4893.8, 3397.4, 2.2, 0.2, 2],
  ['tower', -4878, 3399.6, 1.4, 0.8, 0], ['sandpit', -4874.7, 3416.6, 0.2, 0.5, 1], ['rocker', -4877.6, 3420, 0.9, 0.9, 2],
];
/** No beds of vegetables between and round the cabins: the photo has wood there. */
export const BEDLESS = [[[-4172, 2636], [-4068, 2636], [-4066, 2745], [-4172, 2745]]];
/** The map's path would run through three of the sheds. */
export const PATHLESS = [[[-4128, 2705], [-4112, 2705], [-4112, 2726], [-4128, 2726]]];
/** The storage yard lies in a meadow of dry reed, not on a building site. */
export const MEADOWS = [[[-4260, 3400], [-4120, 3400], [-4120, 3530], [-4260, 3530]]];
