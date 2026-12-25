// The two modern houses at the harbour basin of Lundbyhamnen, by Lindholmen's eastern edge.
// Kanalhuset (2003, built for a maker of cameras, since 2007 for radio and television): a long hall of glass towards the water under a dark roof that
// rises to a sharp point on thin columns; behind it low black studios. And the office next to it (2015): a skin of glass before walls of red wood
// and wide windows, on a ground floor with rust-brown posts that reaches further out than the floors above on the side towards the water, where it carries a terrace.
// Outlines and heights: the city's base map (CC0); roofs: the aerial photo of 2025. The look: photos, used as reference only (kanalhuset and semcon in
// docs/reference/photos.md). The rise of the point is worked out from the photo, to about 1 m. Guesses: the walls of the studios, all doors. No signs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, DOWN, field, ledge, range, UP, worldOf } from './boards.js';
import { edges, wall } from './facade.js';

const LINE = paint('#2a2728', 0), ROOF = paint('#474a4f', 'roofing'), RIM = paint('#1d1e21', 0), SOFFIT = paint('#fbf7f0', 0), POST = paint('#5b4d47', 0), BLACK = paint('#2b2d30', 0), GREY = paint('#8b8f94', 0), PALE = paint('#dadcdc', 0);
const DARK = paint('#38424a', 'pane'), ROOM = paint('#4b4a3f', 'paneRoom'), WARM = paint('#5e5540', 'paneLit'), HALL = paint('#7c4028', 'paneLit');
const BLUE = paint('#8fa3ad', 'pane'), BLUE_LIT = paint('#98a7ac', 'paneLit'), RED = paint('#6b1f1a', 'pane'), RUST = paint('#5a463c', 0), SKYLIGHT = paint('#7fa3aa', 'pane'), STEEL = paint('#23262a', 0);

/** Straight lines between the given [x, y]. */
const between = (list) => (x) => { let i = 1; while (i < list.length - 1 && x > list[i][0]) i++; const [[a, p], [b, q]] = [list[i - 1], list[i]]; return p + ((q - p) * (x - a)) / (b - a); };
const top = (f, ring, y, hex, dir = UP) => { const m = ring.reduce(([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length], [0, 0]); ring.forEach((v, i) => f.tri(hex, [v[0], y, v[1]], [ring[(i + 1) % ring.length][0], y, ring[(i + 1) % ring.length][1]], [m[0], y, m[1]], dir)); };

// Kanalhuset. Local frame: the origin is the point of the roof, +x runs along the edge by the water to the north, +z towards the water.
const HEIGHT = between([[0, 21.3], [5, 19.8], [15, 18.3], [25, 17.4], [37.5, 16.6], [48, 15.9], [58.5, 15.3], [70, 14.9], [136, 14.9]]);
const EAST = between([[0, 0], [90.8, 0], [104.5, 6.8], [107.7, 0.8], [135.3, 2.5]]), WEST = between([[0, 0], [58.5, -33.2], [62, -28.5], [135.3, -25.5]]);
const HALLS = [[17.5, -4], [103, -3.8], [127, -2], [127, -22.5], [62, -25.5], [56, -28.3], [17.5, -6.5]];
const STUDIOS = [[62, -25.5], [59, -33.2], [94.1, -104.8], [140.9, -80.5], [112.8, -23.1]], FOLD = [[79.8, -75.6], [127.4, -52.9]];
const BOX = [[120.5, -66.6], [111.4, -47.9], [79.6, -64.7], [88.9, -82.7]], FANS = [[116.8, -81.9], [112.1, -73.7], [101.7, -78.6], [105.7, -86.6]];
const NORTH = [[150.5, -75], [164, -68.8], [140.2, -39.3], [134.5, -43.7]], LINK = [[135.9, -70.7], [145.7, -65.9], [137.5, -52.2], [127.5, -56]];

/** The wall of glass from the pavement to the roof: panes 1.3 m wide, a dark band at every floor. */
function glassHall(f, e, seed) {
  const P = along(e), n = Math.round(e.len / 1.3), w = e.len / n, q = f.fine, X = (t) => P(t, 0)[0], roof = (t) => HEIGHT(X(t)) - 0.5;
  for (const i of range(n)) {
    const a = i * w, b = a + w, x = X(a + w / 2);
    for (let k = 0, y = 0.3; y < Math.max(roof(a), roof(b)) - 0.05; y += 3.65, k++) {
      const r = hash01(seed * 7.7 + Math.floor(i / 3) * 3.1 + k * 5.3), hex = e.n[1] > 0.5 && x > 23 && x < 47 && k < 2 ? HALL : r < 0.3 ? DARK : r < 0.65 ? ROOM : WARM;
      f.quad(hex, P(a, y), P(b, y), P(b, Math.min(y + 3.65, roof(b))), P(a, Math.min(y + 3.65, roof(a))), P.n);
    }
  }
  for (const i of range(n + 1)) { const t = i * w, h = i % 4 ? 0.035 : 0.09; f.quad(LINE, P(t - h, 0.3, 0.04), P(t + h, 0.3, 0.04), P(t + h, roof(t), 0.04), P(t - h, roof(t), 0.04), P.n); }
  for (let y = 0.3 + 3.65; y < 14; y += 3.65) field(f, P, LINE, 0, e.len, y - 0.2, y + 0.15, 0.05);
  for (let y = 0.3 + 1.2; y < 14; y += 1.2) field(q, P, LINE, 0, e.len, y - 0.025, y + 0.025, 0.045);
}

function kanalhuset(p, f, drop) {
  const at = [0, 5, 10, 15, 25, 37.5, 48, 58.5, 62, 70, 90.8, 104.5, 107.7, 135.3];
  for (const i of range(at.length - 1)) {
    const a = at[i], b = at[i + 1], P = (x, side, y) => [x, HEIGHT(x) - y, side(x)];
    f.quad(ROOF, P(a, EAST, 0), P(b, EAST, 0), P(b, WEST, 0), P(a, WEST, 0), UP);
    f.quad(SOFFIT, P(a, EAST, 0.5), P(b, EAST, 0.5), P(b, WEST, 0.5), P(a, WEST, 0.5), DOWN);
    for (const [side, s] of [[EAST, 1], [WEST, -1]]) f.quad(RIM, P(a, side, 0), P(b, side, 0), P(b, side, 0.5), P(a, side, 0.5), [(-s * (side(b) - side(a))) / (b - a), 0, s]);
  }
  { const x = 135.3, y = HEIGHT(x); f.quad(RIM, [x, y, EAST(x)], [x, y, WEST(x)], [x, y - 0.5, WEST(x)], [x, y - 0.5, EAST(x)], [1, 0, 0]); }
  const post = (x, z) => p.limb([x, -drop, z], [x, HEIGHT(x) - 0.5, z], 0.2, 0.16, POST, 8);
  for (const k of range(10)) post(4.9 + k * 9.91, -0.8);
  for (const [x, z] of [[104, 4.6], [113, 0], [123, 0.7], [134, 1.2], [134.2, -8], [134.2, -16.5], [134.2, -24.5]]) post(x, z);
  for (const x of [14, 24, 34, 44, 54]) post(x, WEST(x) + 1.1);

  f.walls(HALLS, -drop, 0.3, STEEL);
  edges(HALLS).forEach((e, i) => { if (i !== 3) glassHall(f, e, i + 1); });
  wall(f, edges(HALLS)[3], 0.3, (x) => HEIGHT(x) - 0.4, BLACK); // its top hides in the roof
  const plant = [[37.5, -14], [107.6, -11.7], [108, -18.3], [54.7, -23.1]]; // the long wedge on the roof
  f.walls(plant, 14, 17.3, BLACK); top(f, plant, 17.3, ROOF); f.band(plant, 17.1, 17.42, 0.08, GREY);

  // The studios: a roof that falls towards the middle, and the tall one standing out of it.
  const [q, r] = [STUDIOS[2], STUDIOS[3]], P = ([x, z], y) => [x, y, z], [HI, LO] = [11.6, 8.3];
  f.quad(ROOF, P(q, HI), P(r, HI), P(FOLD[1], LO), P(FOLD[0], LO), UP);
  top(f, [FOLD[0], FOLD[1], STUDIOS[4], STUDIOS[0], STUDIOS[1]], LO, ROOF);
  const face = (a, b, ya, yb, n) => { f.quad(BLACK, P(a, -drop), P(b, -drop), P(b, yb), P(a, ya), n); f.quad(PALE, ...[[a, ya - 0.2], [b, yb - 0.2], [b, yb + 0.05], [a, ya + 0.05]].map(([[x, z], y]) => [x + n[0] * 0.05, y, z + n[2] * 0.05]), n); };
  const n1 = edges(STUDIOS).map((e) => [e.n[0], 0, e.n[1]]);
  face(STUDIOS[1], FOLD[0], LO, LO, n1[1]); face(FOLD[0], q, LO, HI, n1[1]); face(q, r, HI, HI, n1[2]); face(r, FOLD[1], HI, LO, n1[3]); face(FOLD[1], STUDIOS[4], LO, LO, n1[3]); face(STUDIOS[0], STUDIOS[1], LO, LO, n1[0]);
  f.walls(BOX, 8, 14.6, GREY); top(f, BOX, 14.6, ROOF); f.band(BOX, 14.35, 14.7, 0.06, RIM);
  f.walls(FANS, 9, 12.4, PALE); top(f, FANS, 12.4, PALE);
  for (const [ring, y] of [[NORTH, 6.9], [LINK, 5.6]]) { f.walls(ring, -drop, y, BLACK); top(f, ring, y - 0.02, ROOF); f.band(ring, y - 0.2, y + 0.03, 0.05, PALE); }
  for (const e of [edges(STUDIOS)[1], edges(STUDIOS)[2], edges(NORTH)[1]]) { // one long strip of windows
    const W = along(e), n = Math.floor((e.len - 4) / 1.6);
    for (const i of range(n)) if (hash01(i * 3.7 + e.len) < 0.8) field(f.fine, W, hash01(i * 5.1) < 0.4 ? ROOM : DARK, 2 + i * 1.6, 2 + i * 1.6 + 1.5, 1.5, 3, 0.04);
  }
}

// The office. Local frame: metres east and south of the origin, not turned.
const OFFICE_AT = [-1072, -672], map = (list) => list.map(([x, y]) => [x - OFFICE_AT[0], -y - OFFICE_AT[1]]);
const FLOORS = map([[-1105.2, 681.7], [-1085, 703.7], [-1064.8, 697.1], [-1038.6, 672.1], [-1048.3, 642.6], [-1070.1, 650.1]]);
const BASE = map([[-1104.2, 682.1], [-1085, 702.8], [-1065.3, 696.4], [-1039.6, 672], [-1052.6, 634.2]]);
const ATRIUM = map([[-1074.9, 691.8], [-1052.9, 671.5], [-1056.8, 662], [-1070.7, 666.2], [-1083.8, 681.1]]);

const inward = (P) => P.n.map((v) => -v);
function office(p, f, drop) {
  const base = edges(BASE), skin = edges(FLOORS);
  const LOW = 5, HIGH = 19.3, STOREY = (HIGH - LOW) / 4;
  // The ground floor: large panes between rust-brown posts under a band of the same metal; the terrace on it.
  f.walls(BASE, -drop, 0.25, STEEL); f.walls(BASE, 0.25, 3.7, DARK); f.walls(BASE, 3.7, LOW, RUST); top(f, BASE, LOW - 0.02, ROOF);
  for (const e of base) {
    const P = along(e), n = Math.round(e.len / 2.3), w = e.len / n;
    for (const i of range(n)) { if (hash01(i * 2.9 + e.len) < 0.5) field(f.fine, P, ROOM, i * w, (i + 1) * w, 0.25, 3.7, 0.02); }
    for (const i of range(n + 1)) { const [x, , z] = P(i * w, 0); f.block(x, z, ...e.n, 0.22, 0.05, 3.9, 0.3, RUST); }
  }
  const free = ([x, , z]) => skin.some(({ a, n }) => (x - a[0]) * n[0] + (z - a[1]) * n[1] > 0.1); // not inside the floors
  for (const e of base.slice(3)) { // the railing of the terrace, where there is one
    const P = along(e), on = range(Math.floor(e.len / 0.3) + 1).map((i) => i * 0.3).filter((t) => free(P(t, 0, -0.1)));
    ledge(f, P, STEEL, on[0], on.at(-1) + 0.03, LOW + 1.05, LOW + 1.12, -0.08, -0.14);
    f.fine.quad(STEEL, P(on[0], LOW + 1.05, -0.14), P(on.at(-1), LOW + 1.05, -0.14), P(on.at(-1), LOW + 1.12, -0.14), P(on[0], LOW + 1.12, -0.14), inward(P));
    for (const t of on) for (const [d, n] of [[-0.1, P.n], [-0.12, inward(P)]]) f.fine.quad(STEEL, P(t, LOW, d), P(t + 0.03, LOW, d), P(t + 0.03, LOW + 1.05, d), P(t, LOW + 1.05, d), n);
  }
  // Four floors behind the skin of glass: red wood with windows in groups, a thin dark line at each floor and between the panes.
  top(f, FLOORS, LOW - 0.12, STEEL, DOWN); f.walls(FLOORS, LOW - 0.12, LOW, STEEL);
  for (const e of skin) {
    const P = along(e), n = Math.round(e.len / 1.35), w = e.len / n;
    f.quad(RED, P(0, LOW), P(e.len, LOW), P(e.len, HIGH), P(0, HIGH), P.n);
    for (const k of range(4)) {
      const y = LOW + k * STOREY;
      for (let i = 1; i < n - 1;) { const wide = Math.min(n - 1 - i, 3 + Math.floor(hash01(k * 3.1 + i * 1.7 + e.len) * 3)); for (const j of range(wide)) field(f, P, hash01(i + j * 2.3 + k * 7.9) < 0.4 ? BLUE_LIT : BLUE, (i + j) * w, (i + j + 1) * w, y + 0.75, y + 3.05, 0.02); i += wide + 1; }
      field(f.fine, P, STEEL, 0, e.len, y - 0.07, y + 0.07, 0.06);
    }
    for (const i of range(n + 1)) field(f.fine, P, LINE, i * w - 0.02, i * w + 0.02, LOW, HIGH, 0.05);
  }
  f.band(FLOORS, HIGH - 0.12, HIGH + 0.1, 0.07, STEEL); top(f, FLOORS, HIGH, ROOF);
  f.walls(ATRIUM, HIGH, HIGH + 0.6, GREY); top(f, ATRIUM, HIGH + 0.6, SKYLIGHT);
  ledge(f, along(base[1]), STEEL, 1, 18, 4.4, 4.6, 3.5);
}

const POINT = [-1095.2, -492.3], HEADING = 73.17, world = worldOf(POINT, HEADING);
export default [
  { name: 'Kanalhuset, Lundbyhamnen', origin: POINT, heading: HEADING, at: world([80, -40]), door: [40, -3], open: true, fine: true, tall: 14, build: kanalhuset, solids: [HALLS, STUDIOS, NORTH, LINK] },
  { name: 'The office by Lundbyhamnen', origin: OFFICE_AT, heading: 0, at: OFFICE_AT, door: [34, 0], open: true, fine: true, build: office, solids: [BASE] },
];
