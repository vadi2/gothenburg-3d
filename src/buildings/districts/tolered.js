// Tolered: the long row of houses that screens Gamla Björlandavägen from the traffic, its nine garages in clear red and green, and the two
// rows of yellow brick on Holmbergsgatan and Strängnäsgatan. Sources, and what is only assumed: docs/reference/tolered.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const SOUND = 6; // of the shader's details: gutters that hold
const FELT = '#4d5455', WHITE = '#e2e1da', TEAK = '#7a4e33', BOARDS = '#d9d8d0';
// 34 homes of two floors, planned 1961: plaster in shades of light beige. Doors and gardens to the south-west, smaller windows to the traffic.
const beige = (wall) => ({ style: LAMELLA, seed: SOUND, walls: [wall], blind: 1, gable: wall, roof: 'gabled', pitch: 0.2, sheet: FELT, trim: 1, plain: 1,
  terrace: { unit: 6.2, white: WHITE, fronts: [
    { to: [-0.6, -0.8], parts: [{ door: TEAK, u: 0.7, w: 0.95, over: 1 }, { win: 3, u: 2.3, w: 2.9, y: [0.45, 2.3] }, { win: 1, u: 0.7, w: 1, y: [3.35, 4.65] }, { win: 2, u: 2.9, w: 2, y: [3.35, 4.65] }] },
    { to: [0.6, 0.8], parts: [{ win: 1, u: 0.9, w: 0.8, y: [1.2, 2.1] }, { win: 2, u: 2.9, w: 1.7, y: [1, 2.1] }, { win: 1, u: 0.9, w: 0.9, y: [3.7, 4.65] }, { win: 2, u: 2.9, w: 1.7, y: [3.5, 4.65] }] },
  ] } });
const garage = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt: '#565d5c', cap: wall, board: 0.35, doors: [0.6, 0.8] });
// 12 homes of a timber-house maker, early 1960s: yellow facing brick, white boards round the glass, black tiles.
const yellow = (street, garden) => ({ style: LAMELLA, seed: SOUND, walls: ['#bba474'], brick: 1, blind: 1, gable: '#bba474', across: { to: [0, 0], brick: 1 }, roof: 'gabled', pitch: 0.27, felt: '#4a4e4f', tiles: 1, plain: 1,
  terrace: { unit: 7.3, white: WHITE, fronts: [
    { to: street, parts: [{ box: BOARDS, u: 0, w: 3.7, h: 2.35, deep: 1.9, door: '#cfcec6', roof: '#3b3e3f', canopy: 1.9 }, { door: TEAK, u: 4.3, w: 0.95 }, { win: 2, u: 0.9, w: 2.1, y: [3.75, 4.85] }, { win: 2, u: 4.3, w: 2.1, y: [3.75, 4.85] }] },
    { to: garden, parts: [{ board: BOARDS, u: 0.35, w: 4.1, y: [0, 5.3] }, { win: 3, u: 0.7, w: 3.3, y: [0.35, 2.3] }, { win: 3, u: 0.7, w: 3.3, y: [2.95, 4.95] }, { balcony: '#7d9a80', u: 0.35, w: 4.1, y: 2.75, deep: 1.4 },
      { win: 2, u: 4.9, w: 1.9, y: [1.1, 2.2] }, { win: 2, u: 4.9, w: 1.9, y: [3.75, 4.85] }] },
  ] } });

export const LOOKS = {
  tolSand: beige('#d8cdb4'), tolCream: beige('#e0d9c6'), tolStone: beige('#d3c9b8'),
  // The house they share, with laundry and boiler room: lower, in brown boards.
  tolLink: { style: WOOD, walls: ['#5d4434'], brick: 1, roof: 'gabled', pitch: 0.2, sheet: FELT },
  tolRed: garage('#bf5f50'), tolGreen: garage('#74a878'),
  tolYellowNorth: yellow([-0.43, 0.9], [0.43, -0.9]), tolYellowEast: yellow([0.91, 0.42], [-0.91, -0.42]),
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [-2793, -2542, 'tolCream'], [-2779, -2525, 'tolSand'], [-2759, -2509, 'tolCream'], [-2740, -2492, 'tolStone'], [-2728, -2479, 'tolLink'],
  [-2716, -2473, 'tolSand'], [-2698, -2460, 'tolCream'], [-2678, -2445, 'tolStone'], [-2658, -2429, 'tolSand'], [-2635, -2417, 'tolCream'],
  [-2807, -2532, 'tolRed'], [-2790, -2514, 'tolGreen'], [-2771, -2498, 'tolRed'], [-2752, -2481, 'tolGreen'], [-2728, -2461, 'tolRed'],
  [-2707, -2446, 'tolGreen'], [-2687, -2430, 'tolRed'], [-2667, -2415, 'tolGreen'], [-2645, -2403, 'tolRed'],
  [-3369, -1546, 'tolYellowNorth'], [-3338, -1507, 'tolYellowEast'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
