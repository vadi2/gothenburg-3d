// Helgered, x -5500 to -4000, z -5152 to -3750 (T52; pipeline/far/helgered.json, by western_villas.py; in public/data/far-houses.json): what the aerial photo of 2025 shows of single houses there.
// The villas themselves get their roofs in western-villas.js, which comes after this. docs/reference/helgered.md
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { LAMELLA, WOOD } from '../styles.js';

const PALE = '#e6e4dc', FELT = '#4c555e';

const { LOOKS, named: HOUSES } = nameLooks('helgered', [
  // The works by Björlandavägen: one floor, white towards its forecourt in the south-west, under flat felt. The other walls are a guess.
  [-4434.2, -4246.6, { style: LAMELLA, walls: [PALE], plain: 1, roof: 'flat', cap: FELT, noPlant: 1, stack: 0 }, 0, 0, FELT, 1],
  // The preschool: one floor, long, under pink sheet. Its walls are a guess.
  [-4786.1, -4658.4, { style: WOOD, walls: ['#8f4a3b'], roof: 'gabled', pitch: 0.4, plain: 1, sheet: '#a8716c', stack: 0 }, 0, 0, '#a8716c', 1],
]);
LOOKS.helgeredLinked = { style: LAMELLA, walls: [PALE], plain: 1, roof: 'gabled', stack: 0 };
export { LOOKS };

// Thirteen houses in two rows, joined by low garages, each with its white gable to the lane. [x, z, panels in the words of panels.js]
const LINKED = [
  [-4559.9, -4076.2, '-1:2.6,-3.3:-0.9'], [-4550.8, -4083.9], [-4541.7, -4091.8, '-4.5:5,-3.8:-0.9'], [-4532.5, -4099.6], [-4523.5, -4107.4], [-4514.4, -4115.1],
  [-4544.6, -4043.4], [-4535.5, -4051.3], [-4526.5, -4059.2], [-4517.4, -4067.1, '-4.5:4.8,-3.9:-0.6'], [-4508.4, -4074.9], [-4499.4, -4082.7], [-4490.4, -4090.7],
];
// Roofs whose colour the program read off a shadow, the sun on the felt, or panels: [x, z, colour]
const TINTS = [[-4614, -4160, '#3a4248'], [-4505, -3847, '#4a545c'], [-4358, -3810, '#5a86b0'], [-4666, -4036, '#6a3a32']];

/** The panels alone, the places in whole metres, for tests/solar-panels.mjs. */
export const PANELS = LINKED.filter((h) => h[2]).map(([x, z, solar]) => [Math.round(x), Math.round(z), solar]);

/** Sets looks, walls, panels and colours; returns how many of the listed houses there are. */
export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.words === undefined || b.look) continue;
    const linked = houseAt(LINKED, b.r[0]), tint = houseAt(TINTS, b.r[0]);
    if (linked) { b.look = 'helgeredLinked'; b.rs = 'gabled'; b.gables = b.words; b.attic = 1; b.solar = linked[2]; }
    if (tint) b.rc = tint[2];
    if (linked || tint) found++;
  }
  return found;
}
