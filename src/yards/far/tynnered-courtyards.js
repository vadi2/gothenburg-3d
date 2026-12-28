// The yards between the yellow slabs of Turkosgatan in southern Tynnered, off the city's aerial photo of 2025 (T70). Two of them are laid out alike, (-4195, 6550) and (-4109, 6503): a round sand and a square one on slabs,
// seats in the half round of a hedge, a small round place among shrubs with a path across the lawn, four bins sunk in the ground by the street. The third, (-4090, 6560), is a lawn with a long sand, seats and two strips for boules.
// How high things are, and what the shrubs, towers and swings look like, is a guess. m, x east and z south; src/yards/far.js says what is read here.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { bench, boards, round, table } from '../yard-things.js';

const SAND = '#c9b08c', SLAB = '#8f8d88', PINK = '#a28c85', GRIT = '#a08c84', WOOD = '#a88a63', FRAME = '#6b5138', BRICK = '#4b4038', BIN = '#5f7f8c', LID = '#33383a';
/** Shrubs without leaves, and evergreen ones. */
const BARE = ['#6a6444', '#5f5c3c', '#746a4b'], GREEN = ['#4f5a34', '#5d683c', '#46502f'];
const R = 3.9; // m: the round sand

/** Points on a circle round x, z, from one angle to the other: 0 is east, 90 south. */
const arc = (x, z, r, from, to, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });

/** One of the two yards that are alike, `x`, `z` the middle of its round sand: every point below is so many m from there. */
function yard(x, z) {
  const at = ([u, v]) => [x + u, z + v], ring = (...points) => points.map(at);
  const square = ring([7.3, -4.4], [10.6, -6], [12.5, -2.7], [9.2, -0.9]), place = at([17, 23.5]);
  return {
    COURTS: [
      [SAND, disc(x, z, R)], [SAND, square],
      // Slabs south of the round sand and round the square one, and the half round north of it
      [SLAB, [...ring([3.4, -2.6], [7, -5.8], [13.4, -9.6], [15, -6.8], [12.6, -5], [14.6, -1.6], [9, 2], [-8.3, 11.2], [-12, 4.4], [-8, 1.6]), ...arc(x, z, R, 172, -36)], square],
      [PINK, [...ring([-8, 1.6], [-8.6, -1], [-7.5, -4.5], [-4.5, -7.6], [-0.5, -9.4], [3.3, -8.8], [7, -5.8], [3.4, -2.6]), ...arc(x, z, R, -36, -188)]],
      // The round place among the shrubs, the paths to it, and what the bins stand on
      [SLAB, disc(...place, 3)], [SLAB, way(0.9, ring([2, 32.4], [14.2, 25.2]))], [SLAB, way(0.9, ring([19.8, 21.9], [27.8, 18.6]))],
      [SLAB, ring([15.4, 33.1], [22, 29.4], [26, 35.5], [18.2, 39.4])],
    ],
    BLOCKS: [
      ...boards(FRAME, 0.3, 0.12, [...square, square[0]]), ...table(...at([-2.6, -7]), 25, WOOD), ...table(...at([-6.3, -4.6]), 55, WOOD), ...bench(...at([15, 21.8]), 40, WOOD),
      ...boards(BRICK, 1.5, 0.2, ring([15.4, 33], [22, 29.3])),
      ...[[18.8, 33.4, 0.85], [20.4, 36.4, 0.85], [21.3, 32.1, 0.5], [22.9, 35.1, 0.5]].flatMap(([u, v, r]) => [...round(...at([u, v]), r, 1.1, BIN), ...round(...at([u, v]), r * 0.8, 1.25, LID)]),
    ],
    HEDGES: [arc(x, z - 0.6, 9.4, 205, 262, 5)],
    HEAPS: [
      [6, -10.4, 2.6, 1, 0.8, 0, BARE], [-9.8, -3, 1.6, 2.6, 1.3, 20, GREEN], [-8.4, 6.4, 1.6, 1.2, 0.9, 30, BARE], [14.4, -4, 0.8, 1.6, 0.8, 30, BARE],
      [13.2, 19.6, 2, 1, 0.9, 50, GREEN], [17.6, 18.6, 2.4, 1, 1, 0, GREEN], [21.4, 20, 1.4, 0.9, 0.8, -40, BARE], [12, 23, 1, 1.4, 0.7, 0, BARE], [16.4, 28, 2.6, 0.9, 0.7, 20, BARE], [21, 26.2, 1.4, 1, 0.8, 40, BARE],
    ].map(([u, v, ...bush]) => [...at([u, v]), ...bush]),
    PLAY: [['rocker', ...at([-1.5, -1.2]), 0.5, 0.5, 1], ['rocker', ...at([1.4, 0.4]), 1.3, 0.5, 2]],
  };
}
const YARDS_ALIKE = [yard(-4199, 6540), yard(-4113.2, 6493.4)], both = (name) => YARDS_ALIKE.flatMap((lists) => lists[name]);

/** The long sand of the lawn, and the two strips for boules: outside and inside their frames of slabs. */
const LONG = [[-4100, 6543.4], [-4075.4, 6530.8], [-4071.6, 6537.6], [-4095, 6551.2], [-4096.6, 6551]];
const BOULES = [
  [[[-4112.6, 6578.4], [-4106.8, 6575.2], [-4102.4, 6582], [-4107.8, 6586]], [[-4111.3, 6578.8], [-4107.1, 6576.4], [-4103.8, 6581.7], [-4107.6, 6584.6]]],
  [[[-4099.4, 6584.2], [-4085.2, 6575.6], [-4081.9, 6581], [-4095.4, 6589.2]], [[-4098, 6584.5], [-4085.6, 6577], [-4083.3, 6580.7], [-4095.2, 6587.8]]],
];

export const COURTS = [
  ...both('COURTS'), [SAND, LONG], ...BOULES.flatMap(([frame, strip]) => [[SLAB, frame, strip], [GRIT, strip]]),
  // The seats west of the long sand, with the walk from the street
  [SLAB, [[-4104.8, 6543.6], [-4101.8, 6542], [-4100.6, 6547.4], [-4099.4, 6551.2], [-4097.8, 6553], [-4100.4, 6557.6], [-4103.5, 6561.8], [-4106.5, 6561], [-4108.2, 6558.5], [-4108.6, 6555.5], [-4107.6, 6552.6], [-4105.4, 6550.6], [-4103.4, 6549.8]]],
];

export const BLOCKS = [
  ...both('BLOCKS'), ...bench(-4191.8, 6550.4, 28, FRAME), ...bench(-4097.4, 6506.6, 28, FRAME), ...boards(FRAME, 0.3, 0.12, [...LONG, LONG[0]]),
  ...table(-4104.4, 6552.8, 25, WOOD), ...table(-4100.6, 6553.4, -40, WOOD), ...table(-4106.8, 6556, 75, WOOD), ...table(-4092.7, 6562, 65, WOOD), ...table(-4069.4, 6559.6, 20, WOOD), ...bench(-4083.4, 6546.9, 28, FRAME),
];

export const HEDGES = both('HEDGES');

export const HEAPS = [
  ...both('HEAPS'), [-4106.6, 6550, 1.8, 0.8, 0.9, 35, BARE], [-4109.6, 6557.4, 0.8, 2.4, 0.9, 10, GREEN], [-4096.8, 6552.6, 1.2, 0.7, 0.7, 20, BARE],
];

export const PLAY = [...both('PLAY'), ['tower', -4090, 6542.6, 0.5, 0.4, 0], ['swings', -4077.6, 6536, 0.5, 0.5, 2], ['rocker', -4084.6, 6539.6, 0.4, 0.5, 1]];
