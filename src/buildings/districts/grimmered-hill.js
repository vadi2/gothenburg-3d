// The nine blocks on the hill south of the winding houses, three to five storeys in pale render under tiled roofs, round yards of gravel: x -4305 to -3990, z 5690 to 5985 (pipeline/grimmered-hill.json, by far_houses.py in
// public/data/far-houses.json). Outlines and eaves are the city's survey's; roofs, cross gables, round hoods, chimneys, solar panels and balconies its aerial photo's of 2025. What is a guess: docs/reference/grimmered.md.
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { giveDoors } from './entrances.js';
import DOORS from './grimmered-hill-doors.js';
import { all, nameLooks, settleHouses } from './settle.js';

const WALL = '#ebe0cc', TILES = '#cf8155', WHITE = '#f0efea', RED = '#9c5650', PALE = '#c6cdc3', PITCH = 0.58;
const block = (more) => ({ style: LAMELLA, walls: [WALL], sober: 1, roof: 'hipped', pitch: PITCH, eaves: 0.45, felt: TILES, lights: 0, stack: 0, grounded: 2, ...more });
/** Balconies on the walls that face `to`, `at` these parts of them, seen from outside left to right; without `to` on both long sides. */
const balcony = (at, to) => ({ cols: [WHITE], every: 1, from: 0, at, ...(to ? { to } : { long: 1 }) });
const chimneys = (...at) => [{ at, off: 0.12, size: [0.55, 0.4], up: 1.1, col: '#8a5846' }];
/** Round hoods over the stairs, on the wall whose middle is `near`, [east, north]. */
const hoods = (hood, near, at) => ({ near, parts: [{ from: 0, upto: 1, hood, slope: PITCH, at }] });
/** Where the two halves of the longest block meet its roof steps up: a gable there, hips at the other ends. */
const bent = (turn, hips, fronts, more) => block({ roof: 'gabled', turn: [...turn, 6.68], hips, dress: { fronts }, balcony: { cols: [WHITE], every: 3, from: 1 }, chimneys: chimneys(...more) });

const SOUTH = [0.5, -0.87], WEST = [-0.87, -0.5];
/** The long blocks have pairs of balconies about every 16 metres, and one at the eastern corner of their southern end. `by`: moved by this part of 16 m, clear of the doors. */
const pairs = (by = 0) => [balcony(Array.from({ length: 8 }, (_, k) => [(k + 0.38 + by) / 8, (k + 0.62 + by) / 8]).flat()), { ...balcony([0.85], SOUTH), max: 20 }];
/** The short ones: three on each long side, two on the western end. */
const short = (middle) => [balcony([middle, 0.538, 0.92]), { ...balcony([0.25, 0.87], WEST), max: 20 }];
const shed = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat' });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredHill', [
  [-4209.4, 5762.5, bent([[-4255.1, -5785.1], [-4182.2, -5743.2], [-4166.2, -5771.3]], [0, 1], [hoods(RED, [-4218.2, -5771.6], [0.671, 0.877]), hoods(RED, [-4178.3, -5763.5], [0.67])], [0.12, 0.42, 0.75])],
  [-4275.7, 5831.4, bent([[-4255.1, -5785.1], [-4294.7, -5807.8], [-4253.4, -5880.1]], [0, 1], [hoods(RED, [-4268.7, -5800.6], [0.3, 0.71]), hoods(RED, [-4266.6, -5843.6], [0.151, 0.563])], [0.2, 0.7])],
  [-4218, 5797.3, block({ dress: { fronts: [hoods(PALE, [-4221.3, -5791.5], [0.38, 0.604])] }, balcony: balcony([0.255, 0.304, 0.472, 0.528, 0.703, 0.759, 0.879], SOUTH), chimneys: chimneys(0.23, 0.58, 0.8), solar: { parts: [[...SOUTH, 0.05, 0.345, 0.5, 0.82], [...SOUTH, 0.366, 0.635, 0.5, 0.82], [...SOUTH, 0.654, 0.955, 0.5, 0.82]] } })],
  [-4115.4, 5810.2, block({ gables: 'Hip X D@-41:5.8 D@-25:5.8 D@39:5.8', balcony: pairs(), chimneys: chimneys(0.213, 0.379, 0.583, 0.704) })],
  [-4159.2, 5818, block({ balcony: short(0.437), chimneys: chimneys(0.5, 0.59) })],
  [-4122.4, 5856.3, block({ gables: 'Hip X U@-25:5.4 U@-8.5:5.4 U@7.5:5.4 U@23.5:5.4', balcony: balcony([0.06, 0.208, 0.259, 0.463, 0.522, 0.69, 0.75, 0.95], WEST), chimneys: chimneys(0.21, 0.52, 0.75), solar: { parts: [[...WEST, 0.09, 0.368, 0.48, 0.8], [...WEST, 0.39, 0.64, 0.48, 0.8], [...WEST, 0.653, 0.94, 0.48, 0.8], [0.87, 0.5, 0.193, 0.325, 0.22, 0.75]] } })],
  [-4031.7, 5906.8, block({ gables: 'Hip X D@-57:5.6 D@-41:5.6 D@-25:5.6 U@17:7.6', balcony: pairs(0.2), chimneys: chimneys(0.214, 0.383, 0.583, 0.703) })],
  [-4075.7, 5914.4, block({ gables: 'Hip X U@-8.5:5.4 U@7.5:5.4', balcony: short(0.62), chimneys: chimneys(0.47, 0.54) })],
  [-4038.8, 5952.8, block({ gables: 'Hip X U@-25:5.4 U@24:5.4', balcony: balcony([0.05, 0.21, 0.27, 0.465, 0.515, 0.705, 0.763, 0.96], WEST), chimneys: chimneys(0.19, 0.53, 0.75), solar: { parts: [[...WEST, 0.09, 0.346, 0.4, 0.87], [...WEST, 0.398, 0.654, 0.4, 0.87], [...WEST, 0.668, 0.924, 0.4, 0.87]] } })],
  [-4146.5, 5726.1, { style: INDUSTRY, plain: 1, blind: 1, gable: '#d9d7d0', walls: ['#d9d7d0'], roof: 'flat', cap: '#b4b0a8', board: 1.1, deck: ['#a8a39b'], noPlant: 1, paved: 1, street: 1 }],
  [-4161.4, 5747.4, shed('#d5dbdc')],
  ...all(shed('#8a8177'), [[-4152.6, 5786.9], [-4138, 5802.3], [-4134.7, 5818.8], [-4110.9, 5849.2], [-4078.9, 5842.1], [-4050, 5901.7], [-4028.7, 5943.7]]),
  [-4015.6, 5916.4, shed(WALL)],
]);
export { LOOKS };

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.gables = LOOKS[b.look].gables;
  giveDoors(buildings, DOORS);
  return found;
}
