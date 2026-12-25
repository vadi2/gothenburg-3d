// The car park between Navet and the hotel at Lindholmen's dock: open floors behind weathered boards, a slit all round at every floor,
// a planted roof that falls to the east, and a lower corner under a roof of its own towards the square.
// Outline and heights from the city's base map; the south side and the roof read off the aerial photo of 2025, which shows no other wall: the other three are drawn like it,
// and the way in (where the lane from the west reaches the house) and the glass of the low corner are guesses.
import { paint } from '../../core/landmark-kit.js';
import { along, DOWN, field, ledge, range, UP } from './boards.js';
import { edges, UNLIT } from './facade.js';

const BOARDS = ['#8b8075', '#847a6f', '#91867a'].map((c) => paint(c, 0)), GAP = paint('#5e5146', 0), DEEP = paint('#34363a', 0), FLOOR = paint('#85847f', 0);
const EDGE = paint('#dcdbd4', 0), FRAME = paint('#e3e4df', 0), CORNER = paint('#8d959b', 0), FOOT = paint('#8a8983', 'step');
const TURF = ['#69613e', '#6d633f', '#66603c', '#70633f', '#68633e'].map((c) => paint(c, 0));
const E = -1617, N = 85, STOREY = 2.9, SLIT = 0.8, IN = 0.35;
const at = ([e, n]) => [e - E, N - n];
const MAIN = [[-1617.3, 40.8], [-1581.3, 56.5], [-1616.9, 138.5], [-1645.7, 107.5]].map(at), TOPS = [14.1, 12.4, 12.5, 14.1];
const LOW = [[-1635, 82.4], [-1645.7, 107.5], [-1653, 99.6]].map(at), LOW_TOPS = [4.9, 4.9, 3.6];
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);

export default [
  { name: "Lindholmen's car park", at: [-1620.7, -77.9], origin: [E, -N], heading: 0, door: [-14, 24], gates: false, solids: [MAIN, LOW], fine: true, build },
];

function build(p, f) {
  const inner = p.grow(MAIN, -IN), walls = edges(MAIN);
  walls.forEach((e, i) => {
    const P = along(e), top = (t) => TOPS[i] + ((TOPS[(i + 1) % 4] - TOPS[i]) * t) / e.len;
    // On the south side one bay is left open and braced in white; on the west side the lane runs in under the first floor.
    const gaps = i === 0 ? [[e.len * 0.43, e.len * 0.54, 0, 20]] : i === 3 ? [[e.len - 19, e.len - 12.5, 0, 2.9]] : [];
    for (const [k, y0] of range(5).map((n) => [n, n ? n * STOREY - STOREY + 2 : 0.3])) {
      const y1 = (t) => (k === 4 ? top(t) - 1 : y0 + STOREY - SLIT - (k ? 0 : 1.2));
      let runs = [[0, e.len]];
      for (const [a, b, low, high] of gaps) if (y0 < high && y1(0) > low) runs = runs.flatMap(([s, t]) => [[s, a], [b, t]]);
      for (const [s, t] of runs) screen(f, P, s, t, y0, y1, i + k, [s ? null : inner[i], t < e.len ? null : inner[(i + 1) % 4]]);
    }
    for (const [a, b, , high] of gaps) if (high > 14) brace(f, P, a, b, top); else {
      ledge(f, P, FRAME, a - 0.25, a + 0.03, 0, 2, 0.08, -IN); ledge(f, P, FRAME, b - 0.03, b + 0.25, 0, 2, 0.08, -IN);
    }
    const n = Math.round(e.len / 7.6);
    for (let j = 1; j < n; j++) {
      const t = (e.len * j) / n, open = gaps.find(([a, b]) => t > a - 0.3 && t < b + 0.3);
      if (!open || open[3] < 14) ledge(f, P, FLOOR, t - 0.15, t + 0.15, open ? 2 : 0, top(t) - 0.3, -0.12, -IN);
    }
    const a = inner[i], b = inner[(i + 1) % 4];
    f.quad(DEEP, [a[0], -0.3, a[1]], [b[0], -0.3, b[1]], [b[0], top(e.len) - 0.2, b[1]], [a[0], top(0) - 0.2, a[1]], P.n);
  });
  f.band(inner, -0.4, 0.3, IN + 0.04, FOOT);
  roof(p, f, MAIN, TOPS, 0.45, 9);

  // The low corner: glass between posts under boards, planted on top. Its long side against the house stays out of sight.
  edges(LOW).forEach((e, i) => {
    if (i === 0) return;
    const P = along(e), h = [LOW_TOPS[i], LOW_TOPS[(i + 1) % 3]], n = Math.round(e.len / 2.6);
    field(f, P, UNLIT, 0, e.len, 0.3, 2.6); field(f, P, FOOT, 0, e.len, -0.4, 0.3, 0.02);
    f.quad(BOARDS[0], P(0, 2.6), P(e.len, 2.6), P(e.len, h[1]), P(0, h[0]), P.n);
    for (let j = 0; j <= n; j++) ledge(f, P, CORNER, Math.max(0, (e.len * j) / n - 0.05), Math.min(e.len, (e.len * j) / n + 0.05), 0.3, 2.6, 0.06);
  });
  roof(p, f, LOW, LOW_TOPS, 0.3, 3);

  // The head of the stairs in the south-west corner, and three hatches.
  const [x, z] = at([-1618.2, 48.8]);
  box(f, x, z, 1.7, 13, 15, CORNER, 0.4);
  for (const [e, n, y] of [[-1618.2, 134.6, 12.6], [-1634.2, 118.3, 13.3], [-1599.6, 87.4, 13]]) box(f, ...at([e, n]), 0.65, y - 0.4, y + 0.35, EDGE, 0.4);
}

/** Boards from s to t along the wall, up to a height that may change along it, with the seams between them. `mitre`: the inner corners where it reaches the end of the wall. */
function screen(f, P, s, t, y0, y1, seed, mitre) {
  const n = Math.max(1, Math.round((t - s) / 2.4));
  for (let i = 0; i < n; i++) {
    const a = s + ((t - s) * i) / n, b = s + ((t - s) * (i + 1)) / n;
    f.quad(BOARDS[(i * 7 + seed * 3) % 3], P(a, y0), P(b, y0), P(b, y1(b)), P(a, y1(a)), P.n);
  }
  const back = (q, y) => { const c = mitre[q === s ? 0 : 1]; return c ? [c[0], y, c[1]] : P(q, y, -IN); };
  f.quad(BOARDS[0], P(s, y1(s)), P(t, y1(t)), back(t, y1(t)), back(s, y1(s)), UP);
  f.quad(GAP, P(s, y0), P(t, y0), back(t, y0), back(s, y0), DOWN);
  for (const [q, sign, c] of [[s, -1, mitre[0]], [t, 1, mitre[1]]]) if (!c) f.quad(BOARDS[1], P(q, y0), P(q, y0, -IN), P(q, y1(q), -IN), P(q, y1(q)), P.u.map((c) => c * sign));
  const low = Math.min(y1(s), y1(t));
  for (let y = y0 + 0.24; y < low - 0.1; y += 0.24) field(f.fine, P, GAP, s, t, y - 0.014, y + 0.014, 0.004);
}

/** The open bay: a white cross at every floor between white posts. */
function brace(f, P, a, b, top) {
  for (const t of [a, b]) ledge(f, P, FRAME, t - 0.16, t + 0.16, 0, top(t) - 0.3, 0.06, -IN);
  for (let k = 1; k < 5; k++) {
    const y = k * STOREY - 0.2, y0 = y - STOREY + 0.3;
    ledge(f, P, FRAME, a + 0.16, b - 0.16, y, y + 0.3, 0, -IN);
    for (const [s, t] of [[a + 0.16, b - 0.16], [b - 0.16, a + 0.16]]) f.quad(FRAME, P(s, y0, -0.1), P(s, y0 + 0.22, -0.1), P(t, y, -0.1), P(t, y - 0.22, -0.1), P.n);
  }
}

/** Sedum in patches of green, brown and red inside a pale edge. */
function roof(p, f, ring, tops, over, step) {
  const lip = p.grow(ring, over), n = ring.length, corner = (i) => [lip[i % n][0], tops[i % n], lip[i % n][1]], low = (q) => [q[0], q[1] - 0.28, q[2]];
  edges(lip).forEach((e, i) => {
    const a = corner(i), b = corner(i + 1), wa = ring[i], wb = ring[(i + 1) % n];
    f.quad(EDGE, low(a), low(b), b, a, [e.n[0], 0, e.n[1]]);
    f.quad(EDGE, low(a), low(b), [wb[0], b[1] - 0.28, wb[1]], [wa[0], a[1] - 0.28, wa[1]], DOWN);
  });
  // Rows from the first side to the one across from it; a triangle's rows shrink to a point.
  const [A, B, C, D] = [0, 1, 2, n === 4 ? 3 : 2].map((i) => corner(i)), rows = step * 2, spot = (i, j) => {
    const u = i / step, v = j / rows, sway = (k) => (i % step && j % rows ? 0.3 * Math.sin(i * 12.9 + j * 4.7 + k) : 0) / step;
    return mix(mix(A, B, u + sway(0)), mix(D, C, u + sway(0)), v + sway(2) / 2);
  };
  for (let i = 0; i < step; i++) for (let j = 0; j < rows; j++) {
    const patch = Math.round(2 + 1.6 * Math.sin(i * 1.9 + j * 0.35) + 0.9 * Math.sin(i * 5.3 + j * 2.1));
    f.quad(TURF[Math.max(0, Math.min(4, patch))], spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1), UP);
  }
}

function box(f, x, z, r, y0, y1, hex, turn) {
  const c = Math.cos(turn) * r, s = Math.sin(turn) * r, ring = [[x - c - s, z + s - c], [x + c - s, z - s - c], [x + c + s, z - s + c], [x - c + s, z + s + c]];
  f.walls(ring, y0, y1, hex); f.quad(hex, ...ring.map(([a, b]) => [a, y1, b]), UP);
}
