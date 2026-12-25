// The play park east of Slottsskogsvallen: a white roof on posts over its asphalt, open on all sides, and south of it the small house under a pointed roof of pale verdigris copper,
// with a lower roof along its south side and a white one over two tables to the west. Outlines and the heights of all edges are the city's survey (Baskarta), shapes and colours its aerial
// photos of 2023 and 2025. No photo from the ground was found: the posts, the walls, doors and windows, the height of the copper roof's ridge and the benches are guesses.
import { paint } from '../../core/landmark-kit.js';
import { beam, boarded, edges, rect } from './facade.js';

const WHITE = paint('#e6e7e4', 'enamel'), BELLY = paint('#d3d5d1', 0), STEEL = paint('#cfd1ce', 0), COPPER = paint('#a3c4b4', 'copper'), LIP = paint('#86a698', 0);
const BOARDS = paint('#6d7a70', 0), JOINT = paint('#4d574f', 0), TRIM = paint('#dfe0da', 0), BASE = paint('#8e8d87', 'step'), TIMBER = paint('#8f7f68', 'wood'), DOOR = paint('#55625a', 'wood');

// x across the white roof, down its slope to the south-east; z along it to the south-west. y = 0 is the asphalt.
const ROOF = [-6, 6, -9.15, 9.15], HIGH = 5.35, LOW = 3.2, BEVEL = 1.1, RAISED = 0.35, THICK = 0.22; // m: its edge in the north-west and the south-east; the slope round it
const POSTS = [-4.6, 4.6].flatMap((x) => [-7.4, -2.5, 2.5, 7.4].map((z) => [x, z]));
const HOUSE = [2.6, 12.1, 13.6, 20.2], EAVE = 3.1, RIDGE = 5.5, LEAN = 23.8, FOOT = 2.45; // the copper roof; the lower one goes on to LEAN and ends at FOOT
const SIDE = [-1.4, 2.6, 14.1, 20.1], INSET = 0.4;
const SIDE_POSTS = [14.4, 17.1, 19.8].map((z) => [-1.1, z]), BENCHES = [-5, 0, 5], TABLE = 0.3, TABLES = [15.8, 18.4]; // the benches on x = 0
const WALLS = rect(HOUSE[0] + INSET, HOUSE[1] - INSET, HOUSE[2] + INSET, LEAN - INSET);
const square = (x, z, r) => rect(x - r, x + r, z - r, z + r), UP = [0, 1, 0], DOWN = [0, -1, 0];

export default [{
  name: 'Play park by Slottsskogsvallen', at: [-1570.7, 3138.5], origin: [-1568.7, 3119.25], heading: -26.8, door: [0, 11], open: true, unplanted: true,
  solids: [WALLS, ...[...POSTS, ...SIDE_POSTS].map(([x, z]) => square(x, z, 0.14)), ...BENCHES.map((z) => rect(-0.25, 0.25, z - 0.9, z + 0.9)), ...TABLES.map((z) => rect(TABLE - 0.9, TABLE + 0.9, z - 0.9, z + 0.9))], build,
}];

function build(p, f, drop) {
  whiteRoof(p, f); house(p, f, -drop - 0.5); terrace(p, f);
}

function whiteRoof(p, f) {
  const [x0, x1, z0, z1] = ROOF, tall = (x) => HIGH + ((LOW - HIGH) * (x - x0)) / (x1 - x0), P = (d, up) => rect(x0 + d, x1 - d, z0 + d, z1 - d).map(([x, z]) => [x, tall(x) + up, z]);
  const edge = P(0, 0), under = P(0, -THICK), top = P(BEVEL, RAISED);
  f.quad(WHITE, ...top, UP); f.quad(BELLY, ...under, DOWN);
  edges(rect(...ROOF)).forEach(({ n: [nx, nz] }, i) => {
    const k = (i + 1) % 4;
    f.quad(WHITE, edge[i], edge[k], top[k], top[i], UP);
    f.quad(WHITE, under[i], under[k], edge[k], edge[i], [nx, 0, nz]);
  });
  for (const [x, z] of POSTS) p.limb([x, p.ground(x, z) - 0.3, z], [x, tall(x) - THICK, z], 0.09, 0.09, STEEL, 10);
  for (const x of [-4.6, 4.6]) beam(p, [x, tall(x) - THICK - 0.09, z0 + 0.3], [x, tall(x) - THICK - 0.09, z1 - 0.3], 0.18, STEEL);
  for (const z of [-7.4, -2.5, 2.5, 7.4]) beam(p, [x0 + 0.3, tall(x0 + 0.3) - THICK - 0.07, z], [x1 - 0.3, tall(x1 - 0.3) - THICK - 0.07, z], 0.14, STEEL);
  for (const z of BENCHES) bench(p, 0, z);
}

function bench(p, x, z) {
  const y = p.ground(x, z) + 0.45;
  for (const d of [-0.16, 0, 0.16]) p.block(x + d - 0.07, x + d + 0.07, y - 0.04, y, z - 0.9, z + 0.9, TIMBER);
  for (const s of [-0.7, 0.7]) p.block(x - 0.2, x + 0.2, y - 0.6, y - 0.04, z + s - 0.04, z + s + 0.04, STEEL);
}

function house(p, f, foot) {
  const [x0, x1, z0, z1] = HOUSE, [back, right, front, left] = edges(WALLS), slope = (z) => EAVE + ((FOOT - EAVE) * (z - z1)) / (LEAN - z1);
  f.hip(x0, x1, z0, z1, EAVE, RIDGE, COPPER, { over: 0 });
  f.quad(COPPER, [x0, EAVE, z1], [x1, EAVE, z1], [x1, FOOT, LEAN], [x0, FOOT, LEAN], UP);
  // What one sees from below, and the edge all round.
  f.quad(TRIM, [x0, EAVE - 0.14, z0], [x1, EAVE - 0.14, z0], [x1, EAVE - 0.14, z1], [x0, EAVE - 0.14, z1], DOWN);
  f.quad(TRIM, [x0, EAVE - 0.14, z1], [x1, EAVE - 0.14, z1], [x1, FOOT - 0.14, LEAN], [x0, FOOT - 0.14, LEAN], DOWN);
  f.quad(LIP, [x0, EAVE - 0.14, z0], [x1, EAVE - 0.14, z0], [x1, EAVE, z0], [x0, EAVE, z0], [0, 0, -1]);
  f.quad(LIP, [x0, FOOT - 0.14, LEAN], [x1, FOOT - 0.14, LEAN], [x1, FOOT, LEAN], [x0, FOOT, LEAN], [0, 0, 1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    f.quad(LIP, [x, EAVE - 0.14, z0], [x, EAVE - 0.14, z1], [x, EAVE, z1], [x, EAVE, z0], [s, 0, 0]);
    f.quad(LIP, [x, EAVE - 0.14, z1], [x, FOOT - 0.14, LEAN], [x, FOOT, LEAN], [x, EAVE, z1], [s, 0, 0]);
  }
  // The walls go up to the roofs; the sides follow the lower one.
  const low = slope(LEAN - INSET) - 0.14, high = EAVE - 0.14, zb = z0 + INSET, zf = LEAN - INSET;
  for (const [x, s] of [[x0 + INSET, -1], [x1 - INSET, 1]]) {
    f.quad(BOARDS, [x, foot, zb], [x, foot, z1], [x, high, z1], [x, high, zb], [s, 0, 0]);
    f.quad(BOARDS, [x, foot, z1], [x, foot, zf], [x, low, zf], [x, high, z1], [s, 0, 0]);
  }
  f.quad(BOARDS, [x0 + INSET, foot, zb], [x1 - INSET, foot, zb], [x1 - INSET, high, zb], [x0 + INSET, high, zb], [0, 0, -1]);
  f.quad(BOARDS, [x0 + INSET, foot, zf], [x1 - INSET, foot, zf], [x1 - INSET, low, zf], [x0 + INSET, low, zf], [0, 0, 1]);
  f.band(WALLS, foot, 0.18, 0.04, BASE);
  const pane = { frame: TRIM }, door = { frame: TRIM, glass: DOOR, door: true };
  boarded(f, back, 0.18, high, JOINT, [[2.2, 1.6, 1, 1.2, pane], [6.4, 1.6, 1, 1.2, pane]]);
  boarded(f, front, 0.18, low, JOINT, [[1.8, 1.8, 0.9, 1.05, pane], [4.35, 1.8, 0.9, 1.05, pane], [6.9, 1.8, 0.9, 1.05, pane]]);
  for (const [e, holes] of [[right, [[3.2, 1.2, 1, 1.1, pane]]], [left, [[5.6, 1, 0.18, 2.05, door], [7.4, 1.3, 1, 1.1, pane]]]]) boarded(f, e, 0.18, low, JOINT, holes);
}

/** The white roof beside the house, down to the west, held by the house and three posts, over tables on the lawn. */
function terrace(p, f) {
  const [x0, x1] = SIDE, hi = 3, lo = 2.5, y = (x) => lo + ((hi - lo) * (x - x0)) / (x1 - x0), ring = rect(...SIDE);
  const lift = (d) => ring.map(([x, z]) => [x, y(x) + d, z]), top = lift(0), under = lift(-0.12);
  f.quad(WHITE, ...top, UP); f.quad(BELLY, ...under, DOWN);
  edges(ring).forEach(({ n: [nx, nz] }, i) => { const k = (i + 1) % 4; f.quad(WHITE, under[i], under[k], top[k], top[i], [nx, 0, nz]); });
  for (const [x, z] of SIDE_POSTS) p.limb([x, p.ground(x, z) - 0.3, z], [x, y(x) - 0.12, z], 0.06, 0.06, STEEL, 8);
  for (const z of TABLES) table(p, TABLE, z);
}

function table(p, x, z) {
  const y = p.ground(x, z);
  p.block(x - 0.4, x + 0.4, y + 0.7, y + 0.75, z - 0.9, z + 0.9, TIMBER);
  for (const s of [-0.75, 0.75]) p.block(x + s - 0.15, x + s + 0.15, y + 0.42, y + 0.46, z - 0.9, z + 0.9, TIMBER);
  for (const s of [-0.6, 0.6]) { p.block(x - 0.05, x + 0.05, y - 0.2, y + 0.7, z + s - 0.05, z + s + 0.05, STEEL); p.block(x - 0.85, x + 0.85, y + 0.36, y + 0.42, z + s - 0.04, z + s + 0.04, STEEL); }
}
