// Kvilleskolan at Herkulesgatan 9, the board school of 1910 (a music school today): mottled yellow-brown brick on a high basement, stepped gables under red sheet, two arched doors in a middle part that stands forward.
// Plan and eaves: the city's base map; roof and chimneys: its aerial photo of 2025; street front and south-western gable: two photos, heights scaled in them (docs/reference/vaderkvarnsgatan-kvilleskolan.md).
// Guesses: the north-eastern gable (as the other one, without the stair) and the back towards the yard (windows as in the street front).
import { paint } from '../../core/landmark-kit.js';
import { UP, board, field, ledge, range } from './boards.js';
import { corbels, gableCorbels } from './masonry.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#aa815b', 129), DARK = paint('#57403c', 'brick'), PALE = paint('#ae8963', 129), STONE = paint('#8f897c', 'granite'), WOOD = paint('#583a30', 0), DOOR = paint('#54342a', 'wood'), RED = paint('#7d3f3b', 'copper'), EDGE = paint('#71322f', 0);
const IRON = paint('#3b3d3e', 0), HATCH = paint('#2c3339', 'pane'), LETTER = paint('#8d8f8a', 0);
const X = 10.98, Z = 9.74, MID = 3.65, OUT = 0.36, EAVE = 11.9, RIDGE = 16.3, HIP = 13.6, LIFT = 0.35, FLOOR = 0.95; // half the length and depth, the middle part's half width and how far it stands forward; heights over the street
const roofAt = (z) => RIDGE - ((RIDGE - EAVE) * Math.abs(z)) / Z;

/** A flat arch of bricks over an opening at `t`: `half` as wide, from `y` at its ends up by `rise`, `thick` high. */
function bow(f, P, hex, t, y, half, rise, thick, d = 0.02, n = 8) {
  const q = (i, k) => { const s = (2 * i) / n - 1; return P(t + s * half * (1 + (k * thick) / half / 2), y + rise * (1 - s * s) + k * thick, d); };
  for (const i of range(n)) f.quad(hex, q(i, 0), q(i + 1, 0), q(i + 1, 1), q(i, 1), P.n);
}
/** An arched window with brown bars, a sill of brick, and dark bricks over its arch. */
function light(f, P, t, y, w, h, cols, { rise = 0.24, over = 0.34, rail = 1 } = {}) {
  const [x, , z] = P(t, 0);
  f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: WOOD, fw: 0.07, out: 0.015, arch: rise, bars: [cols - 1, 0], bar: WOOD, thick: 0.05, depth: 0.2 });
  if (rail) f.quad(WOOD, P(t - w / 2, y + h * 0.56, -0.165), P(t + w / 2, y + h * 0.56, -0.165), P(t + w / 2, y + h * 0.56 + 0.1, -0.165), P(t - w / 2, y + h * 0.56 + 0.1, -0.165), P.n);
  ledge(f, P, PALE, t - w / 2 - 0.12, t + w / 2 + 0.12, y - 0.2, y - 0.07, 0.09);
  if (over) bow(f, P, DARK, t, y + h - rise + over, w / 2 + 0.16, rise + 0.04, 0.13);
}
const cellar = (f, P, t) => { for (const s of [-0.52, 0.52]) light(f, P, t + s, 0.75, 0.72, 1.2, 2, { rise: 0.12, over: 0.24, rail: 0 }); };
/** Two floors of one bay of the long fronts, over a pair of basement windows. */
function bay(f, P, t) { light(f, P, t, 3.4, 2.1, 2.65, 3); light(f, P, t, 7.6, 2.1, 2.65, 3); cellar(f, P, t); }
/** A raking edge of red sheet on the parapet `P`, from (t0, y0) to (t1, y1), over a wall 0.4 m thick. */
function coping(f, P, t0, y0, t1, y1) {
  const s = Math.sign(t1 - t0), up = [P.u[0] * -s * (y1 - y0), Math.abs(t1 - t0), P.u[2] * -s * (y1 - y0)];
  f.quad(RED, P(t0, y0, 0.1), P(t1, y1, 0.1), P(t1, y1, -0.5), P(t0, y0, -0.5), up);
  f.quad(EDGE, P(t0, y0 - 0.2, 0.1), P(t1, y1 - 0.2, 0.1), P(t1, y1, 0.1), P(t0, y0, 0.1), P.n);
  f.quad(EDGE, P(t0, y0 - 0.2, -0.5), P(t1, y1 - 0.2, -0.5), P(t1, y1, -0.5), P(t0, y0, -0.5), P.n.map((v) => -v));
  f.quad(BRICK, P(t0, y0 - 0.8, -0.4), P(t1, y1 - 0.8, -0.4), P(t1, y1, -0.4), P(t0, y0, -0.4), P.n.map((v) => -v)); // the parapet's back
}
/** A block of brick under a sheet lid on a gable: at its top or at its foot. */
function stub(f, P, t, y0, y1, w) {
  const [x, , z] = P(t, 0, -0.53), n = [P.n[0], P.n[2]];
  f.block(x, z, ...n, w, y0, y1, 0.66, BRICK); f.back(x, z, ...n, w, y0, y1, BRICK);
  const [a, , b] = P(t, 0, -0.6); f.block(a, b, ...n, w + 0.16, y1, y1 + 0.14, 0.78, EDGE); f.back(a, b, ...n, w + 0.16, y1, y1 + 0.14, EDGE);
}

function gable(f, P, foot) {
  const top = RIDGE + LIFT, low = EAVE + LIFT;
  f.quad(BRICK, P(-Z, foot), P(Z, foot), P(Z, low), P(-Z, low), P.n); f.tri(BRICK, P(-Z, low), P(Z, low), P(0, top), P.n);
  coping(f, P, -Z - 0.1, low, 0, top); coping(f, P, Z + 0.1, low, 0, top); stub(f, P, 0, top - 0.5, top + 0.55, 1);
  const [x, , z] = P(0, 0); gableCorbels(f, x, z, P.n[0], P.n[2], Z - 0.6, low - 0.35, top - 0.35, PALE, { pitch: 0.62, w: 0.3, h: 0.34, d: 0.1 });
  for (const y of [3.3, 7.35]) for (const t of [-0.85, 0.85]) light(f, P, t, y, 1.1, 2.7, 2, { rise: 0.16, over: y > 5 ? 0 : 0.34 });
  bow(f, P, DARK, 0, 10.35, 1.75, 0.5, 0.13);
  for (const [t, w] of [[-3.6, 1.35], [-0.8, 1.05], [0.8, 1.05], [3.6, 1.35]]) light(f, P, t, 11.15, w, 1.5, 2, { rise: 0.14, over: 0.24, rail: 0 });
  for (const t of [-6.6, -3.4, 3.4, 6.6]) cellar(f, P, t);
  bow(f, P, DARK, 0, 14.35, 0.42, 0.42, 0.1); bow(f, P, DARK, 0, 14.33, 0.42, -0.42, -0.1); // a round field near the top
  field(f, P, STONE, -Z, Z, foot, 0.45, 0.06); f.quad(STONE, P(-Z, 0.45, 0), P(Z, 0.45, 0), P(Z, 0.45, 0.06), P(-Z, 0.45, 0.06), UP);
  for (const y of [2.72, 10.78]) field(f, P, DARK, -Z, Z, y, y + 0.14, 0.015);
}
/** A long front: two bays on each side of the middle part, whose gable rises over the eaves. `P` lies on the wall, `Q` on the middle part. */
function front(f, P, Q, foot, out, doors) {
  for (const s of [-1, 1]) {
    const [t0, t1] = s < 0 ? [-X, -MID] : [MID, X];
    field(f, P, BRICK, t0, t1, foot, EAVE); field(f, P, STONE, t0, t1, foot, 0.45, 0.06); f.quad(STONE, P(t0, 0.45, 0), P(t1, 0.45, 0), P(t1, 0.45, 0.06), P(t0, 0.45, 0.06), UP);
    for (const y of [2.72, 6.72, 10.95]) field(f, P, DARK, t0, t1, y, y + 0.14, 0.015);
    for (const t of [5.7, 8.85]) bay(f, P, s * t);
    const a = P(t0, 0), b = P(t1, 0); corbels(f, { a: [a[0], a[2]], b: [b[0], b[2]], n: [P.n[0], P.n[2]], len: t1 - t0 }, EAVE - 0.5, PALE, { pitch: 0.42, w: 0.2, h: 0.3, d: 0.14 });
    ledge(f, P, PALE, t0, t1, EAVE - 0.34, EAVE - 0.12, 0.18); // under the roof's edge
    // The side of the middle part: forward of the wall, and over the eaves back into the roof.
    const side = P.u.map((v) => v * s), z = (Z * (RIDGE - HIP)) / (RIDGE - EAVE);
    if (out) f.quad(BRICK, P(s * MID, foot, 0), P(s * MID, foot, out), P(s * MID, HIP, out), P(s * MID, HIP, 0), side);
    f.tri(BRICK, P(s * MID, EAVE, 0), P(s * MID, HIP, 0), P(s * MID, HIP, z - Z), side);
    f.quad(RED, P(0, RIDGE, -Z), P(0, RIDGE, out - 0.3), P(s * MID, HIP, out - 0.3), P(s * MID, HIP, z - Z), [side[0], 1.2, side[2]]);
    coping(f, Q, s * (MID + 0.05), HIP + 0.55, 0, RIDGE + 0.45); stub(f, Q, s * (MID - 0.32), HIP - 0.3, HIP + 0.75, 0.75);
    if (out) ledge(f, P, PALE, s < 0 ? -MID - 0.1 : MID, s < 0 ? -MID : MID + 0.1, EAVE, HIP + 0.3, out);
  }
  const top = RIDGE + 0.45, low = HIP + 0.55;
  field(f, Q, BRICK, -MID, MID, foot, low); f.tri(BRICK, Q(-MID, low), Q(MID, low), Q(0, top), Q.n); stub(f, Q, 0, top - 0.5, top + 0.55, 0.85);
  const [x, , z] = Q(0, 0); gableCorbels(f, x, z, Q.n[0], Q.n[2], MID - 0.7, low - 0.1, top - 0.45, PALE, { pitch: 0.55, w: 0.28, h: 0.32, d: 0.1 });
  for (const t of [-0.95, 0.95]) light(f, Q, t, 7.6, 1.25, 2.75, 2, { rise: 0.18, over: 0 });
  bow(f, Q, DARK, 0, 10.45, 2, 0.55, 0.13); ledge(f, Q, PALE, -2.3, 2.3, 11.1, 11.24, 0.08);
  for (const t of [-1.2, 0, 1.2]) light(f, Q, t, 11.45, 0.85, 1.65, 1, { rise: 0.1, over: 0.2 });
  bow(f, Q, DARK, 0, 14.6, 0.4, 0.4, 0.1); bow(f, Q, DARK, 0, 14.58, 0.4, -0.4, -0.1);
  if (!doors) { for (const t of [-0.95, 0.95]) { light(f, Q, t, 3.4, 1.25, 2.65, 2, { rise: 0.18 }); cellar(f, Q, t * 1.9); } field(f, Q, STONE, -MID, MID, foot, 0.45, 0.06); return; }
  // Two doors under a wide arch, and the old name of the school over it.
  for (const t of [-1.25, 1.25]) {
    const [u, , v] = Q(t, 0);
    f.window(u, v, Q.n[0], Q.n[2], FLOOR, 1.6, 3.95, { glass: DOOR, frame: PALE, fw: 0.14, out: 0.03, arch: 0.34, bars: [1, 0], bar: WOOD, depth: 0.7, panes: true, fan: true });
    bow(f, Q, DARK, t, 4.85, 0.98, 0.36, 0.14);
  }
  bow(f, Q, PALE, 0, 5.3, 2.75, 0.72, 0.24, 0.06, 12); bow(f, Q, DARK, 0, 5.56, 2.86, 0.74, 0.14, 0.05, 12);
  for (const s of [-1, 1]) { field(f, Q, DARK, s * 2.98 - 0.07, s * 2.98 + 0.07, 4.3, 5.62, 0.03); field(f, Q, STONE, s < 0 ? -MID : 2.2, s < 0 ? -2.2 : MID, foot, 0.45, 0.06); }
  capitals(f, (u, v, d) => Q(u, 6.75 + v, d), 'FOLKSKOLA', 0.075, 0.07, LETTER);
}
/** The iron stair winding down the south-western gable, with a landing at each floor. */
function spiral(p, f, P) {
  const T = -2.9, D = 1.25, R = 0.95, H = 7.3, LOW = 3.2, steps = 38, rise = (i) => (i <= 19 ? (LOW * i) / 19 : LOW + ((H - LOW) * (i - 19)) / 19);
  const spot = (a, r, y) => P(T + Math.cos(a) * r, y, D + Math.sin(a) * r);
  p.limb(P(T, -0.2, D), P(T, H + 1.1, D), 0.06, 0.06, IRON, 6);
  for (const i of range(steps)) {
    const y = rise(i + 1), a = Math.PI * 4 * (i / steps - 1) + 0.2, b = a + 0.4;
    for (const [d, up] of [[0, UP], [-0.05, [0, -1, 0]]]) f.quad(IRON, spot(a, 0.05, y + d), spot(a, R, y + d), spot(b, R, y + d), spot(b, 0.05, y + d), up);
    p.limb(spot(a, R, y), spot(a, R, y + 1), 0.014, 0.014, IRON, 4); if (i) p.limb(spot(a - (Math.PI * 4) / steps, R, rise(i) + 1), spot(a, R, y + 1), 0.022, 0.022, IRON, 4);
  }
  for (const y of [LOW, H]) {
    ledge(f, P, IRON, T + 0.9, 1.7, y - 0.12, y, 1.35);
    for (const h of [0.55, 1.05]) { p.limb(P(T + 0.95, y + h, 1.3), P(1.65, y + h, 1.3), 0.02, 0.02, IRON, 4); p.limb(P(1.65, y + h, 1.3), P(1.65, y + h, 0), 0.02, 0.02, IRON, 4); }
    for (const t of [T + 0.95, -0.7, 0.5, 1.65]) p.limb(P(t, y, 1.3), P(t, y + 1.05, 1.3), 0.02, 0.02, IRON, 4);
    for (const t of [T + 1, 1.6]) p.limb(P(t, y - 1.1, 0), P(t, y - 0.1, 1.2), 0.03, 0.03, IRON, 4);
  }
}

function build(p, f, drop) {
  const foot = -drop - 0.5, street = board([0, Z], [1, 0], [0, 1]), yard = board([0, -Z], [-1, 0], [0, -1]), west = board([-X, 0], [0, 1], [-1, 0]), east = board([X, 0], [0, -1], [1, 0]);
  front(f, street, board([0, Z + OUT], [1, 0], [0, 1]), foot, OUT, true); front(f, yard, yard, foot, 0, false);
  gable(f, west, foot); gable(f, east, foot);
  for (const [s, up] of [[1, 1.15], [-1, 0.5]]) { stub(f, west, s * (Z - 0.42), EAVE - 0.3, EAVE + up, 0.85); stub(f, east, s * (0.42 - Z), EAVE - 0.3, EAVE + up, 0.85); } // over the corners, higher at the street
  for (const s of [-1, 1]) {
    const over = Z + 0.32, y = roofAt(over);
    for (const [x0, x1] of [[-X + 0.35, -MID], [-MID, MID], [MID, X - 0.35]]) {
      const middle = x0 === -MID, z = middle ? Z : over; // under the middle part's own roof the eaves stop at the wall
      f.quad(RED, [x0, roofAt(z), s * z], [x1, roofAt(z), s * z], [x1, RIDGE, 0], [x0, RIDGE, 0], [0, 1, s * 0.45]);
      if (!middle) f.quad(EDGE, [x0, y - 0.16, s * over], [x1, y - 0.16, s * over], [x1, y, s * over], [x0, y, s * over], [0, 0, s]);
    }
    for (const x of [-7.6, 7.6]) f.drain({ a: [x < 0 ? -X : MID, s * Z], b: [x < 0 ? -MID : X, s * Z], n: [0, s], len: X - MID }, x < 0 === s > 0 ? 3.7 : 3.6, 0.2, EAVE - 0.5);
  }
  for (const x of [6, 2.9, -0.6, -4.2, -8.3]) { p.box(1.25, 2.7, 0.8, BRICK, x, 15.95, -0.95); p.box(1.4, 0.22, 0.95, DARK, x, 17.41, -0.95); }
  for (const x of [7, 3.1, -4.1, -8.2]) { const [a, b] = [1.8, 2.7]; f.quad(HATCH, [x - 0.45, roofAt(b) + 0.08, b], [x + 0.45, roofAt(b) + 0.08, b], [x + 0.45, roofAt(a) + 0.08, a], [x - 0.45, roofAt(a) + 0.08, a], [0, 1, 0.45]); }
  p.steps(0, Z + OUT, 0, 1, 4.6, FLOOR, 1.3);
  spiral(p, f, west);
}

const ring = [[-X, -Z], [X, -Z], [X, Z], [MID, Z], [MID, Z + OUT], [-MID, Z + OUT], [-MID, Z], [-X, Z]];
export default [{ name: 'Kvilleskolan', at: [-1072, -1166], origin: [-1072.1, -1166.45], heading: 52.76, door: [0, Z + 3.4], solids: [ring, [[-X, -4], [-X - 2.3, -4], [-X - 2.3, -1.8], [-X, -1.8]]], tall: RIDGE, open: true, build }]; // open: the map's outline lies 1.3 m further south-east
