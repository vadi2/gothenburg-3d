// Kungsportsavenyn 27 at the corner of Kristinelundsgatan, the finest house of the row: yellow brick with bands of red, two red floors on
// a foot of dark rough stone, many-sided bays on carved feet at both ends, a middle part under a curved gable, black iron balconies in the
// recesses between, crowns of grey stone, and all of the roof in raspberry-red sheet. After a photograph of 2011 that shows both streets
// (docs/reference/kungsportsavenyn.md), the city's base map (outline, eaves) and its aerial photo of 2025 (roof). The back on Teatergatan
// and the yard are drawn plainly, unseen. Local frame: +x along the avenue towards the south, z = 0 its building line, +z into the block.
// Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { crown, shift } from './avenyn-parts.js';
import { along, board, field, ledge, range, UP, DOWN } from './boards.js';
import { edges, inset, lid, threshold } from './facade.js';
import { counter } from './haga-dragonen.js';

const YELLOW = paint('#aa9f8b', 'brick'), RED = paint('#81594e', 'brick'), BAND = paint('#8d5a4c', 0), GREY = paint('#8b8d90', 0), FOOT = paint('#5c5c5f', 'rubble'), DARK = paint('#4a474a', 0);
const SHEET = paint('#924e57', 'roofing'), SASH = paint('#3d302e', 0), IRON = paint('#1f1f21', 0), GLASS = paint('#4d5c62', 'paneLit'), OAK = paint('#4f3b2e', 'wood'), STONE = paint('#97908a', 'granite'), PLASTER = paint('#cdbf9f', 'ochre');

const SEA = 9.9, Y = (s) => s - SEA;
const LOW = 12.6, RISE = 16.1, TOP = 31.6; // top of the stone foot, top of the red floors, eave
const FLOORS = [[17, 2.15], [20.6, 2], [24.15, 1.95], [27.65, 2.05]]; // sill and height of the windows of the four yellow floors
const RING = [[0, 0], [5.6, 0], [5.6, 1.2], [8.6, 1.2], [8.6, -0.3], [17.9, -0.3], [17.9, 1.2], [20.9, 1.2], [20.9, 0], [26.5, 0], [26.6, 14.8], [13, 14.1], [12.9, 28.2], [26.8, 28.1], [26.9, 39.4], [1.8, 39.3], [0.2, 37.6]];
const PLAN = [[0, 0], [26.5, 0], [26.6, 14.8], [13, 14.1], [12.9, 28.2], [26.8, 28.1], [26.9, 39.4], [1.8, 39.3], [0.2, 37.6]]; // the same without the steps of the front, for the roof
const FRONT = { a: [0, 0], b: [26.5, 0], n: [0, -1], len: 26.5 };
const SHOPS = [[[0.95, 2.25], 4.4], [[22.6, 25.3], 23.95]]; // windows, door

function build(p, f, drop) {
  const E = edges(RING), foot = -drop, B = E.map(along), side = B[16], S = E[16].len;
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: GREY, bar: SASH, fw: 0.11, out: 0.06, bars: [1, 1], thick: 0.04, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d);
  /** Flat bands of red brick between the windows: `gaps` = [middle, half width]. */
  const bands = (P, len, gaps) => {
    let runs = [[0, len]];
    for (const [t, w] of gaps) runs = runs.flatMap(([a, b]) => [[a, Math.min(b, t - w)], [Math.max(a, t + w), b]]).filter(([a, b]) => b > a + 0.02);
    for (const [s] of FLOORS) for (const d of [0.35, 1.5]) for (const [a, b] of runs) field(f, P, BAND, a, b, Y(s + d), Y(s + d + 0.26), 0.012);
  };
  const cornice = (P, len, s = TOP) => {
    course(P, BAND, -0.1, len + 0.1, s - 1.25, s - 1.05, 0.12); course(P, BAND, -0.2, len + 0.2, s - 0.55, s - 0.3, 0.3); course(P, SHEET, -0.35, len + 0.35, s - 0.3, s, 0.42);
    const n = Math.max(2, Math.round(len / 0.5)); range(n).forEach((i) => { const t = (len * (i + 0.5)) / n; course(P, BAND, t - 0.11, t + 0.11, s - 1.05, s - 0.55, 0.2); });
  };
  /** One upright row of windows; `hoods` = grey stone crowns on the two lower floors, else arches of red brick. */
  const axis = (P, t, w, hoods, floors = [0, 1, 2, 3]) => floors.forEach((k) => {
    const [s, h] = FLOORS[k], top = Y(s + h);
    if (k === 3) { win(P, t, s, w, h, { arch: 0.28, frame: BAND, fw: 0.24, out: 0.05 }); course(P, GREY, t - w / 2 - 0.2, t + w / 2 + 0.2, s - 0.34, s - 0.2, 0.14); return; }
    win(P, t, s, w, h); course(P, GREY, t - w / 2 - 0.22, t + w / 2 + 0.22, s - 0.3, s - 0.1, 0.16);
    if (k < 2 && hoods) {
      for (const u of [-1, 1]) course(P, GREY, t + u * (w / 2 + 0.2) - 0.09, t + u * (w / 2 + 0.2) + 0.09, s + h - 0.55, s + h + 0.28, 0.24);
      course(P, GREY, t - w / 2 - 0.36, t + w / 2 + 0.36, s + h + 0.26, s + h + 0.4, 0.34); crown(f, P, t, w + 0.72, top + 0.4, k ? 0.42 : 0.5, 0.24, GREY, GREY, k ? 8 : 2);
    } else { crown(f, P, t, w + 0.34, top + 0.14, 0.34, 0.03, BAND, BAND, 6); }
  });
  /** A face drawn by its outline [t, y]..., with the roof that runs back from it, `deep` metres. */
  const gable = (P, line, hex, deep, d = 0) => {
    const m = [(line[0][0] + line[line.length - 1][0]) / 2, line[0][1]], q = ([t, s], k) => P(t, Y(s), k);
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], out = [P.u[0] * (a[1] - b[1]), b[0] - a[0], P.u[2] * (a[1] - b[1])];
      f.tri(hex, q(a, d), q(b, d), q(m, d), P.n); f.quad(SHEET, q(a, d + 0.14), q(b, d + 0.14), q(b, -deep), q(a, -deep), out); f.quad(SHEET, q(a, d + 0.14), q(b, d + 0.14), q(b, d), q(a, d), out.map((v) => -v)); if (deep > 3) f.tri(SHEET, q(a, -deep), q(b, -deep), q(m, -deep), P.n.map((v) => -v));
      const c = ([t, s]) => [t, s - 0.16]; f.quad(SHEET, q(a, d + 0.14), q(b, d + 0.14), q(c(b), d + 0.14), q(c(a), d + 0.14), P.n);
    }
  };
  const bell = (t, w, s, h) => [[-0.5, 0], [-0.47, 0.22], [-0.36, 0.34], [-0.27, 0.62], [-0.14, 0.82], [0, 1], [0.14, 0.82], [0.27, 0.62], [0.36, 0.34], [0.47, 0.22], [0.5, 0]].map(([u, v]) => [t + u * w, s + v * h]);
  const disc = (P, t, s, r) => { f.window(...[0, 2].map((k) => P(t, 0, 0)[k]), P.n[0], P.n[2], Y(s), 2 * r, r + 0.12, { arch: r, frame: BAND, fw: 0.14, out: 0.05, bars: [1, 0], bar: SASH }); };
  /** Round-topped roof window on the steep lower slope of the roof. */
  const eye = (P, t) => {
    const w = 1.15, y0 = TOP + 0.1, line = [[-0.5, 0], [-0.5, 1.25], [-0.4, 1.55], [-0.22, 1.76], [0, 1.83], [0.22, 1.76], [0.4, 1.55], [0.5, 1.25], [0.5, 0]].map(([u, v]) => [t + u * (w + 0.35), y0 + v]);
    gable(P, line, SHEET, 2.4, -0.35); const [x, , z] = P(t, 0, -0.35); f.window(x, z, P.n[0], P.n[2], Y(y0 + 0.35), 0.8, 1.2, { arch: 0.4, frame: SHEET, fw: 0.08, out: 0.03, bars: [1, 0], bar: GREY });
  };
  /** Iron balcony on scrolls, `w` wide; round or straight in front. */
  const balcony = (P, t, s, w, round, deep = 1.25) => {
    const n = round ? 8 : 3, q = round ? range(n + 1).map((i) => { const a = (Math.PI * i) / n; return [t - (w / 2) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7, deep * Math.sin(a) ** 0.6]; }) : [[t - w / 2, 0], [t - w / 2, deep], [t + w / 2, deep], [t + w / 2, 0]];
    const y = Y(s), line = q.map(([u, d]) => P(u, y, d)), up = (v, h) => [v[0], v[1] + h, v[2]], m = P(t, y, 0.05);
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], out = [(a[0] + b[0]) / 2 - m[0], 0, (a[2] + b[2]) / 2 - m[2]], l = Math.hypot(b[0] - a[0], b[2] - a[2]), k = Math.max(1, Math.round(l / 0.17));
      f.tri(GREY, up(a, 0.02), up(b, 0.02), up(m, 0.02), UP); f.tri(GREY, up(a, -0.13), up(b, -0.13), up(m, -0.13), DOWN); f.quad(IRON, up(a, -0.13), up(b, -0.13), up(b, 0.05), up(a, 0.05), out);
      for (const h of [0.5, 1]) p.limb(up(a, h), up(b, h), 0.022, 0.022, IRON, 4);
      range(k).forEach((j) => { const c = [0, 1, 2].map((v) => a[v] + ((b[v] - a[v]) * j) / k); p.limb(c, up(c, 1), 0.012, 0.012, IRON, 3); });
    }
    for (const u of [-1, 1]) p.limb(P(t + (u * w) / 2.6, y - 0.95, 0.02), P(t + (u * w) / 2.6, y - 0.12, deep * 0.75), 0.045, 0.045, IRON, 4);
  };

  // Walls: rough stone, red, yellow; plaster in the yard, nothing against the neighbours.
  E.forEach((e, i) => {
    const P = B[i], len = e.len;
    if (i === 9 || i === 13) { field(f, P, YELLOW, 0, len, foot, Y(TOP)); return; }
    if (i > 9 && i < 13) { field(f, P, PLASTER, 0, len, foot, Y(TOP)); for (const [t] of range(Math.round(len / 2.8)).map((k) => [(len * (k + 0.5)) / Math.round(len / 2.8)])) for (const [s, h] of [[13.3, 1.9], ...FLOORS]) win(P, t, s, 1.1, h, { frame: STONE, fw: 0.06 }); return; }
    field(f, P, FOOT, 0, len, foot, Y(LOW)); field(f, P, RED, 0, len, Y(LOW), Y(RISE)); field(f, P, YELLOW, 0, len, Y(RISE), Y(TOP));
    course(P, GREY, -0.05, len + 0.05, LOW - 0.12, LOW + 0.06, 0.1); course(P, BAND, -0.08, len + 0.08, RISE - 0.2, RISE + 0.12, 0.16); course(P, BAND, -0.06, len + 0.06, 27.05, 27.25, 0.12);
    if (i !== 4) cornice(P, len);
  });
  const arched = (P, t, w, h = 2.05) => { win(P, t, 13.35, w, h, { arch: Math.min(w / 2, 0.75), frame: DARK, fw: 0.28, out: 0.06 }); course(P, GREY, t - w / 2 - 0.3, t + w / 2 + 0.3, 12.95, 13.07, 0.14); };
  const low = (P, t, w) => win(P, t, 10.9, w, 1.2, { frame: DARK, fw: 0.1, bars: [1, 0] });

  // The bays at both ends: three faces from the first yellow floor to the eave, on a carved foot that runs down to a point.
  for (const m of [2.9, 23.6]) {
    const q = [[-1.75, 0], [-0.95, -1.05], [0.95, -1.05], [1.75, 0]].map(([u, d]) => [m + u, d]), tip = [m, Y(13.4), 0.02];
    edges(q).slice(0, 3).forEach((e, i) => {
      const P = along(e); field(f, P, YELLOW, 0, e.len, Y(RISE), Y(TOP)); field(f, P, RED, 0, e.len, Y(RISE - 0.4), Y(RISE)); cornice(P, e.len);
      course(P, BAND, 0, e.len, RISE - 0.2, RISE + 0.12, 0.12); course(P, BAND, 0, e.len, 27.05, 27.25, 0.12); axis(P, e.len / 2, i === 1 ? 0.95 : 0.62, true); bands(P, e.len, [[e.len / 2, i === 1 ? 0.72 : 0.5]]);
      const mid = [(e.a[0] + e.b[0]) / 2 * 0.62 + tip[0] * 0.38, Y(RISE - 1.5), ((e.a[1] + e.b[1]) / 2) * 0.62]; f.tri(STONE, [e.a[0], Y(RISE - 0.4), e.a[1]], [e.b[0], Y(RISE - 0.4), e.b[1]], mid, [e.n[0], -1, e.n[1]]);
      f.tri(STONE, [e.a[0], Y(RISE - 0.4), e.a[1]], mid, tip, [e.n[0], -1, e.n[1]]); f.tri(STONE, [e.b[0], Y(RISE - 0.4), e.b[1]], mid, tip, [e.n[0], -1, e.n[1]]);
      f.tri(SHEET, [e.a[0], Y(TOP), e.a[1]], [e.b[0], Y(TOP), e.b[1]], [m, Y(TOP) + 0.02, 0.6], UP);
    });
    const P = board([m - 2.2, -0.35], [1, 0], [0, -1]), line = [[0, 0], [0.35, 0.5], [0.95, 1.1], [1.6, 2.1], [2.2, 3.3], [2.8, 2.1], [3.45, 1.1], [4.05, 0.5], [4.4, 0]].map(([t, v]) => [t, TOP + v]);
    gable(P, line, SHEET, 5); f.window(m, -0.35, 0, -1, Y(TOP + 0.3), 1.7, 0.95, { arch: 0.85, frame: SHEET, fw: 0.1, out: 0.05, bars: [2, 0], bar: GREY });
    const W = B[m < 9 ? 0 : 8], c = m < 9 ? m : m - 20.9; for (const u of [-1.35, 1.35]) arched(W, c + u, 0.8);
    bands(W, 5.6, [[c, 1.75]]);
  }
  // Recesses with round balconies, a wide arched window below, twin arched ones on top.
  for (const i of [2, 6]) {
    const P = B[i]; arched(P, 1.5, 1.7); low(P, 1.5, 1.5); bands(P, 3, [[1.5, 0.95]]); eye(board([i === 2 ? 5.6 : 17.9, 0], [1, 0], [0, -1]), 1.5); f.quad(PLASTER, ...[[0, -0.05], [3, -0.05], [3, 1.2], [0, 1.2]].map(([x, z]) => [x + (i === 2 ? 5.6 : 17.9), Y(TOP - 0.05), z]), DOWN);
    FLOORS.forEach(([s, h], k) => { if (k < 3) win(P, 1.5, s - 0.7, 1.25, h + 0.75, { frame: GREY, fw: 0.16, bars: [1, 1], hood: k < 2 ? 0.16 : 0 }); else for (const u of [-0.5, 0.5]) win(P, 1.5 + u, s - 0.4, 0.62, h + 0.35, { arch: 0.31, frame: BAND, fw: 0.16, bars: [0, 1] }); balcony(P, 1.5, s - 0.78, 2.8, true, 1.75); });
  }
  // The middle: three axes, a stone portal, and above the stepped cornice a curved gable with three small windows.
  { const P = B[4], at = [1.75, 4.65, 7.55]; for (const t of at) axis(P, t, 1.12, true); bands(P, 9.3, at.map((t) => [t, 0.75])); for (const t of [at[0], at[2]]) { arched(P, t, 1.1); low(P, t, 1.2); }
    course(P, BAND, 0, 9.3, TOP - 1.25, TOP - 1.05, 0.12); for (const t of [0, 7.6]) { cornice(shift(P, 0, t), 1.7, TOP + 0.5); } course(P, GREY, 1.7, 7.6, TOP - 0.4, TOP - 0.2, 0.14);
    gable(P, [[0.6, TOP], [0.6, TOP + 0.5], ...bell(4.65, 6.6, TOP + 0.5, 3.9), [8.7, TOP + 0.5], [8.7, TOP]], YELLOW, 6, 0.02);
    for (const u of [-1.05, 0, 1.05]) { const [x, , z] = P(4.65 + u, 0, 0.02); f.window(x, z, 0, -1, Y(TOP + 0.35 + (u ? 0 : 0.1)), 0.55, 1.45, { arch: 0.27, frame: BAND, fw: 0.16, out: 0.05, bars: [0, 1], bar: SASH }); }
    win(P, 4.65, SEA + 0.08, 1.5, 3.9, { arch: true, frame: STONE, fw: 0.4, out: 0.3, glass: OAK, door: true, panes: true }); for (const u of [-1.35, 1.35]) { const [x, , z] = P(4.65 + u, 0, 0.5); p.cyl(0.19, 0.22, 3.4, 10, STONE, x, 1.9, z); course(P, STONE, 4.65 + u - 0.32, 4.65 + u + 0.32, foot + SEA, SEA + 0.3, 0.8); }
    course(P, STONE, 2.85, 6.45, SEA + 3.6, SEA + 4.05, 0.85); crown(f, P, 4.65, 3.8, 4.05, 1.25, 0.8, STONE, STONE, 2); }
  // Kristinelundsgatan (the board runs from the back to the corner): a gable at both ends, four axes, a stack of balconies, four axes.
  { const P = side, T = (z) => S - z, rows = [7.4, 10, 12.6, 15.2, 21.6, 24.2, 26.8, 29.4], stone = [12.6, 15.2, 21.6, 24.2];
    for (const z of rows) { axis(P, T(z), 1, stone.includes(z)); if (z < 27) { arched(P, T(z), 1.05); low(P, T(z), 1.2); } }
    for (const z of [2.8, S - 2.75]) {
      axis(P, T(z), 1.15, true, [0, 1, 2]); for (const u of [-0.95, 0, 0.95]) win(P, T(z) + u, FLOORS[3][0], 0.55, 2.05, { arch: 0.27, frame: BAND, fw: 0.2, bars: [0, 1] }); arched(P, T(z), 1.3); low(P, T(z), 1.5);
      gable(P, bell(T(z), 5.2, TOP, 4.3), YELLOW, 5, 0.1); { const [x, , w] = P(T(z), 0, 0.1); f.window(x, w, P.n[0], P.n[2], Y(TOP + 0.75), 1.1, 1, { arch: 0.55, frame: BAND, fw: 0.24, out: 0.06, bars: [1, 0], bar: SASH }); }
    }
    FLOORS.forEach(([s, h], k) => { win(P, T(18.4), s - 0.7, 1.2, h + 0.7, k === 3 ? { arch: 0.28, frame: BAND, fw: 0.24 } : { hood: 0.14 }); balcony(P, T(18.4), s - 0.78, 2.9, false, 1.15); }); arched(P, T(18.4), 1.05);
    const [gx, , gz] = P(T(29.25), 0, 0), sill = SEA + threshold(p, gx, gz, P.n[0], P.n[2], 2.5); win(P, T(29.25), sill, 2.5, SEA + 5 - sill, { arch: true, frame: DARK, fw: 0.35, out: 0.08, glass: OAK, door: true });
    bands(P, S, [...rows.map((z) => [T(z), 0.68]), [T(18.4), 0.85], [T(2.8), 0.75], [T(S - 2.75), 0.75]]);
    for (const z of [7, 9.6, 12.2, 14.8, 21.8, 24.4, 27, 29.6]) eye(P, T(z)); }
  { const P = B[14], n = 8; range(n).forEach((k) => { const t = (E[14].len * (k + 0.5)) / n; axis(P, t, 1.05, k % 3 === 1); arched(P, t, 1.05); low(P, t, 1.1); if (k % 2) eye(P, t); }); bands(P, E[14].len, range(n).map((k) => [(E[14].len * (k + 0.5)) / n, 0.7])); }
  { const P = B[15]; axis(P, 1.15, 0.9, true); bands(P, E[15].len, [[1.15, 0.62]]); }
  // Shops in the stone foot.
  for (const [ts, door] of SHOPS) { const P = along(FRONT); for (const t of ts) win(P, t, SEA + 0.55, 1.05, 1.75, { glass: GLASS, frame: DARK, fw: 0.09, bars: [0, 0], shop: true }); win(P, door, SEA + 0.03, 1, 2.3, { glass: OAK, door: true, panes: true, frame: DARK, fw: 0.09 }); }

  // Roof: steep to 2.2 m from the edge, then nearly flat; closed at the party walls.
  { const party = (i) => i === 1 || i === 5, q = inset(PLAN, (i) => (party(i) ? 0 : 2.2)), y0 = Y(TOP - 0.05), y1 = Y(34.4);
    PLAN.forEach((a, i) => { const k = (i + 1) % PLAN.length, b = PLAN[k], n = edges(PLAN)[i].n; f.quad(party(i) ? YELLOW : SHEET, [a[0], y0, a[1]], [b[0], y0, b[1]], [q[k][0], y1, q[k][1]], [q[i][0], y1, q[i][1]], [n[0], party(i) ? 0 : 1, n[1]]); });
    const [a, b, c, d, e, g, h, i, j] = q, up = 0.5, flat = (...r) => f.quad(SHEET, ...r.map(([x, z, k = 0]) => [x, y1 + k, z]), UP), m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, up];
    const ne = m(b, c), sw = m(g, h), n0 = [6.6, 7, up], s0 = [6.6, 34, up];
    flat(a, b, ne, n0); flat(ne, c, d, n0); flat(a, n0, s0, j); flat(n0, d, e, s0); flat(s0, e, g, sw); flat(s0, sw, h, i); f.tri(SHEET, ...[s0, i, j].map(([x, z, k = 0]) => [x, y1 + k, z]), UP);
    for (const [u, v, w] of [[b, c, ne], [g, h, sw]]) f.tri(YELLOW, ...[u, v, w].map(([x, z, k = 0]) => [x, y1 + k, z]), [1, 0, 0]); }
  for (const [x, z, w, d] of [[13.4, 8, 3, 1.2], [21, 9, 1.4, 1.2], [6, 16.5, 1.3, 2], [7, 26, 1.3, 2.4], [18, 34.5, 2.6, 1.2]]) p.box(w, 2.2, d, SHEET, x, Y(35.4), z);
}

export default [{ name: 'Kungsportsavenyn 27', at: [523, 862], origin: [528.6, 850.2], heading: 307.4, sea: SEA - 0.15, build,
  shops: SHOPS.map(([ts, door]) => counter(FRONT, ts, door, 2.35, 4, false, { y: 2.68, out: 0.12 })) }];
