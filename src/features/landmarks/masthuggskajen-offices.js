// Two offices by Masthuggskajen. Stuveriet of 2022: a tower in blue-green sheet with rounded shoulders, over a long white house with two dark blue storeys
// and a balcony round them. Habitat of 2025: nine floors built of wood behind dark brown boards, with gables all of glass and a steep roof.
// Places, plans and heights: the city's base map; roofs: its aerial photo of 2025. Everything else: photos by the owners and the architects of Habitat
// (docs/reference/masthuggskajen-offices.md). Guesses: the ridge of Habitat (from its slope in the photos), the lowest floors to the north, Stuveriet's
// east side below its fourteenth floor, which windows are missing in its rows, the plants and doors of the roof terraces.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, UNLIT, at, joints, wall } from './facade.js';
import { edge, ledge, off } from './linne-row.js';
import { flatRoof } from './on-wall.js';

const flat = (h) => paint(h, 0), UP = [0, 1, 0], N3 = (n) => [n[0], 0, n[1]], V = ([x, z], y) => [x, y, z];
const from = (o) => (...list) => list.map(([x, z]) => [x - o[0], z - o[1]]), loop = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const pane = (...n) => (hash01(n.reduce((s, v, i) => s + Math.round(v * 10) * [97, 13, 7, 3][i], 5)) < 0.4 ? LIT : UNLIT);
/** A flat piece in the plane of wall `e`, `d` m out of it. */
const patch = (f, e, t0, t1, y0, y1, hex, d = 0) => f.quad(hex, V(at(e, t0, d), y0), V(at(e, t1, d), y0), V(at(e, t1, d), y1), V(at(e, t0, d), y1), N3(e.n));
const bar = (f, e, t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex);
const CELLS = flat('#1b2230'), PLANT = flat('#5d7040'), DARK = flat('#23292b');

// ---- Habitat ----
const HO = [-1117, 722], H = from(HO)([-1143.2, 734.4], [-1088.1, 728.4], [-1090.2, 708.5], [-1145.4, 714.4]);
const BOARDS = paint('#6b6057', 'wood'), TRIM = flat('#3b312d'), BRICK = paint('#6c6763', 'brick'), ROOF = flat('#5b5352'), SEAMS = flat('#46403f'), COPPER = flat('#8b6c5a'), SAGE = flat('#93a196'), TRUSS = flat('#7d7f68'), TIMBER = flat('#a58a63'), GRAVEL = flat('#76736a');
const EAVE = 31.2, RISE = 9.8, FOOT = 4.2, STOREY = 3.7;

function habitat(p, f, drop) {
  const g = f.fine ?? f, [S, E, N, W] = loop(H), HALF = E.len / 2;
  const cols = Array.from({ length: 10 }, (_, i) => S.len / 2 + (i - 4.5) * 4.86);
  for (const [k, e] of [S, N].entries()) {
    const north = k === 1, entry = (i) => !north && i > 2 && i < 7; // to the south the middle four bays have tall frames of brick over two floors
    wall(f, e, -drop, FOOT, BRICK); wall(f, e, FOOT, EAVE, BOARDS);
    for (const [i, t] of cols.entries()) {
      for (const y of [8.5, 15.9, 23.3]) {
        f.window(...at(e, t), ...e.n, y, 2.1, 6.4, { frame: TRIM, bar: TRIM, fw: 0.14, out: 0.3, bars: [1, 0], thick: 0.06, depth: 0.12, lit: 0.45 });
        patch(f, e, t - 1.05, t + 1.05, y + 2.85, y + 3.55, SAGE, -0.07); for (const v of [2.8, 3.55]) g.quad(TRIM, ...[[-1.05, 0], [1.05, 0], [1.05, 0.06], [-1.05, 0.06]].map(([u, h]) => V(at(e, t + u, -0.05), y + v + h)), N3(e.n));
      }
      if (entry(i)) {
        const door = i === 4, o = { frame: BRICK, fw: 0.35, out: 0.22, depth: 0.35, bar: door ? TIMBER : TRIM, lit: 0.8 };
        f.window(...at(e, t), ...e.n, 0.08, 3.7, door ? 7.1 : 3.5, { ...o, bars: [3, door ? 2 : 0] }); if (!door) f.window(...at(e, t), ...e.n, 4.3, 3.7, 2.9, { ...o, bars: [2, 0] });
      } else {
        f.window(...at(e, t), ...e.n, 4.7, 1.9, 2.7, { frame: TRIM, fw: 0.05, out: 0.04, bars: [1, 0], depth: 0.1 });
        for (let u = -2.2; u < 2.1; u += 0.36) if (Math.abs(u) > 1.05) bar(g, e, t + u, 0.12, 4.5, 7.7, 0.1, BOARDS);
        f.window(...at(e, t), ...e.n, 0.45, 2.7, 2.75, { frame: TRIM, fw: 0.05, out: 0.03, bars: [2, 0], depth: 0.25, lit: 0.7 });
      }
      if (i % 2 && i < 9) bar(f, e, t + 2.43, 0.2, entry(i) || entry(i + 1) ? 7.7 : -drop, EAVE - 0.6, 0.12, TRIM);
    }
    ledge(f, e, EAVE - 0.55, EAVE - 0.05, 0.22, BOARDS); ledge(f, e, EAVE - 0.05, EAVE + 0.3, 0.42, COPPER);
  }
  // Gables: glass set back in a deep frame, the wooden frame of the house right behind it.
  for (const [k, e] of [E, W].entries()) {
    const IN = 0.35, SIDE = 0.8, line = (t) => EAVE + 0.3 + RISE * (1 - Math.abs(t - HALF) / HALF), top = (t) => line(t) - 1.2, n = 8, step = (e.len - 2 * SIDE) / n, X = (i) => SIDE + i * step, P = (t, y, d = -IN) => V(at(e, t, d), y);
    wall(f, e, -drop, FOOT, BRICK); for (const t of [6.3, 13.6]) f.window(...at(e, t), ...e.n, 0.1, 3.4, 3.1, { frame: TRIM, fw: 0.06, out: 0.03, bars: [2, 0], depth: 0.3, lit: 0.8 });
    f.quad(BRICK, P(SIDE, FOOT), P(e.len - SIDE, FOOT), P(e.len - SIDE, FOOT, 0), P(SIDE, FOOT, 0), UP);
    for (let i = 0; i < n; i++) for (let v = FOOT, j = 0; v < line(HALF); v += STOREY, j++) {
      const a = X(i), b = X(i + 1), lid = (t) => Math.min(v + STOREY, top(t)), ha = lid(a), hb = lid(b); if (Math.max(ha, hb) <= v) continue;
      const meets = [v, v + STOREY].map((y) => a + ((b - a) * (y - top(a))) / (top(b) - top(a))).filter((t) => t > a && t < b), ts = [a, ...meets, b].sort((x, y) => x - y), glass = pane(k, i, j); // cut where the slope of the roof meets the floors
      ts.slice(1).forEach((q, m) => { const o = ts[m]; if (Math.max(lid(o), lid(q)) > v + 1e-6) f.quad(glass, P(o, v), P(q, v), P(q, lid(q)), P(o, lid(o)), N3(e.n)); });
      if (j && Math.min(ha, hb) > v + 0.35) patch(f, e, a, b, v - 0.35, v + 0.3, SAGE, 0.02 - IN);
      if (i < n - 1 && hb > v) bar(f, { ...e, a: off(e.a, e.n, -IN), b: off(e.b, e.n, -IN) }, b, 0.07, v, hb, 0.08, TRIM);
    }
    // Trusses: one slanting timber in every second pane, up and down in turn.
    for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) {
      const y0 = FOOT + j * STOREY + 0.32, y1 = y0 + STOREY - 0.7, up = (i + j) % 2, a = X(i * 2) + 0.15, b = X(i * 2 + 2) - 0.15, L = up ? [a, b] : [b, a]; if (y1 > Math.min(top(a), top(b))) continue;
      f.quad(TRUSS, P(L[0] - 0.2, y0, 0.015 - IN), P(L[0] + 0.2, y0, 0.015 - IN), P(L[1] + 0.2, y1, 0.015 - IN), P(L[1] - 0.2, y1, 0.015 - IN), N3(e.n));
    }
    for (const [a, b, s] of [[0, SIDE, 1], [e.len - SIDE, e.len, -1]]) { patch(f, e, a, b, FOOT, EAVE - 0.9, TRIM); const t = s > 0 ? b : a; f.quad(TRIM, P(t, FOOT, 0), P(t, FOOT), P(t, top(t)), P(t, top(t), 0), [(s * (e.b[0] - e.a[0])) / e.len, 0, (s * (e.b[1] - e.a[1])) / e.len]); }
    for (const [a, b] of [[0, HALF], [e.len, HALF]]) {
      const c = a ? a - SIDE : SIDE; f.quad(TRIM, P(a, EAVE - 0.9, 0), P(c, EAVE - 0.9, 0), P(c, line(c), 0), P(a, line(a), 0), N3(e.n)); f.quad(TRIM, P(c, top(c), 0), P(b, top(b), 0), P(b, line(b), 0), P(c, line(c), 0), N3(e.n));
      f.quad(TRIM, P(c, top(c), 0), P(b, top(b), 0), P(b, top(b)), P(c, top(c)), [0, -1, 0]);
    }
  }
  // Roof: `t` along the eaves, `s` from the eaves (0) to the ridge (1), `k` m above the sheet.
  const slope = (e) => (t, s, k = 0) => { const [x, z] = at(e, t, -s * HALF + k * 0.7); return [x, EAVE + 0.3 + s * RISE + k * 0.7, z]; };
  for (const e of [S, N]) {
    const P = slope(e), dir = [e.n[0], 1, e.n[1]], sheet = (h, t0, t1, s0, s1, k = 0, q = f) => q.quad(h, P(t0, s0, k), P(t1, s0, k), P(t1, s1, k), P(t0, s1, k), dir);
    const holes = e === S ? [[13.6, 31.8, 3], [42.2, 53.2, 2]] : [], LOW = 0.07, HIGH = 0.5, cut = holes.flatMap(([a, b]) => [a, b]), T = [0, ...cut, e.len];
    if (holes.length) { sheet(ROOF, T[0], T[5], -0.04, LOW); sheet(ROOF, T[0], T[5], HIGH, 1); for (let i = 0; i < 6; i += 2) sheet(ROOF, T[i], T[i + 1], LOW, HIGH); } else sheet(ROOF, T[0], T[1], -0.04, 1);
    for (let t = 0.5; t < e.len; t += 0.98) { const open = holes.some(([a, b]) => t > a - 0.1 && t < b + 0.1); for (const [s0, s1] of open ? [[HIGH + 0.02, 1]] : [[0, 1]]) sheet(SEAMS, t - 0.025, t + 0.025, s0, s1, 0.025, g); }
    for (const [a, b, beams] of holes) { // terraces sunk into the roof, its beams left open over them
      const floor = EAVE + 0.3 + LOW * RISE - 0.6, back = -HIGH * HALF, front = -LOW * HALF, Q = (t, d, y) => V(at(e, t, d), y), ceil = EAVE + 0.3 + HIGH * RISE;
      f.quad(GRAVEL, Q(a, front, floor), Q(b, front, floor), Q(b, back, floor), Q(a, back, floor), UP); f.quad(TRIM, Q(a, back, floor), Q(b, back, floor), Q(b, back, ceil), Q(a, back, ceil), N3(e.n)); f.quad(TRIM, Q(a, front, floor), Q(b, front, floor), Q(b, front, floor + 0.6), Q(a, front, floor + 0.6), N3(N.n));
      for (const [t, s] of [[a, 1], [b, -1]]) f.quad(BOARDS, Q(t, front, floor), Q(t, back, floor), Q(t, back, ceil), Q(t, front, floor + 0.6), [(s * (e.b[0] - e.a[0])) / e.len, 0, (s * (e.b[1] - e.a[1])) / e.len]);
      for (let i = 0; i <= beams; i++) { const w = (b - a) / (beams + 1), m = a + w * (i + 0.5); f.window(...at(e, m, back), ...e.n, floor + 0.05, Math.min(3.2, w - 0.8), 2.4, { frame: TRIM, fw: 0.06, out: 0.04, bars: [1, 0], depth: 0.1, lit: 0.7 }); if (i) { const t = a + w * i; p.limb(P(t, LOW, -0.15), P(t, HIGH, -0.15), 0.16, 0.16, TIMBER, 4); } }
      for (let t = a + 0.8, i = 0; t < b - 0.6; t += 1.15, i++) p.ball(0.35 + 0.2 * hash01(i + a), PLANT, ...Q(t, front - 0.6, floor + 0.35));
    }
    const light = (t, s0, s1) => { for (const u of [-0.62, 0.62]) { sheet(TRIM, t + u - 0.6, t + u + 0.6, s0 - 0.012, s1 + 0.012, 0.09); sheet(UNLIT, t + u - 0.51, t + u + 0.51, s0, s1, 0.12); } };
    if (e === N) for (const t of cols) light(t, 0.06, 0.24); else for (const i of [0, 1, 6, 7]) light(cols[i], 0.08, 0.27);
    if (e === S) for (const [t0, t1, s0, s1] of [[3.4, 13, 0.36, 0.93], [13, 37.2, 0.62, 0.93], [32.9, 37.2, 0.36, 0.62], [38.2, 51.5, 0.62, 0.93], [38.2, 41.4, 0.36, 0.62]]) {
      sheet(DARK, t0, t1, s0, s1, 0.08); const n = Math.round((t1 - t0) / 1.05), m = Math.round(((s1 - s0) * 14) / 1.75); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) sheet(CELLS, t0 + ((t1 - t0) * i) / n + 0.03, t0 + ((t1 - t0) * (i + 1)) / n - 0.03, s0 + ((s1 - s0) * (j + 0.03)) / m, s0 + ((s1 - s0) * (j + 0.97)) / m, 0.1, g);
    }
    for (const s of e === N ? [0.34, 0.62] : [0.56]) g.quad(TRIM, P(0.6, s, 0.05), P(e.len - 0.6, s, 0.05), P(e.len - 0.6, s, 0.28), P(0.6, s, 0.28), N3(e.n)); // against sliding snow
  }
  const M = at(N, 34, -HALF + 1.6); f.chimney(...M, EAVE + RISE - 1.6, EAVE + RISE + 1.7, 2.4, 1.8, TRIM);
  for (const t of [25, 28, 31]) { const [x, y, z] = slope(N)(t, 0.72); f.block(x, z, ...N.n, 1, y - 0.3, y + 0.7, 0.7, TRIM); }
}

// ---- Stuveriet ----
const SO = [-1181.4, 718.8], SHEET = flat('#83a0ad'), RIB = flat('#6d8996'), SASH = flat('#4b6470'), RIBBED = flat('#789f9f'), STONE = paint('#cfcbc0', 'granite'), FRAMEWORK = flat('#c3cdce'), BLUE = flat('#35505f'), BLUERIB = flat('#29414e'), WHITE = flat('#eceeec'), GREY = flat('#8f9294'), SHELF = flat('#6c6f70'), MESH = flat('#a3a9b0'), SEDUM = paint('#7c6c47', 'grass');
const FLOOR = 3.25, TOP = 41.4; // from floor to floor, and the middle of the windows of the highest floor below the terrace
const U = [0.979, -0.203], D = [0.203, 0.979]; // east along the tower's north wall, and south
const Q = (u, v) => [U[0] * u + D[0] * v, U[1] * u + D[1] * v];
const WING = 4.6, WIDE = 21.7; // the west wing stands out so far; the whole north wall
const row = (k) => TOP + k * FLOOR; // middle of a row of windows

/** One part of the tower from u0 to u1. `line` = its outline seen from the west, from the foot of the north side over the roof to the foot of the south side, as [v, y]; the piece numbered `open` is left out. */
function body(f, u0, u1, line, sides = [true, true], open = -1) {
  for (let i = 0; i + 1 < line.length; i++) if (i !== open) {
    const [v0, y0] = line[i], [v1, y1] = line[i + 1], n = [y0 - y1, v1 - v0]; // outwards: (v, y)
    f.quad(SHEET, V(Q(u0, v0), y0), V(Q(u1, v0), y0), V(Q(u1, v1), y1), V(Q(u0, v1), y1), [D[0] * n[0], n[1], D[1] * n[0]]);
  }
  // The two flat sides, in level strips
  const levels = [...new Set(line.map(([, y]) => y))].sort((a, b) => a - b), top = line.reduce((m, [, y], i) => (y > line[m][1] ? i : m), 0);
  const cross = (part, y) => { for (let i = 0; i + 1 < part.length; i++) { const [a, b] = [part[i], part[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); } return part[y <= part[0][1] ? 0 : part.length - 1][0]; };
  const north = line.slice(0, top + 1), south = line.slice(top + 1).reverse();
  for (const [k, u] of [u0, u1].entries()) if (sides[k]) for (let i = 0; i + 1 < levels.length; i++) { const [a, b] = [levels[i], levels[i + 1]], P = (v, y) => V(Q(u, v), y); f.quad(SHEET, P(cross(north, a), a), P(cross(south, a), a), P(cross(south, b), b), P(cross(north, b), b), N3(k ? U : U.map((c) => -c))); }
}
/** A quarter circle of radius r: over the edge of a roof at height y, on the north side at v or (south) down to v. */
const shoulder = (v, y, r, south) => Array.from({ length: 6 }, (_, i) => { const a = ((south ? 5 - i : i) / 5) * (Math.PI / 2); return [v + (south ? -1 : 1) * r * (1 - Math.cos(a)), y - r + r * Math.sin(a)]; });

function tower(p, f, drop) {
  const g = f.fine ?? f, holes = new Map(), foot = 4, side = (u0, v0, u1, v1) => edge(Q(u0, v0), Q(u1, v1));
  const NORTH = side(WIDE, 1, 0, 1), CROWN = side(WIDE, 0, 0, 0), WINGWEST = side(0, 0, 0, 13.8), WINGSOUTH = side(0, 13.8, WING, 13.8), WEST = side(WING, 13.8, WING, 25), SOUTH = side(WING, 25, WIDE, 25), EAST = side(WIDE, 25, WIDE, 1), HIGH = side(WING, 19.3, WIDE, 19.3);
  const win = (e, t, k, w = 1.65, h = 1.6, o = {}) => { const y = row(k) - h / 2; (holes.get(e) ?? holes.set(e, []).get(e)).push([t, w, y, h]); f.window(...at(e, t), ...e.n, y, w, h, { frame: SASH, fw: 0.06, out: 0.03, bars: [w > 1.2 ? 1 : 0, 0], thick: 0.05, depth: 0.14, lit: 0.4, ...o }); };
  const slot = (e, t) => { // the long window with round ends at the top
    holes.set(e, [[t, 6.4, row(3) - 0.75, 1.5]]);
    for (const [r, d, hex] of [[0.84, 0.03, SASH], [0.75, 0.05, UNLIT]]) { const ring = Array.from({ length: 16 }, (_, i) => { const a = ((i < 8 ? i : i - 1) / 7) * Math.PI - Math.PI / 2; return V(at(e, t + (i < 8 ? 2.45 : -2.45) + Math.cos(a) * r, d), row(3) + Math.sin(a) * r); }); for (let i = 1; i < 15; i++) f.tri(hex, ring[0], ring[i], ring[i + 1], N3(e.n)); }
  };
  const missing = (...n) => hash01(n.reduce((s, v) => s * 7 + v + 13, 3)) < 0.13;
  const north = [[1, foot], [1, 39.2], [0, 40.2], ...shoulder(0, 55.5, 3, false)];
  body(f, 0, WING, [...north, [13.8, 55.5], [13.8, foot]], [true, false]); body(f, WING, WIDE, [...north, [10, 55.5], [10, foot]], [false, true]);
  body(f, WING, WIDE, [[10, foot], [10, 58.8], [10.6, 58.8], [16.2, 58.8], ...shoulder(19.3, 58.8, 2.8, true), [19.3, foot]], [true, true], 2);
  body(f, WING, WIDE, [[19.3, foot], [19.3, 44.4], ...shoulder(25, 44.4, 2.6, true), [25, foot]]);
  // North: six windows and a wide one on every floor
  for (let k = 3; k > -12; k--) { const e = k < 0 ? NORTH : CROWN; for (let i = 0; i < 6; i++) win(e, 2 + i * 2.6, k); win(e, 18.6, k, 3.9, 1.6, { bars: [3, 0] }); }
  // West: the wing over the low house, slits in its south side, then four windows on every floor and one in the high part
  slot(WINGWEST, 5.4);
  for (let k = 2; k > -7; k--) if (k > 0) { win(WINGWEST, 1.9, k); win(WINGWEST, 4.5, k); win(WINGWEST, 8.2, k, 3.7, 1.6, { bars: [2, 0] }); } else for (const t of [3, 5.6, 8.3]) win(WINGWEST, t, k);
  for (let k = 3; k > -12; k--) { win(WINGSOUTH, 3.9, k, 0.35, 2, { bars: [0, 0] }); win(WEST, 1.8, k, ...(k > -11 ? [] : [1.1, 2.3])); if (k < 1) for (const [i, t] of [4.3, 6.8, 9.2].entries()) if (!missing(i, k)) win(WEST, t, k, ...(k > -11 ? [] : [1.1, 2.3])); }
  for (let k = 0; k > -12; k--) for (let i = 0; i < 6; i++) if (!missing(i, k, 2)) win(SOUTH, 1.9 + i * 2.68, k, 1.45, k > -11 ? 1.7 : 2.3);
  for (const k of [2, 3]) for (let i = 0; i < 6; i++) win(HIGH, 1.9 + i * 2.68, k, 1.45, 1.7); for (let i = 0; i < 5; i++) f.window(...at(HIGH, 1.9 + i * 3.35), ...HIGH.n, 44.45, 3, 1.9, { frame: SASH, fw: 0.05, out: 0.03, bars: [2, 0], depth: 0.1, lit: 0.8 });
  for (let k = 3; k > -12; k--) { const list = k > 0 ? [[7, 1.65], [10.5, 1.65], [13.8, 1.65], [18.5, 3.7], [23, 1.65]] : [[1.9, 1.65], [4.4, 1.65], [8, 1.65], [12, 1.65], [16, 1.65], [20, 1.65], [23, 1.65]]; if (k === 3) slot(EAST, 19); else for (const [i, [t, w]] of list.entries()) if (!missing(i, k, 3)) win(EAST, t, k, w, 1.6); }
  // Standing seams, broken by the windows
  const seams = (e, y0, y1) => joints(g, e, y0, y1, RIB, holes.get(e) ?? [], 0.92);
  seams(NORTH, foot, 39.1); seams(CROWN, 40.3, 52.4); seams(WINGWEST, 21.5, 52.4); seams(WEST, foot, 41.7); seams(SOUTH, foot, 41.7); seams(HIGH, 46.6, 55.9); seams(EAST, foot, 41.7);
  // The open part of the roof: steel frame, a box for the machines, solar cells on the lower part to the north
  const R = (u, v, y) => V(Q(u, v), y), field = (hex, u0, u1, v0, v1, y, q = f) => q.quad(hex, R(u0, v0, y), R(u1, v0, y), R(u1, v1, y), R(u0, v1, y), UP);
  const Y0 = 56.2, Y1 = 58.8, HOLE = [[WING + 0.6, 10.6], [WIDE - 0.6, 10.6], [WIDE - 0.6, 16.2], [WING + 0.6, 16.2]], INNER = HOLE.map((q) => Q(...q));
  field(SHEET, WING, WING + 0.6, 10.6, 16.2, Y1); field(SHEET, WIDE - 0.6, WIDE, 10.6, 16.2, Y1); f.walls(INNER, Y0, Y1, SHEET, true); f.quad(GRAVEL, ...INNER.map((q) => V(q, Y0)), UP);
  p.prism([Q(7, 12), Q(11, 12), Q(11, 14.6), Q(7, 14.6)], Y0, 57.9, GREY);
  p.limb(R(WING + 0.6, 13.4, 58.7), R(WIDE - 0.6, 13.4, 58.7), 0.1, 0.1, FRAMEWORK, 4); for (const u of [8, 11.4, 14.8, 18.2]) p.limb(R(u, 10.6, 58.7), R(u, 16.2, 58.7), 0.1, 0.1, FRAMEWORK, 4);
  field(DARK, 6, WIDE - 1, 4, 9.4, 55.55); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) field(CELLS, 6.05 + i * 1.047, 7 + i * 1.047, 4.05 + j * 1.8, 5.75 + j * 1.8, 55.58, g);
  // Ground floor: ribbed panels over a foot of pale stone, a ledge, glass towards the south, the way in from the yard under a wider canopy
  for (const e of [NORTH, WINGWEST]) wall(f, e, -drop, foot, SHEET);
  const doors = new Map([[SOUTH, [[3.6, 3.3, 2], [8.9, 3.3, 2], [14, 3.3, 2]]], [WEST, [[3.4, 3.4, 3], [9.7, 1, 0]]], [EAST, [[4, 3, 2], [10, 3, 2], [16, 3, 2]]], [WINGSOUTH, []]]);
  for (const [e, list] of doors) {
    wall(f, e, -drop, 0.75, STONE); wall(f, e, 0.75, foot, RIBBED); joints(g, e, 0.75, 3.7, RIB, list.map(([t, w]) => [t, w + 0.3, 0.06, 3.35]), 0.3);
    for (const [t, w, n] of list) f.window(...at(e, t), ...e.n, 0.06, w, 3.15, { frame: STONE, fw: 0.18, out: 0.08, bars: [n, 1], bar: DARK, depth: 0.3, lit: 0.85 });
  }
  for (const [e, d] of [[SOUTH, 0.35], [EAST, 0.35], [WEST, 2]]) bar(f, e, e.len / 2, e.len + (e === WEST ? 0 : 0.5), 3.72, 4.1, d, SHEET);
}

const LOW = from(SO)([-1228.4, 743.2], [-1178.6, 732.3], [-1182.4, 713.6], [-1232.1, 723.9]), LOW_WEST = edge(LOW[3], LOW[0]);
const SHAFT = [[14.8, 1.8], [8.7, 1.8], [8.7, 0], [14.8, 0]].map(([t, d]) => at(LOW_WEST, LOW_WEST.len - t, d)); // the stairs, outside the map's outline

function lowHouse(p, f, drop) {
  const g = f.fine ?? f, L = LOW, IN = 1.25, I = [off(off(L[0], edge(L[0], L[1]).n, -IN), edge(L[3], L[0]).n, -IN), off(L[1], edge(L[0], L[1]).n, -IN), L[2], off(L[3], edge(L[3], L[0]).n, -IN)];
  const [S, E, N, W] = loop(L), [IS, , , IW] = loop(I), F4 = 12.9, F5 = 16.35, HEAD = 19.8, ROOFTOP = 21;
  // White bands, long rows of windows, and over the three lowest rows a shelf of slats against the sun
  for (const e of [S, E, N, W]) {
    const yard = e === S || e === W, len = e === W ? 8.6 : e.len;
    for (const [y0, y1, hex] of [[-drop, 3.2, GREY], [3.2, F4, WHITE]]) wall(f, e, y0, y1, hex); if (!yard) wall(f, e, F4, HEAD, BLUE); wall(f, e, HEAD, ROOFTOP, WHITE);
    if (e === E) continue; // it touches the tower
    if (e === W) { for (const [y0, y1] of [[F4, F5 - 0.28], [F5, HEAD - 0.12]]) patch(f, e, 0, 5, y0, y1, BLUE); for (const y of [4.4, 7.6, 10.8, F4 + 0.8, F5 + 0.8]) f.window(...at(e, 2.6), ...e.n, y, 3, 1.6, { frame: SHELF, fw: 0.04, out: 0.03, bars: [2, 0], depth: 0.14, lit: 0.45 }); }
    for (const [k, [y, h]] of [[1.15, 1.75], [4.4, 1.55], [7.6, 1.55], [10.8, 1.75]].entries()) {
      const n = Math.round((len - 0.8) / 4.6); for (let i = 0; i < n; i++) { const w = (len - 0.8) / n, t = e === W ? e.len - len + 0.4 + w * (i + 0.5) : 0.4 + w * (i + 0.5); if (!k && e === S && (i === 3 || i === 10)) { const y0 = Math.max(...[-1.2, 0, 1.2].map((u) => p.ground(...at(e, t + u, 0.5)))) + 0.04; f.window(...at(e, t), ...e.n, y0, 2.6, 2.8 - y0, { frame: SHELF, fw: 0.1, out: 0.05, bars: [3, 0], depth: 0.4, lit: 0.9 }); } else f.window(...at(e, t), ...e.n, y, w - 0.06, h, { frame: SHELF, fw: 0.03, out: 0.03, bars: [3, 0], thick: 0.09, depth: 0.16, lit: 0.45 }); }
      if (k < 3 && yard) { const m = e === W ? e.len - len / 2 : len / 2; f.block(...at(e, m), ...e.n, len, y + h + 0.05, y + h + 0.13, 1.25, SHELF); }
    }
  }
  // Two storeys of dark blue sheet behind balconies to the south and west
  const balcony = (y) => { p.prism([L[0], L[1], I[1], I[0]], y - 0.28, y, WHITE); p.prism([L[3], L[0], I[0], I[3]], y - 0.28, y, WHITE); };
  for (const y of [F4, F5]) {
    balcony(y);
    for (const [e, n] of [[IS, 11], [IW, 2]]) { const len = e === IW ? 8 : e.len; for (let i = 0; i < n; i++) { const t = e === IW ? e.len - len + (i + 0.5) * (len / n) : (i + 0.5) * (len / n); f.window(...at(e, t), ...e.n, y + 0.08, e === IW && !i ? 1.1 : 2.7, 2.35, { frame: BLUERIB, fw: 0.07, out: 0.04, bars: [2, 0], bar: MESH, thick: 0.06, depth: 0.2, lit: 0.5 }); } }
    for (const [e, a, b] of [[S, 0.05, S.len - 0.05], [W, W.len - 8.6, W.len - 0.05]]) { bar(f, e, (a + b) / 2, b - a, y + 1.02, y + 1.08, 0.03, MESH); f.back(...at(e, (a + b) / 2), ...e.n, b - a, y + 1.02, y + 1.08, MESH); for (let t = a; t < b; t += 0.22) bar(g, e, t, 0.035, y, y + 1.03, 0.02, MESH); }
  }
  for (const e of [IS, IW]) { wall(f, e, F4, HEAD, BLUE); for (let t = 0.2; t < e.len; t += 0.4) for (const y of [F4, F5]) bar(g, e, t, 0.03, y + 2.5, y + 3.1, 0.02, BLUERIB); }
  p.prism([L[0], L[1], I[1], I[0]], HEAD - 0.12, HEAD, WHITE); p.prism([L[3], L[0], I[0], I[3]], HEAD - 0.12, HEAD, WHITE);
  { const n = 12; for (const y of [F4, F5]) for (let i = 0; i < n; i++) f.window(...at(N, 2.1 + i * 4.15), ...N.n, y + 0.9, 2.4, 1.6, { frame: BLUERIB, fw: 0.05, out: 0.03, bars: [2, 0], depth: 0.14, lit: 0.45 }); }
  // The stairs, a shaft of the same blue sheet that stands out from the west wall
  { const B = SHAFT; f.walls(B, -drop, HEAD - 0.1, BLUE); p.prism(B, HEAD - 0.12, HEAD - 0.08, BLUE); for (const y of [3.2, 6.5, 9.7, F4, F5]) f.band(B, y, y + 0.06, 0.03, BLUERIB); for (const t of [1.8, 4.2]) f.window(...at(W, t), ...W.n, 13.8, 1.3, 1.8, { frame: BLUERIB, fw: 0.05, out: 0.03, bars: [1, 0], depth: 0.14 }); }
  // Roof: a white rim, plants, five rows of solar cells and the oval lantern in the middle
  flatRoof(p, f, L, ROOFTOP, { up: 0.7, edge: 0.35, coping: WHITE, inside: WHITE, deck: SEDUM, busy: 0 });
  for (const [t0, t1, d] of [[4, 17.5, 14.6], [30, 44, 14.6], [4, 17.5, 9.8], [30, 44, 9.8], [4, 44, 4.6]]) {
    const P = (t, k, y) => V(at(S, t, -d - k), ROOFTOP - 0.7 + y), sun = [S.n[0], 4, S.n[1]]; f.quad(GREY, P(t0, 0, 0), P(t1, 0, 0), P(t1, 1.9, 0.6), P(t0, 1.9, 0.6), sun); f.quad(GREY, P(t0, 1.9, 0), P(t1, 1.9, 0), P(t1, 1.9, 0.6), P(t0, 1.9, 0.6), N3(N.n)); f.tri(GREY, P(t0, 0, 0), P(t0, 1.9, 0), P(t0, 1.9, 0.6), N3(W.n)); f.tri(GREY, P(t1, 0, 0), P(t1, 1.9, 0), P(t1, 1.9, 0.6), N3(E.n));
    const n = Math.round((t1 - t0) / 1.06), w = (t1 - t0) / n; for (let i = 0; i < n; i++) f.quad(CELLS, P(t0 + i * w + 0.04, 0.05, 0.05), P(t0 + (i + 1) * w - 0.04, 0.05, 0.05), P(t0 + (i + 1) * w - 0.04, 1.85, 0.62), P(t0 + i * w + 0.04, 1.85, 0.62), sun);
  }
  const M = at(S, 23.8, -10.4), oval = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, c = Math.cos(a) * 2.4, s = Math.sin(a) * 3.6; return [M[0] + U[0] * c + D[0] * s, M[1] + U[1] * c + D[1] * s]; });
  p.prism(oval, ROOFTOP - 0.7, ROOFTOP + 1.5, WHITE, GREY);
}

export default [
  { name: 'Habitat, Masthuggskajen', at: [-1117, 722], origin: HO, heading: 0, sea: 2, door: [-4.4, 12], fine: true, build: habitat },
  { name: 'Stuveriet, the tower', at: [-1168, 728], origin: SO, heading: 0, sea: 2, door: [16, 21], fine: true, gates: false, build: tower },
  { name: 'Stuveriet, the low house', at: [-1205, 728], origin: SO, heading: 0, sea: 2, door: [-30, 21.5], fine: true, gates: false, solids: [SHAFT], build: lowHouse },
];
