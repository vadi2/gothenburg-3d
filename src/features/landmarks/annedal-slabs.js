// Three of Annedal's long houses of the 1970s round the tram stop on Västergatan: brown and yellow brick over a blind concrete wall, north of the tracks;
// the arm of the next house on round white columns, with a tall flue; plain yellow brick over a row of shops on Brunnsgatan.
// Places, plans, heights, roofs and most stacks of balconies: the city's base map and aerial of 2025 (CC0). Bricks, windows, balconies, columns, flue and shops:
// colour photos in a thesis of 2011 (docs/reference/annedal-crossing.md).
// Guesses: all sides to the yards, the long sides of the arm on columns, the row of flats over the shops beyond its first 25 m, how the shop fronts are divided.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at } from './facade.js';
import { counter } from './haga-dragonen.js';
import { edge } from './linne-row.js';

const flat = (h) => paint(h, 0);
const YELLOW = paint('#b3a27d', 'brick'), BROWN = paint('#6f5f5e', 'brick'), TAN = paint('#a59377', 'brick'), DARK = paint('#5d4a45', 'brick'), PLAIN = paint('#ad9b73', 'brick');
const FRAME = flat('#4a3a36'), WHITE = flat('#dcdedb'), SOFFIT = flat('#b9bbb6'), CONCRETE = flat('#9c9a92'), POST = flat('#3d3230'), CAP = flat('#3f3a38'), BOARD = flat('#553a30'), RAIL = flat('#c7cbc8');
const ATTIC = flat('#c3c7c6'), SHEET = flat('#a9b4b7'), CELLS = flat('#1f2c44'), DECK = flat('#8d8a85'), RED = flat('#b8382c'), PIPE = flat('#7d4238'), CREAM = flat('#c8b684'), ROOF = paint('#7d504a', 'copper'), NAVY = flat('#26376b'), BLACK = flat('#1c1a19'), PANEL = flat('#bda578'), SEAM = flat('#9a8560'), STEEL = flat('#b4babd');
const UP = [0, 1, 0], N3 = (n) => [n[0], 0, n[1]], V = ([x, z], y) => [x, y, z], SEA = 2; // y is the game's own height: metres above the sea, less 2
const from = (o) => (...list) => list.map(([x, z]) => [x - o[0], z - o[1]]);
const loop = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

/** What the three houses share. `f` has the walls and windows, `g` the finer things in front of them. */
function tools(p, f) {
  const g = f.fine ?? f;
  const T = {
    /** Courses of brick on a wall from t0 to t1: [bottom, top, brick], … */
    courses(e, rows, t0 = 0, t1 = e.len) { const a = at(e, t0), b = at(e, t1); for (const [y0, y1, hex] of rows) f.quad(hex, V(a, y0), V(b, y0), V(b, y1), V(a, y1), N3(e.n)); },
    /** A window of `n` lights with its sill at y, or none where the ground covers it. */
    pane(e, t, y, w, h, n = 1, frame = FRAME) {
      const q = at(e, t); if (y < p.ground(...at(e, t, 0.3)) + 0.25) return;
      f.window(...q, ...e.n, y, w, h, { frame, fw: 0.07, out: 0.04, bars: [n - 1, 0], bar: frame, thick: 0.05, lit: 0.45, depth: 0.13 });
    },
    /** Balconies one above the other, fronts and one side of upright white sheet between dark posts, a glass door behind each half. */
    stack(e, t, w, ys, { deep = 1.55, halves = w > 4 ? 2 : 1, top = 2.5, inset = false } = {}) {
      for (const y of ys) {
        for (let i = 0; i < halves; i++) T.pane(e, t + (i + 0.5 - halves / 2) * (w / halves), y + 0.12, 1.7, 2.1, 2);
        if (y < p.ground(...at(e, t, deep)) + 1.6) continue;
        const d = inset ? 0.35 : deep, F = at(e, t, d), back = [-e.n[0], -e.n[1]];
        f.block(...at(e, t), ...e.n, w, y - 0.2, y, d, SOFFIT); f.block(...F, ...e.n, w + 0.1, y - 0.3, y + 0.82, 0.07, WHITE); g.quad(WHITE, V(at(e, t + w / 2, d), y), V(at(e, t - w / 2, d), y), V(at(e, t - w / 2, d), y + 0.82), V(at(e, t + w / 2, d), y + 0.82), N3(back));
        g.block(...at(e, t, d - 0.02), ...e.n, w, y + 0.96, y + 1.02, 0.09, RAIL);
        if (halves === 2) g.block(...F, ...e.n, 0.04, y - 0.3, y + 1, 0.085, SOFFIT);
        if (!inset) for (const s of [-1, 1]) { const n = [e.n[1] * s, -e.n[0] * s]; f.quad(WHITE, ...[[0.12, -0.2], [d, -0.2], [d, 0.82], [0.12, 0.82]].map(([k, v]) => V(at(e, t + s * (w / 2 + 0.02), k), y + v)), N3(n)); g.quad(WHITE, ...[[0.12, 0], [d, 0], [d, 0.82], [0.12, 0.82]].map(([k, v]) => V(at(e, t + s * (w / 2 + 0.02), k), y + v)), N3(n.map((c) => -c))); }
      }
      const seen = ys.filter((y) => y >= p.ground(...at(e, t, deep)) + 1.6); if (inset || !seen.length) return;
      const a = seen[0] - 0.3, b = seen[seen.length - 1] + top;
      for (const s of halves === 2 ? [-1, 0, 1] : [-1, 1]) if (s) g.block(...at(e, t + s * (w / 2 - 0.05), deep - 0.12), ...e.n, 0.1, a, b, 0.1, POST); else g.block(...at(e, t), ...e.n, 0.06, a + 0.3, b - 0.2, deep - 0.15, SOFFIT);
    },
    /** A flat roof with an edge `h` metres high round it. */
    deck(ring, y, h) {
      p.prism(p.grow(ring, -0.03), y - 0.1, y, CAP, DECK); const inner = p.grow(ring, -0.22), out = Math.sign(ring.reduce((s, a, i) => { const b = ring[(i + 1) % ring.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0));
      ring.forEach((a, i) => { const k = (i + 1) % ring.length, b = ring[k], c = inner[i], d = inner[k]; f.quad(CAP, V(a, y + h), V(b, y + h), V(d, y + h), V(c, y + h), UP); f.quad(CAP, V(c, y), V(d, y), V(d, y + h), V(c, y + h), [(a[1] - b[1]) * out, 0, (b[0] - a[0]) * out]); });
    },
    pipe: (e, t, y0, y1) => g.block(...at(e, t), ...e.n, 0.11, y0, y1, 0.15, POST),
    /** A flat-topped storey standing back from the edge, windows wherever a side has room for them, none on side `blank`. */
    attic(ring, y0, y1, wall, sheet, blank) {
      p.prism(ring, y0, y1 - 0.2, wall, sheet); p.prism(p.grow(ring, 0.35), y1 - 0.2, y1, CAP, sheet);
      for (const [k, e] of loop(ring).entries()) { const n = Math.floor(e.len / 3.4); if (e.len > 4 && k !== blank) for (let i = 0; i < n; i++) T.pane(e, ((i + 0.5) * e.len) / n, y0 + 1.1, i % 3 ? 2 : 2.7, 1.2, i % 3 ? 2 : 3); }
    },
    /** Solar cells in one long field on a flat roof: along e, from t0 to t1, d0 to d1 metres inwards. */
    cells(e, t0, t1, d0, d1, y) { const n = Math.round((t1 - t0) / 1.8), m = Math.round((d1 - d0) / 1.05); for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = t0 + (i * (t1 - t0)) / n, b = a + (t1 - t0) / n - 0.06, c = d0 + (k * (d1 - d0)) / m, d = c + (d1 - d0) / m - 0.06; g.quad(CELLS, V(at(e, a, -c), y), V(at(e, b, -c), y), V(at(e, b, -d), y), V(at(e, a, -d), y), UP); } },
  };
  return T;
}

/* ---------- Västergatan, north of the tracks ---------- */
const A0 = [-427, 1460], A = from(A0), STEP = 21; // the eastern part stands 1.4 m higher, from STEP metres past the corner
const [AW, AK, AE, AE1, AE2, AN, AY, AX, AX1, AX2] = A([-462.1, 1457.6], [-426.9, 1477.7], [-377.2, 1443.1], [-380.7, 1438.2], [-378.6, 1436.6], [-383.1, 1430.4], [-428, 1461.4], [-457.8, 1443.9], [-461.6, 1450.3], [-458.9, 1452]);
const DRIVE = edge(AW, AK), TRACKS = edge(AK, AE), GARDEN = edge(AN, AY), CUT = at(TRACKS, STEP), CUT2 = (() => { const { a, n } = GARDEN, d = (CUT[0] - a[0]) * n[0] + (CUT[1] - a[1]) * n[1]; const k = d / (TRACKS.n[0] * n[0] + TRACKS.n[1] * n[1]); return [CUT[0] - TRACKS.n[0] * k, CUT[1] - TRACKS.n[1] * k]; })();
const H = 2.75, LOW = 18.9, OPEN = [4.6, 13]; // LOW: the lowest floor in the western part; OPEN: how far the ground floor stands back round the corner, on both sides

function overTracks(p, f, drop) {
  const T = tools(p, f), g = f.fine ?? f, { pane, stack, courses } = T;
  const rows = (y) => { // courses from the concrete up to the roof, over the lowest floor at y
    const out = [[-drop, y, CONCRETE]];
    for (const k of [0, 1]) { const b = y + k * H; out.push([b, b + 0.95, BROWN], [b + 0.95, b + 1.45, YELLOW], [b + 1.45, b + 1.7, BROWN], [b + 1.7, b + (k ? 2.25 : 2.4), YELLOW]); if (!k) out.push([b + 2.4, b + H, BROWN]); }
    out.push([y + 2 * H - 0.5, y + 2 * H, WHITE]);
    for (let k = 2; k < 7; k++) { const b = y + k * H; if (k === 2) out.push([b, b + 0.8, BROWN]); else out.push([b, b + 0.58, YELLOW], [b + 0.58, b + 0.8, BROWN]); out.push([b + 0.8, b + 2.3, YELLOW], [b + 2.3, b + 2.52, BROWN], [b + 2.52, b + H, YELLOW]); }
    out.push([y + 7 * H, y + 7 * H + 0.5, CAP]); return out;
  };
  const WEST = rows(LOW), EAST = rows(LOW + 1.4), over = (r, y) => r.filter((q) => q[1] > y + 0.01).map((q) => [Math.max(q[0], y), q[1], q[2]]);
  const ups = (y) => [2, 3, 4, 5, 6].map((k) => y + k * H), HIGH = LOW + 1.4, second = LOW + H;
  courses(DRIVE, WEST, 0, DRIVE.len - OPEN[0]); courses(DRIVE, over(WEST, second), DRIVE.len - OPEN[0]);
  courses(TRACKS, over(WEST, second), 0, OPEN[1]); courses(TRACKS, WEST, OPEN[1], STEP); courses(TRACKS, EAST, STEP);
  const north = edge(CUT2, AY), east = [edge(AE, AE1), edge(AE1, AE2), edge(AE2, AN), edge(AN, CUT2)], west = [north, edge(AY, AX), edge(AX, AX1), edge(AX1, AX2), edge(AX2, AW)];
  for (const e of west) courses(e, WEST); for (const e of east) courses(e, EAST);
  f.quad(CAP, V(CUT, LOW + 7 * H), V(CUT2, LOW + 7 * H), V(CUT2, HIGH + 7 * H + 0.5), V(CUT, HIGH + 7 * H + 0.5), [-TRACKS.b[0] + TRACKS.a[0], 0, -TRACKS.b[1] + TRACKS.a[1]]);

  // To the tracks: two closed floors with rows of windows, above them stacks of double balconies and a pipe between every two.
  const row = (e, y, t, n) => { for (const k of [0, 1]) pane(e, t, y + k * H + 1, n * 0.72, 1.4, n); };
  const upper = (e, y, t, n) => { for (const b of ups(y)) pane(e, t, b + 0.85, n > 2 ? 2.2 : n > 1 ? 1.5 : 0.7, 1.45, n > 2 ? 3 : n); };
  for (const [t, y] of [[16, LOW], [31, HIGH], [46, HIGH]]) stack(TRACKS, t, 6.8, ups(y)); stack(TRACKS, 58.8, 3, ups(HIGH));
  for (const [t, n] of [[14.3, 1], [17.2, 3]]) row(TRACKS, LOW, t, n);
  for (const t of [21.4, 36.4]) for (const [d, n] of [[2.4, 4], [5.4, 2], [7.7, 2], [11.8, 3], [13.8, 1]]) row(TRACKS, HIGH, t + d, n); for (const [t, n] of [[53, 4], [56, 2], [58.8, 2]]) row(TRACKS, HIGH, t, n);
  for (const [t, n] of [[1.9, 3], [4.6, 1], [7, 2], [10, 2]]) { upper(TRACKS, LOW, t, n); pane(TRACKS, t, second + 1, n * 0.72, 1.4, n); } upper(TRACKS, LOW, 20.2, 1);
  for (const t of [16, 31]) for (const [d, n] of [[6.5, 1], [9.7, 3]]) if (t + d > STEP + 1) upper(TRACKS, HIGH, t + d, n); for (const t of [31, 46]) upper(TRACKS, HIGH, t + 4.5, 2); upper(TRACKS, HIGH, 55.4, 3); upper(TRACKS, HIGH, 52.6, 1);
  for (const [t, y] of [[STEP - 0.25, LOW], [36.55, HIGH], [51.4, HIGH]]) T.pipe(TRACKS, t, p.ground(...at(TRACKS, t, 0.2)), y + 7 * H);

  // Along the drive.
  const L = DRIVE.len; stack(DRIVE, L - 6.8, 3.2, ups(LOW), { inset: true }); stack(DRIVE, L - 12.3, 4.6, ups(LOW)); stack(DRIVE, L - 25.7, 7.2, ups(LOW)); stack(DRIVE, L - 37.3, 3, ups(LOW));
  for (const d of [1.4, 3.3]) { upper(DRIVE, LOW, L - d, 1); pane(DRIVE, L - d, second + 1, 0.75, 1.4); }
  for (const [d, n] of [[16.4, 2], [18.4, 1], [20.4, 1], [31.2, 2], [33.6, 1]]) upper(DRIVE, LOW, L - d, n);
  for (const [d, n] of [[7, 3], [10.5, 2], [13.2, 2], [17, 4], [21, 2], [24, 2], [28, 3], [32, 2], [36.5, 3]]) row(DRIVE, LOW, L - d, n);

  // Ends and the garden, where only the upper floors stand clear of the ground.
  for (const [e, y] of [[east[0], HIGH], [east[2], HIGH], [west[1], LOW], [west[4], LOW]]) { if (e !== west[1]) upper(e, y, e.len / 2, 2); row(e, y, e.len / 2, 2); }
  for (const [e, y] of [[east[3], HIGH], [north, LOW], [west[1], LOW]]) { const n = Math.floor(e.len / 3.6); if (n > 2) for (let i = 0; i < n - (e === north ? 1 : 0); i++) upper(e, y, ((i + 0.5) * e.len) / n, i % 4 === 1 ? 1 : i % 4 === 3 ? 3 : 2); }

  { // The entrance from the garden, in the inner corner: the aerial photo of 2025 shows the path to it, not the door, which is made like the one in the open corner.
    const t = north.len - 1.9, y = Math.max(...[-1, 0, 1].map((u) => p.ground(...at(north, t + u, 0.3)))) + 0.04;
    f.window(...at(north, t), ...north.n, y, 1.9, 2.2, { frame: RED, fw: 0.12, out: 0.06, bars: [1, 1], bar: RED, thick: 0.07, lit: 1, depth: 0.12 }); f.block(...at(north, t), ...north.n, 2.5, y + 2.35, y + 2.5, 1.1, CAP);
    for (const b of ups(LOW)) if (b + 0.85 > y + 2.6) pane(north, t, b + 0.85, 1.5, 1.45, 2);
  }

  // The open corner: the ground floor stands back behind square posts of plain concrete, with the red entrance in it.
  {
    const d = 2.2, m = d / (1 + DRIVE.n[0] * TRACKS.n[0] + DRIVE.n[1] * TRACKS.n[1]), I = [AK[0] - (DRIVE.n[0] + TRACKS.n[0]) * m, AK[1] - (DRIVE.n[1] + TRACKS.n[1]) * m];
    const a = at(DRIVE, L - OPEN[0]), a1 = at(DRIVE, L - OPEN[0], -d), b = at(TRACKS, OPEN[1]), b1 = at(TRACKS, OPEN[1], -d), door = edge(a1, I), wall = edge(I, b1), base = over(WEST, -drop).filter((q) => q[0] < second - 0.01).map((q) => [q[0], Math.min(q[1], second), q[2]]);
    for (const e of [edge(a, a1), door, wall, edge(b1, b)]) courses(e, base);
    for (const q of [[a, a1, I, AK], [AK, I, b1, b]]) f.quad(SOFFIT, ...q.map((v) => V(v, second)), [0, -1, 0]);
    for (const [e, t] of [[TRACKS, 0], [DRIVE, L - OPEN[0] + 0.3], [TRACKS, 4.4], [TRACKS, 8.7]]) { const [x, z] = at(e, t, -0.32), c = t ? e : { n: TRACKS.n }, u = [c.n[1], -c.n[0]], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [x + (u[0] * i + c.n[0] * k) * 0.24, z + (u[1] * i + c.n[1] * k) * 0.24]); f.walls(q, p.ground(x, z) - 0.6, second, CONCRETE); }
    const t = door.len / 2, y = Math.max(p.ground(...at(door, t - 1, 0.2)), p.ground(...at(door, t + 1, 0.2))) + 0.04;
    f.window(...at(door, t), ...door.n, y, 2.4, second - y - 0.15, { frame: RED, fw: 0.12, out: 0.06, bars: [2, 2], bar: RED, thick: 0.07, lit: 1, depth: 0.12 }); g.block(...at(door, t), ...door.n, 2.5, y + 2.15, y + 2.5, 0.06, RED);
    for (const [s, n] of [[2.2, 2], [4.4, 1], [6.8, 3], [9.8, 2]]) if (s < wall.len - 1) pane(wall, s, LOW + 1, n * 0.72, 1.4, n);
  }

  // Terraces, the storey behind them, solar cells.
  const y1 = LOW + 7 * H, y2 = HIGH + 7 * H; T.deck([AW, AK, CUT, CUT2, AY, AX, AX1, AX2], y1, 0.5); T.deck([CUT, AE, AE1, AE2, AN, CUT2], y2, 0.5);
  const [i0, i1, i2, i3, i4, i5] = A([-458.8, 1455.3], [-428, 1473.3], [-409.9, 1460.9], [-414.8, 1453.6], [-429.2, 1462.9], [-454.5, 1448.2]), [j1, j2] = A([-381.8, 1441.5], [-386.3, 1434.9]);
  T.attic([i0, i1, i2, i3, i4, i5], y1, 40.9, ATTIC, SHEET, 2); T.attic([i2, j1, j2, i3], y2, 42.4, ATTIC, SHEET, 3); // blank: where they meet
  T.cells(edge(i0, i1), 2, 17, 1, 4.2, 40.95); T.cells(edge(i0, i1), 18, 34, 1, 4.2, 40.95); T.cells(edge(i2, j1), 2, 14, 1, 4.2, 42.45); T.cells(edge(i2, j1), 15, 33, 1, 4.2, 42.45);
}

/* ---------- the arm on columns ---------- */
const B0 = [-490, 1477], B = from(B0), [B1, B2, B3, B4, B5, B6] = B([-460.2, 1485.7], [-463.8, 1492], [-465.9, 1491], [-468.9, 1496.2], [-527.6, 1459.2], [-513.2, 1453.9]);
const STREET = edge(B5, B4), FRONT = edge(B4, B3), SIDE = edge(B3, B2), INNER = edge(B2, B1), YARD = edge(B1, B6);
const BEAM = 20, FIRST = 21.4, HB = 2.78, HALL = 6.5; // the open hall under the end: its beam, the floor above, its depth

function onColumns(p, f, drop) {
  const T = tools(p, f), g = f.fine ?? f, { pane, stack, courses } = T, top = FIRST + 5 * HB, ys = [0, 1, 2, 3, 4].map((k) => FIRST + k * HB);
  const rows = (y0) => { const out = [[y0, FIRST, y0 < BEAM ? TAN : WHITE]]; for (const y of ys) out.push([y, y + 0.55, TAN], [y + 0.55, y + 0.75, DARK], [y + 0.75, y + 1.45, TAN], [y + 1.45, y + 1.65, DARK], [y + 1.65, y + HB, TAN]); out.push([top, 35.8, CAP]); return out; };
  const S = STREET.len; courses(STREET, rows(-drop), 0, S - HALL); courses(STREET, rows(BEAM), S - HALL); courses(FRONT, rows(BEAM)); courses(SIDE, rows(BEAM)); courses(INNER, rows(BEAM)); courses(YARD, rows(BEAM), 0, HALL); courses(YARD, rows(-drop), HALL);

  // The hall: columns along its edge, the way into the garage at the back.
  const s0 = at(STREET, S - HALL), y0 = at(YARD, HALL), back = edge(s0, y0); courses(back, [[-drop, BEAM, TAN]]); p.prism([s0, B4, B3, B2, B1, y0], BEAM - 0.02, BEAM + 0.02, SOFFIT, SOFFIT);
  { const t = back.len / 2, y = p.ground(...at(back, t, 0.3)) + 0.02; f.block(...at(back, t), ...back.n, 5.6, y, y + 2.7, 0.06, BLACK); f.block(...at(back, t), ...back.n, 6, y + 2.7, y + 3, 0.12, CAP); }
  for (const q of [at(FRONT, 0.4, -0.35), at(FRONT, 2.1, -0.35), at(FRONT, 3.9, -0.35), at(FRONT, 5.6, -0.35), at(STREET, S - 3.3, -0.35), at(INNER, 6.8, -0.4)]) { const y = p.ground(...q) - 0.5; p.cyl(0.24, 0.24, BEAM - y, 14, WHITE, q[0], (BEAM + y) / 2, q[1]); }

  // A square flue in tan panels on the end wall, with two steel pipes.
  { const t = 1.5, w = 2.3, d = 1.2, yb = 18.7, yt = 39.6; f.block(...at(INNER, t), ...INNER.n, w, yb, 35.8, d, PANEL);
    const r = [at(INNER, t - w / 2, -0.35), at(INNER, t + w / 2, -0.35), at(INNER, t + w / 2, d), at(INNER, t - w / 2, d)]; f.walls(r, 35.8, yt, PANEL); p.prism(p.grow(r, 0.06), yt, yt + 0.14, CAP, CAP);
    for (let y = yb + 1.5; y < yt - 0.5; y += 1.45) g.block(...at(INNER, t), ...INNER.n, w + 0.03, y, y + 0.04, d + 0.015, SEAM); g.block(...at(INNER, t), ...INNER.n, 0.04, yb, yt, d + 0.015, SEAM);
    for (const s of [-0.55, 0.55]) { const [x, z] = at(INNER, t + s, 0.5); p.cyl(0.36, 0.36, 1, 14, STEEL, x, yt + 0.6, z); p.cyl(0.25, 0.36, 1.1, 14, STEEL, x, yt + 1.65, z); } }

  // Windows and balconies.
  const win = (e, t, n) => { for (const y of ys) pane(e, t, y + 0.8, n > 2 ? 2.2 : n > 1 ? 1.5 : 0.75, 1.4, n); };
  win(FRONT, 1.5, 1); win(FRONT, 4.3, 2); win(INNER, 5.6, 2);
  for (const d of [8, 19, 46, 58]) stack(STREET, S - d, 3.4, ys); for (const [d, n] of [[1.6, 1], [4, 2], [11.5, 2], [14, 1], [16, 1], [22.5, 2], [25, 2], [28, 3], [31.5, 2], [34, 1], [36.5, 2], [39.5, 3], [42.5, 1], [49.5, 2], [52, 1], [54.5, 1], [61.8, 2], [66, 2]]) if (d < S - 1) win(STREET, S - d, n);
  { const n = Math.floor(YARD.len / 3.6); for (let i = 0; i < n; i++) win(YARD, ((i + 0.5) * YARD.len) / n, i % 4 === 1 ? 1 : i % 4 === 3 ? 3 : 2); }
  // Along Brunnsgatan the ground floor is shops under a canopy, then plain windows.
  for (let i = 0; i < 4; i++) f.window(...at(STREET, S - HALL - 2 - i * 2.9), ...STREET.n, p.ground(...at(STREET, S - HALL - 2 - i * 2.9, 0.3)) + 0.45, 2.6, 2.5, { frame: FRAME, fw: 0.07, out: 0.04, bars: [1, 0], bar: FRAME, thick: 0.04, lit: 1, depth: 0.15 });
  f.block(...at(STREET, S - HALL - 5.4), ...STREET.n, 13.4, 19.5, 19.7, 3.4, CAP); for (let i = 0; i < 7; i++) { const a = S - HALL - 12 + i * 1.9; f.quad(CELLS, V(at(STREET, a, 0.1), 19.72), V(at(STREET, a + 1.75, 0.1), 19.72), V(at(STREET, a + 1.75, 3.35), 19.72), V(at(STREET, a, 3.35), 19.72), UP); }
  for (const t of [4, 9, 14, 19, 24, 29, 34, 39]) if (t < S - HALL - 13) { const y = p.ground(...at(STREET, t, 0.3)); pane(STREET, t, y + 1.4, 1.8, 1.4, 2); }

  T.deck([B1, B2, B3, B4, B5, B6], 35.4, 0.4);
  const ring = B([-467.2, 1483], [-471.3, 1490.2], [-524, 1459], [-514.5, 1454.9]).reverse(); T.attic(ring, 35.4, 38.6, ATTIC, SHEET);
  const e = loop(ring).find((q) => q.len > 40 && q.n[1] > 0); T.cells(e, 14, 34, 1, 4, 38.65); T.cells(e, 36, 55, 1, 4, 38.65);
}

/* ---------- the arm over the shops ---------- */
const C0 = [-515, 1530], C = from(C0), [CA, CB, CC, CD, CE, CF, CG, CH] = C([-531.55, 1506.6], [-495, 1528.2], [-494.1, 1532], [-516.6, 1570.2], [-519.4, 1570.9], [-530.1, 1564.2], [-511, 1530.3], [-536.7, 1515.4]);
const [S1, S2, S3, S4, S5] = C([-541.1, 1495.4], [-494.1, 1522.7], [-493.4, 1525], [-495, 1528.2], [-542, 1500.4]);
const NORTH = edge(CB, CA), CORNER = edge(CC, CB), LONG = edge(CD, CC), SHOPS = edge(S2, S1), HC = 2.65, PLATE = 19.7; // PLATE: the roof of the shops, where the flats begin
const GREEN = paint('#4d5c39', 'roofing'), DOORS = [5.9, 46.3]; // DOORS: into the shops, metres along the front

function overShops(p, f, drop) {
  const T = tools(p, f), g = f.fine ?? f, { pane, stack, courses } = T, ys = [0, 1, 2, 3, 4, 5].map((k) => PLATE + k * HC), top = PLATE + 6 * HC, eave = top + 0.25;
  const ring = [CB, CA, CH, CG, CF, CE, CD, CC], E = loop(ring); for (const e of E) courses(e, [[-drop, top, PLAIN], [top, eave, CAP]]);
  const win = (e, t, n) => { for (const y of ys) pane(e, t, y + 0.85, n > 1 ? 1.5 : 0.95, 1.4, n); };
  /** A stack of balconies with a screen of dark brown boards at one side, `s`, and boards on the wall behind. */
  const shelf = (e, t, s, from = 0) => {
    const list = ys.slice(from), a = list[0] - 0.3, u = t + s * 1.62; f.block(...at(e, t), ...e.n, 3.1, a, top, 0.05, BOARD); stack(e, t, 3, list, { top: 0.9 });
    const P = (k, d, y) => V(at(e, u + k * 0.09, d), y), side = [e.n[1], 0, -e.n[0]];
    for (const k of [-1, 1]) f.quad(BOARD, P(k, 0, a), P(k, 1.65, a), P(k, 1.65, top - 1.5), P(k, 0, top), side.map((v) => v * k)); f.quad(BOARD, P(-1, 1.65, a), P(1, 1.65, a), P(1, 1.65, top - 1.5), P(-1, 1.65, top - 1.5), N3(e.n)); f.quad(BOARD, P(-1, 0, top), P(1, 0, top), P(1, 1.65, top - 1.5), P(-1, 1.65, top - 1.5), UP);
  };
  // Over the shops, from the corner; the balconies' screens stand on its side.
  for (const [t, n] of [[6.1, 2], [9.5, 1], [17.1, 1], [19.6, 2], [22.9, 1], [26.2, 2], [36, 1], [38.6, 2]]) win(NORTH, t, n); shelf(NORTH, 13.6, -1); shelf(NORTH, 31, -1);
  // Dark sheet on the cut corner, with a wide window on every floor.
  f.block(...at(CORNER, CORNER.len / 2), ...CORNER.n, CORNER.len, PLATE, top, 0.04, CAP); for (const y of ys) f.window(...at(CORNER, CORNER.len / 2, 0.04), ...CORNER.n, y + 0.75, 2.7, 1.55, { frame: FRAME, fw: 0.08, out: 0.04, bars: [2, 0], bar: FRAME, thick: 0.05, lit: 0.5, depth: 0.02 });
  // Towards the church: five stacks, two windows between.
  const L = LONG.len; for (const d of [3.2, 12, 22, 32.5, 41.5]) shelf(LONG, L - d, 1, 1); for (const [d, n] of [[6.8, 2], [8.8, 1], [15.8, 2], [18.4, 1], [25.8, 2], [28.8, 1], [36, 2], [38, 1]]) { win(LONG, L - d, n); pane(LONG, L - d, 17.6, n > 1 ? 1.5 : 0.95, 1.1, n); }
  // Yard and south end.
  for (const e of [E[2], E[3], E[4], E[5]]) { const n = Math.floor(e.len / 3.3); if (e.len > 6) for (let i = 0; i < n; i++) win(e, ((i + 0.5) * e.len) / n, 1 + (i % 2)); }
  for (const [e, t] of [[E[2], E[2].len / 2], [E[3], E[3].len * 0.3], [E[3], E[3].len * 0.75]]) { const y = Math.max(p.ground(...at(e, t - 0.7, 0.3)), p.ground(...at(e, t + 0.7, 0.3))) + 0.04; if (y + 2.2 < PLATE + 0.8) f.window(...at(e, t), ...e.n, y, 1.3, 2.15, { frame: FRAME, fw: 0.1, out: 0.05, bars: [1, 0], glass: FRAME, bar: FRAME, door: true, panes: true, depth: 0.14 }); }

  // Roofs: a flat one with a low raised part over the shops' wing; behind terraces on the arm a pale yellow storey, mostly glass, under a low hipped roof.
  T.deck(ring, top, 0.25); { const w = (t, d) => at(NORTH, t, -d); p.prism([w(17.8, 3.2), w(40.5, 3.2), w(40.5, 8.6), w(17.8, 8.6)], top, top + 0.9, CAP, DECK); }
  const U = [-0.5075, 0.8617], Q = (u, v) => [CC[0] + U[0] * u - U[1] * v, CC[1] + U[1] * u + U[0] * v], box = (u0, u1, v0, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
  const walls = box(-2.1, 43.6, 2, 14), edgeOf = box(-2.8, 44.3, 1.2, 14.8), ridge = [Q(4, 8), Q(37.5, 8)], y0 = top + 2.6, y1 = y0 + 1.7;
  f.walls(walls, top, y0, CREAM); for (const e of loop([...walls].reverse())) { const n = Math.round(e.len / 3.4); for (let i = 0; i < n; i++) pane(e, ((i + 0.5) * e.len) / n, top + 0.75, i % 3 === 2 ? 1.4 : 2.5, 1.55, i % 3 === 2 ? 1 : 3); }
  p.prism(edgeOf, y0 - 0.16, y0, FRAME, FRAME); const [a, b, c, d] = edgeOf.map((v) => V(v, y0 + 0.01)), [r, s] = ridge.map((v) => V(v, y1));
  f.quad(ROOF, a, b, s, r, UP); f.quad(ROOF, c, d, r, s, UP); f.tri(ROOF, b, c, s, UP); f.tri(ROOF, d, a, r, UP);
  for (const [u, v, h, w] of [[8, 7, 1.1, 0.35], [14, 9.4, 0.9, 0.25], [20, 7.4, 1.2, 0.4], [28, 9, 1, 0.3], [35, 7.2, 1.1, 0.35]]) { const [x, z] = Q(u, v); p.cyl(w, w, h + 0.6, 10, PIPE, x, y1 - 0.3 + h / 2, z); }

  // The shops: yellow brick over an open front, awnings of dark blue cloth in two groups, the way into the garage between them.
  const K = SHOPS.len, coping = PLATE + 0.55; for (const e of [edge(S3, S2), SHOPS, edge(S1, S5), edge(S4, S3)]) courses(e, [[-drop - 1.5, coping, PLAIN]]); // the street is lower here than round the flats, which `drop` is measured at
  T.deck([S1, S2, S3, S4, S5], PLATE - 0.04, 0.59);
  const HEAD = 17.9, glass = (t, w, n) => { const y = Math.max(...[-w / 2, w / 2].map((u) => p.ground(...at(SHOPS, t + u, 0.3)))) + 0.25; f.window(...at(SHOPS, t), ...SHOPS.n, y, w, HEAD - y, { frame: FRAME, fw: 0.08, out: 0.03, bars: [n, 0], bar: FRAME, thick: 0.04, lit: 1, depth: 0.2 }); };
  const awning = (t0, t1) => { for (let i = 0, n = Math.round((t1 - t0) / 2.9); i < n; i++) { const a = t0 + (i * (t1 - t0)) / n + 0.05, b = t0 + ((i + 1) * (t1 - t0)) / n - 0.05, P = (t, d, y) => V(at(SHOPS, t, d), y), o = 1.5, lo = HEAD - 0.62, hi = HEAD + 0.28;
    f.quad(NAVY, P(a, 0.02, hi), P(b, 0.02, hi), P(b, o, lo), P(a, o, lo), [SHOPS.n[0], 1.6, SHOPS.n[1]]); f.quad(NAVY, P(a, 0.02, hi - 0.03), P(b, 0.02, hi - 0.03), P(b, o, lo - 0.03), P(a, o, lo - 0.03), [-SHOPS.n[0], -1.6, -SHOPS.n[1]]); f.quad(NAVY, P(a, o, lo - 0.24), P(b, o, lo - 0.24), P(b, o, lo), P(a, o, lo), N3(SHOPS.n)); f.quad(NAVY, P(a, o - 0.01, lo - 0.24), P(b, o - 0.01, lo - 0.24), P(b, o - 0.01, lo), P(a, o - 0.01, lo), N3(SHOPS.n.map((v) => -v))); } };
  for (const [t, w] of [[3, 2.6], [8.8, 2.6], [11.7, 2.6], [39, 3.4], [42.6, 3.4], [50, 3.4]]) glass(t, w, 1); awning(1.6, 13.1); awning(37.2, 51.8);
  for (const t of DOORS) { const y = Math.max(...[-0.8, 0, 0.8].map((u) => p.ground(...at(SHOPS, t + u, 0.3)))) + 0.03; f.window(...at(SHOPS, t), ...SHOPS.n, y, 1.9, 2.25, { frame: FRAME, fw: 0.08, out: 0.03, bars: [1, 0], glass: FRAME, bar: FRAME, door: true, panes: true, depth: 0.2 }); }
  { const t = 26, y = p.ground(...at(SHOPS, t, 0.3)); f.block(...at(SHOPS, t), ...SHOPS.n, 4.6, y, y + 2.75, 0.05, BOARD); for (let i = -2; i <= 2; i++) g.block(...at(SHOPS, t + i * 0.9), ...SHOPS.n, 0.05, y, y + 2.75, 0.07, FRAME); f.block(...at(SHOPS, 21.5), ...SHOPS.n, 14, HEAD, HEAD + 0.25, 1.1, CAP); }
  f.block(...at(SHOPS, 44), ...SHOPS.n, 13, PLATE - 0.15, PLATE + 1.1, 0.08, BOARD); f.quad(BOARD, V(at(SHOPS, 37.5, 0), coping), V(at(SHOPS, 50.5, 0), coping), V(at(SHOPS, 50.5, 0), PLATE + 1.1), V(at(SHOPS, 37.5, 0), PLATE + 1.1), N3(SHOPS.n.map((v) => -v)));
  for (let i = 0; i < 17; i++) { const t = 2.5 + i * 2.05; if (hash01(i * 5 + 3) < 0.72) f.block(...at(SHOPS, t, -1.5), ...SHOPS.n, 1.9, PLATE, PLATE + 0.7 + hash01(i) * 0.7, 0.9, GREEN); }
}

export default [
  { name: 'Västergatan, house over the concrete wall', at: [-420, 1465], origin: A0, heading: 0, door: at(TRACKS, 2, 0.6), sea: SEA, build: overTracks },
  { name: 'Brunnsgatan, arm on white columns', at: [-490, 1476], origin: B0, heading: 0, door: at(FRONT, 3, 0.6), sea: SEA, build: onColumns },
  { name: 'Brunnsgatan, flats over the shops', at: [-513, 1548], also: [[-515, 1513.4]], origin: C0, heading: 0, door: at(SHOPS, 5.9, 0.6), sea: SEA, build: overShops, shops: [counter(SHOPS, [3, 8.8, 11.7], DOORS[0], 18.2, 20.2, true), counter(SHOPS, [39, 42.6, 50], DOORS[1], 18.2, 20.2, true)] },
];
