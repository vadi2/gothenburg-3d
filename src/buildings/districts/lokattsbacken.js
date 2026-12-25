// Hagen west of its school, x -5203 to -4960, z 3240 to 3558 (pipeline/lokattsbacken.json): four towers in two pairs, four long blocks of flats, 36 houses like white boxes with their sheds,
// three rows of homes under brown tiles, and four villas. Outlines and eaves are the city's survey, but for the lower parts between the towers; roofs, balconies and solar panels were read by eye
// off its aerial photo of 2025. White walls show there on the towers, blocks and boxes; the villas' are a guess. docs/reference/hagen.md
import { boxMiddle, houseAt, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { LAMELLA } from '../styles.js';

const WHITE = '#e9e7e0', EDGE = '#eceae6', FELT = '#857a74', TILES = '#a5705a';
const SOUTH = [-0.5, -0.87], WEST = [-0.87, 0.5]; // the ways the blocks face, east and north
const white = (more) => ({ style: LAMELLA, fresh: 1, walls: [WHITE], plain: 1, ...more });
const flat = (deck, more) => white({ roof: 'flat', cap: EDGE, deck: [deck], noPlant: 1, stack: 0, ...more });
const block = (to, more) => white({ plain: 0, roof: 'gabled', pitch: 0.16, pasted: 1, felt: FELT, cap: EDGE, stack: 0, lights: 0, grounded: 2, balcony: { to, cols: [WHITE], every: 2, min: 5 }, ...more });
const tower = (deck, more) => flat(deck, { plain: 0, grounded: 2, board: 0.6, balcony: { to: WEST, cols: [WHITE], every: 2, min: 5 }, ...more });
/** Homes under a roof whose ridge stands nearer to the way in: the slope to the garden is the longer one. */
const row = ([east, north]) => white({ roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.6, steep: 1, higher: 2.3, eaves: 0.4, falls: [-5150 + east * 9999, -3480 + north * 9999] });

export const LOOKS = {
  lokattBlockSouth: block(SOUTH), lokattBlockSouthSun: block(SOUTH, { solar: { parts: [[...SOUTH, 0.1, 0.8, 0.15, 0.8]] } }),
  lokattLongSouth: block(SOUTH, { solar: { parts: [[...SOUTH, 0.03, 0.95, 0.12, 0.85]] } }),
  lokattBlockWest: block(WEST), lokattBlockWestSun: block(WEST, { solar: { parts: [[0.87, -0.5, 0.05, 0.95, 0.1, 0.8]] } }),
  lokattLongWest: block(WEST, { solar: { parts: [[0.87, -0.5, 0.03, 0.42, 0.25, 0.8], [0.87, -0.5, 0.64, 0.96, 0.25, 0.8]] } }),
  lokattTower: tower('#8b7d76'),
  lokattTowerWhite: tower('#dcdcd6', { solar: { at: [[-5091.2, 3312, -5084.2, 3316, 8], [-5080.5, 3314.4, -5074.3, 3318, 6], [-5086.5, 3304.8, -5079.5, 3308.8, 2.4], [-5077.2, 3307.5, -5073, 3310, 2.4]] } }),
  lokattBetween: flat('#a3958e', { grounded: 2 }),
  lokattBox: flat('#56606a', { board: 0.3 }), lokattLow: flat('#525a62', { board: 0.2 }),
  lokattRowSouth: row(SOUTH), lokattRowWest: row(WEST),
};

// [x, z, look, the height of its ground floor in the game, m]: the survey's eaves less the height of the walls.
const BIG = [
  [-5105.4, 3261.8, 'lokattBlockSouthSun', 30.3], [-5087.6, 3272.1, 'lokattBlockSouth', 31.4], [-5069.1, 3282.8, 'lokattBlockSouth', 32.5], [-5089.1, 3279.6, 'lokattBetween', 31.4],
  [-5125, 3286.5, 'lokattBlockWest', 26.8], [-5134.1, 3302.3, 'lokattBlockWestSun', 25.1], [-5143, 3317.8, 'lokattBlockWest', 23.4],
  [-5173.9, 3355, 'lokattLongWest', 23.3], [-5181.1, 3409.5, 'lokattLongSouth', 23.2],
  [-5081.6, 3311.3, 'lokattTowerWhite', 32.7], [-5085, 3327.6, 'lokattBetween', 32.6], [-5097.2, 3338.7, 'lokattTower', 32.8],
  [-5116.2, 3369.4, 'lokattTower', 28.7], [-5119.6, 3385.8, 'lokattBetween', 28.6], [-5131.9, 3396.8, 'lokattTower', 29],
  [-5160.2, 3481.5, 'lokattRowSouth', 28.1], [-5144.6, 3500.2, 'lokattRowSouth', 28.6], [-5133.1, 3508.4, 'lokattRowSouth', 28.6], [-5121.9, 3516.8, 'lokattRowSouth', 28.6],
  [-5169.1, 3447.5, 'lokattRowWest', 28.1], [-5171.4, 3454.7, 'lokattRowWest', 28.1], [-5173.9, 3461.8, 'lokattRowWest', 28.1],
];

// [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [[-5187, 3507, 'u@0:3'], [-5170, 3527, ''], [-5148, 3539, 'UD@0:5'], [-5109, 3539, 'UD@1:5']];
const PANELS = [];

const within = (x, z) => x > -5203 && x < -4960 && z > 3240 && z < 3558;

/** Sets looks, floors, roofs and walls. Comes after grimmered.js and before grimmered-annexes.js, which takes every annexe without a look. Returns how many houses it found. */
export function settle(buildings, chance) {
  const homes = settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, within: (x, z) => within(x, z) && z > 3510 });
  let found = settleHouses(buildings, BIG, LOOKS);
  for (const b of buildings) {
    if (b.r[0][0] > -49000 || !within(...boxMiddle(b.r[0]))) continue;
    if (LOOKS[b.look]) b.floor = houseAt(BIG, b.r[0])[3];
    else if (!b.look && !b.attic && (b.c === 'detached' || b.c === 'annexe')) { b.look = b.c === 'annexe' ? 'lokattLow' : 'lokattBox'; found++; }
  }
  return homes + found;
}
