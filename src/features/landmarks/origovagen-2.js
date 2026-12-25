// Origovägen 2 (1948, by William Fagerström), on the slope behind the student union's house: red-brown brick, one storey at the drive in the south and two in the north, where the ground falls away; seven square white windows along
// the eastern side, the wall under them pale with old whitewash, a low dark roof that reaches out over the walls.
// Outline and heights: the city's survey. The eastern side: a photo of the owner. Roof: the aerial photo of 2025. Guesses: the other three sides. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, wall } from './facade.js';

const BRICK = paint('#83594e', 'brick'), PALE = paint('#a89488', 'brick'), WHITE = paint('#dcdad4', 0), SHEET = paint('#5d605f', 'roofing'), EDGE = paint('#33312f', 0), DOOR = paint('#5b4334', 'wood'), STEP = paint('#a39d90', 'step');
const AT = [445.8, 1833.1], ZERO = 62.5, EAVE = 3.95, RIDGE = 4.5, OUT = 0.7; // ZERO: the floor of the upper storey in metres above the sea
const RING = [[448.9, 1821.8], [455.4, 1839.9], [442.6, 1844.5], [436.1, 1826.3]].map(([x, z]) => [x - AT[0], z - AT[1]]);
const [EAST, SOUTH, WEST, NORTH] = edges(RING), DOOR_AT = 4.2;

export default [{ name: 'Origovägen 2', at: AT, origin: AT, heading: 0, sea: ZERO, door: at(SOUTH, DOOR_AT), build }];

function build(p, f, drop) {
  const foot = -drop - 0.5, half = SOUTH.len / 2;
  // The gables stand in the north and the south; `over` = how far from the ridge.
  const mid = at(SOUTH, half), roof = (x, z) => RIDGE - (RIDGE - EAVE) * Math.abs((x - mid[0]) * EAST.n[0] + (z - mid[1]) * EAST.n[1]) / half;
  for (const e of [EAST, WEST]) wall(f, e, foot, EAVE, BRICK);
  for (const e of [SOUTH, NORTH]) for (const [a, b] of [[0, half], [half, e.len]]) wall(f, { ...e, a: at(e, a), b: at(e, b) }, foot, roof, BRICK);
  for (const [t0, t1, top] of [[0, 9.4, -1.05], [9.4, 13.4, -0.75]]) f.block(...at(EAST, (t0 + t1) / 2), ...EAST.n, t1 - t0, foot, top, 0.02, PALE);

  const pane = (i) => ({ frame: WHITE, fw: 0.12, out: 0.03, depth: 0.14, bars: [0, 0], glass: i % 3 ? ROOM : UNLIT }), row = (e, n, w, h, y, skip = []) => { for (let k = 0; k < n; k++) if (!skip.includes(k)) f.window(...at(e, ((k + 0.5) * e.len) / n), ...e.n, y, w, h, pane(k + n)); };
  row(EAST, 7, 1.45, 1.35, 1.35); for (const t of [1.4, 4, 9.2]) f.window(...at(EAST, t), ...EAST.n, -2.1, 0.95, 0.8, pane(t));
  row(WEST, 6, 1.45, 1.35, 1.35); row(NORTH, 4, 1.45, 1.35, 1.35); row(SOUTH, 4, 1.45, 1.35, 1.35, [1]);
  const [dx, dz] = at(SOUTH, DOOR_AT), level = Math.max(0, p.ground(...at(SOUTH, DOOR_AT, 0.6)) + 0.05);
  f.block(dx, dz, ...SOUTH.n, 1.35, level, level + 2.3, 0.05, WHITE); f.block(dx, dz, ...SOUTH.n, 1.1, level + 0.02, level + 2.15, 0.08, DOOR); f.block(dx, dz, ...SOUTH.n, 1.8, level - 0.5, level, 1.1, STEP);

  // Two slopes past the walls on every side, with a dark board along the edge.
  const [a, b, c, d] = p.grow(RING, OUT), mix = (p0, p1) => [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], n0 = mix(d, a), s0 = mix(b, c), P = ([x, z], h) => [x, roof(x, z) + h, z], up = [0, 1, 0];
  for (const q of [[a, b, s0, n0], [n0, s0, c, d]]) { f.quad(SHEET, ...q.map((v) => P(v, 0.2)), up); f.quad(EDGE, ...q.map((v) => P(v, 0.02)), [0, -1, 0]); }
  for (const [u, v, n] of [[a, b, EAST.n], [b, s0, SOUTH.n], [s0, c, SOUTH.n], [c, d, WEST.n], [d, n0, NORTH.n], [n0, a, NORTH.n]]) f.quad(EDGE, P(u, 0), P(v, 0), P(v, 0.22), P(u, 0.22), [n[0], 0, n[1]]);
  p.cyl(0.3, 0.3, 0.7, 10, EDGE, 446.7 - AT[0], RIDGE + 0.3, 1835 - AT[1]);
}
