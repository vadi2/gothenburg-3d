// Valandhuset, Kungsportsavenyn 19 at the corner of Vasagatan (1884 to 1886, Georg Krüger; the plain top storey 1926): white plaster with
// fields of orange-red brick, four half columns between tall narrow windows, round crowns over the windows of the two end bays and a
// deep cornice on scrolls. The front on the avenue follows a photograph of 2011 (docs/reference/kungsportsavenyn.md) and the outline, eaves
// and roof the city's base map and its aerial photo of 2025. The side on Vasagatan is drawn in the same manner, without having been seen:
// its porch stands on the map, its windows are a guess. Local frame: +x along the avenue towards the south, z = 0 its building line,
// +z into the block. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { crown } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, lid, rect } from './facade.js';

const WHITE = paint('#dcd9d2', 'ochre'), TRIM = paint('#e2dfd8', 0), ATTIC = paint('#d5d3cd', 'ochre'), BRICK = paint('#ad8267', 'brick'), SASH = paint('#5a3029', 0), BROWN = paint('#7f726c', 'roofing');
const TILE = paint('#aa6f57', 'tile'), EDGE = paint('#94473d', 'roofing'), PANE = paint('#4d5c62', 'paneLit'), DARK = paint('#35393b', 0), CLOTH = paint('#8496a6', 'roofing'), OAK = paint('#4f3b2e', 'wood'), STACK = paint('#7a4437', 0);

const SEA = 8.6, Y = (s) => s - SEA, W = 25.9, D = 39.4;
const FLOOR = 13.9, SILL = 15.6, CORNICE = 23.7, EAVE = 27.2; // main floor, sill of its windows, top of the cornice, top of the wall
const RING = rect(0, W, 0, D), PORCH = rect(-3.6, 0, 15.8, 22.8), GLAZED = rect(1.4, 24.6, -5.3, 0);
/** The two street fronts: end bays (from, to), middles of the windows between, half columns and the way they stand. */
const FRONTS = [
  { side: 0, bays: [[0, 5.7], [20.2, W]], axes: [8.55, 12.95, 17.35], columns: [6.35, 10.75, 15.15, 19.55], round: true },
  { side: 3, bays: [[0, 5.7], [D - 5.7, D]], axes: range(7).map((i) => 7.7 + 4 * i), columns: range(8).map((i) => 5.7 + 4 * i), round: false },
];

function build(p, f, drop) {
  const E = edges(RING), foot = -drop;
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: TRIM, bar: SASH, fw: 0.14, out: 0.07, bars: [1, 2], thick: 0.04, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const [front, south, back, vasa] = E;

  // Walls: brick where the fields show it, white elsewhere; blocks and strips stand out from them.
  for (const e of E) {
    const P = along(e), street = e === front || e === vasa;
    field(f, P, WHITE, 0, e.len, foot, Y(street ? FLOOR + 0.9 : CORNICE)); field(f, P, ATTIC, 0, e.len, Y(CORNICE), Y(EAVE));
    if (street) field(f, P, BRICK, 0, e.len, Y(FLOOR + 0.9), Y(22.3)), field(f, P, WHITE, 0, e.len, Y(22.3), Y(CORNICE));
  }
  /** Tall window of an end bay: a frame on brackets under a round crown with a brown sheet on it. */
  const crowned = (P, t) => {
    win(P, t, SILL, 1.15, 3.9, { fw: 0.26, out: 0.14 });
    for (const s of [-1, 1]) course(P, TRIM, t + s * 0.72 - 0.17, t + s * 0.72 + 0.17, SILL + 3.3, SILL + 4.25, 0.36);
    course(P, TRIM, t - 1.25, t + 1.25, SILL + 4.25, SILL + 4.55, 0.42); course(P, TRIM, t - 1.05, t + 1.05, SILL - 0.42, SILL - 0.26, 0.34);
    crown(f, P, t, 2.6, Y(SILL + 4.55), 0.84, 0.4, TRIM, BROWN);
  };
  for (const { side, bays, axes, columns, round } of FRONTS) {
    const e = E[side], P = along(e), last = columns.length - 1;
    // Belt over the ground floor, cornice on scrolls, the line under the attic windows.
    course(P, TRIM, -0.2, e.len + 0.2, FLOOR - 0.45, FLOOR - 0.1, 0.45); course(P, TRIM, -0.1, e.len + 0.1, 22.3, 22.55, 0.14); course(P, TRIM, -0.15, e.len + 0.15, 22.55, 22.7, 0.3);
    course(P, TRIM, -1.05, e.len + 1.05, 23.35, CORNICE, 1.1); course(P, TRIM, -0.6, e.len + 0.6, 23.2, 23.35, 0.75);
    const k = Math.round(e.len / 0.74); range(k + 1).forEach((i) => { const t = 0.12 + ((e.len - 0.24) * i) / k; course(P, TRIM, t - 0.13, t + 0.13, 22.85, 23.22, 0.7); course(P, TRIM, t - 0.1, t + 0.1, 22.62, 22.85, 0.36); });
    course(P, TRIM, 0, e.len, 24.7, 24.8, 0.07); course(P, TRIM, -0.2, e.len + 0.2, EAVE - 0.35, EAVE - 0.05, 0.28); course(P, EDGE, -0.25, e.len + 0.25, EAVE - 0.05, EAVE + 0.16, 0.4);
    // End bays: white blocks, by turns long and short, at both edges of a brick field.
    for (const [a, b] of bays) {
      const m = (a + b) / 2;
      range(12).forEach((i) => { const s = FLOOR + 0.95 + 0.612 * i, w = i % 2 ? 1.02 : 1.32; for (const [t0, t1] of [[a, a + w], [b - w, b]]) course(P, TRIM, t0, t1, s + 0.02, s + 0.592, 0.12); });
      crowned(P, m); course(P, TRIM, a, b, FLOOR + 0.6, FLOOR + 0.92, 0.2);
      course(P, ATTIC, a, b, CORNICE, EAVE - 0.35, 0.16); win(P, m, 25.1, 0.85, 1.05, { proud: 0.16, fw: 0.12, bars: side ? [1, 0] : [1, 0], ...(side === 0 && a > 1 ? { bars: [0, 7], glass: TRIM, bar: DARK } : {}) });
    }
    // Between them tall windows in white, over each a white oval on brick, a railing of balusters below; half columns or flat strips.
    course(P, TRIM, columns[0], columns[last], 21.75, 22.3, 0.2);
    for (const t of axes) {
      win(P, t, SILL, 1, 3.75, { fw: 0.5, out: 0.1 }); course(P, TRIM, t - 1.05, t + 1.05, SILL + 4.25, SILL + 4.45, 0.2);
      const o = range(14).map((i) => { const a = (2 * Math.PI * i) / 14; return P(t + 0.36 * Math.cos(a), Y(20.9) + 0.6 * Math.sin(a), 0.1); });
      range(12).forEach((i) => f.tri(TRIM, o[0], o[i + 1], o[i + 2], P.n));
      course(P, TRIM, t - 1.5, t + 1.5, SILL - 0.42, SILL - 0.2, 0.42); course(P, TRIM, t - 1.5, t + 1.5, FLOOR - 0.1, FLOOR + 0.25, 0.36);
      range(8).forEach((i) => { const [x, , z] = P(t - 1.15 + 0.33 * i, 0, 0.26); p.cyl(0.06, 0.09, SILL - 0.67 - FLOOR, 5, TRIM, x, (Y(FLOOR + 0.25) + Y(SILL - 0.42)) / 2, z); });
      win(P, t, 25.1, 0.85, 1.05, { bars: [1, 0], fw: 0.12 });
    }
    for (const t of columns) {
      course(P, TRIM, t - 0.62, t + 0.62, FLOOR - 0.1, SILL - 0.2, 0.55);
      if (!round) { course(P, TRIM, t - 0.45, t + 0.45, SILL - 0.2, 21.3, 0.22); course(P, TRIM, t - 0.58, t + 0.58, 21.3, 21.75, 0.34); continue; }
      const [x, , z] = P(t, 0, 0.16), at = (r0, r1, s0, s1, n = 14) => p.cyl(r1, r0, s1 - s0, n, TRIM, x, Y((s0 + s1) / 2), z);
      at(0.56, 0.56, SILL - 0.2, SILL, 12); at(0.44, 0.44, SILL, SILL + 1.5); at(0.5, 0.5, SILL + 1.5, SILL + 1.62, 12); at(0.42, 0.37, SILL + 1.62, 21.05); at(0.38, 0.62, 21.05, 21.6, 10); course(P, TRIM, t - 0.62, t + 0.62, 21.6, 21.76, 0.8);
    }
  }
  // Ground floor: behind the glazed front dark glass, on Vasagatan arched windows between flat joints.
  { const P = along(front); for (const t of [4.5, 8.55, 12.95, 17.35, 21.4]) win(P, t, 8.95, 3, 3, { glass: PANE, frame: DARK, bars: [2, 0], fw: 0.1 }); }
  { const P = along(vasa), at = [2.85, ...FRONTS[1].axes, D - 2.85]; for (const t of at) if (Math.abs(t - 20.1) > 3.6) win(P, t, 9.9, 1.6, 2.7, { arch: true, fw: 0.24, out: 0.1, sill: 0.2 }); range(7).forEach((i) => course(P, WHITE, 0, D, 9.2 + 0.62 * i, 9.76 + 0.62 * i, 0.06, 0.0)); }

  // Teatergatan and the yard: plain plaster.
  { const P = along(back); for (const t of [2.9, 7.7, 12.95, 18.2, 23]) { win(P, t, 9.8, 1.3, 2.6, { sill: 0.14 }); win(P, t, SILL, 1.3, 3.8, { sill: 0.14, hood: 0.3 }); win(P, t, 25.1, 0.85, 1.05, { bars: [1, 0] }); } course(P, TRIM, 0, W, FLOOR - 0.4, FLOOR - 0.1, 0.25); course(P, TRIM, -0.3, W + 0.3, 23.3, CORNICE, 0.5); course(P, EDGE, -0.25, W + 0.25, EAVE - 0.05, EAVE + 0.16, 0.4); }
  { const P = along(south); for (const t of [18.5, 24, 29.5, 35]) for (const [s, h] of [[SILL, 3], [25.1, 1.05]]) win(P, t, s, 1.2, h); course(P, EDGE, -0.25, D + 0.25, EAVE - 0.05, EAVE + 0.16, 0.4); }

  // Tiled roof with a hip at both ends, two boxes and a chimney on it.
  { const o = 0.38, y = Y(EAVE + 0.14), [x0, x1, z0, z1] = [-o, W + o, -o, D + o], m = W / 2, top = Y(EAVE + 5), a = [m, top, 13], b = [m, top, D - 13];
    f.quad(TILE, [x0, y, z0], [x0, y, z1], b, a, UP); f.quad(TILE, [x1, y, z0], [x1, y, z1], b, a, UP); f.tri(TILE, [x0, y, z0], [x1, y, z0], a, UP); f.tri(TILE, [x0, y, z1], [x1, y, z1], b, UP);
    for (const [x, z, w, d] of [[10.5, 6.8, 2.4, 1.5], [15.8, 6.6, 1.2, 1.2], [18.6, 34, 2.6, 2.2], [W - 1, 2.4, 1.2, 0.9]]) { const s = EAVE + 5 * Math.min(1, Math.min(x, W - x) / 13, Math.min(z, D - z) / 13); p.box(w, 2.2, d, STACK, x, Y(s) + 0.5, z); } }

  // The porch on Vasagatan: a white box with a wide arched door under a flat roof with a rail.
  { const q = edges(PORCH), top = Y(15.2);
    for (const e of q) { if (e.n[0] > 0.9) continue; const P = along(e); field(f, P, WHITE, 0, e.len, foot, top); ledge(f, P, TRIM, -0.2, e.len + 0.2, top - 0.35, top, 0.22); if (e.n[0] < -0.9) { win(P, 3.5, 9, 2, 4.2, { arch: true, glass: OAK, door: true, fw: 0.3, out: 0.16 }); for (const t of [0.3, 1.7, 5.3, 6.7]) ledge(f, P, TRIM, t - 0.26, t + 0.26, foot, top - 0.35, 0.16); } f.balustrade(e.a, e.b, top, TRIM, 0.9, 0.4); }
    lid(f, PORCH, [-1.8, 19.3], top, CLOTH); }

  // The glazed front along the avenue under its flat blue-grey roof.
  for (const e of edges(GLAZED)) { if (e.n[1] > 0.9) continue; const P = along(e), n = Math.round(e.len / 1.45); ledge(f, P, DARK, 0, e.len, foot, 0.65, 0.05); field(f, P, PANE, 0, e.len, 0.65, 3.05); ledge(f, P, DARK, -0.1, e.len + 0.1, 3.05, 3.4, 0.14); range(n + 1).forEach((i) => ledge(f, P, DARK, (e.len * i) / n - 0.05, (e.len * i) / n + 0.05, 0.65, 3.05, 0.06)); }
  { const [[x0, z0], , [x1, z1]] = GLAZED, y = 3.4, h = 4.4; f.quad(CLOTH, [x0 - 0.1, y, z0 - 0.1], [x1 + 0.1, y, z0 - 0.1], [x1 + 0.1, h, z1], [x0 - 0.1, h, z1], UP); for (const [x, n] of [[x0 - 0.05, -1], [x1 + 0.05, 1]]) f.tri(CLOTH, [x, y - 0.1, z0], [x, y - 0.1, z1], [x, h, z1], [n, 0, 0]); }
}

export default [{ name: 'Valandhuset', at: [443, 772], also: [[465, 764]], origin: [455.4, 755.2], heading: 307.4, sea: SEA - 0.15, solids: [PORCH, GLAZED], build }];
