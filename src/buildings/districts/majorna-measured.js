// Houses in Majorna and Kungsladugård that the map drew as one outline of one height, cut into their real parts (T39): the halls at Fiskhamnen, Hotell Kusten, Svaleboskogen's care home and
// a long house by the churchyard. Heights by the city's survey of the roofs, colours and solar cells by its aerial photo of 2025 (both CC0); the cuts are in pipeline/blocks/.
import { houseAt } from './settle.js';

/** On the market hall's roof: metres along it from its western corner, and across it towards the street. */
const spot = (u, v) => [-2366.3 + 0.878 * u + 0.479 * v, 898.6 - 0.479 * u + 0.878 * v].map((x) => Math.round(x * 10) / 10);
const cells = (rows, u0, v0, u1, v1) => ({ at: [...spot(u0, v0), ...spot(u1, v0), ...spot(u1, v1), ...spot(u0, v1)], skin: 'soot', walls: 0.14, rows, fill: 0.8 });
const block = (skin, walls, ...at) => ({ at, skin, walls });

/** Middle of the box round the house (x east, z south, metres), the colour of its roof, what lies on it, and where its floor lies over the game's sea, for houses on a slope. */
const HOUSES = [
  [-2593.7, 998.7, '#7c888e', [block('light', 0.9, -2607, 1000.5, -2586, 995, -2583, 1004.6, -2604.2, 1010.2)]], [-2562.9, 988, '#76838a'], [-2543, 984.2, '#76838a'], [-2524.4, 980.6, '#727f87'],
  [-2507.9, 973.4, '#dfe0d9'], [-2489.9, 968.6, '#8f9797'], [-2424.7, 930, '#7f8788'], [-2419.9, 941.4, '#626c75'],
  [-2327.7, 879.1, '#7e8b8f', [cells(4, 0.5, 0, 14, 6), cells(4, 1, 7, 14.8, 12.8), cells(4, 19, 0.8, 26.4, 6), cells(4, 29.2, 0, 38.4, 6), cells(4, 42, 0, 50.4, 6), cells(4, 53.2, 0, 61.6, 6), cells(4, 63.4, 0, 73.4, 6),
    ...[15.8, 29.8, 43.8, 57.8].map((u) => cells(4, u, 7, u + 13.2, 12.8)), cells(5, 32.4, 14, 42.4, 20.6),
    { at: [-2292.6, 871.4, -2285.4, 867.3, -2279.4, 877.8, -2286.6, 881.8], skin: 'soot', walls: 0.14, rows: 9, fill: 0.8 }]],
  [-2293.4, 858.1, '#dddccb', [{ at: [-2301.2, 855.9, -2291.3, 850.2, -2285.7, 860.1, -2295.6, 865.8], skin: 'link', walls: 0.3, rise: 2, hip: 0.5 }]],
  [-2920, 1505.7, '#dbe2e5', undefined, 4.5], [-2915.2, 1504.6, '#5d666d', undefined, 6.6],
  [-2667.4, 2943.5, '#4a5058', undefined, 28.1], [-2658.1, 2956.4, '#a9aba7', undefined, 28],
  [-2565.3, 3406.4, '#6f7b85', undefined, 45.1], [-2592.9, 3439.7, '#7b828a', undefined, 46],
  // the red brick office on Skärgårdsgatan: green copper on its north-western corner, white sheet on the rest, higher along the east
  [-2568.6, 1064.9, '#dcdeda', [block('copperPale', 0.08, -2604, 1048, -2577, 1040.2, -2573.2, 1050, -2586.2, 1054.6), block('copperPale', 0.08, -2603.8, 1048, -2586.4, 1054.8, -2581.8, 1063, -2591, 1069),
    block('white', 2.9, -2564.6, 1041.4, -2555.4, 1036, -2538.4, 1064, -2548.4, 1069), block('dull', 2.2, -2550.6, 1070.2, -2544.6, 1067.4, -2542.8, 1070.6, -2548.4, 1073.4),
    block('cream', 0.08, -2587.6, 1076, -2574.6, 1077, -2580, 1096, -2583, 1096.8), block('white', 1.8, -2585.2, 1088, -2578.6, 1084.6, -2575.6, 1090, -2582, 1095.6), block('cream', 0.08, -2572, 1088, -2566, 1076, -2561, 1072, -2555, 1080)]],
  // the tall house at Klippan: a dark roof, a pale strip along the south
  [-3475.6, 1896.6, '#3f4d56', [block('timber', 0.08, -3486, 1899, -3465, 1900, -3466.4, 1907.4, -3486.6, 1905.7), block('pale', 2.2, -3479.8, 1887.9, -3473.6, 1888.2, -3473.6, 1892.6, -3479.8, 1892.4),
    { at: [-3469.6, 1891, -3466.2, 1891, -3466.2, 1896.4, -3469.6, 1896.4], skin: 'soot', walls: 0.14, rows: 3, fill: 0.8 }]],
  // the preschool by Sandarna's care home: sedum, a sunken terrace with green ground, glass
  [-3500.9, 2390.9, '#6b4b39', [block('turf', 0.05, -3499, 2382.4, -3488.4, 2383.2, -3489.4, 2399.7, -3500.6, 2398.9), block('green', 0.5, -3487.9, 2383.4, -3474.6, 2384.4, -3475.8, 2400.7, -3488.9, 2399.8),
    ...[[-3495, 2386], [-3491.4, 2389.4], [-3495.6, 2395.6]].map(([x, z]) => block('timber', 0.5, x - 1.6, z - 0.6, x + 1.6, z - 0.6, x + 1.6, z + 0.6, x - 1.6, z + 0.6))]],
];

/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.filter((house) => house[4] !== undefined).map(([x, z, , , floor]) => [x, z, floor]);
export const LOOKS = {};

export function settle(buildings) {
  for (const b of buildings) {
    const house = houseAt(HOUSES, b.r[0]);
    if (!house) continue;
    const [, , roof, works, floor] = house;
    b.rc = roof;
    b.rs ??= 'flat';
    if (b.e) b.e = b.h; // a cut house: its height is that of the eaves
    if (works) b.works = works;
    if (floor !== undefined) { b.floor = floor; b.exact = 1; }
  }
}
