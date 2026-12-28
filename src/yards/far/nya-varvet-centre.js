// The new centre of Nya Varvet, x -4545 to -4430 and z 2990 to 3145: the garden between the five yellow blocks, and what stands before the school of 1993 (T70). Its houses: buildings/districts/nya-varvet-centre.js.
// Paths, beds, walls and sand were traced on the city's aerial photo of 2025; the canopies, posts, balconies and red fences were seen in the city museum's inventory of schools. All heights here are guesses. docs/reference/nya-varvet.md
import { way } from '../far-yards-plan.js';

const GREEN = '#2f7566', RED = '#7d3b2b', SHEET = '#565e60', WALL = '#b5aea1', EARTH = '#5c4a3b', SAND = '#b09a7c', CONCRETE = '#8a857b', SHRUBS = ['#4d5f34', '#5f6b3c', '#6a6a40'];
const SCHOOL_WEST = [0.9992, 0.0406], SCHOOL_EAST = [0.9881, 0.154], MIDDLE = [0.9937, 0.1122]; // the way the fronts of the school run: east, north
const turnOf = ([e, n]) => +((Math.atan2(n, e) * 180) / Math.PI).toFixed(1);
/** An ellipse of `n` corners round (x, z): `a` and `b` are its half axes, to the east and to the south. */
const oval = (x, z, a, b, n = 18) => Array.from({ length: n }, (_, i) => [+(x + a * Math.cos((2 * Math.PI * i) / n)).toFixed(2), +(z + b * Math.sin((2 * Math.PI * i) / n)).toFixed(2)]);
const MIDDLE_BED = oval(-4523.4, 3030.8, 7.4, 4.7);
/** The north-eastern quarter of an ellipse round the middle of the path that runs round that bed, but for the ends. */
const arc = (a, b) => oval(-4525, 3030.6, a, b, 36).slice(28, 36);

/** A block from one point to the next along a line. */
const along = (line, wide, tall, colour, ...lift) => line.slice(1).map(([x, z], i) => {
  const [a, b] = line[i], long = Math.hypot(x - a, z - b);
  return [+((a + x) / 2).toFixed(2), +((b + z) / 2).toFixed(2), +(long + wide * 0.6).toFixed(2), wide, tall, +((Math.atan2(b - z, x - a) * 180) / Math.PI).toFixed(1), colour, ...lift];
});

/** Paths of asphalt: along the northern blocks, from north to south through the garden, round its beds, and from there to the entrance in the west. */
export const YARDS = [
  [way(1.8, [[-4540.5, 3020.7], [-4527, 3018.2], [-4513, 3014.9], [-4499.5, 3012.8], [-4490, 3010.6], [-4476, 3007.2], [-4461, 3003.6]])],
  [way(2.6, [[-4495.6, 2998], [-4494.8, 3010], [-4492, 3024], [-4488.6, 3031], [-4486.4, 3037], [-4486, 3044]])],
  [oval(-4525, 3030.6, 10.4, 8.2), MIDDLE_BED],
  [[[-4545, 3024.8], [-4539.8, 3029.6], [-4534.8, 3028.4], [-4534.8, 3032.4], [-4538.6, 3034], [-4537.2, 3041.6], [-4541.2, 3043.4], [-4542.4, 3034], [-4547.6, 3028]]],
];

export const COURTS = [
  [EARTH, MIDDLE_BED, oval(-4523.6, 3030.8, 3.4, 2.4, 12)], [CONCRETE, oval(-4523.6, 3030.8, 3.4, 2.4, 12)], // the bed in the middle, and the terrace in it
  [EARTH, oval(-4541, 3025.4, 2, 1.7, 10)], [EARTH, oval(-4532.8, 3023.2, 1.5, 0.9, 10)], [EARTH, [...arc(10.8, 8.6), ...arc(13, 10.6).reverse()]],
  ['#807c75', [[-4511.8, 3020.8], [-4508.8, 3020.2], [-4505.8, 3035.4], [-4509.6, 3036.2]]], // small stones
  [SAND, [[-4512.6, 3131.4], [-4494, 3132.05], [-4488.7, 3137.35], [-4487.2, 3142], [-4492, 3145], [-4504, 3142.6], [-4513, 3138.5]]], // south of the school's yard
];

/** A roof of sheet on four green posts before a wall: its middle, the way it runs, metres along the wall and out from it, and how high it hangs. */
const canopy = (x, z, way, long, deep, high) => [[x, z, long, deep, 0.16, turnOf(way), SHEET, high],
  ...[-1, 1].flatMap((s) => [-1, 1].map((t) => { const u = s * (long / 2 - 0.15), v = t * (deep / 2 - 0.15); return [+(x + u * way[0] - v * way[1]).toFixed(2), +(z - u * way[1] - v * way[0]).toFixed(2), 0.16, 0.16, high, 0, GREEN]; }))];
/** A glazed balcony, green, that hangs on a gable: its middle, the way the front of that house runs, and how high it hangs. */
const balcony = (x, z, [e, n], high) => [
  ...[[0, 1, GREEN], [1, 1.35, '#8fa6ab'], [2.35, 0.15, GREEN]].map(([up, tall, colour]) => [x, z, 4.2, 1.1, tall, turnOf([e, n]) + 90, colour, high + up]),
  ...[-1, 1].flatMap((out) => [-2.08, -1.04, 0, 1.04, 2.08].map((v) => [+(x + out * 0.54 * e + v * n).toFixed(2), +(z - out * 0.54 * n + v * e).toFixed(2), 0.1, 0.1, 1.4, 0, GREEN, high + 0.95])),
];
/** A low red fence between posts. */
const rail = (a, b) => [...along([a, b], 0.06, 0.14, RED, 0.35), ...along([a, b], 0.06, 0.14, RED, 0.7), ...[a, b].map(([x, z]) => [x, z, 0.12, 0.12, 0.95, 0, RED])];

export const BLOCKS = [
  // The low pale wall that winds through the garden, open where the path crosses it
  ...along([[-4514.6, 3037], [-4513, 3038.1], [-4511.2, 3038.9], [-4509.2, 3039.4], [-4507, 3039.6], [-4504.9, 3039.3], [-4503, 3038.5], [-4501.2, 3037.1], [-4499.3, 3035.3], [-4497.4, 3033.5], [-4495.4, 3031.8]], 0.4, 0.4, WALL),
  ...along([[-4486.9, 3027.4], [-4486.1, 3025], [-4485.1, 3022.6], [-4483.9, 3020.2], [-4482.4, 3017.8], [-4480.5, 3015.6], [-4478.4, 3013.9], [-4475.9, 3012.5], [-4473.2, 3011.4], [-4470.2, 3010.7], [-4467.2, 3010.3], [-4464.4, 3010.1], [-4461.6, 3010]], 0.4, 0.4, WALL),
  // At the school's four doors to its yard, and under most of them a platform or a step, as the ground lies lower than the floor
  ...canopy(-4484.94, 3112.88, SCHOOL_WEST, 3.2, 2.2, 2.9), ...canopy(-4507.43, 3113.8, SCHOOL_WEST, 3.2, 2.2, 3.1), ...canopy(-4472.76, 3111.88, SCHOOL_EAST, 3.2, 2.2, 3.3), ...canopy(-4451.12, 3108.51, SCHOOL_EAST, 3.2, 2.2, 3.2),
  [-4507.46, 3113.3, 2.4, 1.2, 0.35, turnOf(SCHOOL_WEST), CONCRETE], ...[[-4472.83, 3111.4, 1.3, 0.7], [-4472.68, 3112.3, 0.5, 0.35], [-4451.19, 3108, 1.3, 0.6], [-4451.04, 3108.9, 0.5, 0.3]].map(([x, z, deep, tall]) => [x, z, 2.4, deep, tall, turnOf(SCHOOL_EAST), CONCRETE]),
  // The door to the street lies in a gap between the two houses, 4 m wide and as deep: a roof over it, and before it one on posts that is wider than the gap
  ...canopy(-4481.95, 3085.5, MIDDLE, 5.8, 1.6, 3.7), [-4481.5, 3088.7, 4, 4.8, 0.14, turnOf(MIDDLE), SHEET, 3.7], [-4481.5, 3088.8, 4, 3.8, 0.45, turnOf(MIDDLE), CONCRETE], [-4481.8, 3086.7, 4, 0.4, 0.25, turnOf(MIDDLE), CONCRETE],
  // The western gable: a platform with steps before the door, and the glazed balconies that hang on both gables
  ...[[0, 1.8, 1.8], [1.1, 0.4, 1.35], [1.5, 0.4, 0.9], [1.9, 0.4, 0.45]].map(([out, deep, tall]) => [-4530.8 - out, 3101.34 + out * 0.04, 2.6, deep, tall, turnOf(SCHOOL_WEST) + 90, CONCRETE]),
  ...balcony(-4530.56, 3097.32, SCHOOL_WEST, 5.2), ...balcony(-4431.65, 3087.66, SCHOOL_EAST, 3.6),
  // Low red fences before the two doors nearest the middle
  ...rail([-4486.8, 3116], [-4482.6, 3114.6]), ...rail([-4474.6, 3113.8], [-4470.4, 3115]),
];

/** Low shrubs in the beds. */
export const HEAPS = [...oval(-4523.4, 3030.8, 5.4, 3.5, 11), ...arc(11.9, 9.6).filter((_, i) => i % 2), [-4541, 3025.4], [-4532.8, 3023.2]]
  .map(([x, z], i) => [x, z, 0.7 + (i % 3) * 0.12, 0.6, 0.4 + (i % 4) * 0.08, i * 40, SHRUBS]);
