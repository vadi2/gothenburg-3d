// The blocks of 2013 on Vänortsgatan in Bosgården, Mölndal: white walls six storeys high with windows and dark boards that step sideways from floor to floor, shafts of brown brick a storey higher
// with a strip of glazed balconies beside them, balconies to the yards; and two rows of white terraced homes before them. What was seen and what is a guess: docs/reference/bosgarden.md.
// Outlines and heights: pipeline/blocks/vanortsgatan.py.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const WHITE = '#dcddd8', BRICK = '#6f5147', DARK = '#3d444a', FRAME = '#4a4f52', FELT = '#8f8d87', GLASS = '#aebbc0', DOOR = '#4b4f50', STOREY = 3, LEVELS = 6;
const flat = (wall, more) => ({ style: LAMELLA, walls: [wall], gable: wall, blind: 1, plain: 1, fresh: 1, stack: 0, roof: 'flat', felt: FELT, cap: '#c9cac6', board: 0.25, noPlant: 1, ...more });
/** Floor by floor, from the one below the entrance: the ground falls seven metres along the western block, and a window that would lie in the ground is left out by terrace.js. */
const upTo = (n, make) => Array.from({ length: n + 1 }, (_, i) => make(i - 1, (i - 1) * STOREY)).flat();
const DEEP = -9; // further down than the ground anywhere: a board stops at the foot of its wall

/** Towards the streets: on every floor single windows and, between them, long ones that go on as a dark board. Every third floor has the same pattern. `n`: which one the ground floor has. */
const PATTERN = [[[0.3, 1.3], [1, 3.6], [0.6, 1.3], [1.5, 1.3]], [[0.9, 4.4], [0.7, 1.3], [1.6, 2.7]], [[1.8, 1.3], [0.5, 1.3], [1.3, 4.1], [0.8, 1.3]]]; // [wall before it, its length], metres
const street = (L, n = 0) => upTo(LEVELS, (f, y) => {
  const row = PATTERN[(f + n + 3) % 3], parts = [];
  for (let u = 0.4, i = 0; ; i++) {
    const [gap, wide] = row[i % row.length], at = u + gap;
    u = at + wide;
    if (u > L - 0.5) return parts;
    if (wide > 1.3 && f >= 0) parts.push({ board: DARK, raised: 1, u: at + 1.2, w: wide - 1.2, y: [y + 0.95, y + 2.15] });
    parts.push({ win: 1, u: at, w: 1.3, y: [y + 0.95, y + 2.15] });
  }
});
/** Glazed balconies one above the other, `w` metres wide: glass from floor to floor behind a low front, dark edges between. */
const glazed = (u, w, n = LEVELS) => [{ board: DARK, raised: 1, u, w, y: [DEEP, n * STOREY - 0.1] }, ...upTo(n, (f, y) => [{ win: Math.round(w / 0.9), u: u + 0.12, w: w - 0.24, y: [y + 1.1, y + 2.75] }, { board: GLASS, raised: 1, off: 0.03, u: u + 0.05, w: w - 0.1, y: [y + 0.15, y + 1.05] }])];
/** Towards the yards: a window and a door to the balcony by turns, windows only up to the ground floor. `door`: metres to the entrance. */
const yard = (L, door) => {
  const n = Math.max(1, Math.round(L / 3.9)), bay = L / n;
  return [...upTo(LEVELS, (f, y) => Array.from({ length: n }, (_, i) => {
    const m = (i + 0.5) * bay, out = L > 9 && i % 2 === 0 && f > 0, at = Math.min(L - 3.1, Math.max(3.1, m)); // a balcony keeps clear of the corners
    if (door && f <= 0 && Math.abs(m - door) < 1.9) return [];
    return out ? [{ balcony: GLASS, u: at - 1.6, w: 3.2, y, deep: 1.4 }, { win: 2, u: at - 1, w: 2, y: [y + 0.1, y + 2.2] }] : [{ win: 2, u: m - 0.85, w: 1.7, y: [y + 0.85, y + 2.2] }];
  }).flat()), ...(door ? [{ door: DOOR, glass: 1, over: 1, u: door - 0.55, w: 1.1 }] : [])];
};
/** Walls given as [x, z, x, z, which, ...]: from their left end to their right one, seen from outside, `make` gets their length. */
const walls = (rows) => ({ white: FRAME, alike: 1, homes: rows.map(([x0, z0, x1, z1, make, ...rest]) => ({ line: [x0, -z0, x1, -z1], parts: make(Math.hypot(x1 - x0, z1 - z0), ...rest) })) });
const corner = (L) => glazed(0.3, L - 0.6);

const WEST = walls([
  [2573.8, 4687.6, 2580.2, 4687, yard], [2580.2, 4687, 2579.9, 4683.9, yard], [2581.4, 4683.7, 2580.6, 4675.8, street, 1], [2580.6, 4675.8, 2572.9, 4676.6, street],
  [2563.4, 4677.5, 2543.5, 4679.4, street, 2], [2543.5, 4678.7, 2539.6, 4679, corner], [2539.6, 4679, 2538.4, 4681.9, corner],
  [2536.2, 4681, 2528.6, 4699.3, street, 1], [2524.7, 4708.5, 2519.7, 4720.7, street], [2515.6, 4730.4, 2512, 4739.2, street, 2], [2512, 4739.2, 2519.7, 4742.4, street, 1],
  [2520.4, 4740.8, 2523.4, 4742.1, yard], [2523.4, 4742.1, 2525.7, 4736.6, yard], [2525.7, 4736.6, 2529.1, 4738, yard], [2529.1, 4738, 2533.6, 4727, yard, 6], [2533.6, 4727, 2530.3, 4725.6, yard],
  [2530.3, 4725.6, 2534.9, 4714.6, yard], [2534.9, 4714.6, 2538.2, 4716, yard], [2538.2, 4716, 2542.7, 4705.2, yard, 5.9], [2542.7, 4705.2, 2539.3, 4703.8, yard],
  [2539.3, 4703.8, 2543.9, 4692.7, yard], [2543.9, 4692.7, 2547.4, 4694.2, yard], [2547.4, 4694.2, 2549.2, 4690, yard, 2.3], [2549.2, 4690, 2561.8, 4688.8, yard],
  [2561.8, 4688.8, 2562.2, 4692.5, yard], [2562.2, 4692.5, 2574.2, 4691.3, yard, 6], [2574.2, 4691.3, 2573.8, 4687.6, yard],
]);
const EAST = walls([
  [2652.7, 4706.6, 2653.9, 4712.4, yard], [2653.9, 4712.4, 2657.3, 4711.7, yard], [2657.6, 4713, 2665.3, 4711.4, street, 2], [2665.3, 4711.4, 2662.9, 4699.5, street, 1], [2661, 4690.2, 2656.8, 4669.6, street],
  [2656.8, 4669.6, 2644.3, 4672.2, (L) => [...street(L - 5.3), ...glazed(L - 4.8, 4.5)]], [2644.1, 4669.8, 2635.9, 4670.6, street, 1], [2626.5, 4671.5, 2612.2, 4672.9, street, 2], [2602.8, 4673.8, 2595.2, 4674.5, street],
  [2595.2, 4674.5, 2596.3, 4685.7, street, 1], [2596.3, 4685.7, 2602.6, 4685, yard], [2602.6, 4685, 2602.9, 4688.4, yard], [2602.9, 4688.4, 2614.8, 4687.3, yard, 6], [2614.8, 4687.3, 2614.5, 4683.9, yard],
  [2614.5, 4683.9, 2626.5, 4682.7, yard], [2626.5, 4682.7, 2626.9, 4686.2, yard], [2626.9, 4686.2, 2638.8, 4685, yard, 6], [2638.8, 4685, 2638.5, 4681.5, yard], [2638.5, 4681.5, 2647.1, 4680.6, yard],
  [2647.1, 4680.6, 2650, 4695.2, yard, 5.6], [2650, 4695.2, 2646.5, 4695.9, yard], [2646.5, 4695.9, 2648.8, 4707.4, yard, 5.8], [2648.8, 4707.4, 2652.7, 4706.6, yard],
]);
/** A shaft of brick. Its front in three parts: bare brick up to the box on the roof, the balconies, and a white part with windows, which ends a storey lower; from the left, or with `turned` from the right. */
const shaft = (to, turned) => {
  const white = turned ? 0 : 6.4;
  return flat(BRICK, { brick: 1, terrace: { unit: 9.6, white: FRAME, alike: 1, fronts: [{ to, parts: [
    ...glazed(3.3, 3), { board: WHITE, raised: 1, u: white, w: 3.2, y: [DEEP, 18.1] }, ...upTo(LEVELS, (f, y) => [{ win: 1, u: white + [0.5, 1.4, 0.8][(f + 3) % 3], w: 1.3, y: [y + 0.95, y + 2.15] }]),
  ] }] } });
};

// The rows: home by home, dark glass and white boards to the north, a wide window under each roof to the south, and doors to the terraces between.
const NORTH = [-0.3, 0.95], SOUTH = [0.3, -0.95];
const pair = (y, u, w) => ({ win: Math.round(w / 1.1), u, w, y: [y, y + 1.5] });
const LOW = flat(WHITE, { terrace: walls([
  [2591, 4711.1, 2555.1, 4722.1, (L) => [0, 1, 2, 3].flatMap((i) => [{ board: DARK, raised: 1, u: 0.2, w: 1.2, y: [DEEP, 6.6] }, { board: DARK, raised: 1, u: 3.4, w: 1.6, y: [DEEP, 6.6] }, { door: DOOR, over: 1, u: 3.6, w: 1.1 }, { win: 1, u: 0.3, w: 1, y: [3.9, 5.4] }, { win: 1, u: 3.6, w: 1.1, y: [3.9, 5.4] }, pair(0.9, 6.2, 2.2), pair(4, 6.2, 2.2)].map((p) => ({ ...p, u: p.u + (i * L) / 4 })))],
  ...[[2560, 4727.7, 2566.7, 4725.7], [2569.7, 4724.8, 2575.5, 4723], [2578.5, 4722.1, 2584.3, 4720.3], [2587.3, 4719.4, 2593, 4717.7]].map((at) => [...at, (L) => [pair(0.7, L / 2 - 1.8, 3.6), pair(4, L / 2 - 1.8, 3.6)]]),
  ...[[2556.3, 4724.7, 2558.8, 4723.9], [2565.5, 4721.8, 2568.5, 4720.9], [2574.3, 4719.2, 2577.3, 4718.2], [2583.1, 4716.5, 2586.1, 4715.5]].map((at) => [...at, (L) => [{ win: 2, u: L / 2 - 0.9, w: 1.8, y: [3.7, 5.9] }]]),
]) });
const LONG = flat(WHITE, { terrace: { unit: 5.5, white: FRAME, alike: 1, fronts: [
  { to: NORTH, parts: [{ board: DARK, raised: 1, u: 0.8, w: 2.7, y: [3, 5.6] }, { win: 3, u: 1, w: 2.3, y: [3.5, 5.2] }, { win: 2, u: 1, w: 1.8, y: [0.9, 2.2] }, { door: DOOR, over: 1, u: 3.9, w: 1.05 }] },
  { to: SOUTH, unit: 2.5, parts: [{ win: 2, u: 0.35, w: 1.7, y: [0.3, 2.2] }, { win: 2, u: 0.35, w: 1.7, y: [3.3, 5.3] }] },
] } });
const deck = flat(WHITE, { felt: '#b5a794', terrace: { unit: 3, white: FRAME, alike: 1, fronts: [{ to: SOUTH, parts: [{ win: 2, u: 0.5, w: 2, y: [0.2, 2.3] }] }] } });

export const LOOKS = {
  vanWest: flat(WHITE, { terrace: WEST }), vanEast: flat(WHITE, { terrace: EAST }),
  vanShaftNorth: shaft([-0.1, 0.995], 1), vanShaftWest: shaft([-0.92, 0.38]), vanShaftEast: shaft([0.98, 0.2]),
  vanRowWest: LOW, vanRowEast: LONG, vanDeck: deck,
};
// The middle of each house, x and z.
const HOUSES = {
  vanWest: [[2546.7, 4709.1]], vanEast: [[2630.25, 4691.3]],
  vanShaftNorth: [[2568.55, 4681.3], [2607.9, 4677.6], [2631.6, 4675.35]], vanShaftWest: [[2530.6, 4705.55], [2521.6, 4727.2]], vanShaftEast: [[2657.75, 4695.7]],
  vanRowWest: [[2574.05, 4719.85]], vanRowEast: [[2629.8, 4730.6]],
  vanDeck: [[2558.15, 4726.2], [2567.6, 4723.3], [2576.4, 4720.6], [2585.2, 4717.95], [2621.55, 4736.1], [2626.75, 4734.65], [2631.95, 4733.2], [2637.45, 4731.7], [2643.2, 4730.15]],
};
/** The parts of a block are one house on a slope: they share a ground floor. [x, z, metres above the sea]; x 2594 lies between the western houses and the eastern ones. */
export const FLOORS = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, /Row|Deck/.test(look) ? (x < 2594 ? 5.74 : 3.48) : x < 2594 ? 8.55 : 3.42]));

export function settle(buildings) {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
  for (const b of buildings) if (b.look in LOOKS) { b.floor = houseAt(FLOORS, b.r[0])[2]; b.exact = 1; }
  return found;
}
