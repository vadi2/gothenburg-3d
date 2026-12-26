// What stands between the shipyards' wooden houses on Lindholmen: the picket fences of Slottsberget, Förmansgatan and Gjutaregatan, each street in its own colour, and the glazed porch of
// the pink house on Slottsberget with the annex beside it. And at the top of Gjutaregatan Aftonstjärnan, the assembly house of 1903.
// Fences, porch and fronts: photos in the city's report of 2024; outlines and heights: its base map; roofs: its aerial photo of 2025. docs/reference/lindholmen-wooden-streets.md
import { paint } from '../../core/landmark-kit.js';
import { DOWN, UP, along, field, ledge, range } from './boards.js';
import { at, edges, facade, joints, rect, wall } from './facade.js';

const SEA = 2; // y = 0 is the game's height 0, so that all measured heights are the survey's less 2.8 m
const local = ([x0, z0]) => (points) => points.map(([x, z]) => [x - x0, z - z0]);

// ---- fences

const FENCES = {
  white: { hex: paint('#e3e4e0', 0), rail: paint('#c9cbc7', 0) },
  green: { hex: paint('#3d4a3b', 0), rail: paint('#313b30', 0), wall: 0.4 },
  red: { hex: paint('#5c2a2b', 0), rail: paint('#472122', 0) },
  pale: { hex: paint('#a9b39b', 0), rail: paint('#8f9983', 0) },
  boards: { hex: paint('#5c2a2b', 0), rail: paint('#472122', 0), wall: 0.3, wide: 0.13, step: 0.135, flat: true }, // no gaps
};
const FOOT = paint('#77736b', 'granite');
const BIG = paint('#6b6d6e', 'rubble');

/** A fence along `line`, 1.1 m high, on the ground as it runs; with `wall` on a low wall of stones. Both sides of each picket are flat: they are 2 cm thick. */
function fence(p, f, line, { hex, rail, wall = 0, on = 0, wide = 0.085, step = 0.145, flat = false }) {
  const base = wall || on; // `on`: the top of a wall that is there already
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]];
    const P = (t, h, d) => { const x = a[0] + u[0] * t, z = a[1] + u[1] * t; return [x + n[0] * d, p.ground(x, z) + h, z + n[1] * d]; };
    const both = (t0, t1, h0, h1, d0, d1, col) => { for (const [d, s] of [[d0, -1], [d1, 1]]) f.quad(col, P(t0, h0, d), P(t1, h0, d), P(t1, h1, d), P(t0, h1, d), [n[0] * s, 0, n[1] * s]); };
    const spans = Math.max(1, Math.round(len / 2));
    for (const k of range(spans)) {
      const t0 = (len * k) / spans, t1 = (len * (k + 1)) / spans;
      if (wall) { both(t0, t1, -0.4, base, -0.17, 0.17, FOOT); f.quad(FOOT, P(t0, base, -0.17), P(t1, base, -0.17), P(t1, base, 0.17), P(t0, base, 0.17), UP); }
      for (const h of [0.22, 0.78]) { both(t0, t1, base + h, base + h + 0.08, -0.05, -0.012, rail); f.quad(rail, P(t0, base + h + 0.08, -0.05), P(t1, base + h + 0.08, -0.05), P(t1, base + h + 0.08, -0.012), P(t0, base + h + 0.08, -0.012), UP); }
    }
    for (const k of range(spans + 1)) { const [x, y, z] = P((len * k) / spans, base, -0.09); p.box(0.08, 1.3, 0.08, rail, x, y + 0.35, z); }
    const many = Math.floor(len / step);
    for (const k of range(many)) {
      const m = (len * (k + 0.5)) / many, [t0, t1] = [m - wide / 2, m + wide / 2], top = base + (flat ? 1.08 : 1.02);
      both(t0, t1, base + 0.07, top, 0, 0.02, hex);
      if (!flat) for (const [d, s] of [[0, -1], [0.02, 1]]) f.tri(hex, P(t0, top, d), P(t1, top, d), P(m, top + 0.09, d), [n[0] * s, 0, n[1] * s]);
    }
  }
}
/** A wall of rough stones along `line`, `high` metres over the ground and `thick` wide, a little narrower at the top. */
function stoneWall(p, f, line, high, thick) {
  for (const [i, b] of line.slice(1).entries()) {
    const a = line[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], parts = Math.max(1, Math.round(len / 1.5));
    const P = (t, h, d) => { const x = a[0] + u[0] * t, z = a[1] + u[1] * t; return [x + u[1] * d, p.ground(x, z) + h, z - u[0] * d]; };
    const foot = thick / 2, top = foot - 0.06;
    for (const k of range(parts)) {
      const [t0, t1] = [(len * k) / parts, (len * (k + 1)) / parts];
      for (const s of [1, -1]) f.quad(BIG, P(t0, -0.4, s * foot), P(t1, -0.4, s * foot), P(t1, high, s * top), P(t0, high, s * top), [u[1] * s, 0, -u[0] * s]);
      f.quad(BIG, P(t0, high, -top), P(t1, high, -top), P(t1, high, top), P(t0, high, top), UP);
    }
    for (const [t, m] of [[0, -1], [len, 1]]) f.quad(BIG, P(t, -0.4, -foot), P(t, -0.4, foot), P(t, high, top), P(t, high, -top), [u[0] * m, 0, u[1] * m]);
  }
}
/** What stops a bike: a thin ring round every piece. */
const rings = (lines) => lines.flatMap((line) => line.slice(1).map((b, i) => {
  const a = line[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(-(b[1] - a[1]) / len) * 0.12, ((b[0] - a[0]) / len) * 0.12];
  return [[a[0] + d[0], a[1] + d[1]], [b[0] + d[0], b[1] + d[1]], [b[0] - d[0], b[1] - d[1]], [a[0] - d[0], a[1] - d[1]]];
}));

// ---- Slottsberget: the pink house's porch and annex

const HILL = [-2216.2, 317.8], onHill = local(HILL);
const HILL_FENCES = [
  ['green', [[-2168.2, 307.7], [-2176, 307.6]]],
  ['white', [[-2229.2, 308.2], [-2209.2, 307.9]]],
  ['red', [[-2231.2, 313.4], [-2224.2, 313]]], ['red', [[-2220.2, 312.9], [-2210.6, 312.8]]],
].map(([look, line]) => [look, onHill(line)]);
// The lane down to the river: a wall of big stones on its eastern side, where the city's survey has it, a white fence on the southern half and a hedge on the other.
const WALL_HIGH = 0.95, LANE_WALL = onHill([[-2240.3, 396.4], [-2239.8, 391.4], [-2239.05, 385.1]]), LANE_FENCE = onHill([[-2240.28, 396.2], [-2239.8, 391.4]]);
const LANE_HEDGE = (([a, b]) => ({ x: (a[0] + b[0]) / 2 + 0.75, z: (a[1] + b[1]) / 2, rot: Math.atan2(b[0] - a[0], b[1] - a[1]), len: 6, kind: 'hedge', luck: 0.5, h: 1.95, wide: 1.1 }))(LANE_WALL.slice(1));
const PINK = paint('#d3c5c8', 0), PINK_SEAM = paint('#b5a7ab', 0), SASH = paint('#dfdad7', 0), TILES = paint('#a7603f', 'tile'), FELT = paint('#3b3d3f', 'roofing'), STONES = paint('#6f6a5f', 'granite');
const ANNEX = onHill([[-2218.2, 313.6], [-2214.2, 313.6], [-2214.2, 322], [-2218.2, 322]]), PORCH = onHill([[-2223.7, 312.3], [-2220.6, 312.3], [-2220.6, 314.75], [-2223.7, 314.75]]);

function pinkHouse(p, f) {
  const [w, e] = [ANNEX[0][0], ANNEX[1][0]], roof = (x) => 31.8 - ((x - w) / (e - w)) * 0.7, low = Math.min(...ANNEX.map((v) => p.ground(...v))) - 0.4;
  const floor = Math.max(...ANNEX.map((v) => p.ground(...v))) + 0.35;
  for (const [i, side] of edges(ANNEX).entries()) {
    wall(f, side, low, floor - 0.05, STONES);
    wall(f, side, floor - 0.05, roof, PINK);
    if (i !== 3) for (const y of [floor + 0.85, floor + 3.3]) for (const t of i === 1 ? [2.2, 6.2] : [2]) f.window(...at(side, t), ...side.n, y, 0.85, 1.25, { frame: SASH, fw: 0.09, out: 0.05, depth: 0.09, bars: [1, 2], thick: 0.02 });
    joints(f, side, floor, (x) => roof(x) - 0.05, PINK_SEAM, f.holes(side), 0.24);
  }
  const [z0, z1] = [ANNEX[0][1] - 0.35, ANNEX[2][1] + 0.35], R = (x, z, d) => [x, roof(x) + d, z], [x0, x1] = [w, e + 0.4];
  f.quad(TILES, R(x0, z0, 0.12), R(x1, z0, 0.12), R(x1, z1, 0.12), R(x0, z1, 0.12), UP); f.quad(SASH, R(x0, z0, 0), R(x1, z0, 0), R(x1, z1, 0), R(x0, z1, 0), DOWN);
  for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 0, -1]], [[x1, z0], [x1, z1], [1, 0, 0]], [[x1, z1], [x0, z1], [0, 0, 1]]]) f.quad(SASH, R(...a, 0), R(...b, 0), R(...b, 0.12), R(...a, 0.12), n);

  // The porch: a foot of rough stones, boards up to the sills, and above them small panes all the way round.
  const ground = PORCH.map((v) => p.ground(...v)), base = Math.max(...ground) + 0.45, sill = base + 0.85, eave = sill + 1.8;
  f.walls(p.grow(PORCH, -0.06), Math.min(...ground) - 0.4, base + 0.02, STONES);
  for (const [i, side] of edges(PORCH).entries()) {
    if (i === 2) continue; // against the house
    const P = along(side);
    field(f, P, PINK, 0, side.len, base, eave);
    for (let t = 0.12; t < side.len; t += 0.155) field(f, P, PINK_SEAM, t - 0.012, t + 0.012, base, sill - 0.1, 0.014);
    ledge(f, P, PINK, -0.04, side.len + 0.04, sill - 0.1, sill - 0.03, 0.05);
    for (const t of [side.len * 0.27, side.len * 0.73]) f.window(...at(side, t), ...side.n, sill + 0.1, 0.98, 1.5, { frame: SASH, fw: 0.09, out: 0.045, depth: 0.06, bars: [1, 4], thick: 0.018, lit: 1 });
  }
  f.quad(PINK, ...PORCH.map(([x, z]) => [x, base, z]), DOWN);
  const lip = p.grow(PORCH, 0.32), top = [[PORCH[0][0] + 0.9, PORCH[2][1]], [PORCH[1][0] - 0.9, PORCH[2][1]]], back = PORCH[2][1], L = lip.slice(0, 2).concat([[lip[1][0], back], [lip[0][0], back]]), peak = eave + 0.62;
  const A = (v, y) => [v[0], y, v[1]];
  f.quad(FELT, A(L[0], eave + 0.1), A(L[1], eave + 0.1), A(top[1], peak), A(top[0], peak), UP);
  f.tri(FELT, A(L[1], eave + 0.1), A(L[2], eave + 0.1), A(top[1], peak), UP); f.tri(FELT, A(L[3], eave + 0.1), A(L[0], eave + 0.1), A(top[0], peak), UP);
  f.quad(PINK, ...L.map((v) => A(v, eave - 0.01)), DOWN);
  for (const [a, b, n] of [[L[0], L[1], [0, 0, -1]], [L[1], L[2], [1, 0, 0]], [L[3], L[0], [-1, 0, 0]]]) f.quad(FELT, A(a, eave - 0.01), A(b, eave - 0.01), A(b, eave + 0.1), A(a, eave + 0.1), n);
  for (const [look, line] of HILL_FENCES) fence(p, f, line, FENCES[look]);
  stoneWall(p, f, LANE_WALL, WALL_HIGH, 0.5);
  fence(p, f, LANE_FENCE, { ...FENCES.white, on: WALL_HIGH });
}

// ---- Aftonstjärnan, with the fences of the two streets below it

const STAR = [-2023, 27], here = local(STAR);
const FRONT = [-2147, 150.4], STREET = [102.2, 49.4].map((v) => v / Math.hypot(102.2, 49.4)); // along the five houses of Förmansgatan, 1.6 m in front of them
const alongStreet = (x) => { const t = (x - FRONT[0]) / STREET[0]; return [x, FRONT[1] + STREET[1] * t]; };
const STREET_FENCES = [
  ...[[-2147, -2129.8], [-2124.8, -2107.8], [-2103.6, -2086.8], [-2082.8, -2066], [-2061.4, -2044.8]].map((ends) => ['pale', ends.map(alongStreet)]),
  ['red', [[-2046.9, -36.4], [-2045.6, -30]]], ['red', [[-2045.2, -28.2], [-2043.4, -19.6]]],
  ['boards', [[-2042.1, -14], [-2041.1, -11.4], [-2038.6, -5.2], [-2036.4, -0.6]]],
].map(([look, line]) => [look, here(line)]);
const PLASTER = paint('#d2b173', 0), BASE = paint('#a8926d', 0), LIGHT = paint('#dcc692', 0), REAR = paint('#ddd5bf', 0), FRAME = paint('#6d332f', 0), DOOR = paint('#6e2529', 'wood'), ROOF = paint('#9c4840', 37), CHIMNEY = paint('#a2553f', 'brick'), CAP = paint('#a3473f', 0);
const PANES = paint('#5d7470', 'pane'), BARS = paint('#a9b3b0', 0), IRON = paint('#36383a', 0);
const [E, A, B, C, D] = here([[-2039.4, 27], [-2023.4, 16.4], [-2018.7, 16.3], [-2004.6, 23.6], [-2013, 39.5]]); // the city's outline: west end, the cut corner to the north, east end, and the yard's far corner
const [F, G, H] = here([[-2010.6, 34.8], [-2024.8, 27.6], [-2027.8, 32.5]]); // its roof, where it ends round the yard
const FLOOR = 12.1, STOREY = 3, EAVE = 21.1, RISE = 3.3, DEEP = 3.2; // DEEP: m from the street wall to the ridge
const ASH = 0.9; // m, half a chimney

function assemblyHouse(p, f) {
  const RING = [E, A, B, C, F, G, H], [west, corner, east, side, yardA, yardB, end] = edges(RING);
  const low = Math.min(...RING.map((v) => p.ground(...v))) - 0.5, foot = FLOOR - 0.1;
  // Ridge: DEEP m behind both street walls, up to the walls at the ends.
  const inward = (e) => [e.a[0] - e.n[0] * DEEP, e.a[1] - e.n[1] * DEEP, (e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len];
  const cross = ([x, z, ux, uz], [X, Z, vx, vz]) => { const t = ((X - x) * vz - (Z - z) * vx) / (ux * vz - uz * vx); return [x + ux * t, z + uz * t]; };
  const lineOf = (e) => [...e.a, (e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], a = inward(west), b = inward(east);
  const top = [cross(a, lineOf(end)), cross(a, b), cross(b, lineOf(side))], T = ([x, z]) => [x, EAVE + RISE, z], S = ([x, z]) => [x, EAVE, z];

  // Three rows of windows in dark red frames over a low base; plain bands between the storeys.
  const window = { frame: FRAME, bar: FRAME, fw: 0.07, out: 0.03, depth: 0.14, bars: [1, 1], thick: 0.035 };
  for (const e of [west, corner, east, side, yardA, yardB, end]) {
    const street = e === west || e === corner || e === east;
    wall(f, e, e === corner ? low : foot, EAVE, street ? PLASTER : REAR); // the door at the corner reaches down through the base
    if (!street) { wall(f, e, low, foot, REAR); continue; }
    const P = along(e);
    for (const [t0, t1] of e === corner ? [[0, e.len / 2 - 0.8], [e.len / 2 + 0.8, e.len]] : [[0, e.len]]) ledge(f, P, BASE, t0, t1, low, foot, 0.06);
    for (const k of [1, 2]) ledge(f, P, LIGHT, 0, e.len, foot + k * STOREY - 0.12, foot + k * STOREY + 0.05, 0.05);
    ledge(f, P, LIGHT, 0, e.len, EAVE - 0.5, EAVE - 0.3, 0.07); ledge(f, P, LIGHT, 0, e.len, EAVE - 0.3, EAVE - 0.02, 0.24);
  }
  const rows = (e, middles) => { for (const k of range(3)) for (const [t, w] of middles) f.window(...at(e, t), ...e.n, FLOOR + k * STOREY + (k ? 0.75 : 0.6), w, k === 2 ? 1.6 : 1.8, { ...window, bars: [w > 1.2 ? 2 : 1, 1] }); };
  rows(west, [[17.4, 0.9], [16, 0.9], [13.6, 0.9], [11.1, 1.55], [8.6, 0.9], [6.1, 1.55], [3.6, 0.9], [1.6, 0.9]].map(([t, w]) => [t - 0.15, w]));
  rows(east, [1.7, 4.2, 6.7, 9.2, 11.7, 14.2].map((t) => [t, 0.95]));
  for (const [e, n] of [[yardA, 5], [yardB, 2]]) for (const k of [1, 2]) f.row(e, n, FLOOR + k * STOREY + 0.75, 1, 1.6, { ...window, margin: 0.6 });
  const notice = along(west), board = p.ground(...at(west, 15, 0.5)) + 0.65; // the case with the week's programme, by the corner
  ledge(f, notice, DOOR, 14.2, 15.7, board, board + 0.85, 0.14); field(f, notice, PANES, 14.3, 15.6, board + 0.1, board + 0.75, 0.16);

  // Sheet: steep to the street, slowly down to the yard; the ends are walls up to the roof.
  const out = (v, e, d = 0.28) => [v[0] + e.n[0] * d, v[1] + e.n[1] * d];
  const slope = (q, dir) => f.quad(ROOF, ...q, dir);
  for (const [e, r0, r1] of [[west, top[0], top[1]], [east, top[1], top[2]]]) slope([S(out(e.a, e)), S(out(e.b, e)), T(r1), T(r0)], [e.n[0], 1, e.n[1]]);
  f.tri(ROOF, S(out(A, west)), S(out(A, corner)), T(top[1]), UP); f.tri(ROOF, S(out(A, corner)), S(out(B, corner)), T(top[1]), UP); f.tri(ROOF, S(out(B, corner)), S(out(B, east)), T(top[1]), UP);
  slope([T(top[0]), T(top[1]), S(G), S(H)], UP); slope([T(top[1]), T(top[2]), S(F), S(G)], UP);
  for (const [e, r] of [[side, top[2]], [end, top[0]]]) f.tri(REAR, S(e.a), S(e.b), T(r), [e.n[0], 0, e.n[1]]);
  for (const [e, r] of [[west, 0], [east, 2]]) { const v = r ? e.b : e.a, o = r ? side.n : end.n; f.tri(ROOF, S(v), S(out(v, e)), [v[0], EAVE + 0.29, v[1]], [o[0], 0, o[1]]); }
  for (const [e, ts] of [[west, [6.2, 13]], [east, [2.6, 7.4, 12.4]]]) for (const t of ts) {
    const [x, z] = at(e, t, -0.75);
    f.dormer(x, z, ...e.n, EAVE + 0.8, 1, 1.35, 1.35, ROOF, ROOF, { rise: 0.3, arch: true, frame: FRAME, bar: FRAME, sill: 0.2, trim: 0.36, fw: 0.05, out: 0.03, depth: 0.05, bars: [1, 0] });
  }
  for (const [e, t] of [[west, 6.8], [west, 14.2], [east, 14.6]]) { const [x, z] = at(e, t, -DEEP - 0.2); p.box(ASH * 1.5, 2.6, ASH, CHIMNEY, x, EAVE + RISE + 0.6, z); p.box(ASH * 1.5 + 0.16, 0.12, ASH + 0.16, IRON, x, EAVE + RISE + 1.92, z); }

  // The cut corner: a double door under a thin roof, a round window, and above them a narrow bay that ends in an onion of red sheet.
  const P = along(corner), m = corner.len / 2, [dx, dz] = at(corner, m), sheet = FLOOR + STOREY + 0.1, bay = [[m - 1.45, 0.5], [m + 1.45, 0.5], [m + 1.45, -2.6], [m - 1.45, -2.6]].map(([t, d]) => { const q = P(t, 0, d); return [q[0], q[2]]; });
  const step = Math.max(p.ground(...at(corner, m, 0.5)), low) + 0.16; // the door's sill, one step above the pavement
  f.window(dx, dz, ...corner.n, step, 1.5, 2.6, { frame: LIGHT, fw: 0.1, out: 0.1, depth: 0.2, glass: DOOR, bars: [1, 0], panes: true, door: true });
  p.prism(rect(-1.1, 1.1, 0, 0.45).map(([t, o]) => { const q = P(m + t, 0, o); return [q[0], q[2]]; }), step - 0.7, step - 0.02, BASE, BASE);
  ledge(f, P, IRON, m - 1.3, m + 1.3, step + 2.75, step + 2.82, 0.8);
  disc(f, P, LIGHT, m, step + 3.5, 0.3, 0.03); disc(f, P, FRAME, m, step + 3.5, 0.23, 0.045); disc(f, P, PANES, m, step + 3.5, 0.18, 0.06);
  f.walls(bay, sheet, EAVE + 1.9, PLASTER); f.quad(LIGHT, ...bay.map(([x, z]) => [x, sheet, z]), DOWN);
  const BAY = edges(bay), face = BAY[0];
  for (const y of [sheet + 0.75, sheet + 0.75 + STOREY]) f.window(...at(face, 1.45), ...face.n, y, 1.05, 1.7, window);
  f.window(...at(face, 1.45), ...face.n, EAVE + 0.2, 0.95, 1.35, { ...window, arch: true });
  f.band(bay, EAVE - 0.2, EAVE - 0.02, 0.06, LIGHT); f.band(bay, EAVE + 1.72, EAVE + 1.9, 0.12, LIGHT);
  const [cx, cz] = [0, 1].map((k) => (bay[0][k] + bay[2][k]) / 2);
  p.lathe([[2.15, 0], [2.05, 0.18], [1.35, 0.75], [1.2, 1.1], [1.3, 1.5], [1.15, 2], [0.6, 2.6], [0.2, 3.1], [0.06, 3.9], [0, 4]], 12, CAP, cx, EAVE + 1.88, cz);

  // Over the yard, one storey up, a roof of glass.
  const lid = [[F, 15.7], [G, 15.1], [H, 15.1], [D, 15.7]].map(([[x, z], y]) => [x, y, z]), mix = (u, v, t, up) => u.map((q, i) => q + (v[i] - q) * t + (i === 1 ? up : 0));
  f.quad(PANES, ...lid, UP);
  for (const i of range(9)) { const t = i / 8, q = 0.004; f.quad(BARS, mix(lid[0], lid[1], Math.max(0, t - q), 0.03), mix(lid[0], lid[1], Math.min(1, t + q), 0.03), mix(lid[3], lid[2], Math.min(1, t + q), 0.03), mix(lid[3], lid[2], Math.max(0, t - q), 0.03), UP); }
  for (const [u, v] of [[H, D], [D, F]]) { const e = { a: u, b: v, n: u === H ? end.n : side.n }, y = (x, z) => 15.1 + 0.6 * (Math.hypot(x - H[0], z - H[1]) > 9 ? 1 : 0); f.quad(REAR, [u[0], low, u[1]], [v[0], low, v[1]], [v[0], y(...v), v[1]], [u[0], y(...u), u[1]], [e.n[0], 0, e.n[1]]); }
  for (const [look, line] of STREET_FENCES) fence(p, f, line, FENCES[look]);
}
const disc = (f, P, hex, t, y, r, d) => { const at = (i) => P(t + Math.cos((i * Math.PI) / 8) * r, y + Math.sin((i * Math.PI) / 8) * r, d); for (const i of range(16)) f.tri(hex, P(t, y, d), at(i), at(i + 1), P.n); };

const lines = (list) => rings(list.map(([, line]) => line));
export default [
  { name: 'Slottsberget, the pink house by the lane', at: [-2216.2, 317.8], origin: HILL, heading: 0, sea: SEA, build: pinkHouse, solids: [PORCH], fences: [...lines(HILL_FENCES), ...rings([LANE_WALL])], hedges: [LANE_HEDGE] },
  { name: 'Aftonstjärnan', at: [-2022, 25], origin: STAR, heading: 0, sea: SEA, build: assemblyHouse, fences: lines(STREET_FENCES) },
];
