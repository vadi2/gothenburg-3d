// Between Frölunda Torg, Topasgatan and the park south of it, and round Positivgatan: what the game had as lawn, traced on the city's aerial photo of 2025 (CC0). Two petrol stations,
// the lane by the hospital's tall house, a delivery yard, the yard between two sports halls, a park on a hill of rock and one with playgrounds (T57). Metres, x east and z south.
// What stands on the roofs there is in the looks: ../../buildings/districts/.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { postRoof } from '../post-roof.js';

const SLABS = '#a8a097', PALE = '#c9c1b0', SAND = '#bfa57d', LAWN = '#5b7a41', SOIL = '#5c4a3b', ROCK = '#76746d', BLUE = '#5f8bb0', WHITE = '#e3e4e0';
const oval = (x, z, a, b) => Array.from({ length: 20 }, (_, k) => [x + a * Math.cos((k * Math.PI) / 10), z + b * Math.sin((k * Math.PI) / 10)]);

export const YARDS = [
  // The petrol station by the roundabout, round its shop and its wash hall
  [[[-3623, 6056], [-3628, 6060], [-3633, 6063], [-3636.5, 6067], [-3637.5, 6074], [-3640, 6075], [-3640.5, 6084], [-3637, 6090], [-3632, 6095], [-3624, 6102], [-3619.5, 6107], [-3617.5, 6111], [-3612, 6117], [-3605, 6123], [-3602, 6129], [-3598, 6130],
    [-3588, 6128], [-3587.5, 6126.5], [-3576, 6125.5], [-3577, 6117], [-3583, 6119], [-3589, 6118], [-3594, 6112], [-3596, 6104], [-3596, 6096], [-3593, 6093], [-3587, 6094], [-3583.5, 6097], [-3582, 6090], [-3585, 6085], [-3595.5, 6084], [-3597, 6081], [-3603, 6077.5]]],
  // The one by the shops on Topasgatan, round an island of grass
  [[[-3041, 6628], [-3036, 6628.8], [-3002, 6630.3], [-2996, 6631.5], [-2993, 6635], [-2992, 6640], [-2993, 6652], [-2996, 6655], [-3033.3, 6655]], [[-3036, 6641], [-3035, 6637], [-3031, 6634.5], [-3027.5, 6635.5], [-3026.5, 6639], [-3027, 6645], [-3029, 6646], [-3034.5, 6645]]],
  // Behind the shops, for lorries
  [[[-3194.4, 6694], [-3148, 6693], [-3148, 6687.5], [-3117.5, 6687.2], [-3117.5, 6709.5], [-3122, 6710], [-3150, 6709.5], [-3164, 6711.5], [-3182, 6711]]],
  // West of the low white house of the hospital, and the turning place south of it
  [[[-3287, 6290], [-3280.8, 6290], [-3282.5, 6345.5], [-3270.5, 6345.5], [-3270.5, 6340], [-3265, 6340], [-3264.5, 6362], [-3271, 6362.5], [-3279, 6357.5], [-3287, 6349], [-3288.8, 6343]]],
  [[[-3214, 6376.4], [-3191.2, 6376.4], [-3191.2, 6387.2]]], // The foot of the ramp in the parking deck
  // The paths of the park on the hill
  ...[
    [[-3520, 6463.5], [-3480, 6463], [-3473, 6457], [-3458, 6437], [-3444, 6412]],
    [[-3438.5, 6410], [-3438.5, 6463], [-3431, 6478], [-3423, 6490], [-3422, 6500], [-3428, 6515], [-3440, 6525], [-3455, 6530]],
    [[-3519, 6481], [-3508, 6493], [-3490, 6509], [-3478, 6520], [-3455, 6530], [-3440, 6535], [-3420, 6541], [-3395, 6548]],
  ].map((line) => [way(3, line)]),
  // Those of the one by Positivgatan
  ...[
    [[-3157, 5130], [-3157, 5170]], [[-3157, 5161], [-3140, 5159], [-3124, 5157], [-3105, 5155]], [[-3147, 5147], [-3139, 5145], [-3126, 5152], [-3124, 5157]],
    [[-3137, 5130], [-3136, 5140], [-3139, 5145]], [[-3138, 5130], [-3118, 5141], [-3106, 5154]], [[-3150, 5173], [-3120, 5177], [-3100, 5184]],
  ].map((line) => [way(2.4, line)]),
  [disc(-3157, 5161, 3)],
];

export const PAVED = [
  [SLABS, [[-3241, 6281], [-3219.5, 6281], [-3219.5, 6289.5], [-3231, 6289.5], [-3234.5, 6298], [-3241, 6293]]], // before the way into the shopping centre
  [SLABS, [[-3268.8, 6283.5], [-3264.5, 6283.5], [-3264.8, 6340], [-3270.4, 6340]]],
];

export const COURTS = [
  ['#9b978f', [[-3430, 4882.5], [-3398.8, 4875], [-3360, 4865.8], [-3360, 4871.5], [-3398.8, 4881.5], [-3398.8, 4925], [-3404, 4925], [-3407, 4911], [-3429.5, 4891.5]]], // between the two halls and the white house
  [PALE, [[-3176, 6663.5], [-3164.2, 6663.5], [-3164.2, 6680.5], [-3176, 6680.5]]], // the terrace in the middle of the shops
  [PALE, disc(-3424, 6424, 6.5)], [SAND, oval(-3445, 6547, 9, 7)], // the park on the hill: round its pavilion, and the playground
  // ... and its rock
  [ROCK, [[-3494, 6469], [-3482, 6466.5], [-3470, 6468], [-3461, 6466], [-3449, 6470], [-3443, 6478], [-3438, 6489], [-3444, 6497], [-3455, 6499], [-3463, 6493], [-3472, 6496], [-3481, 6489], [-3488, 6481]]],
  [ROCK, [[-3514, 6427], [-3503, 6421], [-3490, 6424], [-3479, 6420], [-3470, 6427], [-3468, 6438], [-3475, 6447], [-3487, 6452], [-3497, 6447], [-3507, 6450], [-3512, 6440]]],
  [BLUE, oval(-3130.5, 5163, 6.5, 5.3)], [BLUE, disc(-3144.5, 5141, 3)],
];

/** On the slabs of the garden courts of valthornsgatan.js: grass, beds and paler paving. On the blue ground of the playground its paler half. */
export const LINES = [
  [LAWN, [[-3052, 5722.5], [-3045, 5721.5], [-3044, 5729], [-3050.5, 5730]]], [SOIL, [[-3058, 5731.5], [-3051, 5731.5], [-3049.5, 5740.5], [-3061.5, 5740.5]]], [PALE, [[-3064, 5742], [-3053.5, 5742], [-3053.5, 5749], [-3065.5, 5749.5]]],
  [LAWN, [[-3044, 5732], [-3039.5, 5731], [-3044.5, 5744], [-3049, 5742]]],
  [LAWN, [[-3121.5, 5831.8], [-3118, 5834], [-3121, 5838.5], [-3125, 5835.6]]], [LAWN, [[-3126, 5837.5], [-3122.5, 5840], [-3125, 5844], [-3129, 5842]]], [PALE, disc(-3126.5, 5849, 2.6)],
  [SOIL, [[-3112, 5829], [-3106.5, 5832.5], [-3108.5, 5835.5], [-3114, 5832]]], [LAWN, [[-3120, 5847], [-3113, 5850.5], [-3117.5, 5855], [-3123, 5853.5]]],
  ['#93b7cf', [[-3130, 5158.2], [-3126, 5160], [-3124.5, 5163], [-3126, 5166], [-3130, 5167.8]]],
];

export const ROWS = [
  [-3637.5, 6082.5, -3624.5, 6099, 7, 38, 55],
  [-3223.6, 6303.5, -3223.6, 6342.5, 15, 0, 30],
  [-3140.5, 6690.7, -3122.7, 6690.7, 8, 90, 25], [-3141.5, 6705.8, -3121.2, 6704.4, 10, 86, 0],
  [-3003.5, 6652.6, -2998.5, 6652.6, 2, 0, 100],
];

export const GOODS = [
  ['container', -3174, 6694.8, 90, '#2f8a55'], ['skip', -3153.5, 6700, 0, '#3d6d9c'], ['skip', -3148.6, 6700, 0, '#3d6d9c'],
  ['container', -3168, 6706.3, 90, '#a8573f', 2.44, 12.2], ['container', -3171.5, 6709.3, 90, '#dcdcd6', 2.44, 12.2],
];

const NEAR = -53.8, FAR = -2; // degrees: how the roofs of the two stations are turned
/** Islands with their pumps under a roof turned by `turn`: the middle of each, and how far from it the pumps stand. Where they stand is a guess. */
const pumps = (turn, places, apart) => places.flatMap(([x, z]) => {
  const a = (turn * Math.PI) / 180;
  return [[x, z, 2 * apart + 2.4, 1, 0.18, turn, '#b4b2ac'], ...[-apart, apart].map((u) => [x + u * Math.cos(a), z - u * Math.sin(a), 0.9, 0.5, 1.7, turn, '#e4e6e4', 0.18])];
});

/** A roof with six equal sides on posts, `wide` metres from side to side, in steps up to its middle: each step is three boxes across each other. How high it is, is a guess. */
const sixSided = (x, z, wide, colour) => [
  ...[1, 0.72, 0.44, 0.18].flatMap((part, i) => [0, 60, 120].map((turn, k) => [x, z, wide * part, (wide * part) / Math.sqrt(3), 0.34, turn, colour, 2.6 + 0.32 * i + 0.01 * k])),
  ...[0, 60, 120, 180, 240, 300].map((turn) => (turn * Math.PI) / 180).map((a) => [x + 0.5 * wide * Math.sin(a), z + 0.5 * wide * Math.cos(a), 0.16, 0.16, 2.7, 0, '#6b5443']),
];

export const BLOCKS = [
  ...sixSided(-3424, 6424, 9, '#9c4a3c'), ...sixSided(-3424, 6461, 5.5, '#4f7190'), // the park on the hill
  // Ribbed grey roofs with a white edge; the smaller and lighter one leads to the shop
  ...postRoof(-3618.8, 6082.3, 32.2, 9.4, 4.6, 0.6, NEAR, WHITE, 3, 2), [-3618.8, 6082.3, 31.6, 8.8, 0.06, NEAR, '#73777a', 5.2],
  [-3614.7, 6074, 10.1, 5.6, 0.3, NEAR, '#9aa09f', 3.9],
  ...pumps(NEAR, [[-3624.1, 6075], [-3613.5, 6089.6]], 2.6),
  ...postRoof(-3014.2, 6641, 20.6, 7.4, 4.6, 0.6, FAR, WHITE, 3, 2), [-3014.1, 6644.8, 20.6, 0.25, 0.6, FAR, '#c9813f', 4.6],
  ...pumps(FAR, [[-3019, 6641], [-3009.4, 6641]], 1.6),
  // Tables on the terrace of the shops
  ...[[-3172, 6668], [-3168, 6667.2], [-3167, 6671], [-3174.2, 6672], [-3174.2, 6676]].map(([x, z]) => [x, z, 1.8, 0.8, 0.74, 20, '#5f5148']),
  // Benches round the seat in the garden court
  ...[-28, 62].map((turn) => [-3126.5 + 2 * Math.sin((turn * Math.PI) / 180), 5849 + 2 * Math.cos((turn * Math.PI) / 180), 1.8, 0.45, 0.45, turn, '#7a5c44']),
];

export const HEDGES = [[[-3058.6, 5731], [-3062, 5741]], [[-3129.6, 5848], [-3128, 5852.2], [-3124, 5852]]];

export const PLAY = [
  ['tower', -3445, 6547, 0.3, 0.5, 2], ['swings', -3132.5, 5162.5, 0.2, 0.5, 1], ['rocker', -3144.5, 5141, 0.4, 0.5, 0],
];

/** On the paths of the parks. */
export const FELLED = [[-3147, 5147], [-3128, 5176], [-3112.5, 5179], [-3104, 5182], [-3437.5, 6414.5], [-3436.5, 6522.5]];
