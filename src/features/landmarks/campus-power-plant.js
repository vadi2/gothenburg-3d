// The heat and power plant of the campus: a tower of red brick, storeys of nearly four metres in a frame of grey concrete, each with a band of panes, and no window in its northern end, where a red box
// for a hoist hangs over the yard. South of it a part clad in plates of silver-grey sheet, between them a stair behind glass. A steel silo in front, chimneys, coolers and ducts on the roofs.
// Outlines and the heights of both: the city's survey. Walls in the west and north, silo: photos of the owners. Roofs and the rest: the aerial photo of 2025, its heights by how far the walls lean.
// Guesses: the walls in the east and south. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges } from './facade.js';

const RED = paint('#9c604a', 'brick'), BROWN = paint('#7b5243', 'brick'), CONCRETE = paint('#a5a7a5', 'concrete'), FELT = paint('#4d5458', 'roofing'), PALE = paint('#c6c8c4', 0), PLATE = paint('#a2a7a8', 0), JOINT = paint('#7f8584', 0);
const STEEL = paint('#b4bbbe', 0), WHITE = paint('#dddeda', 0), IRON = paint('#6d7376', 0), HOIST = paint('#a4463f', 0), SHAFT = paint('#6f2b2f', 0), GUTTER = paint('#8d9293', 0), DARK = paint('#2b2e30', 0), SAND = paint('#c6b8a8', 'roofing');

const MID = [624, 2000], ZERO = 57; // the model's height 0 in metres above the sea
const local = (ring) => ring.map(([x, z]) => [x - MID[0], z - MID[1]]);
const TOWER = local([[599.1, 1991.1], [613.7, 1983.9], [624, 2006.1], [609.4, 2013.3]]), HIGH = 25.1;
const PLATED = local([[600.8, 2009.1], [600.6, 2008.8], [600.7, 2008.5], [601, 2008.4], [608.4, 2005.1], [613.2, 2015.4], [605.4, 2018.7]]), PLATED_TOP = 21.3;
const HALLS = local([[599.3, 1991.2], [639.3, 1971.4], [651.2, 1996.8], [635.6, 2004.4], [639.6, 2012.6], [616.6, 2022.9], [606.4, 2006.4]]), LOW = 15;
const EAST = local([[630, 1975.9], [639.4, 1971.3], [651.3, 1996.9], [640.4, 2002.1], [637.2, 1998.6], [630.4, 1984.2]]), EAST_TOP = 19.4;
const SILO = local([[595.6, 1984.6]])[0], around = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
const HOIST_AT = 12.6, FOOT_OF_SHAFT = [[-1.1, 0], [-1.1, 0.7], [1.1, 0.7], [1.1, 0]].map(([t, d]) => at(edges(TOWER)[0], HOIST_AT + t, d));

export default [{ name: 'Campus power plant', at: [624, 2008], gone: [[606.5, 1980.5]], origin: MID, heading: 0, sea: ZERO, open: true, tall: EAST_TOP, solids: [TOWER, PLATED, HALLS, EAST, FOOT_OF_SHAFT, around(SILO, 1.6)], build }];

function build(p, f, drop) {
  const foot = -drop - 0.5, up = [0, 1, 0];
  const box = (ring, y0, y1, wall, top = wall) => p.prism(ring, y0, y1, wall, top);
  /** A box on a roof: middle, half its length along the tower, half its width. */
  const V = [0.421, 0.907], put = ([x, z], along, across, y0, y1, wall, top) => box([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x - MID[0] + V[0] * along * i - V[1] * across * j, z - MID[1] + V[1] * along * i + V[0] * across * j]), y0, y1, wall, top);
  p.bare(...HALLS); p.bare(...PLATED);

  /** A band of panes from `t0` to `t1` along a wall, under a beam of concrete. */
  const strip = (e, t0, t1, y) => {
    const w = t1 - t0, m = at(e, (t0 + t1) / 2); if (y < p.ground(...at(e, (t0 + t1) / 2, 0.4)) + 1) return;
    f.window(...m, ...e.n, y, w, 1.25, { frame: CONCRETE, fw: 0.04, bars: [Math.max(1, Math.round(w / 0.75) - 1), 0], glass: UNLIT, thick: 0.05 }); f.block(...m, ...e.n, w, y + 1.29, y + 1.55, 0.1, CONCRETE);
  };
  { // the tower
    const [north, east, south, west] = edges(TOWER), rows = [0, 1, 2, 3, 4, 5].map((k) => HIGH - 1.85 - 3.9 * k), column = (e, t, low = foot) => f.block(...at(e, t), ...e.n, 0.5, low, HIGH - 0.1, 0.3, CONCRETE);
    f.walls(TOWER, foot, HIGH, RED); f.quad(FELT, ...TOWER.map(([x, z]) => [x, HIGH, z]), up); f.band(TOWER, HIGH - 0.12, HIGH + 0.15, 0.45, GUTTER);
    const free = 15.4, posts = [0.25, 2.9, 8.7, 11, free], w = (t) => west.len - t; // of the western wall that is free, from its northern corner
    for (const t of posts) column(west, w(t));
    for (let i = 1; i < posts.length; i++) for (const y of rows) strip(west, w(posts[i] - 0.25), w(posts[i - 1] + 0.25), y);
    for (const t of [0.25, 6, 12, 18, east.len - 0.25]) column(east, t, LOW); for (const y of rows.slice(0, 2)) for (const [a, b] of [[0.5, 5.75], [6.25, 11.75], [12.25, 17.75], [18.25, east.len - 0.5]]) strip(east, a, b, y);
    for (const t of [0.25, north.len - 0.25]) column(north, t); column(south, 0.25, LOW);
    f.drain(west, w(2.9), 0, HIGH - 0.15, { out: 0.32, hex: PALE });
    const h = HOIST_AT; f.block(...at(north, h), ...north.n, 2.2, foot, HIGH - 3.6, 0.7, SHAFT); for (let y = 2; y < HIGH - 4; y += 2) f.block(...at(north, h), ...north.n, 2.24, y, y + 0.06, 0.73, DARK);
    const [hx, hz] = at(north, h, 1.5), [nx, nz] = north.n; box([[-1.6, -1.5], [1.6, -1.5], [1.6, 1.5], [-1.6, 1.5]].map(([a, b]) => [hx + nz * a + nx * b, hz - nx * a + nz * b]), HIGH - 3.6, HIGH + 1.2, HOIST, HOIST);
    f.tri(DARK, ...[[-1.6, -1.5], [1.6, -1.5], [1.6, 1.5]].map(([a, b]) => [hx + nz * a + nx * b, HIGH - 3.61, hz - nx * a + nz * b]), [0, -1, 0]); f.tri(DARK, ...[[-1.6, -1.5], [1.6, 1.5], [-1.6, 1.5]].map(([a, b]) => [hx + nz * a + nx * b, HIGH - 3.61, hz - nx * a + nz * b]), [0, -1, 0]);
    // on its roof: a long flat house along the eastern side, screens of rails over the western edge, a hut, chimneys
    put([615.4, 1997], 11.6, 3.1, HIGH, HIGH + 1.4, GUTTER, FELT); put([611.6, 2007.6], 3.8, 3.4, HIGH, HIGH + 2.6, PALE, PALE); put([606.6, 1999], 2.2, 1.2, HIGH, HIGH + 1.3, STEEL, STEEL);
    const rail = (a, b, y, r) => p.limb([a[0], y, a[1]], [b[0], y, b[1]], r, r, IRON, 4), A = at(west, w(3), -0.6), B = at(west, w(14.8), -0.6);
    for (let k = 0; k < 9; k++) rail(A, B, HIGH + 0.35 + k * 0.17, 0.03); for (let k = 0; k <= 6; k++) { const x = A[0] + ((B[0] - A[0]) * k) / 6, z = A[1] + ((B[1] - A[1]) * k) / 6; p.limb([x, HIGH, z], [x, HIGH + 1.8, z], 0.04, 0.04, IRON, 4); }
    for (const [x, z, r, tall] of [[605.6, 1995.4, 0.55, 6.2], [608.7, 2002.6, 0.42, 4.6], [604, 1992.6, 0.2, 2.6], [609.6, 1998.6, 0.3, 3.4]]) { p.cyl(r, r, tall, 14, WHITE, x - MID[0], HIGH + tall / 2, z - MID[1]); p.cyl(r + 0.04, r + 0.04, 0.12, 14, IRON, x - MID[0], HIGH + tall - 0.06, z - MID[1]); }
    // the stair behind glass in the corner, half a hexagon, with a duct beside it
    const c = free + 1.25, s = [[-0.9, 0], [-0.6, 1.1], [0.6, 1.1], [0.9, 0]].map(([a, b]) => at(west, w(c + a * 0.95), b)), glass = edges(s);
    box(s, foot, HIGH - 2.6, IRON, GUTTER); for (const e of glass) { const [x, z] = at(e, e.len / 2); if (e.n[0] * west.n[0] + e.n[1] * west.n[1] < 0.1) continue; for (let y = 3; y < HIGH - 5; y += 2.4) f.window(x, z, ...e.n, y, e.len - 0.16, 2.2, { frame: PALE, fw: 0.07, bars: [0, 1], glass: UNLIT }); }
    { const [x, z] = at(west, w(free + 0.1), 0.5); p.limb([x, foot, z], [x, HIGH - 0.8, z], 0.24, 0.24, STEEL, 10); }
  }
  { // the part in silver-grey plates, laid like bricks
    box(PLATED, foot, PLATED_TOP, PLATE, SAND); f.band(PLATED, PLATED_TOP - 0.02, PLATED_TOP + 0.12, 0.06, PALE);
    for (const e of edges(PLATED)) if (e.len > 3) { // the rounded corner stays plain
      const [nx, nz] = e.n, line = (t0, t1, y0, y1) => { const a = at(e, t0, 0.012), b = at(e, t1, 0.012); f.quad(JOINT, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [nx, 0, nz]); };
      for (let y = 0.4, k = 0; y < PLATED_TOP - 0.3; y += 1.05, k++) { line(0, e.len, y, y + 0.035); for (let t = (k % 2) * 0.9 + 0.9; t < e.len - 0.1; t += 1.8) line(t, t + 0.03, y, Math.min(PLATED_TOP, y + 1.05)); }
    }
    for (const [x, z] of [[606, 2012], [608.6, 2010.4]]) p.cyl(0.35, 0.35, 1, 10, STEEL, x - MID[0], PLATED_TOP + 0.5, z - MID[1]);
  }
  { // the halls behind them, and the higher part in the north-east
    f.walls(HALLS, foot, LOW, BROWN); f.band(HALLS, LOW - 0.3, LOW + 0.35, 0.12, GUTTER); f.walls(HALLS, LOW, LOW + 0.35, GUTTER, true); const c = local([[624, 2000]])[0]; edges(HALLS).forEach(({ a, b }) => f.tri(FELT, [a[0], LOW, a[1]], [b[0], LOW, b[1]], [c[0], LOW, c[1]], up));
    const east = p.grow(EAST, 0.2); box(east, foot, EAST_TOP, BROWN, FELT); f.band(east, EAST_TOP - 0.3, EAST_TOP + 0.3, 0.12, PALE); f.walls(east, EAST_TOP, EAST_TOP + 0.3, PALE, true);
    edges(HALLS).forEach((e, i) => { const n = Math.floor(e.len / 6.5), [from, to] = { 0: [16.5, 30.2], 2: [12.4, e.len], 5: [0, 7.5] }[i] ?? [0, e.len]; // the rest is behind its neighbours
      if (i === 1 || i === 6 || !n) return; const m = Math.max(1, Math.round((to - from) / 6)), g = (to - from) / m; for (let k = 0; k < m; k++) for (const y of [2.4, 6.6, 10.8]) strip(e, from + k * g + 0.6, from + (k + 1) * g - 0.6, y); });
    for (const at2 of [[627.3, 1987.4], [629.8, 1992.8], [632.4, 1998.4]]) { put(at2, 2.3, 2.7, LOW, LOW + 2.4, PALE, STEEL); for (const s of [-1, 0, 1]) p.cyl(0.62, 0.62, 0.3, 12, IRON, at2[0] - MID[0] + V[1] * 1.7 * s, LOW + 2.55, at2[1] - MID[1] - V[0] * 1.7 * s); } // coolers with three fans each
    put([625.6, 1981.6], 1.2, 4.2, LOW, LOW + 1.6, STEEL, STEEL); put([638, 1980.6], 1.3, 1.5, EAST_TOP, EAST_TOP + 1.4, WHITE, WHITE); put([640.2, 1985], 0.8, 1.2, EAST_TOP, EAST_TOP + 0.9, WHITE, WHITE); put([634.6, 1977.6], 0.9, 0.9, EAST_TOP, EAST_TOP + 0.7, WHITE, WHITE);
    put([626.6, 2014.1], 1.35, 9.2, LOW, LOW + 0.9, WHITE, UNLIT); for (let k = -11; k <= 11; k++) { const x = 626.6 - MID[0] + V[1] * 0.8 * k, z = 2014.1 - MID[1] - V[0] * 0.8 * k; p.limb([x - V[0] * 1.35, LOW + 0.93, z - V[1] * 1.35], [x + V[0] * 1.35, LOW + 0.93, z + V[1] * 1.35], 0.05, 0.05, WHITE, 4); } // the strip of glass along the southern roof
  }
  { // the silo on its legs
    const [x, z] = SILO, g = p.ground(x, z), r = 1.55; p.cyl(r, r, 12.6, 24, STEEL, x, g + 12.3, z); p.cyl(r, 0.35, 2.7, 24, STEEL, x, g + 4.65, z); p.cyl(0.5, r, 0.7, 24, STEEL, x, g + 18.95, z); p.cyl(0.35, 0.35, 0.8, 10, STEEL, x, g + 19.6, z);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.limb([x + a * 1.15, g - 0.4, z + b * 1.15], [x + a * 1.05, g + 6.4, z + b * 1.05], 0.09, 0.09, STEEL, 6);
    for (const y of [7.6, 11, 14.6]) p.cyl(r + 0.03, r + 0.03, 0.08, 24, IRON, x, g + y, z);
    for (let y = 2; y < 18.5; y += 0.45) p.limb([x + r + 0.12, g + y, z - 0.22], [x + r + 0.12, g + y, z + 0.22], 0.02, 0.02, IRON, 4); for (const s of [-0.22, 0.22]) p.limb([x + r + 0.12, g, z + s], [x + r + 0.12, g + 19.4, z + s], 0.03, 0.03, IRON, 4);
  }
}
