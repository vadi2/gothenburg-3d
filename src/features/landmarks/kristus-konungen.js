// Kristus Konungens katolska kyrka (C. E. Rosell, 1937-38) at Parkgatan and Heden: a nave of yellow and pink brick under a low roof of grey-violet sheet, three deep arches over a flight of steps and a round relief in
// the front, a bell tower with three openings a side beside it, lower aisles that end in a bay, and a low wing under red sheet behind. Outlines, heights and the steps are the city's base map's, the front, the tower and the
// side to Parkgatan are read off two photos, the roofs off the city's aerial photo of 2025 (docs/reference/kristus-konungens-kyrka.md). Guesses: the pitch of the nave's roof, and the whole side towards the yard.
// Local frame: x along the nave towards the front, z towards Parkgatan, y = 0 at SEA metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';
import { rect } from './facade.js';

const SEA = 3.7, BRICK = paint('#b39b83', 129), PINK = paint('#b98f7a', 129), DEEP = paint('#7d5f4c', 'brick'), ARCH = paint('#b39878', 0), JOINT = paint('#8a7060', 0), STONE = paint('#a89d86', 0), EDGE = paint('#45393a', 0), GRANITE = paint('#a39c8d', 'granite'), RELIEF = paint('#a4583c', 0), HOLLOW = paint('#7e4230', 0), IRON = paint('#2f3030', 0), CORRUGATED = paint('#878d8c', 0), JOINT_GREY = paint('#6e7473', 0), BOWL = paint('#33332f', 0), FLOWERS = paint('#d9bd3c', 0);
const SHEET = paint('#7d7072', 'roofing'), RED = paint('#b8564c', 'roofing'), COPPER = paint('#8fc4ad', 0), PATINA = paint('#6f9f8b', 0), DARK = paint('#1d1b1a', 0), OAK = paint('#4a3424', 'wood'), GLASS = paint('#2f3a40', 'enamel');
const X0 = -17.8, X1 = 17.5, Z0 = -6.6, Z1 = 6.1, MID = (Z0 + Z1) / 2, EAVE = 13.15, RIDGE = 15.7; // the nave
const TOWER = [8.8, 14.3, 3.7, 10.6], TOP = 32.4, SILL = 25.9;
const NORTH = [-7.7, 14.3, -8.4, 6.7], SOUTH = [-7.7, 8.8, 8.2, 6.55]; // the aisles: from, to, outer wall, eaves
const WING = [-22, -13.2, -11.2, 10.4], LOW = 4.3, HIGH = 6.9; // its roof falls towards the back
const BAYS = [[-13.2, -7.7, -11.2, -1], [-13.2, -7.7, 10.4, 1]], BAY = 6.6; // where the aisles end: from, to, outer wall, side
const STEPS = { x: 18.5, z: [-5.5, 4.2], y: 0.8, n: 5, out: [0.27, 0.33, 0.25] }; // the top step, how many more, and how much wider each is: before the front, to the north, to the south
const FRONT = board([X1, Z1], [0, -1], [1, 0]), WIDE = Z1 - Z0;

/** Points of a round arch from left to right: `t` its middle, `r` its radius, springing at `y`. */
const arc = (t, r, y, n) => range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [t + Math.cos(a) * r, y + Math.sin(a) * r]; });

/** Wall from y0 to y1 (or to a slanting edge `top(t)`) with round-arched holes [middle, half width, foot, springing], without `sill` where a floor lies in them. */
function pierced(f, P, hex, t0, t1, y0, top, holes, depth, inside = hex, sill = true) {
  const strip = (a, b, ya, yb) => { if (b - a > 0.001) f.quad(hex, P(a, ya), P(b, yb), P(b, top(b)), P(a, top(a)), P.n); };
  let t = t0;
  for (const [m, r, foot, spring] of holes) {
    strip(t, m - r, y0, y0); if (foot > y0) field(f, P, hex, m - r, m + r, y0, foot);
    const q = arc(m, r, spring, 12);
    q.slice(1).forEach((b, i) => { const a = q[i]; strip(a[0], b[0], a[1], b[1]); f.quad(inside, P(...a), P(...b), P(...b, -depth), P(...a, -depth), [P.u[0] * (m - (a[0] + b[0]) / 2), spring - (a[1] + b[1]) / 2, P.u[2] * (m - (a[0] + b[0]) / 2)]); });
    for (const [u, s] of [[m - r, 1], [m + r, -1]]) f.quad(inside, P(u, foot), P(u, foot, -depth), P(u, spring, -depth), P(u, spring), P.u.map((v) => v * s));
    if (sill) f.quad(inside, P(m - r, foot), P(m + r, foot), P(m + r, foot, -depth), P(m - r, foot, -depth), UP);
    t = m + r;
  }
  strip(t, t1, y0, y0);
}
/** A ring of bricks on edge round an arch, cut `half` a pier beside its middle, where the next one begins. */
function voussoirs(f, P, m, r, y, w, half) {
  const cut = (q) => q.map(([t, v]) => [Math.min(m + half, Math.max(m - half, t)), v]), a = arc(m, r + 0.03, y, 16), b = cut(arc(m, r + w, y, 16));
  for (const i of range(16)) f.quad(i % 2 ? ARCH : BRICK, P(...a[i], 0.02), P(...a[i + 1], 0.02), P(...b[i + 1], 0.02), P(...b[i], 0.02), P.n);
  for (const i of range(16)) { const c = cut(arc(m, r + w + 0.04, y, 16)); f.quad(JOINT, P(...b[i], 0.022), P(...b[i + 1], 0.022), P(...c[i + 1], 0.022), P(...c[i], 0.022), P.n); }
}
/** A slim round-arched window with a stone sill, laid on the wall. */
function slit(f, P, m, r, y0, spring, d = 0.02) {
  field(f, P, GLASS, m - r, m + r, y0, spring, d); const q = arc(m, r, spring, 8); for (const i of range(8)) f.tri(GLASS, P(m, spring, d), P(...q[i], d), P(...q[i + 1], d), P.n);
  for (let y = y0 + 0.6; y < spring; y += 0.6) field(f, P, DARK, m - r, m + r, y - 0.015, y + 0.015, d + 0.006); field(f, P, DARK, m - 0.02, m + 0.02, y0, spring + r, d + 0.006);
  ledge(f, P, STONE, m - r - 0.08, m + r + 0.08, y0 - 0.12, y0, 0.1);
}
function disc(f, P, hex, t, y, r, d) { const q = (i) => P(t + Math.cos((i * Math.PI) / 12) * r, y + Math.sin((i * Math.PI) / 12) * r, d); for (const i of range(24)) f.tri(hex, P(t, y, d), q(i), q(i + 1), P.n); }

function build(p, f, drop, ground) {
  const foot = -drop, porch = STEPS.y, nave = (P, len, hex = BRICK) => field(f, P, hex, 0, len, foot, EAVE), rake = (z) => RIDGE - (Math.abs(z - MID) / (WIDE / 2)) * (RIDGE - EAVE);
  // The front: a gable with three deep arches down to the ground.
  const arches = [-1, 0, 1].map((k) => [WIDE / 2 + k * 1.98, 0.78, porch, 10.15]), DEPTH = 1.9;
  pierced(f, FRONT, BRICK, 0, WIDE, foot, (t) => rake(Z1 - t), arches, 0.62, BRICK, false); for (const [m, r, , y] of arches) voussoirs(f, FRONT, m, r, y, 0.36, 0.99);
  { // Behind them a porch: brick all round, one door in the middle under a carved round, a small window on each side of it, and three tall windows above.
    const a = arches[0][0] - 1.1, b = arches[2][0] + 1.1, B = (t, y, d = 0) => FRONT(t, y, d - DEPTH); B.n = FRONT.n; B.u = FRONT.u;
    field(f, B, DEEP, a, b, foot, 11.4);
    for (const [t, s] of [[a, 1], [b, -1]]) f.quad(DEEP, FRONT(t, foot, -0.6), FRONT(t, foot, -DEPTH), FRONT(t, 11.4, -DEPTH), FRONT(t, 11.4, -0.6), FRONT.u.map((v) => v * s));
    f.quad(DEEP, FRONT(a, 11.4, -0.6), FRONT(b, 11.4, -0.6), FRONT(b, 11.4, -DEPTH), FRONT(a, 11.4, -DEPTH), DOWN);
    f.quad(GRANITE, FRONT(a, porch), FRONT(b, porch), FRONT(b, porch, -DEPTH), FRONT(a, porch, -DEPTH), UP);
    const m = WIDE / 2, q = arc(m, 0.72, porch + 2.7, 10);
    ledge(f, B, STONE, m - 0.8, m + 0.8, porch, porch + 2.7, 0.05); for (const i of range(10)) f.tri(STONE, B(m, porch + 2.7, 0.05), B(...q[i], 0.05), B(...q[i + 1], 0.05), B.n);
    field(f, B, OAK, m - 0.62, m + 0.62, porch, porch + 2.5, 0.065); field(f, B, DARK, m - 0.012, m + 0.012, porch, porch + 2.5, 0.07);
    for (const [t] of arches) { slit(f, B, t, 0.46, 5.6, 9.4); if (t !== m) slit(f, B, t, 0.2, porch + 1.3, porch + 2.1); }
    for (const [m, r] of arches) field(f, FRONT, DEEP, m - r, m + r, 10.95, 11.4, -0.62); // the wall behind the crowns
  }
  disc(f, FRONT, ARCH, WIDE / 2, EAVE, 0.86, 0.025); disc(f, FRONT, HOLLOW, WIDE / 2, EAVE, 0.76, 0.03);
  for (const [u, y, r, d] of [[0, 0.32, 0.17, 0.2], [0, -0.05, 0.3, 0.17], [-0.16, -0.38, 0.27, 0.14], [0.2, -0.38, 0.27, 0.15], [0.42, 0.12, 0.13, 0.12], [-0.42, 0.02, 0.15, 0.13]]) disc(f, FRONT, RELIEF, WIDE / 2 + u, EAVE + y, r, d); // Christ on a throne, as rounded masses
  // Its thin dark edge up the gable, and a cross in a ring.
  for (const [a, b] of [[-0.12, WIDE / 2], [WIDE / 2, WIDE + 0.12]]) for (const [lo, hi, d, hex] of [[0.1, 0.32, 0.08, ARCH], [0.32, 0.5, 0.2, EDGE]]) {
    const h = (t) => rake(Z1 - t) - 0.3, q = (t, y, o) => FRONT(t, h(t) + y, o), s = a < 0 ? -1 : 1;
    f.quad(hex, q(a, lo, d), q(b, lo, d), q(b, hi, d), q(a, hi, d), FRONT.n); f.quad(hex, q(a, lo, 0), q(b, lo, 0), q(b, lo, d), q(a, lo, d), DOWN); f.quad(EDGE, q(a, hi, -0.3), q(b, hi, -0.3), q(b, hi, d), q(a, hi, d), UP);
    f.quad(EDGE, q(a, lo, -0.3), q(b, lo, -0.3), q(b, hi, -0.3), q(a, hi, -0.3), FRONT.n.map((v) => -v));
    const e = s < 0 ? a : b; f.quad(hex, q(e, lo, -0.3), q(e, lo, d), q(e, hi, d), q(e, hi, -0.3), FRONT.u.map((v) => v * s));
  }
  const cx = X1 - 0.1, cy = RIDGE + 1.35; p.box(0.13, 2, 0.16, COPPER, cx, RIDGE + 1.1, MID); p.box(0.13, 0.16, 1.3, COPPER, cx, cy, MID);
  for (const i of range(12)) { const v = (k) => [cx, cy + Math.sin((k * Math.PI) / 6) * 0.42, MID + Math.cos((k * Math.PI) / 6) * 0.42]; p.limb(v(i), v(i + 1), 0.05, 0.05, COPPER, 4); }
  p.box(0.5, 0.3, 0.5, HOLLOW, cx, RIDGE + 0.3, MID); // its foot of copper
  for (const [x, z, y] of [[X1 + 0.1, Z1 - 0.2, EAVE - 0.1], [BAYS[1][1] + 0.1, BAYS[1][2] - 0.25, BAY]]) p.limb([x, 0.1, z], [x, y, z], 0.07, 0.07, PATINA, 6); // downpipes
  { // Six steps of granite before the arches and round both ends, two rails and two bowls of flowers.
    const { x, z: [z0, z1], y, n, out: [o, l, r] } = STEPS, low = Math.min(ground(x + 1.5, z0), ground(x + 1.5, z1), ground(x + 1.5, MID)) - 0.4, rise = (y + 0.2) / (n + 1);
    for (const i of range(n + 1)) { const b = x + o * i, c = z0 - l * i, d = z1 + r * i, h = y - rise * i, k = i < n ? h - rise - 0.05 : low; p.box(b - X1, h - k, d - c, GRANITE, (b + X1) / 2, (h + k) / 2, (c + d) / 2); }
    p.bare([X1, z0 - l * n], [x + o * n, z0 - l * n], [x + o * n, z1 + r * n], [X1, z1 + r * n]);
    for (const z of [-2.4, 0.2]) { const a = [x - 0.15, y + 0.9, z], b = [x + o * n + 0.1, y - rise * n + 0.75, z]; p.limb(a, b, 0.025, 0.025, IRON, 5); p.limb([a[0], y, z], a, 0.02, 0.02, IRON, 5); p.limb([b[0] - 0.1, y - rise * n - 0.1, z], [b[0] - 0.1, b[1] + 0.03, z], 0.02, 0.02, IRON, 5); }
    for (const z of [arches[0][0], arches[2][0]].map((t, i) => Z1 - t + (i ? -1.55 : 1.35))) { p.cyl(0.3, 0.22, 0.42, 10, BOWL, X1 + 0.45, y + 0.21, z); p.ball(0.3, FLOWERS, X1 + 0.45, y + 0.46, z); }
  }

  // The nave behind, its roof and windows high in the walls.
  const LEN = X1 - X0, sideS = board([X0, Z1], [1, 0], [0, 1]), sideN = board([X1, Z0], [-1, 0], [0, -1]), back = board([X0, Z0], [0, 1], [-1, 0]);
  nave(sideS, LEN); nave(sideN, LEN); nave(back, WIDE); f.tri(BRICK, back(0, EAVE), back(WIDE, EAVE), back(WIDE / 2, RIDGE), back.n);
  for (const s of [-1, 1]) {
    const e = s < 0 ? Z0 - 0.35 : Z1 + 0.35, y = EAVE - (0.35 * (RIDGE - EAVE)) / (WIDE / 2), a = X0 - 0.2, b = X1 - 0.02;
    f.quad(SHEET, [a, y + 0.05, e], [b, y + 0.05, e], [b, RIDGE + 0.05, MID], [a, RIDGE + 0.05, MID], [0, 1, s * 0.4]); f.quad(EDGE, [a, y - 0.1, e], [b, y - 0.1, e], [b, EAVE - 0.1, s < 0 ? Z0 : Z1], [a, EAVE - 0.1, s < 0 ? Z0 : Z1], DOWN); f.quad(EDGE, [a, y - 0.1, e], [b, y - 0.1, e], [b, y + 0.05, e], [a, y + 0.05, e], [0, 0, s]);
  }
  for (let x = -7.2; x < 8; x += 2.8) slit(f, sideS, x - X0, 0.5, 8.1, 11.6); for (let x = -7.2; x < 14; x += 2.8) slit(f, sideN, X1 - x, 0.5, 8.1, 11.6); // the wall by the choir is plain
  // The aisles, under one slope of the same sheet.
  for (const [[a, b, z, y], s, wall] of [[NORTH, -1, Z0], [SOUTH, 1, Z1]]) {
    const P = s > 0 ? board([a, z], [1, 0], [0, 1]) : board([b, z], [-1, 0], [0, -1]); field(f, P, BRICK, 0, b - a, foot, y);
    for (const [x, n] of [[a, -1], [b, 1]]) f.quad(BRICK, [x, foot, z], [x, foot, wall], [x, y + 0.7, wall], [x, y, z], [n, 0, 0]);
    f.quad(SHEET, [a, y, z + s * 0.2], [b, y, z + s * 0.2], [b, y + 0.75, wall], [a, y + 0.75, wall], [0, 1, s * 0.3]); ledge(f, P, EDGE, 0, b - a, y - 0.12, y, 0.2);
    for (let x = -6.1; x < b - 1; x += 3) slit(f, P, s > 0 ? x - a : b - x, 0.36, 2.9, 4.5);
  }
  // Where the aisles end a bay stands out on both sides, as high as they are.
  for (const [a, b, z, s] of BAYS) {
    const wall = s > 0 ? Z1 : Z0, P = s > 0 ? board([a, z], [1, 0], [0, 1]) : board([b, z], [-1, 0], [0, -1]), o = 0.2, w = b - a;
    field(f, P, BRICK, 0, w, foot, BAY); for (const [x, n] of [[a, -1], [b, 1]]) f.quad(BRICK, [x, foot, wall], [x, foot, z], [x, BAY, z], [x, BAY, wall], [n, 0, 0]);
    const e = z + s * o, y = BAY, h = BAY + 0.75, x0 = a - o, x1 = b + o, m = z - s * 2.4; // hipped at the end
    f.quad(SHEET, [x0, y, e], [x1, y, e], [x1 - 2.4, h, m], [x0 + 2.4, h, m], [0, 1, s * 0.3]); f.quad(SHEET, [x1, y, e], [x1, y, wall], [x1 - 2.4, h, wall], [x1 - 2.4, h, m], [0.3, 1, 0]); f.quad(SHEET, [x0, y, e], [x0, y, wall], [x0 + 2.4, h, wall], [x0 + 2.4, h, m], [-0.3, 1, 0]); f.quad(SHEET, [x0 + 2.4, h, m], [x1 - 2.4, h, m], [x1 - 2.4, h, wall], [x0 + 2.4, h, wall], UP);
    ledge(f, P, EDGE, -o, w + o, y - 0.12, y, o); const E = board([b, z], [0, -s], [1, 0]); ledge(f, E, EDGE, -o, Math.abs(z - wall), y - 0.12, y, o);
    slit(f, P, w / 2, 0.36, 2.9, 4.5);
  }
  // The low wing under red sheet, cut by the nave. Towards Parkgatan it is closed with upright sheet.
  const [w0, w1, wn, ws] = WING, slope = (x) => LOW + ((x - w0) / (w1 - w0)) * (HIGH - LOW), wing = (P, len, high, holes, hex = BRICK) => { f.quad(hex, P(0, foot), P(len, foot), P(len, high(len)), P(0, high(0)), P.n); for (const t of holes) { const [x, , z] = P(t, 0, 0.4), g = ground(x, z); if (g > 0.9) continue; ledge(f, P, STONE, t - 0.62, t + 0.62, 0.98, 1.1, 0.1); field(f, P, STONE, t - 0.6, t + 0.6, 1.1, 2.7, 0.02); for (const k of [-1, 1]) field(f, P, GLASS, t + k * 0.28 - 0.25, t + k * 0.28 + 0.25, 1.17, 2.63, 0.03); } };
  const street = board([w0, ws], [1, 0], [0, 1]); wing(street, w1 - w0, (t) => slope(w0 + t), [], CORRUGATED); for (let t = 0.2; t < w1 - w0; t += 0.4) { const h = slope(w0 + t) - 0.16; f.quad(JOINT_GREY, street(t, foot, 0.02), street(t + 0.07, foot, 0.02), street(t + 0.07, h, 0.02), street(t, h, 0.02), street.n); }
  wing(board([w1, wn], [-1, 0], [0, -1]), w1 - w0, (t) => slope(w1 - t), [2.2, 6.4]); wing(board([w0, wn], [0, 1], [-1, 0]), ws - wn, () => LOW, [2.5, 6, 15, 18.5]);
  for (const [z, s] of [[ws, 1], [wn, -1]]) { const e = z + s * 0.2; f.quad(RED, [w0, LOW - 0.16, e], [w1, HIGH - 0.16, e], [w1, HIGH, e], [w0, LOW, e], [0, 0, s]); f.quad(RED, [w0, LOW - 0.16, z], [w1, HIGH - 0.16, z], [w1, HIGH - 0.16, e], [w0, LOW - 0.16, e], DOWN); }
  for (const [z0, z1] of [[wn - 0.2, Z0], [Z1, ws + 0.2]]) f.quad(BRICK, [w1, BAY - 0.2, z0], [w1, BAY - 0.2, z1], [w1, HIGH, z1], [w1, HIGH, z0], [1, 0, 0]); // above the bays, whose roofs are lower
  for (const [x0, x1, z0, z1] of [[w0, w1, wn - 0.2, Z0], [w0, w1, Z1, ws + 0.2], [w0, X0, Z0, Z1]]) f.quad(RED, [x0, slope(x0), z0], [x1, slope(x1), z0], [x1, slope(x1), z1], [x0, slope(x0), z1], UP);

  // The tower.
  const [a, b, c, d] = TOWER, sides = [board([a, d], [1, 0], [0, 1]), board([b, d], [0, -1], [1, 0]), board([b, c], [-1, 0], [0, -1]), board([a, c], [0, 1], [-1, 0])], long = [b - a, d - c, b - a, d - c], ring = rect(a, b, c, d);
  sides.forEach((P, i) => {
    const len = long[i], low = i === 0 ? foot : i === 2 ? EAVE - 2 : foot, step = Math.min(1.5, (len - 1.5) / 3), hex = i ? BRICK : PINK, holes = range(3).map((k) => [len / 2 + step * (k - 1), 0.42, SILL, SILL + 3.7]);
    field(f, P, hex, 0, len, low, SILL - 1); pierced(f, P, hex, 0, len, SILL - 1, () => TOP, holes, 0.55, DEEP);
    for (const [m, r, y0, y] of holes) { voussoirs(f, P, m, r, y, 0.22, step / 2); field(f, P, DARK, m - r, m + r, y0, y + r, -0.55); field(f, P, IRON, m - r, m + r, y0 + 0.95, y0 + 1, -0.06); for (let t = m - r + 0.1; t < m + r; t += 0.13) field(f, P, IRON, t - 0.012, t + 0.012, y0, y0 + 0.95, -0.06); } // a railing in each opening
    ledge(f, P, EDGE, -0.12, len + 0.12, SILL - 0.2, SILL, 0.12); ledge(f, P, EDGE, len / 2 - 2.2, len / 2 + 2.2, SILL - 0.26, SILL + 0.02, 0.22);
    for (const [t, y] of [[[0.25, 19.3], [0.7, 14], [0.2, 6.3], [0.7, 2.4]], [[0.3, 23.4], [0.72, 16.4], [0.29, 8.6], [0.55, 5.4], [0.57, 1.9]]][i] ?? []) slit(f, P, t * len, 0.17, y, y + 0.85); // they light a stair
  });
  f.band(ring, TOP - 0.5, TOP - 0.28, 0.1, EDGE); f.band(ring, TOP - 0.28, TOP, 0.26, EDGE); f.band(ring, TOP, TOP + 0.05, 0.29, EDGE);
  const inner = rect(a + 0.4, b - 0.4, c + 0.4, d - 0.4); for (const [i, P] of [board([a + 0.4, d - 0.4], [1, 0], [0, -1]), board([b - 0.4, d - 0.4], [0, -1], [-1, 0]), board([b - 0.4, c + 0.4], [-1, 0], [0, 1]), board([a + 0.4, c + 0.4], [0, 1], [1, 0])].entries()) { const len = long[i] - 0.8; field(f, P, PATINA, 0, len, TOP - 0.95, TOP + 0.05); f.quad(COPPER, P(-0.4, TOP + 0.05, -0.4), P(len + 0.4, TOP + 0.05, -0.4), P(len, TOP + 0.05), P(0, TOP + 0.05), UP); }
  { const x = (a + b) / 2, z = (c + d) / 2; p.box(0.14, 2.7, 0.16, PATINA, x, TOP + 0.35, z); p.box(0.14, 0.16, 1.4, PATINA, x, TOP + 1.05, z); } // a plain cross
  p.prism(inner, TOP - 1, TOP - 0.95, COPPER, COPPER); p.box(1.1, 0.7, 1.3, DEEP, a + 1.6, TOP - 0.6, c + 2.6);
  f.band(ring, foot, 0.5, 0.06, GRANITE); for (const [P, len] of [[FRONT, WIDE]]) { const l = arches[0][0] - 1.1, r = arches[2][0] + 1.1; field(f, P, GRANITE, 0, l, foot, 0.5, 0.05); field(f, P, GRANITE, r, len, foot, 0.5, 0.05); }
}

/** What stops a bike: the walls of this model, since the map's outline runs up to 5 m beside them. */
const solids = [rect(X0, X1, Z0, Z1), rect(NORTH[0], NORTH[1], NORTH[2], Z0), rect(SOUTH[0], SOUTH[1], Z1, SOUTH[2]), rect(...TOWER), rect(...WING), ...BAYS.map(([a, b, z, s]) => rect(a, b, ...(s > 0 ? [Z1, z] : [z, Z0]))), rect(X1, STEPS.x + STEPS.out[0] * STEPS.n, STEPS.z[0] - STEPS.out[1] * STEPS.n, STEPS.z[1] + STEPS.out[2] * STEPS.n)];

export default [{ name: 'Kristus Konungens katolska kyrka', at: [660, 322], origin: [661, 320.3], heading: 37.3, sea: SEA, door: [X1 + 3.4, MID], hall: true, solids, build }];
