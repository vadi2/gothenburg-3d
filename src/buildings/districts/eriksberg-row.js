// The red-roofed houses by the river at Eriksberg, the blue one and the two long slabs behind them, and the brick curve on the quay (its look is in eriksberg.js): how their roofs are folded and what stands on them.
// Ridges and heads of stairs were read off the city's aerial photos of 2021 and 2025, the heights off the edges of the roofs in its base map (all CC0).
import { PARAPET } from '../roofs.js';
import { on, patch } from './eriksberg-roofs.js';

const HEAD = 0.5;

/** The dark head of a stair, an oval `long` metres long and `wide` across, at [x, z] where the roof is `up` metres above its eaves; `way` is the direction of its length, [x, z]. Two pieces, as each has four corners. */
const head = ([x, z, up, long = 2.1, wide = 1.6], [wx, wz]) => [1, -1].map((side) => ({
  at: [[0, -0.5], [0.5, -0.25], [0.5, 0.25], [0, 0.5]].flatMap(([u, v]) => [x + side * (u * long * wx - v * wide * wz), z + side * (u * long * wz + v * wide * wx)]),
  skin: 'soot', walls: PARAPET + up + HEAD, // `works` counts from PARAPET under the edge of the roof
}));

/** A low roof of two slopes for the house whose box has its middle at `middle`: the ridge from `from` to `to`, all [x, z], `up` metres above the eaves. `heads`: [x, z, height of the roof there above the eaves, length, width]. */
const folded = (middle, from, to, up, heads = []) => {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]], long = Math.hypot(dx, dz);
  return {
    roof: 'gabled', lights: 0,
    fold: [from, to].map(([x, z]) => [x - middle[0], middle[1] - z, up]),
    works: heads.flatMap((h) => head(h, [dx / long, dz / long])),
  };
};

const SMALL = [1.2, 1.2];
// The southernmost house is three outlines on the map under one roof. Its ridge runs along the edge between the first two; the middle one is so much higher at its lower edge
// that its slope goes on in the third. The heights count from the ground at each outline, which falls 0.5 m from the first to the third; the eaves lie level, 18.9 m over the sea as in the base map.
const SOUTH = { ridge: [[-3191.2, 845], [-3182.6, 851.4]], h: 16.4, up: 2, middle: { h: 17.8, up: 1 }, end: { h: 16.9 } };

/** The roofs in red sheet, by the names of their looks in eriksberg-docks.js. */
export const RED_ROOFS = {
  riverRedWest: folded([-3206.5, 795.25], [-3213.3, 793.3], [-3201.5, 793.3], 1.5, [[-3207.2, 790.3, 0.95], [-3206, 796.7, 1.1], [-3212.3, 791.6, 1.2, ...SMALL]]),
  riverRedLong: folded([-3197.9, 823.35], [-3203.5, 813.7], [-3194.8, 831.2], 2.2, [[-3199.6, 818, 1.7], [-3196.8, 824.5, 1.85], [-3202.9, 814.3, 2.1, ...SMALL], [-3194.6, 831.7, 2.2, ...SMALL]]),
  riverRedEast: folded([-3162.05, 813.3], [-3166.3, 809.7], [-3156.7, 814.1], 1.6, [[-3157.7, 809, 1], [-3162.8, 816.2, 1.1]]),
  riverRedNorthEast: folded([-3174.65, 761.25], [-3181.4, 760.5], [-3170.9, 758.8], 1.6, [[-3175.2, 755.5, 1], [-3174.1, 764.3, 1]]),
  riverRedNorthWest: folded([-3206.35, 764.5], [-3216, 764.5], [-3196, 759.5], 1.4, [[-3209.8, 765.4, 1], [-3205.1, 763.7, 1.1], [-3203.5, 762.8, 1.15]]),
  riverRedSouth: folded([-3184.25, 845.05], ...SOUTH.ridge, SOUTH.up, [[-3184.4, 847, 1.45]]),
  riverRedSouthMiddle: folded([-3188.7, 851.3], ...SOUTH.ridge, SOUTH.middle.up, [[-3189.2, 854.2, 0.2], [-3191.3, 850.3, 0.4, ...SMALL]]),
  riverRedSouthEnd: folded([-3192.65, 857.1], ...SOUTH.ridge, SOUTH.up),
};
/** Their houses: a point inside, [east, north], the look and, for the one of three outlines, the heights in metres and a 1 to use them over the map's. */
export const RED_HOUSES = [
  [-3206, -795, 'riverRedWest'], [-3198, -823, 'riverRedLong'], [-3162, -813, 'riverRedEast'], [-3175, -761, 'riverRedNorthEast'], [-3206, -764, 'riverRedNorthWest'],
  [-3184, -845, 'riverRedSouth', SOUTH.h, 1], [-3189, -851, 'riverRedSouthMiddle', SOUTH.middle.h, 1], [-3193, -857, 'riverRedSouthEnd', SOUTH.end.h, 1],
];
/** The blue house: a low roof lengthwise, two heads and a pipe. */
export const BLUE_ROOF = folded([-3169.5, 789.25], [-3174, 771.5], [-3165, 807.5], 1.9, [[-3173.4, 775.5, 1.8], [-3167.2, 795.4, 1.75], [-3173.2, 788, 1.1, ...SMALL]]);

const box = (part, u0, u1, v0, v1, up) => [part('white', u0, u1, v0, v1, up), part('zinc', u0 + 0.3, u1 - 0.3, v0 + 0.3, v1 - 0.3, up + 0.05)];
const west = on([-3264.3, 772.1], [0.0966, -0.9953]), EAST = [0.1044, -0.9945], east = on([-3230, 768.4], EAST);
/** Three rooms over the stairs along the western edge of the western slab, moved by 1.6 m from where the photo has them, clear of the panels in eriksberg-panels.js. */
export const WEST_SLAB_ROOF = [[8.2, 13.4], [26.6, 32], [41.6, 47]].flatMap(([u0, u1]) => box(west, u0, u1, -10.5, -5.9, 2.4));
/** The eastern slab: two such rooms at its eastern edge, and planks south of the part that is a floor higher, EAST_SLAB_TOP. */
export const EAST_SLAB_ROOF = [...box(east, 8, 13.2, -6.6, -0.2, 2.4), ...box(east, 26.8, 32.4, -6.7, -0.2, 2.4), east('timber', 53, 56.2, -10.7, -0.3, 0.1)];
/** That part, across the whole roof: [east, north] of its corners. */
export const EAST_SLAB_TOP = patch([-3230, -768.4], EAST, 42.9, 52.6, -10.7, -0.05);
/** The brick curve on the quay: four rooms over the stairs in grey sheet, 5.5 m deep behind the wall to the east and 3.3 m above the top floor, which is 2.9 m high. */
export const CURVE_ROOF = [[-2764.6, 446.1, -2764.8, 448.9], [-2765.3, 460.3, -2765.5, 463], [-2767.3, 474.3, -2767.7, 477], [-2770.5, 488.1, -2771.2, 490.7]].map(([x0, z0, x1, z1]) => {
  const long = Math.hypot(x1 - x0, z1 - z0);
  return on([x0, z0], [(x1 - x0) / long, (z0 - z1) / long])('steel', 0, long, 0, -5.5, PARAPET + 2.9 + 3.3);
});
