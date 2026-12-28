// Rambergsskolan at the foot of Ramberget, finished 1916: national romantic, red-brown brick under orange tiles. A long house with waving gables in the west, a square one in the east,
// and between them a low house over an arcade. Plan, eaves and ridges: the city's base map; roofs: its aerial photo of 2025; the fronts to the yard, the southern gables and the western side: measured in
// photographs by the owner of the game. What is measured and what is a guess: docs/reference/rambergsskolan.md.
// Local metres from the middle of the long house's southern gable: +x east, +z south. y = 0 is 35 m above the sea, the yard at that gable. On the long sides `t` runs north from the southern gable.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, UP, board, field, ledge, moved, range } from './boards.js';
import { corbels } from './masonry.js';
import { capitals } from './stroke-letters.js';
import { rect } from './facade.js';

const BRICK = paint('#a25a34', 21), HEAD = paint('#935a3e', 0), STEP = paint('#915b41', 'brick'), TILE = paint('#b8562d', 'tile'), RED = paint('#923f38', 'copper'), EDGE = paint('#a04a36', 0), PIPE = paint('#843a32', 0);
const CREAM = paint('#d9cfa9', 0), STONE = paint('#7f7266', 'granite'), PALE = paint('#d5cdb8', 'smooth'), POST = paint('#a09684', 'smooth'), DOOR = paint('#4b3125', 'wood'), DARK = paint('#1c1a1a', 0), SHADE = paint('#5e4336', 'brick'), STEEL = paint('#b9bec0', 'smooth'), GREY = paint('#9ba0a1', 0);
const SIGN = paint('#eceae2', 'smooth'), LETTER = paint('#26282a', 0), DIAL = paint('#eef0f1', 'smooth'), GLASS = paint('#3c4a53', 'pane');
const X = 9.75, N = 50.05, EAVE = 10.85, RIDGE = 20.9, OVER = 0.28; // the long house: half its width, its length, heights of the eaves and of the ridge

/** Heads of windows, from the middle (0) to the side (1): the S of an ogee, and a low pointed arch. */
const OGEE = (q) => 0.52 * Math.sqrt(1 - q * q) + 0.48 * (1 - q) ** 2.1, LOW = (q) => 0.74 * (1 - q ** 2.3) ** 0.6 + 0.26 * (1 - q);

/** A window at `t` of a wall: `n` casements, each `c` panes wide and `r` high; `cross` = height of a thick transom. */
function light(f, P, t, y, w, h, n, r, { c = 2, cross = 0, arch = false, crown = null, over = arch ? 0 : 0.3, sill = true, depth = 0.17, lit = 0.35 } = {}) {
  const [x, , z] = P(t, 0), g = -depth, s = w / n;
  f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: CREAM, fw: 0.09, out: 0.02, arch, crown, bars: [n * c - 1, r - 1], thick: 0.014, depth, lit });
  const top = (u) => (arch ? h - arch + arch * (crown ? crown(Math.abs((2 * u) / w)) : Math.sqrt(1 - ((2 * u) / w) ** 2)) : h);
  for (const i of range(n - 1)) { const u = s * (i + 1) - w / 2; field(f, P, CREAM, t + u - 0.05, t + u + 0.05, y, y + top(u), g + 0.06); }
  if (cross) field(f, P, CREAM, t - w / 2, t + w / 2, y + cross - 0.05, y + cross + 0.05, g + 0.06);
  if (sill) ledge(f, P, CREAM, t - w / 2 - 0.1, t + w / 2 + 0.1, y - 0.15, y - 0.08, 0.07);
  if (over) flat(f, P, t, y + h + 0.09, w / 2 + 0.12, over);
}
/** Bricks on end over an opening, a little higher in the middle. */
function flat(f, P, t, y, half, thick) { field(f, P, HEAD, t - half, t + half, y, y + thick, 0.012); f.tri(HEAD, P(t - half, y + thick, 0.012), P(t + half, y + thick, 0.012), P(t, y + thick + 0.09, 0.012), P.n); }
/** The same round the head of an arched opening whose spring is at `y`. */
function round(f, P, t, y, half, rise, crown, thick = 0.26, hex = HEAD) {
  const q = (i, k) => { const c = Math.cos((i / 12) * Math.PI); return P(t - c * (half + k), y + (crown ? crown(Math.abs(c)) : Math.sqrt(1 - c * c)) * (rise + k), 0.014); };
  for (const i of range(12)) f.quad(hex, q(i, 0.09), q(i + 1, 0.09), q(i + 1, thick + 0.09), q(i, thick + 0.09), P.n);
}
const low = (f, P, t, y = 0.55, w = 1.95, h = 1.5) => { const rise = Math.min(h * 0.66, w * 0.5); light(f, P, t, y, w, h, w > 1.5 ? 3 : 2, w > 1.5 ? 3 : 3, { c: w > 1.5 ? 2 : 1, arch: rise, crown: LOW }); round(f, P, t, y + h - rise, w / 2, rise, LOW); };

/** Half the outline of a waving gable, from its foot up to the middle: [metres from the middle, height]. A step at each height of `nubs`, between them an S. */
function wave(foot, nubs, cap) {
  const out = [], step = 0.17, mix = (a, b, k) => a + (b - a) * k, sin = (v) => Math.sin((v * Math.PI) / 2), cos = (v) => 1 - Math.cos((v * Math.PI) / 2);
  let [u, y] = foot;
  nubs.forEach(([a, b], i) => {
    for (const j of range(9)) { // how far over and how far up: level half way between two steps and steep at them; the lowest one only flares out
      const s = j / 8, v = Math.abs(2 * s - 1), side = s < 0.5 ? -0.5 : 0.5, [over, up] = i ? [0.5 + side * sin(v), 0.5 + side * cos(v)] : [sin(s), cos(s)];
      out.push([mix(i ? u - step : u, a, mix(s, over, 0.6)), mix(y, b, mix(s, up, 0.6))]);
    }
    [u, y] = [a, b];
  });
  for (const j of range(7)) { const s = (j / 6) * (Math.PI / 2); out.push([(u - step) * Math.cos(s), y + (cap - y) * Math.sin(s)]); }
  return out;
}
/** A gable that stands up over the roof: brick from `foot`, `wide` to each side under its shoulders, up to the outline, red sheet round its edge. `mid`: half the width of the part with windows, kept in one piece up to the height `high`. */
function waving(f, P, t, foot, wide, half, mid, high, thick = 0.42) {
  const Q = (u, y, d) => P(t + u, y, d), back = P.n.map((v) => -v), base = half[0][1];
  field(f, P, BRICK, t - wide, t + wide, foot, base); field(f, P, BRICK, t - mid, t + mid, base, high);
  for (const [i, a] of half.entries()) {
    const b = half[i + 1]; if (!b) break;
    if (b[1] - a[1] > 1e-3) for (const s of [-1, 1]) {
      const inner = a[1] < high - 1e-3 ? mid : 0;
      f.quad(BRICK, Q(s * inner, a[1], 0), Q(s * a[0], a[1], 0), Q(s * b[0], b[1], 0), Q(s * inner, b[1], 0), P.n);
      f.quad(SHADE, Q(0, a[1], -thick), Q(s * a[0], a[1], -thick), Q(s * b[0], b[1], -thick), Q(0, b[1], -thick), back);
    }
  }
  // The edge: normals of the outline, shared by neighbours, so that the sheet keeps its width round the bends.
  const nor = half.map((_, i) => { const a = half[Math.max(0, i - 1)], b = half[Math.min(half.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return i === half.length - 1 ? [0, 1] : [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  for (const s of [-1, 1]) for (const i of range(half.length - 1)) {
    const at = (k, e, d) => Q(s * (half[k][0] + nor[k][0] * e), half[k][1] + nor[k][1] * e, d), m = [nor[i][0] + nor[i + 1][0], nor[i][1] + nor[i + 1][1]], out = [P.u[0] * s * m[0], m[1], P.u[2] * s * m[0]];
    f.quad(EDGE, at(i, -0.12, 0.13), at(i + 1, -0.12, 0.13), at(i + 1, 0.08, 0.13), at(i, 0.08, 0.13), P.n);
    f.quad(EDGE, at(i, 0.08, 0.13), at(i + 1, 0.08, 0.13), at(i + 1, 0.08, -thick - 0.08), at(i, 0.08, -thick - 0.08), out);
    f.quad(EDGE, at(i, -0.12, 0.13), at(i + 1, -0.12, 0.13), at(i + 1, -0.12, 0), at(i, -0.12, 0), out.map((v) => -v));
    f.quad(EDGE, at(i, -0.12, -thick - 0.08), at(i + 1, -0.12, -thick - 0.08), at(i + 1, 0.08, -thick - 0.08), at(i, 0.08, -thick - 0.08), back);
    f.quad(HEAD, at(i, -0.26, 0.05), at(i + 1, -0.26, 0.05), at(i + 1, -0.12, 0.05), at(i, -0.12, 0.05), P.n);
  }
}

/** A dormer clad in red sheet: `P` = the long wall, its front `d` metres out of it (so less than 0), running back into the roof. `arch` = how high its round top is. */
function dormer(f, P, t, d, y, w, h, arch) {
  const h0 = h - arch, line = arch ? range(9).map((i) => { const a = (i / 8) * Math.PI; return [(Math.cos(a) * w) / 2, h0 + Math.sin(a) * arch]; }) : [[w / 2 + 0.06, h], [-w / 2 - 0.06, h]], deep = (v) => Math.min(d - 0.1, OVER - ((y + v - EAVE) * (X + OVER)) / (RIDGE - EAVE));
  const all = [[w / 2, 0], ...(arch ? [] : [[w / 2, h]]), ...line, ...(arch ? [] : [[-w / 2, h]]), [-w / 2, 0]];
  field(f, P, RED, t - w / 2, t + w / 2, y - 0.5, y + h0, d);
  if (arch) for (const i of range(8)) f.tri(RED, P(t, y + h0, d), P(t + line[i][0], y + line[i][1], d), P(t + line[i + 1][0], y + line[i + 1][1], d), P.n);
  for (const i of range(all.length - 1)) {
    const [a, b] = [all[i], all[i + 1]], m = [(b[1] - a[1]), a[0] - b[0]], out = [P.u[0] * m[0], m[1], P.u[2] * m[0]], hex = arch || i !== 2 ? RED : EDGE;
    f.quad(hex, P(t + a[0], y + a[1], d + (a[1] >= h0 ? 0.07 : 0)), P(t + b[0], y + b[1], d + (b[1] >= h0 ? 0.07 : 0)), P(t + b[0], y + b[1], deep(b[1])), P(t + a[0], y + a[1], deep(a[1])), out);
  }
  const Q = moved(P, d);
  if (arch) light(f, Q, t, y + 0.14, w - 0.36, h - 0.32, 2, 5, { c: 2, arch: arch - 0.16, sill: false, depth: 0.1 });
  else light(f, Q, t, y + 0.3, w - 0.5, h - 0.5, 2, 2, { c: 1, sill: false, over: 0, depth: 0.1 });
}
/** A ventilation tower of red sheet; `n` fields on its faces: louvres, or (slats = 0) dark openings. */
function tower(f, x, z, w, d, y0, y1, n, slats) {
  const r = rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  f.walls(r, y0, y1, RED); f.quad(RED, ...r.map(([a, b]) => [a, y1, b]), UP); f.band(r, y1 - 0.12, y1 + 0.03, 0.05, EDGE);
  for (const [P, wide, k] of [[board([x, z + d / 2], [1, 0], [0, 1]), w, n], [board([x, z - d / 2], [-1, 0], [0, -1]), w, n], [board([x + w / 2, z], [0, -1], [1, 0]), d, 1], [board([x - w / 2, z], [0, 1], [-1, 0]), d, 1]]) {
    if (slats && k === 1) continue;
    const s = (wide - 0.3) / k, hi = y1 - 0.28, lo = slats ? y1 - 1.35 : y1 - 1.05;
    for (const i of range(k)) {
      const a = -wide / 2 + 0.15 + s * i + 0.09, b = a + s - 0.18;
      field(f, P, DARK, a, b, lo, hi, 0.012);
      for (const j of range(slats)) { const y = lo + ((hi - lo) * (j + 0.5)) / slats; f.quad(EDGE, P(a, y - 0.035, 0.06), P(b, y - 0.035, 0.06), P(b, y + 0.03, 0.02), P(a, y + 0.03, 0.02), P.n); }
    }
  }
}
/** A star of six rods with a ball at each end, on a mast. */
function star(p, x, y0, y, z) {
  p.limb([x, y0, z], [x, y + 0.55, z], 0.025, 0.02, PIPE, 5); p.ball(0.075, EDGE, x, y + 0.6, z);
  for (const a of [0.5, Math.PI - 0.5]) { const u = Math.cos(a) * 0.6, v = Math.sin(a) * 0.6; p.limb([x - u, y - v, z], [x + u, y + v, z], 0.018, 0.018, PIPE, 4); for (const s of [-1, 1]) p.ball(0.07, EDGE, x + s * u, y + s * v, z); }
}
/** Gutter along the eaves of the board `P`, and pipes down at `at`: red, the lowest two metres of grey iron. */
function gutter(p, f, P, t0, t1, y, out, at, foot, set = 0) {
  p.limb(P(t0, y, out), P(t1, y, out), 0.075, 0.075, PIPE, 6);
  for (const t of at) { p.limb(P(t, y - 0.05, out), P(t, y - 0.6, set + 0.12), 0.05, 0.05, PIPE, 6); p.limb(P(t, y - 0.6, set + 0.12), P(t, 1.8, set + 0.12), 0.055, 0.055, PIPE, 6); p.limb(P(t, 1.8, set + 0.12), P(t, foot, set + 0.12), 0.062, 0.062, GREY, 6); }
}
function plate(f, P, t, y, letter) { ledge(f, P, SIGN, t - 0.27, t + 0.27, y - 0.27, y + 0.27, 0.05); capitals(f, (u, v, d) => P(t + u + 0.05, y - 0.15 + v, 0.06 + d), letter, 0.062, 0.05, LETTER); }
/** Granite along the foot of a wall, over it one course of bricks on end. */
const plinth = (f, P, t0, t1, foot, y) => { field(f, P, HEAD, t0, t1, y, y + 0.24, 0.008); field(f, P, STONE, t0, t1, foot, y, 0.05); f.quad(STONE, P(t0, y, 0), P(t1, y, 0), P(t1, y, 0.05), P(t0, y, 0.05), UP); };

function longHouse(p, f, foot) {
  const south = board([0, 0], [1, 0], [0, 1]), north = board([0, -N], [-1, 0], [0, -1]), yard = board([X, 0], [0, -1], [1, 0]), west = board([-X, 0], [0, -1], [-1, 0]);
  const outline = wave([X + 0.25, 10.9], [[8.6, 12.95], [6.65, 14.95], [4.75, 16.95], [2.9, 18.8], [1.25, 20.35]], 21.5);
  for (const P of [south, north]) {
    waving(f, P, 0, foot, X, outline, 3.9, 14.95); plinth(f, P, -X - 0.05, X + 0.05, foot, 0.6);
    for (const s of [-1, 1]) { ledge(f, P, STEP, s > 0 ? X - 0.85 : -X - 0.2, s > 0 ? X + 0.2 : 0.85 - X, 10.74, 10.95, 0.13); ledge(f, P, STEP, s > 0 ? X - 0.75 : -X - 0.1, s > 0 ? X + 0.1 : 0.75 - X, 10.56, 10.74, 0.07); }
    for (const t of [-2.55, 0.05, 2.65]) light(f, P, t, 12, 2, 2, 3, 5, { over: 0.36 });
    for (const t of [-0.76, 0.9]) {
      light(f, P, t, 7.36, 1.22, 2.2, 2, 5, { arch: 0.72, crown: OGEE }); round(f, P, t, 8.84, 0.61, 0.72, OGEE, 0.2);
      light(f, P, t, 3.86, 1.24, 2.4, 2, 6, { cross: 0.82, over: 0.12 });
      for (const i of range(4)) for (const s of [-1, 1]) f.quad(HEAD, P(t, 6.5 + i * 0.2, 0.012), P(t + s * 0.55, 6.3 + i * 0.2 + 0.36, 0.012), P(t + s * 0.55, 6.36 + i * 0.2 + 0.36, 0.012), P(t, 6.56 + i * 0.2, 0.012), P.n); // bricks laid as herringbone
    }
    // Between the pointed heads: small panes in triangles that hang from one line.
    for (const [a, b, c] of [[-0.53, 0.67, 0.07], [-1.5, -1, -1.5], [1.64, 1.14, 1.64]]) { const y = 9.98, h = a === -0.53 ? 0.62 : 0.5; f.tri(CREAM, P(a, y, 0.014), P(b, y, 0.014), P(c, y - h, 0.014), P.n); const m = [(a + b + c) / 3, y - h / 3], k = (u, v) => P(m[0] + (u - m[0]) * 0.66, m[1] + (v - m[1]) * 0.66, 0.022); f.tri(GLASS, k(a, y), k(b, y), k(c, y - h), P.n); }
    flat(f, P, 0.07, 10.02, 1.7, 0.22);
    for (const t of [-5.68, 0, 5.65]) low(f, P, t, 0.6, 2, 1.48);
  }
  plate(f, south, 9.05, 1.75, 'A');

  // The long walls, with a cornice under the eaves.
  const stop = 34.6; // where the low house begins
  for (const P of [yard, west]) {
    field(f, P, BRICK, 0, N, foot, EAVE - 0.05); plinth(f, P, 0, P === yard ? stop : N, foot, 0.6);
    ledge(f, P, STEP, 0.1, N - 0.1, EAVE - 0.4, EAVE - 0.22, 0.1); ledge(f, P, STEP, 0.1, N - 0.1, EAVE - 0.22, EAVE - 0.04, 0.2);
    // Roof: one slope to each side, up to the backs of the gables.
    f.quad(TILE, P(0.4, EAVE, OVER), P(N - 0.4, EAVE, OVER), P(N - 0.4, RIDGE, -X), P(0.4, RIDGE, -X), [P.n[0], 1, 0]);
    f.quad(PIPE, P(0.4, EAVE - 0.03, OVER), P(N - 0.4, EAVE - 0.03, OVER), P(N - 0.4, EAVE - 0.03, 0), P(0.4, EAVE - 0.03, 0), DOWN);
  }
  p.limb([0, RIDGE + 0.02, -0.4], [0, RIDGE + 0.02, 0.4 - N], 0.13, 0.13, TILE, 6);

  for (const t of [3.5, 6.15, 8.8]) for (const y of [3.95, 8]) light(f, yard, t, y, 1.95, 2, 3, 5);
  for (const t of [16.9, 19.9, 22.9, 25.9, 28.9, 32]) for (const y of [3.95, 8]) light(f, yard, t, y, 1.75, 2, 3, 5);
  for (const t of [36.9, 39.9, 42.9, 45.9]) light(f, yard, t, 8, 1.75, 2, 3, 5); // over the roof of the low house: only seen from the air
  for (const t of [4.55, 8.05]) low(f, yard, t, 0.35, 1.95, 1.52);
  for (const t of range(5)) low(f, yard, 20.4 + t * 3, 0.6, 0.95, 1.55);
  for (const t of [22, 28.2]) { f.quad(RED, yard(t - 0.75, 3.2, 0.55), yard(t + 0.75, 3.2, 0.55), yard(t + 0.75, 3.62, 0), yard(t - 0.75, 3.62, 0), [1, 1, 0]); f.quad(EDGE, yard(t - 0.75, 3.12, 0.55), yard(t + 0.75, 3.12, 0.55), yard(t + 0.75, 3.2, 0.55), yard(t - 0.75, 3.2, 0.55), yard.n); for (const s of [-0.75, 0.75]) f.tri(EDGE, yard(t + s, 3.12, 0.55), yard(t + s, 3.12, 0), yard(t + s, 3.62, 0), [0, 0, -s]); }
  const [cx, , cz] = yard(6.4, 0); p.disc(0.56, STEEL, cx, 7, cz, 1, 0, 0.12); p.disc(0.5, DIAL, cx, 7, cz, 1, 0, 0.16);
  for (const [a, l, w] of [[5.2, 0.27, 0.03], [1.05, 0.4, 0.022]]) { const s = Math.sin(a), c = Math.cos(a), Q = (u, v) => yard(6.4 - u, 7 + v, 0.175); f.quad(LETTER, Q(-c * w, s * w), Q(c * w, -s * w), Q(s * l + c * w, c * l - s * w), Q(s * l - c * w, c * l + s * w), yard.n); }
  oriel(p, f, yard, 13.1);
  { const [x, , z] = yard(13, 0); f.window(x, z, 1, 0, 0.45, 1.8, 3.9, { glass: DOOR, frame: HEAD, fw: 0.12, out: 0.05, arch: true, bars: [1, 0], bar: DOOR, depth: 0.55, fan: true }); round(f, yard, 13, 3.45, 0.9, 0.9, null, 0.34); }
  ledge(f, yard, PALE, 11.45, 11.8, 2.75, 3.6, 0.2); ledge(f, yard, PALE, 11.38, 11.87, 3.6, 3.75, 0.27); ledge(f, yard, PALE, 11.5, 11.75, 2.35, 2.75, 0.13); // the carved stone beside the door
  p.steps(X, -13, 1, 0, 2.6, 0.45, 1.1);
  light(f, yard, 34.05, 5.75, 0.85, 2.45, 1, 6, { arch: 0.42 }); round(f, yard, 34.05, 7.78, 0.42, 0.42, null, 0.2);
  gutter(p, f, yard, 0.2, N - 0.2, EAVE - 0.05, OVER + 0.09, [1.5, 15.2, 33.1], foot);
  for (const [t, arch] of [[6.2, 0], [12.9, 1], [17.9, 1], [22.9, 1], [27.8, 1], [33.3, 1], [38.3, 1], [44.4, 0]]) arch ? dormer(f, yard, t, -0.35, 11.3, 1.5, 2.15, 0.72) : dormer(f, yard, t, -0.35, 11.3, 1.5, 1.35, 0);
  for (const t of [19.4, 24.7, 29.7, 34.7]) dormer(f, yard, t, -5.1, 16.1, 1.35, 1.1, 0);

  // West: the same windows in two groups, and between them a third gable with a roof of its own.
  for (const t of [4, 6.8, 9.6, 12.7, 15.5, 18.4, 33.4, 36.1, 38.9, 42, 44.7, 47.4]) for (const y of [3.85, 7.75]) light(f, west, t, y, 1.95, 1.95, 3, 5);
  for (const t of range(8)) light(f, west, 33.2 + t * 1.95, 1.7, 0.8, 0.62, 2, 1, { c: 1, over: 0.1 });
  for (const t of [4, 9.6, 15.5]) low(f, west, t, 0.45, 1.6, 1.35);
  const [wx, , wz] = west(11.1, 0); p.disc(0.5, DIAL, wx, 6.6, wz, -1, 0, 0.12);
  thirdGable(f, west, foot);
  gutter(p, f, west, 0.2, 19.6, EAVE - 0.05, OVER + 0.09, [1.2, 11.7], foot); gutter(p, f, west, 32.2, N - 0.2, EAVE - 0.05, OVER + 0.09, [32.4, N - 1.2], foot);
  for (const t of [6.5, 12.2, 17.4, 32.9, 38.3, 44.6]) dormer(f, west, t, -0.6, 11.55, 1.35, 1.1, 0);
  for (const t of [7.2, 12.9, 18.6, 33.6, 39.6, 45.4]) dormer(f, west, t, -4.6, 15.6, 1.35, 1.1, 0);

  // On the ridge: four towers in two pairs, a rail of steel along each half.
  for (const [t, up] of [[8.9, 1], [13.2, 0], [33.9, 1], [38.9, 0]]) { tower(f, -0.25, -t - 0.65, 2.4, 1.3, 19.4, 22.75 - (1 - up) * 0.15, 2, 9); if (up) star(p, -0.25, 22.7, 23.9, -t - 0.65); }
  for (const [a, b] of [[0.9, 8.8], [10.3, 13.1], [14.6, 33.8], [35.3, 38.8], [40.3, N - 0.9]]) {
    const n = Math.max(1, Math.round((b - a) / 1.45));
    for (const h of [0.62, 1.2]) p.limb([0.55, 20.55 + h, -a], [0.55, 20.55 + h, -b], 0.022, 0.022, STEEL, 4);
    for (const i of range(n + 1)) { const z = -a - ((b - a) * i) / n; p.limb([0.55, 20.3, z], [0.55, 21.75, z], 0.025, 0.025, STEEL, 4); }
  }
}
/** The bay beside the yard door: a cream box with windows on a bracket of brick, under a pointed red roof. */
function oriel(p, f, P, t) {
  const w = 0.82, d = 0.72, y0 = 5.95, y1 = 8.4, k = 0.42, ring = [[-w, 0], [-k, d], [k, d], [w, 0]], at = ([u, q], y, s = 1) => P(t + u * s, y, q * s);
  for (const i of range(3)) {
    const [a, b] = [ring[i], ring[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len], N3 = [P.n[0] * n[1] + P.u[0] * n[0], 0, P.n[2] * n[1] + P.u[2] * n[0]];
    f.quad(CREAM, at(a, y0), at(b, y0), at(b, y1), at(a, y1), N3);
    f.quad(EDGE, at(a, y1, 1.12), at(b, y1, 1.12), at(b, y1 + 0.1, 1.12), at(a, y1 + 0.1, 1.12), N3);
    f.quad(RED, at(a, y1 + 0.1, 1.12), at(b, y1 + 0.1, 1.12), at(b, y1 + 0.5, 0.55), at(a, y1 + 0.5, 0.55), [N3[0], 1, N3[2]]); f.tri(RED, at(a, y1 + 0.5, 0.55), at(b, y1 + 0.5, 0.55), P(t, y1 + 1.3, 0), [N3[0], 0.6, N3[2]]);
    f.quad(EDGE, at(a, y1, 1.12), at(b, y1, 1.12), at(b, y1, 1), at(a, y1, 1), DOWN);
    // Courses of brick, each a little further in.
    for (const j of range(6)) { const s = 0.97 - j * 0.15, v = y0 - 0.14 * j; f.quad(HEAD, at(a, v - 0.14, s), at(b, v - 0.14, s), at(b, v, s), at(a, v, s), N3); f.quad(HEAD, at(a, v - 0.14, s), at(b, v - 0.14, s), at(b, v - 0.14, s - 0.15), at(a, v - 0.14, s - 0.15), DOWN); }
    const m = P(t + (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), Q = board([m[0], m[2]], [P.u[0] * (b[0] - a[0]) / len + P.n[0] * (b[1] - a[1]) / len, P.u[2] * (b[0] - a[0]) / len + P.n[2] * (b[1] - a[1]) / len], [N3[0], N3[2]]);
    light(f, Q, 0, y0 + 0.3, len - 0.22, y1 - y0 - 0.5, i === 1 ? 2 : 1, 5, { c: i === 1 ? 1 : 2, over: 0, sill: false, depth: 0.07 });
  }
}
function thirdGable(f, P, foot) {
  const T = 25.9, W = 5.95, top = 17.5, out = 0.16, Q = moved(P, out), half = wave([W + 0.05, 10.75], [[4.95, 12.7], [3.65, 14.3], [2.35, 15.8], [1.05, 17.1]], 18);
  waving(f, Q, T, foot, W - 0.05, half, 2.6, 12.7); plinth(f, Q, T - W, T + W, foot, 0.6);
  for (const s of [-1, 1]) { // the sides of the part that stands forward, and its roof: from the gable back to the ridge of the long house
    f.quad(BRICK, P(T + s * (W - 0.05), foot, 0), P(T + s * (W - 0.05), foot, out), P(T + s * (W - 0.05), 10.8, out), P(T + s * (W - 0.05), 10.8, 0), [0, 0, -s]);
    const hit = (y) => OVER - ((y - EAVE) * (X + OVER)) / (RIDGE - EAVE);
    f.quad(TILE, P(T + s * W, EAVE + 0.02, -0.15), P(T, top, -0.15), P(T, top, hit(top)), P(T + s * W, EAVE + 0.02, OVER), [0, 1, -s]);
  }
  light(f, Q, T, 11.35, 4.3, 1.1, 4, 3, { over: 0.34 });
  for (const i of range(4)) { const t = T - 1.65 + i * 1.1; light(f, Q, t, 7.1, 0.74, 2.05, 1, 6, { arch: 0.5, crown: OGEE, sill: false }); round(f, Q, t, 8.65, 0.37, 0.5, OGEE, 0.13); light(f, Q, t, 3.9, 0.74, 2.1, 1, 6, { over: 0, sill: false }); for (const j of range(3)) for (const s of [-1, 1]) f.quad(HEAD, Q(t, 6.35 + j * 0.2, 0.012), Q(t + s * 0.36, 6.55 + j * 0.2, 0.012), Q(t + s * 0.36, 6.61 + j * 0.2, 0.012), Q(t, 6.41 + j * 0.2, 0.012), Q.n); }
  for (const y of [7.02, 3.82]) ledge(f, Q, CREAM, T - 2.15, T + 2.15, y - 0.09, y, 0.07);
  flat(f, Q, T, 9.55, 2.2, 0.22);
  for (const s of [-0.95, 0.95]) { const [x, , z] = Q(T + s, 0); f.window(x, z, P.n[0], P.n[2], 0.1, 1.45, 2.75, { glass: DOOR, frame: HEAD, fw: 0.1, out: 0.04, arch: true, bars: [1, 0], bar: DOOR, depth: 0.5, fan: true }); round(f, Q, T + s, 2.12, 0.72, 0.72, null, 0.24); }
}

const E = { x0: 31.84, x1: 50.1, z0: -39.15, z1: -16.62, eave: 14.72, top: 20.3 }; // the square house in the east
function squareHouse(p, f, foot) {
  const south = board([31.485, E.z1], [1, 0], [0, 1]), west = board([E.x0, -16.28], [0, -1], [-1, 0]), east = board([E.x1, -16.28], [0, -1], [1, 0]), north = board([E.x1, E.z0], [-1, 0], [0, -1]), ring = rect(E.x0, E.x1, E.z0, E.z1);
  f.walls(ring, foot, E.eave, BRICK); f.band(ring, foot, 0.7, 0.05, STONE);
  f.band(ring, 10.9, 11.08, 0.1, STEP); f.band(ring, 10.7, 10.78, 0.05, STEP); f.band(ring, E.eave - 0.36, E.eave - 0.16, 0.1, STEP); f.band(ring, E.eave - 0.16, E.eave, 0.2, STEP);
  for (const [a, b, n] of [[ring[3], ring[2], [0, 1]], [ring[0], ring[3], [-1, 0]]]) corbels(f, { a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }, 10.9, STEP, { pitch: 0.42, w: 0.2, h: 0.13, d: 0.08 });
  // Tiles: flatter over the eaves, steeper up to a short ridge from north to south.
  const lip = p.grow(ring, 0.34), knee = p.grow(ring, -1.35), mx = (E.x0 + E.x1) / 2, r0 = [mx, E.top, E.z0 + 7.9], r1 = [mx, E.top, E.z1 - 7.9], K = knee.map(([x, z]) => [x, 15.45, z]);
  f.slope(lip, knee, E.eave, 15.45, TILE); f.tri(TILE, K[0], K[1], r0, UP); f.tri(TILE, K[3], K[2], r1, UP); f.quad(TILE, K[1], K[2], r1, r0, UP); f.quad(TILE, K[0], K[3], r1, r0, UP);
  f.quad(PIPE, ...lip.map(([x, z]) => [x, E.eave - 0.01, z]), DOWN);
  for (const [a, b] of [[r0, r1], [K[0], r0], [K[1], r0], [K[2], r1], [K[3], r1]]) p.limb(a, b, 0.11, 0.11, TILE, 5);
  for (const i of range(4)) { const a = lip[i], b = lip[(i + 1) % 4], c = knee[i], k = 0.45, up = (q, r) => [q[0] + (r[0] - q[0]) * k, E.eave + 0.33 + 0.24, q[1] + (r[1] - q[1]) * k]; p.limb([a[0], E.eave + 0.01, a[1]], [b[0], E.eave + 0.01, b[1]], 0.075, 0.075, PIPE, 6); p.limb([a[0], E.eave + 0.02, a[1]], [c[0], 15.47, c[1]], 0.09, 0.09, TILE, 5); if (i !== 1) p.limb(up(a, c), up(b, knee[(i + 1) % 4]), 0.05, 0.05, STEEL, 4); } // the last: snow rail
  tower(f, mx - 0.05, r1[2] + 0.35, 2.3, 2, 18.6, 22.45, 2, 0); tower(f, mx, r0[2] - 0.2, 1.9, 1.5, 18.6, 21.7, 2, 7); p.limb([mx + 0.6, 22.4, r1[2] + 0.4], [mx + 0.6, 23.9, r1[2] + 0.4], 0.015, 0.01, STEEL, 4);
  for (const [P, d] of [[board([mx, E.z1], [1, 0], [0, 1]), -3.6]]) { const Q = moved(P, d), y = 16.75; ledge(f, Q, RED, -0.65, 0.65, y - 0.4, y + 0.85, 0, -2); ledge(f, Q, EDGE, -0.74, 0.74, y + 0.85, y + 0.95, 0.1, -2.1); field(f, Q, DARK, -0.42, 0.42, y + 0.12, y + 0.65, 0.01); }
  for (const [x, s] of [[E.x0 + 3.4, -1], [E.x1 - 3.4, 1]]) for (const z of [-24.5, -31]) f.quad(RED, [x - 0.5, 15.45 + 0.608 * 2.05 - s * 0.3 + 0.1, z - 0.45], [x + 0.5, 15.45 + 0.608 * 2.05 + -s * 0.3 + 0.1, z - 0.45], [x + 0.5, 15.45 + 0.608 * 2.05 - s * 0.3 + 0.1, z + 0.45], [x - 0.5, 15.45 + 0.608 * 2.05 - s * 0.3 + 0.1, z + 0.45], UP);

  for (const t of [8.65, 10.3, 11.95]) light(f, south, t, 11.96, 1.2, 1.7, 2, 4);
  for (const t of [8.93, 10.14, 11.35]) { light(f, south, t, 7.07, 0.86, 2.36, 2, 5, { c: 1, arch: 0.55, crown: OGEE, sill: false }); round(f, south, t, 8.88, 0.43, 0.55, OGEE, 0.14); light(f, south, t, 3.4, 0.86, 2.54, 2, 6, { c: 1, cross: 0.85, over: 0.14, sill: false }); low(f, south, t, 1.02, 0.95, 0.9); }
  for (const y of [6.99, 3.32]) ledge(f, south, CREAM, 8.4, 11.88, y - 0.09, y, 0.07);
  low(f, south, 2.33, 1.4, 0.95, 1.45); low(f, south, 6.43, 0.95, 0.95, 0.95);
  for (const t of [15.6]) low(f, south, t, 1.6, 0.95, 0.9);
  gutter(p, f, south, 0.5, 1, E.eave - 0.02, 0.36, [], foot); for (const t of [1.0, 18.1]) p.limb(south(t, E.eave - 0.3, 0.13), south(t, foot, 0.13), 0.055, 0.055, PIPE, 6);

  for (const P of [west, east]) {
    for (const t of [3.6, 7.15, 10.8, 14.4, 18, 21]) light(f, P, t, 11.98, 1.95, 1.75, 3, 4);
    for (const t of [7.1, 9.9, 14.3, 17.1]) light(f, P, t, 7.9, 1.95, 1.95, 3, 5);
    for (const t of P === west ? [7.6, 10, 14.9, 17.3] : [7.1, 9.9, 14.3, 17.1]) light(f, P, t, 3.95, 1.95, 2, 3, 5);
    light(f, P, 2.9, 5.75, 0.95, 2.1, 2, 6, { c: 1, arch: 0.475 }); round(f, P, 2.9, 7.37, 0.475, 0.475, null, 0.22);
    light(f, P, 21.6, 5.75, 0.95, 2.1, 2, 6, { c: 1, arch: 0.475 });
  }
  for (const t of [3.2, 6.7, 11.6, 15.1]) for (const y of [3.95, 7.9]) light(f, north, t, y, 1.95, 1.95, 3, 5); for (const t of [3.2, 6.7, 9.1, 11.6, 15.1]) light(f, north, t, 11.98, 1.95, 1.75, 3, 4);
  porch(p, f, west, foot);
}
/** The porch of the square house: brick with an arched door, corners of pale stone, a steep tiled roof with its gable to the yard. */
function porch(p, f, P, foot) {
  const T = 2.85, W = 1.7, D = 2.1, y0 = 3.35, y1 = 5.75, Q = moved(P, D);
  field(f, Q, BRICK, T - W, T + W, foot, y0); f.tri(BRICK, Q(T - W, y0), Q(T + W, y0), Q(T, y1 - 0.15), Q.n);
  for (const s of [-1, 1]) {
    const out = [P.u[0] * s, 0, P.u[2] * s], up = [out[0], 0.7, out[2]];
    f.quad(BRICK, P(T + s * W, foot, 0), P(T + s * W, foot, D), P(T + s * W, y0, D), P(T + s * W, y0, 0), out);
    f.quad(TILE, P(T + s * (W + 0.3), y0 - 0.35, D + 0.22), P(T, y1, D + 0.22), P(T, y1, 0), P(T + s * (W + 0.3), y0 - 0.35, 0), up);
    f.quad(EDGE, P(T + s * (W + 0.3), y0 - 0.55, D + 0.23), P(T, y1 - 0.2, D + 0.23), P(T, y1 + 0.02, D + 0.23), P(T + s * (W + 0.3), y0 - 0.33, D + 0.23), P.n);
    f.quad(EDGE, P(T + s * (W + 0.3), y0 - 0.4, D + 0.22), P(T, y1 - 0.05, D + 0.22), P(T, y1 - 0.05, 0), P(T + s * (W + 0.3), y0 - 0.4, 0), up.map((v) => -v));
    ledge(f, Q, POST, T + s * (W - 0.2) - 0.24, T + s * (W - 0.2) + 0.24, foot, 2.5, 0.05); f.quad(POST, P(T + s * (W + 0.05), foot, D - 0.45), P(T + s * (W + 0.05), foot, D + 0.05), P(T + s * (W + 0.05), 2.5, D + 0.05), P(T + s * (W + 0.05), 2.5, D - 0.45), out);
  }
  const [x, , z] = Q(T, 0); f.window(x, z, P.n[0], P.n[2], 0.6, 1.5, 2.6, { glass: DOOR, frame: HEAD, fw: 0.12, out: 0.05, arch: true, bars: [1, 0], bar: DOOR, depth: 0.45, fan: true }); round(f, Q, T, 2.45, 0.75, 0.75, null, 0.24);
  plate(f, board([E.x0, E.z1], [1, 0], [0, 1]), 0.45 - 1.4, 1.9, 'B');
}

/** The low house: a tiled roof in two steps, a row of small windows between them, an arcade under the lower one. */
function lowHouse(p, f, foot) {
  const x0 = X, xe = E.x0, x1 = 39.75, zr = -42.45, back = -50, strip = -38.45, front = -35.05, top = 10.33, P = board([x0, front], [1, 0], [0, 1]), W = board([x0, strip], [1, 0], [0, 1]), L = xe - x0;
  const upper = [strip + 0.35, 6.62], lower = [front + 0.62, 3.72], rear = [back - 0.35, 6.4];
  f.quad(TILE, [x0, upper[1], upper[0]], [xe, upper[1], upper[0]], [xe, top, zr], [x0, top, zr], [0, 1, 0.8]); f.quad(TILE, [x0, rear[1], rear[0]], [x1 + 0.2, rear[1], rear[0]], [x1 + 0.2, top, zr], [x0, top, zr], [0, 1, -0.5]);
  { const z = E.z0 - 0.05, y = top - ((top - upper[1]) * (z - zr)) / (upper[0] - zr); f.quad(TILE, [xe, y, z], [x1 + 0.2, y, z], [x1 + 0.2, top, zr], [xe, top, zr], [0, 1, 0.8]); f.quad(BRICK, [E.x1 - 10.4, foot, z], [x1, foot, z], [x1, y, z], [E.x1 - 10.4, y, z], [0, 0, 1]); }
  f.quad(TILE, [x0, lower[1], lower[0]], [xe, lower[1], lower[0]], [xe, 5.28, strip], [x0, 5.28, strip], [0, 1, 0.45]);
  p.limb([x0, top + 0.02, zr], [x1 + 0.2, top + 0.02, zr], 0.12, 0.12, TILE, 6);
  for (const [z, y] of [upper, lower]) { f.quad(PIPE, [x0, y - 0.04, z], [xe, y - 0.04, z], [xe, y - 0.04, z - 0.6], [x0, y - 0.04, z - 0.6], DOWN); p.limb([x0, y - 0.03, z + 0.07], [xe, y - 0.03, z + 0.07], 0.07, 0.07, PIPE, 6); }
  p.limb([x0, 7.32, upper[0] - 0.7], [xe, 7.32, upper[0] - 0.7], 0.05, 0.05, STEEL, 4); // snow rail
  // The wall behind the arcade and the strip of windows over it, all in one plane.
  field(f, W, BRICK, 0, L, 4.4, upper[1]); field(f, W, SHADE, 0, L, foot, 4.4);
  for (const i of range(14)) light(f, W, 0.95 + i * 1.545, 5.45, 1.08, 0.7, 2, 2, { over: 0.1 });
  for (const i of range(6)) for (const s of [-0.75, 0.75]) light(f, W, 1.75 + i * 3.6 + s, 1.05, 0.95, 0.72, 2, 2, { c: 2, over: 0 });
  // Six round arches on short piers.
  const arches = [1.72, 5.2, 8.85, 12.4, 16, 19.75], half = 1.5, spring = 1.75, rise = 1.4, deep = -0.45, K = 14, high = lower[1] - 0.02, bow = (i) => { const a = (i / K) * Math.PI; return [-Math.cos(a) * half, spring + Math.sin(a) * rise]; };
  const piers = [0, ...arches.flatMap((a) => [a - half, a + half]), L];
  for (const [d, n] of [[0, P.n], [deep, P.n.map((v) => -v)]]) {
    const hex = d ? SHADE : BRICK;
    for (const i of range(7)) if (piers[2 * i + 1] > piers[2 * i]) field(f, P, hex, piers[2 * i], piers[2 * i + 1], foot, high, 0), d && f.quad(hex, P(piers[2 * i], foot, d), P(piers[2 * i + 1], foot, d), P(piers[2 * i + 1], high, d), P(piers[2 * i], high, d), n);
    for (const a of arches) for (const i of range(K)) { const [u, v] = bow(i), [s, w] = bow(i + 1); f.quad(hex, P(a + u, v, d), P(a + s, w, d), P(a + s, high, d), P(a + u, high, d), n); }
  }
  for (const a of arches) {
    for (const i of range(K)) { const [u, v] = bow(i), [s, w] = bow(i + 1); f.quad(STEP, P(a + u, v, 0), P(a + s, w, 0), P(a + s, w, deep), P(a + u, v, deep), [-(u + s), spring * 2 - v - w, 0]); }
    for (const s of [-1, 1]) f.quad(STEP, P(a + s * half, foot, 0), P(a + s * half, spring, 0), P(a + s * half, spring, deep), P(a + s * half, foot, deep), [-s, 0, 0]);
    round(f, P, a, spring, half - 0.09, rise - 0.09, null, 0.26);
  }
  f.quad(SHADE, [x0, 3.45, front], [xe, 3.45, front], [xe, 3.45, strip], [x0, 3.45, strip], DOWN); // ceiling
  plate(f, P, 3.46, 2.75, 'A'); plate(f, P, 17.87, 2.75, 'B');
  // Back and end.
  const B = board([x1, back], [-1, 0], [0, -1]); field(f, B, BRICK, 0, x1 - x0, foot, rear[1] + 0.1); plinth(f, B, 0, x1 - x0, foot, 0.6);
  for (const i of range(9)) { light(f, B, 2.2 + i * 3.2, 3.9, 1.4, 1.5, 2, 4); light(f, B, 2.2 + i * 3.2, 1.3, 1.1, 0.8, 2, 2, { over: 0.1 }); }
  f.quad(BRICK, [x1, foot, back], [x1, foot, E.z0], [x1, 6.55, E.z0], [x1, 6.55, back], [1, 0, 0]); f.tri(BRICK, [x1, 6.55, back], [x1, 6.55, E.z0 + 0.8], [x1, top - 0.05, zr], [1, 0, 0]);
  gutter(p, f, B, 0, x1 - x0, rear[1] - 0.03, 0.42, [8, 20], foot);
  // Chimney, roof lights and a hatch.
  f.chimney(x0 + 4.75, -40.6, 7.4, 11.6, 0.72, 0.72, BRICK);
  const up = (z) => top - ((top - upper[1]) * (z - zr)) / (upper[0] - zr);
  for (const [a, b, hex] of [[1.6, 2.3, GLASS], [2.45, 3.15, GLASS], [3.6, 4.2, EDGE]]) { const q = (d, l) => [[x0 + a - d, up(-40.5) + l, -40.5 - d], [x0 + b + d, up(-40.5) + l, -40.5 - d], [x0 + b + d, up(-39.7) + l, -39.7 + d], [x0 + a - d, up(-39.7) + l, -39.7 + d]]; f.quad(PIPE, ...q(0.09, 0.07), UP); f.quad(hex, ...q(0, 0.1), UP); }
}

/** East of the square house: a low wall of brick under tiles, with a gateway in it, and a shed at its end. */
function yardWall(p, f, foot) {
  const P = board([E.x1, -16.95], [1, 0], [0, 1]), t0 = 0, a = 3.1, b = 4.3, end = 5.3, y = 4.2, spring = 3;
  for (const [d, n] of [[0, P.n], [-0.4, [0, 0, -1]]]) {
    for (const [u, v] of [[t0, a], [b, end]]) f.quad(BRICK, P(u, foot, d), P(v, foot, d), P(v, y, d), P(u, y, d), n);
    for (const i of range(8)) { const q = (k) => { const c = (k / 8) * Math.PI; return [(a + b) / 2 - Math.cos(c) * 0.6, spring + Math.sin(c) * 0.6]; }, [u, v] = q(i), [s, w] = q(i + 1); f.quad(BRICK, P(u, v, d), P(s, w, d), P(s, y, d), P(u, y, d), n); if (!d) f.quad(STEP, P(u, v, 0), P(s, w, 0), P(s, w, -0.4), P(u, v, -0.4), [(a + b) - u - s, spring * 2 - v - w, 0]); }
  }
  for (const [u, s] of [[a, 1], [b, -1]]) f.quad(STEP, P(u, foot, 0), P(u, spring, 0), P(u, spring, -0.4), P(u, foot, -0.4), [s, 0, 0]);
  round(f, P, (a + b) / 2, spring, 0.51, 0.51, null, 0.24);
  const S = rect(E.x1 + end, 59.1, -24.4, -16.4), cap = (x0, x1, z0, z1, h, up) => { const m = (z0 + z1) / 2; f.quad(TILE, [x0, h, z1], [x1, h, z1], [x1, h + up, m], [x0, h + up, m], [0, 1, 0.5]); f.quad(TILE, [x0, h, z0], [x1, h, z0], [x1, h + up, m], [x0, h + up, m], [0, 1, -0.5]); f.quad(PIPE, [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], DOWN); };
  cap(E.x1, E.x1 + end, -17.6, -16.7, y, 0.45);
  f.walls(S, foot, 4.2, BRICK); f.slope(p.grow(S, 0.25), rect(E.x1 + end + 1.6, 57.5, -22.8, -18), 4.15, 4.95, TILE); f.quad(TILE, ...rect(E.x1 + end + 1.6, 57.5, -22.8, -18).map(([x, z]) => [x, 4.95, z]), UP); f.quad(PIPE, ...p.grow(S, 0.25).map(([x, z]) => [x, 4.14, z]), DOWN);
}

function build(p, f, drop) {
  const foot = -drop - 0.6;
  longHouse(p, f, foot); squareHouse(p, f, foot); lowHouse(p, f, foot); yardWall(p, f, foot);
}

const solids = [rect(-X, X, -N, 0), rect(E.x0, E.x1, E.z0, E.z1), rect(X, 39.75, -50, -38.45), rect(E.x0 - 2.1, E.x0, -20.8, -17.4), rect(E.x1, E.x1 + 3.1, -17.35, -16.95), rect(E.x1 + 5.3, 59.1, -24.4, -16.4), ...[[0, 0.22], [3.22, 3.7], [6.7, 7.35], [10.35, 10.9], [13.9, 14.5], [17.5, 18.25], [21.25, 22.09]].map(([a, b]) => rect(X + a, X + b, -35.5, -35.05))];
export default [{ name: 'Rambergsskolan', at: [-1597, -1013], also: [[-1572, -1033], [-1557, -1016]], origin: [-1597.065, -989.55], heading: 0, door: [X + 3, -13], sea: 35, open: true, solids, tall: 14, build }]; // open: the map's outlines lie up to 2 m off the survey
