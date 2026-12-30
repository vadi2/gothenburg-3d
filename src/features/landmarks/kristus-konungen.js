// Kristus Konungens katolska kyrka (C. E. Rosell, 1937-38) at Parkgatan and Heden: a nave of red-orange brick under a low roof of grey-violet sheet, three deep arches and a round relief in the front, a bell tower with
// three openings a side beside it, lower aisles, and a low wing under red sheet behind. Outlines and heights are the city's base map's, the front and the tower are read off a photo on Wikimedia Commons, the roofs off the
// city's aerial photo of 2025 (docs/reference/kristus-konungens-kyrka.md). Guesses: the pitch of the nave's roof, what stands behind the arches, and all windows but the front's.
// Local frame: x along the nave towards the front, z towards Parkgatan, y = 0 at SEA metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';
import { rect } from './facade.js';

const SEA = 3.7, BRICK = paint('#a87a58', 'brick'), DEEP = paint('#8a634a', 'brick'), ARCH = paint('#96694c', 0), JOINT = paint('#7c4c38', 0), STONE = paint('#a89d86', 0), GRANITE = paint('#8f8d88', 'granite'), RELIEF = paint('#8a4634', 0), HOLLOW = paint('#5f2f25', 0);
const SHEET = paint('#8b8590', 'roofing'), RED = paint('#b8564c', 'roofing'), COPPER = paint('#8fc4ad', 0), PATINA = paint('#6f9f8b', 0), DARK = paint('#1d1b1a', 0), OAK = paint('#4a3424', 'wood'), GLASS = paint('#2f3a40', 'enamel');
const X0 = -17.8, X1 = 17.5, Z0 = -6.6, Z1 = 6.1, MID = (Z0 + Z1) / 2, EAVE = 13.15, RIDGE = 15.7; // the nave
const TOWER = [8.8, 14.3, 3.7, 10.6], TOP = 32.4, SILL = 25.9;
const NORTH = [-7.5, 14.3, -8.4, 6.7], SOUTH = [-7.5, 8.8, 8.2, 6.55]; // the aisles: from, to, outer wall, eaves
const WING = [-22, -7.5, -10.7, 11], LOW = 4.3, HIGH = 6.9; // its roof falls towards the back
const FRONT = board([X1, Z1], [0, -1], [1, 0]), WIDE = Z1 - Z0;

/** Points of a round arch from left to right: `t` its middle, `r` its radius, springing at `y`. */
const arc = (t, r, y, n) => range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [t + Math.cos(a) * r, y + Math.sin(a) * r]; });

/** Wall from y0 to y1 (or to a slanting edge `top(t)`) with round-arched holes [middle, half width, foot, springing]. */
function pierced(f, P, hex, t0, t1, y0, top, holes, depth, inside = hex) {
  const strip = (a, b, ya, yb) => { if (b - a > 0.001) f.quad(hex, P(a, ya), P(b, yb), P(b, top(b)), P(a, top(a)), P.n); };
  let t = t0;
  for (const [m, r, foot, spring] of holes) {
    strip(t, m - r, y0, y0); if (foot > y0) field(f, P, hex, m - r, m + r, y0, foot);
    const q = arc(m, r, spring, 12);
    q.slice(1).forEach((b, i) => { const a = q[i]; strip(a[0], b[0], a[1], b[1]); f.quad(inside, P(...a), P(...b), P(...b, -depth), P(...a, -depth), [P.u[0] * (m - (a[0] + b[0]) / 2), spring - (a[1] + b[1]) / 2, P.u[2] * (m - (a[0] + b[0]) / 2)]); });
    for (const [u, s] of [[m - r, 1], [m + r, -1]]) f.quad(inside, P(u, foot), P(u, foot, -depth), P(u, spring, -depth), P(u, spring), P.u.map((v) => v * s));
    f.quad(inside, P(m - r, foot), P(m + r, foot), P(m + r, foot, -depth), P(m - r, foot, -depth), UP);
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
  const foot = -drop, nave = (P, len, hex = BRICK) => field(f, P, hex, 0, len, foot, EAVE), rake = (z) => RIDGE - (Math.abs(z - MID) / (WIDE / 2)) * (RIDGE - EAVE);
  // The front: a gable with three deep arches down to the ground.
  const arches = [-1, 0, 1].map((k) => [WIDE / 2 + k * 1.98, 0.78, foot, 10.15]), DEPTH = 1.9;
  pierced(f, FRONT, BRICK, 0, WIDE, foot, (t) => rake(Z1 - t), arches, 0.62); for (const [m, r, , y] of arches) voussoirs(f, FRONT, m, r, y, 0.36, 0.99);
  { // Behind them a porch: brick all round, three doors, and over each a slim window.
    const a = arches[0][0] - 1.1, b = arches[2][0] + 1.1, B = (t, y, d = 0) => FRONT(t, y, d - DEPTH); B.n = FRONT.n; B.u = FRONT.u;
    field(f, B, DEEP, a, b, foot, 11.4);
    for (const [t, s] of [[a, 1], [b, -1]]) f.quad(DEEP, FRONT(t, foot, -0.6), FRONT(t, foot, -DEPTH), FRONT(t, 11.4, -DEPTH), FRONT(t, 11.4, -0.6), FRONT.u.map((v) => v * s));
    f.quad(DEEP, FRONT(a, 11.4, -0.6), FRONT(b, 11.4, -0.6), FRONT(b, 11.4, -DEPTH), FRONT(a, 11.4, -DEPTH), DOWN);
    const y = Math.max(...arches.map(([m]) => { const [x, , z] = FRONT(m, 0, 0.4); return ground(x, z); })) + 0.05;
    f.quad(GRANITE, FRONT(a, y, 0.05), FRONT(b, y, 0.05), FRONT(b, y, -DEPTH), FRONT(a, y, -DEPTH), UP); field(f, FRONT, GRANITE, a, b, foot, y, 0.05);
    for (const [m] of arches) { ledge(f, B, STONE, m - 0.72, m + 0.72, y, y + 2.75, 0.06); field(f, B, OAK, m - 0.6, m + 0.6, y, y + 2.6, 0.075); field(f, B, DARK, m - 0.012, m + 0.012, y, y + 2.6, 0.08); slit(f, B, m, 0.4, 4.6, 8.6); }
    for (const [m, r] of arches) field(f, FRONT, DEEP, m - r, m + r, 10.95, 11.4, -0.62); // the wall behind the crowns
  }
  disc(f, FRONT, ARCH, WIDE / 2, EAVE, 0.86, 0.025); disc(f, FRONT, HOLLOW, WIDE / 2, EAVE, 0.76, 0.03);
  for (const [u, y, r, d] of [[0, 0.32, 0.17, 0.2], [0, -0.05, 0.3, 0.17], [-0.16, -0.38, 0.27, 0.14], [0.2, -0.38, 0.27, 0.15], [0.42, 0.12, 0.13, 0.12], [-0.42, 0.02, 0.15, 0.13]]) disc(f, FRONT, RELIEF, WIDE / 2 + u, EAVE + y, r, d); // Christ on a throne, as rounded masses
  // Its edge of stone up the gable, and a cross in a ring.
  for (const [a, b] of [[-0.12, WIDE / 2], [WIDE / 2, WIDE + 0.12]]) for (const [lo, hi, d] of [[0, 0.24, 0.1], [0.24, 0.5, 0.24]]) {
    const h = (t) => rake(Z1 - t) - 0.3, q = (t, y, o) => FRONT(t, h(t) + y, o), s = a < 0 ? -1 : 1;
    f.quad(STONE, q(a, lo, d), q(b, lo, d), q(b, hi, d), q(a, hi, d), FRONT.n); f.quad(STONE, q(a, lo, 0), q(b, lo, 0), q(b, lo, d), q(a, lo, d), DOWN); f.quad(PATINA, q(a, hi, -0.3), q(b, hi, -0.3), q(b, hi, d), q(a, hi, d), UP);
    f.quad(PATINA, q(a, lo, -0.3), q(b, lo, -0.3), q(b, hi, -0.3), q(a, hi, -0.3), FRONT.n.map((v) => -v));
    const e = s < 0 ? a : b; f.quad(STONE, q(e, lo, -0.3), q(e, lo, d), q(e, hi, d), q(e, hi, -0.3), FRONT.u.map((v) => v * s));
  }
  const cx = X1 - 0.1, cy = RIDGE + 1.35; p.box(0.13, 2, 0.16, COPPER, cx, RIDGE + 1.1, MID); p.box(0.13, 0.16, 1.3, COPPER, cx, cy, MID);
  for (const i of range(12)) { const v = (k) => [cx, cy + Math.sin((k * Math.PI) / 6) * 0.42, MID + Math.cos((k * Math.PI) / 6) * 0.42]; p.limb(v(i), v(i + 1), 0.05, 0.05, COPPER, 4); }
  p.limb([X1 + 0.1, 0.3, Z0 + 0.12], [X1 + 0.1, EAVE - 0.3, Z0 + 0.12], 0.07, 0.07, PATINA, 6);

  // The nave behind, its roof and windows high in the walls.
  const LEN = X1 - X0, sideS = board([X0, Z1], [1, 0], [0, 1]), sideN = board([X1, Z0], [-1, 0], [0, -1]), back = board([X0, Z0], [0, 1], [-1, 0]);
  nave(sideS, LEN); nave(sideN, LEN); nave(back, WIDE); f.tri(BRICK, back(0, EAVE), back(WIDE, EAVE), back(WIDE / 2, RIDGE), back.n);
  for (const s of [-1, 1]) {
    const e = s < 0 ? Z0 - 0.35 : Z1 + 0.35, y = EAVE - (0.35 * (RIDGE - EAVE)) / (WIDE / 2), a = X0 - 0.2, b = X1 - 0.02;
    f.quad(SHEET, [a, y + 0.05, e], [b, y + 0.05, e], [b, RIDGE + 0.05, MID], [a, RIDGE + 0.05, MID], [0, 1, s * 0.4]); f.quad(STONE, [a, y - 0.1, e], [b, y - 0.1, e], [b, EAVE - 0.1, s < 0 ? Z0 : Z1], [a, EAVE - 0.1, s < 0 ? Z0 : Z1], DOWN); f.quad(STONE, [a, y - 0.1, e], [b, y - 0.1, e], [b, y + 0.05, e], [a, y + 0.05, e], [0, 0, s]);
  }
  for (let x = -6; x < 8; x += 3.1) slit(f, sideS, x - X0, 0.42, 8.6, 11.2); for (let x = -6; x < 16; x += 3.1) slit(f, sideN, X1 - x, 0.42, 8.6, 11.2);
  // The aisles, under one slope of the same sheet.
  for (const [[a, b, z, y], s, wall] of [[NORTH, -1, Z0], [SOUTH, 1, Z1]]) {
    const P = s > 0 ? board([a, z], [1, 0], [0, 1]) : board([b, z], [-1, 0], [0, -1]); field(f, P, BRICK, 0, b - a, foot, y);
    for (const [x, n] of [[a, -1], [b, 1]]) f.quad(BRICK, [x, foot, z], [x, foot, wall], [x, y + 0.7, wall], [x, y, z], [n, 0, 0]);
    f.quad(SHEET, [a, y, z + s * 0.2], [b, y, z + s * 0.2], [b, y + 0.75, wall], [a, y + 0.75, wall], [0, 1, s * 0.3]); ledge(f, P, STONE, 0, b - a, y - 0.2, y, 0.2);
    for (let t = 2.2; t < b - a - 1; t += 3.1) slit(f, P, t, 0.34, 2.6, 4.4);
  }
  // The low wing under red sheet, cut by the nave.
  const [w0, w1, wn, ws] = WING, slope = (x) => LOW + ((x - w0) / (w1 - w0)) * (HIGH - LOW), wing = (P, len, high, holes) => { f.quad(BRICK, P(0, foot), P(len, foot), P(len, high(len)), P(0, high(0)), P.n); for (const t of holes) { const [x, , z] = P(t, 0, 0.4), g = ground(x, z); if (g > 0.9) continue; ledge(f, P, STONE, t - 0.62, t + 0.62, 0.98, 1.1, 0.1); field(f, P, STONE, t - 0.6, t + 0.6, 1.1, 2.7, 0.02); for (const k of [-1, 1]) field(f, P, GLASS, t + k * 0.28 - 0.25, t + k * 0.28 + 0.25, 1.17, 2.63, 0.03); } };
  wing(board([w0, ws], [1, 0], [0, 1]), w1 - w0, (t) => slope(w0 + t), [2, 5.5, 9, 12.5]); wing(board([w1, wn], [-1, 0], [0, -1]), w1 - w0, (t) => slope(w1 - t), [2.5, 7, 11.5]); wing(board([w0, wn], [0, 1], [-1, 0]), ws - wn, () => LOW, [2.5, 6, 15, 18.5]);
  for (const [z, n] of [[wn, 1], [Z1, 1]]) { const to = z === wn ? Z0 : ws; wing(board([w1, to], [0, -n], [1, 0]), to - z, () => HIGH, []); }
  for (const [x0, x1, z0, z1] of [[w0, w1, wn - 0.2, Z0], [w0, w1, Z1, ws + 0.2], [w0, X0, Z0, Z1]]) f.quad(RED, [x0, slope(x0), z0], [x1, slope(x1), z0], [x1, slope(x1), z1], [x0, slope(x0), z1], UP);

  // The tower.
  const [a, b, c, d] = TOWER, sides = [board([a, d], [1, 0], [0, 1]), board([b, d], [0, -1], [1, 0]), board([b, c], [-1, 0], [0, -1]), board([a, c], [0, 1], [-1, 0])], long = [b - a, d - c, b - a, d - c], ring = rect(a, b, c, d);
  sides.forEach((P, i) => {
    const len = long[i], low = i === 0 ? foot : i === 2 ? EAVE - 2 : foot, step = (len - 1.5) / 3, holes = range(3).map((k) => [0.75 + step * (k + 0.5), step * 0.34, SILL, SILL + 3.6]);
    field(f, P, BRICK, 0, len, low, SILL - 1); pierced(f, P, BRICK, 0, len, SILL - 1, () => TOP, holes, 0.55, DEEP);
    for (const [m, r, y0, y] of holes) { voussoirs(f, P, m, r, y, 0.22, step / 2); field(f, P, DARK, m - r, m + r, y0, y + r, -0.55); for (let k = 0; k < 5; k++) field(f, P, DEEP, m - r, m + r, y0 + 0.15 + k * 0.32, y0 + 0.25 + k * 0.32, -0.5); }
    ledge(f, P, STONE, 0.55, len - 0.55, SILL - 0.3, SILL - 0.06, 0.24); ledge(f, P, PATINA, 0.52, len - 0.52, SILL - 0.06, SILL, 0.28);
    if (i !== 2) slit(f, P, i === 1 ? len - 1 : len / 2, 0.16, SILL - 2.4, SILL - 1.9);
    if (i === 0) for (const y of [4.6, 11.4, 18.2]) slit(f, P, len / 2, 0.2, y, y + 1);
  });
  f.band(ring, TOP - 0.62, TOP - 0.3, 0.12, STONE); f.band(ring, TOP - 0.3, TOP, 0.3, STONE); f.band(ring, TOP, TOP + 0.05, 0.33, PATINA);
  const inner = rect(a + 0.4, b - 0.4, c + 0.4, d - 0.4); for (const [i, P] of [board([a + 0.4, d - 0.4], [1, 0], [0, -1]), board([b - 0.4, d - 0.4], [0, -1], [-1, 0]), board([b - 0.4, c + 0.4], [-1, 0], [0, 1]), board([a + 0.4, c + 0.4], [0, 1], [1, 0])].entries()) { const len = long[i] - 0.8; field(f, P, PATINA, 0, len, TOP - 0.95, TOP + 0.05); f.quad(COPPER, P(-0.4, TOP + 0.05, -0.4), P(len + 0.4, TOP + 0.05, -0.4), P(len, TOP + 0.05), P(0, TOP + 0.05), UP); }
  p.prism(inner, TOP - 1, TOP - 0.95, COPPER, COPPER); p.box(1.1, 0.7, 1.3, DEEP, a + 1.6, TOP - 0.6, c + 2.6);
  f.band(ring, foot, 0.5, 0.06, GRANITE); for (const [P, len] of [[FRONT, WIDE]]) { const l = arches[0][0] - 1.1, r = arches[2][0] + 1.1; field(f, P, GRANITE, 0, l, foot, 0.5, 0.05); field(f, P, GRANITE, r, len, foot, 0.5, 0.05); }
}

/** What stops a bike: the walls of this model, since the map's outline runs up to 5 m beside them. */
const solids = [rect(X0, X1, Z0, Z1), rect(NORTH[0], NORTH[1], NORTH[2], Z0), rect(SOUTH[0], SOUTH[1], Z1, SOUTH[2]), rect(...TOWER), rect(...WING)];

export default [{ name: 'Kristus Konungens katolska kyrka', at: [660, 322], origin: [661, 320.3], heading: 37.3, sea: SEA, door: [X1 + 2, MID], hall: true, solids, build }];
