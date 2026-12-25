// Björkekärrs kyrka, 1958, Johannes Olivegren, with the parish hall of 1971: plain volumes of dark brick, a bell tower with a slanting top (T56).
// Outlines and heights: base map of the city, roof by roof. The northern side is after a photo in the city museum's programme (docs/reference/kalltorp.md, "Björkekärrs kyrka");
// where the tall narrow windows sit on the other sides, and the door, is a guess.
import { MODERN } from '../styles.js';

const BRICK = '#714437', DOOR = '#5a3a28';
const slats = (u, w, win, low, high) => ({ u, w, win, y: [low, high] });
const volume = (felt, unit, fronts, more) => ({ style: MODERN, walls: [BRICK], brick: 1, blind: 1, gable: BRICK, roof: 'flat', felt, cap: '#3f4548', terrace: { unit, alike: 1, white: '#d9d5c8', fronts }, ...more });
const NORTH = [-0.31, 0.95], SOUTH = [0.31, -0.95], WEST = [-0.95, -0.31], EAST = [0.95, 0.31];

export const HOUSES = [
  // The tower: brick up to the slope of its roof, which falls to the west as in the photo, by about a metre; a tall opening in the north, near the top, and three slats a little above the ground
  [4755.4, -776.9, volume('#6f9090', 3.2, [{ to: NORTH, parts: [slats(1.9, 0.8, 1, 7.7, 10), slats(1.1, 1.2, 3, 2.3, 3.4)] }, { to: EAST, parts: [slats(1, 1, 3, 2.3, 3.4)] }],
    { roof: 'skillion', sheet: '#6f9090', falls: [-4000, -2100], ridge: NORTH, pitch: 0.5 }), 122, 1], // the middle of its top at the 11.7 m of the base map
  [4752.75, -770.85, volume('#586f77', 6.8, [{ to: NORTH, parts: [slats(3, 1.9, 6, 0.3, 4.6)] }, { to: WEST, parts: [slats(2, 0.5, 1, 1.2, 4.4), slats(3.4, 0.5, 1, 1.2, 4.4)] }])],
  [4763.5, -757.6, volume('#5f7078', 15.6, [{ to: SOUTH, parts: [[2, 1], [3.5, 1.6], [6.4, 1], [10.2, 1.3], [11.6, 0.7]].map(([u, low]) => ({ ...slats(u, 0.55, 1, low, 3.9), once: 1 })) }, // the parish hall stands before the rest
    { to: WEST, parts: [[2.5, 0.8], [6, 1.5], [7.2, 1.1], [11.8, 0.8]].map(([u, low]) => slats(u, 0.55, 1, low, 3.9)) }])],
  [4776.75, -748.2, volume('#5f7080', 7, [{ to: EAST, parts: [slats(0.8, 1.5, 2, 0.7, 2), slats(3.7, 1.5, 2, 0.7, 2)] }, { to: WEST, parts: [slats(0.8, 1.5, 2, 0.7, 2), slats(3.7, 1.5, 2, 0.7, 2)] }, { to: SOUTH, parts: [slats(2, 2.6, 4, 0.5, 2.1)] }])],
  [4761.35, -767.15, volume('#677880', 8, [{ to: EAST, parts: [{ u: 2.4, w: 1.6, door: DOOR, glass: 1, over: 1 }, slats(4.8, 1.8, 5, 0.4, 2.5)] }])],
];
