// Houses in Majorna and Kungsladugård that the map drew as one outline of one height, cut into their real parts (T39): the halls at Fiskhamnen, Hotell Kusten, Svaleboskogen's care home and
// a long house by the churchyard; and a few beside them whose roofs were wrong. Heights by the city's survey of the roofs, colours and solar cells by its aerial photo of 2025 (both CC0); the cuts are in pipeline/blocks/.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { houseAt } from './settle.js';

/** On the market hall's roof: metres along it from its western corner, and across it towards the street. */
const spot = (u, v) => [-2366.3 + 0.878 * u + 0.479 * v, 898.6 - 0.479 * u + 0.878 * v].map((x) => Math.round(x * 10) / 10);
const cells = (rows, u0, v0, u1, v1) => ({ at: [...spot(u0, v0), ...spot(u1, v0), ...spot(u1, v1), ...spot(u0, v1)], skin: 'soot', walls: 0.14, rows, fill: 0.8 });
const block = (skin, walls, ...at) => ({ at, skin, walls });

/** Solar cells laid flat on a roof. */
const solar = (rows, ...at) => ({ at, skin: 'soot', walls: 0.14, rows, fill: 0.8 });
const CARE_FLOOR = 22.8; // m over the game's sea: the ground north of Sandarna's care home

/** The rooms on the flat roof of Svaleboskogen's care home: where they stand from the aerial photo, their heights only guessed from their shadows. */
const CARE_ROOMS = [
  block('dark', 4.2, -2570.3, 3380.2, -2558.5, 3377.4, -2548.2, 3425.9, -2560, 3428.6),
  block('dark', 3, -2573, 3364, -2565.2, 3362.4, -2563.5, 3375.8, -2570.3, 3379.5),
  block('dark', 3, -2559.9, 3428.8, -2550.5, 3426.7, -2548, 3442, -2557, 3444),
];

/** The roof terrace at Chapmans torg: two low copper roofs, a brown field with round roof lights (here square), planters. Heights by the survey for the two, guesses for the rest. */
const square = (skin, walls, half) => ([x, z]) => block(skin, walls, x - half, z, x, z - half, x + half, z, x, z + half);
const TERRACE = [
  block('copper', 2.5, -2763.9, 1545.9, -2772.4, 1538.1, -2769.4, 1534.8, -2760.9, 1542.6), block('copper', 2.5, -2783.3, 1561.6, -2790.7, 1555.1, -2787.5, 1551.5, -2780.2, 1558),
  block('brown', 0.05, -2773, 1538.7, -2764.3, 1547, -2773.6, 1553.4, -2779.9, 1546), block('white', 0.5, -2780, 1545.9, -2773.7, 1553.3, -2773.5, 1553.2, -2779.8, 1545.7),
  ...[[-2772, 1541.2], [-2773.9, 1543.2], [-2771.8, 1543.2], [-2769.6, 1543.5], [-2775.8, 1544.8], [-2773.8, 1544.9], [-2771.7, 1545.1], [-2769.5, 1545.4], [-2767.3, 1545.6], [-2777.5, 1546.5], [-2775.8, 1546.7], [-2773.8, 1547], [-2771.8, 1547.2], [-2769.5, 1547.3],
    [-2775.8, 1548.7], [-2773.8, 1548.8], [-2771.8, 1549.1], [-2773.9, 1550.8]].map(square('white', 0.3, 0.75)),
  ...[[-2775.8, 1536.2], [-2777.4, 1537.9], [-2779, 1539.5], [-2780.5, 1541.2], [-2782, 1542.7], [-2766.1, 1552.2], [-2763.3, 1551.5], [-2761.5, 1549], [-2783.8, 1551.4], [-2781.5, 1553.6]].map(square('hedge', 0.7, 0.9)),
];

/** Henriksberg's roofs over the eaves: slopes along the street and the western side, the raised middle, the block that stands askew, a hood over the entrance, vents. How high they rise is judged from their shadows. */
const slope = (rise, ...at) => ({ at, skin: 'copper', walls: 0.1, rise, ridge: 1 });
const HENRIKSBERG = [
  slope(2.7, -1827, 846.7, -1795.6, 846.9, -1799, 842, -1824, 842), slope(2.7, -1832.6, 831.4, -1827, 846.7, -1824, 842, -1828.6, 831.2),
  block('copper', 2.8, -1828.6, 831.2, -1808.8, 831.6, -1808, 842, -1824, 842), block('copper', 1.6, -1808, 836.5, -1800.6, 838.6, -1799, 842, -1808, 842),
  block('copper', 3.1, -1807.8, 833.2, -1799.2, 829.2, -1796, 835.8, -1803.4, 838.4), { at: [-1810.2, 847.2, -1810.2, 844, -1806, 844, -1806, 847.2], skin: 'copper', walls: 1, rise: 0.6, hip: 0 },
  block('zinc', 3.5, -1819.4, 838.6, -1817, 838.6, -1817, 840, -1819.4, 840), block('zinc', 3.8, -1821.6, 834.6, -1820.8, 834.6, -1820.8, 837, -1821.6, 837),
];
/** Tables and benches on its terrace, as in the photo. */
const BENCHES = [[-1812.6, 821.4], [-1810.8, 821.4], [-1808.4, 821.4], [-1812.4, 824.8], [-1810.6, 824.8], [-1808.6, 825]].map(([x, z]) => block('pale', 0.75, x - 0.4, z - 1.2, x + 0.4, z - 1.2, x + 0.4, z + 1.2, x - 0.4, z + 1.2))
  .concat([[-1805.8, 821.5], [-1804.8, 823.6], [-1803.4, 826.4]].map(([x, z]) => block('pale', 0.75, x - 1.2, z + 0.3, x + 0.8, z - 1, x + 1.2, z - 0.3, x - 0.8, z + 1)));

/** Middle of the box round the house (x east, z south, metres), its look, the colour of its roof, what lies on it, and where its floor lies over the game's sea, for houses on a slope. */
const HOUSES = [
  [-2593.7, 998.7, 'fishTradeHall', '#7c888e', [block('dull', 0.9, -2607, 1000.5, -2586, 995, -2583, 1004.6, -2604.2, 1010.2)]], [-2562.9, 988, 'fishTradeHall', '#76838a'], [-2543, 984.2, 'fishTradeHall', '#76838a'], [-2524.4, 980.6, 'fishTradeHall', '#727f87'],
  [-2507.9, 973.4, 'fishTradeHall', '#dfe0d9'], [-2489.9, 968.6, 'fishTradeHall', '#8f9797'], [-2424.7, 930, 'fishTradeHall', '#7f8788'], [-2419.9, 941.4, 'fishTradeHall', '#626c75'],
  [-2327.7, 879.1, 'fishTradeHall', '#7e8b8f', [cells(4, 0.5, 0, 14, 6), cells(4, 1, 7, 14.8, 12.8), cells(4, 19, 0.8, 26.4, 6), cells(4, 29.2, 0, 38.4, 6), cells(4, 42, 0, 50.4, 6), cells(4, 53.2, 0, 61.6, 6), cells(4, 63.4, 0, 73.4, 6),
    ...[15.8, 29.8, 43.8, 57.8].map((u) => cells(4, u, 7, u + 13.2, 12.8)), cells(5, 31, 16.6, 37.4, 23.6),
    { at: [-2292.6, 871.4, -2285.4, 867.3, -2279.4, 877.8, -2286.6, 881.8], skin: 'soot', walls: 0.14, rows: 9, fill: 0.8 }]],
  [-2293.4, 858.1, 'fishTradeOffice', '#dddccb', [{ at: [-2301.2, 855.9, -2291.3, 850.2, -2285.7, 860.1, -2295.6, 865.8], skin: 'link', walls: 0.3, rise: 2, hip: 0.5 }]],
  [-2920, 1505.7, 'kustenHotel', '#dbe2e5', undefined, 4.5], [-2915.2, 1504.6, 'kustenHotel', '#5d666d', undefined, 6.6],
  [-2667.4, 2943.5, 'churchyardHouse', '#4a5058', undefined, 28.1], [-2658.1, 2956.4, 'churchyardHouse', '#a9aba7', undefined, 28],
  [-2565.3, 3406.4, 'svalebohus', '#6f7b85', CARE_ROOMS, 46.5], [-2592.9, 3439.7, 'svalebohus', '#6a5c52', undefined, 48.9],
  // the houses beside the hotel on Karl Johansgatan: orange tiles round a flat red middle, and two with green copper and many dormers
  [-2917.9, 1547.6, 'kustenCorner', '#c4794c'], [-2903.9, 1531, 'kustenCopper', '#a9c8b9'], [-2896, 1514.4, 'kustenCopperBrick', '#a9c8b9'],
  // the red brick office on Skärgårdsgatan: green copper on its north-western corner, white sheet on the rest, higher along the east
  [-2568.6, 1064.9, 'harbourBrick', '#dcdeda', [block('copperPale', 0.08, -2604, 1048, -2577, 1040.2, -2573.2, 1050, -2586.2, 1054.6), block('copperPale', 0.08, -2603.8, 1048, -2586.4, 1054.8, -2581.8, 1063, -2591, 1069),
    block('pale', 2.9, -2564.6, 1041.4, -2555.4, 1036, -2538.4, 1064, -2548.4, 1069), block('dull', 2.2, -2550.6, 1070.2, -2544.6, 1067.4, -2542.8, 1070.6, -2548.4, 1073.4),
    block('white', 1.8, -2585.6, 1088, -2579.8, 1084.8, -2576, 1091.4, -2581.8, 1094.6), block('cream', 0.08, -2575.4, 1092.6, -2556.4, 1081.6, -2561, 1073.6, -2580, 1084.6)]],
  // the preschool by Sandarna's care home: sedum, a terrace with green ground, grey sheet
  [-3500.9, 2390.9, undefined, '#7d6346', [block('turf', 0.05, -3499, 2382.4, -3488.4, 2383.2, -3489.4, 2399.7, -3500.6, 2398.9), block('dull', 0.05, -3487.9, 2383.4, -3474.6, 2384.4, -3475.8, 2400.7, -3488.9, 2399.8),
    ...[[-3495, 2386], [-3491.4, 2389.4], [-3495.6, 2395.6]].map(([x, z]) => block('timber', 0.5, x - 1.6, z - 0.6, x + 1.6, z - 0.6, x + 1.6, z + 0.6, x - 1.6, z + 0.6))]],
  // Sandarna's care home: dark felt with cells on two levels, a roof terrace with screens and planters, and the strip under sedum along the yard
  [-3545.7, 2366.7, 'sandarnaCare', '#858a90', [solar(4, -3549, 2358.5, -3525.3, 2379, -3521.5, 2375.6, -3545, 2354.6), solar(4, -3561.5, 2349.4, -3554, 2356, -3549.5, 2351.4, -3556.4, 2345.4), solar(2, -3564.7, 2353.5, -3569.6, 2367.5, -3564.2, 2368, -3562.8, 2353.5)], CARE_FLOOR],
  [-3571, 2375.4, 'sandarnaCare', '#858a90', [solar(7, -3577.3, 2378, -3583.2, 2395, -3571.8, 2399.2, -3564.8, 2381)], CARE_FLOOR],
  [-3538.6, 2374.4, 'sandarnaCare', '#a9a294', [
    block('white', 1.7, -3546.7, 2370.3, -3546.6, 2370.4, -3543.6, 2367.2, -3543.7, 2367.0), block('white', 1.7, -3542.4, 2374.2, -3542.3, 2374.3, -3539.3, 2371.1, -3539.5, 2371.0), block('white', 1.7, -3538.2, 2378.0, -3538.1, 2378.2, -3535.1, 2374.9, -3535.2, 2374.8), block('white', 1.7, -3534.0, 2381.9, -3533.9, 2382.0, -3530.9, 2378.7, -3531.0, 2378.6),
    block('hedge', 1, -3547.4, 2363.6, -3544.1, 2366.6, -3543.7, 2366.0, -3546.9, 2363.1), block('hedge', 1, -3543.2, 2367.4, -3539.9, 2370.4, -3539.4, 2369.9, -3542.7, 2366.9), block('hedge', 1, -3538.9, 2371.3, -3535.6, 2374.3, -3535.2, 2373.8, -3538.4, 2370.8), block('hedge', 1, -3534.7, 2375.2, -3531.4, 2378.1, -3531.0, 2377.6, -3534.2, 2374.7),
    block('white', 0.9, -3551.1, 2367.0, -3530.1, 2386.2, -3530.0, 2386.1, -3551.0, 2366.9)], CARE_FLOOR],
  [-3549.6, 2382.6, 'sandarnaCare', '#6d5238', undefined, 27.4],
  // the point houses at Chapmans torg, each with a part one floor higher, and the terrace behind the slab: district chapmans.js
  [-2875.4, 1562.8, 'chapmanPointHigh', undefined, undefined, 6.2], [-2882, 1569.1, 'chapmanPoint', undefined, undefined, 6.2],
  [-2847, 1521.4, 'chapmanPointHigh', undefined, undefined, 7.7], [-2854.7, 1526, 'chapmanPoint', undefined, undefined, 7.7], [-2825.6, 1490.2, 'chapmanPointHigh', undefined, undefined, 8.8], [-2834.8, 1492.7, 'chapmanPoint', undefined, undefined, 8.8],
  [-2772.9, 1547.4, 'chapmanTerrace', undefined, TERRACE, 10.9],
  // Henriksberg: green sheet over the street, the terrace, the front to the river
  [-1814.7, 833.6, 'henriksberg', '#a9c8b9', HENRIKSBERG, 12], [-1806.8, 826.2, 'henriksberg', '#b9ad9c', BENCHES, 12], [-1809, 829, 'henriksbergRiver', '#a9c8b9', undefined, 2],
];

/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.filter((house) => house[5] !== undefined).map(([x, z, , , , floor]) => [x, z, floor]);
/** Read off the aerial photo: the office's brick, the roofs. Not known: the other walls. They keep what the game gave the whole outline before it was cut, and the halls have plain pale ones with gates. */
export const LOOKS = {
  fishTradeHall: { style: INDUSTRY, walls: ['#cfcec8'], roof: 'flat', cap: '#e4e4df' }, fishTradeOffice: { style: LAMELLA, plain: 1, walls: ['#cfcdc4'], roof: 'flat', cap: '#dddccb' },
  harbourBrick: { style: LAMELLA, plain: 1, walls: ['#7d5a48'], brick: 1, roof: 'flat', cap: '#c9cbc7' },
  kustenHotel: { style: LAMELLA, plain: 1, walls: ['#80574a'], brick: 1, roof: 'flat', cap: '#dbe2e5' },
  kustenCorner: { style: LAMELLA, walls: ['#cdbb9a'], roof: 'hipped', tiles: 1, skirt: [3.2, 2.4, '#a8584a', 1], dormers: 0 },
  kustenCopper: { style: LAMELLA, walls: ['#cdbb9a'], roof: 'hipped', skirt: [3.6, 2.6, '#9fb3a8', 1], dormers: 1, cheeks: '#8fb0a1' },
  kustenCopperBrick: { style: LAMELLA, walls: ['#b89f68'], brick: 1, roof: 'hipped', skirt: [3.6, 2.6, '#b3b5aa', 1], dormers: 1, cheeks: '#8fb0a1' },
  sandarnaCare: { style: LAMELLA, plain: 1, walls: ['#e4e1d7'], roof: 'flat', cap: '#e6e5df' },
  svalebohus: { style: LAMELLA, plain: 1, walls: ['#b89f70'], brick: 1, roof: 'flat', cap: '#8f9292' },
  // its walls are not known: they stand in the slope
  chapmanTerrace: { style: LAMELLA, plain: 1, dress: { fronts: [{ parts: [{ from: 0, upto: 1, bare: 1 }] }] }, walls: ['#b9b5aa'], roof: 'flat', noPlant: 1, cap: '#e6e6e1', deck: ['#6f7070'] },
  // Mint-green render under flat roofs of pale green sheet; the front to the river is glazed (the city museum's programme): how the panes are cut is a guess.
  henriksberg: { style: LAMELLA, plain: 1, stack: 0, noPlant: 1, walls: ['#bfd3c1'], roof: 'flat', cap: '#a5c4b0' },
  henriksbergRiver: { style: LAMELLA, plain: 1, foot: [3.4, '#8f8d86'], stack: 0, noPlant: 1, walls: ['#bfd3c1'], roof: 'flat', cap: '#a5c4b0',
    dress: { fronts: [{ to: [0, 1], min: 15, parts: [{ from: 0, upto: 1, first: 1, bands: 1, every: 2.9, gap: 0.22, frame: '#56645e' }] }] } },
  churchyardHouse: { style: LAMELLA, plain: 1, walls: ['#dedad0'], roof: 'hipped', pitch: 0.5, cap: '#a9aba7' },
};

export function settle(buildings) {
  for (const b of buildings) {
    const house = houseAt(HOUSES, b.r[0]);
    if (!house) continue;
    const [, , look, roof, works, floor] = house;
    if (look) b.look = look;
    b.rc = roof;
    if (b.e) b.e = b.h; // a cut house: its height is that of the eaves
    if (works) b.works = works;
    if (floor !== undefined) { b.floor = floor; b.exact = 1; }
  }
}
