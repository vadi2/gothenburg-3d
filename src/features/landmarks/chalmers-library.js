// Chalmers' library of 1960, after a photo from the path in front of it and the text in the city museum's book on the modern city: three parts in
// yellow brick, one for each use. A plain wing of offices with windows close together, a glazed hall with a reading room between white posts,
// and behind them a closed tower for the books with a white storey set back under a roof that falls inwards.
// The offices' southern end follows a photo of the house's owner, the solar panels and the lights in the hall's roof the city's aerial photo of 2025.
// The plan is the map's; heights are measured in the photo (the camera's place follows from the plan). Guesses: the west and north sides, the
// east side of the reading room, and the extension in the north, which is only seen from the air.
import { paint } from '../../core/landmark-kit.js';
import { LIT, ROOM as INSIDE, edges, lid, wall } from './facade.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#a08c64', 'brick'), WHITE = paint('#dcdbd4', 0), RENDER = paint('#d3d2cb', 'trim'), BLACK = paint('#37322f', 0), RIB = paint('#46403c', 0), IRON = paint('#25282a', 0), STEEL = paint('#9a9ea0', 0), PANEL = paint('#262c35', 0);
const FELT = paint('#55595b', 'roofing'), EDGE = paint('#3a3f40', 0), COPPER = paint('#8aa595', 'copper'), PALE = paint('#a9bdb0', 'copper'), SOFFIT = paint('#c4c3bc', 0);

const O = [698.7, 1916.5], HEADING = 25.23; // the south corner of the offices; +x along the front of the hall, +z towards the path
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const WING = box(0, 15.2, -48, 0), LINK = box(15.2, 33, -45.3, -26.7), ROOM = box(33, 51.5, -45.3, -26.7), TOWER = box(15.4, 33, -66.6, -45.3);
const STAIRS = [[5.3, -47.8], [15.4, -47.8], [15.4, -66.6], [10.4, -66.6], [10.4, -62], [5.6, -62]], NORTH = [[15.5, -66.6], [37, -66.6], [37, -91.2], [28.1, -91.2], [28.1, -93.6], [14.5, -93.6]];

export default [{ name: 'Chalmers library', at: [692, 1853], origin: O, heading: HEADING, door: [27.5, -25], build: library }];

const at = (e, t, out = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * out, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * out];
const centre = (r) => r.reduce(([x, z], v) => [x + v[0] / r.length, z + v[1] / r.length], [0, 0]);
/** A flat roof with an edge of sheet that hangs out over the wall. */
const roof = (f, ring, y, out, hex, top = FELT, h = 0.24) => { lid(f, ring, centre(ring), y + h, top); f.band(ring, y, y + h, out, hex); };

function library(p, f, drop) {
  const foot = -drop - 0.5;
  /** Windows in white frames, about two metres apart; left out where the hill or a lower part of the house covers them. */
  const rows = (e, floors, { step = 2.09, w = 1.22, h = 1.75, over = () => -9 } = {}) => {
    const n = Math.floor((e.len - 0.8) / step);
    for (let i = 0; i < n; i++) {
      const [x, z] = at(e, e.len / 2 + (i - (n - 1) / 2) * step), low = Math.max(p.ground(x + e.n[0], z + e.n[1]), over(x, z));
      for (const y of floors) if (y > low + 0.15) f.window(x, z, ...e.n, y, w, h, { frame: WHITE, fw: 0.1, out: 0.05, bars: [0, 0], depth: 0.1, lit: 0.35 });
    }
  };

  offices(p, f, foot, rows);
  hall(p, f, foot);
  readingRoom(f, foot);
  books(f, foot);

  // ---- the stairs west of the tower, and the extension
  for (const e of edges(STAIRS)) wall(f, e, foot, 6.3, BRICK);
  roof(f, STAIRS, 6.3, 0.12, EDGE);
  { const [x, z] = [5.4, -55], y = p.ground(x - 1, z); f.window(x, z, -1, 0, y + 0.05, 2.6, 2.5, { frame: IRON, fw: 0.08, out: 0.05, bars: [2, 1], bar: IRON, glass: LIT, depth: 0.3 }); }
  edges(NORTH).forEach((e, i) => { wall(f, e, foot, 7.8, BRICK); if (i && e.len > 8) rows(e, [1.65, 4.85], { step: 2.4, w: 1.4 }); });
  roof(f, NORTH, 7.8, 0.3, PALE, PALE);
}

/** Two floors over a basement that lies in the hill, under a thin dark eave. */
function offices(p, f, foot, rows) {
  const TOP = 7.6, [back, east, , west] = edges(WING);
  for (const e of edges(WING)) wall(f, e, foot, TOP, BRICK);
  rows(east, [1.55, 4.75], { over: (x, z) => (z < -26.7 ? 3.6 : -9) });
  rows(west, [1.55, 4.75]);
  southEnd(p, f);
  roof(f, WING, TOP, 0.55, EDGE);
  for (const [x, z, a, b] of [[7.6, -36, 4.2, 3], [6, -12, 1.6, 1.6]]) for (const e of edges(box(x - a / 2, x + a / 2, z - b / 2, z + b / 2))) { wall(f, e, TOP, TOP + 1.7, EDGE); lid(f, box(x - a / 2, x + a / 2, z - b / 2, z + b / 2), [x, z], TOP + 1.7, FELT); }
  for (let z = -25; z < -2; z += 1.75) for (const [x0, x1] of z > -14 && z < -10 ? [[1.6, 4.6], [7.4, 13.4]] : [[1.6, 13.4]]) { // rows of solar panels that lean to the south
    const y = TOP + 0.34; f.quad(PANEL, [x0, y, z + 1], [x1, y, z + 1], [x1, y + 0.24, z], [x0, y + 0.24, z], [0, 1, 0.24]); f.quad(EDGE, [x0, y - 0.1, z], [x1, y - 0.1, z], [x1, y + 0.24, z], [x0, y + 0.24, z], [0, 0, -1]);
  }
}

/** The way in at the southern end: a glass door under a white beam, and above each other a broad window (lower than in the photo: the ground is higher here), a tall one with a balcony and a casement, with a ladder down from the roof. */
function southEnd(p, f) {
  const zero = p.ground(11, 0.6), X = 7.5, white = { frame: WHITE, fw: 0.1, out: 0.05, bar: WHITE, depth: 0.1, lit: 0.5 }, put = (x, y, w, h, o) => f.window(x, 0, 0, 1, y, w, h, { ...white, ...o });
  put(X, 5.2, 1.7, 1.75, { bars: [1, 0] }); put(X, 1.15, 1.9, 3.05, { bars: [1, 1] }); put(X, zero + 0.35, 2.1, 0.45 - zero, { bars: [2, 0] });
  put(10.05, zero + 0.06, 1.1, 2.35, { frame: STEEL, bars: [0, 0], glass: INSIDE }); put(11.95, zero + 0.06, 2.4, 2.35, { frame: STEEL, bars: [0, 0], glass: INSIDE });
  f.block(10.5, 0.02, 0, 1, 0.04, zero + 0.9, zero + 1.5, 0.12, STEEL); f.block(11.3, 0, 0, 1, 4.1, zero + 2.5, zero + 2.9, 0.22, WHITE);
  const D = 1.15, A = 2.6, B = 8.7, Y = 1.05; // the balcony: from, to, its floor
  f.block((A + B) / 2, 0, 0, 1, B - A, Y - 0.14, Y, D, SOFFIT); f.block((A + B) / 2, D - 0.04, 0, 1, B - A, Y + 0.98, Y + 1.03, 0.05, WHITE);
  for (let x = A; x <= B + 0.01; x += (B - A) / 48) f.block(x, D - 0.03, 0, 1, 0.022, Y, Y + 1, 0.03, WHITE);
  for (const x of [A, B]) for (let z = 0.1; z < D; z += 0.15) f.block(x, z, 0, 1, 0.022, Y, Y + 1, 0.022, WHITE);
  for (const x of [A + 0.3, B - 0.3]) p.limb([x, zero - 0.2, D - 0.15], [x, Y - 0.1, D - 0.15], 0.05, 0.05, STEEL, 6);
  // The ladder from the balcony to the roof, in a cage above a man's height; a grating under the casement.
  for (const x of [4.75, 5.25]) p.limb([x, Y, 0.22], [x, 7.5, 0.22], 0.025, 0.025, WHITE, 5);
  for (let y = Y + 0.3; y < 7.4; y += 0.3) f.block(5, 0.21, 0, 1, 0.5, y, y + 0.03, 0.03, WHITE);
  const hoop = [[4.75, 0.22], [4.6, 0.55], [4.75, 0.88], [5.25, 0.88], [5.4, 0.55], [5.25, 0.22]];
  for (let y = Y + 2.3; y < 7.3; y += 0.8) hoop.slice(1).forEach((b, i) => p.limb([hoop[i][0], y, hoop[i][1]], [b[0], y, b[1]], 0.02, 0.02, WHITE, 4));
  for (const [x, z] of hoop.slice(1, 5)) p.limb([x, Y + 2.3, z], [x, 7.2, z], 0.015, 0.015, WHITE, 4);
  f.block(6.75, 0, 0, 1, 2.6, 5, 5.08, 0.8, STEEL);
  for (const [word, y] of [['CHALMERS', 3.5], ['BIBLIOTEK', 2.45]]) capitals(f, (u, v, d) => [11.9 + u, y + v, 0.12 + d], word, 0.085, 0.05, WHITE);
}

/** One floor of glass between white posts, a green edge of copper, and the entrance beside a white wall. */
function hall(p, f, foot) {
  const H = 3.35, [back, , front] = edges(LINK), IN = 0.9;
  const e = { ...front, a: [15.2, -26.7 - IN], b: [33, -26.7 - IN] }, u = (x) => [x, -26.7 - IN];
  wall(f, back, foot, H, BRICK);
  wall(f, e, foot, 0.35, IRON); wall(f, e, 0.35, H, LIT);
  for (const [x, w] of [[15.4, 0.22], [17.4, 0.22], [19.7, 0.22], [22.2, 0.22], [32.8, 0.3]]) f.block(...u(x), 0, 1, w, foot, H, 0.35, WHITE);
  f.block(...u(25.35), 0, 1, 1.6, foot, H, IN - 0.1, WHITE); // the white wall by the door
  for (const [x0, x1, n] of [[15.4, 17.4, 2], [17.4, 19.7, 2], [19.7, 22.2, 2], [22.2, 24.6, 2], [26.1, 29.6, 3], [29.6, 32.8, 3]]) for (let i = 0; i <= n; i++) f.block(...u(x0 + ((x1 - x0) * i) / n), 0, 1, 0.07, 0, H, 0.08, IRON);
  for (const [x0, x1, y] of [[15.4, 24.6, 0.9], [26.1, 32.8, 2.35]]) f.block(...u((x0 + x1) / 2), 0, 1, x1 - x0, y, y + 0.07, 0.07, IRON);
  for (const x of [27.55, 28.3]) f.block(...u(x), 0, 1, 0.05, 0.9, 1.25, 0.14, SOFFIT); // handles
  const slab = box(15.2, 33, -45.3, -26.2);
  lid(f, slab, [24, -36], H + 0.3, FELT);
  f.quad(PALE, [15.4, H + 0.34, -33], [33, H + 0.34, -33], [33, H + 0.34, -26.3], [15.4, H + 0.34, -26.3], [0, 1, 0]);
  for (let x = 16; x < 32; x += 1.35) for (const [s, hex] of [[0, PALE], [1, PANEL]]) f.quad(hex, [x + s * 1.1, H + 0.34, -44.6], [x + 0.55, H + 0.85, -44.6], [x + 0.55, H + 0.85, -33.6], [x + s * 1.1, H + 0.34, -33.6], [s ? 1 : -1, 1, 0]); // roof lights in rows
  f.block(24.1, -26.7 - IN, 0, 1, 17.8, H, H + 0.06, IN + 0.45, SOFFIT); f.block(24.1, -26.3, 0, 1, 17.8, H + 0.02, H + 0.34, 0.16, COPPER);
  // A small awning of copper in front of the café's windows.
  const A = [17.4, H - 0.1, -26.2], B = [22.2, H - 0.1, -26.2], C = [22.2, 2.65, -24.3], D = [17.4, 2.65, -24.3];
  f.quad(COPPER, A, B, C, D, [0, 1, 0.3]); f.quad(SOFFIT, ...[A, B, C, D].map(([x, y, z]) => [x, y - 0.05, z]), [0, -1, -0.3]);
  for (let i = 0; i <= 8; i++) { const x = 17.4 + 0.6 * i; f.quad(PALE, [x - 0.025, A[1] + 0.03, -26.2], [x + 0.025, A[1] + 0.03, -26.2], [x + 0.025, 2.68, -24.3], [x - 0.025, 2.68, -24.3], [0, 1, 0.3]); }
  for (const x of [17.5, 22.1]) p.limb([x, 0.4, -27.2], [x, 2.65, -24.4], 0.03, 0.03, WHITE, 5);
}

/** Bays between white posts: black boards, a band of glass, and black boards again up to the eave. */
function readingRoom(f, foot) {
  const TOP = 7.3, BAYS = 4, [north, east, south] = edges(ROOM);
  wall(f, north, foot, TOP, BRICK); wall(f, { ...north, a: [33, -45.3], b: [33, -26.7], n: [-1, 0] }, 3, TOP, BRICK);
  for (const e of [east, south]) {
    const b = e.len / BAYS;
    wall(f, e, foot, 1.0, BLACK); wall(f, e, 1.0, 3.6, LIT); wall(f, e, 3.6, TOP, BLACK);
    for (let i = 0; i <= BAYS; i++) { const t = Math.min(e.len - 0.24, Math.max(0.24, i * b)); f.block(...at(e, t), ...e.n, 0.48, foot, TOP, 0.14, WHITE); }
    for (let i = 0; i < BAYS; i++) {
      const m = (i + 0.5) * b, w = b - 0.48;
      for (const [y, h] of [[0.94, 0.1], [2.55, 0.06], [3.56, 0.08]]) f.block(...at(e, m), ...e.n, w, y, y + h, 0.08, WHITE);
      f.block(...at(e, m + w * 0.17), ...e.n, 0.06, 1.0, 2.55, 0.08, WHITE);
      for (let k = 1; k < 15; k++) { // laths over the joints between the boards
        const [x, z] = at(e, m - w / 2 + (w * k) / 15, 0.035), s = [e.n[1] * 0.022, -e.n[0] * 0.022];
        for (const [y0, y1] of [[0.05, 0.94], [3.64, TOP]]) f.quad(RIB, [x - s[0], y0, z - s[1]], [x + s[0], y0, z + s[1]], [x + s[0], y1, z + s[1]], [x - s[0], y1, z - s[1]], [e.n[0], 0, e.n[1]]);
      }
    }
  }
  const slab = box(32.6, 52.5, -45.3, -25.7);
  roof(f, slab, TOP + 0.12, 0.02, EDGE); f.band(ROOM, TOP, TOP + 0.12, 0.9, SOFFIT);
}

/** Closed brick, then a white storey set back, and a roof that is lowest in the middle and hangs far out. */
function books(f, foot) {
  const BRICKS = 11.2, HIGH = 14.75, LOW = 13.75, ends = [-67.4, -44.5], mid = (ends[0] + ends[1]) / 2;
  const under = (x, z) => LOW + ((HIGH - LOW) * Math.abs(z - mid)) / (ends[1] - mid);
  for (const e of edges(TOWER)) wall(f, e, foot, BRICKS, BRICK);
  roof(f, TOWER, BRICKS, 0.08, EDGE, FELT, 0.1);
  // The end walls follow the roof down to the middle, so each is drawn in two halves.
  const crown = (r) => { for (const e of edges(r)) for (const [s, t] of e.n[0] ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) wall(f, { ...e, a: at(e, s * e.len), b: at(e, t * e.len) }, BRICKS, under, RENDER); };
  crown(box(16.4, 32, 2 * mid + 46.6, -46.6)); crown(box(20, 31.6, 2 * mid + 46, -46));
  const X = [14, 34.4], T = 0.22, up = (x, z, y) => [x, y, z];
  for (const z of ends) {
    f.quad(FELT, up(X[0], z, HIGH + T), up(X[1], z, HIGH + T), up(X[1], mid, LOW + T), up(X[0], mid, LOW + T), [0, 1, 0]);
    f.quad(EDGE, up(X[0], z, HIGH), up(X[1], z, HIGH), up(X[1], mid, LOW), up(X[0], mid, LOW), [0, -1, 0]);
    f.quad(EDGE, up(X[0], z, HIGH), up(X[1], z, HIGH), up(X[1], z, HIGH + T), up(X[0], z, HIGH + T), [0, 0, Math.sign(z - mid)]);
    for (const x of X) f.quad(EDGE, up(x, z, HIGH), up(x, mid, LOW), up(x, mid, LOW + T), up(x, z, HIGH + T), [x < 20 ? -1 : 1, 0, 0]);
    for (let x = 16; x < 33; x += 2.7) f.block(x, z < mid ? -65.4 : -46.5, 0, Math.sign(z - mid), 0.12, HIGH - 0.32, HIGH - 0.08, 1.7, IRON); // rafters under the eave
  }
}
