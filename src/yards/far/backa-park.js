// Two places in the park east of Litteraturgatan, off the city's aerial photo of 2025 (CC0), to about half a metre (T65): the playground between the paths at (308, -4248), and the garden with the round fountain at (222, -3750). m, x east and z south; src/yards/far.js says what is read here.
// What the towers and benches look like, and how high the hedges are, is a guess.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { bench, round } from '../yard-things.js';

const SAND = '#a58a72', PINK = '#8f6f68', RED = '#844c43', STONE = '#7f8385', WATER = '#4f8596', SOIL = '#7d6857', WOOD = '#8a6e50';
const GREEN = '#46582f', STRAW = '#8c7a50';

/** The basin of the fountain: x, z, radius of the water and of the paving round it. */
const [X, Z, WET, WIDE] = [222.4, -3750.6, 3.6, 5.6];
/** Rings round a bed: x, z, radius. */
const BEDS = [[211.4, -3758.6, 3.4], [210.6, -3753, 3], [234.4, -3748, 3.6], [227, -3742.6, 2.8], [199, -3756, 3]];

export const YARDS = [
  // round the playground and between its two sands
  [way(2.8, [[268, -4243.4], [272.6, -4238.8], [279, -4236.4], [286, -4237.8], [292, -4242], [298, -4245.6], [302.6, -4245.4], [308, -4242.6], [313.4, -4239.8], [319, -4237.4], [323, -4237.4], [327.6, -4242]])],
];

export const COURTS = [
  // the playground
  [SAND, [[310, -4269.4], [318.9, -4263.3], [326.7, -4258.3], [331.7, -4255.6], [327.8, -4250.6], [324, -4244.6], [319.6, -4239.6], [312.4, -4241.6], [304.6, -4245.8], [301.2, -4247.6], [309.4, -4258.9]]],
  [SAND, [[290.4, -4240], [298.6, -4243.9], [303.4, -4243], [310.4, -4239.4], [306, -4233.9], [305.5, -4229.6], [296.7, -4231], [290, -4235.6]]],
  // the garden: the paved ground with its beds, the red corner in the south, the walks, the stone round the water
  [PINK, [[216.4, -3764], [212, -3763.4], [205.6, -3759.6], [203, -3754], [206, -3749], [212.4, -3747.4], [215.4, -3744], [219, -3740.4], [224.6, -3738.6], [230.6, -3740.6], [234, -3743.2], [239.6, -3745.6], [239.4, -3750.6], [234.6, -3753.2], [229.6, -3755.4], [226.6, -3758.6], [219.4, -3760]]],
  [RED, [[215.4, -3744], [219, -3740.4], [220, -3740], [221.6, -3735.4], [217.6, -3735.4], [213.8, -3738.6]]],
  [PINK, way(1.6, [[219, -3778], [218.6, -3768], [217.4, -3761.4]])], [PINK, way(1.8, [[222.6, -3740], [222.4, -3735], [222.2, -3730.4]])],
  [PINK, way(1.6, [[205, -3755], [201, -3752.4], [196.4, -3752.6], [192, -3757], [188.6, -3752]])], [PINK, way(1.6, [[238.8, -3748], [243, -3751.6], [246.8, -3748], [249.6, -3743]])],
];
/** What lies on the paved ground: the beds, and round the water a ring of stone. */
export const LINES = [
  ...BEDS.map(([x, z, r]) => [SOIL, disc(x, z, r)]),
  [STONE, disc(X, Z, WIDE), disc(X, Z, WET)], [WATER, disc(X, Z, WET)],
];

/** Every so many corners of a ring a stone of its edge. */
const edge = (x, z, r, thick, tall, colour) => disc(x, z, r).map(([a, b], i, ring) => { const [c, d] = ring[(i + 1) % ring.length]; return [(a + c) / 2, (b + d) / 2, Math.hypot(a - c, b - d) + 0.06, thick, tall, (Math.atan2(b - d, c - a) * 180) / Math.PI, colour]; });
export const BLOCKS = [
  ...edge(X, Z, WET, 0.3, 0.35, '#6f7375'),
  ...round(X, Z, 0.35, 0.6, '#5d6264'),
  ...bench(215.4, -3752.6, 90, WOOD), ...bench(229.4, -3752.4, -80, WOOD), ...bench(217, -3738.6, 40, WOOD),
  ...bench(306.6, -4253.4, 125, WOOD), ...bench(322.4, -4240.6, -50, WOOD), ...bench(324.4, -4243.2, -50, WOOD),
];

export const PLAY = [
  ['tower', 315.8, -4264.2, 0.6, 0.5, 1], ['tower', 311.8, -4255.4, 1.9, 0.5, 2], ['swings', 315.4, -4245.4, 0.3, 0.5, 0], ['swings', 319, -4247, 0.3, 0.5, 0], ['bar', 313.6, -4249.4, 0.3, 0.5, 1], ['rocker', 307.6, -4248.2, 0.8, 0.5, 2], ['rocker', 303, -4248.6, 2, 0.5, 1],
  ['tower', 300, -4239, 0.2, 0.5, 0], ['rocker', 292.4, -4238, 1.2, 0.5, 1],
];

/** Clipped yews and what grows in the beds. */
export const HEAPS = [
  [216.4, -3743.8, 1.7, 1.6, 2.2, 0, GREEN], [220.4, -3741.6, 1.1, 1, 1.6, 0, GREEN], [209, -3745, 1.2, 1.2, 3, 0, GREEN], [225.4, -3736.8, 2.4, 1.6, 1.7, 20, GREEN],
  ...BEDS.map(([x, z, r]) => [x, z, r * 0.8, r * 0.7, 0.5, 30, [STRAW, GREEN, '#94694f']]),
];
