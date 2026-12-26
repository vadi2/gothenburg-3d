// Utby's northern edge, x 5000 to 5300, z -4600 to -4010 (T56): the looks of the rows and of the brick houses by the wood, which stand in pipeline/far/utby-north-houses.json. The villas and the rows of 1936 get theirs in utby-hills.js.
// docs/reference/utby-north.md says what is measured and what is a guess.
import { LAMELLA } from '../styles.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { east, pane, rowHome } from './utbynas.js';

const AREA = [5000, -4600, 5300, -4010]; // x0, z0, x1, z1, m
const WHITE = '#e9e7df', LOOKS = {};

/**
 * Nine rows of four homes under orange and red tiles, one of them grey: one storey and a storey in the roof, with a broad dormer to the lane over every home and roof windows to the garden, and a small gabled porch before each door.
 * `to`: where the doors look, degrees from east over north. The colours of the walls are a guess.
 */
const DORMERS = { 97: '#e8e3d3', 78: '#e3d9ae', 70: '#e6e4dc', 5: '#e2d3b4' }, LOW = 40; // dm, the most of their eaves: where the ground falls more was measured
for (const [to, wall] of Object.entries(DORMERS)) LOOKS[`utbyNorthDormer${to}`] = rowHome(+to, 7.65, wall,
  [{ door: '#7a5238', u: 1.3, w: 0.95, glass: 1 }, { porch: '#b9b4a8', u: 0.8, w: 2, y: 2.6, deep: 1.5 }, pane(1, 3.1, 0.6, [1.5, 2.3]), pane(2, 4.6, 1.5, [1, 2.3])],
  [{ door: WHITE, u: 1, w: 0.95, glass: 1 }, pane(3, 2.2, 2.3, [0.8, 2.3]), pane(2, 5.4, 1.4, [1, 2.3])],
  { pitch: 0.75, boxes: { col: '#a5583f', bay: 7.65, sill: 0.4, wide: 2, to: east(+to) }, chimneys: [{ at: [0.25, 0.75], off: 0.1, size: [0.5, 0.5], up: 0.8, col: '#8a4a3a' }] });

/** Two sorts of rows from about 1970 under dark felt, with a shed before every second home: `Low` has its doors under a long roof in the south-west, `High` in the north-east. White gables, red-brown boards at the long sides. */
const BOARDS = '#8c4f3e', board = (u, w, y) => ({ board: BOARDS, u, w, y }), UNIT = 6.05;
const SPLIT = {
  High: [44, [{ door: '#39424a', u: 0.8, w: 0.95, glass: 1 }, { porch: '#4b545a', u: 0.5, w: 1.8, y: 2.5, deep: 1 }, pane(1, 2.2, 0.6, [1.2, 2.2]), pane(2, 3.7, 1.4, [1, 2.2]), board(0.4, 5.2, [2.75, 4.7]), pane(2, 0.9, 1.3, [3.4, 4.5]), pane(2, 3.7, 1.3, [3.4, 4.5])],
    [{ door: WHITE, u: 0.7, w: 0.9, glass: 1 }, pane(3, 1.8, 2.8, [0.5, 2.3]), board(0.4, 5.2, [2.75, 4.7]), pane(2, 0.9, 1.6, [3.3, 4.5]), pane(2, 3.4, 1.6, [3.3, 4.5])]],
  Low: [-136, [{ door: '#39424a', u: 0.8, w: 0.95, glass: 1 }, { porch: '#4b545a', u: 0.5, w: 1.8, y: 2.5, deep: 1 }, board(2.1, 3.5, [0.2, 2.6]), pane(2, 2.9, 1.9, [1, 2.2])],
    [{ door: WHITE, u: 0.7, w: 0.9, glass: 1 }, pane(3, 1.8, 2.8, [0.5, 2.3]), board(0.4, 5.2, [2.6, 3.9]), pane(2, 0.9, 1.4, [2.75, 3.8]), pane(2, 3.6, 1.4, [2.75, 3.8])]],
};
for (const [name, [to, front, back]] of Object.entries(SPLIT)) LOOKS[`utbyNorth${name}`] = rowHome(to, UNIT, WHITE, front, back, { pitch: 0.2, felt: '#434b52', chimneys: [{ at: [0.5], off: 0.12, size: [0.5, 0.5], up: 0.6, col: '#5d666b' }] });

/** The houses by the wood, side by side along the lane with a garage between each two: two storeys of orange brick without a window in the long sides, flat felt roofs. `to`: where the lane is, degrees; the doors there are a guess. */
const BRICK = '#b0683f';
function linked(to) {
  const lane = [{ door: '#5b4a3c', u: 0.7, w: 0.95, glass: 1 }, { porch: '#e2e0d8', u: 0.4, w: 1.8, y: 2.5, deep: 1.1 }, pane(2, 2.9, 1.8, [1, 2.2]), pane(2, 0.8, 1.4, [3.6, 4.8]), pane(2, 3.4, 1.4, [3.6, 4.8])];
  const garden = [{ door: WHITE, u: 0.7, w: 0.95, glass: 1 }, pane(3, 2.2, 2.8, [0.6, 2.2]), pane(3, 0.9, 2.2, [3.2, 4.8]), pane(2, 3.7, 1.5, [3.6, 4.8])];
  return { style: LAMELLA, walls: [BRICK], gable: BRICK, brick: 1, blind: 1, roof: 'flat', felt: '#3f464b', cap: '#e4e2da', noPlant: 1, stack: 0, terrace: { unit: 6.3, white: WHITE, alike: 1, fronts: [{ to: east(to), parts: lane }, { to: east(to + 180), parts: garden }] } };
}
// Middle of each house (x east, z south, metres) and its look
const { LOOKS: OWN, named: HOUSES } = nameLooks('utbyNorthBrick', [
  ...[[5218.1, -4249], [5227.4, -4245], [5236.1, -4240.1], [5244.3, -4234.4]].map((at) => [...at, linked(59)]), ...[[5252, -4227.9], [5259.4, -4220.9], [5266.5, -4214.1], [5275.2, -4205.9]].map((at) => [...at, linked(50)]),
  ...[[5238.7, -4270.9], [5251.6, -4264.1]].map((at) => [...at, linked(-119)]), ...[[5267.9, -4252.5], [5281, -4240.4], [5291.4, -4230.4]].map((at) => [...at, linked(-133)]),
]);
Object.assign(LOOKS, OWN);
export { HOUSES, LOOKS };

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!b.n || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] - 5 || x > AREA[2] || z < AREA[1] || z > AREA[3]) continue;
    if (b.d in DORMERS) { b.look = `utbyNorthDormer${b.d}`; b.h = Math.min(b.h, LOW); }
    else if (b.d === SPLIT.High[0]) b.look = 'utbyNorthHigh';
    else if (b.d === SPLIT.Low[0]) b.look = 'utbyNorthLow';
    else continue;
    found++;
  }
  return found;
}
