// Skansen Lejonet, the fort of 1689 to 1694 on the rock at Gullbergsvass: a round tower of dark rubble in broad pale mortar on a
// low star with four pitched black roofs, a cone of blue-grey sheet straight up to a black lion on its hind legs.
// Place, plan and the height of both eaves after the city's base map, the rest read off one photo from the west
// (docs/reference/lejonet-universeum-roofs.md). The lion of 1893 is four metres of copper, painted in its first colours again in 2010.
// Guesses: the other three sides of the star, where its gate is, the foot of the steel stair, and what the shield shows.
import { C, paint } from '../../core/landmark-kit.js';
import { DOWN, UP } from './boards.js';
import { edges } from './facade.js';
import { arch, barred, dice, embrasure, mortar, round, side, stones } from './rubble-wall.js';

const STAR = [[11, -2.6], [15.7, 9.1], [2.6, 11], [-11.4, 16.6], [-9.7, 2.1], [-16, -11.9], [-2.2, -10.7], [10.6, -17.3]]; // every second one is a point
const LOW = 7.35, EAVES = 19.7, PEAK = 25.55; // roof edge of the star, of the tower, foot of the lion's plate
const R = 9.65, COURSE = 18.95; // the tower's wall, and the first of the thin courses that stand out under its roof
const WEST = Math.PI, deg = (v) => (v * Math.PI) / 180, SEAM = WEST - deg(4); // the photo looks east; angles in it run from the middle to the right, to the south
const along = (v) => (deg(364 - v) % (2 * Math.PI)) * R; // where on the round wall that is

const MORTAR = paint('#c3b9ab', 'ochre'), LINING = paint('#6b6158', 'step'), LEDGE = paint('#a3988a', 'step'), DARK = paint('#1c1b1a', 0), PANE = paint('#20262b', 'pane'), BARS = paint('#33322f', 0);
const STONES = ['#4a4147', '#3c383f', '#554744', '#5f5250', '#46464b', '#6a5a53', '#393a40', '#716660'].map((c) => paint(c, 'ochre'));
const BROWN = ['#6e5c50', '#7a6657', '#5c5049', '#82705f', '#665a55', '#4f4744'].map((c) => paint(c, 'ochre')), JOINT = paint('#84786b', 'ochre');
const SHEET = paint('#73828f', 'copper'), EDGE = paint('#3d444a', 0), BLACK = paint('#34383c', 'copper'), CHIMNEY = paint('#2b2e31', 0);
const STEEL = paint('#878d90', 'steel'), PANEL = paint('#8f9496', 0), DOOR = paint('#4a3324', 'wood'), GREY = paint('#7c8184', 0);
const LION = paint('#25282c', 'smooth'), BLADE = paint('#c9c8c2', 'steel');

const HOLE = { mortar: MORTAR, lining: STONES, sill: LEDGE, back: LINING }, WINDOW = { dark: DARK, pane: PANE, bars: BARS };
const eight = (first, o) => Array.from({ length: 8 }, (_, k) => ({ u: along(first + 45 * k), ...o }));
const UPPER = eight(15, { y: 14.4, h: 1.95, half: 0.85, ring: 0.5 }), LOWER = eight(-7.5, { y: 10.35, h: 1.55, half: 0.78, ring: 0.5 });
const SLOTS = [...eight(15, { y: 17.05, h: 0.7, half: 0.2, ring: 0.03 }), ...eight(-7.5, { y: 17.05, h: 0.7, half: 0.2, ring: 0.03 })];
const EXIT = { u: along(15), y: 10.1, h: 2.5, half: 0.75, ring: 0.42 };

/** The tower: its wall with three rows of openings, the courses under the roof, and the cone. */
function tower(p, f, rand) {
  const s = round(R, SEAM), SILL = 0.4, open = [...UPPER, ...LOWER, ...SLOTS, EXIT];
  mortar(f, s, open, LOW - 1, EAVES, MORTAR);
  // under each sill stones on edge, so the others keep away there
  stones(f.fine, s, open.map((o) => (o.half > 0.5 ? { ...o, y: o.y - SILL, h: o.h + SILL } : o)), () => LOW, rand, { hexes: STONES, eaves: COURSE, from: LOW - 0.2, size: 1.12, joint: [0.03, 0.04] });
  for (const o of [...UPPER, ...LOWER, EXIT]) {
    arch(f.fine, s, o, rand, STONES);
    for (let k = 0; k < 11; k++) { const a = o.half * (-0.95 + 0.19 * k), b = a + 0.1, low = o.y - SILL + 0.12 * rand(); f.fine.quad(STONES[k % 8], s.P(o.u + a * 1.12, low, 0.1), s.P(o.u + b * 1.12, low, 0.1), s.P(o.u + b, o.y - 0.03, 0.1), s.P(o.u + a, o.y - 0.03, 0.1), s.face(o.u)); }
  }
  for (const o of SLOTS) embrasure(f, s, o, rand, { mortar: LINING, sill: LINING, back: DARK, deep: 0.5, splay: 0.8, rows: 0 });
  UPPER.forEach((o, k) => { const Q = embrasure(f, s, o, rand, HOLE); if (k) barred(f, Q, o.y, s.face(o.u), WINDOW); else hatch(f, s, o, Q, -0.5, 0.05); });
  for (const o of LOWER) barred(f, embrasure(f, s, o, rand, HOLE), o.y, s.face(o.u), { ...WINDOW, high: 0.85 });
  hatch(f, s, EXIT, embrasure(f, s, EXIT, rand, { ...HOLE, back: DARK, deep: 0.5, splay: 0.92, rows: 1 }), -0.62, 0.62);
  const wall = circle(R, 48);
  f.band(wall, COURSE, COURSE + 0.17, 0.15, LEDGE); f.band(wall, COURSE + 0.36, COURSE + 0.55, 0.3, LEDGE); f.band(wall, EAVES - 0.14, EAVES, 0.65, EDGE);
  f.slope(circle(R + 0.65, 48), circle(0.95, 48), EAVES, PEAK, SHEET);
}
const circle = (r, n) => Array.from({ length: n }, (_, i) => { const a = -(i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });

/** A leaf of grey sheet from u0 to u1 in an opening. */
function hatch(f, s, o, Q, u0, u1) {
  const top = o.y + o.h - o.half * 0.55;
  f.quad(GREY, Q(u0, o.y + 0.03, 0.12), Q(u1, o.y + 0.03, 0.12), Q(u1, top, 0.12), Q(u0, top, 0.12), s.face(o.u));
}

/** The star: walls of browner stone with small grey shutters under the eaves, and over each point a ridge with a hipped end and a squat chimney. */
function star(p, f, drop, ground, rand) {
  const gate = { t: 0.82, half: 0.9, y: 0, h: 2.7, ring: 0.4 }, eave = p.grow(STAR, 0.4), mid = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  edges(STAR).forEach((e, i) => {
    const s = side(e.a, e.b, 0.004), holes = i === 1 ? [{ ...gate, u: s.len * gate.t }] : [];
    const foot = (u) => { const q = s.P(Math.max(0, Math.min(s.len, u)), 0, 0.3); return ground(q[0], q[2]); };
    mortar(f, s, holes, -drop, LOW, JOINT);
    stones(f.fine, s, holes, foot, rand, { hexes: BROWN, eaves: LOW - 0.1, from: Math.floor(Math.min(foot(0), foot(s.len / 2), foot(s.len))) - 1, size: 1.25, joint: [0.012, 0.02], past: i % 2 ? [0.17, -0.09] : [-0.09, 0.17] });
    for (const t of [0.22, 0.5, 0.78]) { const q = s.P(s.len * t, 0); f.block(q[0], q[2], ...s.n, 0.65, LOW - 1.95, LOW - 1.15, 0.16, GREY); }
    for (const o of holes) { arch(f.fine, s, o, rand, BROWN); const q = s.P(o.u, 0); f.window(q[0], q[2], ...s.n, 0, 1.8, 2.7, { arch: true, planks: true, frame: LINING, fw: 0.12, out: 0.1, glass: DOOR, bars: [1, 0] }); }
  });
  for (const k of [1, 3, 5, 7]) {
    const tip = STAR[k], far = Math.hypot(...tip), u = tip.map((v) => v / far), on = (r, y) => [u[0] * r, y, u[1] * r], hip = on(far - 4.8, LOW + 1.8), top = on(8.8, LOW + 2.75);
    const notch = [eave[k - 1], eave[(k + 1) % 8]], blunt = notch.map((n) => mid(eave[k], n, 0.9 / Math.hypot(n[0] - eave[k][0], n[1] - eave[k][1]))), up = ([x, z], y = LOW) => [x, y, z];
    const under = ([x, z]) => [x * 0.971, LOW - 0.16, z * 0.971]; // the walls lean in, so the soffit follows them
    notch.forEach((n, i) => {
      const b = blunt[i], q = n.map((v) => (v / Math.hypot(...n)) * 8.8), foot = [STAR[k - 1], STAR[(k + 1) % 8]][i], out = [b[1] - n[1], 0, n[0] - b[0]].map((v) => v * (i ? -1 : 1));
      f.tri(BLACK, up(n), up(b), hip, UP); f.tri(BLACK, up(n), hip, top, UP); f.tri(BLACK, up(n), top, up(q, LOW + 0.5), UP);
      f.quad(EDGE, up(n, LOW - 0.16), up(b, LOW - 0.16), up(b), up(n), out); f.quad(EDGE, up(n, LOW - 0.16), up(b, LOW - 0.16), under(tip), under(foot), DOWN);
    });
    f.tri(BLACK, up(blunt[0]), up(blunt[1]), hip, UP); f.quad(EDGE, ...blunt.map((b) => up(b, LOW - 0.16)), up(blunt[1]), up(blunt[0]), [u[0], 0, u[1]]); f.tri(EDGE, ...blunt.map((b) => up(b, LOW - 0.16)), under(tip), DOWN);
    p.limb(hip, top, 0.07, 0.07, EDGE, 5);
    const [x, , z] = on(far - 5.2, 0);
    f.block(x, z, ...u, 1.4, LOW + 0.9, LOW + 3.5, 0.7, CHIMNEY); f.block(x, z, -u[0], -u[1], 1.4, LOW + 0.9, LOW + 3.5, 0.7, CHIMNEY);
    f.block(x, z, ...u, 1.75, LOW + 3.5, LOW + 3.85, 0.88, CHIMNEY); f.block(x, z, -u[0], -u[1], 1.75, LOW + 3.5, LOW + 3.85, 0.88, CHIMNEY);
  }
}

const N = [Math.cos(WEST - deg(15)), Math.sin(WEST - deg(15))], STAIR = N.map((v) => v * 11.5); // out of the wall at the two doors, and the middle of the winding stair
/** The winding stair of grey steel up the west side, to a door in each row of openings: two whole turns between them. */
function stair(p, f, ground) {
  const [x, z] = STAIR, base = ground(x, z), at = (a, r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], SIZE = 0.9, RISE = 0.2, n = Math.round((UPPER[0].y - base) / RISE), turn = (4 * Math.PI * RISE) / (UPPER[0].y - EXIT.y), a0 = Math.atan2(N[1], N[0]) + Math.PI - n * turn;
  p.limb([x, base - 0.4, z], [x, UPPER[0].y + 1.1, z], 0.07, 0.07, STEEL, 8);
  for (let i = 0; i < n; i++) {
    const a = a0 + i * turn, b = a + turn * 1.1, y = base + (i + 1) * RISE;
    f.fine.quad(STEEL, at(a, 0.06, y), at(a, SIZE, y), at(b, SIZE, y), at(b, 0.06, y), UP); f.fine.quad(STEEL, at(a, 0.06, y - 0.03), at(a, SIZE, y - 0.03), at(b, SIZE, y - 0.03), at(b, 0.06, y - 0.03), DOWN);
    p.limb(at(a, SIZE, y + 0.95), at(a + turn, SIZE, y + RISE + 0.95), 0.022, 0.022, STEEL, 4);
    p.limb(at(a, SIZE, y - 0.03), at(a, SIZE, y + 0.95), 0.012, 0.012, STEEL, 3);
  }
  const T = [-N[1], N[0]], from = (r, t, y) => [N[0] * r + T[0] * t, y, N[1] * r + T[1] * t]; // r m from the tower's middle, t m to the side
  for (const o of [EXIT, UPPER[0]]) { // a landing before each door
    const y = o.y, W = 0.95, c = from((R + 11) / 2, 0, 0);
    f.block(c[0], c[2], ...N, 2 * W, y - 0.08, y + 0.01, 0.72, STEEL); f.block(c[0], c[2], -N[0], -N[1], 2 * W, y - 0.08, y + 0.01, 0.72, STEEL);
    for (const t of [-W, W]) { for (const h of [0.5, 1.05]) p.limb(from(R + 0.05, t, y + h), from(11, t, y + h), 0.02, 0.02, STEEL, 4); for (const r of [R + 0.1, 10.3, 11]) p.limb(from(r, t, y), from(r, t, y + 1.05), 0.02, 0.02, STEEL, 4); }
  }
  for (const [r, t] of [[10.55, -1.05], [10.55, 1.05], [12.5, -1.05], [12.5, 1.05]]) p.limb(from(r, t, base - 0.4), from(r, t, 10), 0.045, 0.045, STEEL, 6);
  // At the foot a cage that keeps climbers out: bars, and sheets above them.
  const cage = [[10.55, -1.05], [12.5, -1.05], [12.5, 1.05], [10.55, 1.05]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [cage[i], cage[i + 1]], q = (k, y) => from(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, y);
    for (const d of [1, -1]) f.quad(PANEL, q(0, 4.4), q(1, 4.4), q(1, 7.6), q(0, 7.6), i === 1 ? [N[0] * d, 0, N[1] * d] : [T[0] * d, 0, T[1] * d]);
    for (let k = 1; k < 12; k++) p.limb(q(k / 12, base - 0.2), q(k / 12, 4.4), 0.012, 0.012, STEEL, 3);
    for (const y of [base + 0.15, base + 1.6, 4.4]) p.limb(q(0, y), q(1, y), 0.025, 0.025, STEEL, 4);
  }
}

/** The lion on its round plate, looking north: crown, sword in the right paw, a shield in the left, and a long thin tail. */
function lion(p, f) {
  p.lathe([[0.95, -0.15], [0.98, 0.05], [0.8, 0.12], [0.8, 0.28], [0.92, 0.36], [0.92, 0.44], [0, 0.46]], 24, LION, 0, PEAK, 0);
  const Y = PEAK + 0.44, L = (u, y, v = 0) => [v, Y + y, -u], limb = (a, b, r0, r1, hex = LION, sides = 9) => p.limb(L(...a), L(...b), r0, r1, hex, sides), ball = (r, a, hex = LION) => p.ball(r, hex, ...L(...a));
  const line = (pts, r, hex, sides) => { for (let i = 1; i < pts.length; i++) limb(pts[i - 1], pts[i], r, r, hex, sides); };
  for (const [u, v, r] of [[0.2, 0.1, 0.3], [-0.15, -0.15, 0.32], [0.35, -0.2, 0.22], [-0.35, 0.15, 0.24]]) ball(r, [u, -0.12, v]); // the rock it stands on
  // body, upright and leaning a little forward
  limb([-0.03, 1.2], [0.1, 1.85], 0.33, 0.38); limb([0.1, 1.85], [0.2, 2.4], 0.38, 0.52); ball(0.34, [-0.03, 1.2]); ball(0.54, [0.2, 2.4]);
  // hind legs: thigh, shank, foot
  for (const [v, knee, hock, foot] of [[0.2, [0.32, 0.86], [0.12, 0.45], [0.2, 0.08]], [-0.2, [0.05, 0.85], [-0.4, 0.62], [-0.28, 0.08]]]) {
    limb([-0.02, 1.2, v * 0.8], [...knee, v], 0.3, 0.18); ball(0.17, [...knee, v]); limb([...knee, v], [...hock, v], 0.16, 0.11); ball(0.115, [...hock, v]); limb([...hock, v], [...foot, v], 0.1, 0.09); limb([...foot, v], [foot[0] + 0.24, 0.06, v], 0.1, 0.08); ball(0.09, [foot[0] + 0.26, 0.07, v]);
  }
  // mane in locks round the neck and down the chest, head with open jaws
  ball(0.46, [0.16, 2.72]);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, h = i / 26, r = 0.38 + 0.17 * Math.sin(Math.PI * h), y = 2.95 - 0.95 * h, c = [0.2 - 0.06 * h + Math.cos(a) * r, y, Math.sin(a) * r]; limb(c, [c[0] + Math.cos(a) * 0.1, y - 0.24, c[2] + Math.sin(a) * 0.1], 0.13, 0.03, LION, 6); }
  ball(0.27, [0.42, 2.86]); limb([0.5, 2.9], [0.8, 2.92], 0.17, 0.12); ball(0.12, [0.8, 2.92]); limb([0.5, 2.74], [0.74, 2.68], 0.11, 0.07);
  for (const v of [-1, 1]) { ball(0.05, [0.62, 3.03, v * 0.13]); ball(0.08, [0.3, 3.1, v * 0.22]); }
  // right foreleg up to the sword's grip, left one out to the shield
  limb([0.3, 2.45, 0.28], [0.72, 2.3, 0.4], 0.19, 0.14); ball(0.14, [0.72, 2.3, 0.4]); limb([0.72, 2.3, 0.4], [0.94, 2.55, 0.32], 0.13, 0.1); ball(0.13, [0.95, 2.57, 0.32]);
  limb([0.3, 2.25, -0.26], [0.8, 1.98, -0.22], 0.19, 0.13); limb([0.8, 1.98, -0.22], [1.2, 1.9, -0.12], 0.13, 0.11); ball(0.13, [1.2, 1.9, -0.12]);
  limb([1.0, 2.25, 0.32], [0.93, 2.68, 0.32], 0.035, 0.035, C.gold, 6); ball(0.07, [1.01, 2.2, 0.32], C.gold); limb([0.68, 2.64, 0.32], [1.2, 2.74, 0.32], 0.04, 0.04, C.gold, 6); limb([0.93, 2.7, 0.32], [0.62, 4.3, 0.32], 0.06, 0.015, BLADE, 4);
  shield(p, f, L);
  line([[-0.2, 1.22], [-0.42, 1.35], [-0.6, 1.62], [-0.57, 2.02], [-0.38, 2.38], [-0.27, 2.66], [-0.4, 2.87], [-0.6, 2.8]], 0.035, LION, 6); limb([-0.36, 2.44], [-0.6, 2.58], 0.03, 0.03, LION, 6);
  for (const [u, y] of [[-0.62, 2.74], [-0.66, 2.48]]) { limb([u + 0.03, y + 0.1], [u - 0.02, y - 0.12], 0.09, 0.02, LION, 6); ball(0.09, [u + 0.03, y + 0.1]); }
  // The gilded crown sits far back on the head.
  const K = (r, a, h) => { const x = Math.cos(a) * r * 1.2, y = h * 1.05; return [0.12 + x * 0.93 - y * 0.36, 3.06 + y * 0.93 + x * 0.36, Math.sin(a) * r * 1.2]; };
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, b = a + Math.PI / 6; limb(K(0.27, a, 0), K(0.27, b, 0), 0.05, 0.05, C.gold, 5); limb(K(0.27, a, 0), K(0.3, a, 0.14), 0.05, 0.04, C.gold, 5); ball(0.045, K(0.32, a, 0.18), C.gold); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * Math.PI + 0.4; line([K(0.3, a, 0.14), K(0.38, a, 0.32), K(0.26, a, 0.5), K(0, a, 0.52)], 0.045, C.gold, 5); }
  ball(0.09, K(0, 0, 0.62), C.gold); limb(K(0, 0, 0.66), K(0, 0, 0.88), 0.035, 0.025, C.gold, 5); limb(K(0.08, 0, 0.79), K(0.08, Math.PI, 0.79), 0.025, 0.025, C.gold, 5);
}

/** A tall bowed shield with three crowns in relief, held out in front of the lion. */
function shield(p, f, L) {
  const HALF = [0.5, 0.52, 0.52, 0.48, 0.38, 0.2, 0.03], rows = HALF.map((w, i) => { const t = i / 6; return { w, y: 1.86 - 1.6 * t, u: 1.2 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.25)) - 0.26 * t * t }; });
  const at = (r, s, d) => L(r.u - 0.1 * s * s + d, r.y, -0.12 + s * r.w);
  for (let i = 1; i < rows.length; i++) for (let k = -2; k < 2; k++) for (const d of [0.03, -0.03]) f.quad(LION, at(rows[i], k / 2, d), at(rows[i], (k + 1) / 2, d), at(rows[i - 1], (k + 1) / 2, d), at(rows[i - 1], k / 2, d), [0, 0, -d]);
  for (const [y, v] of [[1.55, -0.36], [1.55, 0.12], [1.02, -0.12]]) for (const o of [-0.1, 0, 0.1]) p.limb(L(1.28, y, v + o * 0.8), L(1.3, y + 0.13, v + o * 1.3), 0.05, 0.03, LION, 5);
  p.limb(L(0.94, 0.26, -0.12), L(0.9, 0.12, -0.12), 0.1, 0.12, LION, 7);
}

function build(p, f, drop, ground) {
  const rand = dice(1694);
  tower(p, f, rand); star(p, f, drop, ground, rand); stair(p, f, ground); lion(p, f);
}

export default [{
  name: 'Skansen Lejonet', at: [1348, -789], origin: [1348, -789], heading: 0, door: [2.6, 11], fine: true, build,
  solids: [Array.from({ length: 8 }, (_, i) => [STAIR[0] + Math.cos(deg(45 * i)) * 1.5, STAIR[1] + Math.sin(deg(45 * i)) * 1.5])],
}];
