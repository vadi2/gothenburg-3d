// The mini-golf in the park by Nya Allén (T46), off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre: the shape of the course, its round place, the paved way round it, the hut and the long
// white bar. That the turf rolls, and where its bowls and ridges are, shows in the light on it; how high they are is a guess, and so is the height of what stands there. Metres, x east and z south.
import { pointInRing } from '../core/geo.js';
import { OVER_PATH } from './over-path.js';

const ROUND = { x: -7.6, z: 767.9, r: 3 }; // the round place, which a way from the east leads to
/** The turf, a leaf with its point at the north-east; that way and the round place are cut into it. */
export const COURSE = [
  [1.6, 749.6], [6.2, 750.2], [10.2, 751.6], [8.1, 758.9], [6.4, 763.5], [5, 765.1],
  ...Array.from({ length: 13 }, (_, i) => { const a = -0.42 - (i / 12) * (2 * Math.PI - 0.64); return [ROUND.x + ROUND.r * Math.cos(a), ROUND.z + ROUND.r * Math.sin(a)]; }),
  [4.7, 767.4], [3.1, 771.2], [-0.1, 773.9], [-3.1, 776.1], [-5.8, 777.6], [-9.2, 779.2], [-16.2, 780.9], [-22.3, 782.2], [-27, 781.3], [-29.7, 778.6], [-30, 774], [-30, 768.5], [-28.9, 764.3], [-24.7, 759.9], [-18.9, 756.6], [-11.5, 753.5], [-3.8, 751],
];
const FLAT = COURSE.flat();
export const onCourse = (x, z) => pointInRing(x, z, FLAT);

/** For BESIDE in features/pitches.js. */
export const GOLF_GROUND = [
  ['playstone', [[10.4, 750.4], [13.2, 748.4], [13.4, 752], [12.6, 757], [12.2, 768], [11.4, 770.5], [6.4, 774.8], [-1, 779], [-2.2, 783], [-1.6, 787], [-5.6, 789.4], [-8, 785.8], [-12.6, 784], [-13.4, 780.4],
    [-9.2, 779.2], [-5.8, 777.6], [-3.1, 776.1], [-0.1, 773.9], [3.1, 771.2], [4.7, 767.4], [-4.4, 768.9], [-6, 770.6], [-7.8, 771], [-9.8, 770.1], [-10.8, 768], [-10, 765.8], [-8, 764.8], [-5.6, 765.6], [-4.6, 766.6], [5, 765.1], [6.4, 763.5], [8.1, 758.9]]],
  ['brightturf', [[9.8, 763], [12.4, 763], [12.4, 768], [9.8, 768]]], // beside the hut
  ['brightturf', [[-0.7, 779.7], [8.1, 775.3], [9.3, 777.8], [0.6, 783.8]]], // a small green of its own
].map(([surface, ring]) => [surface, ring, null, OVER_PATH]);
/** Nothing is planted or set out there by chance. */
export const GOLF_KEPT = [COURSE, [[9.8, 758], [21, 758], [21, 768], [17, 776], [8, 779], [0, 785], [-2, 780], [8, 773]]];

// Mounds: x, z, how high, how wide. The ridges are rows of them.
const HILLS = [
  ...Array.from({ length: 12 }, (_, i) => [4.1 + 1.9 * Math.cos(i * 0.5236), 755 + 1.9 * Math.sin(i * 0.5236), 0.13, 0.75]), // a ring round a bowl in the north-east
  [-9.4, 762.6, 0.3, 1.1], [-7.8, 762.7, 0.34, 1.1], [-6.2, 762.2, 0.34, 1.1], [-4.8, 762.6, 0.3, 1], [-4, 763.7, 0.26, 1], [-2.7, 764.6, 0.22, 1], // the long bent ridge above the round place
  [-6.6, 756.2, 0.2, 1.1], [-5.6, 757.6, 0.26, 1.1], [-4, 758.4, 0.26, 1.1], [-15.6, 756.8, 0.2, 1.1], [-14.8, 758, 0.24, 1.1], [-13, 758.4, 0.2, 1.1],
  [-2, 770.4, 0.24, 1.2], [-1, 771.6, 0.24, 1.2], [-16, 773, 0.26, 1.6], [-20, 766, 0.24, 1.8], [-24.4, 770.4, 0.28, 1.7], [-22, 777, 0.26, 1.7], [-26.8, 775.8, 0.22, 1.5], [-13.6, 767.4, 0.18, 1.4],
];
const EDGE = 1.4; // m in from the edge until the hills are as high as they get
const RIM = 0.06; // m of the turf over the ground at its edge

/** The place on the edge of the course nearest to another: x, z, and how far off it is, m. */
export const nearestOnEdge = (x, z) => {
  let best = [x, z, Infinity];
  COURSE.forEach(([ax, az], i) => {
    const [bx, bz] = COURSE[(i + 1) % COURSE.length], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best[2]) best = [px, pz, d];
  });
  return best;
};
/** How high the turf lies over the ground there, m. */
export const turfOver = (x, z) => {
  const t = Math.min(1, nearestOnEdge(x, z)[2] / EDGE), roll = 0.07 + 0.05 * Math.sin(x * 0.55 + z * 0.21) * Math.sin(z * 0.6 - x * 0.17);
  return RIM + t * t * (3 - 2 * t) * HILLS.reduce((sum, [hx, hz, high, wide]) => { const d = ((x - hx) ** 2 + (z - hz) ** 2) / (2 * wide * wide); return d > 8 ? sum : sum + high * Math.exp(-d); }, roll);
};

/** Boards of pale wood across the course: x, z, turned by. */
export const BOARDS = [[-3.3, 752.7, 1.45], [-13.1, 754.9, 1.35], [-9, 759.3, 1.55], [-19.6, 763, 1.4], [-16.6, 768, 0.1], [-11.5, 773.8, 0.35], [-25.2, 769.6, 1]];
/** Black posts with a lamp on top along the paved way. */
export const LAMPS = [[9.2, 755.6], [7.8, 759.6], [6.2, 763.3], [2.8, 771.5], [-0.2, 774.2], [-3, 776.3], [-5.7, 777.9], [-9.1, 779.5]];
/** The hut, and the long bar beside it: x, z, how long, wide and high, turned by. */
export const HUT = { x: 15.9, z: 763.5, long: 7, wide: 6.7, high: 3, rot: -0.03 };
export const BAR = { x: 12.4, z: 772.5, long: 9, wide: 2.6, high: 2.5, rot: 0.98 };
