// Roofs in the south-east that are more than one plain sheet: works with saw-teeth and long ridges along Krokslätts Parkgata
// in Mölndal, a parking deck there, and homes in steps. Read off the city's aerial photo of 2021. What is measured and what is a guess: docs/reference/molndal-works.md.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = '#e2e3e0';

/** What stands on a roof: corners in metres east and south, its first two the ends of the side the ridge runs along. */
const strip = (skin, at, more) => ({ at, skin, ...more });

// 2190, 3338: six teeth side by side, dark sheet that rises to the east and falls off there in a pale strip. North ends of the seams between them, then south ends.
const SEAMS = [[2163.9, 3327.4, 2172.5, 3361.5], [2170.6, 3325.9, 2179.6, 3359.9], [2177.7, 3324.1, 2186.9, 3357.8], [2187.5, 3321.5, 2196.5, 3355.3], [2197.9, 3318.8, 2206.7, 3352.3], [2205, 3317, 2214.2, 3350.4], [2211.2, 3315.4, 2219.6, 3349.2]];
const TEETH = SEAMS.slice(1).map((b, i) => strip(['dark', 'pale'], [...SEAMS[i], b[2], b[3], b[0], b[1]], { rise: 1.5, ridge: 0.9 }));
const TEETH_END = strip('dark', [2211.2, 3315.4, 2219.6, 3349.2, 2226.7, 3347.4, 2217.8, 3313.9], { walls: 0.3, rise: 1.2 });
// South of them, the shops: pale roofs of six heights, step by step.
const SHOPS = [
  strip('steel', [2225.3, 3323, 2257.6, 3314, 2271.6, 3335, 2229.3, 3347.5], { walls: 0.8 }), strip('steel', [2141.5, 3372.5, 2244, 3344.6, 2248, 3358.5, 2155.3, 3383.4], { walls: 0.4 }),
  strip('steel', [2155.7, 3383.7, 2248.2, 3358.8, 2251.5, 3372.2, 2159.3, 3396.9], { walls: 1.3 }), strip('steel', [2159.6, 3397.2, 2187, 3389.7, 2197.2, 3433.5, 2168, 3441], { walls: 1.1 }),
  strip('zinc', [2205.5, 3387.2, 2269.5, 3369.2, 2271, 3376, 2206, 3391.8], { walls: 0.2, rise: 0.8, ridge: 0 }), strip('steel', [2269, 3361.7, 2278, 3359.4, 2279.6, 3373.6, 2271.6, 3375.6], { walls: 1.9 }),
  strip('zinc', [2182, 3395, 2187, 3393.8, 2188.5, 3399.5, 2183, 3401], { walls: 2.1 }),
];

// 2350, 3250: four long pale ridges with dark valleys between them, a dark house across their end, and south of them roofs of four kinds.
const RIDGES = [[2315.1, 3243.5, 2379.7, 3226.6, 2380.7, 3230.9, 2316.7, 3247.6], [2317.2, 3249.4, 2381.2, 3232.7, 2382.3, 3236.8, 2318.2, 3253.5], [2319.3, 3255, 2382.8, 3238.3, 2383.9, 3242, 2320.3, 3259.2], [2321.4, 3260, 2384.6, 3243.9, 2385.4, 3247, 2322.4, 3263.7]];
const LONG_RIDGES = [
  strip('tarred', [2314.6, 3242.9, 2379.7, 3225.9, 2386.5, 3247.6, 2320.4, 3265], { walls: 0.1 }),
  ...RIDGES.map((at) => strip('light', at, { walls: 0.5, rise: 1.3 })),
  strip('dark', [2380.2, 3223.9, 2387.4, 3222, 2393.2, 3246, 2387, 3250], { walls: 1.2, rise: 0.8 }),
  strip('dark', [2349.6, 3254.8, 2385.2, 3245.4, 2386.6, 3251, 2350.6, 3260], { walls: 0.9, rise: 0.6 }),
  strip('sheet', [2309.8, 3241.6, 2313.8, 3262, 2319, 3260.9, 2315.4, 3240.8], { walls: 0.2, rise: 0.9, ridge: 1 }),
  strip('light', [2313.8, 3262, 2318.8, 3260.9, 2319.6, 3266.2, 2315.5, 3267.2], { walls: 1 }),
  strip('dark', [2316.6, 3231.9, 2336.9, 3226.6, 2338.1, 3232.8, 2318.8, 3238.5], { walls: 0.1 }),
  strip('steel', [2337.5, 3228.8, 2338.2, 3232.8, 2350.2, 3230, 2349, 3225.6], { walls: 0.4, rows: 8, fill: 0.6 }),
  // The dark house: a flat top with slopes to the north, the east and, in pale sheet, the west.
  strip('tarred', [2323.1, 3269.4, 2345.4, 3263.8, 2349.6, 3287.5, 2325.4, 3294], { walls: 2.4 }),
  strip('dark', [2318.8, 3260, 2349.6, 3254.8, 2345.4, 3263.8, 2323.1, 3269.4], { walls: 0.4, rise: 2, ridge: 1 }),
  strip('dark', [2349.6, 3254.8, 2356.2, 3277.5, 2349.4, 3280, 2345.4, 3263.8], { walls: 0.4, rise: 2, ridge: 1 }),
  strip('sheet', [2315.5, 3267.2, 2321.6, 3295.5, 2325.4, 3294, 2320.6, 3265.8], { walls: 0.4, rise: 2, ridge: 1 }),
  strip('tarred', [2349.1, 3280, 2361.2, 3276, 2364, 3285.2, 2349.6, 3287.8], { walls: 0.9 }),
  // East of it: a pale roof one step up, a dark one with two sheds on it, and the hall at the car park.
  strip('light', [2351.9, 3260.9, 2394.4, 3249, 2397.8, 3261.2, 2354.8, 3272.1], { walls: 0.8 }),
  strip('tarred', [2379.4, 3263.1, 2391.2, 3259.4, 2391.9, 3263.5, 2380, 3266], { walls: 1.1 }),
  strip('tarred', [2360.6, 3271.5, 2398.1, 3261.9, 2401.2, 3277.2, 2364.6, 3287.5], { walls: 0.1 }),
  strip('dark', [2365.6, 3271.9, 2368.5, 3284.5, 2374, 3282.5, 2370.6, 3270.6], { walls: 0.7, rise: 0.9 }),
  strip('dark', [2388.8, 3266.2, 2392.2, 3277.9, 2397.8, 3276.8, 2393.5, 3265], { walls: 0.7, rise: 0.9 }),
  strip('dark', [2360.9, 3290.9, 2399.1, 3279, 2403.8, 3297.5, 2366.6, 3308.2], { walls: 0.6, rise: 1.2 }),
];

// 2800, 4018: two roofs behind a wide one, with a slot between them. 2856, 4005: two wide ridges side by side, a lower house along the street.
const HALL_WEST = [
  strip('tarred', [2783.5, 4015.2, 2795.8, 4065.4, 2827.2, 4057.6, 2815, 4008], { walls: 0.8, rise: 0.9 }), strip('tarred', [2774.3, 3977.7, 2783.2, 4014.6, 2798.6, 4010.7, 2790, 3973.9], { walls: 0.3, rise: 0.5 }),
  strip('tarred', [2790.2, 3973.8, 2805.8, 3970.1, 2809.3, 3984, 2793.6, 3987.6], { walls: 0.35 }), strip('tarred', [2795.8, 3987.2, 2809.3, 3984, 2814.6, 4007.6, 2800.6, 4010.4], { walls: 0.35 }),
];
const HALL_EAST = [
  strip('tarred', [2829.1, 3967.8, 2849, 4049.1, 2865.3, 4045.1, 2843.8, 3964.2], { walls: 0.5, rise: 0.9 }), strip('tarred', [2843.8, 3964.2, 2865.3, 4045.1, 2878.2, 4041.9, 2857.9, 3960.8], { walls: 0.5, rise: 0.9 }),
  strip('pale', [2850.7, 4002.2, 2852.7, 4001.7, 2853.4, 4004.8, 2851.4, 4005.3], { walls: 2 }), strip('sheet', [2858, 4001.2, 2866.6, 3999.2, 2867, 4000.6, 2858.4, 4002.6], { walls: 2 }), strip('drab', [2860.7, 3985.2, 2862.9, 3984.7, 2864.6, 3991.4, 2862.4, 3991.9], { walls: 1.8 }),
];

// 2432, 3974: a deck for cars, its bays in four rows: where a row begins and ends at the wall, then at the lane; how many.
const BAYS = [[2378.1, 3977.9, 2433.3, 3963.1, 23], [2434.5, 3966.6, 2485.4, 3953.6, 21], [2389.2, 3991.6, 2431.2, 3980.4, 17], [2432.2, 3984.6, 2473.6, 3973.4, 17]];
const LINES = BAYS.flatMap(([ax, az, bx, bz, n], row) => {
  const long = Math.hypot(bx - ax, bz - az), deep = row < 2 ? 4.9 : -4.9, dx = (-(bz - az) / long) * deep, dz = ((bx - ax) / long) * deep;
  return strip('white', [ax, az, ax + dx, az + dz, bx + dx, bz + dz, bx, bz], { rows: n, fill: 0.04, walls: 0.03 });
});
/** The cars on it, for features/roof-cars.js: a point on the deck, the way they stand, and the middle of each, in metres, x east, y north. */
export const DECK_CARS = [{ on: [2432, -3972], way: [0.25, -0.97], cars: [
  [2379.6, 3979.3], [2382, 3978.5], [2384.4, 3978], [2388.8, 3977.3], [2392.9, 3976], [2398.2, 3974.4], [2403.9, 3972.8], [2406.3, 3972.2], [2419.8, 3968.5],
  [2394.2, 3987.2], [2396.5, 3986.7], [2398.9, 3986], [2411.8, 3982.3], [2415.5, 3981.3], [2418, 3980.9],
  [2436.1, 3968.9], [2438.4, 3968.3], [2440.6, 3968.1], [2445.2, 3966.9], [2451.8, 3964.8], [2456.1, 3963.5], [2458.5, 3963], [2464.6, 3961.7], [2473.4, 3959.4], [2475.6, 3959], [2482.2, 3956.7],
  [2437.3, 3980.8], [2445.6, 3978.8], [2455.9, 3976], [2458, 3975.5], [2460.1, 3974.9], [2462.5, 3974.1], [2469, 3972], [2473.3, 3971], [2485.4, 3967.9],
].map(([x, z]) => [x, -z]) }];

const hall = (works, felt) => ({ style: INDUSTRY, walls: ['#d5d7d6'], roof: 'flat', felt, cap: '#8f9495', noPlant: 1, works });

export const LOOKS = {
  worksTeeth: { style: INDUSTRY, hall: 1, walls: ['#5a5552'], roof: 'flat', felt: '#98a3ab', cap: '#43454a', board: 0.9, works: [...TEETH, TEETH_END, ...SHOPS] },
  worksRidges: { style: MODERN, hall: 1, walls: ['#4a5054'], roof: 'flat', felt: '#d3d5d6', cap: '#d6d7d6', board: 0.7, works: LONG_RIDGES },
  worksDeck: { style: LAMELLA, blind: 1, street: 1, paved: 1, noPlant: 1, walls: ['#a5633f'], gable: '#a5633f', roof: 'flat', deck: ['#8f8f8d'], cap: '#b07a55', board: 0.9, works: LINES },
  worksHallGrey: hall(HALL_WEST, '#5b6062'),
  worksHallDark: hall(HALL_EAST, '#737a7c'),
};

// The homes at 2085 to 2158, 3335 to 3480: five wings to the west, whose top floor is three or four separate pieces along the north side, with walled terraces between and before them.
// Each: the north-east, north-west and south-west corner of the wing. The pieces: from and to along the wing, seen from the west.
const WINGS = [[2102.3, 3347.4, 2066.2, 3360, 2069.2, 3368.6], [2112.5, 3374.6, 2076.4, 3387.2, 2079.4, 3395.9], [2121.9, 3401, 2085.6, 3413.6, 2088.6, 3422.2], [2131.9, 3428.3, 2095.8, 3440.8, 2098.8, 3449.6], [2141.3, 3453.9, 2105.3, 3466.5, 2108.2, 3475.1]];
const PIECES = [[0.02, 0.19], [0.25, 0.63], [0.67, 0.79], [0.85, 0.995]], DEEP = 0.72, FLOOR = 3;
const homes = WINGS.map(([ex, ez, wx, wz, sx, sz], i) => {
  const at = (u, v) => [wx + (ex - wx) * u + (sx - wx) * v, -(wz + (ez - wz) * u + (sz - wz) * v)];
  LOOKS[`worksHome${i}`] = {
    style: LAMELLA, plain: 1, fresh: 1, walls: [WHITE], roof: 'flat', felt: '#8b8f90', cap: WHITE, board: 0.9, noPlant: 1,
    tower: PIECES.map(([a, b]) => ({ ring: [at(a, 0.03), at(a, DEEP), at(b, DEEP), at(b, 0.03)].flat(), h: 12.5 + FLOOR, wall: WHITE, cap: '#c3c7c9', noPlant: 1 })),
  };
  return [(ex + sx) / 2, (ez + sz) / 2, `worksHome${i}`, 125, 1];
});

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [2220.1, 3381.7, 'worksTeeth', 80], [2372.3, 3283.1, 'worksRidges', 75], [2432.3, 3973.8, 'worksDeck', 41, 1], [2800.8, 4017.8, 'worksHallGrey', 69], [2856.6, 4004.9, 'worksHallDark', 77], ...homes,
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'worksDeck') b.rc = undefined; // the asphalt of `deck` instead of the colour in the layer 'roofs'
  return n;
}
