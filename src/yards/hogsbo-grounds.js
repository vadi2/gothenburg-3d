// The ground of the yards on Högsbohöjd and round Axel Dahlströms torg, and what stands on it, read off the city's aerial photo of 2025 from straight above, to about half a metre (T57).
// Which play thing it is, is often a guess from above. The asphalt itself: pipeline/asphalt_yards.py; the cars: features/hogsbo-yard-cars.js.
export const round = (x, z, r) => Array.from({ length: 20 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 10), z + r * Math.sin((k * Math.PI) / 10)]);
export const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const ON_YARD = 0.6, ON_THAT = 0.9; // dm: what lies on asphalt or on another piece, and what lies on that
const ring = (...flat) => flat.flatMap((x, i) => (i % 2 ? [] : [[x, flat[i + 1]]]));

/** The square on Axel Dahlströms torg, in reddish paving; south of its curved wall a small play place. */
const SQUARE = [
  ['johannebergRed', ring(-2356.5, 4007, -2325, 4024, -2344.5, 4055, -2353, 4051, -2383, 4033, -2376.5, 4023.5, -2367, 4023)],
  ['sand', ring(-2342.7, 4030.6, -2338.6, 4033.3, -2341.3, 4037.4, -2345.4, 4034.7), null, ON_YARD],
  ...[[-2345.5, 4039], [-2341, 4041.5], [-2343.5, 4046.5]].map(([x, z]) => ['green', round(x, z, 1.9), null, ON_YARD]),
  ...[round(-2363.5, 4029.5, 1.7), box(-2337.3, 4022.7, -2334.7, 4025.3), box(-2340.3, 4027.2, -2337.7, 4029.8)].map((bed) => ['bark', bed, null, ON_YARD]),
];

/** The school on Axel Dahlströms torg: its yard in the north, the court between the wings and the long yard in the south. */
const SCHOOL = [
  ['blue', box(-1927.6, 3984, -1921.4, 3990.5), null, ON_YARD], ['concrete', box(-1926, 3985.6, -1923, 3988.9), null, ON_THAT],
  ['slab', ring(-1920, 4046, -1909, 4050, -1909, 4067, -1926, 4062)],
  ...[box(-1921.4, 4054.8, -1918.6, 4059.2), box(-1913.8, 4051.5, -1911.2, 4057.5), box(-1914.4, 4061.8, -1911.6, 4065.2)].map((bed) => ['bark', bed, null, ON_YARD]),
  ['concrete', ring(-1926, 4062, -1909, 4067, -1909, 4073, -1914, 4082, -1915, 4089.5, -1937, 4089.5)], ['slab', ring(-1920, 4080, -1914.8, 4082, -1916.8, 4089, -1922.5, 4089), null, ON_YARD],
  ...[0, 1, 2, 3].map((k) => ['white', box(-1915, 4068.6 + k * 1.1, -1914, 4069.2 + k * 1.1), null, ON_YARD]),
  ['dust', ring(-1942, 4091, -1882, 4091, -1882, 4119, -1888, 4128, -1920, 4128, -1942.5, 4110)],
  ...[[-1916, -1911.3, 3], [-1905.5, -1899.7, 7]].flatMap(([x0, x1, n]) => Array.from({ length: n }, (_, k) => ['bark', box(x0, 4092.6 + k * 1.7, x1, 4093.5 + k * 1.7), null, ON_YARD])), // boxes of plants
  ['sand', ring(-1939, 4097, -1924, 4103, -1924, 4106, -1942.5, 4106), null, ON_YARD], ['pale', box(-1919, 4103, -1909, 4106), null, ON_YARD],
  ['sky', ring(-1925.5, 4096, -1922, 4092.5, -1917.5, 4093.5, -1919, 4099, -1924, 4098), null, ON_YARD],
  ['sand', ring(-1899, 4076, -1893, 4076, -1893, 4089, -1899, 4089), null, ON_YARD],
];
const SCHOOL_THINGS = [
  ['tower', -1937, 4101, 0.4, 0.4, 2], ['nest', -1921.8, 4095.9, 0.3, 0.5, 1], ['pyramid', -1890.5, 4101, 0, 0.5, 0],
  ['rocker', -1916, 4123, 0.3, 0.3, 1], ['rocker', -1897, 4122, 1.2, 0.6, 2], ['rocker', -1891, 4123, 2, 0.8, 0], ['logs', -1922, 4114, 0.2, 0.5, 3],
];

/** East of the school on Högsbohöjd: sand, a paved yard, and a paved court in the notch of its south side. */
const HILL_SCHOOL = [
  ['slab', box(-2755, 3962, -2740, 3973), null, ON_YARD], ['slab', box(-2721, 3961, -2713.4, 3990), null, ON_YARD], ['sand', box(-2713, 3956.5, -2704.5, 3965)],
];
const HILL_SCHOOL_THINGS = [
  ['sandpit', -2709, 3962, 0, 0.5, 1], ['swings', -2701.8, 3969, 1.57, 0.6, 1], ['nest', -2700.6, 3955.8, 0, 0.5, 2], ['rocker', -2707, 3984, 0.4, 0.3, 0], ['rocker', -2704, 3990, 1.5, 0.7, 1],
];

/** The big playground on Högsbohöjd: walls and sand pits, yellow ground under the swings and the climbing frame. */
const BIG = [
  ['stone', ring(-3139, 3764, -3115, 3763.5, -3109, 3768, -3100.5, 3769, -3099, 3780, -3103, 3795, -3084, 3801.5, -3084, 3807.5, -3113, 3804, -3113, 3797, -3120, 3791.5, -3139, 3791)], ['grass', ring(-3139, 3763.5, -3146, 3767, -3149.5, 3776, -3148.5, 3790.5, -3139, 3791)],
  ...[ring(-3124, 3766.5, -3119, 3766, -3117, 3768.5, -3117.5, 3770.5, -3121, 3771.5, -3124, 3769.5), ring(-3129, 3772, -3124.5, 3771.5, -3119, 3779.5, -3124, 3779, -3126, 3782, -3130, 3782, -3131, 3777),
    ring(-3137, 3782, -3133, 3779, -3130, 3781, -3135.5, 3784.5)].map((sand) => ['sand', sand, null, ON_YARD]),
  ...[ring(-3118.5, 3773.5, -3114.5, 3772.5, -3111.5, 3779.5, -3115, 3781.5), ring(-3115, 3787, -3114, 3786, -3106.5, 3786, -3106, 3794, -3112.5, 3794), round(-3131.5, 3788, 3.3), round(-3105, 3773, 2.6),
    ring(-3113, 3797, -3105, 3797, -3103, 3800, -3083.5, 3802.5, -3084, 3807, -3112.5, 3803)].map((soft) => ['yellow', soft, null, ON_YARD]),
];
const BIG_THINGS = [
  ['nest', -3115, 3777, 0.4, 0.5, 1], ['tower', -3110.5, 3790, 0, 0.4, 1], ['rocker', -3105, 3773, 0.6, 0.4, 2], ['swings', -3098, 3802.8, 0.1, 0.6, 1], ['sandpit', -3125.5, 3776.5, 0.4, 0.5, 1], ['bar', -3131.5, 3788, 0.3, 0.5, 2],
];

/** Between the houses farther south and west: sand and red ground, and the orange and blue ground of a preschool. */
const SMALL = [
  ['sand', ring(-3157, 3850, -3154, 3846.5, -3151, 3845.5, -3147, 3848.5, -3144.5, 3851.5, -3147, 3855, -3150, 3856.5, -3155, 3855.5, -3157.5, 3853)],
  ['red', round(-3136.5, 3855.5, 4.7)], ['bark', round(-3138, 3853.5, 0.9), null, ON_YARD],
  ['orange', ring(-2909, 4012.5, -2905.5, 4013.5, -2903, 4016, -2901, 4021.5, -2903.5, 4027, -2905.5, 4025, -2908, 4023.5, -2912, 4024.5, -2914, 4022, -2912.5, 4017)],
  ['blue', round(-2894.5, 4013, 4.2)],
];
const SAND_THINGS = [['swings', -3149.5, 3849.5, 0.6, 0.6, 1], ['rocker', -3155, 3850, 0.5, 0.4, 0]], RED_THINGS = [['nest', -3134.8, 3856.5, 0.3, 0.5, 1]];
const SOFT_THINGS = [['pyramid', -2908, 4018, 0.3, 0.5, 0], ['tower', -2894.5, 4013, 0.6, 0.4, 2]];

/** The round place where the map has a hut: pale paving, two planted beds and a reddish patch. */
const ROUND = [
  ['pale', ring(-3190, 3760, -3186, 3756, -3180, 3754, -3174, 3754.5, -3168, 3758, -3166.5, 3760, -3172.5, 3764, -3171, 3768, -3175, 3770, -3180, 3767, -3183, 3773, -3185, 3780, -3189, 3779, -3192, 3770, -3192, 3764)],
  ...[ring(-3176.5, 3757, -3172, 3758.5, -3174.5, 3762.5, -3176.5, 3762), ring(-3187.5, 3762.5, -3182.5, 3765, -3184, 3769.5, -3188.5, 3770, -3188.5, 3766)].map((bed) => ['bark', bed, null, ON_YARD]),
  ['johannebergRed', box(-3183.5, 3760, -3179, 3762), null, ON_YARD],
];

/** The stop inside the tram loop: paved up to the tracks. */
const LOOP = [
  ['concrete', ring(-2353, 3880, -2350.5, 3874, -2345.5, 3868.5, -2338, 3865, -2322, 3864, -2315, 3863.5, -2320, 3870, -2331, 3882, -2341, 3892.5, -2348.5, 3888.5)],
  ['concrete', ring(-2334.5, 3895.5, -2330, 3890, -2318, 3877.5, -2309, 3870.5, -2307.5, 3872, -2316, 3880, -2324, 3889, -2331.5, 3897)],
];

/** By the tram street: a playground of pale gravel with boulders, and the rough grass on both sides of the gravel path east of it. */
const GRAVELS = [
  ['pale', ring(-2307.5, 3709, -2299, 3710.5, -2290.5, 3722.5, -2297, 3727, -2302.5, 3720), null, ON_YARD],
  ['roughgrass', ring(-2543.6, 3729, -2528.6, 3753, -2518.6, 3769, -2512.4, 3779, -2517, 3778, -2522, 3770, -2530, 3760, -2531, 3751, -2541, 3749, -2548, 3738)],
  ['roughgrass', ring(-2540, 3727, -2525.4, 3751, -2515.4, 3767, -2505.4, 3783, -2504, 3782, -2517.5, 3759, -2520, 3757, -2538.5, 3727)],
];
const GRAVEL_THINGS = [['tower', -2299.5, 3717, 0.5, 0.2, 2]];

/** Even sand where the map has a playground, and low walls round it. */
const SANDS = [
  ['sand', box(-2003, 3924, -1994, 3936)], ['sand', box(-2003.5, 4039, -1998, 4060)], ['pink', box(-1993, 4040, -1990, 4049)], ['sand', box(-1994.5, 4137, -1986, 4150)], ['sand', box(-2039, 3421, -2024, 3439)],
];
const SAND_NORTH = [['swings', -1998.5, 3930, 0, 0.6, 1]], SAND_MIDDLE = [['rocker', -2000.7, 4042, 0.3, 0.4, 0], ['swings', -2000.7, 4048, 1.57, 0.6, 1], ['logs', -2000.7, 4057, 0.1, 0.5, 3]];
const SAND_SOUTH = [['tower', -1990, 4139, 0, 0.5, 1], ['rocker', -1987.5, 4146, 0.4, 0.6, 0]], SAND_FAR = [['tower', -2036, 3434, 0.2, 0.5, 1], ['rocker', -2030.5, 3433.5, 0.5, 0.3, 2], ['logs', -2029, 3428, 0.3, 0.5, 3]];

/** The garden plots by the tram street: beds of about 2 by 2.5 m between grey slabs, some of them still under straw. */
const COLUMNS = [[-2032.5, -2029], [-2028.3, -2024.3], [-2023.8, -2020.2], [-2019.7, -2016]], ROWS = [[3447, 3451.7], [3452.3, 3457], [3458.3, 3463.2], [3463.8, 3469], [3470.3, 3475], [3475.6, 3480]];
const PLOTS = COLUMNS.flatMap(([x0, x1], c) => ROWS.flatMap(([z0, z1], r) => (c === 1 && r === 2 ? [] : [[x0, (x0 + x1) / 2 - 0.2, 0], [(x0 + x1) / 2 + 0.2, x1, 1]].flatMap(([a, b, side]) => {
  const middle = (z0 + z1) / 2, sort = (c * 5 + r * 3 + side * 7) % 5 < 3 ? 'mud' : 'straw';
  return [[sort, box(a, z0, b, middle - 0.15), null, ON_YARD], [sort === 'mud' && (c + r) % 2 ? 'roughgrass' : 'mud', box(a, middle + 0.15, b, z1), null, ON_YARD]];
}))));
const GARDEN = box(-2036, 3446.7, -2015.8, 3480.3);

export const GROUNDS = [
  ...SQUARE, ...SCHOOL, ...HILL_SCHOOL, ...BIG, ...SMALL, ...ROUND, ...LOOP, ...GRAVELS, ...SANDS,
  ['slab', GARDEN], ...[box(-2035.5, 3448, -2034, 3456), box(-2035.5, 3458, -2034, 3468)].map((bed) => ['mud', bed, null, ON_YARD]), ...PLOTS,
];

/** Nothing is planted on these. */
export const GROUND_PLACES = [...[...SQUARE, ...SCHOOL, ...BIG, ...SMALL, ...ROUND, ...LOOP, ...GRAVELS, ...SANDS].filter(([, , , above]) => !above), ...HILL_SCHOOL].map(([, outline]) => outline).concat([GARDEN]);

/** Play places: x, z, how far they reach and what stands there. */
export const GROUND_THINGS = [
  [-1912, 4104, 32, SCHOOL_THINGS], [-2706, 3970, 22, HILL_SCHOOL_THINGS], [-3112, 3786, 28, BIG_THINGS], [-3152, 3850, 8, SAND_THINGS], [-3135, 3856, 6, RED_THINGS], [-2901, 4016, 14, SOFT_THINGS], [-2299.5, 3717, 7, GRAVEL_THINGS],
  [-1998.5, 3930, 7, SAND_NORTH], [-2000.7, 4049, 11, SAND_MIDDLE], [-1989, 4142, 9, SAND_SOUTH], [-2032, 3432, 10, SAND_FAR],
];

/** The low wall that curves over the square, for traced-fences.js. In dm, y north. */
export const GROUND_EDGES = { area: [-23450, -40200, -23400, -40200, -23400, -40350, -23520, -40350], wall: [[5, -23420, -40210, -23440, -40230, -23435, -40270, -23455, -40300, -23500, -40310, -23510, -40340]] };
