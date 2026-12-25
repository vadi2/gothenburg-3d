// Backa on both sides of Litteraturgatan, z -3950 to -3450 (T72): Sagogången, the southern half of Backa Röd and the pairs of houses at Bällskär. Outlines and heights: pipeline/beyond_edge.py, the
// steps between the blocks of Sagogången pipeline/blocks/sagogangen.py. What the houses are made of: the city museum's Moderna Göteborg, volume 3, and the city's papers on Backa Röd. Roofs: its aerial
// photo of 2025. docs/reference/brunnsbo.md says what is measured and what is a guess.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const WHITE = '#e6e4de', SHADE = '#cfd2d1', SHEET = '#465059';
const NORTH = [0, 1], SOUTH = [0, -1], EAST = [1, 0], WEST = [-1, 0];
const NOWHERE = 99; // `balcony` only keeps the doors off the side `to`: the balconies themselves are in `dress`

/** Sagogången: two or three floors under hipped roofs of dark sheet, doors on one side, wide balconies on the sides `to`. The brick is a guess. */
const court = (x, z, ...to) => [x, z, { style: LAMELLA, walls: ['#86604e'], brick: 1, roof: 'hipped', wings: 1, pitch: 0.42, sheet: SHEET, eaves: 0.25, soffit: '#59463a', stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to: to[0] }, dress: { stacks: to.map((t) => ({ to: t, every: 13, w: 5.8, deep: 1.5, rail: '#6d5140', field: '#8d7a68' })) } }, 0, 0, SHEET];
/** One of the eight-sided huts between them, under a tent of orange-red sheet. */
const hut = (x, z) => [x, z, { style: WOOD, walls: ['#7d4a38'], brick: 0, plain: 1, stack: 0, roof: 'pyramidal', pitch: 0.75, sheet: '#b5513c', eaves: 0.3, soffit: WHITE }];

// Backa Röd: concrete panels, plastered since, under low hipped roofs of dark sheet. Doors on the north or the west, balconies towards the sun
const slab = (x, z, wall, to) => [x, z, { style: LAMELLA, walls: [wall], brick: 0, roof: 'hipped', pitch: 0.24, sheet: SHEET, eaves: 0.25, soffit: WHITE, stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to }, dress: { stacks: [{ to, every: 11, w: 3.4, deep: 1.3, field: SHADE }] } }, 0, 0, SHEET];
const S = [-0.42, -0.91], E = [0.91, -0.42], W = [-0.91, 0.42], PALE = '#d5d6cf', GREY = '#a9a59b';
/** Six floors of orange-red plaster under a grey roof, balconies at the corners. */
const POINT = { style: LAMELLA, walls: ['#b4573a'], brick: 0, roof: 'flat', felt: '#8f9495', cap: '#c9ccca', sober: 1, balcony: { cols: [WHITE], min: 6, every: 8, from: 1 } };
/** Three floors, white, two gables wide. */
const WHITES = { style: LAMELLA, walls: ['#e3e3de'], brick: 0, roof: 'gabled', wings: 1, pitch: 0.36, sheet: SHEET, eaves: 0.35, soffit: WHITE, stack: 0, sober: 1, balcony: { cols: [WHITE], min: 9, every: 9, from: 1 } };
const ROW = { style: LAMELLA, walls: ['#d9d7cf'], brick: 0, roof: 'gabled', pitch: 0.3, sheet: '#8b918f', eaves: 0.3, soffit: WHITE, stack: 0, sober: 1, lights: 0 };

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
]);

// Bällskär, 1973: two homes in each house, boards upright and light red, the ends of grey sand-lime brick, a wooden balcony over the garden, which red fences and a row of stores close.
const RED = ['#96503f', '#8d4a3b', '#9c5846'], BRICK = '#c9c5b9', G = [-0.16, -0.987];
const pair = (garden) => {
  const ends = [[-garden[1], garden[0]], [garden[1], -garden[0]]];
  return { style: WOOD, walls: RED, brick: 0, roof: 'flat', cap: '#d9dad6', noPlant: 1, stack: 0, balcony: { cols: ['#6b4a36'], from: NOWHERE, to: garden },
    dress: { stacks: [{ to: garden, every: 6.5, w: 2.4, deep: 1.2, rail: '#6b4a36' }, ...ends.map((to) => ({ to, panels: [{ from: 0, upto: 1, col: BRICK }] }))] } };
};
const STORE = { style: PLAIN, plain: 1, walls: RED, roof: 'flat', cap: '#d9dad6' };

export const LOOKS = { ...LISTED, backaPairSouth: pair(G), backaPairWest: pair([G[1], -G[0]]), backaStore: STORE };

export function settle(buildings) {
  let placed = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]);
    if (b.look || x < 860 || x > 1003 || z < -3920 || z > -3560 || b.r[0].length !== 8) continue;
    const r = b.r[0], u = [r[2] - r[0], r[3] - r[1]], v = [r[4] - r[2], r[5] - r[3]], a = Math.hypot(...u) / 10, c = Math.hypot(...v) / 10, long = a > c ? u : v;
    if (b.h > 50 && b.h < 62 && a * c > 120 && a * c < 170) { b.look = Math.abs(long[0]) > Math.abs(long[1]) ? 'backaPairSouth' : 'backaPairWest'; b.c = 'house'; }
    else if (b.h < 32 && (b.c === 'garages' || (b.c === 'shed' && a * c > 34 && a * c < 52))) b.look = 'backaStore';
    else continue;
    placed++;
  }
  return placed;
}
