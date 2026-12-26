// The 44 patio houses of Prästgårdsängen in Lunden, 1965: one floor of red brick round a square court, black boards up to a flat roof of felt.
// The northern wing stands a step above the rest. Read off the city's aerial photo of 2025: docs/reference/lunden.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const BOARDS = '#43403d', TURN = 8 * Math.PI / 180, SOUTH = [Math.sin(TURN), Math.cos(TURN)], EAST = [Math.cos(TURN), -Math.sin(TURN)]; // they all stand turned by about 8 degrees
const NORTH = [-SOUTH[0], SOUTH[1]]; // as [east, north]: SOUTH is [x, z]
const STEP = -5.6; // m from the middle of a house, south: where the higher wing ends
const UP = 1; // m, how much higher it is: a guess from its shadow

// [middle x east, z south, length from north to south, width in metres, height in decimetres, side of its lane, 1 for a row of roof lights along the step]
const HOUSES = [
  [2500.3, 280.9, 19.3, 17, 34, 'w', 0], [2460.2, 310.6, 19.4, 15.8, 34, 'w', 0], [2462.9, 330, 19.7, 15.9, 34, 'w', 0], [2433.5, 314.4, 19.2, 16.3, 36, 'e', 0],
  [2417.7, 316.6, 19.2, 15.8, 32, 'w', 0], [2392.2, 327.6, 19, 16.4, 34, 'e', 0], [2395.1, 346.4, 19.1, 16.5, 35, 'e', 0], [2397.8, 365.6, 19.9, 16.5, 34, 'e', 0],
  [2423.4, 355.8, 20.4, 15.7, 26, 'w', 1], [2420.5, 335.9, 20, 15.7, 28, 'w', 0], [2436.2, 333.7, 19.8, 16.2, 34, 'e', 0], [2439.2, 353.3, 20, 16.3, 28, 'e', 1],
  [2465.7, 349.8, 20.5, 15.9, 33, 'w', 1], [2524.2, 341.5, 20.3, 16.5, 30, 'e', 1], [2508.4, 343.6, 20.1, 15.6, 30, 'w', 1], [2481.7, 347.4, 20.5, 16.5, 32, 'e', 1],
  [2478.8, 327.7, 19.4, 16.4, 34, 'e', 0], [2476.2, 308.4, 19.5, 16.4, 34, 'e', 0], [2502.9, 300.6, 20.5, 17, 30, 'w', 0], [2505.7, 324.1, 19.3, 15.6, 34, 'w', 0],
  [2521.5, 321.9, 19.3, 16.5, 33, 'e', 0], [2548.2, 318, 19, 16, 35, 'w', 0], [2563.9, 316, 18.9, 16.2, 35, 'e', 0], [2566.8, 335.4, 20.3, 16.1, 32, 'e', 1],
  [2550.8, 337.6, 20.7, 16, 32, 'w', 1], [2652.6, 323.9, 20.2, 16.1, 27, 'e', 1], [2691.1, 289.8, 19.7, 15.9, 31, 'e', 0], [2675.1, 291.9, 19.7, 16.3, 30, 'w', 0],
  [2649.7, 304, 20, 15.9, 31, 'e', 1], [2633.7, 306.4, 20, 16.5, 33, 'w', 0], [2636.4, 326.2, 20.2, 16.5, 26, 'w', 0], [2607.2, 310, 19.2, 15.8, 34, 'e', 0],
  [2609.9, 329.6, 20.4, 15.8, 30, 'e', 1], [2594, 331.9, 20.5, 16.5, 29, 'w', 1], [2591.3, 312.3, 19.5, 16.5, 35, 'w', 0], [2630.3, 282.3, 20, 16.2, 31, 'w', 0],
  [2627.7, 262.9, 19.3, 16.3, 38, 'w', 0], [2625.2, 243.4, 20, 16.3, 44, 'w', 1], [2685.6, 250.6, 19.6, 15.6, 44, 'e', 1], [2669.8, 252.7, 19.6, 16.4, 47, 'w', 1],
  [2643.7, 260.8, 19.3, 15.9, 32, 'e', 0], [2646.2, 280.1, 19.9, 15.9, 28, 'e', 1], [2672.4, 272.3, 20, 16.4, 40, 'w', 0], [2688.4, 270.1, 20, 15.7, 38, 'e', 0],
];
const COPPER = new Set(['2508.4,343.6']); // its whole roof is green
const GLAZED = { '2630.3,282.3': [-2.9, 4.8, -1.7, 5.3] }; // a court under a glass roof: from, to, metres south, then east
// Fields of solar cells: middle in metres south and east of that of the house, size east by south.
const CELLS = { '2524.2,341.5': [[-0.5, -6.2, 3.2, 7]], '2625.2,243.4': [[-1, -6.4, 2.7, 6.5], [0, 5.2, 5, 7]] };
// Hoods of vents and small roof lights, metres south and east: usual places, the same on every house.
const VENTS = [[-1.5, 6.6], [4, -6.3], [6.6, -1.8], [6.4, 4.8], [8.6, 1.5]];

const at = ([x, z], u, v) => [x + u * SOUTH[0] + v * EAST[0], z + u * SOUTH[1] + v * EAST[1]];
const corners = (h, u0, u1, v0, v1) => [[u0, v0], [u0, v1], [u1, v1], [u1, v0]].flatMap(([u, v]) => at(h, u, v));

function look(house) {
  const [x, z, long, wide, high, side] = house, glass = GLAZED[`${x},${z}`], out = side === 'e' ? [wide / 2, wide / 2 + 1.4] : [-wide / 2 - 1.4, -wide / 2];
  const roof = { at: corners(house, 2.4, 5.2, ...out), skin: 'verdigris' }; // over the door
  return {
    style: LAMELLA, plain: 1, hall: 1, walls: ['#96584a', '#8e5244'], brick: 1, roof: 'flat', cap: BOARDS, board: 0.85,
    // 0.4 m in from the rectangle, because not every house is quite one.
    tower: { ring: corners(house, -long / 2 + 0.4, STEP, -wide / 2 + 0.4, wide / 2 - 0.4).map((c, i) => (i % 2 ? -c : c)), h: high / 10 + UP, wall: BOARDS, gable: BOARDS, blind: 1, cap: BOARDS, noPlant: 1 },
    works: [{ ...roof, walls: 0.05 }, { ...roof, walls: -0.2 }, ...(glass ? [{ at: corners(house, ...glass), skin: 'green', walls: 0.3 }] : [])],
  };
}

const name = (i) => `lundenPatio${i}`;
export const LOOKS = Object.fromEntries(HOUSES.map((h, i) => [name(i), look(h)]));

const row = (house, list) => list.flatMap(([u, v]) => at(house, u, v));
/** What lies and stands on the lower roof, for ../slope-works.js. */
function tops(house) {
  const [x, z, , wide, , , lights] = house, cells = CELLS[`${x},${z}`] ?? [], free = VENTS.filter(([u, v]) => !cells.some(([a, b, w, d]) => Math.abs(u - a) < d / 2 + 0.5 && Math.abs(v - b) < w / 2 + 0.5));
  return [
    { kind: 'stack', w: 0.55, d: 0.55, up: 0.45, col: '#b9bcb8', way: NORTH, at: row(house, free) },
    ...(lights ? [{ kind: 'pane', w: 1.2, d: 0.8, col: '#b4c9c0', way: NORTH, at: row(house, [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => [STEP + 0.7, k * wide / 7])) }] : []),
    ...cells.map(([u, v, w, d]) => ({ kind: 'solar', w, d, way: NORTH, at: at(house, u, v) })),
  ];
}

/** Sets looks and roofs of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, , , high], i) => [x, z, name(i), high, 1, COPPER.has(`${x},${z}`) ? '#7fa294' : undefined]), LOOKS);
  for (const b of buildings) if (b.look?.startsWith('lundenPatio')) b.tops = tops(HOUSES[+b.look.slice(11)]);
  return found;
}
