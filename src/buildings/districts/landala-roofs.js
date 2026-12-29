// The roofs of Landala Egnahem, house by house: where each has dormers, on which side, how wide, where its chimneys and roof windows are and where a
// porch stands before a wall. Read off the city's aerial photo of 2025 (docs/reference/landala-egnahem.md says what is seen and what is guessed).
import { houseFrame, trimmed } from './dressed-roof.js';
import { isConvex, orient } from '../shapes.js';

// [x, z of the middle of a house or a pair under one roof, degrees from east to south of its ridge, then in metres along that ridge from the middle:
//  dormers on the slope to its left, looking along it (that is the north or east side here) and to its right: [middle, width, colour if it is sheet], …
//  the rest: `chimneys`, `lights` (on the right slope), `body`: [from, to along the ridge, from, to across it, right is positive], the house
//  without its porches where the map draws them as one, `porches`: [side, middle, width, depth], sides L and R of the ridge, or A and B, its beginning and end,
//  `eyes`: [colour of their sheet, [[side, middle], …]], small round dormers, `annexe`: [from, to along, from, to across, height, colour of its roof of sheet]]
const ROOFS = [
  [416, 2169.2, -32, [[-2.2, 2.6]], [[0.5, 2.8, '#9dbfae']], { chimneys: [-1.6] }],
  [299.2, 2200.2, 62, [[1.3, 5]], [[-0.7, 3]], { chimneys: [0.1] }],
  [316, 2193.5, 89, [], [[0.9, 4.5]], { chimneys: [-0.8] }],
  [354, 2194, 2, [[-0.2, 5]], [], { chimneys: [0.1], lights: [-2, 1.5] }],
  [374.2, 2194, 90, [[-0.9, 3]], [], { chimneys: [-2] }],
  [416, 2207.2, -32, [[-2, 2], [1.9, 2]], [[-2, 2], [1.9, 2]], { chimneys: [0.2] }],
  [433.5, 2195.5, 58, [[-2.1, 2], [3.1, 2]], [[-0.7, 2.4], [3.5, 2]], { chimneys: [0.2] }],
  [281, 2233.2, 57, [[0.6, 5]], [], { chimneys: [-1], lights: [0.8], body: [-5, 3.8, -4.7, 4.7], porches: [['B', -1.3, 3, 1.4]] }],
  [283.2, 2212.8, -48, [[-0.4, 3.6]], [], { chimneys: [0.5], lights: [-0.8, 1.3], porches: [['A', 0, 2, 1.6]] }],
  [321, 2229, -32, [[-0.2, 3.6]], [], { chimneys: [0], porches: [['A', 0, 2, 1.6]] }],
  [345, 2217, -11, [[-2.6, 2.2], [2.5, 2.2]], [[-3, 2.2], [2.1, 2.2]], { chimneys: [0.2] }],
  [371, 2215.8, 1, [[-2.9, 2.2], [3.3, 2.2]], [[-2.6, 2.2], [3.4, 2.2]], { chimneys: [0], porches: [['A', 0, 1.8, 1.2], ['B', 0, 1.8, 1.2]] }],
  [394.5, 2217.2, 8, [[-3, 1.8], [3.4, 1.8]], [], { chimneys: [-3.5, 2.7], porches: [['B', 0, 2, 1.6]] }],
  [449.5, 2220, 57, [[-5, 2], [-1, 2], [3, 2], [6.2, 2]], [[-3.8, 2.4], [3.8, 2.4]], { chimneys: [1.5], lights: [-5.5] }],
  [303, 2239.8, -31, [[-1.1, 3.6]], [], { chimneys: [0.4], porches: [['A', 0, 2, 1.6]] }],
  [338, 2251.5, 58, [[-2.1, 2.3], [1.9, 2.3]], [[-1.8, 2.8, '#8e907c'], [2.3, 2.6, '#8e907c']], { chimneys: [-4.2, 2.7] }],
  [362.2, 2242, 0, [[-2.2, 2.2], [2.6, 2.2]], [[-2.4, 2.2], [2.6, 2.2]], { chimneys: [0.2] }],
  [385, 2242.5, 2, [[-4, 2.3], [1.4, 2.3]], [[-3.7, 2.4], [1.4, 2.4]], { chimneys: [-1.5] }],
  [402.8, 2259.8, 56, [[-2.7, 2.4], [3.3, 2.4]], [[-2.6, 2.4], [2.5, 2.4]], { chimneys: [-3.9, 3.2] }],
  [417.8, 2243.8, 56, [[0.2, 4.5]], [[-3, 2.4], [3, 2.4]], { chimneys: [-1.4] }],
  [431.8, 2264.8, 56, [[-6, 2.2], [-1.3, 2.2], [2.3, 2.2]], [[-1.7, 2.4], [2.2, 2.4]], { chimneys: [-0.4], lights: [-5.3] }],
  [460.5, 2240, -33, [[-0.5, 3]], [], { chimneys: [0.5] }],
  [469.5, 2254.8, -33, [], [[1, 3]], { chimneys: [0.2] }],
  [321, 2282, -37, [[-2.4, 2.2], [2.6, 2.2]], [[-3, 2.4], [3.8, 2.4]], { chimneys: [0.1], lights: [-4.4, -1.4, 1.3, 4.1] }],
  [351, 2270.8, 51, [[0, 7]], [[-2.6, 2.4], [2.5, 3]], { chimneys: [-0.5] }],
  [367.8, 2285.5, 38, [[0, 8]], [[-1.7, 2.4], [2.3, 2.4]], { chimneys: [-3.7, 2.9], body: [-6.8, 6.8, -6, 4.4], porches: [['R', -4.6, 2.8, 1.4], ['R', 4.5, 2.9, 1.5]] }],
  [415, 2279, 58, [[-2.4, 2], [2.4, 4.5]], [[-2.6, 2.4], [2.5, 2.4]], { chimneys: [-0.4], lights: [-4.4] }],
  [446.8, 2285.8, 57, [[-2.5, 2.6], [4, 5.5]], [[-2.8, 2.6], [2.1, 2.4]], { chimneys: [-4.1, 3.3], body: [-7.6, 7.6, -3.8, 5.8] }],
  [478.8, 2268.8, -32, [[-1.6, 3]], [], { chimneys: [0.4] }],
  [493, 2286, 57, [[-2.8, 2.2], [3.1, 2.2]], [[-2.9, 2.4], [2.9, 2.4]], { chimneys: [-0.4] }],
  [304.2, 2299.8, 28, [[0.4, 3.4]], [], { chimneys: [-0.4], lights: [1.3] }],
  [341.8, 2299.8, 40, [[-2.7, 2.2], [2.6, 2.2]], [[-2.7, 2.5], [2.7, 2.5]], { chimneys: [-0.6], lights: [-4.6, -2.5] }],
  [384, 2299.5, 38, [[-3.1, 2.4], [3, 2.4]], [[-3.2, 2.6], [2.9, 2.6]], { chimneys: [-0.4] }],
  [401.8, 2313.8, 38, [[-3.3, 1.4], [1.5, 4.4]], [[-2.2, 2.6], [2.2, 2.6]], { chimneys: [-0.2], body: [-7.1, 7.1, -5.5, 4.2], porches: [['R', -5, 2.8, 1.3], ['R', 4.8, 2.9, 1.3]] }],
  [427, 2296.8, 57, [[-2.7, 2.6], [3.8, 2.4]], [[-2.7, 2.4], [2.6, 2.4]], { chimneys: [-4, 3.5] }],
  [463, 2306, 56, [[-3.5, 3], [3.3, 6.4]], [[-2, 2.4], [3.5, 6]], { chimneys: [-0.5] }],
  [301, 2325, -20, [[0.3, 3]], [], { chimneys: [0.3] }],
  [361.8, 2314.5, 38, [[-2.1, 2.2], [2.6, 2.4]], [[-2.8, 2.4], [2.5, 2.4]], { chimneys: [-0.7], lights: [-4.5, -2] }],
  [385, 2333, 38, [[-4.3, 2.4], [0.9, 2.4], [5.5, 2.4]], [[-4.5, 2.2], [0.7, 2.2], [5.1, 2.2]], { chimneys: [-2.1], body: [-7.8, 7.8, -3.6, 5.1], porches: [['L', -5.7, 3.4, 1.5], ['L', 2.2, 3.4, 1.5]] }],
  // The two long rows of 1921: hipped, with small round dormers half way up, also over the ends, and red boards at the corners.
  [433.8, 2325, -33, [], [], { chimneys: [-9, 0, 9], row: 1, eyes: ['#c4675c', [['L', -13], ['L', -4.4], ['L', 4.4], ['L', 13], ['R', -4.4], ['R', 4.4], ['A', -2], ['A', 2.2], ['B', -2.2], ['B', 2]]] }],
  [491.5, 2331.8, 57, [], [], { chimneys: [-8, 0, 8], row: 1, eyes: ['#4a4f52', [['L', -11], ['L', -4], ['L', 4], ['L', 11], ['R', -4], ['R', 4], ['A', -2], ['A', 2.2], ['B', -2.2], ['B', 2]]] }],
  [513, 2318, 57, [[0.8, 3.4]], [], { chimneys: [0.4], lights: [-1.4, 2] }],
  [320.2, 2340, 15, [[0.1, 3.6]], [], { chimneys: [-1.1], body: [-5.9, 4.8, -4.2, 4.2], porches: [['B', -1.9, 3, 1.1]] }],
  [343.8, 2347.8, 22, [[-2, 2.2], [2.5, 2.2]], [[-1.8, 2.3], [1.9, 2.3]], { chimneys: [-0.6], body: [-6.7, 5.6, -4.4, 4.4], porches: [['B', 0, 2.9, 1.1]] }],
  [367, 2357.8, 29, [[1, 3.4]], [[-2.9, 2.4], [2.5, 2.4]], { chimneys: [-0.3] }],
  [405, 2350, 38, [[-2.1, 2.2], [2.6, 2.4]], [[-2.8, 2.4], [2.5, 2.4]], { chimneys: [-0.3] }],
  [526, 2339, -32, [], [], { chimneys: [0.5] }],
  [533, 2353.8, -30, [[-1.3, 2.6], [2.4, 2.2]], [], { chimneys: [-0.2], body: [-5.7, 5.7, -3.9, 3.9] }],
  [388.8, 2371.5, 35, [[-5.6, 2], [-1.6, 1.6], [1.6, 1.8], [5, 2]], [[-1.8, 2.2], [2.1, 2.2]], { chimneys: [-0.4] }],
  [433.8, 2365, 58, [[-3.3, 2.2], [2.5, 2.2]], [[-2.2, 2.4], [3, 2.4]], { chimneys: [-0.1] }],
  [480.8, 2373.8, -33, [[-2.4, 2.8], [2.7, 2]], [[-2.2, 2.7, '#a6a184'], [2.3, 2.4, '#a6a184']], { chimneys: [0], body: [-7.2, 7.2, -6, 3.5], porches: [['R', -5, 3, 1.4], ['R', 5.2, 4, 2.5]] }],
  [506.2, 2367.8, 57, [[-2.3, 2.8], [2.5, 2.8]], [[-2.5, 2.8], [2.5, 2.8]], { chimneys: [0.2], lights: [6.2], body: [-7.8, 7.8, -5.6, 4], porches: [['R', -5.1, 3.6, 1.5]] }],
  [540.8, 2369, -26, [[0.3, 2.4], [2.7, 1.6]], [], { chimneys: [0.8], body: [-4.2, 6.3, -4.1, 4.1], porches: [['A', -1, 3, 2]] }],
  [409.8, 2386, 39, [[-2, 2.2], [2.2, 2.2]], [[-1.9, 2.2], [2.2, 2.2]], { chimneys: [0] }],
  [456.8, 2390.5, -34, [[-2.5, 2], [3.1, 1.8]], [[-2.4, 2.2, '#a6a184'], [2.5, 2.2, '#a6a184']], { chimneys: [0.2], body: [-7.8, 7.8, -5.3, 3.9], porches: [['R', 0, 4, 1.4]] }],
  [525.5, 2406.5, -29, [[-0.8, 2.4]], [[-0.6, 2]], { chimneys: [0.2] }],
  [550, 2388, -18, [[2.5, 3], [-2.2, 4.8]], [], { chimneys: [0.5], body: [-5.2, 5.2, -4, 6.5], porches: [['L', 1.35, 7.5, 2.4]] }],
  [443, 2413, 47, [], [[-3.2, 2.2], [0.6, 2.2]], { chimneys: [-1.6], body: [-6.3, 6.3, -0.3, 8.5], annexe: [-5, 5.7, -4.4, -0.3, 3, '#b8675c'] }],
  [466, 2425.8, -11, [[-1, 2.6], [1.8, 1.8]], [], { chimneys: [0.5], porches: [['A', 0, 2, 1.6]] }],
  [486, 2421.8, -21, [[-1.2, 2.6], [1.7, 1.8]], [], { chimneys: [1], porches: [['A', 0, 2, 1.6]] }],
  [506, 2415, -28, [[-0.7, 3.2]], [[0.1, 2.4]], { chimneys: [0.6] }],
  // Skjutbanegatan, 1917: all after one drawing, on a high foot of stone; the heritage report of the city's south has photos of them.
  [553, 2433, -28, [[-2.3, 2.6], [3.3, 1.8]], [[-2.2, 2.4], [2.6, 2.1]], { chimneys: [0], lights: [-1.2, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [515.5, 2453, -26, [[-2.7, 2.6], [3.1, 1.8]], [[-2.5, 2.4], [2.6, 2.1]], { chimneys: [0.2], lights: [-1.2, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [534.6, 2443, -28, [[-2.3, 2.6], [3, 1.8]], [[-2.4, 2.4], [2.3, 2.1]], { chimneys: [-0.2], lights: [-1.4, 1], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [478, 2472, -27, [[-2.6, 2.6], [3.1, 1.8]], [[-2.2, 2.4], [2.6, 2.1]], { chimneys: [0.1], lights: [-1.4, 1.3], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [497.5, 2463.1, -25, [[-2.5, 2.6], [3, 1.8]], [[-2, 2.4], [2.7, 2.1]], { chimneys: [0.2], lights: [-1.4, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
];

/** Gives the houses of the list their dormers, chimneys and porches; `homes`: the houses on the hill. */
export function settleRoofs(homes) {
  for (const b of homes) for (const roof of ROOFS) {
    const [x, z, angle, left, right, more] = roof, frame = houseFrame(x, z, angle);
    const { from, to, across } = frame.reach(b.r[0]);
    if (Math.abs(across) > 2 || Math.abs(from + to) > 10) continue;
    const mine = (u) => u >= from && u < to; // of a pair each house has its own part
    const porches = (more.porches ?? []).filter(([side, u]) => (side === 'A' ? from < -1 : side === 'B' ? to > 1 : mine(u)));
    const bent = !!more.body && !isConvex(orient(b.r[0], true)); // on the map: the count of such houses in extrude.js goes by that
    if (more.body) b.r = [trimmed(frame, more.body, from, to)];
    b.way = [frame.ux, -frame.uz];
    if (!more.row) b.look = more.high ? 'egnahemHigh' : porches.length ? 'egnahemPorch' : 'egnahem';
    delete b.gables; delete b.attic;
    b.dressed = {
      bent, place: [x, z, angle],
      dormers: [...left.map((d) => [-1, ...d]), ...right.map((d) => [1, ...d])].flatMap((d) => part(d, from, to)),
      chimneys: more.chimneys.filter(mine), lights: (more.lights ?? []).filter(mine), porches,
      eyes: more.eyes, annexe: more.annexe, corners: more.row && '#9a4a3c', deep: more.high ? 1.3 : 0.9,
    };
    break;
  }
}

/** The part of a dormer over the house from `from` to `to`: each half of a pair draws its own. */
function part([side, u, wide, ...rest], from, to) {
  const a = Math.max(u - wide / 2, from), b = Math.min(u + wide / 2, to);
  return b - a < 0.6 ? [] : [[side, (a + b) / 2, b - a, ...rest]];
}
