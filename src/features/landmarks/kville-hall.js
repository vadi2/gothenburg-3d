// Kvillebäcken's market hall of 2013 and the seven-storey house behind it, both in pale yellow and pink-brown brick, after photos of 2016 and
// 2023. The hall steps back floor by floor: an arcade towards the square, a terrace on top of it with flower boxes, and a glazed floor above.
// Its own frame: x north along the square, z east out over it, y = 0 in the arcade. The sides away from the square are not in any photo found.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';
import { chairTurn, CORNER, CORNER_TABLES, HEADING, NETS, ORIGIN, POLES, SHADES, SHUT, STALLS, TABLES, TERRACE, TERRACE_FLOOR, TROLLEY, TROUGHS, TUBS } from './kville-square.js';
import { bulbs, net, shutParasol, trolley, trough } from './corner-terrace.js';
import { parasol, stall, tub } from './market.js';
import { leaves, shrub } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const BRICK = paint('#c2af99', 'brick'), PALE = paint('#cfc0ad', 'brick'), DUSK = paint('#af9883', 'brick'), COPING = flat('#c3c5c2'), STONE = paint('#a9a7a1', 'step'), DECK = paint('#85796c', 'wood');
const FRAME = flat('#54585a'), BLINDS = flat('#b3c0c5'), PIPE = flat('#b4b7b7'), RAIL = flat('#a3a6a5'), WHITE = flat('#efeee9'), SOFFIT = flat('#6e675d'), INSIDE = paint('#94816f', 'brick'), IRON = flat('#2f3234'), TROUGH = flat('#5d6163');
const REDS = ['#b3202a', '#c62f36', '#9c1a26'].map(flat), LEAF = ['#4d6a34', '#5f7b3f', '#3e5a2c'].map(flat), TRAIL = ['#9a9a3c', '#7f8a3a'].map(flat);

const CHAIRS = [IRON, flat('#4fa596'), flat('#c9a63a')];

const T1 = 4.6, T2 = 8.75, T3 = 12.2;                       // terrace, roof of the upper floor, roof of the top floor
const A0 = 12.4, A1 = 27.2, OUT = 2.4, HEAD = 3.55;         // the arcade: from, to, how far out, height of its openings
const BASE = [[0, -12.6], [0, 0], [A0, 0], [A0, OUT], [A1, OUT], [A1, 0], [32, 0], [32, -21.1], [2.6, -21.1], [2.6, -12.6]];
const UPPER = [[2.6, -21.1], [2.6, -4], [21.6, -4], [21.6, 1.1], [A1, 1.1], [A1, 0], [32, 0], [32, -21.1]], TOP = rect(4.4, 22.6, -19, -5.2);
const POTS = [[15.2, 3.1, 0.42], [20.4, 3.15, 0.5], [23.4, 3.1, 0.42], [26.8, 3.15, 0.5]], CRATES = [[11.3, 12.3, 0.35, 1.45], [18.5, 19.6, 2.65, 3.4]];

/** A window with its white blind down, all the way or in part. */
function shade(w, t0, t1, y0, y1, seed, { n = 1, down = 0.75 } = {}) {
  const h = hash01(seed * 3.7 + 1), low = h < down ? y0 : y0 + (y1 - y0) * 0.55;
  w.pane(t0, t1, y0, y1, { depth: 0.24, n, reveal: BRICK, frame: FRAME, blinds: 0, lit: 0.5, bar: 0.07 });
  w.quad(BLINDS, t0 + 0.07, t1 - 0.07, low + 0.06, y1 - 0.05, -0.17); w.box(FRAME, t0, t1, y1 - 0.16, y1, -0.24, -0.06);
}

/** Shop window down to a low sill, or a glass door in the middle of it. */
const shop = (w, t0, t1, y1, n, { d = 0, door = false, sill = 0.3, dark = false } = {}) => {
  if (!door) w.box(FRAME, t0, t1, -1.5, sill, d - 0.28, d - 0.16);
  w.pane(t0, t1, door ? 0.03 : sill, y1, { d, depth: 0.28, n, rails: [2.5], reveal: dark ? INSIDE : BRICK, frame: FRAME, shop: true, bar: 0.09 });
};

/** Letters of flat white strokes that stand out of the wall; a letter is 2 wide and 4 high in its own units. */
const STROKES = { S: [[2, 3.4, 1.4, 4, 0.6, 4, 0, 3.4, 0, 2.7, 0.5, 2.2, 1.5, 1.8, 2, 1.3, 2, 0.6, 1.4, 0, 0.6, 0, 0, 0.6]], A: [[0, 0, 1, 4, 2, 0], [0.4, 1.3, 1.6, 1.3]], L: [[0, 4, 0, 0, 1.8, 0]], U: [[0, 4, 0, 0.8, 0.6, 0, 1.4, 0, 2, 0.8, 2, 4]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2.1, 2, 2.1]] };
function letters(f, w, word, t, y, high) {
  const u = high / 4, r = 0.3 * u, D = 0.2;
  [...word].forEach((ch, i) => { for (const s of STROKES[ch]) for (let k = 0; k + 3 < s.length; k += 2) {
    const [ax, ay, bx, by] = [t + i * 3 * u + s[k] * u, y + s[k + 1] * u, t + i * 3 * u + s[k + 2] * u, y + s[k + 3] * u], l = Math.hypot(bx - ax, by - ay), c = ((bx - ax) / l) * r, d = ((by - ay) / l) * r;
    const q = [[ax - c + d, ay - d - c], [bx + c + d, by + d - c], [bx + c - d, by + d + c], [ax - c - d, ay - d + c]], P = (v, o) => w.P(v[0], v[1], o), O = w.P(0, 0, 0);
    f.fine.quad(WHITE, ...q.map((v) => P(v, D)), w.N);
    q.forEach((v, j) => { const o = q[(j + 1) % 4], n = w.P(o[1] - v[1], v[0] - o[0], 0).map((x, m) => x - O[m]); f.fine.quad(PIPE, P(v, 0.04), P(o, 0.04), P(o, D), P(v, D), n); });
  } });
}

/** Railing of thin bars that lean each its own way, along [x, z] points at height y. */
function railing(f, line, y, step = 0.14) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t, h) => [a[0] + ((b[0] - a[0]) * t) / l, y + h, a[1] + ((b[1] - a[1]) * t) / l];
    f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l, l, y + 1.04, y + 1.08, 0.025, RAIL);
    for (let t = 0.06, k = 0; t < l; t += step, k++) { const s = Math.max(0.02, Math.min(l - 0.02, t + (hash01(k * 7.3 + i * 31) - 0.5) * 0.26)); rod(f.fine, at(t, 0.02), at(s, 1.05), 0.011, RAIL); }
  }
}

/** Trough of red geraniums that hangs on the inside of the railing. (x, z) = its middle, `along` = 'x' or 'z'. */
function geraniums(p, f, x, y, z, along, seed) {
  const l = 1.25, [w, d] = along === 'x' ? [l, 0.24] : [0.24, l];
  p.box(w, 0.2, d, TROUGH, x, y + 0.72, z);
  for (let k = 0; k < 3; k++) {
    const o = (k - 1) * 0.4, c = [x + (along === 'x' ? o : 0), y + 0.8, z + (along === 'x' ? 0 : o)], tall = 0.24 + 0.12 * hash01(seed + k);
    leaves(f, 26, c, tall, () => 0.2, 0.13, LEAF, seed + k * 11); leaves(f, 38, [c[0], c[1] + tall * 0.7, c[2]], 0.16, () => 0.22, 0.07, REDS, seed + k * 17);
  }
  leaves(f, 14, [x, y + 0.45, z], 0.35, () => 0.2, 0.09, TRAIL, seed + 5);
}

/** Round table with chairs around it, dark unless other colours are given. */
function seats(p, f, x, y, z, seed, hexes = [IRON]) {
  p.cyl(0.36, 0.36, 0.03, 10, IRON, x, y + 0.74, z); p.cyl(0.03, 0.03, 0.72, 5, IRON, x, y + 0.37, z); p.cyl(0.2, 0.22, 0.03, 8, IRON, x, y + 0.02, z);
  for (let k = 0; k < 3; k++) {
    const a = chairTurn(seed, k), c = Math.cos(a), s = Math.sin(a), at = (r, o, h) => [x + c * r - s * o, y + h, z + s * r + c * o], q = 0.21, hex = hexes[k % hexes.length];
    for (const [d, e] of [[UP, 0], [DOWN, -0.02]]) f.quad(hex, at(0.42, -q, 0.45 + e), at(0.42, q, 0.45 + e), at(0.84, q, 0.45 + e), at(0.84, -q, 0.45 + e), d);
    for (const g of [1, -1]) f.quad(hex, at(0.84, -q, 0.6), at(0.84, q, 0.6), at(0.9, q, 0.86), at(0.9, -q, 0.86), [c * g, 0, s * g]);
    for (const [r, o] of [[0.44, -q], [0.44, q], [0.84, -q], [0.84, q]]) rod(f.fine, at(r, o, 0), at(r, o, r > 0.5 ? 0.86 : 0.45), 0.012, hex);
  }
}

function hall(p, f) {
  const E = edges(BASE), ground = (x, z) => p.ground(x, z);
  // Street level
  E.forEach((e, i) => {
    const w = onWall(f, e, 0, 1201 + i), L = w.len, coping = () => w.box(COPING, 0, L, T1 - 0.02, T1 + 0.1, -0.4, 0.05);
    if (i < 7 && i !== 6) coping();
    if (i === 0 || i === 1) { // the two corners towards the crossing: large shop windows between piers
      const cols = w.cols(3, 3.05); w.quad(BRICK, 0, L, -1.5, 0.05);
      w.grid(BRICK, 0.05, T1, cols, [[0.06, HEAD]], (t0, t1, y0, y1, c) => shop(w, t0, t1, y1, c === 1 && i ? 2 : 1, { sill: 0.45 }));
    } else if (i === 2) { // mouth of the arcade
      w.quad(BRICK, 0, L, HEAD, T1); w.quad(BRICK, L - 0.75, L, -1.5, HEAD);
    } else if (i === 3) { // the arcade: one wide opening, then narrower ones
      const piers = [[0, 0.75], [6.1, 7], [8.9, 9.8], [11.6, 12.4], [L - 0.75, L]];
      w.quad(BRICK, 0, L, HEAD, T1);
      for (const [a, b] of piers) w.box(BRICK, a, b, -1.5, HEAD, -0.75, 0);
      for (const [a, b] of piers) f.quad(BRICK, w.P(a, -1.5, -0.75), w.P(b, -1.5, -0.75), w.P(b, HEAD, -0.75), w.P(a, HEAD, -0.75), [0, 0, -1]);
      w.ledge(BRICK, 0, L, HEAD, -0.75, 0, DOWN); f.quad(BRICK, w.P(0, HEAD, -0.75), w.P(L, HEAD, -0.75), w.P(L, 4.1, -0.75), w.P(0, 4.1, -0.75), [0, 0, -1]);
      f.quad(SOFFIT, [A0, 4.1, -0.3], [A1, 4.1, -0.3], [A1, 4.1, OUT - 0.7], [A0, 4.1, OUT - 0.7], DOWN);
      f.quad(STONE, [A0, 0.03, 0], [A1, 0.03, 0], [A1, 0.03, OUT], [A0, 0.03, OUT], UP);
      for (const x of [15, 19.4, 22, 25]) p.box(0.7, 0.04, 0.18, WHITE, x, 4.07, 0.85);
    } else if (i === 4) { w.quad(BRICK, 0, L, HEAD, T1); w.quad(BRICK, 0, 0.75, -1.5, HEAD); } else {
      const y = i === 5 ? 0 : Math.max(0, ...[0.1, 0.5, 0.9].map((q) => ground(e.a[0] + (e.b[0] - e.a[0]) * q + e.n[0], e.a[1] + (e.b[1] - e.a[1]) * q + e.n[1])));
      const n = Math.max(1, Math.round(L / 4.2)), cols = i > 7 ? [] : w.cols(n, i === 7 ? 2.4 : 2.6);
      w.quad(BRICK, 0, L, -1.5, y + 0.05);
      w.grid(BRICK, y + 0.05, T1, cols, [[y + 0.5, HEAD + 0.1]], (t0, t1, y0, y1, c) => {
        if (i === 7 && c === n - 2) { w.box(FRAME, t0, t1, -1.5, y1, -0.3, -0.12); for (let q = 0; q < 9; q++) w.quad(IRON, t0, t1, y0 + q * 0.34, y0 + q * 0.34 + 0.03, -0.11); return; } // goods door
        w.pane(t0, t1, y0, y1, { depth: 0.24, n: 2, reveal: BRICK, frame: FRAME, lit: 0.8, blinds: 0.1, bar: 0.07 });
      });
    }
  });
  { // shop fronts inside the arcade, on the line of the wall beside it
    const w = onWall(f, { a: [A0, 0], b: [A1, 0], len: A1 - A0, n: [0, 1] }, 0, 1219), bays = [[0.5, 3.3, 0], [3.5, 5.3, 1], [5.5, 8, 0], [8.8, 11.4, 0], [11.6, 13.2, 1]];
    let t = 0; for (const [a, b, door] of bays) { w.quad(INSIDE, t, a, -1.5, 4.1); w.quad(INSIDE, a, b, 3.4, 4.1); shop(w, a, b, 3.4, 2, { door: !!door, dark: true }); t = b; } w.quad(INSIDE, t, w.len, -1.5, 4.1);
  }
  p.prism(p.grow(BASE, -0.06), T1 - 0.3, T1, SOFFIT, DECK);
  // Upper floor, four metres behind the edge but for a block at the north end
  edges(UPPER).forEach((e, i) => {
    const w = onWall(f, e, 0, 1231 + i), L = w.len, back = i > 5, n = [5, 7, 1, 2, 0, 1, 6, 8][i], wide = [2.25, 1.95, 2.6, 1.9, 0, 2, 1.7, 1.7][i];
    w.grid(BRICK, T1, T2, n ? w.cols(n, wide) : [], n ? [[T1 + (back ? 1 : 0.12), T1 + 2.75]] : [], (t0, t1, y0, y1, c) => {
      if (i === 2 || i === 3 || (i === 1 && c % 4 === 3)) w.pane(t0, t1, y0, y1, { depth: 0.26, n: 2, rails: [T1 + 2.2], reveal: BRICK, frame: FRAME, lit: 1, blinds: 0, bar: 0.08 });
      else shade(w, t0, t1, y0, y1, c * 5 + i * 13, { down: back ? 0.3 : 0.6 });
    });
    if (i === 1) letters(f, w, 'SALUHALL', 0.7, 7.55, 0.92);
  });
  flatRoof(p, f, UPPER, T2, { up: 0.35, coping: COPING, inside: BRICK, busy: 0.6, taken: p.grow(TOP, 1.6).flat() });
  // Top floor
  edges(TOP).forEach((e, i) => {
    const w = onWall(f, e, 0, 1251 + i), n = [4, 4, 6, 4][i] + (i === 0 ? 2 : 0), wide = i % 2 ? 2.35 : 2.2;
    w.grid(BRICK, T2 - 0.4, T3, w.cols(n, wide), [[T2 + 0.35, T2 + 2.7]], (t0, t1, y0, y1, c) => shade(w, t0, t1, y0, y1, c * 3 + i * 7 + 2, { down: 0.8 }));
  });
  flatRoof(p, f, TOP, T3, { up: 0.35, coping: COPING, inside: BRICK, busy: 0.9 });
  const east = edges(UPPER)[1], top = edges(TOP)[2], low = E[1];
  for (const t of [7.9, 13.6]) f.drain(east, t, T1, T2 - 0.1, { out: 0.08, hex: PIPE });
  for (const t of [6.05, 12.1]) f.drain(top, t, T2, T3 - 0.1, { out: 0.08, hex: PIPE });
  f.drain(low, 8.3, 0, T1 - 0.1, { out: 0.08, hex: PIPE });
  { // paving up to the wall south of the arcade, where the map has a strip of lawn
    const g = (x, z) => [x, ground(x, z) + 0.04, z]; for (let x = 0; x < A0 - 0.1; x += A0 / 4) f.quad(STONE, g(x, 0), g(x + A0 / 4, 0), g(x + A0 / 4, OUT + 1.2), g(x, OUT + 1.2), UP); f.quad(STONE, g(A0, OUT), g(A0 + 2.4, OUT), g(A0 + 2.4, OUT + 1.2), g(A0, OUT + 1.2), UP);
    p.bare([-0.3, 0], [A0 + 2.4, 0], [A0 + 2.4, OUT + 1.2], [-0.3, OUT + 1.2]);
  }
  // On the terrace
  const y = T1 + 0.1, r = 0.16;
  railing(f, [[2.4, -12.45], [r, -12.45], [r, -r], [A0 + r, -r], [A0 + r, OUT - r], [A1 - r, OUT - r], [A1 - r, 1.15]], y);
  for (let x = 1.4, k = 0; x < A0 - 1; x += 1.9, k++) geraniums(p, f, x, y, -0.36, 'x', 40 + k * 7);
  for (let x = A0 + 1.3, k = 0; x < A1 - 0.7; x += 1.75, k++) geraniums(p, f, x, y, OUT - 0.36, 'x', 140 + k * 7);
  for (let z = -11.2, k = 0; z < -1; z += 2.6, k++) geraniums(p, f, 0.36, y, z, 'z', 240 + k * 7);
  for (const [x, z, turn] of TERRACE) seats(p, f, x, TERRACE_FLOOR, z, turn);
  for (const [x, z] of [[A0 + 0.75, -0.75], [21, -3.2]]) { p.box(0.5, 1, 0.5, TROUGH, x, T1 + 0.5, z); shrub(f, [x, T1 + 1, z], 0.8, 0.3, 0, x); }
  // On the square in front of the arcade: conifers in white pots, herbs in wooden crates, boards with today's dishes
  for (const [x, z, s] of POTS) { const g = ground(x, z); p.cyl(s * 0.8, s * 0.55, s * 1.2, 12, WHITE, x, g + s * 0.6, z); shrub(f, [x, g + s * 1.15, z], 1.1 + s * 0.5, s, 0, x * 7); }
  for (const [x0, x1, z0, z1] of CRATES) { const g = ground(x0, z1), m = [(x0 + x1) / 2, (z0 + z1) / 2]; p.block(x0, x1, g - 0.2, g + 0.5, z0, z1, paint('#a98559', 'wood')); for (const o of [-0.25, 0.25]) shrub(f, [m[0] + o, g + 0.5, m[1]], 0.6, 0.36, 2, m[0] + o); }
  STALLS.forEach(([x, z, w, sells], i) => stall(p, f, x, z, { w, sells, seed: 11 + i * 37 }));
  for (const [x, z] of SHADES) parasol(p, f, x, z);
  for (const [x, z, turn] of TABLES) seats(p, f, x, ground(x, z), z, turn);
  for (const [x, z] of TUBS) tub(p, f, x, z, 0.6, x * 3);
  for (const [i, [x, z, turn]] of CORNER_TABLES.entries()) seats(p, f, x, ground(x, z), z, turn, [CHAIRS[i % 3], CHAIRS[(i * 2 + 1) % 3]]);
  for (const [i, [a, b, tall]] of TROUGHS.entries()) trough(p, f, a, b, tall, 61 + i * 29);
  for (const [a, b] of NETS) net(p, f, a, b);
  for (const [x, z] of SHUT) shutParasol(p, f, x, z, x + z);
  bulbs(p, f, POLES); trolley(p, f, ...TROLLEY);
  board(f, ground, 9.6, 1.7, 0.5, REDS[1]); board(f, ground, 13.4, 3.6, -0.3, FRAME); board(f, ground, 21.9, 3.5, 0.2, WHITE);
}

/** Folding board with a chalked panel on both sides and no readable word. */
function board(f, ground, x, z, turn, hex) {
  const g = ground(x, z), c = Math.cos(turn), s = Math.sin(turn);
  for (const k of [1, -1]) {
    const P = (u, y, d = 0) => { const o = k * (0.3 * (1 - y / 1.1) + d); return [x + c * u + s * o, g + y, z - s * u + c * o]; }, N = [s * k, 0.27, c * k], q = (h, u0, u1, y0, y1, d) => f.fine.quad(h, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), N);
    f.quad(hex, P(-0.33, 0.06), P(0.33, 0.06), P(0.33, 1.1), P(-0.33, 1.1), N); f.fine.quad(hex, P(-0.33, 0.06, -0.02), P(0.33, 0.06, -0.02), P(0.33, 1.1, -0.02), P(-0.33, 1.1, -0.02), N.map((v) => -v));
    q(IRON, -0.27, 0.27, 0.2, 1.02, 0.012); for (let i = 0; i < 5; i++) q(i ? WHITE : TRAIL[0], -0.2, -0.02 + 0.2 * hash01(i + x * 3 + k), 0.86 - i * 0.13, 0.9 - i * 0.13, 0.018);
  }
}

// ---- The house behind the hall
const LONG = 34.9, DEEP = 12.06, FIRST = 4.3, STOREY = 3, ROOF = 22.7;

/** Six floors of windows in two sizes over a floor of shops; the brick changes tone in upright fields between the windows. */
function house(p, f) {
  const S = rect(0, LONG, -DEEP, 0), unit = [[1.55, 2.4], [3.3, 3.75], [5.3, 6.75], [8.05, 9.2]];
  edges(S).forEach((e, i) => {
    const w = onWall(f, e, 0, 1301 + i), L = w.len, rows = Array.from({ length: 6 }, (_, k) => [FIRST + k * STOREY + 0.95, FIRST + k * STOREY + 2.42]);
    const short = i % 2 === 1, south = i === 3, to = south ? L - 2.6 : L; // edges: 0 west side, 1 north, 2 east, 3 south, seen from t = 0 in the east
    w.quad(BRICK, 0, L, -1.5, 0.3); w.quad(DUSK, 0, L, FIRST - 0.12, FIRST, 0.03);
    let cols;
    if (short) cols = unit.map(([a, b]) => (south ? [to - b, to - a] : [a, b])).sort((a, b) => a[0] - b[0]);
    else { const s = L / 3; cols = [0, 1, 2].flatMap((k) => unit.map(([a, b]) => [k * s + (a * s) / 10.2, k * s + (a * s) / 10.2 + b - a])); }
    w.grid(BRICK, FIRST, ROOF, cols, rows, (t0, t1, y0, y1, c, r) => {
      const wide = t1 - t0, loggia = i === 0 && c % 4 === 2;
      if (loggia) { w.pane(t0, t1, y0, y1, { depth: 0.2, n: 2, reveal: BRICK, frame: FRAME, lit: 0.7 }); return; }
      w.pane(t0, t1, y0, y1, { depth: 0.2, n: wide > 1.3 ? 2 : 1, reveal: BRICK, frame: FRAME, lit: 0.6, blinds: 0.25, bar: 0.07, widths: wide > 1.3 ? [2, 1] : null }); w.box(FRAME, t0 - 0.03, t1 + 0.03, y0 - 0.05, y0, 0, 0.05);
    }, 0, to);
    if (south) { // the stairs: a slit of glass from top to bottom, and a strip of wall set back beside it
      const D = -0.45; w.quad(PALE, to + 0.55, L, FIRST, ROOF - 0.5, D); w.pane(to, to + 0.55, FIRST, ROOF - 0.5, { d: D + 0.03, depth: 0.03, rails: Array.from({ length: 7 }, (_, k) => FIRST + k * STOREY + 0.2), frame: FRAME, lit: 0.6, blinds: 0, bar: 0.06 }); w.quad(BRICK, to, L, ROOF - 0.5, ROOF);
      f.quad(BRICK, w.P(to, FIRST, 0), w.P(to, FIRST, D), w.P(to, ROOF - 0.5, D), w.P(to, ROOF - 0.5, 0), [0, 0, -1]); w.ledge(COPING, to, L, FIRST, D, 0); w.ledge(BRICK, to, L, ROOF - 0.5, D, 0, DOWN);
    }
    // Ground floor: glass between piers, which shops.js covers where it has a shop
    const n = Math.max(2, Math.round(L / 4.4));
    w.grid(BRICK, 0.3, FIRST - 0.12, w.cols(n, 3.3), [[0.45, 3.4]], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { depth: 0.2, n: 3, rails: [2.5], reveal: BRICK, frame: FRAME, lit: 0.9, blinds: 0, bar: 0.08 }));
    // Fields of paler and darker brick
    const gaps = []; let t = 0.12; for (const [a, b] of cols) { if (a - t > 0.5) gaps.push([t + 0.06, a - 0.06]); t = b; } if (to - t > 0.5) gaps.push([t + 0.06, to - 0.12]);
    rows.forEach(([y0], r) => gaps.forEach(([a, b], g) => { const h = hash01(r * 17 + g * 5 + i * 41); if (h < 0.72) w.quad(h < 0.36 ? PALE : DUSK, a, b, y0 - 0.15 - 1.4 * hash01(h * 99), y0 + 1.5, 0.006); }));
    if (i === 0) for (let k = 0; k < 3; k++) for (let r = 0; r < 6; r++) { // balconies towards the yard
      const [a, b] = cols[k * 4 + 2], y = FIRST + r * STOREY; w.box(COPING, a - 0.8, b + 0.8, y + 0.02, y + 0.2, 0, 1.5); w.pane(a - 0.02, a + 0.85, y + 0.2, y + 2.42, { d: 0.04, depth: 0.03, frame: FRAME, lit: 0.6, bar: 0.08 });
      const q = [w.P(a - 0.75, 0, 0), w.P(a - 0.75, 0, 1.45), w.P(b + 0.75, 0, 1.45), w.P(b + 0.75, 0, 0)].map((v) => [v[0], v[2]]); railing(f, q, y + 0.2, 0.2);
    }
  });
  flatRoof(p, f, S, ROOF + 0.02, { up: 0.4, coping: COPING, inside: BRICK, busy: 0.8 });
  for (const t of [11.6, 23.2]) f.drain(edges(S)[2], t, 0, ROOF - 0.1, { out: 0.08, hex: PIPE });
}

export default [
  { name: 'Market hall, Vågmästareplatsen', at: [-1322, -1541], origin: ORIGIN, heading: HEADING, door: [14, 3], gates: false, fine: true, solids: [...POTS.map(([x, z, s]) => rect(x - s * 0.7, x + s * 0.7, z - s * 0.7, z + s * 0.7)), ...CRATES.map((c) => rect(...c)), ...STALLS.map(([x, z, w]) => rect(x - w, x + w, z - 1.1, z + 1.1)), ...SHADES.map(([x, z]) => rect(x - 1.6, x + 1.6, z - 0.8, z + 0.8)), ...TUBS.map(([x, z]) => rect(x - 0.6, x + 0.6, z - 0.28, z + 0.28)), rect(...CORNER), rect(TROLLEY[0] - 1, TROLLEY[0] + 1, TROLLEY[1] - 0.42, TROLLEY[1] + 0.42)], build: hall },
  { name: 'Brick house behind the market hall', at: [-1304.5, -1583], origin: [-1299.2, -1565.8], heading: 87.54, door: [1, 2], keep: 227, gates: false, fine: true, build: house },
];
