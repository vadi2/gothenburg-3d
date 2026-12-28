// Two places in northern Tynnered that were too empty, off the city's aerial photo of 2025 (T70): the southern yard of the Freja school, (-4410, 5870), and the round playground in the park, (-4030, 6115).
// The school's paving is in far-yards-school.js, its low walls and stands are the city's survey. How high things are, what grows in the beds and what the play things look like is a guess.
// m, x east and z south; src/yards/far.js says what is read here.
import { pointInRing } from '../../core/geo.js';
import { way } from '../far-yards-plan.js';
import { fence } from '../kviberg-grounds.js';
import { boards, round, table } from '../yard-things.js';

const SOIL = '#5c4a3b', CHIPS = '#8a705a', SAND = '#b99a6c', TURF = '#3f7a52', PAINTED = '#7c7b76', FAINT = '#93928d', WHITE = '#dcdcd6', STEEL = '#8d9290';
const LEAVES = ['#53672f', '#5f7436', '#475a2c'], CONIFER = '#34472b', STONE = '#a5a29b';

/** The beds of shrubs in the lawns and in front of the school. */
const BEDS = [
  [[-4439, 5837.2], [-4425.6, 5835.8], [-4424.3, 5839.7], [-4437.3, 5840.1]],
  [[-4437.2, 5862], [-4425.2, 5861], [-4428, 5867], [-4434.8, 5867.3]],
  [[-4442, 5864.2], [-4440.1, 5866.8], [-4445.2, 5875.4], [-4446.8, 5873.6]],
  [[-4414.3, 5879.8], [-4410.4, 5885], [-4415.3, 5895.2], [-4418.8, 5890.8]],
  [[-4431.6, 5896], [-4421, 5895.4], [-4419.3, 5898.2], [-4429.6, 5899.9]],
  [[-4416, 5904], [-4412.4, 5908.4], [-4417.5, 5918.2], [-4420.2, 5914.6]],
  [[-4404.6, 5867.4], [-4403.2, 5868.4], [-4409.4, 5879.6], [-4412, 5877]],
];
/** Strips of chips along two of them, where nothing grows. */
const BARE = [
  [[-4440.1, 5866.8], [-4438.5, 5869.1], [-4443.2, 5877.3], [-4445.2, 5875.4]],
  [[-4433.2, 5893.8], [-4423, 5893], [-4421, 5895.4], [-4431.6, 5896]],
];
const APART = 1.35, INSIDE = 0.45; // m between two shrubs, and from a shrub's middle to the edge of its bed
const luck = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Shrubs in rows that fill a bed. */
const shrubs = (ring) => {
  const [xs, zs] = [0, 1].map((k) => ring.map((p) => p[k])), flat = ring.flat(), list = [];
  for (let row = 0, z = Math.min(...zs); z < Math.max(...zs); row++, z += APART * 0.87) for (let x = Math.min(...xs) + (row % 2) * APART / 2; x < Math.max(...xs); x += APART) {
    if (![[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b]) => pointInRing(x + a * INSIDE, z + b * INSIDE, flat))) continue;
    const l = luck(x, z);
    list.push([+x.toFixed(2), +z.toFixed(2), 0.75 + 0.15 * l, 0.75, 0.75 + 0.35 * l, Math.round(l * 180), LEAVES[Math.floor(l * LEAVES.length)]]);
  }
  return list;
};

/** The painted court before the stage: rays from its middle, faint by now. */
const COURT = [[-4437.4, 5844.3], [-4422.3, 5843.9], [-4417.4, 5849.2], [-4424.6, 5860.8], [-4437.6, 5861.8]];
const SUN = [-4432, 5849.6], RAYS = 16;
const ray = (i, from, to) => way(0.24, [from, to].map((r) => { const a = (i / RAYS) * 2 * Math.PI; return [SUN[0] + r * Math.cos(a), SUN[1] + r * Math.sin(a)]; }));

// The playground: round at both ends, from one middle to the other, in rings of three colours
const NORTH = [-4028.6, 6110.6], SOUTH = [-4032, 6120.4], LEAN = Math.atan2(SOUTH[1] - NORTH[1], SOUTH[0] - NORTH[0]);
/** Its outline, `r` m from the line between those two. */
const oval = (r) => [[NORTH, Math.PI / 2], [SOUTH, -Math.PI / 2]].flatMap(([[x, z], from]) => Array.from({ length: 19 }, (_, i) => {
  const a = LEAN + from + (i / 18) * Math.PI;
  return [+(x + r * Math.cos(a)).toFixed(2), +(z + r * Math.sin(a)).toFixed(2)];
}));
const RUBBER = '#5f8068', DARK = '#8f5f5f', LIGHT = '#ad7f78', SLATE = '#5d6873', KERB = '#a39c90', MAT = '#23282b';
const TRAMPOLINE = [[-4038.7, 6115.8], [-4036.4, 6115.8], [-4036.4, 6118.2], [-4038.7, 6118.2]];

export const COURTS = [
  ...BEDS.map((ring) => [SOIL, ring]), ...BARE.map((ring) => [CHIPS, ring]),
  [PAINTED, COURT],
  // The sand of the long jump at the end of its lane, and the green corner with boulders
  [SAND, [[-4391.4, 5859.6], [-4387.9, 5860.9], [-4392.1, 5868.6], [-4394.8, 5867.2]]],
  [TURF, [[-4396.5, 5819], [-4393.4, 5818.6], [-4390.4, 5827], [-4391.6, 5832.6], [-4393.6, 5834.6], [-4397.8, 5832.6], [-4398.6, 5826], [-4397.4, 5822]]],
  [KERB, oval(11.2), oval(10.9)], [DARK, oval(10.9), oval(9.9)], [LIGHT, oval(9.9), oval(9)], [RUBBER, oval(9)],
];
export const LINES = [
  ...[[2, 4.7], [6, 8.6], [9.6, 11.6]].flatMap(([from, to]) => Array.from({ length: RAYS }, (_, i) => ray(i, from, to))).filter((ring) => ring.every(([x, z]) => pointInRing(x, z, COURT.flat()))).map((ring) => [FAINT, ring]),
  [SLATE, [[-4037.6, 6108.7], [-4032.8, 6109.8], [-4034.3, 6118], [-4035, 6125], [-4035.6, 6128], [-4037.6, 6126.6], [-4039.6, 6124], [-4040.4, 6121], [-4040.2, 6117.8]], TRAMPOLINE],
  [MAT, TRAMPOLINE], [LIGHT, [[-4032.8, 6109.8], [-4031, 6109.8], [-4032.8, 6117.6], [-4033.6, 6125], [-4035, 6125], [-4034.3, 6118]]],
];
export const HEAPS = [
  ...BEDS.flatMap(shrubs),
  ...[[-4371.8, 5829.4], [-4373.4, 5832], [-4370.6, 5832.6], [-4374.4, 5834.8], [-4371.6, 5835.4]].map(([x, z]) => [x, z, 1.3, 1.2, 1.7, 20, CONIFER]),
  // The clipped hedge east of the green corner
  ...Array.from({ length: 19 }, (_, i) => [-4379.8 - 0.43 * i, 5821.6 + 0.87 * i, 0.65, 0.5, 1.1, 116, LEAVES[i % LEAVES.length]]),
  ...[[-4394.8, 5824.4], [-4395.2, 5829.6], [-4392.8, 5828.2], [-4391.7, 5826.2]].map(([x, z], i) => [x, z, 0.8, 0.55, 0.7, 40 * i, STONE]),
];

/** A goal between two posts, its net left out: posts, bar and, on the ground, the frame that reaches `deep` m behind them. */
const goal = ([x, z], [u, w], deep = 1.4) => {
  const wide = Math.hypot(u - x, w - z), turn = (Math.atan2(z - w, u - x) * 180) / Math.PI, [a, b] = [((w - z) / wide) * deep, ((x - u) / wide) * deep], bar = (i, lift) => [(x + u) / 2 + a * i, (z + w) / 2 + b * i, wide, 0.09, 0.09, turn, WHITE, lift];
  return [bar(0, 2), bar(1, 0.05), ...[[x, z], [u, w]].flatMap(([p, q]) => [[p, q, 0.09, 0.09, 2.05, turn, WHITE], [p + a / 2, q + b / 2, 0.07, deep, 0.07, turn, WHITE, 0.05]])];
};
const seat = (x, z, long, turn) => [x, z, long, 0.5, 0.45, turn, WHITE];

export const BLOCKS = [
  // The stage of the painted court: three steps of wood between the bed and the court
  ...[[0.45, 5841.05], [0.3, 5842.15], [0.15, 5843.25]].map(([tall, z], i) => [-4430.6 + 0.5 * i, z, 13, 1.1, tall, 1.5, '#a89c84']),
  // The gravel pitch: its goals, the fence along two of its sides
  ...goal([-4393.9, 5914.9], [-4398.1, 5911.9]), ...goal([-4364.9, 5875], [-4360.2, 5878.4]),
  ...[[[-4407.6, 5901.6], [-4390, 5920.4]], [[-4364.2, 5872.8], [-4352, 5880.4]]].flatMap((line) => [...fence(line, 4, 1), [...line[1], 0.08, 0.08, 4, 0, '#3c4642']]),
  // Seats of concrete along the walks, and the five by the pitch
  seat(-4391.9, 5838.8, 2, 65), seat(-4389.6, 5841.6, 2, -25), seat(-4388.6, 5845.3, 2, -25), seat(-4380.2, 5837.2, 2, 0), seat(-4371.4, 5837.2, 1.2, 0), seat(-4396.4, 5815.2, 2.8, 68), seat(-4393.2, 5813, 2.8, 68),
  ...[[-4393.6, 5884.4], [-4392.4, 5883.2], [-4393.4, 5882.6], [-4392.2, 5881.4], [-4391.2, 5881.6]].map(([x, z]) => seat(x, z, 1.1, 50)),
  // The low wall east of the school's way in, and the tables of its canteen
  ...boards('#c9c7c0', 0.5, 0.3, [[-4450, 5827], [-4445.3, 5832.6]]),
  ...[[-4458.6, 5839], [-4460, 5842.2], [-4457, 5841.8], [-4458.6, 5845], [-4455.6, 5844.6], [-4460.6, 5848]].flatMap(([x, z], i) => table(x, z, 25 * i, '#6b6a66')),
  // The playground: a round platform, and a table for table tennis
  ...round(-4033.2, 6127, 2.1, 0.45, '#c4c2ba'),
  [-4028.6, 6117.1, 2.74, 1.53, 0.05, 0, '#cfcfca', 0.71], ...[-0.9, 0.9].map((u) => [-4028.6 + u, 6117.1, 0.1, 1.2, 0.71, 0, STEEL]),
];
export const PLAY = [
  ['tower', -4025.6, 6109.4, 1.6, 0.4, 1], ['swings', -4033.2, 6104.6, 0.4, 0.6, 2], ['pyramid', -4029.4, 6121.4, 0.3, 0.5, 0], ['nest', -4025, 6121, 1.2, 0.4, 1], ['logs', -4028, 6126, 0.5, 0.5, 3], ['rocker', -4023.8, 6116.6, 0.9, 0.5, 2],
  ['bar', -4036.6, 6110.8, 0.1, 0.5, 0], ['bar', -4036.8, 6113, 0.1, 0.5, 0], ['rocker', -4038.4, 6121.8, 0.2, 0.5, 0], ['rocker', -4037.4, 6124.4, 1.4, 0.5, 3],
];
