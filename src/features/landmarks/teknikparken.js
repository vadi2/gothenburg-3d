// The long house of Teknikparken at Chalmers: a hall under pale green sheet, and behind a joint of glass a row of laboratories in steps, with
// dark plant rooms, fans and solar panels on the roof and three round stair towers towards the sports ground. Outline and heights off the city's
// base map, roofs off its aerial photo of 2025; docs/reference/teknikparken.md says what is a guess, first of all the walls.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { flat, floors } from './buras-steps.js';
import { piece } from './lyckholms.js';

const WALL = paint('#b9beb8', 0), MINT = paint('#a3c0b2', 'copper'), DARK = paint('#474c52', 0), FELT = paint('#5b6067', 18), CELLS = paint('#2c3644', 0), LINE = paint('#8d979f', 0), GLASS = paint('#5f8094', 0), STEEL = paint('#a3a9ab', 0), FAN = paint('#3c4043', 0), IRON = paint('#5a6165', 0);

export default [{ name: 'Teknikparken, long house', at: [646, 2486], origin: [630.7, 2427.2], heading: -64.2, door: [60, -3], build }];

const pane = { frame: IRON, bar: IRON, fw: 0.05, out: 0.02, depth: 0.1, bars: [1, 0], lit: 0.35 };

/** Solar panels lying flat: one dark sheet with the joints between the panels on it. */
function solar(p, x0, x1, z0, z1, y) {
  p.box(x1 - x0, 0.1, z1 - z0, CELLS, (x0 + x1) / 2, y + 0.12, (z0 + z1) / 2);
  for (let x = x0 + 1.05; x < x1 - 0.3; x += 1.05) p.box(0.05, 0.02, z1 - z0, LINE, x, y + 0.175, (z0 + z1) / 2);
  for (let z = z0 + 1.7; z < z1 - 0.3; z += 1.7) p.box(x1 - x0, 0.02, 0.06, LINE, (x0 + x1) / 2, y + 0.175, z);
}
/** Cooling units on a frame, `nx` by `nz` fans. */
function fans(p, x0, z0, nx, nz, y) {
  p.box(nx * 1.25, 1.5, nz * 1.25, STEEL, x0 + nx * 0.625, y + 1, z0 + nz * 0.625);
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) p.cyl(0.48, 0.48, 0.1, 10, FAN, x0 + (i + 0.5) * 1.25, y + 1.78, z0 + (k + 0.5) * 1.25);
}

function build(p, f, drop) {
  const HALL = 13.9, FRONT = 11.7, BACK = 14.1, UP = [0, 1, 0], rows = [1, 4.7, 8.4];
  // The hall: a low ridge along the middle with a skylight on it, a flat annex towards the wood.
  const hall = rect(-1.2, 59.5, 1.2, 23.2), H = edges(hall), m = 12.2; f.walls(hall, -drop, HALL, WALL); f.band(hall, HALL - 0.35, HALL, 0.12, MINT);
  for (const [z, s] of [[0.9, -1], [23.5, 1]]) { f.quad(MINT, [-1.5, HALL, z], [59.8, HALL, z], [59.8, HALL + 0.9, m], [-1.5, HALL + 0.9, m], UP); for (let x = -0.9; x < 59.8; x += 1.8) p.limb([x, HALL + 0.03, z], [x, HALL + 0.93, m], 0.03, 0.03, MINT, 3); for (const x of [-1.2, 59.5]) f.tri(WALL, [x, HALL, m], [x, HALL, z - s * 0.3], [x, HALL + 0.9, m], [x < 0 ? -1 : 1, 0, 0]); }
  solar(p, 22, 30.5, m - 1.2, m + 1.2, HALL + 1.7); p.box(12.6, 1.4, 3, MINT, 26.2, HALL + 1.05, m); for (const [x, z] of [[1, m], [15.5, m - 0.8], [37.4, m], [52, m]]) p.box(1, 1, 1.4, STEEL, x, HALL + 1.2, z);
  flat(p, f, rect(7.6, 32.1, 23.1, 29), -drop, 5.1, WALL, FELT, STEEL); floors(f, H[0], 15, rows, 3.2, 1.7, { ...pane, bars: [2, 0] }); floors(f, H[2], 15, [6.2, 9.4], 3.2, 1.5, { ...pane, bars: [2, 0] }); floors(f, H[3], 5, rows, 3, 1.7, { ...pane, bars: [2, 0] });
  // The joint.
  const joint = rect(59.5, 63.7, 0.2, 11.5), J = edges(joint); flat(p, f, joint, -drop, 4.6, WALL, GLASS, STEEL, 0.1); f.row(J[0], 1, 0.1, 3.2, 3.6, { ...pane, bars: [2, 1], lit: 1 });
  // The laboratories: a lower strip along the street and a taller one behind it.
  const wide = rect(63.7, 124.4, 1.3, 23.3), long = rect(124.2, 226.3, 1.3, 12.6), tall = rect(124.4, 207.6, 5.4, 12.5);
  for (const r of [wide, long]) flat(p, f, r, -drop, FRONT, WALL, MINT, MINT, 0.35);
  flat(p, f, tall, FRONT - 0.3, BACK, WALL, MINT, MINT, 0.25);
  for (const r of [wide, long]) { const E = edges(r); floors(f, E[0], Math.round(E[0].len / 3.6), rows, 3, 1.6, { ...pane, bars: [2, 0] }); floors(f, E[2], Math.round(E[2].len / 3.8), [6.3, 9.2], 2.6, 1.5, pane); floors(f, E[1], 2, r === wide ? [6.3, 9.2] : rows, 2.6, 1.6, pane); }
  floors(f, edges(tall)[2], 21, [FRONT + 0.4], 2.8, 1.3, pane); const back = edges(long)[2]; for (let u = 4; u < back.len - 18; u += 5.8) piece(p, back, u, u + 1, 5, BACK + 0.2, 0, 0.8, MINT); // shafts for air on the back
  for (const [a, b, z0, z1, y] of [[82, 109.4, 7.4, 15.6, FRONT], [130.2, 152.6, 6.2, 12.4, BACK], [184.6, 208.4, 6.2, 12.4, BACK]]) { const r = rect(a, b, z0, z1); flat(p, f, r, y - 0.3, y + 3.4, DARK, FELT, DARK, 0.25); for (const e of edges(r)) for (let u = 0.7; u < e.len; u += 1.4) piece(p, e, u - 0.04, u + 0.04, y, y + 3.3, 0, 0.06, FELT); }
  for (const [x0, x1, z0, z1, y] of [[64.4, 80.4, 2.4, 9.2, FRONT], [81, 89, 2.4, 4.8, FRONT], [64.4, 80, 11, 12.8, FRONT], [96, 123.8, 2.3, 4.7, FRONT], [125, 143.6, 2.3, 4.7, FRONT], [150.6, 177, 2.3, 4.7, FRONT], [178.4, 197.6, 2.3, 4.7, FRONT], [202.8, 209.6, 2.3, 4.7, FRONT], [210.6, 224.4, 2.6, 9.6, FRONT], [109.8, 124, 9.2, 12.2, FRONT], [125, 129.6, 9.2, 12.2, BACK], [155.4, 176, 8.8, 12, BACK], [177, 182, 8.8, 12, BACK], [88, 91, 8.4, 13, FRONT + 3.4], [96.6, 105, 8.4, 13, FRONT + 3.4], [134, 146, 7, 11.6, BACK + 3.4]]) solar(p, x0, x1, z0, z1, y);
  for (const [x, z, a, b, y] of [[67.4, 16.4, 5, 2, FRONT], [76.6, 16.4, 5, 2, FRONT], [83.6, 17, 11, 2, FRONT], [83.6, 20.2, 11, 2, FRONT], [112.4, 17.6, 7, 2, FRONT], [170, 5.8, 5, 2, BACK]]) fans(p, x, z, a, b, y);
  // The gallery along the street, two floors of glass under a sloping glass roof, and the towers that stand in it.
  let from = -1.3;
  for (const c of [92.2, 146.1, 200.2, null]) {
    const to = c === null ? 226.2 : c - 1.9, G = 8.3, g = rect(from, to, -1, 1.4), [front] = edges(g); f.walls(g, -drop, G - 0.4, WALL); f.quad(GLASS, [from, G - 0.4, -1.15], [to, G - 0.4, -1.15], [to, G + 0.4, 1.35], [from, G + 0.4, 1.35], UP); piece(p, front, 0, front.len, G - 0.6, G - 0.3, 0.1, 0.2, MINT);
    const n = Math.round(front.len / 3.3); f.row(front, n, 0.5, 2.9, 2.8, { ...pane, bars: [2, 0], lit: 0.5 }); f.row(front, n, 4.2, 2.9, 2.8, { ...pane, bars: [2, 0], lit: 0.5 });
    if (c === null) break;
    const T = 12.6, arc = Array.from({ length: 9 }, (_, i) => [c - Math.cos((i / 8) * Math.PI) * 1.95, -0.6 - Math.sin((i / 8) * Math.PI) * 1.5]), drum = [...arc, [c + 1.95, 2.2], [c - 1.95, 2.2]]; p.prism(drum, -drop, T, WALL, MINT); f.band(drum, T - 0.3, T + 0.1, 0.08, MINT);
    for (let i = 2; i < 6; i += 3) { const a = arc[i], b = arc[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = (a[0] - b[0]) / L; for (let y = 1.2; y < T - 1.5; y += 1.9) f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz, L * 0.8, y, y + 1.4, 0.03, GLASS); }
    from = c + 1.9;
  }
}
