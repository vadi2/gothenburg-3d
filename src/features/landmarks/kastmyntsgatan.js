// The 20 linked houses on Kastmyntsgatan in Högsbohöjd, 2014: one house twenty times over, two floors under a roof that falls from one end to the other, and
// beside it a garage with a terrace on top that reaches the next house. Walls, garages, roofs and their heights are the city's survey (Baskarta), panels and
// flues its aerial photo of 2025. White ends, dark brown sides, doors and windows follow the pictures the builder published before they stood.
import { paint } from '../../core/landmark-kit.js';
import { rect, wall } from './facade.js';

const WHITE = paint('#edece5', 'wood'), BROWN = paint('#43362f', 'ochre'), PLINTH = paint('#8d8b86', 'step'), SHEET = paint('#5f6469', 'roofing'), EDGE = paint('#e2e2de', 0), SOFFIT = paint('#e6e3da', 0);
const FRAME = paint('#94897e', 0), DOOR = paint('#a8978a', 0), RAIL = paint('#8f8577', 0), BOARDS = paint('#8f7c66', 'wood'), FLOOR = paint('#7f7c77', 'step'), FLUE = paint('#24282b', 0), PANEL = paint('#1c222d', 0), GLASS = paint('#a9b8ba', 0);

const X = 3.32, Z = 6.1, OVER = 1.3, SIDE = 0.4; // half a house, and how far its roof reaches out at the ends and at the sides
const LOW = 5.95, HIGH = 7.5, TOP = 2.9, THICK = 0.24, DECK = 1.6; // the roof at both ends; the terrace on the garage; how deep the wooden deck behind the house is

// Middle of each house, degrees its street end is turned from east towards south, how far the garage reaches from the middle, 1 for solar panels, 1 where no house follows.
const EAST = [
  [-3338.9, 3914.8, 15, 8.5, 1], [-3341.3, 3925.8, 8.6, 8.3, 1], [-3342, 3937.2, 5.2, 8.7, 1], [-3342.4, 3949.1, 8.7, 8.8], [-3344.6, 3960.8, 14.6, 8.9, 1], [-3349.1, 3971.7, 21.1, 8.5], [-3353.9, 3982.4, 23, 8.9],
  [-3358.4, 3993.3, 16.6, 9.4], [-3361.6, 4004.9, 7.5, 9.7], [-3362.4, 4016.9, -3.6, 9.2], [-3361, 4028.6, -12.9, 9.2, 1], [-3357.6, 4039.8, -21.6, 9.2], [-3352.6, 4050.6, -30.6, 7.6, 0, 1],
  [-3325.1, 3976.5, 21.5, 8.3, 1], [-3329.6, 3987.1, 19.6, 7.9], [-3333.5, 3997.5, 18.2, 8.9], [-3337.2, 4008.6, 9.6, 8.7], [-3338.9, 4019.9, 2.2, 7.6, 1, 1],
];
const WEST = [[-3301.2, 3977.8, 192.3, 7.7, 1], [-3305.1, 3988.3, 192.3, 7.7, 0, 1]]; // these two turn their high end to the street

const house = (west) => ([x, z, turn, reach, solar, last], i) => {
  const s = west ? 1 : -1, g = west ? [-4.1, 3.4] : [-4.5, 3], garage = rect(Math.min(s * X, s * reach), Math.max(s * X, s * reach), ...g); // s: the side of the garage; it always lies to the south
  return { name: `Kastmyntsgatan, ${west ? 'east side' : 'house'} ${i + 1}`, at: [x, z], origin: [x, z], heading: 90 - turn, door: [0, Z + 1.6], fine: true, open: true, solids: [rect(-X, X, -Z, Z), garage],
    build: (p, f, drop) => build(p, f, -drop - 0.5, { s, g, garage, reach, solar, last, front: west ? HIGH : LOW, back: west ? LOW : HIGH }) };
};
export default [...EAST.map(house(false)), ...WEST.map(house(true))];

function build(p, f, foot, { s, g: [g0, g1], garage, reach, solar, last, front, back }) {
  const end = Z + OVER, roof = (z) => back + ((front - back) * (z + end)) / (2 * end), under = (x, z) => roof(z) - THICK, P = (x, z, up = 0) => [x, roof(z) + up, z], side = X + SIDE;
  f.walls(rect(-X, X, -Z, Z), foot, 0, PLINTH);
  for (const e of [1, -1]) {
    wall(f, { a: [-X, e * Z], b: [X, e * Z], n: [0, e] }, 0, under, WHITE);
    wall(f, { a: [e * X, -Z], b: [e * X, Z], n: [e, 0] }, 0, under, BROWN);
    f.quad(EDGE, P(-side, e * end, -THICK), P(side, e * end, -THICK), P(side, e * end), P(-side, e * end), [0, 0, e]);
    f.quad(EDGE, P(e * side, -end, -THICK), P(e * side, end, -THICK), P(e * side, end), P(e * side, -end), [e, 0, 0]);
  }
  f.quad(SHEET, P(-side, -end), P(side, -end), P(side, end), P(-side, end), [0, 1, 0]);
  f.quad(SOFFIT, P(-side, -end, -THICK), P(side, -end, -THICK), P(side, end, -THICK), P(-side, end, -THICK), [0, -1, 0]);
  for (const [x, z] of [[-1.6, -1], [1.3, 0.4]]) p.cyl(0.11, 0.11, 0.6, 8, FLUE, x, roof(z) + 0.25, z);
  if (solar) for (const z of [-3.6, 3.2]) f.quad(PANEL, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => P(u * 3.2, z + v * 2.4, 0.09)), [0, 1, 0]);

  // Street end: the door beside a narrow window, under a sheet of glass. Garden end: a wall of glass. Two windows over each.
  const pane = { frame: FRAME, fw: 0.09, out: 0.05, depth: 0.1 }, leaf = { ...pane, glass: DOOR, bars: [0, 0] };
  f.window(-s * 1.75, Z, 0, 1, 0.95, 1.4, 1.3, { ...pane, bars: [1, 0] }); f.window(s * 0.55, Z, 0, 1, 0.05, 1.05, 2.1, leaf); f.window(s * 1.75, Z, 0, 1, 0.95, 0.6, 1.3, { ...pane, bars: [0, 0] });
  p.box(3.4, 0.03, 1, GLASS, s * 0.75, 2.62, Z + 0.5);
  for (const x of [-0.85, 0.75, 2.35]) p.limb([s * x, 3.05, Z], [s * x, 2.65, Z + 0.95], 0.015, 0.015, RAIL, 4);
  for (const x of [-1.6, 1.4]) { f.window(s * x, Z, 0, 1, 3.45, 1.5, 1.35, { ...pane, bars: [1, 0] }); f.window(s * x, -Z, 0, -1, 3.45, 1.3, 1.35, { ...pane, bars: [1, 0] }); }
  f.window(-s * 0.3, -Z, 0, -1, 0.05, 3.6, 2.2, { ...pane, bars: [3, 0] });
  f.window(s * X, 0.9, s, 0, TOP + 0.05, 0.95, 2.1, { ...pane, bars: [0, 0] }); f.window(s * X, -1.7, s, 0, TOP + 0.9, 0.9, 1.1, { ...pane, bars: [0, 0] });
  f.window(-s * X, -3.6, -s, 0, 3.45, 0.6, 1.3, { ...pane, bars: [0, 0] });

  // The garage and the terrace on it, a deck of boards behind.
  const mid = (s * (X + reach)) / 2, wide = reach - X, lane = Math.min(0, p.ground(mid, g1 + 0.5));
  f.walls(garage, foot, TOP, BROWN); f.quad(FLOOR, ...garage.map(([x, z]) => [x, TOP, z]), [0, 1, 0]);
  f.window(mid, g1, 0, 1, lane + 0.03, Math.min(2.6, wide - 0.9), 2.15, { frame: FRAME, fw: 0.08, out: 0.04, glass: DOOR, bars: [0, 4] }); f.window(s * (X + 1.4), g0, 0, -1, 0.05, 0.95, 2.05, leaf);
  const far = s * (reach - 0.06), near = s * (X + 0.06);
  rail(p, [near, g1 - 0.06], [far, g1 - 0.06], TOP); rail(p, [near, g0 + 0.06], [far, g0 + 0.06], TOP);
  if (last) rail(p, [far, g0 + 0.06], [far, g1 - 0.06], TOP);
  const a = -s * X, b = s * reach, z = -Z - DECK, shelf = rect(Math.min(a, b), Math.max(a, b), z, -Z);
  f.walls(shelf, -0.22, 0.02, BOARDS); f.quad(BOARDS, ...shelf.map(([x, y]) => [x, 0.02, y]), [0, 1, 0]);
  const corner = [s * X, b, b, s * X], back0 = [-Z, -Z, g0, g0]; f.quad(BOARDS, ...corner.map((x, i) => [x, 0.02, back0[i]]), [0, 1, 0]); // between the garage and the deck
  const posts = 4;
  for (let i = 0; i <= posts; i++) { const x = a + s * 0.1 + ((b - a - s * 0.2) * i) / posts, low = p.ground(x, z) - 0.3; if (low < -0.6) p.box(0.14, -0.2 - low, 0.14, BOARDS, x, (low - 0.2) / 2, z + 0.1); }
  if (p.ground(0, z) < -0.5) rail(p, [a, z + 0.06], [b, z + 0.06], 0.02);
}

/** Upright bars between two laths, 1 m high. */
function rail(p, [x0, z0], [x1, z1], y) {
  const L = Math.hypot(x1 - x0, z1 - z0), many = Math.round(L / 0.28);
  for (const up of [0.12, 1]) p.limb([x0, y + up, z0], [x1, y + up, z1], 0.025, 0.025, RAIL, 4);
  for (let i = 0; i <= many; i++) p.limb([x0 + ((x1 - x0) * i) / many, y, z0 + ((z1 - z0) * i) / many], [x0 + ((x1 - x0) * i) / many, y + 1, z0 + ((z1 - z0) * i) / many], 0.014, 0.014, RAIL, 3);
}
