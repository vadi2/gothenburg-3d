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
const PANE = { frame: DARK, bar: DARK, fw: 0.06, out: 0.02, depth: 0.2, bars: [0, 0], lit: 0.3 };

export default [
  { name: 'Buråskyrkan', at: [1334, 2877], origin: [1318.2, 2873.7], heading: -37.1, door: [14.4, 8.8], solids: [HALL, OFFICES, PORCH, TOWER], build },
];

function build(p, f, drop) {
  const block = (ring, top, roof, rise) => {
    f.walls(ring, -drop, top, BRICK); f.band(ring, top - 0.3, top + 0.06, 0.22, EDGE);
    p.roof(p.grow(ring, 0.2), top + 0.05, top + rise, roof);
    return edges(ring);
  };
  const [garden, , front] = block(HALL, HIGH, FELT, 0.8), offices = block(OFFICES, LOW, RUST, 0.3), porch = block(PORCH, LOW, RUST, 0.45);
  p.cyl(0.3, 0.3, 0.7, 10, STEEL, 13.7, HIGH + 0.95, -8.5);
  for (const x of [6.3, 20.9]) f.drain(front, 21.65 - x, x > 10 ? LOW + 0.3 : 0, HIGH - 0.3, { hex: EDGE });

  // The tall window of the hall, on its bed of pale gravel in the corner beside the porch.
  f.window(8.8, 0, 0, 1, 0.25, 2, 5.7, { ...PANE, glass: ROOM, bars: [0, 2], thick: 0.05 });
  p.box(4.2, 0.16, 2.8, GRAVEL, 7.85, 0.02, 1.4);

  // The porch: a double door under a curved canopy on two posts, a notice board, three upright windows.
  f.window(14.4, 6.1, 0, 1, 0.02, 2.1, 2.35, { ...PANE, glass: DOOR, bars: [1, 0], fan: false });
  const arch = (x) => LOW - 0.65 + 0.5 * (1 - ((x - 14.4) / 1.75) ** 2), N = 10, X = (i) => 12.65 + (3.5 * i) / N;
  for (let i = 0; i < N; i++) {
    const [a, b] = [X(i), X(i + 1)], [ya, yb] = [arch(a), arch(b)], n = [ya - yb, b - a];
    f.quad(CANOPY, [a, ya + 0.1, 6.1], [b, yb + 0.1, 6.1], [b, yb + 0.1, 8.5], [a, ya + 0.1, 8.5], [...n, 0]);
    f.quad(EDGE, [a, ya, 6.1], [b, yb, 6.1], [b, yb, 8.5], [a, ya, 8.5], [-n[0], -n[1], 0]);
    f.quad(CANOPY, [a, ya - 0.06, 8.5], [b, yb - 0.06, 8.5], [b, yb + 0.1, 8.5], [a, ya + 0.1, 8.5], [0, 0, 1]);
  }
  for (const s of [-1, 1]) {
    f.quad(CANOPY, [14.4 + s * 1.75, LOW - 0.71, 6.1], [14.4 + s * 1.75, LOW - 0.71, 8.5], [14.4 + s * 1.75, LOW - 0.55, 8.5], [14.4 + s * 1.75, LOW - 0.55, 6.1], [s, 0, 0]);
    p.limb([14.4 + s * 1.55, -0.4, 8.3], [14.4 + s * 1.55, LOW - 0.6, 8.3], 0.05, 0.05, EDGE, 6);
  }
  f.block(11.9, 6.1, 0, 1, 1.2, 1.2, 2.1, 0.07, DARK); for (const x of [11.62, 12.12]) f.block(x, 6.1, 0, 1, 0.4, 1.5, 2, 0.08, NOTICE);
  for (const x of [17.9, 18.8, 19.7]) { f.window(x, 6.1, 0, 1, 0.8, 0.5, 1.6, PANE); f.block(x, 6.1, 0, 1, 0.62, 0.68, 0.76, 0.1, SILL); }
  f.row(porch[1], 2, 0.8, 0.5, 1.6, PANE);

  // The offices: a door to the forecourt, windows along the side; the parish hall below looks out over the slope behind.
  f.window(4.7, 0, 0, 1, 0.05, 1, 2.1, { ...PANE, glass: DOOR, fan: false });
  f.row(offices[3], 5, 0.9, 1.1, 1.3, { ...PANE, bars: [1, 0] });
  f.row(garden, 5, -2.6, 1.7, 1.3, { ...PANE, bars: [1, 0] });
  f.window(17.6, -17, 0, -1, 0.3, 1.6, 6, { ...PANE, glass: ROOM, bars: [0, 3], thick: 0.05 }); // the light on the altar

  // The tower: louvres to the forecourt between two brick piers, a cross of steel that stands on its north-west side.
  f.walls(TOWER, -drop, TOP, BRICK); f.band(TOWER, TOP - 0.02, TOP + 0.12, 0.05, STEEL); p.prism(TOWER, TOP, TOP + 0.1, STEEL, STEEL);
  f.window(22.95, 0, 0, 1, TOP - 4, 1.5, 3.7, { ...PANE, glass: DARK, depth: 0.3 }); for (let i = 0; i < 9; i++) f.block(22.27 + i * 0.17, -0.22, 0, 1, 0.05, TOP - 4, TOP - 0.3, 0.12, SLATS);
  f.block(22.95, 0, 0, 1, 1.62, TOP - 0.3, TOP + 0.02, 0.04, STEEL);
  p.box(0.16, 4.2, 0.16, STEEL, 21.53, TOP + 0.5, -1.4); p.box(0.14, 0.16, 1.5, STEEL, 21.53, TOP + 1.6, -1.4);
  f.window(22.95, 0, 0, 1, 0.05, 0.95, 2.1, { ...PANE, glass: DOOR, fan: false });
}
