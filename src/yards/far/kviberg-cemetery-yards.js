// The two work yards of Kviberg's cemetery in the wood north of its graves: gravel, bays for soil, chips and stone, sheds, and the way that joins them (T46). See ../far.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south. How high things are is a guess, and what lies in a bay is only known by its colour; where the way from
// the lane to the western yard runs is hidden by trees.
const CONCRETE = '#a5a199', GREY = '#8f8b84', PALE = '#c4bdae', CHIPS = '#8a6242', RED = '#7f5a48', SOIL = '#5f5249', GREEN = '#66703f';

export const COURTS = [
  // The eastern yard, the way, and the western yard round its two houses, of pale grey-brown gravel
  ['#9b8f83', [[3438.5, -4027], [3447, -4030], [3458, -4027.5], [3475, -4021], [3478, -4009], [3483, -4000], [3483, -3970], [3449, -3966], [3448.5, -3954.5], [3433, -3953.5], [3410, -3956], [3390, -3954.5], [3372, -3946.5], [3350.5, -3934.5],
    [3339.5, -3904], [3333.5, -3893], [3322, -3893.5], [3311, -3880.5], [3305.5, -3884.5], [3318, -3900], [3322, -3913], [3300, -3932], [3292, -3938], [3309, -3949], [3312, -3938], [3352, -3951.5], [3360, -3956], [3372, -3953.5],
    [3390, -3959], [3410, -3960.5], [3434, -3958.5], [3436, -3976]]],
];

const wall = (x, z, long, turn = 0) => [x, z, long, 0.4, 1.4, turn, CONCRETE];
export const BLOCKS = [
  // Nine bays in the west of the eastern yard, three in its east, five in its south
  ...[-4025, -4020, -4014, -4008.8, -3999, -3995.6, -3989.3, -3983.8, -3978.8].map((z) => wall(3441.6, z, 6)), wall(3438.6, -4001.9, 46.6, 90),
  ...[-3999.2, -3995.8, -3992.4, -3989.2].map((z) => wall(3479.4, z, 5.4)), wall(3482, -3994.2, 10, 90),
  ...[3453.6, 3456.4, 3459.2, 3462, 3464.8, 3467.6].map((x) => wall(x, -3975.4, 5, 90)), wall(3460.6, -3973, 14),
  // Its shed, and the white container beside it
  [3466, -4017.6, 12, 7.6, 3.2, -18, '#3b5560'], [3473.6, -4015.6, 2.5, 9, 2.6, -18, '#dcdcd8'],
  // Seven bays along the east of the western yard
  ...[[3352, -3931.5], [3350.4, -3927.8], [3349.2, -3924], [3348, -3920.3], [3346.8, -3916.5], [3344.8, -3911.8], [3342.8, -3907.5], [3341.4, -3903.8]].map(([x, z]) => wall(x + 1.4, z, 4.6, -15)),
];

const inBay = (x, z, colour, high = 1.1, long = 2.1, wide = 1.5, turn = 0) => [x, z, long, wide, high, turn, colour];
export const HEAPS = [
  inBay(3441, -4022.5, GREY), inBay(3441, -4017, PALE, 0.9), inBay(3441, -4011.4, GREY, 1.2), inBay(3441, -4004, GREY, 1.3, 2.2, 3), inBay(3441, -3997.3, PALE, 0.7, 2, 1.2), inBay(3441, -3992.4, GREEN, 1.4, 2.2, 2.2), inBay(3441, -3986.5, CHIPS, 1.4, 2.2, 2),
  inBay(3441, -3981.3, SOIL), ...[-3997.5, -3994.1, -3990.8].map((z) => inBay(3479.6, z, PALE, 0.8, 2, 1.2)), ...[GREY, PALE, SOIL, GREY, PALE].map((colour, i) => inBay(3455 + i * 2.8, -3975.4, colour, 0.9, 1.1, 1.9)),
  inBay(3458, -3994.4, PALE, 0.7, 2, 1.9), // of sand, in the middle
  ...[GREY, SOIL, GREY, PALE, RED, RED, '#d5d2cb'].map((colour, i) => { const [x, z] = [[3352.6, -3929.6], [3351.2, -3925.9], [3350, -3922.2], [3348.8, -3918.4], [3347.2, -3914.1], [3345.2, -3909.6], [3343.6, -3905.7]][i]; return inBay(x, z, colour, 1, 1.9, 1.2, -15); }),
];
