// Backa on both sides of Litteraturgatan, z -3950 to -3450 (T72): Sagogången, the southern half of Backa Röd and the pairs of houses at Bällskär. Outlines and heights: pipeline/beyond_edge.py, the
// steps between the blocks of Sagogången pipeline/blocks/sagogangen.py. What the houses are made of: the city museum's Moderna Göteborg, volume 3, and the city's papers on Backa Röd. Roofs: its aerial
// photo of 2025. docs/reference/brunnsbo.md says what is measured and what is a guess.
import { LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { DECKS } from '../../yards/far/backa.js';
import { settleVillas } from './brunnsbo-hills.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';

export const WHITE = '#e6e4de', SHADE = '#cfd2d1', SHEET = '#465059';
const NORTH = [0, 1], SOUTH = [0, -1], EAST = [1, 0], WEST = [-1, 0];
const NOWHERE = 99; // `balcony` only keeps the doors off the side `to`: the balconies themselves are in `dress`

/** Sagogången: two or three floors under hipped roofs of dark sheet, doors on one side, wide balconies on the sides `to`. The brick is a guess. */
const court = (x, z, ...to) => [x, z, { style: LAMELLA, walls: ['#86604e'], brick: 1, roof: 'hipped', wings: 1, pitch: 0.42, sheet: SHEET, eaves: 0.25, soffit: '#59463a', stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to: to[0] }, dress: { stacks: to.map((t) => ({ to: t, every: 13, w: 5.8, deep: 1.5, rail: '#6d5140', field: '#8d7a68' })) } }, 0, 0, SHEET];
/** One of the eight-sided huts between them, under a tent of orange-red sheet. */
const hut = (x, z) => [x, z, { style: WOOD, walls: ['#7d4a38'], brick: 0, plain: 1, stack: 0, roof: 'pyramidal', pitch: 0.75, sheet: '#b5513c', eaves: 0.3, soffit: WHITE }];

// Backa Röd: concrete panels, plastered since, under low hipped roofs of dark sheet. Doors on the north or the west, balconies towards the sun
export const slab = (x, z, wall, to) => [x, z, { style: LAMELLA, walls: [wall], brick: 0, roof: 'hipped', pitch: 0.24, sheet: SHEET, eaves: 0.25, soffit: WHITE, stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to }, dress: { stacks: [{ to, every: 11, w: 3.4, deep: 1.3, field: SHADE }] } }, 0, 0, SHEET];
// S, E, W: south, east and west as the streets of Backa Röd run, turned by 25 degrees
export const S = [-0.42, -0.91], E = [0.91, -0.42], W = [-0.91, 0.42], PALE = '#d5d6cf', GREY = '#a9a59b';
/** Six floors of orange-red plaster under a grey roof, balconies at the corners. */
export const POINT = { style: LAMELLA, walls: ['#cf7d4c'], brick: 0, roof: 'flat', felt: '#8f9495', cap: '#c9ccca', sober: 1, balcony: { cols: [WHITE], min: 6, every: 8, from: 1 } };
/** Three floors, white, two gables wide. */
export const WHITES = { style: LAMELLA, walls: ['#e3e3de'], brick: 0, roof: 'gabled', wings: 1, pitch: 0.36, sheet: SHEET, eaves: 0.35, soffit: WHITE, stack: 0, sober: 1, balcony: { cols: [WHITE], min: 9, every: 9, from: 1 } };
/** Twelve homes in two rows, the ridge along the row, pale sheet. */
export const ROW = { style: LAMELLA, walls: ['#d9d7cf'], brick: 0, roof: 'gabled', pitch: 0.3, sheet: '#8b918f', eaves: 0.3, soffit: WHITE, stack: 0, sober: 1, lights: 0 };
const ROW_AREA = [30, -3950, 110, -3860]; // x0, z0, x1, z1, m: every house in it is one of these

const CREAM = '#e6dcc4', TILES = '#d07a50', PLANTED = '#6d5d45';
/** The old school: pale plaster under tiles. */
export const PLASTER = { style: LAMELLA, walls: [CREAM], brick: 0, roof: 'gabled', wings: 1, pitch: 0.7, eaves: 0.4, soffit: WHITE, sober: 1 };
export const NURSERY = { style: LAMELLA, walls: ['#8b4c3a'], brick: 0, roof: 'gabled', pitch: 0.25, eaves: 0.6, soffit: WHITE, stack: 0, plain: 1 };
export const DECK = { style: PLAIN, plain: 1, walls: ['#a9aca9'], roof: 'flat', felt: '#a0a0a0', cap: '#c2c5c4', noPlant: 1 };

const { LOOKS: LISTED, named: HOUSES } = nameLooks('backa', [
  // round the north-western yard, whose doors and huts are on the inside, and the slabs along Litteraturgatan
  court(557.1, -3919.1, NORTH), court(584.9, -3910.3, NORTH), court(519.7, -3922, WEST, NORTH), court(496.4, -3853.8, WEST), court(483.7, -3814.8, WEST), court(499.9, -3881.8, WEST),
  court(474.1, -3722, WEST), court(479.6, -3764.8, WEST), court(475.7, -3672, WEST), court(476.9, -3629.8, WEST),
  // the three with a lawn in the middle
  court(574.8, -3879.9, SOUTH), court(546.4, -3889.2, SOUTH), court(529.5, -3862.1, EAST), court(530, -3829, NORTH), court(563.1, -3818.1, NORTH),
  court(520.8, -3774.5, EAST), court(517.1, -3737.8, NORTH), court(550.1, -3730.7, NORTH), court(556.4, -3787.7, SOUTH), court(545.8, -3699.2, SOUTH), court(516.9, -3680.7, EAST), court(514.9, -3644.9, NORTH), court(542.5, -3642.4, NORTH),
  // up the slope
  court(641.1, -3885.3, NORTH), court(671.6, -3867.8, NORTH, EAST), court(672.2, -3823.8, EAST), court(615.5, -3893.3, NORTH), court(629.4, -3833.6, WEST), court(630.6, -3800.1, WEST, SOUTH), court(604.1, -3855.5, SOUTH),
  court(533.3, -3591.6, EAST, SOUTH), court(524, -3547, EAST), court(483.9, -3545.1, WEST), court(501.6, -3501.3, WEST, SOUTH), court(556.1, -3508.8, SOUTH, EAST), court(479.9, -3586.8, WEST),
  hut(524.6, -3915.5), hut(597.9, -3878), hut(663.8, -3844.3), hut(503, -3809.9), hut(494.1, -3715.3), hut(502.2, -3619.2), hut(505.5, -3517.9), hut(541.5, -3509.9),

  slab(179, -3947, GREY, E), slab(198, -3910, PALE, S), slab(181, -3878, PALE, S), slab(140, -3869, GREY, E), slab(158, -3832, GREY, S), slab(199, -3797, GREY, S),
  slab(366, -3922, PALE, W), slab(322, -3919, PALE, S), slab(309, -3888, PALE, S), slab(327, -3847, PALE, E), slab(284, -3843, PALE, S), slab(269, -3812, PALE, S), slab(288, -3770, PALE, E), slab(245, -3768, PALE, S),
  [252, -3922, POINT, 0, 0, '#8f9495', 6], [212, -3844, POINT, 0, 0, '#8f9495', 6],
  [134, -3946, WHITES], [95, -3940, WHITES], [114, -3908, WHITES],

  // Skolörtsgatan's school: the first house, the second with its two wings, the way between them, the new wing, the hall, the store; and the nursery school south of them. The walls are guesses.
  [733.6, -3807.4, PLASTER, 0, 0, TILES], [731, -3774.2, PLASTER, 0, 0, TILES], [728.3, -3744.7, PLASTER, 0, 0, TILES],
  [737.9, -3752.3, { style: MODERN, walls: [WHITE], brick: 0, roof: 'flat', felt: '#c3cad0', cap: '#dfe3e5' }],
  [761.9, -3744.7, { style: MODERN, walls: [CREAM], brick: 0, roof: 'gabled', pitch: 0.14, eaves: 0.4, soffit: WHITE, stack: 0, sheet: PLANTED, span: 24 }],
  [759.1, -3821, { style: MODERN, walls: ['#8d5a45'], brick: 1, roof: 'flat', felt: '#4d5558', cap: '#6b7376' }],
  [712.3, -3713, { style: MODERN, walls: ['#7f8f8a'], brick: 0, roof: 'flat', felt: PLANTED, cap: '#c3c8c8' }],
  // homes under brown and red tiles by the wood north of it
  [740.3, -3867, { ...PLASTER, roof: 'hipped', pitch: 0.5 }, 0, 0, '#7d5f52'], [812, -3859.8, { ...PLASTER, roof: 'hipped', pitch: 0.5 }, 0, 0, '#8d6a58'],
  [731, -3929.2, { style: LAMELLA, walls: ['#8d5a45'], brick: 1, roof: 'flat', felt: '#a5675a', cap: WHITE }],
  // the nursery school by Backa Röd: two long houses of one floor under brown felt
  [32.9, -3853.8, NURSERY, 0, 0, '#8f6a5c'], [32.3, -3815, NURSERY, 0, 0, '#8f6a5c'],
  // the long low house east of Sagogången
  [654.6, -3706, NURSERY, 0, 0, '#7d6156'],
  // parking decks
  [510.6, -3456.1, DECK], [356.9, -3843.5, DECK],
]);

// Bällskär, 1973: two homes in each house, boards upright and light red, the ends of grey sand-lime brick, a wooden balcony over the garden, which red fences and a row of stores close.
const RED = ['#96503f', '#8d4a3b', '#9c5846'], BRICK = '#c9c5b9', G = [-0.16, -0.987];
const pair = (garden) => {
  const ends = [[-garden[1], garden[0]], [garden[1], -garden[0]]];
  return { style: WOOD, walls: RED, brick: 0, roof: 'flat', noPlant: 1, stack: 0, balcony: { cols: ['#6b4a36'], from: NOWHERE, to: garden },
    dress: { stacks: [{ to: garden, every: 6.5, w: 2.4, deep: 1.2, rail: '#6b4a36' }, ...ends.map((to) => ({ to, panels: [{ from: 0, upto: 1, col: BRICK }] }))] } };
};
export const STORE = { style: PLAIN, plain: 1, walls: RED, roof: 'flat' };

export const LOOKS = { ...LISTED, backaPairSouth: pair(G), backaPairWest: pair([G[1], -G[0]]), backaStore: STORE, backaRow: ROW };

// As ROOFS in brunnsbo-hills.js. The villas whose hipped roofs the map has right are not in it.
const ROOFS = [
  // west of Litteraturgatan, from the north
  [972, -3942, 'I D@-4.7:3.5'], [987, -3940, 'I d@-3.2:2.5'], [1002, -3934, 'I D@-4.7:3.5'], [16, -3774, ''], [35, -3782, 'W'], [63, -3750, 'U@0.4:3.5'], [70, -3800, 'V'], [79, -3777, 'u@0:4'], [97, -3757, 'W'],
  [17, -3689, 'UD@0:4.5'], [21, -3714, 'U@1.5:6'], [43, -3678, ''], [44, -3718, 'W'], [77, -3732, 'U@0.5:3.5'], [91, -3715, ''], [106, -3743, 'UD@0:3.5'], [110, -3692, 'UD@0:4'], [122, -3723, ''],
  [134, -3706, 'D@-2.5:3'], [191, -3678, ''], [211, -3683, ''], [236, -3687, 'V'], [258, -3684, 'V'], [282, -3678, 'V'], [7, -3638, 'U@0:3.5 D@-1.5:4'], [41, -3628, 'U@0:4'], [63, -3668, ''], [64, -3627, 'u@-0.5:5'],
  [86, -3662, ''], [88, -3618, 'u@0.2:4.5'], [111, -3607, 'u@-1.5:4.5'], [124, -3674, 'U@1:3.5'], [139, -3656, ''], [157, -3620, 'V'], [169, -3670, ''], [175, -3645, ''], [195, -3619, ''], [203, -3654, 'Hip'],
  [225, -3656, ''], [247, -3652, ''], [264, -3618, 'd@-1.5:5'], [271, -3642, 'W'], [292, -3608, 'u@-1:4'], [301, -3638, 'W'], [329, -3625, 'Hip'], [355, -3655, 'W'], [25, -3579, 'u@0:2.5'], [48, -3574, ''],
  [59, -3543, 'Hip', '-4.2:-0.6,-3.2:-0.6'], [84, -3580, 'u@-0.8:3'], [138, -3596, '', '-6.6:-3,-4.6:-1 2.2:6.4,-4.6:-1'], [158, -3569, 'U@-2.5:3'], [172, -3545, ''], [177, -3586, ''], [188, -3566, ''], [205, -3601, 'W'],
  [227, -3566, 'W'], [230, -3543, ''], [231, -3599, ''], [259, -3582, ''], [267, -3555, '', '-4.2:4.2,0.6:3.6 -4.2:4.2,-3.6:-0.6'], [287, -3575, ''], [313, -3598, 'W'], [344, -3576, 'Hip'], [369, -3582, '~0.15'],
  [374, -3550, 'Hip D@1:4.5'], [88, -3532, ''], [105, -3478, ''], [115, -3507, 'U@2.5:4.5'], [128, -3465, ''], [151, -3476, ''], [158, -3511, 'U@1.5:3'], [177, -3496, ''], [208, -3466, '', '-6.6:6.6,-3.9:-1'], [240, -3497, 'V'],
  [270, -3528, ''], [272, -3497, ''], [303, -3496, ''], [89, -3458, 'U@-1:4'], [168, -3460, ''], [356, -3456, ''],
  // south of Bällskär
  [820, -3552, 'U@1:4'], [884, -3536, '', '-7.6:7,-3.9:-1'], [985, -3542, ''], [804, -3493, 'U@0.5:4', '-6:-2.8,-3.6:-0.6 3.4:7.2,-3.6:-0.6'], [809, -3524, 'W'], [834, -3482, 'W', '1:11.6,-3.6:-0.8'], [844, -3511, 'W'],
  [868, -3468, 'W'], [908, -3498, 'W', '-6.4:3.6,0.1:2'], [913, -3528, 'W'], [934, -3482, ''], [948, -3515, 'V'], [958, -3476, 'u@0:2'], [978, -3507, 'V'], [980, -3471, ''], [1000, -3504, 'I'],
];
const LEVEL = [[328, -3484]]; // flat roofs

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

/** The parking decks: x, z and the height of the floor, m, as in the base map, for their cars stand on them; also for tests/solar-panels.mjs. */
export const floorsOf = (decks) => decks.map(({ ring, floor }) => [...boxMiddle(ring.flatMap(([x, z]) => [x * 10, -z * 10])), floor]);
export const FLOORS = floorsOf(DECKS);
/** Each deck stands with its floor at that height, whatever the ground does: so its roof is where its cars are. */
export function pinDecks(buildings, floors) {
  for (const place of floors) {
    const deck = buildings.find((b) => b.c === 'parking' && houseAt([place], b.r[0]));
    if (deck) Object.assign(deck, { floor: place[2], exact: 1 });
  }
}

/** Bällskär's pairs of houses, their stores and what is built on to them, told by their size: the name of the look, or undefined. */
function ballskarLook(b) {
  const r = b.r[0], [x, z] = boxMiddle(r);
  if (x < 860 || x > 1003 || z < -3920 || z > -3560) return undefined;
  const u = [r[2] - r[0], r[3] - r[1]], v = [r[4] - r[2], r[5] - r[3]], a = Math.hypot(...u) / 10, c = Math.hypot(...v) / 10, area = a * c, long = a > c ? u : v;
  if (r.length === 8 && b.h > 50 && b.h < 62 && area > 120 && area < 170) return Math.abs(long[0]) > Math.abs(long[1]) ? 'backaPairSouth' : 'backaPairWest';
  if (b.h < 32 && (b.c === 'garages' || ((!b.c || b.c === 'shed' || b.c === 'annexe') && area < 52))) return 'backaStore';
  return undefined;
}

export function settle(buildings) {
  let placed = settleHouses(buildings, HOUSES, LOOKS);
  pinDecks(buildings, FLOORS);
  for (const b of buildings) {
    if (b.look) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (b.c === 'house' && x > ROW_AREA[0] && x < ROW_AREA[2] && z > ROW_AREA[1] && z < ROW_AREA[3]) {
      Object.assign(b, { look: 'backaRow', gables: 'V' });
      placed++;
      continue;
    }
    const look = ballskarLook(b);
    if (!look) continue;
    b.look = look;
    if (look !== 'backaStore') b.c = 'house';
    placed++;
  }
  settleVillas(buildings, [0, -3950, 1003, -3450], ROOFS, LEVEL);
  return placed;
}
