// Buråskyrkan (1971, Per-Axel Ekholm): a plain hall of red brick, two low wings and a slim bell tower at its south corner. Outlines and the heights of
// the eaves and the tower off the city's base map, roofs off its aerial photo of 2025, doors, windows, canopy and cross off photos of the front in the
// parish's own guide. The back and the sides nobody photographed: docs/reference/buraskyrkan.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, edges, rect } from './facade.js';

const BRICK = paint('#a4705f', 'brick'), FELT = paint('#80625f', 'roofing'), RUST = paint('#94654f', 'roofing'), EDGE = paint('#393635', 0), DARK = paint('#262627', 0), SLATS = paint('#2b2a2a', 0);
const STEEL = paint('#75827d', 0), CANOPY = paint('#6f8580', 0), SILL = paint('#d6d4cc', 0), DOOR = paint('#2f2b2a', 'wood'), GRAVEL = paint('#c9c2b4', 'step'), NOTICE = paint('#dcdedb', 0);

// x along the front from its west corner to the tower, z towards the forecourt
const HALL = rect(5.7, 21.65, -17, 0), OFFICES = rect(0, 5.7, -17, 0), PORCH = rect(10, 21.4, 0, 6.1), TOWER = rect(21.65, 24, -3.1, 0);
const HIGH = 7.2, LOW = 3, TOP = 15.2;
const PANE = { frame: DARK, bar: DARK, fw: 0.06, out: 0.02, depth: 0.2, bars: [0, 0], lit: 0.3 }, PAIR = { ...PANE, bars: [1, 0] };
const TALL = { ...PANE, glass: ROOM, thick: 0.05 }, LEAF = { ...PANE, glass: DOOR, door: true, fan: false };

export default [
  { name: 'Buråskyrkan', at: [1334, 2877], origin: [1318.2, 2873.7], heading: -37.1, door: [14.4, 8.8], open: true, tall: 8, solids: [HALL, OFFICES, PORCH, TOWER], build },
];

function build(p, f, drop, ground) {
  const step = (x) => ground(x, 0.3) + 0.03; // where the forecourt falls away, a side door stands on it
  for (const [ring, top, roof, rise] of [[HALL, HIGH, FELT, 0.8], [OFFICES, LOW, RUST, 0.3], [PORCH, LOW, RUST, 0.45]]) {
    f.walls(ring, -drop, top, BRICK); f.band(ring, top - 0.3, top + 0.06, 0.22, EDGE);
    p.roof(p.grow(ring, 0.2), top + 0.05, top + rise, roof);
  }
  const [garden, , front] = edges(HALL), west = edges(OFFICES)[3], short = edges(PORCH)[1];
  p.cyl(0.3, 0.3, 0.7, 10, STEEL, 13.7, HIGH + 0.95, -8.5);
  for (const [x, foot] of [[6.3, 0], [20.9, LOW + 0.3]]) f.drain(front, 21.65 - x, foot, HIGH - 0.3, { hex: EDGE }); // the second ends on the porch

  // The tall window of the hall, on its bed of pale gravel in the corner beside the porch.
  f.window(8.8, 0, 0, 1, 0.25, 2, 5.7, { ...TALL, bars: [0, 2] });
  p.box(4.2, 0.8, 2.8, GRAVEL, 7.85, -0.3, 1.4);

  // The porch: a double door under a curved canopy on two posts, a notice board with two sheets, three upright windows.
  f.window(14.4, 6.1, 0, 1, 0.02, 2.1, 2.35, { ...LEAF, bars: [1, 0] });
  const arc = Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [14.4 + 1.75 * t, LOW - 0.15 - 0.5 * t * t]; }); // from west to east
  const P = ([x, y], up, z) => [x, y + up, z], back = 6.1, lip = 8.5;
  for (let i = 1; i < arc.length; i++) {
    const a = arc[i - 1], b = arc[i];
    f.quad(CANOPY, P(a, 0.1, back), P(b, 0.1, back), P(b, 0.1, lip), P(a, 0.1, lip), [0, 1, 0]);
    f.quad(EDGE, P(a, 0, back), P(b, 0, back), P(b, 0, lip), P(a, 0, lip), [0, -1, 0]);
    f.quad(CANOPY, P(a, -0.06, lip), P(b, -0.06, lip), P(b, 0.1, lip), P(a, 0.1, lip), [0, 0, 1]);
  }
  for (const [end, s] of [[arc[0], -1], [arc.at(-1), 1]]) {
    f.quad(CANOPY, P(end, -0.06, back), P(end, -0.06, lip), P(end, 0.1, lip), P(end, 0.1, back), [s, 0, 0]);
    p.limb([14.4 + s * 1.55, -0.4, 8.3], [14.4 + s * 1.55, LOW - 0.5, 8.3], 0.05, 0.05, EDGE, 6);
  }
  f.block(11.9, 6.1, 0, 1, 1.2, 1.2, 2.1, 0.07, DARK);
  for (const x of [11.62, 12.12]) f.block(x, 6.1, 0, 1, 0.4, 1.5, 2, 0.08, NOTICE);
  for (const x of [17.9, 18.8, 19.7]) { f.window(x, 6.1, 0, 1, 0.8, 0.5, 1.6, PANE); f.block(x, 6.1, 0, 1, 0.62, 0.68, 0.76, 0.1, SILL); }
  f.row(short, 2, 0.8, 0.5, 1.6, PANE);

  // The offices: a door to the forecourt, windows along the side; the parish hall below looks out over the slope behind.
  f.window(4.7, 0, 0, 1, step(4.7), 1, 2.1, LEAF);
  f.row(west, 5, 0.9, 1.1, 1.3, PAIR);
  f.row(garden, 5, -2.6, 1.7, 1.3, PAIR);
  f.window(17.6, -17, 0, -1, 0.3, 1.6, 6, { ...TALL, bars: [0, 3] }); // the light on the altar

  // The tower: louvres to the forecourt between two brick piers, a cross of steel that stands on its north-west side.
  const mid = (TOWER[0][0] + TOWER[1][0]) / 2;
  f.walls(TOWER, -drop, TOP, BRICK); f.band(TOWER, TOP - 0.02, TOP + 0.12, 0.05, STEEL); p.prism(TOWER, TOP, TOP + 0.1, STEEL, STEEL);
  f.window(mid, 0, 0, 1, TOP - 4, 1.5, 3.7, { ...PANE, glass: DARK, depth: 0.3 });
  for (let i = -4; i <= 4; i++) f.block(mid + i * 0.17, -0.22, 0, 1, 0.05, TOP - 4, TOP - 0.3, 0.12, SLATS);
  f.block(mid, 0, 0, 1, 1.62, TOP - 0.3, TOP + 0.02, 0.04, STEEL);
  p.box(0.16, 4.2, 0.16, STEEL, 21.53, TOP + 0.5, -1.4); p.box(0.14, 0.16, 1.5, STEEL, 21.53, TOP + 1.6, -1.4); // the cross
  f.window(mid, 0, 0, 1, step(mid), 0.95, 2.1, LEAF);
}
