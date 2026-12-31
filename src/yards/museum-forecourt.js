// The garden before the maritime museum at Stigbergstorget (T39): gravel from the street to the door, lawns, beds, benches and the sculpture of 2022. Read off the city's aerial photos of 2025 (CC0), to
// about half a metre, and photo [sjofart-front] in docs/reference/squares-and-gardens-from-above.md. features/pitches.js lays the ground, features/museum-forecourt.js builds and plants the rest.
// Metres, x east and z south. The rings that touch the house run in under it.
import { bedRows } from './bed-rows.js';

/** All of it, from the house to the street: nothing is planted or set out here by chance. */
export const MUSEUM_GARDEN = [[-2082, 923], [-2079, 921.2], [-2024.5, 890.5], [-2013, 890], [-2012.6, 928], [-2018, 932.8], [-2027.2, 939.4], [-2036, 943.6], [-2045.5, 948.6], [-2053.5, 953], [-2056, 949.5], [-2070.5, 937], [-2080, 928.7]];
const FUNNEL = [[-2050, 935.2], [-2046.9, 934], [-2044.2, 936.7], [-2040, 939.6], [-2035.5, 940.8], [-2030.5, 940.7], [-2027.2, 939.4], [-2036, 943.6], [-2045.5, 948.6], [-2053.5, 953], [-2056, 949.5], [-2070.5, 937], [-2080, 928.7], [-2082, 923], [-2079, 921], [-2075.8, 921.6], [-2075.7, 929], [-2073.2, 930.2], [-2064, 937.7], [-2054, 946], [-2049.6, 949.4], [-2049.5, 939]];
const ARMS = [[-2071, 914], [-2046.2, 903], [-2045.6, 908], [-2045.7, 911.5], [-2047, 915.5], [-2049, 919.5], [-2052, 922.6], [-2059.7, 921.2], [-2064.5, 920.6], [-2067.2, 919.3], [-2068, 917.4], [-2071.5, 919.2]]; // either side of the door
const WALK = [[-2064, 911], [-2062, 914.2], [-2060, 917.2], [-2059.9, 920], [-2050, 935.2], [-2046.9, 934], [-2053.7, 920.2], [-2056.2, 916.2], [-2054.8, 913.7], [-2054.5, 906.5]];
const HALF_ROUND = [[-2067.5, 914], [-2065.8, 916.5], [-2064, 917.7], [-2062, 918.3], [-2059.9, 918.4], [-2060, 917.2], [-2063, 911]];
const SLABS = [[-2022.6, 926], [-2018.4, 926.7], [-2017.6, 933.6], [-2022.2, 937]];
const SETTS = [[-2050.1, 940.6], [-2048.2, 940.6], [-2048.2, 949], [-2049.7, 949.2]]; // under the benches

const DOOR_BED = [[-2054.5, 909.4], [-2052.7, 909.7], [-2052, 912.5], [-2052, 916], [-2053.4, 919.8], [-2056, 916.2], [-2054.8, 914.2]];
const WALK_BED = [[-2052.2, 923.4], [-2049.2, 920.2], [-2048.4, 925], [-2049.5, 927.6]];
const BENCH_BED = [[-2054, 946], [-2052, 941.5], [-2050.1, 939.6], [-2050.1, 949]];
const ISLAND = [[-2045.2, 948.2], [-2045, 945.5], [-2043.2, 943.5], [-2040, 944], [-2038.6, 945], [-2041.5, 946.6]];
const SEAT_BED = [[-2070.9, 919.5], [-2068.2, 918.2], [-2067.4, 919.7], [-2064.5, 921.2], [-2059.6, 921.8], [-2058.8, 922.8], [-2061, 923.3], [-2064, 922.4], [-2070, 921.5]];
const HEDGE_END = [[-2073.9, 923.6], [-2070, 921.5], [-2071.4, 924.4], [-2072.8, 927.8], [-2074.8, 927.2]];
const BEDS = [DOOR_BED, WALK_BED, BENCH_BED, ISLAND, SEAT_BED, HEDGE_END];

/** The lawn, then what lies on it, for BESIDE. The gravel goes on under the beds: where it lies, the narrow paths of the map end (yards/laid-ground.js). */
export const MUSEUM_GROUND = [
  ['museumlawn', MUSEUM_GARDEN], ['museumgravel', FUNNEL], ['museumgravel', ARMS], ['museumwalk', WALK], ['museumwalk', HALF_ROUND], ['museumslab', SLABS], ['cobbles', SETTS],
  ...BEDS.map((ring) => ['trodden', ring]),
  ['yardstone', [[-2043, 866], [-2036, 860], [-2027.6, 857], [-2019.4, 870], [-2019.2, 875], [-2025, 877.5], [-2025, 888.6], [-2034, 893]]], // where the staff park, east of the house
];

/** Two low curved steps of granite in the slope of the eastern lawn, and the seat round the place by the door: lines, how wide and how high. How high is a guess. */
export const CURBS = [
  { line: [[-2033.8, 905], [-2033.6, 908.4], [-2033, 911.7], [-2031.3, 917.5], [-2029.8, 920.2], [-2028, 922.5], [-2026, 924.3], [-2023.8, 925.4], [-2018.7, 926.7]], wide: 0.55, high: 0.22 },
  { line: [[-2029.8, 903], [-2029.7, 906.5], [-2029.2, 910], [-2028, 915], [-2025.5, 918.8], [-2023.2, 920.8], [-2020.5, 922.3]], wide: 0.55, high: 0.22 },
  { line: [[-2067.5, 918.9], [-2066, 920], [-2064.4, 920.8], [-2062, 921.2], [-2059.9, 921.4]], wide: 0.6, high: 0.45 },
];
/** x, z on a line from north to south; the middle one has a back. */
export const BENCHES = [[-2048.9, 943.3], [-2049, 946, true], [-2049.2, 948.1]];
export const SCULPTURE = [-2044, 921];

const row = ([ax, az], [bx, bz], kind, wide, h) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: 0.5 });
export const MUSEUM_HEDGES = [row([-2073.2, 929], [-2063.8, 936.6], 'hedge', 1.7, 1.1)];
export const MUSEUM_SHRUBS = bedRows(BEDS).map(([x, z, dx, dz, len], i) => ({ x, z, rot: Math.atan2(dx, dz), len, wide: 1.1, h: 0.45 + 0.4 * ((i * 0.618) % 1), kind: 'shrubs', luck: (i * 0.382) % 1 }));
