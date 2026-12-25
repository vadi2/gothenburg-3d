// The roofs of Landala Egnahem, house by house: where each has dormers, on which side, how wide, where its chimneys and roof windows are and where a
// porch stands before a gable. Read off the city's aerial photo of 2025 (docs/reference/landala-egnahem.md says what is seen and what is guessed).
import { houseFrame, trimmed } from './dressed-roof.js';

// [x, z of the middle of a house or a pair under one roof, degrees from east to south of its ridge, then in metres along that ridge from the middle:
//  dormers on the slope to its left, looking along it (that is the north or east side here) and to its right: [middle, width, colour if it is sheet], …
//  the rest: `chimneys`, `lights` (on the right slope), `body`: [from, to along the ridge, from, to across it, right is positive], the house
//  without its porches where the map draws them as one, `porches`: [side, middle, width, depth], sides L and R of the ridge, or A and B, its beginning and end,
//  `eyes`: [colour of their sheet, [[side, middle], …]], small round dormers, `annexe`: [from, to along, from, to across, height, colour of its roof of sheet]]
const ROOFS = [
  [416, 2171, -32, [[-2.2, 2.6]], [[0.5, 2.8, '#9dbfae']], { chimneys: [-1.6] }],
  [299, 2202, 62, [[1.3, 5]], [[-0.7, 3]], { chimneys: [0.1] }],
  [316, 2195, 89, [], [[0.9, 4.5]], { chimneys: [-0.8] }],
  [354, 2196, 2, [[-0.2, 5]], [], { chimneys: [0.1], lights: [-2, 1.5] }],
  [374, 2196, -90, [], [[0.9, 3]], { chimneys: [2] }],
  [416, 2209, -32, [[-2, 2], [1.9, 2]], [[-2, 2], [1.9, 2]], { chimneys: [0.2] }],
  [434, 2197, 58, [[-2.1, 2], [3.1, 2]], [[-0.7, 2.4], [3.5, 2]], { chimneys: [0.2] }],
  [281, 2235, 57, [[0.6, 5]], [], { chimneys: [-1], lights: [0.8], body: [-5, 3.8, -4.7, 4.7], porches: [['B', -1.3, 3, 1.4]] }],
  [283, 2215, -48, [[-0.4, 3.6]], [], { chimneys: [0.5], lights: [-0.8, 1.3], porches: [['A', 0, 2, 1.6]] }],
  [321, 2229, -32, [[-0.2, 3.6]], [], { chimneys: [0], porches: [['A', 0, 2, 1.6]] }],
  [345, 2218, -11, [[-2.6, 2.2], [2.5, 2.2]], [[-3, 2.2], [2.1, 2.2]], { chimneys: [0.2] }],
  [371, 2217, 1, [[-2.9, 2.2], [3.3, 2.2]], [[-2.6, 2.2], [3.4, 2.2]], { chimneys: [0], porches: [['A', 0, 1.8, 1.2], ['B', 0, 1.8, 1.2]] }],
  [395, 2219, 8, [[-3, 1.8], [3.4, 1.8]], [], { chimneys: [-3.5, 2.7], porches: [['B', 0, 2, 1.6]] }],
  [450, 2221, 57, [[-5, 2], [-1, 2], [3, 2], [6.2, 2]], [[-3.8, 2.4], [3.8, 2.4]], { chimneys: [1.5], lights: [-5.5] }],
  [303, 2241, -31, [[-1.1, 3.6]], [], { chimneys: [0.4], porches: [['A', 0, 2, 1.6]] }],
  [338, 2253, 58, [[-2.1, 2.3], [1.9, 2.3]], [[-1.8, 2.8, '#8e907c'], [2.3, 2.6, '#8e907c']], { chimneys: [-4.2, 2.7] }],
  [362, 2243, 0, [[-2.2, 2.2], [2.6, 2.2]], [[-2.4, 2.2], [2.6, 2.2]], { chimneys: [0.2] }],
  [385, 2244, 2, [[-4, 2.3], [1.4, 2.3]], [[-3.7, 2.4], [1.4, 2.4]], { chimneys: [-1.5] }],
  [403, 2261, 56, [[-2.7, 2.4], [3.3, 2.4]], [[-2.6, 2.4], [2.5, 2.4]], { chimneys: [-3.9, 3.2] }],
  [418, 2245, 56, [[0.2, 4.5]], [[-3, 2.4], [3, 2.4]], { chimneys: [-1.4] }],
  [432, 2266, 56, [[-6, 2.2], [-1.3, 2.2], [2.3, 2.2]], [[-1.7, 2.4], [2.2, 2.4]], { chimneys: [-0.4], lights: [-5.3] }],
  [461, 2241, -33, [[-0.5, 3]], [], { chimneys: [0.5] }],
  [470, 2256, -33, [], [[1, 3]], { chimneys: [0.2] }],
  [321, 2282, -37, [[-2.4, 2.2], [2.6, 2.2]], [[-3, 2.4], [3.8, 2.4]], { chimneys: [0.1], lights: [-4.4, -1.4, 1.3, 4.1] }],
  [351, 2272, 51, [[0, 7]], [[-2.6, 2.4], [2.5, 3]], { chimneys: [-0.5] }],
  [367, 2288, 38, [[0, 8]], [[-1.7, 2.4], [2.3, 2.4]], { chimneys: [-3.7, 2.9], body: [-6.8, 6.8, -6, 4.4], porches: [['R', -4.6, 2.8, 1.4], ['R', 4.5, 2.9, 1.5]] }],
  [415, 2279, 58, [[-2.4, 2], [2.4, 4.5]], [[-2.6, 2.4], [2.5, 2.4]], { chimneys: [-0.4], lights: [-4.4] }],
  [447, 2287, 57, [[-2.5, 2.6], [4, 5.5]], [[-2.8, 2.6], [2.1, 2.4]], { chimneys: [-4.1, 3.3], body: [-7.6, 7.6, -3.8, 5.8] }],
  [479, 2270, -32, [[-1.6, 3]], [], { chimneys: [0.4] }],
  [493, 2287, 57, [[-2.8, 2.2], [3.1, 2.2]], [[-2.9, 2.4], [2.9, 2.4]], { chimneys: [-0.4] }],
  [304, 2301, 28, [[0.4, 3.4]], [], { chimneys: [-0.4], lights: [1.3] }],
  [342, 2301, 40, [[-2.7, 2.2], [2.6, 2.2]], [[-2.7, 2.5], [2.7, 2.5]], { chimneys: [-0.6], lights: [-4.6, -2.5] }],
  [384, 2301, 38, [[-3.1, 2.4], [3, 2.4]], [[-3.2, 2.6], [2.9, 2.6]], { chimneys: [-0.4] }],
  [402, 2315, 38, [[-3.3, 1.4], [1.5, 4.4]], [[-2.2, 2.6], [2.2, 2.6]], { chimneys: [-0.2], body: [-7.1, 7.1, -5.5, 4.2], porches: [['R', -5, 2.8, 1.3], ['R', 4.8, 2.9, 1.3]] }],
  [427, 2298, 57, [[-2.7, 2.6], [3.8, 2.4]], [[-2.7, 2.4], [2.6, 2.4]], { chimneys: [-4, 3.5] }],
  [463, 2306, 56, [[-3.5, 3], [3.3, 6.4]], [[-2, 2.4], [3.5, 6]], { chimneys: [-0.5] }],
  [301, 2325, -20, [[0.3, 3]], [], { chimneys: [0.3] }],
  [362, 2316, 38, [[-2.1, 2.2], [2.6, 2.4]], [[-2.8, 2.4], [2.5, 2.4]], { chimneys: [-0.7], lights: [-4.5, -2] }],
  [385, 2334, 38, [[-4.3, 2.4], [0.9, 2.4], [5.5, 2.4]], [[-4.5, 2.2], [0.7, 2.2], [5.1, 2.2]], { chimneys: [-2.1], body: [-7.8, 7.8, -3.6, 5.1], porches: [['L', -5.7, 3.4, 1.5], ['L', 2.2, 3.4, 1.5]] }],
  // The two long rows of 1921: hipped, with small round dormers half way up, also over the ends, and red boards at the corners.
  [434, 2326, -33, [], [], { chimneys: [-9, 0, 9], row: 1, eyes: ['#c4675c', [['L', -13], ['L', -4.4], ['L', 4.4], ['L', 13], ['R', -4.4], ['R', 4.4], ['A', -2], ['A', 2.2], ['B', -2.2], ['B', 2]]] }],
  [492, 2333, 57, [], [], { chimneys: [-8, 0, 8], row: 1, eyes: ['#4a4f52', [['L', -11], ['L', -4], ['L', 4], ['L', 11], ['R', -4], ['R', 4], ['A', -2], ['A', 2.2], ['B', -2.2], ['B', 2]]] }],
  [513, 2318, 57, [[0.8, 3.4]], [], { chimneys: [0.4], lights: [-1.4, 2] }],
  [320, 2341, 15, [[0.1, 3.6]], [], { chimneys: [-1.1], body: [-5.9, 4.8, -4.2, 4.2], porches: [['B', -1.9, 3, 1.1]] }],
  [344, 2349, 22, [[-2, 2.2], [2.5, 2.2]], [[-1.8, 2.3], [1.9, 2.3]], { chimneys: [-0.6], body: [-6.7, 5.6, -4.4, 4.4], porches: [['B', 0, 2.9, 1.1]] }],
  [367, 2359, 29, [[1, 3.4]], [[-2.9, 2.4], [2.5, 2.4]], { chimneys: [-0.3] }],
  [405, 2350, 38, [[-2.1, 2.2], [2.6, 2.4]], [[-2.8, 2.4], [2.5, 2.4]], { chimneys: [-0.3] }],
  [526, 2339, -32, [], [], { chimneys: [0.5] }],
  [534, 2355, -30, [[-1.3, 2.6], [2.4, 2.2]], [], { chimneys: [-0.2], body: [-5.7, 5.7, -3.9, 3.9] }],
  [389, 2373, 35, [[-5.6, 2], [-1.6, 1.6], [1.6, 1.8], [5, 2]], [[-1.8, 2.2], [2.1, 2.2]], { chimneys: [-0.4], porches: [['B', 0.8, 2, 1.6]] }],
  [434, 2366, 58, [[-3.3, 2.2], [2.5, 2.2]], [[-2.2, 2.4], [3, 2.4]], { chimneys: [-0.1] }],
  [481, 2375, -33, [[-2.4, 2.8], [2.7, 2]], [[-2.2, 2.7, '#a6a184'], [2.3, 2.4, '#a6a184']], { chimneys: [0], body: [-7.2, 7.2, -6, 3.5], porches: [['R', -5, 3, 1.4], ['R', 5.2, 4, 2.5]] }],
  [507, 2369, 57, [[-2.3, 2.8], [2.5, 2.8]], [[-2.5, 2.8], [2.5, 2.8]], { chimneys: [0.2], lights: [6.2], body: [-7.8, 7.8, -5.6, 4], porches: [['R', -5.1, 3.6, 1.5]] }],
  [541, 2370, -26, [[0.3, 2.4], [2.7, 1.6]], [], { chimneys: [0.8], body: [-4.2, 6.3, -4.1, 4.1], porches: [['A', -1, 3, 2]] }],
  [410, 2387, 39, [[-2, 2.2], [2.2, 2.2]], [[-1.9, 2.2], [2.2, 2.2]], { chimneys: [0] }],
  [457, 2392, -34, [[-2.5, 2], [3.1, 1.8]], [[-2.4, 2.2, '#a6a184'], [2.5, 2.2, '#a6a184']], { chimneys: [0.2], body: [-7.8, 7.8, -5.3, 3.9], porches: [['R', 0, 4, 1.4]] }],
  [526, 2408, -29, [[-0.8, 2.4]], [[-0.6, 2]], { chimneys: [0.2] }],
  [550, 2388, -18, [[2.5, 3], [-2.2, 4.8]], [], { chimneys: [0.5], body: [-5.2, 5.2, -4, 6.5], porches: [['L', 1.35, 7.5, 2.4]] }],
  [443, 2413, 47, [], [[-3.2, 2.2], [0.6, 2.2]], { chimneys: [-1.6], body: [-6.3, 6.3, -0.3, 8.5], annexe: [-5, 5.7, -4.4, -0.3, 3, '#b8675c'] }],
  [466, 2427, -11, [[-1, 2.6], [1.8, 1.8]], [], { chimneys: [0.5], porches: [['A', 0, 2, 1.6]] }],
  [486, 2423, -21, [[-1.2, 2.6], [1.7, 1.8]], [], { chimneys: [1], porches: [['A', 0, 2, 1.6]] }],
  [506, 2416, -28, [[-0.7, 3.2]], [[0.1, 2.4]], { chimneys: [0.6], porches: [['A', 0, 2, 1.6]] }],
  // Skjutbanegatan, 1917: all after one drawing, on a high foot of stone; the heritage report of the city's south has photos of them.
  [553, 2433, -28, [[-2.3, 2.6], [3.3, 1.8]], [[-2.2, 2.4], [2.6, 2.1]], { chimneys: [0], lights: [-1.2, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [516, 2454, -26, [[-2.7, 2.6], [3.1, 1.8]], [[-2.5, 2.4], [2.6, 2.1]], { chimneys: [0.2], lights: [-1.2, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [535, 2444, -28, [[-2.3, 2.6], [3, 1.8]], [[-2.4, 2.4], [2.3, 2.1]], { chimneys: [-0.2], lights: [-1.4, 1], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [478, 2473, -27, [[-2.6, 2.6], [3.1, 1.8]], [[-2.2, 2.4], [2.6, 2.1]], { chimneys: [0.1], lights: [-1.4, 1.3], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
  [498, 2464, -25, [[-2.5, 2.6], [3, 1.8]], [[-2, 2.4], [2.7, 2.1]], { chimneys: [0.2], lights: [-1.4, 1.2], porches: [['A', 1.4, 2.2, 1.7]], high: 1 }],
];

/** Gives the houses of the list their dormers, chimneys and porches; `homes`: the houses on the hill. Returns how many roofs were found. */
export function settleRoofs(homes) {
  const found = new Set();
  for (const b of homes) for (const roof of ROOFS) {
    const [x, z, angle, left, right, more] = roof, frame = houseFrame(x, z, angle);
    const { from, to } = frame.span(b.r[0]);
    if (Math.abs(frame.across(b.r[0])) > 2 || Math.abs(from + to) > 10) continue;
    const doors = (more.porches ?? []).filter(([side, u]) => (side === 'A' ? from < -1 : side === 'B' ? to > 1 : u >= from && u < to)); // of a pair each house has its own part
    const mine = (u) => u >= from && u < to;
    if (more.body) b.r = [trimmed(b.r[0], frame, more.body)];
    b.way = [frame.ux, -frame.uz];
    if (!more.row) b.look = more.high ? 'egnahemHigh' : doors.length ? 'egnahemPorch' : 'egnahem';
    delete b.gables; delete b.attic;
    b.dressed = {
      frame,
      dormers: [...left.map((d) => [-1, ...d]), ...right.map((d) => [1, ...d])].flatMap((d) => part(d, from, to)),
      chimneys: (more.chimneys ?? []).filter(mine), lights: (more.lights ?? []).filter(mine),
      porches: doors,
      eyes: more.eyes ?? [], annexe: more.annexe, corners: more.row && '#9a4a3c', deep: more.high ? 1.3 : 0.9,
    };
    found.add(roof);
    break;
  }
  return found.size;
}

/** The part of a dormer over the house from `from` to `to`: each half of a pair draws its own. */
function part([side, u, wide, ...rest], from, to) {
  const a = Math.max(u - wide / 2, from), b = Math.min(u + wide / 2, to);
  return b - a < 0.6 ? [] : [[side, (a + b) / 2, b - a, ...rest]];
}
