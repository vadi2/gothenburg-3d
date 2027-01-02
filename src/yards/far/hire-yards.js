// Three yards of hired machines and of pipes along the river north of Marieholm that lay empty: behind the hire firm's hall, (1700, -3190), round the lorries on the next plot, (1800, -3420), and the one by the wood, (2530, -4630).
// What stands where, and its colours, off the city's aerial photo of 2025 (CC0); how high things are, and what the machines look like, is a guess (T74). m, x east and z south; src/yards/far.js says what is read here. docs/reference/marieholm.md.
import { beam, between, skip, wall } from '../full-yards.js';
import { stack } from '../stacks.js';

const EARTH = '#9b8f83', GREY = '#7d7972', SAND = '#a89d8a', PINK = '#a08c84';
const YELLOW = '#d9a92e', ORANGE = '#c8662c', RED = '#a8382f', BLUE = '#2f5f98', STEEL = '#8b9095', DARK = '#3a3d40', WHITE = '#dfe1df', TEAL = '#3f8584', WIRE = '#8f9496';
const PLANKS = ['#a98d66', '#94795a', '#b89c74'], PIPES = ['#8f9498', '#7c8185', '#a3a8ab'], CAPS = ['#c9a53c', '#a98f4a', '#8f9498'], PACKS = ['#d7d9d6', '#b9bcb9', '#a98d66'];

/** From metres along and across something at x, z that is turned like a block, to its place. */
const around = (x, z, turn) => { const a = (turn * Math.PI) / 180; return (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]; };
/** A folded lift, 2.4 m long: wheels, body, and the arm over it. */
const lift = (x, z, turn, colour) => { const at = around(x, z, turn); return [[x, z, 2.1, 1.3, 0.55, turn, DARK], [x, z, 2.4, 1.1, 0.75, turn, colour, 0.5], [...at(0.2, 0), 2.6, 0.3, 0.3, turn, colour, 1.45], [...at(-1, 0), 0.8, 1, 1, turn, colour, 1.15]]; };
/** A digger, its arm towards `turn`: tracks, house, cab, and the arm down to the bucket. */
const digger = (x, z, turn, colour) => { const at = around(x, z, turn); return [[x, z, 2.9, 2.2, 0.75, turn, DARK], [...at(-0.3, 0), 2.5, 2, 1, turn, colour, 0.75], [...at(0.3, -0.5), 1.2, 0.9, 1, turn, '#2c3236', 1.7], [...at(2.3, 0.3), 2.8, 0.35, 0.45, turn, colour, 1.6], [...at(3.6, 0.3), 0.35, 0.3, 1.5, turn, colour, 0.3], [...at(3.5, 0.3), 0.8, 0.9, 0.6, turn, DARK]]; };
/** A dumper or a roller. */
const dumper = (x, z, turn, colour) => { const at = around(x, z, turn); return [[x, z, 3.2, 1.7, 0.8, turn, DARK], [...at(0.7, 0), 1.7, 1.8, 0.8, turn, colour, 0.75], [...at(-0.9, 0), 1.3, 1.4, 0.7, turn, colour, 0.75], [...at(-0.8, 0), 0.9, 1.2, 0.9, turn, '#2c3236', 1.4]]; };
/** `make` at `n` places from one to the other, with the colours in turn. */
const row = (make, [x0, z0, x1, z1], n, turn, colours) => between(x0, z0, x1, z1, n).flatMap(([x, z], i) => make(x, z, turn, colours[i % colours.length]));
/** Frames and boxes of iron, lower and higher by turns. */
const crate = (x, z, turn, colour) => [[x, z, 2.2, 1.7, +(0.9 + 0.5 * Math.abs(Math.sin(x * 3.1 + z))).toFixed(2), turn, colour]];
/** A lorry without a trailer. */
const lorry = (x, z, turn, cab, body) => { const at = around(x, z, turn); return [[x, z, 8, 2, 0.95, turn, DARK], [...at(-1, 0), 6, 2.45, 1.1, turn, body, 0.95], [...at(3.2, 0), 2, 2.4, 2.1, turn, cab, 0.8]]; };
/** A lamp on its mast. */
const mast = (x, z) => [[x, z, 0.2, 0.2, 9, 0, STEEL], [x, z, 1.2, 0.5, 0.15, 0, STEEL, 9]];
/** A fence of wire. */
const fence = (...points) => wall(points, 2, 0.05, WIRE);

export const COURTS = [
  // Behind the hire firm's hall: the loop that the machines drive on, and the gravel between the goods and the bank
  [EARTH, [[1686, -3226], [1699, -3221], [1712, -3218], [1713, -3206], [1710, -3192], [1706, -3178], [1700, -3168], [1684, -3166], [1684, -3176], [1688, -3190], [1689, -3208]]],
  [PINK, [[1712, -3218], [1716, -3229], [1731, -3228], [1733, -3213], [1729, -3204], [1726, -3192], [1722, -3180], [1716, -3168], [1700, -3168], [1706, -3178], [1710, -3192], [1713, -3206]]],
  // The next plot: grey gravel, browner towards the north
  [GREY, [[1700, -3422], [1708, -3434], [1748, -3400], [1755, -3378], [1700, -3382], [1685, -3388]]],
  [GREY, [[1790, -3446], [1838, -3444], [1820, -3400], [1800, -3385], [1784, -3376]]],
  [EARTH, [[1790, -3446], [1808, -3450], [1810, -3470], [1840, -3470], [1838, -3444]]],
  // By the wood: pale sand where the machines stand
  [SAND, [[2515, -4664], [2560, -4655], [2566, -4636], [2562, -4603], [2546, -4599], [2520, -4605], [2512, -4638]]],
];

export const LINES = [[1774, -3447], [1773, -3440], [1780, -3435], [1780, -3426], [1778, -3418], [1776, -3411.5]].flatMap(([x, z]) => [-1.9, 1.9].map((aside) => { // the lorries' places
  const at = around(x, z, -8), [a, b, c, d] = [at(-7.5, aside - 0.06), at(7.5, aside - 0.06), at(7.5, aside + 0.06), at(-7.5, aside + 0.06)];
  return ['#d5d6d0', [a, b, c, d]];
}));

export const BLOCKS = [
  // Behind the hire firm's hall. Two rows of lifts in the middle of the loop
  ...row(lift, [1693.4, -3202, 1690.2, -3183], 11, 8, [YELLOW, YELLOW, YELLOW, BLUE, YELLOW, YELLOW, YELLOW, YELLOW]), ...lift(1689, -3193.4, 8, YELLOW),
  ...row(crate, [1699, -3206, 1699.4, -3200], 3, 10, [STEEL, DARK, STEEL]), ...lift(1698.6, -3194.6, 12, RED), ...row(lift, [1698.6, -3190, 1697.8, -3187.6], 2, 20, [ORANGE, YELLOW]), ...digger(1696, -3185.4, -60, STEEL),
  // ... along the eastern fence: tools on pallets, grey frames, red and blue boxes
  ...[0, 1, 2, 3, 4].flatMap((k) => row(crate, [1716.5 + k * 0.5, -3217.6 + k * 2, 1723.5 + k * 0.5, -3215.6 + k * 2], 4, -14, [[ORANGE, STEEL, YELLOW, DARK], [DARK, ORANGE, STEEL, DARK]][k % 2])),
  [1719.3, -3207.4, 3.4, 2.9, 2.5, -20, WHITE], [1716.2, -3194.5, 3, 2.9, 2.5, -14, '#cfd0c4'],
  ...row(crate, [1714.4, -3205.5, 1722.6, -3203.4], 4, -14, [STEEL, DARK, STEEL]), ...row(crate, [1714, -3202.8, 1722.6, -3200.8], 4, -14, [DARK, STEEL, STEEL]),
  ...skip(1720.8, -3197.6, 70, RED, 5, 1.8, '#7c2c28'), ...skip(1722.6, -3197, 70, RED, 6, 1.5, '#7c2c28'), ...skip(1719, -3193, 70, RED, 4, 1.5, '#7c2c28'),
  ...[[1712.8, -3189], [1715.4, -3190], [1718, -3191]].map(([x, z]) => [x, z, 5.8, 2.4, 2.4, 70, '#61727f']),
  ...[0, 1, 2, 3].flatMap((k) => row(crate, [1710.4 - k, -3185.4 + k * 2.5, 1717 - k * 1.2, -3183.8 + k * 2.5], 3, -14, k > 1 ? [DARK, STEEL, '#61727f'] : [STEEL, STEEL, DARK])),
  ...row(lift, [1707, -3174, 1713, -3172.4], 3, 75, [RED, YELLOW, RED]), ...row(crate, [1706, -3170.4, 1711.4, -3168.6], 3, 10, [YELLOW, STEEL, RED]),
  // ... and along the southern one
  ...digger(1683.4, -3172.4, 84, WHITE), ...digger(1687, -3172.4, 84, YELLOW),
  ...row(crate, [1673.6, -3174.6, 1678.6, -3173.2], 3, 15, [RED, BLUE, ORANGE]), ...row(crate, [1674, -3171, 1679, -3169.6], 3, 15, [RED, STEEL, BLUE]),
  ...row((x, z, turn, colour) => skip(x, z, turn, colour, 3.6, 1.8), [1680.6, -3166.6, 1690.4, -3164.4], 4, 78, [STEEL, '#7b6a72', DARK, ORANGE]),
  ...stack(1694, -3167.4, 4.6, 3.6, 1.3, 78, PIPES), ...stack(1695, -3162.6, 4, 3.8, 1, 78, PIPES), ...row(lift, [1699, -3171, 1698, -3164], 3, 30, [YELLOW, DARK, YELLOW]), ...row(crate, [1700.6, -3165.6, 1703, -3160.6], 3, 20, [YELLOW, STEEL, YELLOW]),
  ...skip(1698.2, -3219, -12, PLANKS[1], 5, 4.4, PLANKS[0]), ...skip(1703.6, -3217.6, -12, PLANKS[1], 4.6, 3.6, PLANKS[0]),
  ...fence([1724.6, -3200], [1718.4, -3180], [1713.4, -3167]), ...fence([1672, -3165.4], [1686, -3161.6], [1705, -3157]),
  // The next plot: the hired machines beside the lorries
  ...row(lift, [1774, -3405.6, 1781.4, -3403.8], 4, 82, [ORANGE, RED, ORANGE]), ...row(lift, [1779.4, -3394, 1778, -3376], 8, 6, [RED, ORANGE, RED, ORANGE, YELLOW]), ...row(crate, [1783.4, -3391.6, 1782.4, -3385], 3, 6, [TEAL]),
  ...lorry(1763, -3394, 80, BLUE, '#8f9396'), ...[0, 1, 2].map((k) => [1754.6 + (k % 2) * 1.8, -3392.6 + k * 2.2, 2.2, 1.8, 1.3, 10, WHITE]), ...row(crate, [1760.6, -3377.6, 1775, -3376], 6, 82, [STEEL, YELLOW, DARK, ORANGE]), ...mast(1768, -3399),
  // ... long boxes of wood and what lies round them, along the bank too
  ...between(1796, -3444.6, 1793, -3424, 7).map(([x, z]) => [x, z, 5.6, 2.1, 1.1, -8, PLANKS[0]]),
  ...[[1802, -3434, 9, 2.4, 1, 80], [1812.4, -3455.6, 8, 2.6, 1.2, 84], [1830, -3450, 9, 2.4, 1, 84], [1821.4, -3428, 4, 2.6, 0.9, 20], [1819, -3415, 12, 2.2, 1, 72], [1804, -3414, 5, 2.4, 1, 60], [1788.4, -3394, 5, 2.4, 1.1, 80]].flatMap((pile) => stack(...pile, PLANKS)),
  [1803, -3392, 2.6, 2.4, 2.3, 10, WHITE], ...stack(1809, -3395.6, 5, 2.4, 1, 60, PIPES),
  // By the wood: pipes and packs along the western fence, the yellow ends of pipes south of them
  ...between(2482.6, -4662, 2483, -4603, 11).flatMap(([x, z], k) => stack(x, z, 5.6, 3, [1.2, 0.9, 1.4][k % 3], k % 4 ? 2 : 88, [CAPS, PIPES, PACKS, PLANKS, PIPES][k % 5])),
  ...between(2486, -4597, 2497, -4567, 6).flatMap(([x, z]) => stack(x, z, 4, 2.6, 1, 70, CAPS)),
  ...row(crate, [2490, -4667, 2519, -4662.6], 9, 8, [STEEL, WHITE, DARK, PLANKS[0]]),
  // ... the machines on the sand, and the lorry that fetches them
  ...[[2525, -4621, 84], [2530.6, -4620.4, 84], [2537, -4619.6, 92], [2544, -4619, 84], [2551, -4618.4, 76]].flatMap(([x, z, turn], k) => (k % 2 ? dumper : digger)(x, z, turn, k === 2 ? ORANGE : YELLOW)),
  ...row(dumper, [2533, -4605.4, 2549, -4603.6], 5, 80, [YELLOW, YELLOW, '#c9cbc6']), ...[[2547.4, -4651, 200], [2554, -4648.6, 190], [2559, -4643, 170], [2560, -4636, 180]].flatMap(([x, z, turn], k) => digger(x, z, turn, k % 2 ? ORANGE : YELLOW)),
  ...lorry(2541.6, -4645.6, 130, WHITE, '#6f7478'), [2548.6, -4637.2, 9, 2.4, 0.5, 130, STEEL, 0.6], [2548.6, -4637.2, 8, 2, 0.6, 130, DARK],
  // ... pipes in bundles, the long ones in the east, and packs in the south
  ...stack(2519, -4603, 8, 2.6, 1, 8, PIPES), ...stack(2528, -4601.4, 7, 2.6, 0.8, 8, PIPES), ...between(2513.6, -4592, 2518, -4570.6, 4).flatMap(([x, z], k) => stack(x, z, 6, 3.2, 1 + 0.2 * (k % 2), 12, k % 2 ? PIPES : CAPS)),
  ...between(2523, -4590, 2529, -4570, 4).flatMap(([x, z], k) => stack(x, z, 6, 3, 0.9 + 0.2 * (k % 2), 12, k % 2 ? CAPS : PIPES)), ...stack(2535.4, -4597.4, 4, 2.6, 1, 8, CAPS),
  ...stack(2552.6, -4586, 17, 1.8, 0.9, -74, PIPES), ...stack(2556, -4588, 12, 1.4, 0.7, -74, PIPES),
  ...[[2544, -4569], [2546.4, -4566.4], [2541, -4559.4], [2538, -4557]].map(([x, z], k) => [x, z, 2.4, 1.8, 1 + 0.3 * (k % 2), 16, PACKS[k % 3]]),
  // ... and the bay with walls at the northern end of the hall
  ...wall([[2507, -4650], [2507.6, -4657], [2526, -4654.4], [2525.4, -4647.6]], 2, 0.4, '#a29d92'), beam(2516.4, -4655.6, 2516, -4649.4, 0.4, 2, '#a29d92'),
];

/** The staff's cars by the gate of the yard by the wood, and the white car behind the hire firm's hall. */
export const KERBS = [[2500.6, -4585, 2507, -4565, 3, 100], [1695, -3208.5, 1698.6, -3207.8, 1, 100]];

/** Blasted stone along the bank of the second plot. */
export const HEAPS = between(1839.6, -3450, 1817, -3387, 9).map(([x, z], k) => [x, z, 2.2, 1.2, 0.9, 70, k % 2 ? '#8d8a84' : '#a5a29b']);
