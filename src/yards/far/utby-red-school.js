// The grounds of the school with the red roof in Utby, (5335, -3400), which stood on plain lawn (T56): its road, the turning place with the bays, the paving at the doors, the yards with sand and the paths between them.
// Off the city's aerial photo of 2025 (CC0). How high things are, and what the play things look like, is a guess. m, x east and z south; src/yards/far.js says what is read here.
import { way } from '../far-yards-plan.js';
import { boards, round } from '../yard-things.js';

const SLABS = '#968d7e', CONCRETE = '#8d8983', SAND = '#a08a6b', GRIT = '#7d7972', PATH = '#7f7066', SOIL = '#5c4a3b', WOOD = '#8f7a5c', GREY = '#b3b1aa';
const LEAVES = ['#53672f', '#5f7436', '#475a2c'];

export const YARDS = [
  // The road up from Utbyvägen and the turning place at its end, round an island of gravel
  [[[5311, -3395.5], [5316, -3391.8], [5326.6, -3403.2], [5331, -3404.3], [5335.5, -3401], [5341, -3396], [5344.5, -3391], [5345.3, -3382], [5345.4, -3374], [5349.9, -3370.1], [5353.8, -3363.4], [5361, -3356.2], [5369.9, -3350.1], [5378.8, -3344.6], [5383.3, -3341.7], [5391.1, -3336.7], [5402.2, -3326.1], [5407.2, -3321.3],
    [5397.6, -3315.4], [5397.4, -3318], [5396.1, -3320.6], [5391.1, -3326.7], [5385, -3332], [5374, -3338.4], [5366.5, -3343.4], [5358.8, -3349], [5351, -3354.6], [5340, -3363.4], [5332.7, -3365.4], [5329, -3361], [5309, -3379.5], [5310, -3383.5], [5310.8, -3389]]],
  // The yard with the hut in the north-east
  [[[5368.2, -3452.9], [5372, -3457.3], [5382.1, -3462.6], [5383.8, -3461.8], [5387.7, -3447.9], [5391, -3435.7], [5398.8, -3424], [5401, -3422], [5396.6, -3421.2], [5388.8, -3432.9], [5378.8, -3431.8], [5372.1, -3432.3], [5372.7, -3437.9], [5369.3, -3443.4]]],
  [way(2.4, [[5345.3, -3373], [5362, -3392], [5370, -3412], [5384, -3414]])],
];
export const ROWS = [[5311.9, -3381.3, 5330.1, -3364.4, 10, 47, 45]];

const FRAME = [[5360.1, -3439.6], [5366.5, -3441.8], [5368.5, -3432.3], [5363.2, -3430.1]];
const ISLAND = Array.from({ length: 18 }, (_, i) => { const a = (i / 9) * Math.PI; return [+(5330 + 5 * Math.cos(a)).toFixed(2), +(-3387.3 + 6 * Math.sin(a)).toFixed(2)]; });
/** Beds with shrubs: before the doors, and two by the terrace. */
const BEDS = [[5324, -3416], [5303, -3440.5], [5303.3, -3435]];

export const COURTS = [
  [GRIT, ISLAND],
  // At the doors in the east; the terrace of slabs in the north-west
  [SLABS, [[5325.4, -3429.6], [5330, -3429], [5330, -3409], [5332.6, -3403.6], [5326.6, -3403.4], [5326.5, -3409], [5319.9, -3414.6], [5324.9, -3428]]],
  [CONCRETE, [[5296.6, -3438.4], [5302.7, -3446.8], [5310.4, -3441.8], [5304.3, -3425.7], [5298.2, -3433.4]]],
  // The paths of gravel between the yards, and the one north to the wood
  [PATH, way(2.4, [[5341.5, -3427], [5346, -3423], [5349.5, -3417], [5352.5, -3410.5], [5356, -3407.5], [5360.5, -3408]])],
  [PATH, way(2.6, [[5372, -3430.8], [5368.2, -3427.9], [5365.3, -3423.9], [5364.2, -3416], [5362, -3408], [5360, -3400], [5359, -3394.5]])],
  [PATH, way(1.2, [[5351, -3394], [5356.5, -3392.3], [5359.3, -3393.4]])],
  [PATH, way(2, [[5342.5, -3428.5], [5346, -3434.5], [5350, -3440], [5355.5, -3442.5], [5360, -3446.5], [5361.2, -3452], [5359.5, -3458], [5356, -3463.5]])],
  // Three yards of sand: by the doors, the large one, that of the north-eastern yard
  [SAND, [[5332.7, -3422.3], [5340.1, -3423.2], [5341.5, -3417.9], [5341.9, -3412.3], [5338.2, -3409.9], [5333.8, -3414], [5332.7, -3417.9]]],
  [SAND, [[5350.4, -3437.9], [5366.6, -3442.3], [5369, -3431.2], [5364.1, -3424.9], [5359.3, -3427.9], [5351.9, -3430.1]]],
  [SAND, [[5377.1, -3457.3], [5381.9, -3458.4], [5384.3, -3450.1], [5379.7, -3449]]],
];
export const LINES = BEDS.map(([x, z]) => [SOIL, [[x - 1.3, z - 1.3], [x + 1.3, z - 1.3], [x + 1.3, z + 1.3], [x - 1.3, z + 1.3]]]);
export const PLAY = [
  ['tower', 5336.8, -3420, 0.3, 0.5, 1], ['rocker', 5338, -3414, 0.6, 0.5, 0], ['sandpit', 5364.2, -3437, 0.3, 0.5, 3], ['nest', 5355.6, -3434.5, 0.4, 0.5, 2], ['sandpit', 5380.7, -3453.8, 0.3, 0.5, 3],
];
export const HEAPS = BEDS.flatMap(([x, z], i) => [[-0.5, -0.5], [0.6, -0.4], [0, 0.6]].map(([u, w], k) => [+(x + u).toFixed(1), +(z + w).toFixed(1), 0.8, 0.7, 0.9, 50 * k, LEAVES[(i + k) % 3]]));
export const BLOCKS = [
  // Low steps of concrete between the doors and the slope
  ...boards(GREY, 0.4, 0.4, [[5330, -3430], [5333, -3430], [5338, -3427], [5342, -3427.5]]), ...boards(GREY, 0.4, 0.4, [[5330, -3426.5], [5341, -3426.5]]),
  ...boards(WOOD, 0.3, 0.12, [...FRAME, FRAME[0]]),
  // The round tables of the terrace
  ...[[5297.2, -3439.7], [5298.6, -3441.2], [5300.1, -3439.9], [5298.3, -3438.4], [5301.3, -3439], [5299.9, -3437.5]].flatMap(([x, z]) => round(x, z, 0.5, 0.72, '#8a8a84')),
];
export const KERBS = [[5372.5, -3440, 5373, -3435, 1, 100]];
