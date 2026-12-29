// The new block at Milpålegatan: four to seven floors of pale brick round a paved court. Outline and heights off the city's base map, steps,
// planted roofs and terraces off its aerial photo of 2025, walls off a street photo, balconies to the west and to the court in the east under the roofs that the map has over them; docs/reference/molndalsvagen.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect, wall } from './facade.js';
import { balconies, flat, floors, vents } from './buras-steps.js';

const BRICK = paint('#a59d91', 'brick'), DARK = paint('#46474a', 0), GRASS = paint('#6b6040', 0), RUST = paint('#6d5744', 0), SHEET = paint('#6e7a85', 18), DECK = paint('#c4bdaf', 0), WHITE = paint('#d9dad6', 0), PAVED = paint('#b7aa97', 'step');
const LAWN = paint('#5d7a35', 0), BED = paint('#5a4a3b', 0), PANE = paint('#9fb7bf', 0), IRON = paint('#2f3133', 0), WOOD = paint('#a98f6c', 'wood'), LEAVES = paint('#53702f', 0);

const EAST = [[30.1, 43.9, -1.7, 7.6], [30.4, 44.2, 7.4, 29.4], [31, 44.9, 29.2, 61.5]]; // the houses along the tracks
export default [{ name: 'Milpålegatan, new block', at: [1883, 2490], origin: [1876.5, 2474.7], heading: 18.5, door: [-2, 30], solids: EAST.map((r) => rect(...r)), build }];

const pane = { frame: IRON, bar: IRON, fw: 0.06, out: 0.02, depth: 0.2, bars: [1, 0], lit: 0.35 };

function build(p, f, drop, ground) {
  // Heights above the lane in the west: the roofs in the map, 16.3, 19.3, 21.7 and 24.6 m above the sea, are a floor apart.
  const box = (x0, x1, z0, z1, top, roof) => { const r = rect(x0, x1, z0, z1); flat(p, f, r, -drop, top, BRICK, roof, DARK, 0.45); return edges(r); };
  const level = (top) => { const ys = []; for (let y = top - 2.1; y > 3.7; y -= 3.05) ys.push(y); return ys; };
  /** A front: a dark ground floor with wide panes, windows above it, and dark bays with balconies in some places. */
  const front = (e, top, { bays = [], shop = true, step = 3.2, from = 0, to = e.len, slab = 1.3 } = {}) => {
    const part = { ...e, a: at(e, from), b: at(e, to), len: to - from }, n = Math.round(part.len / step), w = part.len / n, ys = level(top);
    // Drawn with `f`, so that the windows are cut out of them too.
    const panel = (u0, u1, y0, y1) => wall(f, { ...part, a: at(part, u0, 0.03), b: at(part, u1, 0.03) }, y0, y1, DARK);
    if (shop) { panel(0, part.len, -drop, 3.5); f.row(part, n, 0.35, 2.3, 2.6, { ...pane, bars: [2, 0], lit: 0.6 }); }
    floors(f, part, n, ys, 1.6, 1.75, pane);
    for (const i of bays) { panel(i * w + 0.1, (i + 1) * w - 0.1, 3.7, top - 0.3); balconies(p, part, (i + 0.5) * w, w - 0.5, ys.map((y) => y - 0.75), DARK, slab, WHITE); }
  };
  const T4 = 12.8, T5 = 15.8, T6 = 18.3, T7 = 21.1;
  // North: four floors under sedum, a terrace towards the court.
  const n = box(-0.8, 24.8, -1, 7.8, T4, GRASS), nt = box(12.6, 24.8, 7.6, 10.1, T4 - 3.05, DECK); front(n[0], T4, { bays: [4] }); front(n[1], T4, { shop: false }); front(nt[2], T4 - 3.05, { shop: false });
  // West: five floors with a floor of terraces round the top one, and two rooms for the stairs on the roof.
  const w = box(-0.7, 13.6, 7.6, 51, T4, DECK), wt = box(1.2, 9.8, 9.6, 51.6, T5, RUST); front(w[3], T4, { bays: [2, 3, 5, 7, 9, 10], slab: 1.5 }); front(w[1], T4, { shop: false, bays: [2, 5, 8, 11], from: 2.6 });
  for (const e of [wt[1], wt[3]]) f.row(e, 11, T4 + 0.35, 2.4, 2.1, { ...pane, bars: [2, 0] });
  p.box(5.4, 0.06, 24, DECK, 6.8, T5 + 0.04, 38.2); for (const [a, b, c, d] of [[3.5, 8.3, 18.6, 25], [8.2, 11, 45.4, 51]]) flat(p, f, rect(a, b, c, d), T4, T5 + 2.7, DARK, SHEET, DARK, 0.1);
  for (let i = 0; i < 7; i++) { p.box(1.5, 0.4, 0.8, WOOD, 5.2 + (i % 2) * 3, T5 + 0.3, 28 + i * 3.1); p.box(0.7, 0.8, 0.7, LEAVES, 4.7 + ((i + 1) % 2) * 3.8, T5 + 0.45, 29.2 + i * 3.1); }
  // South: six floors, the top one a little narrower.
  const s = box(0.9, 26.4, 50.4, 61.8, T6 - 3.05, DECK), st = box(1.9, 25, 52, 60, T6, GRASS); front(s[2], T6 - 3.05, { bays: [1, 4, 6] }); front(s[1], T6 - 3.05, { shop: false }); front(s[3], T6 - 3.05, { bays: [1] }); front(s[0], T6 - 3.05, { shop: false, to: 25.5, from: 13.5, bays: [1] });
  for (const e of [st[2], st[0]]) f.row(e, 7, T6 - 2.7, 2.2, 2.1, pane); vents(p, T6, [8, 54], [13.5, 56]);
  // East, along the tracks: five, six and seven floors from the north.
  const e1 = box(...EAST[0], T5, GRASS), e2 = box(...EAST[1], T5, DECK), e3 = box(...EAST[2], T6, DECK), m2 = box(32, 42.4, 7.6, 29.6, T6 + 0.4, GRASS), m3 = box(32.6, 43, 30.4, 59.6, T7, SHEET);
  front(e1[0], T5, { bays: [1] }); front(e1[1], T5); front(e2[1], T5, { bays: [1, 4] }); front(e3[1], T6, { bays: [2, 5, 8] }); front(e3[2], T6, { bays: [1] }); front(e1[3], T5, { shop: false }); front(e2[3], T5, { shop: false, bays: [1, 3] }); front(e3[3], T6, { shop: false, bays: [2, 5, 7] });
  for (const e of [m2[1], m2[3]]) f.row(e, 6, T5 + 0.4, 2.2, 2.1, pane); for (const e of [m3[1], m3[3]]) f.row(e, 8, T6 + 0.35, 2.2, 2.1, pane); f.row(m3[2], 3, T6 + 0.35, 2.2, 2.1, pane);
  flat(p, f, rect(38, 42, 7.8, 10.8), T6, T6 + 2.6, DARK, SHEET, DARK, 0.1); vents(p, T6 + 0.4, [36.5, 13], [39.5, 14.5]); vents(p, T7, [39.5, 34], [37.5, 45], [40.5, 47], [35, 48.5], [38, 51]);
  court(p, f, ground, drop);
}

/** The court lies a metre above the street on the roof of a garage: pale paving, round beds, a lawn with a sandpit and a light over the garage. */
function court(p, f, ground, drop) {
  let Y = 1.2; for (let x = 15; x < 30; x += 3) for (let z = 8; z < 54; z += 4) Y = Math.max(Y, ground(x, z) + 0.06);
  p.prism([[13.4, 10], [24.7, 10], [24.7, 4.5], [30.2, 4.5], [31.2, 55], [26.3, 55], [26.3, 50.6], [13.6, 50.6]], -drop, Y, PAVED, PAVED);
  p.steps(27.4, 4.5, 0, -1, 4.6, Y, 0.3); p.steps(28.7, 55, 0, 1, 4.4, Y, 0.3);
  const round = (x, z, rx, rz, y, hex, side = hex) => p.prism(Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 2 * Math.PI) * rx, z + Math.sin((i / 18) * 2 * Math.PI) * rz]), Y - 0.02, Y + y, side, hex);
  round(22.4, 20, 3, 3.6, 0.04, LAWN); round(22.8, 26, 2.9, 3, 0.04, LAWN); p.box(3.4, 0.3, 3.4, WOOD, 21.8, Y + 0.13, 23.4); p.box(2.8, 0.04, 2.8, DECK, 21.8, Y + 0.3, 23.4);
  for (const [x, z, rx, rz] of [[20.6, 12.6, 3.6, 1.7], [23, 38.5, 3, 5], [16, 32, 1.4, 6], [16.2, 45, 1.6, 4], [23.5, 48, 1.8, 1.6]]) { round(x, z, rx, rz, 0.45, BED, DARK); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.25 + 0.09 * i; p.ball(0.45 + 0.1 * (i % 3), LEAVES, x + Math.cos(a) * rx * r, Y + 0.75, z + Math.sin(a) * rz * r); } }
  const [cx, cz] = [22, 31.8], tip = [cx, Y + 2.6, cz], q = [[cx - 2, cz - 1.6], [cx + 2, cz - 1.6], [cx + 2, cz + 1.6], [cx - 2, cz + 1.6]]; p.prism(q, Y, Y + 0.5, DARK, DARK);
  q.forEach((a, i) => { const b = q[(i + 1) % 4], n = [a[0] + b[0] - 2 * cx, 1, a[1] + b[1] - 2 * cz]; f.tri(PANE, [a[0], Y + 0.5, a[1]], [b[0], Y + 0.5, b[1]], tip, n); p.limb([a[0], Y + 0.5, a[1]], tip, 0.05, 0.05, IRON, 4); });
}
