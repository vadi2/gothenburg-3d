// The four houses on Lindholmen's quay below Skateberget: orange-brown brick, five floors, half-round white balconies, and one round arch on every roof. Between them closed walls of the same brick, with
// planted yards behind them at the height of the first floor.
// Plans, eaves and yard walls: the city's base map; roofs, arches and balconies: its aerial photo of 2025; fronts: two views from the south shore and one from the west side of the dock (docs/reference/lindholmen-dock-slipway.md).
// Guesses: the sides towards the hill, the northern half of the dock house's east side, and what stands on the yards.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { DOWN, UP, along, field, ledge, range } from './boards.js';

const BRICK = paint('#b28e70', 'brick'), BAND = paint('#d8d4ca', 0), WHITE = paint('#e4e1d8', 0), TILES = paint('#b07866', 'tile'), SHEET = paint('#b27868', 'copper'), RIM = paint('#7c3530', 'copper');
const STONE = paint('#c9c4b8', 'step'), SLAB = paint('#a9a59b', 'paving'), GLASS = paint('#4b5a60', 'pane'), DARK = paint('#33383b', 0), DOOR = paint('#3f4a4c', 'pane'), GUTTER = paint('#9aa0a2', 0), BED = paint('#5d6147', 'roofing');
const FIRST = 3.55, EAVE = 13.7, FLOOR = (EAVE - FIRST) / 4, PITCH = 0.42, OVER = 0.5, FOOT = -0.8;
const floorY = (k) => FIRST + (k - 1) * FLOOR; // k = 1 is the floor above the ground floor

/** Height of a flat arch `half` wide to each side and `rise` high, u metres from its middle. */
const arc = (half, rise) => { const r = (half * half + rise * rise) / (2 * rise); return (u) => rise - r + Math.sqrt(Math.max(0, r * r - u * u)); };
/** A round roof from z0 back to z1, falling by `fall` a metre, with its front of wall or glass and a rim round it. */
function vault(f, [x, half, y, rise], z0, z1, { fall = 0, front = WHITE, rim = WHITE, thick = 0.22, out = 0.3, base = y, back = null }) {
  const h = arc(half, rise), n = 14, U = range(n + 1).map((i) => -half + (2 * half * i) / n), top = (u, z) => y + h(u) - fall * (z0 - z);
  for (const i of range(n)) {
    const [a, b] = [U[i], U[i + 1]], P = (u, z, d = 0) => [x + u, top(u, z) + d, z];
    f.quad(SHEET, P(a, z0 + out), P(b, z0 + out), P(b, z1), P(a, z1), UP);
    f.quad(rim, P(a, z0 + out), P(b, z0 + out), P(b, z0 + out, -thick), P(a, z0 + out, -thick), [0, 0, 1]);
    f.quad(rim, P(a, z0 + out, -thick), P(b, z0 + out, -thick), P(b, z0, -thick), P(a, z0, -thick), DOWN);
    f.quad(front, [x + a, base, z0], [x + b, base, z0], P(b, z0), P(a, z0), [0, 0, 1]);
    if (back) f.quad(back, [x + a, base, z1], [x + b, base, z1], P(b, z1), P(a, z1), [0, 0, -1]);
  }
  return h;
}
/** A half-round balcony with white upright bars at `t` along a wall, its floor at y. */
function balcony(f, e, t, y, r = 1.35, deep = 1.25) {
  const P = (a, h, k = 1) => { const [x, z] = at(e, t - Math.cos(a) * r * k, Math.sin(a) * deep * k); return [x, h, z]; }, n = 10, arcs = range(n).map((i) => [(Math.PI * i) / n, (Math.PI * (i + 1)) / n]);
  const [cx, cz] = at(e, t), out = (a) => { const [x, z] = P(a, 0).filter((_, i) => i !== 1); return [x - cx, 0, z - cz]; };
  for (const [a, b] of arcs) {
    const o = out((a + b) / 2), i = o.map((v) => -v);
    f.tri(BAND, [cx, y, cz], P(a, y), P(b, y), UP); f.tri(BAND, [cx, y - 0.16, cz], P(a, y - 0.16), P(b, y - 0.16), DOWN);
    f.quad(WHITE, P(a, y - 0.16), P(b, y - 0.16), P(b, y + 0.05), P(a, y + 0.05), o);
    f.quad(WHITE, P(a, y + 0.98), P(b, y + 0.98), P(b, y + 1.05), P(a, y + 1.05), o); f.quad(WHITE, P(a, y + 0.98), P(b, y + 0.98), P(b, y + 1.05), P(a, y + 1.05), i);
  }
  for (const i of range(23)) {
    const a = (Math.PI * (i + 0.5)) / 23, o = out(a), w = 0.018;
    for (const s of [1, -1]) f.quad(WHITE, P(a - w, y + 0.05, 0.99), P(a + w, y + 0.05, 0.99), P(a + w, y + 0.98, 0.99), P(a - w, y + 0.98, 0.99), o.map((v) => v * s));
  }
}
const pane = { frame: WHITE, fw: 0.07, out: 0.04, depth: 0.12, lit: 0.45 };
/** One upright row of windows on the floors `ks`: a pair of sashes, or a single one. */
const windows = (f, e, t, w, ks = [1, 2, 3, 4]) => { for (const k of ks) f.window(...at(e, t), ...e.n, floorY(k) + 0.75, w, 1.35, { ...pane, bars: [w > 1.2 ? 1 : 0, 0] }); };
const small = (f, e, t, w = 1, y = 1.3, h = 0.95) => f.window(...at(e, t), ...e.n, y, w, h, { ...pane, bars: [w > 0.9 ? 1 : 0, 0] });
/** Balconies above each other, each with its door and window, between two thin posts. */
function stack(p, f, e, t, ks, r = 1.35, w = 1.9) {
  for (const k of ks) { f.window(...at(e, t), ...e.n, floorY(k) + 0.05, w, 2.1, { ...pane, bars: [w > 1.2 ? 1 : 0, 0] }); balcony(f, e, t, floorY(k), r); }
  for (const s of [-1, 1]) { const [x, z] = at(e, t + s * (r - 0.12), 0.35); p.limb([x, floorY(ks[0]), z], [x, floorY(ks[ks.length - 1]) + 2.2, z], 0.03, 0.03, WHITE, 5); }
}
/** Entrance: two dark leaves in a broad pale surround. */
function door(f, e, t, w = 2.6, h = 3, hex = WHITE) {
  const P = along(e);
  for (const s of [t - w / 2, t + w / 2 - 0.45]) ledge(f, P, hex, s, s + 0.45, FOOT, h, 0.22);
  ledge(f, P, hex, t - w / 2, t + w / 2, h, h + 0.3, 0.3);
  field(f, P, DARK, t - w / 2 + 0.45, t + w / 2 - 0.45, FOOT, h, 0.02);
  for (const s of [-1, 1]) field(f, P, DOOR, t + s * 0.42 - 0.36, t + s * 0.42 + 0.36, 0.15, 2.3, 0.04);
  field(f, P, DOOR, t - 0.78, t + 0.78, 2.4, h - 0.1, 0.04);
}
const slope = (y0, run) => y0 + PITCH * run;
/** The pale lines round a house, under the first floor and under the top one. */
const bands = (f, e, from = 0, to = e.len) => { for (const y of [FIRST - 0.14, floorY(4) + 0.32]) ledge(f, along(e), BAND, from, to, y, y + 0.2, 0.07); };
/** The gutter and the underside of a roof along a wall from a to b, `more` metres past its corners. */
const eave = (f, a, b, n, more = OVER, y = EAVE) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], P = (t, d, h) => [a[0] + u[0] * t + n[0] * d, h, a[1] + u[1] * t + n[1] * d];
  f.quad(GUTTER, P(-more, OVER, y - 0.16), P(len + more, OVER, y - 0.16), P(len + more, OVER, y), P(-more, OVER, y), [n[0], 0, n[1]]);
  f.quad(BAND, P(-more, 0, y - 0.16), P(len + more, 0, y - 0.16), P(len + more, OVER, y - 0.16), P(-more, OVER, y - 0.16), DOWN);
};

/** The two outer houses, mirror images: a broad wing under a round roof with a terrace before it, and a lower wing with tiles. s = 1: the round roof stands at the left end of the front. */
const cornerPlan = (s, deep) => [[0, 0], [14.6, 0], [14.6, -1.4], [22.9, -1.4], [22.9, -10.9], [10.4, -10.9], [10.4, -deep], [0, -deep]].map(([x, z]) => [s * x, z]);
function corner(s, deep) {
  return (p, f) => {
    const X = (t) => s * t, ring = cornerPlan(s, deep), sides = edges(ring), Q = (hex, a, b, c, d, n) => f.quad(hex, ...[a, b, c, d].map(([x, y, z]) => [X(x), y, z]), [X(n[0]), n[1], n[2]]);
    const [front, , low, end, yard, , back, flank] = sides;
    // The outer corner is a white strip with a window on every floor, round both sides.
    for (const e of sides) { const a = e === front ? 2.1 : 0, b = e === flank ? e.len - 1.6 : e.len; field(f, along(e), BRICK, a, b, FOOT, EAVE); if (a) field(f, along(e), WHITE, 0, a, FOOT, EAVE); if (b < e.len) field(f, along(e), WHITE, b, e.len, FOOT, EAVE); }
    windows(f, front, 1.05, 1.3); small(f, front, 1.05, 1.3, 0.9, 1.5); windows(f, flank, flank.len - 0.8, 0.9);
    bands(f, front, 2.1); bands(f, low); bands(f, end); bands(f, flank, 0, flank.len - 1.6);
    small(f, front, 3.6, 0.8); windows(f, front, 4, 0.8, [4]); stack(p, f, front, 6, [1, 2, 3]); windows(f, front, 6, 1.5, [4]); windows(f, front, 9.2, 0.9); door(f, front, 9.2); windows(f, front, 12.4, 1.6); small(f, front, 12.4);
    stack(p, f, low, 1.6, [1, 2, 3, 4]); windows(f, low, 4.4, 0.9); windows(f, low, 7.2, 1.6); small(f, low, 6.6, 1.2);
    field(f, along(low), DARK, 2.2, 3.2, FOOT, 2.3, 0.02); // the passage to the yard
    for (const t of [2.4, 6.9]) windows(f, end, t, 1.4);
    for (const t of [3, 6.4, 9.8]) { windows(f, flank, t, 1.4); if (t > 6) small(f, flank, t); } stack(p, f, flank, flank.len - 4.8, [1, 2, 3, 4]);
    for (const t of [2.6, 5.6, 8.9]) windows(f, yard, t, 1.4); for (const t of [2.6, 7.4]) windows(f, back, t, 1.4);
    f.drain(front, 14.2, 0, EAVE, { hex: GUTTER }); f.drain(low, 8, 0, EAVE, { hex: GUTTER });

    // Tiles: a skirt along the front and the flank, a saddle over the wing.
    const T = slope(EAVE, 2.4), R = 1.9, z0 = -3.7;
    Q(TILES, [-OVER, EAVE, OVER], [14.6 + OVER, EAVE, OVER], [14.6 + OVER, T, -R], [R, T, -R], [0, 1, 0.4]);
    Q(TILES, [-OVER, EAVE, OVER], [R, T, -R], [R, T, -deep], [-OVER, EAVE, -deep], [-0.4, 1, 0]);
    Q(BRICK, [-OVER, EAVE - 0.16, -deep], [R, EAVE - 0.16, -deep], [R, T, -deep], [-OVER, EAVE, -deep], [0, 0, -1]);
    Q(BRICK, [14.6 + OVER, EAVE - 0.16, OVER], [14.6 + OVER, EAVE - 0.16, -R], [14.6 + OVER, T, -R], [14.6 + OVER, EAVE, OVER], [1, 0, 0]);
    Q(BRICK, [13.9, EAVE, -R], [14.6 + OVER, EAVE, -R], [14.6 + OVER, T, -R], [13.9, T, -R], [0, 0, -1]);
    const ridge = -6.15, top = slope(EAVE, -1.4 + OVER - ridge), y0 = slope(EAVE, -1.4 + OVER - z0), x1 = 22.9 + OVER;
    Q(TILES, [14, slope(EAVE, 0), -1.4 + OVER], [x1, EAVE, -1.4 + OVER], [x1, top, ridge], [14, top, ridge], [0, 1, 0.4]);
    Q(TILES, [10, y0, z0], [14, y0, z0], [14, top, ridge], [10, top, ridge], [0, 1, 0.4]);
    Q(TILES, [10, EAVE, -10.9 - OVER], [x1, EAVE, -10.9 - OVER], [x1, top, ridge], [10, top, ridge], [0, 1, -0.4]);
    f.tri(BAND, [X(x1), EAVE - 0.16, -1.4 + OVER], [X(x1), EAVE - 0.16, -10.9 - OVER], [X(x1), top, ridge], [s, 0, 0]);
    Q(BAND, [22.9, EAVE - 0.16, -1.4 + OVER], [x1, EAVE - 0.16, -1.4 + OVER], [x1, EAVE - 0.16, -10.9 - OVER], [22.9, EAVE - 0.16, -10.9 - OVER], DOWN);
    // The terrace before the arch, behind a white parapet.
    const deck = 14.05, rail = 14.95, tx = 14;
    Q(SLAB, [R, deck, -R], [tx, deck, -R], [tx, deck, z0], [R, deck, z0], UP);
    Q(WHITE, [R, T - 0.15, -R], [tx, T - 0.15, -R], [tx, rail, -R], [R, rail, -R], [0, 0, 1]); Q(WHITE, [R, deck, -R - 0.2], [tx, deck, -R - 0.2], [tx, rail, -R - 0.2], [R, rail, -R - 0.2], [0, 0, -1]); Q(BAND, [R, rail, -R], [tx, rail, -R], [tx, rail, -R - 0.2], [R, rail, -R - 0.2], UP);
    Q(WHITE, [tx, EAVE, -R], [tx, EAVE, z0], [tx, rail, z0], [tx, rail, -R], [1, 0, 0]); Q(WHITE, [tx - 0.2, deck, -R], [tx - 0.2, deck, z0], [tx - 0.2, rail, z0], [tx - 0.2, rail, -R], [-1, 0, 0]); Q(BAND, [tx - 0.2, rail, -R], [tx, rail, -R], [tx, rail, z0], [tx - 0.2, rail, z0], UP);
    Q(WHITE, [R, T - 0.15, -R], [R, T - 0.15, z0], [R, rail, z0], [R, rail, -R], [-1, 0, 0]);
    Q(WHITE, [R + 0.2, deck, -R], [R + 0.2, deck, z0], [R + 0.2, rail, z0], [R + 0.2, rail, -R], [1, 0, 0]); Q(BAND, [R, rail, -R], [R + 0.2, rail, -R], [R + 0.2, rail, z0], [R, rail, z0], UP);
    Q(WHITE, [10.4, deck, z0], [tx, deck, z0], [tx, y0, z0], [10.4, y0, z0], [0, 0, 1]);
    // The round roof, white in front, with two half-round windows.
    const mid = (R + 10.4 + OVER) / 2, half = (10.4 + OVER - R) / 2, spring = T;
    vault(f, [X(mid), half, spring, 2.75], z0, -deep, { base: EAVE, back: BRICK });
    for (const [t, w] of [[-1.7, 2], [1.9, 1.5]]) f.window(X(mid + t), z0, 0, 1, spring + 0.35, w, w / 2 + 0.25, { ...pane, arch: true, bars: [1, 0] });
    Q(BRICK, [10.4, EAVE, ridge], [10.4, EAVE, -deep], [10.4, spring, -deep], [10.4, spring, ridge], [1, 0, 0]);
    Q(BAND, [10.4, spring - 0.12, ridge], [10.4 + OVER, spring - 0.12, ridge], [10.4 + OVER, spring - 0.12, -deep], [10.4, spring - 0.12, -deep], DOWN); Q(GUTTER, [10.4 + OVER, spring - 0.12, ridge], [10.4 + OVER, spring - 0.12, -deep], [10.4 + OVER, spring + 0.02, -deep], [10.4 + OVER, spring + 0.02, ridge], [1, 0, 0]);
    eave(f, [X(0), 0], [X(14.6), 0], [0, 1]); eave(f, [X(14.6 + OVER), -1.4], [X(22.9), -1.4], [0, 1], 0); eave(f, [X(0), 0], [X(0), -deep], [X(-1), 0], 0); eave(f, [X(10.4 + OVER), -10.9], [X(22.9), -10.9], [0, -1], 0);
    for (const x of [11.8, 14.8, 17.6]) p.block(Math.min(X(x), X(x + 0.9)), Math.max(X(x), X(x + 0.9)), top - 0.6, top + 0.75, ridge - 0.45, ridge + 0.35, SHEET);
  };
}

const BOX = [[-16.3, 0], [16.3, 0], [16.3, -11.5], [-16.3, -11.5]], BACK = -1.4; // the roof's; under it the ends of the front stand back, and the balconies there in the recess
const MIDDLE = [[-16.3, BACK], [-10.4, BACK], [-10.4, 0], [10.4, 0], [10.4, BACK], [16.3, BACK], [16.3, -11.5], [-16.3, -11.5]];
function middle(p, f) {
  const sides = edges(MIDDLE), [left, , front, , right, east, north, west] = sides, mid = front.len / 2;
  for (const e of sides) { field(f, along(e), BRICK, 0, e.len, FOOT, EAVE); bands(f, e); }
  for (const s of [-1, 1]) {
    const end = s < 0 ? left : right, E = (x) => (s < 0 ? 16.3 - x : x - 10.4); // metres along that end, x from the middle of the house
    for (const [t, w] of [[9.4, 1.6], [6.3, 1.6], [2.9, 0.9]]) windows(f, front, mid + s * t, w);
    windows(f, end, E(15.1), 1.5); stack(p, f, end, E(12.4), [1, 2, 3, 4]);
    for (const [t, w] of [[6.6, 1], [3.4, 1]]) small(f, front, mid + s * t, w);
    small(f, end, E(15), 1.4, 0.9, 1.6); f.window(...at(end, E(12.4)), ...end.n, 0.05, 1, 2.3, { ...pane, bars: [0, 1] });
    f.drain(front, mid + s * 4.5, 0, EAVE, { hex: GUTTER });
    f.quad(BAND, [s * 10.4, EAVE - 0.16, 0], [s * 16.3, EAVE - 0.16, 0], [s * 16.3, EAVE - 0.16, BACK], [s * 10.4, EAVE - 0.16, BACK], DOWN);
  }
  stack(p, f, front, mid, [1, 2, 3, 4]); door(f, front, mid, 3);
  for (const e of [east, west]) for (const t of [1.7, 5, 8.3]) windows(f, e, t, 1.4);
  for (const i of range(9)) windows(f, north, 2 + i * 3.57, i % 3 === 1 ? 0.9 : 1.5);
  // Hipped tiles, the arch in the middle.
  const x = 16.3 + OVER, run = 11.5 / 2 + OVER, top = slope(EAVE, run), z = -11.5 / 2, C = [[-x, EAVE, OVER], [x, EAVE, OVER], [x, EAVE, -11.5 - OVER], [-x, EAVE, -11.5 - OVER]], R = [[-x + run, top, z], [x - run, top, z]];
  f.quad(TILES, C[0], C[1], R[1], R[0], [0, 1, 0.4]); f.quad(TILES, C[2], C[3], R[0], R[1], [0, 1, -0.4]); f.tri(TILES, C[1], C[2], R[1], [0.4, 1, 0]); f.tri(TILES, C[3], C[0], R[0], [-0.4, 1, 0]);
  for (const e of edges(BOX)) eave(f, e.a, e.b, e.n);
  vault(f, [0, 5.6, EAVE + 0.35, 2.1], -0.5, z, { base: EAVE });
  f.window(0, -0.5, 0, 1, EAVE + 0.75, 3.4, 0.95, { ...pane, arch: 0.8, bars: [3, 0] });
  for (const cx of [-8.4, -3.7, -2.2, 6.8]) p.block(cx - 0.45, cx + 0.45, top - 0.7, top + 0.7, z - 1, z - 0.2, SHEET);
}

const DOCK = [[0, -1.23], [3.1, -1.23], [3.1, 0], [28.4, 0], [28.4, -1.23], [31.4, -1.23], [31.4, -10.2], [0, -10.2]];
/** The narrow house round the corner: x runs from its northern end along the dock, whose water it faces. */
function dock(p, f) {
  const sides = edges(DOCK), [north, , front, , south, quay, back, hill] = sides, ridge = -5.7, y = (z) => slope(EAVE, z > ridge ? OVER - z : z + 10.7 + 1.23), top = y(ridge), high = y(-1.23 + OVER);
  for (const e of sides) { const h = e === front ? EAVE : high; field(f, along(e), BRICK, 0, e.len, FOOT, h); bands(f, e); }
  for (const e of [quay, hill]) f.tri(BRICK, [e.a[0], high, -1.23], [e.a[0], high, -10.2], [e.a[0], top - 0.05, ridge], [e.n[0], 0, 0]);
  for (const [e, t, c] of [[north, 0.7, 2], [south, 2.3, 1]]) { windows(f, e, t, 1); stack(p, f, e, c, [1, 2, 3, 4], 1, 0.9); }
  for (const s of [-1, 1]) { windows(f, front, 11.9 + s * 3.3, 0.9); windows(f, front, 11.9 + s * 5.7, 0.9); windows(f, front, 11.9 + s * 8.5, 1.6); f.drain(front, 11.9 + s * 4.5, 0, EAVE, { hex: GUTTER }); }
  stack(p, f, front, 11.9, [1, 2, 3, 4]); door(f, front, 11.9, 3.4, 3, STONE);
  windows(f, quay, 2.6, 1.6); windows(f, quay, 6.4, 0.9); small(f, quay, 2.6, 1.6, 0.9, 1.5); small(f, quay, 6.4, 0.8);
  for (const t of [2.6, 6.4]) windows(f, hill, t, 1);
  for (const i of range(9)) if (i !== 5) windows(f, back, 2.2 + i * 3.4, i % 2 ? 0.9 : 1.5);
  const way = 17.6, P = along(back); field(f, P, DOOR, way - 0.9, way + 0.9, 3.6, 5.9, 0.03); // the door to the yard under a half-round roof
  for (const i of range(8)) { const Q = (a, h) => { const [x, z] = at(back, way - Math.cos(a) * 2, Math.sin(a) * 1.6); return [x, h, z]; }, [a, b] = [(Math.PI * i) / 8, (Math.PI * (i + 1)) / 8], c = at(back, way), o = [(Q(a, 0)[0] + Q(b, 0)[0]) / 2 - c[0], 0, (Q(a, 0)[2] + Q(b, 0)[2]) / 2 - c[1]]; f.tri(SHEET, [c[0], 6.7, c[1]], Q(a, 6.3), Q(b, 6.3), UP); f.tri(BAND, [c[0], 6.15, c[1]], Q(a, 6.15), Q(b, 6.15), DOWN); f.quad(SHEET, Q(a, 6.15), Q(b, 6.15), Q(b, 6.3), Q(a, 6.3), o); }

  const ends = [-OVER, 31.4 + OVER], S = (hex, x0, x1, za, zb, n) => f.quad(hex, [x0, y(za), za], [x1, y(za), za], [x1, y(zb), zb], [x0, y(zb), zb], n), low = -1.23 + OVER;
  S(TILES, 3.1 - OVER, 28.4 + OVER, OVER, low, [0, 1, 0.4]); S(TILES, ...ends, low, ridge, [0, 1, 0.4]); S(TILES, ...ends, -10.7, ridge, [0, 1, -0.4]);
  for (const [x, s] of [[ends[0], -1], [ends[1], 1]]) { f.tri(BAND, [x, high - 0.16, low], [x, high - 0.16, -10.7], [x, top, ridge], [s, 0, 0]); f.quad(BAND, [x, high - 0.16, low], [x, high - 0.16, -10.7], [x - s * OVER, high - 0.16, -10.7], [x - s * OVER, high - 0.16, low], DOWN); }
  for (const [x, s] of [[3.1 - OVER, -1], [28.4 + OVER, 1]]) f.tri(BAND, [x, EAVE - 0.16, OVER], [x, EAVE - 0.16, low], [x, high, low], [s, 0, 0]), f.quad(BAND, [x, EAVE - 0.16, OVER], [x, EAVE - 0.16, low], [x - s * OVER, EAVE - 0.16, low], [x - s * OVER, EAVE - 0.16, OVER], DOWN);
  eave(f, front.a, front.b, front.n); eave(f, north.a, [3.1 - OVER, -1.23], north.n, 0, high); eave(f, [28.4 + OVER, -1.23], south.b, south.n, 0, high); eave(f, back.a, back.b, back.n, OVER, high);
  // The arch: upright panes in a broad edge of dark red sheet, the roof falling back to the ridge.
  const [mid, half, spring, rise, z0] = [15, 6.2, 14.35, 2.7, -1], h = vault(f, [mid, half, spring, rise], z0, ridge, { fall: 0.14, front: GLASS, rim: RIM, thick: 0.45, out: 0.5, base: 14.2 });
  for (const i of range(13)) { const u = -5.4 + i * 0.9; f.block(mid + u, z0, 0, 1, 0.09, 14.2, spring + h(u), 0.06, WHITE); }
  for (const x of [4.5, 13, 20, 24]) p.block(x - 0.4, x + 0.4, top - 0.6, top + 0.65, ridge - 0.8, ridge - 0.1, SHEET);
}

const [WEST, MID, EAST, SIDE] = [[[-2095.5, 489.3], 0], [[-2044, 486.4], 6.35], [[-1994.4, 480], 6.6], [[-2104.74, 428.27], -102.3]];
/** A place in the world (x, z) in the metres of a house. */
const inside = ([[ox, oz], h]) => ([x, z]) => { const a = (Math.PI * h) / 180; return [(x - ox) * Math.cos(a) - (z - oz) * Math.sin(a), (x - ox) * Math.sin(a) + (z - oz) * Math.cos(a)]; };
const inMiddle = inside(MID), YARD = 3.64, WALLS = [[[-2072.9, 487.6], [-2060.4, 486.1]], [[-2028, 482.4], [-2016.9, 481]], [[-2100.4, 461.1], [-2094.7, 462.4]], [[-2094.7, 462.4], [-2094.8, 470.4]], [[-1996.7, 460.9], [-1997.2, 457.1]]];
const DECKS = [[[-2072.9, 487.5], [-2060.4, 486], [-2061.6, 476], [-2072.9, 476.5]], [[-2028.3, 482.3], [-2016.9, 480.9], [-2018, 471.5], [-2029.3, 472]]];
/** The closed walls from house to house. */
function walls(f) {
  for (const [a, b] of WALLS.map((w) => w.map(inMiddle))) for (const [c, d] of [[a, b], [b, a]]) {
    const len = Math.hypot(d[0] - c[0], d[1] - c[1]), e = { a: c, b: d, len, n: [-(d[1] - c[1]) / len, (d[0] - c[0]) / len] }, P = along(e);
    field(f, P, BRICK, 0, len, FOOT, YARD + 0.1, 0.17); ledge(f, P, STONE, 0, len, YARD + 0.1, YARD + 0.22, 0.24);
    f.quad(BRICK, P(0, FOOT, 0.17), P(0, FOOT, -0.17), P(0, YARD + 0.1, -0.17), P(0, YARD + 0.1, 0.17), P.u.map((v) => -v));
  }
}

/** A paved yard with a bed in it, `c` its corners. */
function yard(f, c) {
  const m = [0, 1].map((k) => c.reduce((sum, v) => sum + v[k], 0) / 4), P = (k, y) => c.map((v) => [m[0] + (v[0] - m[0]) * k, y, m[1] + (v[1] - m[1]) * k]);
  f.quad(SLAB, ...P(1, YARD), UP); f.quad(BED, ...P(0.5, YARD + 0.03), UP);
}
const [WEST_YARD, EAST_YARD] = [DECKS[0].map(inMiddle), DECKS[1].map(inside(EAST))], deck = (ring) => ({ deck: { ring, y: YARD } });

const house = (name, at, [origin, heading], door, build, more = {}) => ({ name, at, origin, heading, door, build, ...more });
export default [
  house('The western quay house, Lindholmen', [-2089, 480], WEST, [9.2, 1.5], corner(1, 18.9)),
  house('The middle quay house, Lindholmen', [-2045, 480], MID, [0, 1.5], (p, f) => { middle(p, f); walls(f); yard(f, WEST_YARD); }, { ...deck(WEST_YARD), fences: WALLS.map((w) => w.map(inMiddle)).map(([a, b]) => { const n = [-(b[1] - a[1]), b[0] - a[0]].map((v) => (v * 0.2) / Math.hypot(b[0] - a[0], b[1] - a[1])); return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; }),
    trees: [[-2070.5, 489.3], [-2063, 488.4], [-2025.8, 484], [-2019.4, 483.2]].map((v) => [...inMiddle(v), 0.4]) }),
  house('The eastern quay house, Lindholmen', [-2001, 472], EAST, [-9.2, 1.5], (p, f) => { corner(-1, 19.3)(p, f); yard(f, EAST_YARD); }, deck(EAST_YARD)),
  house('The house on the old dry dock, Lindholmen', [-2102, 445], SIDE, [15, 1.5], dock),
];
