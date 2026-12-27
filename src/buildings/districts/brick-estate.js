// The brick houses under tiles round Stabbegatan, Träkilsgatan and Smörslottsgatan, 1953 to 1958 (T56): long, and bent with the streets, with gables at the ends and one ridge that turns with the house.
// "Sadeltak med rött taktegel", says the city museum, and so its photo from the air shows them. Outlines and steps in the eaves: base map of the city (ACROSS in pipeline/far_houses.py), colours of the tiles: photo of 2025.
// Sources: docs/reference/kalltorp.md, "Stabbetorget" and "The brick estate".
import { LAMELLA } from '../styles.js';

const YELLOW = ['#d9c58e', '#d6c087'], RED = ['#9c5a44'], RUST = ['#a9583f'], WINE = ['#8f4a3a'];
const SILVER = '#d9d6cc', WHITE = '#efeeea', CREAM = '#eceae4', SAND = '#e4e0d4', NAVY = '#46536a', COAL = '#3f4648', BOARD = '#5a4234';
/** `to`: the ways its balconies face, [east, north]; `turn`: where its ridge runs, metres east and north, and half the width of the house, if it is bent. */
const house = (walls, felt, rail, to, turn, more) => ({
  style: LAMELLA, walls, brick: 1, roof: 'gabled', tiles: 1, pitch: 0.42, felt, clay: [0.92, 1], lights: 0, ...(turn && { turn }),
  balcony: to.map((way) => ({ cols: [rail], every: 4, from: 1, min: 12, to: way })), ...more,
});
const W = [-1, 0], E = [1, 0], S = [0, -1], SW = [-0.6, -0.8], SSW = [-0.38, -0.92],
  /** Solar cells on the slope to the right (1) or left (-1) of a ridge from p to q, [east, north], each field from u0 to u1 metres along it: photo of 2025. */
  sunny = (...slopes) => ({ cells: slopes.flatMap(([p, q, side, ...fields]) => fields.map(([u0, u1]) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), [s, t] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], at = (u, v) => [p[0] + s * u + t * v * side, -(p[1] + t * u - s * v * side)], [a, b] = side > 0 ? [u0, u1] : [u1, u0];
    return { at: [at(a, 4.4), at(b, 4.4), at(b, 1), at(a, 1)], rows: 1, cols: Math.max(1, Math.round((u1 - u0) / 5)), fill: [1, 0.97] };
  })) });
const BROWN = '#84685b', ORANGE = '#c06a45', PEACH = '#c98a62', LOW = { balcony: [{ cols: [BOARD], every: 3, from: 0, min: 12, to: W }] };
const estate = (houses) => houses.map(([x, z, felt, to, turn, more]) => [x, z, house(YELLOW, felt, CREAM, to, turn, more)]);

/** A rendered stairwell across an inner corner that looks this way, in a colour of its own: which colours is a guess. */
const stair = (to, wall) => ({ to, wall, across: 5, frame: '#eceae4', stone: '#a9a59b', door: '#6b4a35' });

/** x, z of the middle, metres, and the look. */
export const HOUSES = [
  // Stabbegatan: the bow in the north, the rows below it, the ring round the wood
  [4830.1, -1176.8, house(RED, '#bf6e58', SILVER, [[-0.5, -0.86], W, S], [[4918.8, 1128], [4907.9, 1176], [4829.4, 1221], [4768.2, 1216.5], [4740.1, 1183.9], 5.96])],
  [4774, -1156.3, house(YELLOW, '#bf6e58', SILVER, [[0.67, -0.74]])], [4804, -1166.5, house(YELLOW, '#bf6e58', SILVER, [SSW])],
  [4864.5, -1140.6, house(YELLOW, '#c06c4e', SILVER, [SSW])], [4856, -1100.5, house(YELLOW, '#c06c4e', SILVER, [SSW])], [4844.4, -1062.7, house(YELLOW, '#bd6d58', SILVER, [SSW])],
  [4723.9, -1146.2, house(YELLOW, '#bb6a56', SILVER, [[0.9, -0.42]])], [4704, -1099, house(YELLOW, '#bb6a56', SILVER, [[0.9, -0.42]])],
  [4756, -1076.6, house(YELLOW, '#bd6c57', COAL, [SW, W], [[4779.4, 1045.6], [4736.2, 1078.8], [4746.4, 1110.6], 6])],
  [4877.9, -999.2, house(RUST, '#bc6450', NAVY, [], null, { balcony: { cols: [NAVY], every: 4, from: 1, min: 6, to: [-0.54, -0.84] } })], [4917.1, -1033.8, house(RUST, '#bc6450', NAVY, [W], [[4901, 1081.3], [4928.1, 1066.6], [4929.8, 1017.1], [4902.8, 984.4], 6])],
  // Lådspikaregatan, round its yard, and the two across the street
  [4733.1, -1028.2, house(YELLOW, '#b06a44', WHITE, [SW])], [4773.2, -985.1, house(YELLOW, '#b06a44', WHITE, [SW, [-0.87, 0.5]], [[4753.3, 1018.2], [4790.5, 989.2], [4768.2, 950.5], 5.95])],
  [4679.8, -953.7, house(YELLOW, '#a5685a', WHITE, [[-0.86, -0.5], [-0.93, 0.36], S], [[4692.9, 895.2], [4684.2, 897.3], [4653.4, 954.7], [4673.8, 1010.4], [4710.4, 997.1], 5.75], { stair: [stair([0.59, 0.81], '#b9725a'), stair([1, 0.08], '#93a7ae')] })],
  [4727.7, -905, house(YELLOW, '#b8694f', WHITE, [S, [0.9, -0.43]], [[4758.6, 927], [4739.5, 886.7], [4693, 895.3], 5.75], { stair: stair([-0.46, 0.89], '#d9c9a0') })],
  // East of Stabbetorget: new tiles in the south, the old brown ones in the north
  [4847.9, -880.8, house(RED, '#cf7a45', SAND, [E, [0.18, -0.98]], [[4823.1, 843], [4867.2, 851.1], [4856.2, 910.9], [4844.1, 919.4], 5.78])],
  [4822.8, -950.9, house(RED, '#a8624c', SAND, [[-0.57, -0.82]], [[4844.1, 919.4], [4806, 946], [4832.4, 983.8], 5.57])],
  // Round Träkilsgatan and Smörslottsgatan: all yellow brick, white balconies; brown tiles on some, orange ones that are new on the others
  ...estate([
    [5114.6, -1087.5, BROWN, [[0.3, -0.95], [0.8, -0.6]], [[5065.5, 1060.6], [5097.4, 1103.3], [5130.2, 1112.2], [5165.6, 1091], 5.75]], [5130.7, -1049.9, ORANGE, [[0.6, -0.8], [-0.73, -0.68]], [[5097.2, 1040.3], [5130.9, 1065.5], [5163.6, 1030.3], 5.64], sunny([[5097.2, 1040.3], [5130.9, 1065.5], 1, [7, 26], [28, 40]], [[5130.9, 1065.5], [5163.6, 1030.3], 1, [2.5, 15], [18, 41]])],
    [5075.8, -958, BROWN, [[-0.3, -0.95]]], [5037.1, -979.9, ORANGE, [[0.92, 0.38]], [[5030.3, 1000.2], [5044.3, 967.1], [5047.5, 966], 5.83]], [5039.5, -1017.4, ORANGE, [[0.9, -0.44]]], [5078, -1006, ORANGE, [[0.93, -0.36]]],
    [5184.1, -994.6, PEACH, [W, [-0.73, -0.68]], [[5173.1, 1020.1], [5193.5, 998], [5191.2, 965.8], 5.37], sunny([[5173.1, 1020.1], [5193.5, 998], 1, [4, 13], [15, 26]], [[5193.5, 998], [5191.2, 965.8], 1, [3, 14], [17, 25]], [[5193.5, 998], [5191.2, 965.8], -1, [1, 13.5], [14.5, 28]])], [5211.4, -1038, PEACH, [[-0.82, -0.57]]],
    [5228, -970.3, BROWN, [W], [[5214.4, 935.8], [5235.2, 951.7], [5239.1, 999.2], [5234, 1006.3], 5.62]], [5184.1, -927, BROWN, [[-0.3, -0.95], [0.6, -0.8]], [[5152.4, 933], [5193.2, 919.9], [5214.4, 935.8], 5.72]],
    [5057.2, -906.1, ORANGE, [S, [0.73, -0.68]], [[5091.2, 913.4], [5041.9, 912.1], [5026.7, 895.8], 5.95]], [5017, -845.7, ORANGE, [E], [[5026.7, 895.8], [5011.4, 879.4], [5013.5, 791.8], 6]],
    [5180.5, -875.4, ORANGE, [[-0.35, -0.94], [-0.94, -0.33]], [[5143.9, 896.3], [5206.3, 872.6], [5213.6, 850.8], 6]], [5164.9, -826.2, ORANGE, [S, W], [[5195.6, 819], [5142, 814.9], [5139.8, 844.2], 5.84], sunny([[5195.6, 819], [5142, 814.9], -1, [3, 29], [31, 46]], [[5142, 814.9], [5139.8, 844.2], -1, [2, 28]], [[5142, 814.9], [5139.8, 844.2], 1, [7, 27.5]])],
    [5179.6, -778, ORANGE, [[0.2, -0.98]]], [5148.6, -773.1, ORANGE, [[0.2, -0.98]]], [5179, -734.8, BROWN, [[0.35, -0.94]]], [5149.3, -724.8, BROWN, [[0.35, -0.94]]],
    [5179.7, -693.2, BROWN, [[0.5, -0.87]]], [5147.5, -675.2, BROWN, [[0.5, -0.87]]], [5052, -741, BROWN, [W]], [5106.7, -683.4, BROWN, [[-0.94, -0.34]]], [5072.4, -706.1, BROWN, [[0.16, -0.98]]],
    [5229.7, -733.8, ORANGE, [E]], [5225.5, -790.5, ORANGE, [E], [[5229.2, 749.2], [5229, 804.4], [5220.2, 830.8], 5.98]],
  ]),
  // At Trätorget: balconies of dark boards on the long houses, red brick round a corner
  [5055, -829.9, house(YELLOW, ORANGE, BOARD, [W], null, LOW)], [5099.3, -844.45, house(YELLOW, ORANGE, BOARD, [W], null, LOW)],
  [5003.6, -724.2, house(WINE, ORANGE, '#e6e2d6', [E, [0.2, -0.98]], [[4995.3, 689.5], [4988.5, 747.6], [5024.1, 754.1], 5.76])],
  [5020.7, -644.7, house(WINE, ORANGE, '#e6e2d6', [[0.92, 0.4], [0.5, -0.87]], [[5039.3, 678.9], [5007.2, 660.6], [5032.5, 608], 6.06])],
];
