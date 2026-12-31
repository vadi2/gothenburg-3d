// The block of Enhörningen in Majorna beside the house of 1949 (majorna-forties.js): Amiralitetsgatan 19 of 2021, the younger row north of it, and
// the yellow house on its south-west corner. docs/reference/majorna-forties.md says what is seen and what is assumed.
import { inside } from '../shapes.js';
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

/** Which way the walls look, [east, north]. */
const STREET = [0.33, -0.944], YARD = [-0.33, 0.944], WEST = [-0.944, -0.33];

// Amiralitetsgatan 19 (Liljewall): yellow-grey brick, zinc on the roofs. The way in is the link: a door in the walls of `front` would be painted over. Places of the windows and balconies are read off the architects' photos, seen from outside left to right.
const NEW = { style: LAMELLA, walls: ['#a89880'], brick: 1, fresh: 1, plain: 1, sheet: '#a3b0b3', eaves: 0.2 };
const front = (to, panes, stack) => ({ kind: 'front', to, brick: 1, panes, stacks: [stack], out: 1.7, rail: '#8b9493' });

// The row of clay tiles on Kaptensgatan and its wing on the north side (1989), in the pieces of pipeline/blocks/kaptensgatan.py: bays towards the yard that stand out and go up past the
// eaves, each with a stairwell and a door to the street; where the roof beside it is lower, its end is a white wall. White balconies, one to a piece, on the long pieces one at each end.
const ROW = { style: LAMELLA, walls: ['#e6dfcb'], tiles: 1, joined: [8, 0.5, 2], upright: '#ece9e0', felt: '#d8bda9', sober: 1, stack: 0, seed: 120 };
const toYard = ([e, n], at = [0.5]) => ({ balcony: { cols: ['#eceae2'], to: [e, n], both: 1, min: 3, every: 1, from: 0, at } }), KAPTEN = [-0.87, -0.49], NORTH = [0.59, -0.81], ENDS = [0.18, 0.82];

export const LOOKS = {
  amiralGable: { ...NEW, roof: 'gabled', pitch: 0.72, shut: 1, hall: 7, art: [
    front(STREET, [[0.07, 0.29], [0.8, 0.92]], [0.34, 0.68]), front(YARD, [[0.47, 0.67], [0.84, 0.96]], [0.04, 0.4])] },
  amiralWing: { ...NEW, joined: [7.6, 0.36, 4], shut: 1, hall: 7, art: [
    front(STREET, [[0.8, 0.96]], [0.06, 0.62]), front(YARD, [[0.02, 0.34]], [0.42, 0.97]),
    { kind: 'front', to: WEST, brick: 1, panes: [[0.05, 0.18], [0.32, 0.45], [0.6, 0.7], [0.8, 0.95]] }] },
  amiralLink: { ...NEW, roof: 'flat', hall: 1, deck: ['#7d7350'], noPlant: 1, cap: '#8b9493' },
  kaptenRow: { ...ROW, ...toYard(KAPTEN) }, kaptenRowLong: { ...ROW, ...toYard(KAPTEN, ENDS) },
  kaptenNorth: { ...ROW, ...toYard(NORTH) }, kaptenNorthLong: { ...ROW, ...toYard(NORTH, ENDS) },
  kaptenRowCorner: { ...ROW, joined: [8, 0.5, 4.4], plain: 1 },
  amiralYellow: { style: LAMELLA, walls: ['#c3a56c'], brick: 1, tiles: 1, roof: 'gabled', joined: [8, 0.62, 4.4], balcony: { cols: ['#e3dfd2'], to: [0.96, 0.27], both: 1, every: 3, from: 1 } },
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [-2192.8, 1298.8, 'amiralGable'], [-2219.6, 1308.5, 'amiralGable'], [-2202.8, 1301, 'amiralWing'], [-2229.4, 1310.8, 'amiralWing'], [-2209.7, 1304.3, 'amiralLink'],
  [-2230, 1192.9, 'kaptenRowCorner'], [-2255.4, 1299.4, 'amiralYellow'],
];

// The row, piece by piece from the south end round to the west: middle, look, eaves in decimetres over the ground floor, floors, how high that floor lies in the game (metres), door. Eaves: the city's survey; the floors are counted from the height.
const PIECES = [
  [-2199.5, 1244.4, 'kaptenRow', 154, 5, 9.8], [-2202.6, 1241.7, 'kaptenRow', 169, 5, 9.8, [-2195.9, 1238.4]], [-2205.7, 1230.2, 'kaptenRowLong', 154, 5, 9.8],
  [-2212.6, 1223.8, 'kaptenRow', 169, 5, 9.8, [-2206.7, 1219.1]], [-2214.2, 1217.8, 'kaptenRow', 154, 5, 9.8], [-2217.1, 1211.1, 'kaptenRow', 154, 5, 8.2],
  [-2221.7, 1207.5, 'kaptenRow', 171, 5, 8.2, [-2215.8, 1202.7]], [-2222.9, 1202.5, 'kaptenRow', 154, 5, 8.2],
  [-2241.5, 1197, 'kaptenNorth', 111, 4, 7.4], [-2244.3, 1202.3, 'kaptenNorth', 127, 4, 7.4, [-2249.9, 1196.5]], [-2253.9, 1206, 'kaptenNorthLong', 111, 4, 7.4],
  [-2259.3, 1213.3, 'kaptenNorth', 127, 4, 7.4, [-2265, 1207.5]], [-2263.7, 1214.8, 'kaptenNorth', 111, 4, 7.4],
];
// Roof windows, x, z, …, and the two terraces cut into the slope towards the yard: the city's aerial photo of 2025, moved back by what it leans at that height.
const PANES = [-2198.7, 1239.1, -2209.6, 1220.2, -2213.6, 1220.3, -2216.3, 1224.1, -2214.7, 1226.6, -2219.5, 1203.5, -2222.5, 1204.1, -2224.3, 1210.1, -2240.5, 1205.4, -2245.5, 1202.4, -2247.5, 1200, -2262.5, 1211.6];
const TERRACES = [-2211.3, 1229.8, -2220.5, 1213.4];
/** Those of the places x, z, … that lie on the house `b`. */
const on = (b, places) => places.flatMap((x, i) => (i % 2 || !inside(b.r[0], x * 10, -places[i + 1] * 10) ? [] : [x, places[i + 1]]));
export const FLOORS = PIECES.map(([x, z, , , , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, [...HOUSES, ...PIECES.map(([x, z, look, h, floors]) => [x, z, look, h, 1, undefined, floors])], LOOKS);
  for (const b of buildings) {
    const piece = LOOKS[b.look] && houseAt(PIECES, b.r[0]);
    if (!piece) continue;
    b.e = b.h; b.floor = piece[5]; b.exact = 1; b.doors = piece[6] ?? []; b.pathDoors = undefined; // measured at the eaves, see isMeasured()
    const panes = on(b, PANES), terraces = on(b, TERRACES);
    b.tops = [...(panes.length ? [{ kind: 'pane', at: panes, w: 0.9, d: 1.1, col: '#5d7688' }] : []), ...(terraces.length ? [{ kind: 'terrace', at: terraces, w: 2.8, d: 2.4 }] : [])];
  }
  return found;
}
