// The two houses south of Stabbetorget (T56): pale brick under red tiles with plain gables; out of the middle of each stands a deeper block, higher than the rest, under a single slope with a straight back.
// Outlines and eaves: base map of the city (ADDED in pipeline/far_houses.py). Roofs, balconies and brick: the city museum's photo from the air and that of 2025, docs/reference/kalltorp.md, "South of Stabbetorget".
import { LAMELLA, MODERN } from '../styles.js';

const BRICK = ['#d8bc90', '#d4b78a'], TILES = '#b9634a', GLASS = '#9fb4d4', SHEET = '#aebcaf';
const house = (balcony, more) => ({ style: LAMELLA, walls: BRICK, brick: 1, tiles: 1, pitch: 0.42, felt: TILES, clay: [0.95, 1], lights: 0, roof: 'gabled', balcony, ...more });
const pale = (to, more) => ({ cols: [GLASS], every: 3, from: 1, min: 8, to, ...more }), bow = (to) => ({ cols: ['#e4e8ea'], every: 5, from: 1, min: 20, to, round: 1 });
/** `falls`: a point far away on the side of its low eaves, metres east and north. */
const block = (falls, to) => house(pale(to, { every: 1, at: [0.4, 0.6], wide: 1 }), { roof: 'lean_to', falls, stack: 0 });

/** x, z of the middle, metres, and the look. The slope of a block runs on till it is above the ridge behind it. */
export const HOUSES = [
  [4736.4, -834.4, house([pale([-1, 0]), bow([0.33, -0.94]), bow([-0.14, 0.99])], { turn: [[4719, 855.6], [4741.3, 858.8], [4747, 818.1], [4723.2, 809.1], 5.25] })],
  [4738.6, -836.65, block([4000, 730], [-1, -0.14])],
  [4750.3, -850.6, { style: MODERN, walls: BRICK, brick: 1, roof: 'flat', felt: SHEET, cap: '#e6e8e4' }],
  [4703, -840.5, house([bow([-0.46, 0.89]), bow([0.46, -0.89])])],
  [4705.55, -835.7, block([5168, -54], [0.46, -0.89])],
];
