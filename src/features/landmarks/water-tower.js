// The lookout tower of 1899 on the highest point of Slottsskogen, "Kikaren": a round tower of rough granite with two rings of
// stone brackets and a turret, on a square base with a gabled portal. It stands on the lid of a water reservoir, a terrace
// with walls of rubble, a bowed front and stairs in the middle of it.
// Every stone is a face of its own with a rough middle, on a dark body that shows in the joints.
// The plan is the map's. Heights are read off a photo, with the steps as the measure: good to about a metre.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const STONES = ['#8b867c', '#827c72', '#979084', '#7a756d', '#8c8178', '#747069', '#9c9585'].map((c) => paint(c, 'ochre'));
const DRESSED = paint('#a59c8d', 'step'), LEDGE = paint('#99917f', 'step'), WORN = paint('#867e6f', 'step'), WORN_DARK = paint('#7b7466', 'step'), SMALL = ['#8b867e', '#8d887d'].map((c) => paint(c, 'ochre'));
const JOINT = paint('#4e4842', 0), MORTAR = paint('#706b61', 0), FLOOR = paint('#88837c', 'paving'), DARK = paint('#1d1c1b', 0), GLASS = paint('#28302f', 'pane'), BARS = paint('#2b3a33', 0);
const DOOR = paint('#4a3b30', 'wood'), DOME = paint('#3b4240', 'roofing'), MAST = paint('#efefec', 0);

// Half of the terrace's outline, from the stairs round to the back; x is mirrored for the other half. Origin = middle of the tower.
const STAIR = 1.39, PIER = 3.73, Z0 = -15.43, W = 9.55, FRONT = 8.57, NOTCH = 11.4;
const BOW = Array.from({ length: 9 }, (_, i) => { const a = (Math.PI / 2) * (1 - i / 8); return [PIER + Math.cos(a) * (7.43 - PIER), FRONT + Math.sin(a) * (12.07 - FRONT)]; });
const HALF = [[STAIR, NOTCH], [STAIR, 13.28], [PIER, 13.28], ...BOW, [W, FRONT], [W, Z0]];
const mirror = (v) => v.map(([x, z]) => [-x, z]).reverse();
const RING = [...HALF, ...mirror(HALF)];
const DECK = 3.3, RISE = DECK / 20, TREAD = 0.3; // twenty steps, as the map counts them
const BASE = 2.95, BASE_TOP = 3.4; // the square foot of the tower: half its width, and its height above the terrace

const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

/** A path of straight pieces as { len, P(u, y, d) }: u metres along it, d out of the wall. Outside is on the left of the way it runs, seen from above with z down. */
function strip(path) {
  const at = [0], n = [];
  for (let i = 1; i < path.length; i++) { const dx = path[i][0] - path[i - 1][0], dz = path[i][1] - path[i - 1][1], l = Math.hypot(dx, dz); at.push(at[i - 1] + l); n.push([-dz / l, dx / l]); }
  const len = at.at(-1);
  return { len, P(u, y, d) {
    let i = 1;
    while (i < path.length - 1 && u > at[i]) i++;
    const t = (u - at[i - 1]) / (at[i] - at[i - 1]), a = path[i - 1], b = path[i], N = n[i - 1];
    return [a[0] + (b[0] - a[0]) * t + N[0] * d, y, a[1] + (b[1] - a[1]) * t + N[1] * d];
  } };
}
/** The outside of a round wall whose radius follows its height. */
const drum = (r) => ({ len: Math.PI * 2 * r(0), P(u, y, d) { const a = u / r(0), q = r(y) + d; return [Math.cos(a) * q, y, Math.sin(a) * q]; } });
const facing = (s, u, y) => { const a = s.P(u, y, 0), b = s.P(u, y, 1); return [b[0] - a[0], 0, b[2] - a[2]]; };

/** One stone: a polygon [[u, y], …] with a bevelled edge and a rough face that rises to a point off its middle. */
function stone(f, s, poly, hex, rand, { joint = 0.02, out = 0.06, rough = 0.05, big = false } = {}) {
  const n = poly.length, cu = poly.reduce((q, v) => q + v[0], 0) / n, cy = poly.reduce((q, v) => q + v[1], 0) / n, dir = facing(s, cu, cy);
  const ring = (gap, d, wild) => poly.map(([u, y]) => { const du = cu - u, dy = cy - y, l = Math.hypot(du, dy) || 1, k = Math.min(0.6, gap / l); return s.P(u + du * k, y + dy * k, d + wild * (rand() - 0.5)); });
  const edge = ring(joint * 1.4, out * 0.5, 0);
  if (!rough) { for (let i = 1; i + 1 < n; i++) f.tri(hex, edge[0], edge[i], edge[i + 1], dir); return; }
  const top = s.P(cu + (rand() - 0.5) * 0.16, cy + (rand() - 0.5) * 0.1, out + rough * (0.5 + 0.7 * rand()));
  const rings = [edge, ring(joint * 1.4 + 0.045, out + rough * 0.35, rough * 0.6), ...(big ? [ring(joint * 1.4 + 0.17, out + rough * 0.75, rough * 0.9)] : [])], last = rings.at(-1);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let k = 1; k < rings.length; k++) f.quad(hex, rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k][i], dir); f.tri(hex, last[i], last[j], top, dir); }
}

/** Squared stones in level courses, cut off at the openings [u0, u1, y0, y1]. */
function courses(f, s, y0, y1, h, w, rand, { holes = [], hexes = STONES, rough = 0.05, out = 0.06, joint = 0.018 } = {}) {
  const rows = Math.max(1, Math.round((y1 - y0) / h)), k = (y1 - y0) / rows;
  for (let j = 0; j < rows; j++) {
    const a = y0 + j * k, b = a + k, n = Math.max(1, Math.round(s.len / w)), cuts = [0];
    for (let i = 0; i < n; i++) { const u = ((i + (j % 2 ? 0.5 : 0) + (rand() - 0.5) * 0.35) * s.len) / n; if (u > 0.2 && u < s.len - 0.2) cuts.push(u); }
    cuts.push(s.len);
    const shut = holes.filter((o) => Math.min(b, o[3]) - Math.max(a, o[2]) > k * 0.25);
    for (let i = 1; i < cuts.length; i++) {
      let bits = [[cuts[i - 1], cuts[i]]];
      for (const o of shut) bits = bits.flatMap(([p, q]) => (o[1] <= p || o[0] >= q ? [[p, q]] : [[p, o[0]], [o[1], q]].filter(([v, t]) => t - v > 0.08)));
      for (const [p, q] of bits) stone(f, s, [[p, a], [q, a], [q, b], [p, b]], pick(rand, hexes), rand, { joint, out, rough });
    }
  }
}

/** Rubble: a honeycomb of six-cornered stones with every corner shaken, so that no two are alike and none leaves a gap. */
function rubble(f, s, low, top, rand) {
  const n = Math.max(2, Math.round(s.len / 0.52)), w = s.len / n, H = 0.6, rows = Math.ceil((top - low) / H), V = [];
  for (let j = 0; j <= rows; j++) V.push(Array.from({ length: n + 1 }, (_, m) => [m * w + (m % n ? (rand() - 0.5) * w * 0.7 : 0), Math.min(top, low + j * H) + (j && j < rows ? ((m + j) % 2 ? -0.14 : 0.14) * H + (rand() - 0.5) * H * 0.42 : 0)]));
  for (let j = 0; j < rows; j++) for (let m = -(j % 2); m < n; m += 2) {
    const a = Math.max(0, m), b = Math.min(n, m + 2), poly = [];
    for (let i = a; i <= b; i++) poly.push(V[j][i]);
    for (let i = b; i >= a; i--) poly.push(V[j + 1][i]);
    stone(f, s, poly, pick(rand, STONES), rand, { joint: 0.017, out: 0.06, rough: 0.1, big: true });
  }
}

/** Two tall narrow windows with a post between them, in a frame of dressed stone, with lead in a diamond pattern. */
const PAIR = 0.62; // half the width with the frame
function pair(f, s, u, y0, y1) {
  const dir = facing(s, u, y0), flat = (g, hex, a, b, c, d, out) => g.quad(hex, s.P(u + a, c, out), s.P(u + b, c, out), s.P(u + b, d, out), s.P(u + a, d, out), dir);
  const bar = (a, b, c, d) => { // a bar with sides, so that the glass lies deep
    flat(f, DRESSED, a, b, c, d, 0.13);
    for (const [q, side] of [[a, -1], [b, 1]]) { const p = s.P(u + q, c, 0), e = s.P(u + q + side, c, 0); f.quad(DRESSED, s.P(u + q, c, 0.13), s.P(u + q, d, 0.13), s.P(u + q, d, 0), s.P(u + q, c, 0), [e[0] - p[0], 0, e[2] - p[2]]); }
    f.quad(DRESSED, s.P(u + a, c, 0.13), s.P(u + b, c, 0.13), s.P(u + b, c, 0), s.P(u + a, c, 0), [0, -1, 0]); f.quad(DRESSED, s.P(u + a, d, 0.13), s.P(u + b, d, 0.13), s.P(u + b, d, 0), s.P(u + a, d, 0), [0, 1, 0]);
  };
  bar(-PAIR, -0.5, y0, y1); bar(0.5, PAIR, y0, y1); bar(-0.1, 0.1, y0, y1); bar(-PAIR - 0.05, PAIR + 0.05, y1, y1 + 0.24); bar(-PAIR, PAIR, y0 - 0.14, y0);
  for (const e of [-0.3, 0.3]) {
    flat(f, GLASS, e - 0.2, e + 0.2, y0, y1, 0.012);
    const n = Math.round((y1 - y0) / 0.38), k = (y1 - y0) / n;
    for (let i = 0; i < n; i++) for (const t of [-1, 1]) { const a = y0 + i * k, L = (q, v) => s.P(u + e + q, v, 0.03); f.fine.quad(BARS, L(-0.2 * t, a), L(-0.2 * t, a + 0.035), L(0.2 * t, a + k), L(0.2 * t, a + k - 0.035), dir); }
  }
}
const hole = (u, y0, y1) => [u - PAIR, u + PAIR, y0 - 0.1, y1 + 0.2];

/** Stone brackets in a ring, each bowing outwards from `r0` to `r1`; straight posts when both are the same. */
function brackets(f, n, r0, r1, y0, y1, w, depth) {
  const N = r0 === r1 ? 1 : 4;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), P = (o, r, y) => [c * r - q * o, y, q * r + c * o], R = (t) => r0 + (r1 - r0) * (1 - Math.cos((t * Math.PI) / 2));
    for (let k = 0; k < N; k++) {
      const [ra, rb, ya, yb] = [R(k / N), R((k + 1) / N), y0 + ((y1 - y0) * k) / N, y0 + ((y1 - y0) * (k + 1)) / N];
      f.quad(DRESSED, P(-w, ra, ya), P(w, ra, ya), P(w, rb, yb), P(-w, rb, yb), [c, 0, q]);
      for (const o of [-1, 1]) f.quad(DRESSED, P(o * w, ra, ya), P(o * w, rb, yb), P(o * w, r0 - depth, yb), P(o * w, r0 - depth, ya), [-q * o, 0, c * o]);
      if (N === 1) f.quad(DRESSED, P(-w, r0 - depth, ya), P(w, r0 - depth, ya), P(w, r0 - depth, yb), P(-w, r0 - depth, yb), [-c, 0, -q]);
    }
  }
}
/** A round moulding: half a circle standing out from radius `r`, with a flat top running in to `inner`. */
const roll = (p, r, inner, y0, y1, out) => { const m = (y0 + y1) / 2, h = (y1 - y0) / 2; p.lathe([[inner, y0], [r, y0], ...[-60, -30, 0, 30, 60].map((d) => { const v = (d * Math.PI) / 180; return [r + Math.cos(v) * out, m + Math.sin(v) * h]; }), [r, y1], [inner, y1]], 40, LEDGE, 0, 0, 0); };

function portal(f, z) { // a slab of pale dressed stone with shoulders and a gable, a dark doorway between short columns
  const D = z + 0.42, y = DECK, face = (hex, pts, d = D) => { for (let i = 1; i + 1 < pts.length; i++) f.tri(hex, [pts[0][0], y + pts[0][1], d], [pts[i][0], y + pts[i][1], d], [pts[i + 1][0], y + pts[i + 1][1], d], [0, 0, 1]); };
  for (const s of [-1, 1]) {
    face(DRESSED, [[s * 0.55, 0], [s * 1.2, 0], [s * 1.2, 2.15], [s * 0.55, 2.15]]);
    f.quad(DRESSED, [s * 0.55, y, D], [s * 0.55, y + 2.15, D], [s * 0.55, y + 2.15, z], [s * 0.55, y, z], [-s, 0, 0]);
  }
  const top = [[1.2, 2.15], [1.2, 2.95], [1.05, 3.2], [0.8, 3.3], [0.8, 3.75], [0.62, 3.95], [0, 4.6]], all = [...top, ...top.slice(0, -1).map(([a, b]) => [-a, b]).reverse()];
  face(DRESSED, [[0, 2.15], ...all, [0, 2.15]]);
  f.quad(DRESSED, [-0.55, y + 2.15, D], [0.55, y + 2.15, D], [0.55, y + 2.15, z], [-0.55, y + 2.15, z], [0, -1, 0]);
  const rim = [[1.2, 0], ...top];
  for (const s of [-1, 1]) for (let i = 1; i < rim.length; i++) { const [a, b] = rim[i - 1], [c, d] = rim[i]; f.quad(LEDGE, [s * a, y + b, D], [s * c, y + d, D], [s * c, y + d, z - 0.7], [s * a, y + b, z - 0.7], [s * (d - b), Math.max(0, a - c), 0]); }
  face(LEDGE, [[-0.72, 2.75], [0.72, 2.75], [0.72, 3.15], [-0.72, 3.15]], D + 0.03);
  f.quad(DOOR, [-0.55, y, z + 0.13], [0.55, y, z + 0.13], [0.55, y + 2.15, z + 0.13], [-0.55, y + 2.15, z + 0.13], [0, 0, 1]);
  for (const v of [0.4, 1.65]) f.block(0, z, 0, 1, 0.95, y + v, y + v + 0.06, 0.155, DARK);
  f.block(0, z, 0, 1, 3, y + 2.95, y + 2.951, 0.1, LEDGE);
}

function build(p, f, drop, ground) {
  const rand = dice(1899), g = f.fine;
  // The terrace: dark body, rubble, a rounded ledge, and a parapet with sunk panels that is open at the stairs.
  p.prism(RING, -drop, DECK, JOINT, FLOOR);
  const runs = [[HALF[0], HALF[1]], [HALF[1], HALF[2]], [HALF[2], ...BOW], [BOW.at(-1), [W, FRONT]], [[W, FRONT], [W, Z0]]];
  const sides = [...runs.map((r) => [r, r === runs[4]]), ...runs.map((r) => [mirror(r), r === runs[4]]), [[[W, Z0], [-W, Z0]], true]];
  for (const [path, long] of sides) {
    const s = strip(path), foot = Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => { const q = s.P(s.len * t, 0, 0.3); return ground(q[0], q[2]); }));
    rubble(g, s, Math.min(1.9, foot - 0.35), 2.72, rand);
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
      const slab = (y0, y1, out, hex) => f.block(x - n[0] * 0.4, z - n[1] * 0.4, ...n, l + 2 * out, y0, y1, 0.4 + out, hex);
      slab(2.72, 2.82, 0.12, WORN); slab(2.82, 2.98, 0.2, LEDGE); slab(2.98, 3.36, 0.07, WORN); slab(3.36, 4.12, 0, WORN_DARK); slab(4.12, 4.3, 0.12, WORN);
    }
    const n = Math.max(1, Math.round(s.len / 0.62)), k = s.len / n;
    for (let i = 0; i < n; i++) stone(g, s, [[i * k + 0.08, 3.44], [(i + 1) * k - 0.08, 3.44], [(i + 1) * k - 0.08, 4.04], [i * k + 0.08, 4.04]], pick(rand, STONES), rand, { joint: 0.01, out: 0.04, rough: 0.03 });
    if (long) { const m = Math.round(s.len / 4); for (let i = 1; i < m; i++) { const q = s.P((s.len * i) / m, 0, -0.2); p.block(q[0] - 0.36, q[0] + 0.36, 3.4, 4.32, q[2] - 0.36, q[2] + 0.36, WORN); p.cyl(0, 0.52, 0.24, 4, WORN_DARK, q[0], 4.44, q[2]); } }
  }
  for (const s of [-1, 1]) for (const [x, z] of [[(STAIR + PIER) / 2, 12.55], [W - 0.45, FRONT - 0.45], [W - 0.45, Z0 + 0.45]]) p.cyl(0, 0.78, 0.36, 4, WORN_DARK, s * x, 4.48, z);
  for (let i = 0; i < 20; i++) p.block(-STAIR, STAIR, i ? -0.3 : -drop, DECK - i * RISE, NOTCH + i * TREAD, NOTCH + (i + 1) * TREAD + 0.03, WORN);
  p.bare([-1.7, 11], [1.7, 11], [1.7, 17.8], [-1.7, 17.8]);

  // The square foot of the tower, with a pinnacle on each corner.
  const B = rect(-BASE, BASE, -BASE, BASE), T = DECK + BASE_TOP, corners = [[-BASE, BASE], [BASE, BASE], [BASE, -BASE], [-BASE, -BASE]];
  f.walls(B, DECK, T, MORTAR);
  corners.forEach((a, i) => {
    const s = strip([a, corners[(i + 1) % 4]]), window = i > 0, m = s.len / 2;
    courses(g, s, DECK, T, 0.42, 0.85, rand, { holes: window ? [hole(m, DECK + 1.15, DECK + 2.65)] : [[m - 1.15, m + 1.15, 0, 99]], rough: 0.09 });
    if (window) pair(f, s, m, DECK + 1.15, DECK + 2.65);
    const [x, z] = [a[0] * 0.84, a[1] * 0.84];
    p.block(x - 0.5, x + 0.5, T + 0.2, T + 0.72, z - 0.5, z + 0.5, STONES[1]);
    p.block(x - 0.58, x + 0.58, T + 0.72, T + 0.84, z - 0.58, z + 0.58, LEDGE); p.block(x - 0.66, x + 0.66, T + 0.84, T + 0.96, z - 0.66, z + 0.66, DRESSED);
    p.walls(rect(x - 0.6, x + 0.6, z - 0.6, z + 0.6), T + 0.96, T + 1.4, LEDGE, rect(x - 0.24, x + 0.24, z - 0.24, z + 0.24));
    p.block(x - 0.2, x + 0.2, T + 1.4, T + 1.5, z - 0.2, z + 0.2, DRESSED); p.cyl(0, 0.26, 0.24, 4, DRESSED, x, T + 1.62, z);
  });
  f.band(B, T, T + 0.1, 0.1, LEDGE); f.band(B, T + 0.1, T + 0.24, 0.2, DRESSED);
  p.walls(p.grow(B, 0.1), T + 0.22, T + 0.5, LEDGE, rect(-2.2, 2.2, -2.2, 2.2));
  portal(f, BASE);

  // The round tower: rough courses, two belts of small smooth stones, pairs of windows to four sides.
  const y = (h) => DECK + h, r = (v) => 2.48 - 0.013 * (v - T), body = drum(r), quarter = body.len / 4;
  p.cyl(r(y(10.6)), r(T), y(10.6) - T, 40, MORTAR, 0, (T + y(10.6)) / 2, 0);
  const low = [0, 2, 3].map((i) => [i * quarter, 3.72, 5.1]), high = [0, 1, 2, 3].map((i) => [i * quarter, 6.9, 8.4]);
  const turn = quarter / 2, spun = { len: body.len, P: (u, v, d) => body.P(u - turn, v, d) }; // starts the courses between two windows
  const cut = [...low, ...high].map(([u, a, b]) => hole(u + turn, y(a), y(b)));
  courses(g, spun, T + 0.3, y(5.1), 0.36, 0.72, rand, { holes: cut, rough: 0.08 });
  courses(g, spun, y(5.1), y(6.1), 0.17, 0.42, rand, { holes: cut, hexes: SMALL, rough: 0, out: 0.12, joint: 0.01 });
  courses(g, spun, y(6.1), y(9.6), 0.36, 0.72, rand, { holes: cut, rough: 0.08 });
  courses(g, spun, y(9.6), y(10.6), 0.17, 0.42, rand, { hexes: SMALL, rough: 0, out: 0.12, joint: 0.01 });
  for (const [u, a, b] of [...low, ...high]) pair(f, body, u, y(a), y(b));

  // Two rings of brackets under the open parapet; its posts let the sky through.
  roll(p, 2.44, 2.2, y(10.6), y(10.86), 0.16);
  p.cyl(2.42, 2.38, 1.1, 40, STONES[5], 0, y(11.35), 0);
  brackets(f, 30, 2.42, 2.74, y(10.86), y(11.62), 0.1, 0.1);
  p.lathe([[2.3, y(11.62)], [2.78, y(11.62)], [2.78, y(11.95)], [2.3, y(11.95)]], 40, JOINT, 0, 0, 0);
  courses(g, drum(() => 2.76), y(11.62), y(11.95), 0.33, 0.6, rand, { rough: 0.05 });
  roll(p, 2.76, 1, y(11.95), y(12.25), 0.18);
  brackets(f, 30, 2.8, 2.8, y(12.25), y(12.95), 0.1, 0.28);
  roll(p, 2.76, 2.44, y(12.95), y(13.25), 0.16);

  // The turret with its own ring of brackets, a low dark dome and a flagpole.
  const neck = drum(() => 1.24), q = neck.len / 4, slits = [0.5, 1.5, 2.5, 3.5].map((i) => [i * q - 0.17, i * q + 0.17, y(13.95), y(15)]);
  p.cyl(1.24, 1.24, 3.2, 28, MORTAR, 0, y(13.8), 0);
  courses(g, neck, y(12.25), y(15.35), 0.31, 0.56, rand, { holes: slits, rough: 0.05 });
  for (const [a, b, c, d] of slits) { const dir = facing(neck, (a + b) / 2, c); f.quad(DARK, neck.P(a, c, 0.02), neck.P(b, c, 0.02), neck.P(b, d, 0.02), neck.P(a, d, 0.02), dir); f.quad(DRESSED, neck.P(a - 0.1, d, 0.1), neck.P(b + 0.1, d, 0.1), neck.P(b + 0.1, d + 0.18, 0.1), neck.P(a - 0.1, d + 0.18, 0.1), dir); }
  roll(p, 1.28, 1, y(15.35), y(15.62), 0.17);
  p.cyl(1.34, 1.3, 0.8, 28, STONES[4], 0, y(16), 0);
  brackets(f, 18, 1.4, 1.52, y(15.62), y(16.36), 0.09, 0.1);
  roll(p, 1.46, 1, y(16.36), y(16.66), 0.14);
  p.lathe([[1.5, y(16.66)], [1.46, y(16.76)], [0.9, y(16.98)], [0, y(17.08)]], 28, DOME, 0, 0, 0);
  p.limb([0, y(17), 0], [0, y(22), 0], 0.06, 0.03, MAST, 6);
}

export default [{
  name: 'Lookout tower, Slottsskogen', at: [-1368.5, 1649], origin: [-1369.06, 1645.9], heading: 190.3, door: [0, 15.5], gates: false, fine: true,
  solids: [rect(-STAIR, STAIR, 11.4, 17.3)], build,
}];
