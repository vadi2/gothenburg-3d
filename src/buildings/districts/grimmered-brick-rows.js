// Three rows of brick homes round -3453,3596, seen in the city's aerial photo of 2025: on the west slope of each home a wide dormer of sheet, and before it a small balcony within a low white wall.
// Two rows step up a slope home by home (pipeline/blocks/grimmered.py), the third lies under one roof. How high the balconies are is a guess.
import { PARAPET } from '../roofs.js'; // `works` stand that far below the eaves
import { LAMELLA } from '../styles.js';

const DEEP = 1.5, WIDE = 3, IN = 0.6, WALL = 0.12, RAIL = 1.7, SILL = 1.5; // m: the balcony and how far in from the wall it begins; its wall, how thick and up to where above the eaves; the foot of the dormer

/** The low wall round a balcony, `at` metres along the west wall that runs from (x, z) in the direction [ex, ez]. */
function balcony([x, z], [ex, ez], at) {
  const p = (u, d) => [x + ex * (at + u) + ez * d, z + ez * (at + u) - ex * d], half = WIDE / 2; // d: in from the wall
  return [[-half, IN, half, IN + WALL], [-half, IN, WALL - half, IN + DEEP], [half - WALL, IN, half, IN + DEEP]]
    .map(([u0, d0, u1, d1]) => ({ at: [p(u0, d0), p(u1, d0), p(u1, d1), p(u0, d1)].flat(), skin: 'white', walls: PARAPET + RAIL }));
}
/** `from`, `to`: the ends of the west wall, x and z in metres; `share`: where along it the balconies are, `dormers`: the same as `boxes` counts it, the way the outline runs. */
export const look = (from, to, share, dormers = share, more = {}) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]), way = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  return {
    style: LAMELLA, walls: ['#9d5a44'], brick: 1, plain: 1, roof: 'gabled', pitch: 0.75, ...more,
    boxes: { sill: SILL, col: '#6b7780', at: dormers, wide: 2, to: [-1, 0] }, works: share.flatMap((s) => balcony(from, way, s * long)),
  };
};

// Homes with a roof each: x and z of the middle, the north and south end of the west wall, m
const HOMES = [
  [-3452, 3583, -3458.4, 3578.6, -3458.8, 3585.6], [-3452, 3590, -3458.8, 3585.6, -3459.2, 3592.6], [-3453, 3596, -3459.2, 3592.6, -3459.7, 3599.5],
  [-3453, 3603, -3459.7, 3599.5, -3460.1, 3606.5], [-3454, 3610, -3460.1, 3606.5, -3460.5, 3613.5],
  [-3468, 3623, -3473.8, 3618.7, -3474.2, 3625.8], [-3468, 3630, -3474.2, 3625.8, -3474.7, 3632.9], [-3468, 3637, -3474.7, 3632.9, -3475.1, 3639.9],
  [-3469, 3644, -3475.1, 3639.9, -3475.6, 3647], [-3469, 3651, -3475.6, 3647, -3476, 3654.1],
];
const name = (i) => `grimmeredBrickHome${i}`;

export const LOOKS = {
  ...Object.fromEntries(HOMES.map(([, , ...wall], i) => [name(i), look(wall.slice(0, 2), wall.slice(2), [0.64], [i < 5 ? 0.36 : 0.64], { ridge: [0.06, 1] })])),
  grimmeredBrickRow4: look([-3438.7, 3552.1], [-3440.4, 3580.8], [0.15, 0.38, 0.62, 0.86]),
};
export const NAMED = [...HOMES.map(([x, z], i) => [x, z, name(i)]), [-3433, 3567, 'grimmeredBrickRow4']];
