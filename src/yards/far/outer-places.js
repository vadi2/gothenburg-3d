// Places in and round Selma Lagerlöfs torg, Exportgatan and eastern Gamlestaden that the game had as lawn or bare asphalt: two car parks, a playground, tennis courts, a yard, the lorries' new ground, the end of a quay.
// Traced on the city's aerial photo of 2025 (CC0); how high things are, and what one plays on, is a guess (T74). m, x east and z south; src/yards/far.js says what is read here. docs/reference/exportgatan.md, selma.md, gamlestaden-north.md.
import { disc } from '../brunnsbo-towers.js';
import { tennis, WHITE } from '../court-lines.js';
import { between, wall } from '../full-yards.js';
import { bench, boards, round, table } from '../yard-things.js';

const SAND = '#c9b08c', PINK = '#a08c84', FRESH = '#55585c', RED = '#8a4a40', WOOD = '#a88a63', POST = '#8b9095', WIRE = '#8f9496', PALE = '#d8d8d0';

/** A lamp on its mast. */
const lamp = (x, z) => [[x, z, 0.14, 0.14, 5, 0, POST], [x, z, 0.7, 0.3, 0.12, 0, POST, 5]];
/** A white arrow on the ground, `long` m, from its foot towards `turn`. */
const arrow = (x, z, turn, long = 5) => {
  const a = (turn * Math.PI) / 180, at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
  return [WHITE, [at(0, -0.1), at(long - 1.6, -0.1), at(long - 1.6, -0.35), at(long, 0), at(long - 1.6, 0.35), at(long - 1.6, 0.1), at(0, 0.1)]];
};

/** The car park by the new houses in Gamlestaden: its western edge from the north, then its eastern one. */
const PARK_WEST = [[2971.5, -3033], [2969.5, -3018], [2966, -3000], [2962, -2970], [2960, -2950]], PARK_EAST = [[2978, -3040], [2984, -3039], [2987, -3030], [2986, -3020], [2981.5, -3000], [2977.5, -2970], [2975, -2957]];
const PARK = [...PARK_WEST, [2967, -2950], [2968.5, -2957], ...[...PARK_EAST].reverse(), [2977.5, -3033]];
/** The two tennis courts by the towers: the fence round them, and what divides them. */
const TENNIS = [[1101.5, -4972.5], [1119.5, -4968], [1101, -4898], [1083.5, -4902.5]], BETWEEN = [[1092, -4937.5], [1110, -4933]];
/** The new ground for lorries by Exportgatan. */
const LORRIES_GROUND = [[1687, -4147], [1728.5, -4146], [1728, -4133], [1734, -4121], [1732, -4100], [1700, -4105], [1682, -4108]];

/** One would else walk across the car park. */
export const PATHLESS = [PARK], WALKLESS = [PARK];
export const HEDGES = [PARK_WEST.slice(1, 4).map(([x, z]) => [x - 0.9, z]), PARK_EAST.slice(3, 6).map(([x, z]) => [x + 0.9, z])];

export const YARDS = [
  [PARK],
  // The playground's asphalt, and the path along it
  [[[2943, -2920], [2963, -2922], [2960, -2900], [2956, -2880], [2944, -2882]]],
  // Before the offices by the wood
  [[[1022, -4455], [1026, -4456], [1040, -4451], [1061, -4443], [1062, -4430], [1057, -4415], [1054, -4404], [1046, -4405.6], [1034, -4416], [1025.4, -4428], [1022, -4437]]],
  // Seams, 5 and 6 m wide, where the asphalt of one file ended before that of the next began and scrub grew: along z -4443, along x 1997, and north of the great hall at (2310, -4440)
  ...[[1517.5, 1523.5], [1529, 1534], [1543.5, 1570.5], [1575.5, 1591.5], [1603.5, 1766], [1812, 1867], [1890, 1895], [1911.5, 1940.5], [1967.5, 1981.5]].map(([x0, x1]) => [[[x0, -4445], [x1, -4445], [x1, -4440], [x0, -4440]]]),
  [[[1994, -4800], [2000, -4800], [2000, -4440], [1994, -4440]]], [[[2264, -4505], [2343, -4505], [2348, -4498], [2264, -4500]]],
  // The northern end of the quay
  [[[1994, -4985], [1990, -5011], [2000, -5012.6], [2000.4, -5019], [2009, -5019], [2017, -4985]]],
];

export const COURTS = [
  [SAND, [[2946, -2909.5], [2958.6, -2910.6], [2959, -2902.6], [2947, -2902]]], [SAND, [[2945, -2893], [2952.6, -2893], [2953, -2884], [2946, -2883.6]]],
  [PINK, [[2930, -2915], [2935, -2914.6], [2935, -2888], [2931, -2887]]], [SAND, disc(3015.6, -2905.6, 6)],
  ['#64676a', TENNIS],
  // The worn yard south of Selma Lagerlöfs torg, and the dry grass between the works
  ['#827e76', [[1471, -4805], [1499, -4806], [1501.6, -4785], [1500, -4750], [1498, -4723], [1470, -4722]]],
  [FRESH, LORRIES_GROUND],
];
export const MEADOWS = [[[1574, -4363], [1579, -4398], [1628, -4392], [1629, -4358]], [[1981, -5040], [2000, -5040], [1999, -5020], [1989, -5011], [1993, -4985], [1987, -4985]]];

export const LINES = [
  ...tennis([[1104, -4965.5], [1099, -4942], [1116, -4963]]), ...tennis([[1094.6, -4930], [1088.8, -4907], [1105.4, -4927.6]]),
  ['#77705a', [[1480, -4783], [1489, -4785], [1492, -4770], [1489, -4756], [1481, -4757], [1478.6, -4770]]], // what nobody drives on, in the middle of the yard
  // The lorries' ground: six lanes in from the north, and out along the south
  ...[[1695.4, -4142], [1700.6, -4141.2], [1706, -4140.2], [1711.6, -4139.4], [1716.6, -4138.4], [1723.4, -4132.4, 84]].map(([x, z, turn = -96]) => arrow(x, z, turn)), arrow(1693, -4113, -9), arrow(1710, -4110, -9),
];

/** As ROWS in far-yards-plan.js. */
export const ROWS = [
  [2973.2, -3022, 2964.7, -2972, 20, -9.6, 5], [2982.8, -3018, 2974.8, -2971, 19, -9.6, 5],
  [1025.6, -4450, 1025, -4437.5, 6, -3, 15], [1028.4, -4430.6, 1043.6, -4409.4, 11, 35.5, 50], [1035.6, -4451.4, 1050, -4446, 7, 69, 10], [1037.5, -4438.5, 1056, -4431.5, 9, 69, 10], [1041.4, -4431.6, 1054.2, -4426.8, 6, 69, 20],
  [1993.6, -5009, 1997.4, -4973, 15, -6, 45], [2005, -5001, 2012, -4973, 12, -14, 45],
];

export const BLOCKS = [
  // The car park in Gamlestaden: its lamps, and the shelter at its entrance
  ...[[2969, -3013], [2986.6, -3012], [2982, -2986], [2979.4, -2975]].flatMap(([x, z]) => lamp(x, z)), [2981, -3036.6, 5, 3.4, 0.2, 8, '#5a5f62', 2.3], ...[[2979, -3035.4], [2979.4, -3038.2], [2982.6, -3035], [2983, -3037.8]].map(([x, z]) => [x, z, 0.12, 0.12, 2.3, 8, POST]),
  // The playground
  ...[[2947.6, -2920.6, 0], [2951, -2920.6, 0], [2954.4, -2920.6, 0], [2948, -2899, 0], [2956.8, -2894, 90]].flatMap(([x, z, turn]) => bench(x, z, turn, RED)), ...boards(WOOD, 0.3, 0.15, [[2945, -2893.1], [2952.7, -2893.1], [2953.1, -2883.9], [2946, -2883.5], [2945, -2893.1]]),
  // Tennis: the fence, 3 m, the nets, and the benches
  ...wall([...TENNIS, TENNIS[0]], 3, 0.05, WIRE), ...wall(BETWEEN, 3, 0.05, WIRE), ...[[[1095.6, -4955], [1113, -4951]], [[1086.4, -4920], [1102.6, -4916.4]]].flatMap((net) => wall(net.map(([x, z], i) => [x + (i ? -2.4 : 2.4), z]), 0.95, 0.04, '#3c4442')),
  ...bench(1114.8, -4952, 105, RED), ...bench(1105, -4914.6, 105, RED),
  // The round pavilion in the courtyard at Selma Lagerlöfs torg, a shed, and two tables
  ...round(1603.5, -4861.5, 4.6, 2.5, '#b9a68c'), ...round(1603.5, -4861.5, 5.1, 0.3, PALE).map((b) => [...b, 2.5]), [1594, -4865, 4, 4, 2.4, 10, '#4a4e50'], ...table(1580.5, -4868.5, 10, WOOD), ...table(1628, -4877, 10, WOOD),
  // The worn yard: its green shed
  [1482, -4796, 7.8, 2.8, 2.5, 50, '#56705c'], [1482, -4796, 8.2, 3.2, 0.12, 50, '#45594b', 2.5],
  // The lorries' ground: pale rings of concrete between the lanes and thin posts, whatever they are for; the island; the long box by the western edge; the eastern fence
  ...[[1696, -4132.5, 1712.4, -4129.6], [1695.2, -4127, 1711.4, -4124.2], [1694, -4119.6, 1710.2, -4117]].flatMap((line) => between(...line, 4)).flatMap(([x, z]) => round(x, z, 0.8, 1, PALE)),
  ...between(1694.4, -4123.2, 1710.8, -4120.4, 4).map(([x, z]) => [x, z, 0.25, 0.25, 2.6, 0, PALE]), ...between(1695.4, -4134.2, 1711.8, -4131.4, 4).map(([x, z]) => [x, z, 0.1, 0.1, 2.6, 0, POST]),
  ...boards(PALE, 0.14, 0.15, [[1720.2, -4139], [1716.4, -4117.4], [1717.2, -4117.2], [1721, -4138.8], [1720.2, -4139]]), [1688.4, -4140.4, 6.8, 2.3, 2.4, 82, '#d9d6c4'], ...wall([[1728, -4146], [1728.4, -4133], [1734.4, -4121], [1732.4, -4100]], 2, 0.05, WIRE),
  // South of it, round the floors of the works that is gone: a fence one can't see through, and beams in red lead
  ...wall([[1404.6, -4001.6], [1425.6, -4078.6], [1453, -4074]], 2, 0.1, '#3f4447'), ...[0, 1, 2].map((k) => [1369.6, -4011.6 + k * 1.5, 6, 0.5, 0.5, -6, '#b9692f']),
  // The quay: the white van behind the hall, and the red trailer
  [2018.5, -4943, 8, 2.4, 2.4, -76, '#8c3a30', 0.9], [2018.5, -4943, 7, 1.9, 0.9, -76, '#33363a'],
];

/** The van by the scrub. */
export const KERBS = [[1981.6, -5003, 1981, -4997, 1, 100]];

export const PLAY = [
  ['tower', 2950.4, -2906.4, 0.3, 0.5, 1], ['nest', 2955.6, -2906.2, 1.2, 0.5, 0], ['swings', 2949, -2888.4, 0.1, 0.5, 2], ['pyramid', 3015.6, -2905.6, 0.4, 0.5, 1], ['rocker', 2932.6, -2908, 0.4, 0.5, 0], ['rocker', 2932.8, -2896, 1.4, 0.5, 2],
];

/** Brush cut down on the dry grass, and stones along the worn yard. */
export const HEAPS = [
  [1584.6, -4394.6, 3.6, 2.2, 1.3, 10, ['#6b5d48', '#5b4f3e']], [1622, -4373.6, 2.8, 2, 1.1, 60, ['#6b5d48', '#5b4f3e']],
  ...between(1502.6, -4798, 1501.6, -4756, 6).map(([x, z], k) => [x, z, 2.4, 1.1, 0.5 + 0.2 * (k % 3), 88, ['#a5a29b', '#8d8a84']]),
];

/** Brush in a belt `wide` m across along a line: rows of bushes 4 m apart, each a little out of its row, 3 to 5 m high. */
const belt = (wide, line) => line.slice(1).flatMap(([x1, z1], i) => {
  const [x0, z0] = line[i], l = Math.hypot(x1 - x0, z1 - z0), rows = Math.round(wide / 4), c = (x1 - x0) / l, s = (z1 - z0) / l;
  return Array.from({ length: Math.round(l / 4) * rows }, (_, n) => {
    const luck = (k) => (((n + 7 * i) * k) % 1) - 0.5, u = (Math.floor(n / rows) + 0.5) * 4 + 1.6 * luck(0.618), v = ((n % rows) + 0.5) * 4 - wide / 2 + 1.6 * luck(0.382);
    return [x0 + u * c - v * s, z0 + u * s + v * c, 4 + 2 * luck(0.755)];
  });
});
/** The brush between the motorway and the cycle path at (1275, -3740), and that between the railway and the yards beside it: the ground there is a wood's, and hardly a tree grew on it. */
export const BUSHES = [
  ...belt(12, [[1313, -3970], [1306, -3920], [1300, -3870], [1293, -3835], [1284, -3800], [1276, -3750], [1266, -3700], [1257, -3650], [1246, -3590], [1239, -3540], [1231, -3495], [1221, -3450]]),
  ...belt(9, [[1318, -3760], [1313, -3725], [1311, -3675]]), ...belt(8, [[1308, -3655], [1299, -3590], [1291, -3540], [1283, -3500]]),
];
