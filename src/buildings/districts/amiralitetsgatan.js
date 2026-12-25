// The block of Enhörningen in Majorna beside the house of 1949 (majorna-forties.js): Amiralitetsgatan 19 of 2021, the younger row north of it, and
// the yellow house on its south-west corner. docs/reference/majorna-forties.md says what is seen and what is assumed.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

/** Which way the walls look, [east, north]. */
const STREET = [0.33, -0.944], YARD = [-0.33, 0.944], WEST = [-0.944, -0.33];

// Amiralitetsgatan 19 (Liljewall): yellow-grey brick, zinc on the roofs. The way in is the link: a door in the walls of `front` would be painted over. Places of the windows and balconies are read off the architects' photos, seen from outside left to right.
const NEW = { style: LAMELLA, walls: ['#a89880'], brick: 1, fresh: 1, plain: 1, sheet: '#a3b0b3', eaves: 0.2 };
const front = (to, panes, stack) => ({ kind: 'front', to, brick: 1, panes, stacks: [stack], out: 1.7, rail: '#8b9493' });

// The row of clay tiles on Kaptensgatan and the north side: white stacks of balconies to the yard, stairwells that rise over the eaves, each over a door to the street.
const ROW = { style: LAMELLA, walls: ['#e6dfcb'], tiles: 1, roof: 'gabled', joined: [8, 0.62, 4.4], felt: '#c08a63' };
const balconies = (to) => ({ cols: ['#eceae2'], to, both: 1, every: 2, from: 0 });
// The survey's stairwells, each moved less than 1.6 m along the wall to the middle of a bay of windows and as wide as that, so that the door and the windows of the stair lie within it.
const stair = ([x, z]) => [x, -z, 3.3, 0.1, 1, 1.5];
const STAIRS = { kaptenRow: [[-2215.9, 1202.5], [-2207.57, 1217.5], [-2195.9, 1238.5]], kaptenRowNorth: [[-2264.31, 1206.99], [-2251.01, 1197.29]] };

export const LOOKS = {
  amiralGable: { ...NEW, roof: 'gabled', pitch: 0.72, shut: 1, hall: 7, art: [
    front(STREET, [[0.07, 0.29], [0.8, 0.92]], [0.34, 0.68]), front(YARD, [[0.47, 0.67], [0.84, 0.96]], [0.04, 0.4])] },
  amiralWing: { ...NEW, joined: [7.6, 0.36, 4], shut: 1, hall: 7, art: [
    front(STREET, [[0.8, 0.96]], [0.06, 0.62]), front(YARD, [[0.02, 0.34]], [0.42, 0.97]),
    { kind: 'front', to: WEST, brick: 1, panes: [[0.05, 0.18], [0.32, 0.45], [0.6, 0.7], [0.8, 0.95]] }] },
  amiralLink: { ...NEW, roof: 'flat', hall: 1, deck: ['#7d7350'], noPlant: 1, cap: '#8b9493' },
  kaptenRow: { ...ROW, balcony: balconies([-0.87, -0.49]), bays: STAIRS.kaptenRow.map(stair) },
  kaptenRowCorner: { ...ROW, plain: 1 },
  kaptenRowNorth: { ...ROW, balcony: balconies([0.59, -0.81]), bays: STAIRS.kaptenRowNorth.map(stair) },
  amiralYellow: { style: LAMELLA, walls: ['#c3a56c'], brick: 1, tiles: 1, roof: 'gabled', joined: [8, 0.62, 4.4], balcony: { cols: ['#e3dfd2'], to: [0.96, 0.27], both: 1, every: 3, from: 1 } },
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [-2192.8, 1298.8, 'amiralGable'], [-2219.6, 1308.5, 'amiralGable'], [-2202.8, 1301, 'amiralWing'], [-2229.4, 1310.8, 'amiralWing'], [-2209.7, 1304.3, 'amiralLink'],
  [-2211.2, 1223.4, 'kaptenRow'], [-2230, 1192.9, 'kaptenRowCorner'], [-2251.4, 1205.8, 'kaptenRowNorth'], [-2255.4, 1299.4, 'amiralYellow'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (STAIRS[b.look]) b.doors = STAIRS[b.look].flat();
  return found;
}
