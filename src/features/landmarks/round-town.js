// Örgryte gamla kyrka.
// The plan follows the map outline. The shape and colour of the church's roofs and the height of its tower are read off the city's aerial photo of 2025, and that it is
// whitewashed is in the city museum's book (docs/reference/skar.md). Everything else is an interpretation: windows, doors, all details.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), plaster = (hex) => paint(hex, 'ochre');
const CHALK = plaster('#edeae0'), CHALK_TRIM = plaster('#dcd6c6'), PANTILE = paint('#a85f45', 'tile'), OLD_PANTILE = paint('#87604c', 'tile'), COPPER = metal('#7fb09c'), DARK = paint('#3a3029', 'wood');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), LOUVRE = paint('#2c2a27', 'wood');

export default [
  { name: 'Örgryte gamla kyrka', at: [1789.8, 963.6], origin: [1789.8, 963.6], heading: -1.3, door: [-16.5, -1.5], hall: true, build: orgryte },
];

const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

/** Örgryte gamla kyrka: a small whitewashed country church, thick walls and small windows, now inside the city. */
function orgryte(p, f, drop) {
  const nave = rect(-8.5, 7, -6.2, 4), cross = rect(-2, 7, -11.2, 11.1), tower = rect(-14.9, -8.3, -4.9, 1.9), E = 6.4, MID = -1.1;
  const w = { arch: true, frame: CHALK_TRIM, fw: 0.14, bars: [2, 3], lit: 1, sill: 0.14 };
  const dress = (r, eave) => { f.band(r, -drop, 0.5, 0.14, C.granite); f.walls(r, 0.5, eave, CHALK); f.band(r, eave - 0.3, eave, 0.22, CHALK_TRIM); };
  dress(nave, E); f.hip(-8.5, 8, -6.2, 4, E, 11.4, PANTILE, { over: 0.35, end: 0, wall: CHALK });
  // The arm to the south ends in a gable, the one to the north in a slope.
  dress(cross, E); f.hip(-2, 7, 2, 11.1, E, 11.2, OLD_PANTILE, { over: 0.35, end: 0, wall: CHALK }); f.hip(-2, 7, -11.2, 7, E, 11.2, OLD_PANTILE, { over: 0.35, end: 5 });
  const [n, , s] = edges(nave); f.row(span(n, 0.6, 6), 1, 2.2, 1.5, 2.9, w); f.row(span(s, s.len - 6, s.len - 0.6), 1, 2.2, 1.5, 2.9, w);
  for (const [e, sg] of [[edges(cross)[0], -1], [edges(cross)[2], 1]]) {
    const zc = sg < 0 ? -11.2 : 11.1;
    if (sg > 0) { f.window(2.5, zc, 0, 1, 0.45, 1.5, 2.6, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.22, out: 0.16, bars: [1, 1], bar: OAK_BAR }); p.steps(2.5, zc + 0.2, 0, 1, 2.4, 0.45, 0.6); f.row(e, 2, 2.4, 1.1, 2.5, { ...w, margin: 0.4 }); } else f.row(e, 2, 2.2, 1.5, 2.9, w);
    if (sg > 0) f.window(2.5, zc, 0, sg, 7.4, 0.9, 1.4, { ...w, bars: [1, 1] });
  }
  for (const i of [1, 3]) { const e = edges(cross)[i]; for (const [a, b] of i === 1 ? [[0.3, 4.9], [e.len - 6.8, e.len - 0.3]] : [[0.3, 6.8], [e.len - 4.9, e.len - 0.3]]) f.row(span(e, a, b), 1, 2.2, 1.4, 2.9, w); }
  // Choir with a slanted end.
  const choir = [[6.8, -6.1], [11.5, -6], [14.8, -2.6], [14.9, 1.2], [10.9, 4.2], [6.8, 4.1]], g = p.grow(choir, 0.35), top = [9.6, 11, MID], root = [6.6, 11, MID];
  dress(choir, E); edges(choir).slice(0, 5).forEach((e, i) => f.row(e, 1, 2.2, 1.3, 2.9, w));
  for (let i = 0; i < 5; i++) { const a = [g[i][0], E, g[i][1]], b = [g[i + 1][0], E, g[i + 1][1]]; if (i === 0 || i === 4) f.quad(PANTILE, a, b, i ? root : top, i ? top : root, [0, 1, 0]); else f.tri(PANTILE, a, b, top, [0, 1, 0]); }
  // Green copper over every ridge and hip.
  const cap = (a, b) => {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), x = (-dz / L) * 0.22, z = (dx / L) * 0.22, up = ([px, y, pz]) => [px, y + 0.09, pz], side = ([px, y, pz], s) => [px + x * s, y - 0.12, pz + z * s];
    for (const s of [-1, 1]) f.quad(COPPER, side(a, s), side(b, s), up(b), up(a), [0, 1, 0]);
  };
  cap([-8.4, 11.4, MID], [8.35, 11.4, MID]); cap([8.35, 11.05, MID], top); // the choir a little lower
  cap([2.5, 11.2, -6.2], [2.5, 11.2, 11.45]); for (const x of [-2.35, 7.35]) cap([x, E, -11.55], [2.5, 11.2, -6.2]);
  for (const [x, z] of g.slice(1, 5)) cap([x, E, z], top);
  // Tower at the west end: thick and white all the way up, under a square rounded hood of green copper that ends in a point.
  const cx = -11.6, cz = -1.5, TOP = 14.4;
  dress(tower, TOP);
  for (const e of edges(tower)) f.row(e, 1, 11.2, 1.2, 2.1, { ...w, glass: LOUVRE, bars: [0, 5], lit: 0 });
  const RISE = [0, 0.35, 1.7, 2.9, 3.8, 4.4], IN = [-0.45, -0.4, 0.25, 1.15, 2.2, 3.3];
  const ring = (k) => p.grow(tower, -IN[k]).map(([x, z]) => [x, TOP + RISE[k], z]);
  for (let k = 0; k < 5; k++) { const low = ring(k), high = ring(k + 1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.quad(COPPER, low[i], low[j], high[j], high[i], k ? [0, 1, 0] : [low[i][0] + low[j][0] - 2 * cx, 0, low[i][2] + low[j][2] - 2 * cz]); } }
  f.quad(CHALK_TRIM, ...ring(0), [0, -1, 0]);
  p.ball(0.2, C.gold, cx, TOP + 4.6, cz); p.box(0.1, 1.4, 0.1, C.gold, cx, TOP + 5.4, cz); p.box(0.1, 0.1, 0.8, C.gold, cx, TOP + 5.6, cz);
  f.window(-14.9, cz, -1, 0, 0.4, 1.7, 2.9, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.3, out: 0.18, bars: [1, 1], bar: OAK_BAR }); p.steps(-15.1, cz, -1, 0, 2.8, 0.4, 0.8);
  f.window(-14.9, cz, -1, 0, 5.2, 0.9, 1.9, { ...w, bars: [1, 2] }); for (const [x, z, nx, nz] of [[-14.9, cz, -1, 0], [cx, 1.9, 0, 1], [cx, -4.9, 0, -1]]) { p.disc(1.08, DARK, x, 9.4, z, nx, nz, 0.06); f.clock(x, z, nx, nz, 9.4, 0.8); }
}
