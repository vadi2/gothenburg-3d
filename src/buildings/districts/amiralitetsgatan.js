// The block of Enhörningen in Majorna beside the house of 1949 (majorna-forties.js): Amiralitetsgatan 19 of 2021, the row of the 1970s or 80s north of it, and
// the yellow house on its south-west corner. docs/reference/majorna-forties.md says what is seen and what is assumed.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

/** Which way the walls look, [east, north]. */
const STREET = [0.33, -0.944], YARD = [-0.33, 0.944], WEST = [-0.944, -0.33];

// Amiralitetsgatan 19 (Liljewall): yellow-grey brick, zinc on the roofs, a foot of granite. Places of the windows and balconies are read off the architects' photos, seen from outside left to right.
const NEW = { style: LAMELLA, walls: ['#a89880'], brick: 1, fresh: 1, plain: 1, sheet: '#a3b0b3', eaves: 0.2 };
const front = (to, panes, stack) => ({ kind: 'front', to, brick: 1, panes, stacks: [stack], out: 1.7, rail: '#8b9493' });

// The row of clay tiles on Kaptensgatan and the north side: white stacks of balconies to the yard, stairwells that rise over the eaves between white walls.
const ROW = { style: LAMELLA, walls: ['#e6dfcb'], tiles: 1, roof: 'gabled', joined: [8, 0.62, 4.4], felt: '#c08a63' };
const balconies = (to) => ({ cols: ['#eceae2'], to, both: 1, every: 2, from: 0 });
const stair = (x, z) => [x, -z, 3.3, 0.1, 0, 1.5];

export const LOOKS = {
  amiralGable: { ...NEW, roof: 'gabled', ridge: YARD, pitch: 0.72, steep: 1, hall: 7, art: [
    front(STREET, [[0.07, 0.29], [0.8, 0.92]], [0.34, 0.68]), front(YARD, [[0.47, 0.67], [0.84, 0.96]], [0.04, 0.4])] },
  amiralWing: { ...NEW, joined: [7.6, 0.36, 4], hall: 7, art: [
    front(STREET, [[0.8, 0.96]], [0.06, 0.62]), front(YARD, [[0.02, 0.34]], [0.42, 0.97]),
    { kind: 'front', to: WEST, brick: 1, panes: [[0.05, 0.18], [0.32, 0.45], [0.6, 0.7], [0.8, 0.95]] }] },
  amiralLink: { ...NEW, sheet: undefined, roof: 'flat', hall: 1, deck: ['#7d7350'], noPlant: 1, cap: '#8b9493' },
  kaptenRow: { ...ROW, balcony: balconies([-0.87, -0.49]), bays: [stair(-2215.6, 1201), stair(-2206.5, 1217.2), stair(-2195.7, 1236.6)] },
  kaptenRowCorner: { ...ROW, plain: 1 },
  kaptenRowNorth: { ...ROW, balcony: balconies([0.59, -0.81]), bays: [stair(-2265.7, 1206.2), stair(-2250.7, 1195.1)] },
  amiralYellow: { style: LAMELLA, walls: ['#c3a56c'], brick: 1, tiles: 1, roof: 'gabled', joined: [8, 0.62, 4.4], balcony: { cols: ['#e3dfd2'], court: 1, every: 3, from: 1 } },
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [-2192.8, 1298.8, 'amiralGable'], [-2219.6, 1308.5, 'amiralGable'], [-2202.8, 1301, 'amiralWing'], [-2229.4, 1310.8, 'amiralWing'], [-2209.7, 1304.3, 'amiralLink'],
  [-2211.2, 1223.4, 'kaptenRow'], [-2230, 1192.9, 'kaptenRowCorner'], [-2251.4, 1205.8, 'kaptenRowNorth'], [-2255.4, 1299.4, 'amiralYellow'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
