// The yard where scrap and waste are sorted between the southern hall on the river and the brick-red one, and the asphalt between the depots south and east of it (T74): docs/reference/marieholm.md. See ../far.js.
// Read off the city's aerial photo of 2025 (CC0), metres, x east and z south: what lay where on that day. Heights are guesses from the shadows.
import { between, heading, skip, wall } from '../full-yards.js';

const FLOOR = '#a39a90', DRY = '#857b5e', FENCE = '#7c7f7a', WASTE = ['#a39c92', '#8f8a84', '#6f7f8c', '#b5aca0', '#8a7568', '#7d796f'], SCRAP = ['#8b8c8e', '#a3a5a6', '#74777a', '#9a9ea3'], WOOD = ['#b39c72', '#a48d64', '#c0ab82'];
const BLUE = '#46699b', TEAL = '#4d7a7c', RUST = '#7f4c3e', TAN = '#94806a', PALE = '#a8aaa6', GREEN = '#3f8a68';

export const YARDS = [
  // From the hall on the river to the scrap yard's wall, and between the road for the railway and the main road, down to the crossing in the south
  [[[2010, -3449], [2033, -3456], [2033, -3466], [2100, -3466], [2112, -3454], [2101, -3418], [2092, -3398], [2084, -3408], [2016, -3427], [2010, -3432]]],
  [[[2112, -3454], [2142, -3454], [2142, -3482], [2168, -3482], [2167, -3454], [2164, -3395], [2154, -3335], [2138, -3282], [2090, -3084], [2050, -2985], [2014, -2878], [2001.5, -2878], [2001.5, -3258], [2042, -3258], [2054, -3288], [2064, -3300], [2076, -3345], [2092, -3398], [2101, -3418]]],
];
export const COURTS = [
  [FLOOR, [[2008, -3426], [2016, -3426], [2083, -3406.5], [2070, -3357], [2051, -3289.5], [1989.1, -3311.9], [1978, -3283], [1946, -3283], [1957.5, -3331], [1965, -3355.5], [1982, -3350.5], [1990, -3368], [1999, -3397], [2004, -3412]]],
  // Dry grass along the track, outside the wall
  [DRY, [[2084, -3407.5], [2091.5, -3399], [2076, -3345], [2063.6, -3300], [2053.8, -3288.6], [2051.6, -3289.5], [2070.6, -3357]]],
];

/** Open containers in a row from the first place to the last, turned the other way than the row. */
const column = (line, n, colours, long = 2.9) => between(...line, n).flatMap(([x, z], i) => skip(x, z, heading(...line), colours[(i * 5 + n) % colours.length], long, 2.2));
const MIXED = [BLUE, TEAL, TAN, RUST, PALE, TEAL, BLUE];

export const BLOCKS = [
  // The high wall round it, and the walls of the bays
  ...wall([[2016, -3425.6], [2082.6, -3406.2], [2075.9, -3378], [2072.2, -3363], [2068, -3348], [2051.6, -3292]], 3.5, 0.3, FENCE),
  ...wall([[2020.5, -3360.5], [2041.5, -3354.5]], 2.2), ...wall([[2021.6, -3368.5], [2018, -3350.5]], 2.2), ...wall([[2030.5, -3369.5], [2026, -3348]], 2.2), ...wall([[2037.6, -3367], [2035.4, -3357]], 2.2), ...wall([[2043.4, -3366], [2041.4, -3355]], 2.2), ...wall([[1997.7, -3344.5], [1991.4, -3326], [1986.6, -3311.6]], 2.2),
  // Columns of containers by the workshop, stacked crates and a wall of blocks behind them
  ...column([2046, -3404, 2041.5, -3389], 5, MIXED), ...column([2048.6, -3409, 2044.5, -3385], 8, MIXED), ...column([2051.4, -3409, 2047.2, -3385.5], 8, MIXED), ...column([2054.1, -3408, 2050, -3391], 6, MIXED), ...column([2056.8, -3407.5, 2052.8, -3393], 5, MIXED), ...column([2059.6, -3405.5, 2058.8, -3402], 2, [TEAL]),
  ...wall([[2062.6, -3406.5], [2059, -3389]], 1.2, 0.8, PALE),
  ...between(2070.3, -3406.6, 2077.6, -3404.6, 6).flatMap(([x, z], i) => between(x, z, x - 1.6, z + 6, 5).map(([u, v], k) => [u, v, 1.2, 1, 1 + ((i + k) % 3) * 0.5, -15, i % 4 || k % 3 ? '#3d6fae' : '#5784b8'])),
  ...between(2070.6, -3396, 2075.4, -3394.6, 4).flatMap(([x, z], i) => between(x, z, x - 1.2, z + 5, 3).map(([u, v], k) => [u, v, 1.2, 1, 1 + ((i + k) % 2) * 0.5, -15, '#4a6f9d'])),
  // Containers that wait along the haul road, and among the bays
  ...[[2006.4, -3382.7], [2004, -3375.5], [2001, -3367.7], [2001.3, -3359.4]].flatMap(([x, z]) => skip(x, z, 74, BLUE, 6.6)),
  ...[[2041, -3352.3, BLUE], [2044, -3352, PALE], [2039, -3346.4, TAN], [2042.3, -3346, BLUE], [2037.2, -3340, RUST], [2040.2, -3338.8, PALE], [2050.8, -3349, PALE], [2053.7, -3349.6, TEAL]].flatMap(([x, z, colour], i) => skip(x, z, 73, colour, 5.6, 2.45, WASTE[i % 6])),
  ...skip(2058.2, -3353, -12, BLUE, 7), ...skip(2028, -3344.6, 68, GREEN, 6), ...skip(2031.9, -3344.6, 68, GREEN, 6), ...skip(2034.6, -3341, 70, PALE, 6, 2.45, WASTE[3]), ...skip(2010, -3315, 82, TAN, 7, 2.45, WOOD[0]), ...skip(2013.4, -3315, 82, TAN, 7, 2.45, WOOD[2]), ...skip(1992.8, -3316.4, -15, RUST, 8),
  ...[[2062.4, -3341.4, GREEN], [2060.4, -3335.5, TEAL], [2059, -3330.5, PALE], [2057.6, -3327, PALE], [2056.2, -3323.6, RUST], [2055, -3320, TAN], [2053, -3312, TEAL]].flatMap(([x, z, colour], i) => skip(x, z, -15, colour, 7, 2.45, WASTE[(i * 2) % 6])),
  // On the quay: two and three side by side, open, most of them empty
  ...skip(1967.7, -3353, -15, BLUE, 5.7),
  ...[[1966, -3349.9, 1], [1972.7, -3348.4, 1], [1979, -3346.8, 1], [1965.2, -3347.2, 1], [1971.9, -3345.4, 0], [1964.4, -3344.5, 0], [1971.1, -3342.6, 1], [1962.6, -3338.6, 0], [1969.2, -3336.8, 0], [1961.8, -3335.8, 1], [1968.4, -3334, 0], [1961, -3333, 0], [1967.6, -3331.2, 0]].flatMap(([x, z, full]) => skip(x, z, -15, RUST, 5.7, 2.45, full ? '#a5937a' : '#4a3a34')),
  ...skip(1973.2, -3323, 75, TEAL), ...skip(1970.5, -3316.8, 75, '#4b4c4d'), ...skip(1968.6, -3310, 75, '#6a6c6b'), ...skip(1992, -3337.7, 74, PALE), ...skip(1990.2, -3331, 74, '#4b4c4d'),
  // White packs beside the hall on the river, four rows of eight, as high as a man can reach twice
  ...between(2057.6, -3426.6, 2075.4, -3417.8, 8).flatMap(([x, z]) => between(x, z, x - 3.2, z + 6.4, 4).map(([u, v]) => [u, v, 2.3, 2.2, 4, -26, '#dcdddb'])),
  // Between the depots: white tanks in their frames behind the dark hall, a few red containers and crates
  ...between(2029, -3172, 2068, -3158.4, 13).map(([x, z]) => [x, z, 6.1, 2.44, 2.6, 71, '#d3d6d6']), [2052, -3204, 12.2, 2.44, 2.6, 71, '#8a3f36'], [2046.4, -3180, 6.1, 2.44, 2.6, 71, '#8a4a3a'], [2044.2, -3187.4, 6.1, 2.44, 2.6, 71, '#8a4a3a'], [2057.6, -3203, 2.6, 2.4, 2.2, -18, '#c9c0a8'], [2061, -3201.8, 2.6, 2.4, 2.2, -18, '#c9c0a8'],
];

export const HEAPS = [
  // The waste that is sorted, in the middle and by the hall
  [2035, -3314.5, 10.5, 12.5, 5, 12, WASTE], [2023.4, -3322.6, 5.4, 3.2, 2, -12, WASTE],
  // In the bays, from the north: scrap, red chips, glass, metal, wood
  [2058.6, -3372.6, 4.6, 5.6, 3, 10, SCRAP], [2025.7, -3364, 3.4, 4, 2.2, 12, ['#7a4a3c', '#8a5a48', '#6a3f34']], [2034, -3365, 2.8, 4.4, 2.2, 12, ['#9fb6b4', '#8aa3a4', '#b5c4c0']], [2039.8, -3362.4, 2, 3.2, 1.6, 12, SCRAP], [2046, -3360, 2, 2.8, 1.6, 12, SCRAP],
  [2022.4, -3354.4, 3.6, 4.4, 3, 12, WOOD], [2032.4, -3352.6, 3.8, 4.2, 2.5, 12, WASTE],
  // In the western bays
  [2000.8, -3340.8, 3.6, 3, 2, 15, ['#b9b8b2', '#a5a49e', '#c6c4bc']], [1997.2, -3333.4, 2.4, 2.8, 1.5, 15, ['#5c5a56', '#6d6a64']], [1995.4, -3322.4, 3.6, 3.6, 2.2, 15, ['#8f8a3c', '#a39a4e', '#7c7a40']],
];

export const ROWS = [
  [2014, -3420.4, 2008.6, -3402.6, 7, 124, 95], [2019.5, -3394.4, 2037.3, -3389.4, 8, 86, 100], [2018.6, -3403.8, 2037, -3397.8, 8, 72, 75], [1999.6, -3385, 1998.4, -3377, 3, 160, 70],
  // At the end of the hall between the depots
  [2119.9, -3243, 2115.9, -3230, 5, -16, 90],
];
/** The deck north of the brick-red hall. A step of 0.4 m in its outline leaves it no room for a parapet, so its roof lies at the top of the walls, 0.7 m higher than `high` assumes: 3.3 m. */
export const DECKS = [
  { ring: [[2096.5, -3307.2], [2116.8, -3300.2], [2116, -3297.8], [2130.9, -3292.7], [2121, -3263.2], [2090.2, -3273.6], [2099.5, -3300.8], [2099.1, -3300.8], [2092.1, -3280.1], [2086.7, -3281.7], [2095, -3306.2]], high: 4, rows: [[2125.4, -3285.6, 2119, -3267.4, 7, -16, 80], [2111, -3281.6, 2113.4, -3288.8, 3, -16, 100], [2106, -3283, 2108.6, -3291.2, 3, -16, 100], [2095.2, -3278.1, 2096, -3280.5, 2, -16, 50]] },
];
/** Lorries with a trailer behind the brick-red hall, and three small ones in the yard; standing-lorries.js. */
export const LORRIES = [
  [2062.7, -3291, 2077.4, -3281.9, '#d9dadb', '#e2e2de'], [2061.4, -3286, 2076.1, -3276.9, '#d9dadb', '#e2e2de'], [2081, -3271, 2096.6, -3265.4, '#c8cbcd', '#dedfdc'], [2098.6, -3265, 2114.2, -3259.4, '#d9dadb', '#e2e2de'],
  [2032.6, -3375, 2034.4, -3384.8, '#3f98b0'], [2036.6, -3377, 2038.6, -3386.8, '#3d62a0'], [2060.8, -3387.6, 2063.6, -3397, '#2f7a78'], [2027, -3324.6, 2022.6, -3333.4, '#4a78b4'],
];
/** Not there on the photo: cars stand in their place. */
export const FELLED = [[2032, -3026], [2036, -3024]];
