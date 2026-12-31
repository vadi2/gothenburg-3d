// Kungsportsavenyn 2, free on all four sides between Parkgatan and Storgatan (Carl Fahlstroem, 1877-80 towards the avenue, the rest 1910):
// light grey plaster in blocks with paler ornaments, three-sided bays at the corners, a loggia of columns over the stairs in the middle.
// The avenue and Parkgatan read off a photograph of 2011 (docs/reference/kungsportsavenyn.md), the back and Storgatan drawn alike without its
// ornaments; outline, eaves, glass yards and tents from the city's base map, the roof from its aerial photo of 2025. Local frame: (0, 0) = the
// corner of Parkgatan, +x along the avenue towards the south, +z out towards it. Heights are metres above SEA, the ground at that corner.
import { paint } from '../../core/landmark-kit.js';
import { along, board, field, ledge, range, UP } from './boards.js';
import { edges, inset, lid, rect } from './facade.js';

const CELLAR = paint('#9d9d9e', 0), BLOCKS = paint('#97989a', 'granite'), FIELD = paint('#a2a3a5', 'ochre'), TRIM = paint('#cdcecc', 0), CARVED = paint('#b9b9b6', 'ochre'), FOOT = paint('#6f6b69', 'granite');
const SASH = paint('#3b4046', 0), ROOF = paint('#a9b6bd', 'roofing'), RIB = paint('#dfe4e6', 0), PANE = paint('#5b6d74', 'pane'), BLACK = paint('#232324', 0), OAK = paint('#6a4a35', 'wood'), TENT = paint('#6e6a64', 0), POST = paint('#4a4743', 0), POLE = paint('#e8e8e6', 'smooth');

const SEA = 5.3, W = 31.5, EAVE = 16.2, STEP = 0.4;
// Corners and middle of the front stand a little forward; so does the younger half of the house on Parkgatan.
const RING = [[0, 0], [7.4, 0], [7.4, -STEP], [12, -STEP], [12, 0], [19.6, 0], [19.6, -STEP], [24.1, -STEP], [24.1, 0], [W, 0.3], [30.6, -59.4], [1.8, -53.7], [0.7, -52.1], [0.4, -29.6], [0.4 + STEP, -29.6], [0.1 + STEP, -7.8], [0.1, -7.8]];
const TENTS = [rect(1.7, 4.9, 0.05, 3.4), rect(4.9, 12.1, 0.05, 6.7), rect(19, 26.2, 0.05, 6.7), rect(26.2, 29.5, 0.3, 3.4)];

function build(p, f, drop) {
  const E = edges(RING).map((e) => ({ ...e, P: along(e) }));
  const win = (P, t, y, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: TRIM, bar: SASH, fw: 0.16, out: 0.08, bars: [1, 1], thick: 0.045, ...o }); };
  const bow = (P, t, w, y, h, d) => { // a flat arched gable
    const n = 8, q = range(n + 1).map((i) => { const u = (2 * i) / n - 1; return [t + (u * w) / 2, y + 0.08 + (h - 0.08) * (1 - u * u)]; });
    for (let i = 0; i < n; i++) { const [a, b] = [q[i], q[i + 1]]; f.quad(TRIM, P(a[0], y, d), P(b[0], y, d), P(...b, d), P(...a, d), P.n); f.quad(TRIM, P(...a, 0), P(...b, 0), P(...b, d), P(...a, d), UP); }
  };
  const rail = (P, t0, t1, d, y, h = 0.85) => { const [a, b, c, e] = [[t0, 0], [t0, d], [t1, d], [t1, 0]].map(([t, k]) => { const [x, , z] = P(t, 0, k); return [x, z]; }); for (const [m, n] of [[a, b], [b, c], [c, e]]) f.balustrade(m, n, y, TRIM, h, 0.4); };

  f.walls(RING, -drop, 0.55, FOOT); f.walls(RING, 0.55, 2.95, CELLAR); f.walls(RING, 2.95, 6.3, BLOCKS); f.walls(RING, 6.3, 14.1, FIELD); f.walls(RING, 14.1, 15.3, CARVED);
  for (const [a, b, d] of [[2.9, 3.15, 0.1], [6.2, 6.45, 0.16], [6.95, 7.1, 0.07], [10.55, 10.75, 0.1], [10.95, 11.1, 0.07], [14, 14.2, 0.14], [15.15, 15.35, 0.18], [15.65, 15.9, 0.75], [15.9, EAVE, 0.95]]) f.band(RING, a, b, d, TRIM);
  f.walls(p.grow(RING, 0.18), 15.35, 15.7, CARVED);
  for (const { P, len } of E) if (len > 1) { const n = Math.round(len / 0.72); range(n).forEach((i) => ledge(f, P, TRIM, (len * (i + 0.5)) / n - 0.13, (len * (i + 0.5)) / n + 0.13, 15.35, 15.66, 0.66, 0.18)); }

  /** One axis of windows, from the cellar to the top floor. `rich` = with small gables on the first floor. */
  const axis = (P, t, { cellar = true, rich = true } = {}) => {
    if (cellar) win(P, t, 0.75, 1.15, 1.75, { fw: 0.05, out: 0.02, bars: [0, 0] });
    win(P, t, 3.65, 1.05, 1.85, { fw: 0.1, out: 0.05 });
    win(P, t, 7.4, 1.1, 2.15, { hood: 0.24, pediment: rich ? 0.42 : 0 }); win(P, t, 11.4, 1.1, 1.95, { hood: 0.22 });
    ledge(f, P, CARVED, t - 0.65, t + 0.65, 6.5, 6.9, 0.05);
  };
  /** Black round awning over a window of the cellar. */
  const awning = (P, t) => { const q = range(5).map((i) => { const a = (Math.PI * i) / 8; return [1.75 + 0.8 * Math.cos(a), 0.05 + 0.8 * Math.sin(a)]; }); for (let i = 0; i < 4; i++) { const [a, b] = [q[i], q[i + 1]]; f.quad(BLACK, P(t - 0.75, ...a), P(t + 0.75, ...a), P(t + 0.75, ...b), P(t - 0.75, ...b), [P.n[0], 0.6, P.n[2]]); for (const s of [-1, 1]) f.tri(BLACK, P(t + s * 0.75, ...a), P(t + s * 0.75, ...b), P(t + s * 0.75, 1.75, 0.05), P.u.map((v) => v * s)); } f.quad(BLACK, P(t - 0.75, 1.5, 0.85), P(t + 0.75, 1.5, 0.85), P(t + 0.75, 1.76, 0.85), P(t - 0.75, 1.76, 0.85), P.n); };
  /** A three-sided bay two floors high on carved brackets, its middle at `t`. */
  const bay = (P, t) => {
    const c = [[-2.35, 0], [-1.3, 1.05], [1.3, 1.05], [2.35, 0]].map(([u, d]) => { const [x, , z] = P(t + u, 0, d); return [x, z]; }), mid = P(t, 0, 0.35), ring = [...c, [P(t, 0, -0.5)[0], P(t, 0, -0.5)[2]]];
    const Q = edges(ring).slice(0, 3), base = [mid[0], mid[2]];
    for (const [i, e] of Q.entries()) {
      const B = along(e), m = e.len / 2;
      field(f, B, TRIM, 0, e.len, 6.2, 14.45);
      for (const [a, b, d] of [[6.2, 6.45, 0.2], [6.45, 6.7, 0.12], [10.5, 10.7, 0.14], [10.95, 11.1, 0.1], [13.85, 14.05, 0.1], [14.25, 14.5, 0.28]]) ledge(f, B, TRIM, -0.08, e.len + 0.08, a, b, d);
      if (i === 1) {
        win(B, m, 7.4, 1.2, 2.55, { arch: true, fw: 0.2 }); win(B, m, 11.4, 1.25, 2.1, { fw: 0.2 }); bow(B, m, 2.8, 14.5, 0.7, 0.3);
        for (const s of [-1, 1]) { const [x, , z] = B(m + s * 1.02, 0, 0.24); p.cyl(0.13, 0.16, 3.1, 8, TRIM, x, 8.95, z); ledge(f, B, TRIM, m + s * 1.02 - 0.2, m + s * 1.02 + 0.2, 6.7, 7.4, 0.42); ledge(f, B, TRIM, m + s * 1.02 - 0.2, m + s * 1.02 + 0.2, 10.3, 10.5, 0.42); ledge(f, B, CARVED, m + s * 1.0 - 0.13, m + s * 1.0 + 0.13, 11.1, 13.85, 0.06); }
        ledge(f, B, TRIM, 0.3, e.len - 0.3, 6.7, 7.3, 0.12);
      } else { win(B, m, 7.4, 0.52, 2.3, { fw: 0.1, bars: [0, 0], depth: 0.2 }); win(B, m, 11.4, 0.52, 2.1, { fw: 0.1, bars: [0, 0], depth: 0.2 }); }
    }
    f.quad(TRIM, P(t - 2.35, 6.2, 0), P(t + 2.35, 6.2, 0), P(t + 1.3, 6.2, 1.05), P(t - 1.3, 6.2, 1.05), [0, -1, 0]);
    { const g = p.grow(ring, 0.26); lid(f, g, base, (x, z) => 14.5 + 0.35 * Math.max(0, 1 - Math.hypot(x - mid[0], z - mid[2])), ROOF); }
    for (const s of [-1.05, 1.05]) { ledge(f, P, CARVED, t + s - 0.2, t + s + 0.2, 5.45, 6.2, 0.9); ledge(f, P, CARVED, t + s - 0.17, t + s + 0.17, 4.75, 5.45, 0.5); ledge(f, P, CARVED, t + s - 0.15, t + s + 0.15, 4.2, 4.75, 0.22); }
    for (const s of [-2.1, 2.1]) { ledge(f, P, CARVED, t + s - 0.17, t + s + 0.17, 5.45, 6.2, 0.3); ledge(f, P, CARVED, t + s - 0.15, t + s + 0.15, 4.6, 5.45, 0.16); }
    win(P, t, 3.65, 1.35, 1.95, { fw: 0.1, out: 0.05 }); for (const s of [-1.6, 1.6]) win(P, t + s, 3.65, 0.55, 1.95, { fw: 0.08, out: 0.05, bars: [0, 1] });
  };

  // The avenue: a bay in each corner, two axes, the loggia, two axes. Wall numbers follow RING.
  const [N0, , N1, , MID, , S1, , S0, SOUTH, EAST] = E.map((e) => e.P);
  bay(N0, 3.9); bay(S0, 3.5);
  for (const P of [N1, S1]) for (const t of [1.15, 3.4]) axis(P, t);
  for (const t of [1.3, 3.8, 6.3]) { win(MID, t, 3.1, 1.25, 2.7, { glass: OAK, door: true, panes: true, fw: 0.14 }); win(MID, t, 7.1, 1.35, 3, { arch: true, fw: 0.2 }); win(MID, t, 11.1, 1.2, 2.3, { fw: 0.18 }); }
  bow(MID, 3.8, 3.4, 13.95, 0.62, 0.2); ledge(f, MID, TRIM, 0.4, 7.2, 13.7, 13.95, 0.18);
  { // porch of four stone pillars, over it columns and a balcony, a flagpole on the roof
    const x0 = 12.1, x1 = 19.5, z1 = 2.1;
    p.box(x1 - x0, 0.45, z1, TRIM, 15.8, 6.4, z1 / 2); p.box(x1 - x0 + 0.3, 0.35, z1 + 0.15, TRIM, 15.8, 10.75, z1 / 2); p.box(x1 - x0, 0.25, z1, TRIM, 15.8, 10.5, z1 / 2);
    for (const x of [12.45, 14.65, 16.95, 19.15]) {
      p.box(0.62, 3.1, 0.62, TRIM, x, 4.65, z1 - 0.4); for (const y of [3.5, 4.3, 5.1]) p.box(0.74, 0.3, 0.74, TRIM, x, y, z1 - 0.4);
      p.cyl(0.2, 0.25, 2.85, 12, TRIM, x, 8.7, z1 - 0.35); p.box(0.6, 0.65, 0.6, TRIM, x, 6.95, z1 - 0.35); p.box(0.56, 0.24, 0.56, TRIM, x, 10.24, z1 - 0.35);
    }
    rail(board([x0, 0], [1, 0], [0, 1]), 0.35, x1 - x0 - 0.35, z1 - 0.2, 6.62, 0.7); rail(board([x0, 0], [1, 0], [0, 1]), 0.1, x1 - x0 - 0.1, z1 - 0.1, 10.93);
    p.box(x1 - x0, 3.1 + drop, z1, BLOCKS, 15.8, (3 - drop) / 2 - 0.05, z1 / 2);
    p.steps(15.8, z1, 0, 1, 3.6, 3, 0.5);
    p.cyl(0.05, 0.09, 9, 8, POLE, 15.8, EAVE + 5, -3.5);
  }
  // Parkgatan: a bay in the corner, then windows in even order, with shops of the cellar under round awnings.
  const [, , , , , , , , , , , CANT, YOUNG, , OLD, , NORTH] = E, n0 = NORTH.len;
  bay(NORTH.P, n0 - 3.9); for (const t of [2.6, 5.2]) { win(NORTH.P, t, 0.75, 1.15, 1.75, { fw: 0.05, out: 0.02, bars: [0, 0] }); awning(NORTH.P, t); }
  for (const e of [OLD, YOUNG]) { const n = Math.round(e.len / 2.85); range(n).forEach((i) => { const t = (e.len * (i + 0.5)) / n; axis(e.P, t, { rich: e === OLD }); if (e === OLD) awning(e.P, t); }); }
  axis(CANT.P, CANT.len / 2, { cellar: false, rich: false });
  // The back, and Storgatan with its bay in the corner of the avenue.
  range(10).forEach((i) => axis(EAST, (E[10].len * (i + 0.5)) / 10, { rich: false }));
  bay(SOUTH, 3.9); range(18).forEach((i) => axis(SOUTH, 9 + 2.85 * i, { rich: false }));

  // The roof: hipped and low, pale sheet, flat in the middle with the glass over both yards; glass boxes in the slope towards Parkgatan.
  const PLAN = [[0.4, -0.3], [W - 0.3, 0], [30.3, -59], [1, -53.2]], IN = inset(PLAN, () => 6.6);
  f.band(PLAN, EAVE - 0.02, EAVE + 0.02, 1.1, TRIM); /* its underside, where the front stands back and the roof reaches past the cornice */ f.slope(p.grow(PLAN, 1.1), IN, EAVE + 0.02, 18.9, ROOF); lid(f, IN, [15.5, -30], 18.9, ROOF);
  for (const [x0, x1, z0, z1, h] of [[11.5, 20, -27.5, -14, 1], [10.4, 20, -45.5, -31.3, 2.6]]) {
    f.walls(rect(x0, x1, z0, z1), 18.8, 19.3, TRIM); f.hip(x0, x1, z0, z1, 19.3, 19.3 + h, PANE, { over: 0, end: 4 });
    const m = (x0 + x1) / 2, up = (x, z) => 19.36 + h * Math.min(1, (z - z0) / 4, (z1 - z) / 4, (x1 - x0) / 2 - Math.abs(x - m) < 0.01 ? 0 : 1) * (1 - Math.abs(x - m) / ((x1 - x0) / 2));
    for (const s of [-1, 1]) { const e = s < 0 ? z0 : z1, r = e - s * 4; for (const x of [x0, x1]) p.limb([x, 19.36, e], [m, 19.36 + h, r], 0.07, 0.07, RIB, 4); }
    p.limb([m, 19.36 + h, z0 + 4], [m, 19.36 + h, z1 - 4], 0.07, 0.07, RIB, 4);
    for (let z = z0 + 4; z <= z1 - 3.9; z += (z1 - z0 - 8) / 4) for (const x of [x0, x1]) p.limb([x, 19.36, z], [m, up(m, (z0 + z1) / 2), z], 0.04, 0.04, RIB, 4);
  }
  range(9).forEach((i) => { const z = -12.5 - 4.1 * i; f.dormer(1.9 - z * 0.013, z, -1, 0, 16.75, 1.7, 1.5, 2.6, POST, ROOF, { rise: 0, trim: 0.16, sill: 0.32, frame: POST, bars: [1, 0], fw: 0.05 }); });
  for (const z of [-20, -27, -33, -52]) p.box(1.1, 1.5, 2.2, CARVED, 23.6, 19.4, z);

  // The glazed tents of the restaurants on both sides of the stairs, one peak each.
  for (const r of TENTS) {
    const [[x0, z0], , [x1, z1]] = r, nx = Math.round((x1 - x0) / 3.5), nz = Math.round((z1 - z0) / 3.4), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
    for (const e of edges(r)) { if (e.n[1] < -0.9) continue; const P = along(e), n = Math.round(e.len / 1.2); ledge(f, P, POST, 0, e.len, -drop, 0.5, 0.04); field(f, P, PANE, 0, e.len, 0.5, 2.5); ledge(f, P, TENT, -0.1, e.len + 0.1, 2.5, 2.85, 0.12); range(n + 1).forEach((i) => ledge(f, P, POST, (e.len * i) / n - 0.05, (e.len * i) / n + 0.05, 0.5, 2.5, 0.05)); }
    range(nx).forEach((i) => range(nz).forEach((k) => { const q = rect(x0 + sx * i, x0 + sx * (i + 1), z0 + sz * k, z0 + sz * (k + 1)), c = [x0 + sx * (i + 0.5), 4.4, z0 + sz * (k + 0.5)]; for (const { a, b, n } of edges(q)) f.tri(TENT, [a[0], 2.83, a[1]], [b[0], 2.83, b[1]], c, [n[0], 1, n[1]]); }));
  }
}

export default [{ name: 'Kungsportsavenyn 2', at: [404, 567], origin: [370.5, 573], heading: 307.4, sea: SEA - 0.15, solids: [...TENTS, rect(12.1, 19.5, 0.3, 2.1)], build }];
