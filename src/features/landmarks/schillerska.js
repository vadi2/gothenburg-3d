// The old Realläroverket on Vasagatan, now an upper secondary school (Hans Hedlund, 1886; raised by a storey and given two wings towards the square in 1911 by Hans and Björner Hedlund): red-yellow brick
// with stripes of blue-grey, a grey foot, terracotta trim, red tiles. The front is read off the photographs in the city's study of the block (2012), the plan and all eaves off its base map.
// Guesses: the walls towards the yards, the sides of the front wings, the long sides of the hall. See docs/reference/schillerska.md.
// Local frame: x along the front to the east, z south, from the middle of the front. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, field, ledge, range } from './boards.js';
import { at, edges, rect } from './facade.js';
import { corbels } from './masonry.js';

const BRICK = paint('#b5906a', 'brick'), STRIPE = paint('#5d646e', 'step'), FOOT = paint('#5f646c', 'granite'), CLAY = paint('#97553c', 'step'), TILE = paint('#a4583f', 'tile'), SHEET = paint('#a9625c', 'copper'), HUNG = paint('#8a4436', 'step');
const FRAME = paint('#a9774a', 'step'), WOOD = paint('#8f8e88', 0), LEAF = paint('#6a2b26', 'wood'), RED = paint('#a5533c', 'brick'), PALE = paint('#cdbb95', 'smooth'), WHITE = paint('#d6d4cc', 0), PANE = paint('#7f949c', 'pane');
const SEA = 15.75, Y = (s) => s - SEA, TOP = Y(35.5), HIGH = Y(38.1), RIDGE = Y(43.4), PLINTH = Y(18.1);
const MAIN = rect(-22.8, 22.8, 1.2, 14.6), MID = rect(-8.75, 8.75, 0, 11.8), BACK = rect(-12.4, 12.9, 11, 20), HALL = rect(-8.8, 9.7, 18, 49);
const TALL = [rect(-31.3, -18.2, 0.5, 29.1), rect(18.7, 31.6, 0.4, 28.9)], LOW = [rect(-31, -20.1, -16, 1), rect(20.2, 31, -16.2, 1)];
// The tall wings' walls leave the outer bays of the long house free.
const NOTCH = TALL.map(([[x0, z0], , [x1, z1]], k) => (k ? [[22.8, z0], [x1, z0], [x1, z1], [x0, z1], [x0, 14.6], [22.8, 14.6]] : [[x0, z0], [-22.8, z0], [-22.8, 14.6], [x1, 14.6], [x1, z1], [x0, z1]]));
const sash = { frame: FRAME, bar: WOOD, fw: 0.14, out: 0.05, depth: 0.22, bars: [1, 2], lit: 0.3 }, round = { ...sash, arch: 0.35, frame: CLAY };
const side = (E, x, z) => E.find((e) => e.n[0] * x + e.n[1] * z > 0.99);
/** Metres along a wall of the point with this x (walls that face north or south) or z (east or west). */
const along1 = (e, v) => Math.abs(v - (Math.abs(e.n[1]) > 0.5 ? e.a[0] : e.a[1]));

/** Stripes of blue-grey brick on a wall, broken at its windows. */
function stripes(f, e, ys, h = 0.16) {
  const P = along(e), holes = f.holes(e);
  for (const y of ys) {
    let from = 0;
    for (const [m, w, y0, dy] of holes.filter(([, , a, d]) => a < y + h + 0.1 && a + d > y - 0.1).sort((a, b) => a[0] - b[0])) { if (m - w / 2 - 0.12 > from) field(f, P, STRIPE, from, m - w / 2 - 0.12, y, y + h, 0.02); from = Math.max(from, m + w / 2 + 0.12); }
    if (from < e.len) field(f, P, STRIPE, from, e.len, y, y + h, 0.02);
  }
}
const LOWER = range(5).map((i) => Y(19.1 + i * 1.05)), UPPER = range(3).map((i) => Y(25.4 + i * 1.05));

/** Three floors of windows at the points `ts` of a wall, on the third also at `high`, over a foot of grey stone and under a cornice on brackets. */
function floors(p, f, e, ts, foot, high = []) {
  const P = along(e);
  ledge(f, P, FOOT, 0, e.len, foot, PLINTH, 0.12);
  for (const t of ts) {
    if (p.ground(...at(e, t, 1)) < 0.5) f.window(...at(e, t, 0.12), ...e.n, Y(16.5), 0.8, 0.8, { ...sash, fw: 0.05, bars: [1, 0] }); // where the street climbs there is no cellar to be seen
    f.window(...at(e, t), ...e.n, Y(19.9), 1.15, 2.95, { ...round, arch: true });
    f.window(...at(e, t), ...e.n, Y(25.1), 1.15, 2.95, round);
  }
  for (const t of [...ts, ...high]) f.window(...at(e, t), ...e.n, Y(30.5), 1.15, 2.6, sash);
  stripes(f, e, [...LOWER, ...UPPER]);
  ledge(f, P, CLAY, 0, e.len, Y(24.5), Y(24.75), 0.14); ledge(f, P, CLAY, 0, e.len, Y(29.2), Y(29.4), 0.1); ledge(f, P, CLAY, 0, e.len, Y(30), Y(30.2), 0.14);
  ledge(f, P, CLAY, 0, e.len, TOP - 0.2, TOP + 0.05, 0.42); corbels(f, e, TOP - 0.2, BRICK, { pitch: 0.75, w: 0.36, h: 0.75, d: 0.3 }); ledge(f, P, CLAY, 0, e.len, Y(33.9), Y(34.1), 0.08);
}
/** The storey of 1911: tile-hung walls that lean in a little, and a wide roof window in a pale frame, `w` broad, at every point of `ts`. */
function box(f, e, ts, w, frame = WHITE, bars = 3) {
  for (const t of ts) { const m = at(e, t, -0.55); f.block(...m, ...e.n, w + 0.5, TOP + 0.1, HIGH - 0.05, 0.45, HUNG); f.window(...at(e, t, -0.1), ...e.n, TOP + 0.65, w, 1.5, { ...sash, frame, bar: frame, bars: [bars, 0], depth: 0.02, out: 0.04 }); }
}
const inset = (r, d) => { const [[x0, z0], , [x1, z1]] = r; return rect(x0 + d, x1 - d, z0 + d, z1 - d); };

function build(p, f, drop) {
  const foot = -drop, X = (e, xs) => xs.map((x) => along1(e, x));
  // The long house between its two tall wings.
  f.walls(MAIN, foot, TOP, BRICK); f.slope(MAIN, inset(MAIN, 0.6), TOP, HIGH, HUNG);
  f.hip(-25, 25, 1.4, 14.4, HIGH, RIDGE, TILE, { over: 0.55, end: 0 });
  const front = side(edges(MAIN), 0, -1), rear = side(edges(MAIN), 0, 1), bays = [10.3, 12.4, 14.5, 17.9]; // further out stand the front wings, with one more window above their eaves
  for (const s of [-1, 1]) {
    const part = { ...front, a: s < 0 ? [-22.8, 1.2] : [8.75, 1.2], b: s < 0 ? [-8.75, 1.2] : [22.8, 1.2], len: 14.05 };
    floors(p, f, part, X(part, bays.map((x) => x * s)), foot, X(part, [20 * s])); box(f, part, X(part, [10.5, 14.3, 18, 21.6].map((x) => x * s)), 2.4);
    const back = s < 0 ? { ...rear, a: [-18.2, 14.6], b: [-12.4, 14.6], len: 5.8 } : { ...rear, a: [12.9, 14.6], b: [18.7, 14.6], len: 5.8 };
    floors(p, f, back, [1.9, 3.9], foot); box(f, back, [2.9], 2.4);
  }
  // The middle: three doors under round windows, a floor of tall arches for the hall's foyer, small windows in pairs under the eaves and a steep roof with two chimneys.
  const mid = side(edges(MID), 0, -1), M = along(mid), xs = [-6.6, -3, 0, 3, 6.6], roof = Y(40), t = X(mid, xs);
  f.walls(MID, foot, roof, BRICK); ledge(f, M, FOOT, 0, mid.len, foot, PLINTH, 0.12);
  for (const x of [-3, 0, 3]) {
    f.window(x, -0.12, 0, -1, 0.15, 1.9, 4.3, { arch: true, frame: BRICK, fw: 0.45, out: 0.12, depth: 0.5, glass: LEAF, bar: LEAF, door: true, bars: [1, 2] });
    for (const [hex, r, d] of [[CLAY, 0.95, 0.05], [PANE, 0.72, 0.08]]) for (let i = 0; i < 16; i++) { const q = (k) => [x + r * Math.cos((k * Math.PI) / 8), Y(22.4) + r * Math.sin((k * Math.PI) / 8), -d]; f.tri(hex, [x, Y(22.4), -d], q(i), q(i + 1), [0, 0, -1]); }
    for (const [w, h] of [[0.04, 0.72], [0.72, 0.04]]) f.quad(WOOD, [x - w, Y(22.4) - h, -0.1], [x + w, Y(22.4) - h, -0.1], [x + w, Y(22.4) + h, -0.1], [x - w, Y(22.4) + h, -0.1], [0, 0, -1]);
  }
  for (const [i, x] of xs.entries()) {
    if (i % 4 === 0) { f.window(x, 0, 0, -1, Y(19.9), 1.15, 2.95, { ...round, arch: true }); f.window(x, -0.12, 0, -1, Y(16.5), 0.8, 0.8, { ...sash, fw: 0.05, bars: [1, 0] }); }
    f.window(x, 0, 0, -1, Y(25.1), 1.35, 2.95, round);
    f.window(x, 0, 0, -1, Y(30.5), 1.75, 4.1, { ...sash, arch: true, frame: CLAY, fw: 0.3, out: 0.1, bars: [1, 3] });
    for (const d of [-0.68, 0.68]) f.window(x + d, 0, 0, -1, Y(37.85), 0.7, 1.3, { ...sash, bars: [0, 1], fw: 0.1 });
  }
  stripes(f, mid, [...LOWER, ...UPPER]);
  for (const [a, b, d] of [[24.5, 24.75, 0.14], [29.2, 29.4, 0.1], [30, 30.2, 0.18], [36.8, 37.3, 0.34], [35.6, 35.75, 0.08]]) ledge(f, M, CLAY, 0, mid.len, Y(a), Y(b), d);
  corbels(f, mid, Y(36.8), BRICK, { pitch: 0.7, w: 0.34, h: 0.75, d: 0.26 });
  for (const x of [-8.3, -4.8, 4.8, 8.3]) ledge(f, M, BRICK, along1(mid, x) - 0.4, along1(mid, x) + 0.4, Y(30.2), Y(35.6), 0.12);
  for (const e of edges(MID).filter((q) => Math.abs(q.n[0]) > 0.9)) { const m = e.a[1] > e.b[1] ? e.len - 3.4 : 3.4; for (const d of [-0.7, 0.7]) f.window(...at(e, m + d), ...e.n, Y(38.2), 0.7, 1.2, { ...sash, bars: [0, 1], fw: 0.1 }); }
  f.hip(-8.75, 8.75, 0, 11.8, roof, Y(45.6), TILE, { over: 0.65 });
  for (const x of [-2.9, 2.9]) f.chimney(x, 5.9, Y(44.4), Y(47), 1.1, 1.3, RED);
  const lies = (hex, x, w, z0, z1, up) => { const h = (z) => roof + (z * 5.6) / 5.9 + up; f.quad(hex, [x - w, h(z0), z0], [x + w, h(z0), z0], [x + w, h(z1), z1], [x - w, h(z1), z1], [0, 1, -1]); };
  for (const x of [-3, 0, 3]) { lies(WHITE, x, 1, 0.5, 1.45, 0.08); for (const d of [-0.62, 0, 0.62]) lies(PANE, x + d, 0.27, 0.6, 1.35, 0.11); } // windows in the slope
  f.block(0, -0.12, 0, -1, 9.4, foot, 0.14, 1.5, FOOT);
  for (const x of [-23.6, 23.6]) f.chimney(x, 8, RIDGE - 0.6, Y(44.9), 1.2, 1.2, RED);

  // The tall wings, three floors and the storey of 1911 under a hipped roof; south, four small windows between corner pieces of tile.
  TALL.forEach((ring, k) => {
    const E = edges(NOTCH[k]), s = k ? 1 : -1, out = side(E, s, 0), inn = side(E, -s, 0), end = side(E, 0, 1), head = side(E, 0, -1), [[x0, z0], , [x1, z1]] = ring;
    f.walls(NOTCH[k], foot, TOP, BRICK); f.slope(NOTCH[k], p.grow(NOTCH[k], -0.6), TOP, HIGH, HUNG); f.hip(x0 + 0.2, x1 - 0.2, 1.4, z1 - 0.2, HIGH, RIDGE, TILE, { over: 0.55 });
    const south = [2.3, 4, 7.2, 8.9, 10.6, 12.3, 15.6, 17.3, 20.4, 22.1, 23.8, 25.5]; // metres from the south corner
    floors(p, f, out, south.map((m) => along1(out, z1 - m)), foot); box(f, out, [3.2, 9.8, 16.5, 23].map((m) => along1(out, z1 - m)), 2.2, PALE, 2);
    floors(p, f, end, [2.7, 4.4, end.len - 4.4, end.len - 2.7], foot);
    const yard = { ...inn, a: [k ? x0 : x1, 14.6], b: [k ? x0 : x1, z1], len: z1 - 14.6 };
    if (!k) [yard.a, yard.b] = [yard.b, yard.a];
    floors(p, f, yard, [2.6, 4.3, 7.4, 9.1, 11.9], foot); box(f, yard, [3.4, 8.2, 11.9], 1.8, PALE, 2);
    // Seen over the roofs of the front wings.
    ledge(f, along(head), CLAY, 0, head.len, TOP - 0.2, TOP + 0.05, 0.42); corbels(f, head, TOP - 0.2, BRICK, { pitch: 0.75, w: 0.36, h: 0.75, d: 0.3 });
    const P = along(end), w = 7.6, a = (end.len - w) / 2; // the pale piece with four windows
    ledge(f, P, PALE, a, a + w, TOP + 0.05, HIGH - 0.05, 0.02, -0.7);
    for (const i of range(4)) f.window(...at(end, a + 1.25 + i * 1.7, 0.02), ...end.n, TOP + 0.75, 0.85, 1.4, { ...sash, frame: PALE, bars: [0, 1], depth: 0.02 });
    f.chimney((x0 + x1) / 2 + s * 0.6, z1 - 7.5, RIDGE - 1.2, Y(45), 1.1, 1.1, RED);
  });

  // The low wings of 1911 towards the square, one and a half floors under tiles of their own.
  LOW.forEach((ring, k) => {
    const E = edges(ring), s = k ? 1 : -1, head = side(E, 0, -1), sides = [side(E, s, 0), side(E, -s, 0)], eave = Y(29.1), [[x0, z0], , [x1, z1]] = ring;
    f.walls(ring, foot, eave, BRICK);
    for (const e of [head, ...sides]) {
      const P = along(e), mids = e === head ? [3.2, 4.85, 6.5, 8.15].map((v) => v * (e.len / 11.35)) : [2.6, 4.2, 7.4, 9, 12.2, 13.8].map((m) => along1(e, z0 + m));
      ledge(f, P, FOOT, 0, e.len, foot, Y(17.7), 0.12);
      for (const m of mids) f.window(...at(e, m), ...e.n, Y(25.2), 1.05, 2.25, sash);
      const low = e === head ? (k ? [e.len / 2] : [3.2, 5.45, 7.7]) : mids;
      for (const m of low) f.window(...at(e, m), ...e.n, Y(19.7), 1.05, 3.1, { ...round, arch: true });
      stripes(f, e, [...LOWER, ...range(4).map((i) => Y(24.35 + i * 1.05))]);
      ledge(f, P, CLAY, 0, e.len, Y(24), Y(24.2), 0.1); ledge(f, P, CLAY, 0, e.len, eave - 0.3, eave, 0.3); ledge(f, P, CLAY, 0, e.len, Y(28), Y(28.15), 0.06);
    }
    f.hip(x0 + (k ? 0 : 0.24), x1, z0, z1 + 5, eave, Y(33.7), TILE, { over: 0.5 });
    f.chimney((x0 + x1) / 2, -9, Y(33), Y(35.2), 1.1, 1.1, RED);
  });

  // The stairs behind the middle, and the hall that reaches the street in the south.
  f.walls(BACK, foot, Y(37.6), BRICK); f.band(BACK, Y(37.3), Y(37.6), 0.25, CLAY); f.hip(-12.4, 12.9, 11, 20, Y(37.6), Y(39.4), SHEET, { over: 0.3 });
  for (const e of edges(BACK)) if (Math.abs(e.n[0]) > 0.9) for (const [y, h] of [[19.9, 2.95], [25.1, 2.95], [30.5, 2.6]]) f.window(...at(e, along1(e, 17.4)), ...e.n, Y(y), 1.5, h, round);
  const eave = Y(34.3), hall = edges(HALL);
  f.walls(HALL, foot, eave, BRICK); f.hip(HALL[0][0], HALL[1][0], 12, 49, eave, Y(38.6), SHEET, { over: 0.45 });
  for (const e of hall.filter((q) => q.n[1] > -0.5)) {
    const P = along(e), n = e.n[1] > 0.5 ? 3 : 6, free = e.n[1] > 0.5 ? e.len : 26.5, z = (i) => (e.n[1] > 0.5 ? ((i + 0.5) * free) / n : along1(e, 49 - ((i + 0.5) * free) / n));
    ledge(f, P, FOOT, 0, e.len, foot, Y(18.6), 0.12);
    for (const i of range(n)) for (const d of [-0.85, 0.85]) f.window(...at(e, z(i) + d), ...e.n, Y(20.4), 1.1, 2.6, round);
    for (const i of range(n)) f.window(...at(e, z(i)), ...e.n, Y(26), 2.1, 5.9, { ...sash, arch: true, frame: CLAY, fw: 0.3, out: 0.1, bars: [2, 4] });
    stripes(f, e, LOWER.slice(1));
    for (const [a, b, d] of [[24.5, 24.75, 0.14], [25.5, 25.7, 0.1]]) ledge(f, P, CLAY, 0, e.len, Y(a), Y(b), d);
    ledge(f, P, CLAY, 0, e.len, eave - 0.25, eave + 0.03, 0.35); corbels(f, e, eave - 0.25, BRICK, { pitch: 0.75, w: 0.36, h: 0.7, d: 0.26 });
    for (const i of range(n + 1)) { const m = e.n[1] > 0.5 ? (i * free) / n : along1(e, 49 - (i * free) / n), c = Math.min(e.len - 0.45, Math.max(0.45, m)); ledge(f, P, BRICK, c - 0.45, c + 0.45, Y(18.6), eave - 0.95, 0.16); }
  }
  for (const z of [24, 29, 34, 39]) f.chimney(0.45, z, Y(38.2), Y(39.5), 0.7, 0.7, SHEET);

  // Walls round the two yards, striped grey brick under a coping of tiles.
  for (const run of YARDS) for (let i = 1; i < run.length; i++) {
    const [a, b] = [run[i - 1], run[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], top = Y(19.9);
    for (const s of [-1, 1]) {
      const e = s > 0 ? { a, b, len, n } : { a: b, b: a, len, n: n.map((v) => -v) }, P = along(e);
      field(f, P, FOOT, -0.2, len + 0.2, foot, top, 0.2);
      for (const h of [17.6, 18.2, 18.8, 19.4]) field(f, P, STRIPE, -0.2, len + 0.2, Y(h), Y(h) + 0.1, 0.22);
      f.quad(TILE, P(-0.35, top, 0.35), P(len + 0.35, top, 0.35), P(len + 0.35, top + 0.3, 0), P(-0.35, top + 0.3, 0), [e.n[0], 1.4, e.n[1]]); field(f, P, TILE, -0.35, len + 0.35, top - 0.1, top, 0.35);
    }
  }
}
const YARDS = [[[-31.1, 29.1], [-31.1, 48.6], [-8.8, 48.6]], [[31.4, 28.9], [31.4, 44.3], [28.6, 47.9], [9.7, 47.9]]];
const fence = YARDS.flatMap((run) => run.slice(1).map((b, i) => { const a = run[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(0.2 * (b[1] - a[1])) / l, (-0.2 * (b[0] - a[0])) / l]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; }));

export default [{ name: 'Schillerska', at: [95, 1106], gone: [[62, 1090]], open: true, unplanted: true, tall: 19, solids: [MAIN, MID, BACK, HALL, ...TALL, ...LOW], origin: [88.9, 1089.5], heading: 16.2, sea: SEA - 0.15, door: [0, -2], hall: true, fences: fence, build }];
