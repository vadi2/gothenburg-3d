// Rubber and toys in two yards of the inner city (T42), read off the city's aerial photo of 2025 (CC0) to about half a metre: the oval court on Kvarnberget (-443, 331) and the schoolyard on
// Bangatan (-1640, 1411). The ground round them is in pipeline/seen_ground.py, the trees in pipeline/yard_trees.py. What each toy is, is a guess. Metres, x east and z south.
import { onGround } from './skar-play.js';

const disc = (x, z, r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), z + r * Math.sin((i * Math.PI) / 8)]);

/** For BESIDE in features/pitches.js: two round places with a fence round them, a small green court; the green rubber of the school. */
export const SEEN_GROUND = [
  ['slate', disc(-433.6, 308.8, 4.2)],
  ['slate', disc(-419.4, 335.2, 4)],
  ['green', [[-477.6, 333.4], [-470, 335.2], [-471.6, 341.2], [-478.2, 339.6]]],
  ['green', [[-1637.5, 1398.1], [-1631.8, 1398.1], [-1631.8, 1409.2], [-1637.3, 1415.6], [-1646, 1416], [-1646, 1408.7], [-1637.5, 1408.1]]],
];

/** For placePlay(). */
export const seenPlay = (ctx) => [
  { x: -433, z: 320, r: 20, edge: [], things: onGround(ctx, [['pyramid', -433.6, 308.8, 0.3, 0.4, 2], ['tower', -433, 319.4, 0.4, 0.5, 1], ['swings', -432, 327, 0.2, 0.6, 2], ['nest', -419.4, 335.2, 0.7, 0.3, 3]]) },
  { x: -1641, z: 1406, r: 14, edge: [], things: onGround(ctx, [['pyramid', -1642, 1408.6, 0.2, 0.6, 2], ['logs', -1640.6, 1400.4, 1.57, 0.5, 3], ['rocker', -1634.4, 1401.4, 0.3, 0.4, 0], ['rocker', -1634.2, 1405, 0.9, 0.7, 1]]) },
];

/** For traced-fences.js: walls, low walls round beds, and railings of the oval court, as the city's survey has them (Baskarta, CC0), which pipeline/plot_edges.py does not read here: dm, x east and y north; a wall's height first. */
export const OVAL_EDGES = {
  area: [-4840, -3000, -4040, -3000, -4040, -3660, -4840, -3660],
  wall: [
    [6, -4566, -3318, -4582, -3508, -4583, -3550], [4, -4563, -3276, -4566, -3318], [3, -4550, -3118, -4602, -3014], [4, -4644, -3038, -4583, -3135], [5, -4627, -3074, -4629, -3082, -4644, -3094, -4652, -3092, -4659, -3081, -4635, -3061],
    [4, -4764, -3186, -4756, -3173, -4745, -3159, -4735, -3170, -4734, -3174, -4735, -3180, -4745, -3193, -4752, -3194, -4764, -3186], [4, -4721, -3134, -4700, -3112, -4690, -3124, -4690, -3132, -4703, -3144, -4710, -3143, -4721, -3134],
  ],
  railing: [
    [-4787, -3402, -4710, -3420, -4691, -3345, -4767, -3325], [-4323, -3141, -4305, -3124, -4294, -3103, -4297, -3085, -4311, -3067, -4332, -3059, -4353, -3065, -4368, -3078, -4373, -3099, -4367, -3121],
    [-4234, -3383, -4222, -3398, -4201, -3406, -4182, -3403, -4171, -3395, -4160, -3366, -4164, -3347, -4182, -3332, -4208, -3329, -4225, -3340], [-4616, -3498, -4636, -3489, -4669, -3440, -4630, -3387, -4606, -3365, -4594, -3328], [-4581, -3495, -4605, -3497],
  ],
};
