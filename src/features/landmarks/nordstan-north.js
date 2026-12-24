// Nordstan's front to the north, on Kanaltorgsgatan, opened in December 2026: a gallery of green copper, granite and tall windows in front
// of the car park, with a stepped portal where the indoor street comes out. Read off the developer's pictures and a photo of its frame on
// the building site: rhythm, heights, colours. Guesses: how far it stands out (4 m) and what the reliefs show (gables of the old town).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT } from './facade.js';
import { onWall, SHOP } from './on-wall.js';

const flat = (hex) => paint(hex, 0), metal = (hex) => paint(hex, 'copper');
const GREEN = metal('#626b64'), COVE = metal('#727d6f'), DEEP = flat('#363f3a'), SEAMS = flat('#465049'), RED = flat('#744a3d'), RELIEF = metal('#83574a'), RAISED = flat('#8f6350'), GRANITE = paint('#a7a6a1', 'step'), CEILING = flat('#83443a'), IRON = flat('#3a3432');
const UP = [0, 1, 0], DOWN = [0, -1, 0], DEPTH = 4, HIGH = 9.2, HALF = 4.85;

/** Dark metal slats over the decks of the car park; `w` = its wall from onWall(), a bay is `s` wide. */
export function slats(w, s, y0, y1) {
  const BACK = flat('#383a38'), SLAT = flat('#6d6e6a'), POST = flat('#8c8d89');
  w.quad(BACK, 0, w.len, y0, y1, 0.32);
  for (let y = y0 + 0.1; y < y1 - 0.1; y += 0.25) w.quad(SLAT, 0, w.len, y, y + 0.13, 0.36);
  for (let y = y0; y <= y1; y += (y1 - y0) / 3) w.box(POST, 0, w.len, y - 0.05, y + 0.05, 0.3, 0.42, false);
  for (let t = s; t < w.len - 1; t += s) w.box(POST, t - 0.07, t + 0.07, y0, y1, 0.3, 0.5);
}

/** `a`, `b` = ends of the back line, `gate` = where the indoor street crosses it, all in the site's metres; `ground(x, z)`. */
export function northFront(f, a, b, gate, ground) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]], g = ground(gate[0] + n[0] * 6, gate[1] + n[1] * 6);
  const out = ([x, z]) => [x + n[0] * DEPTH, z + n[1] * DEPTH], c = (gate[0] - a[0]) * u[0] + (gate[1] - a[1]) * u[1];
  const w = onWall(f, { a: out(a), b: out(b), len, n }, g, 401), { P, N } = w;
  const slope = (hex, t0, t1, y0, d0, y1, d1, dir = [N[0], 1, N[2]]) => f.quad(hex, P(t0, y0, d0), P(t1, y0, d0), P(t1, y1, d1), P(t0, y1, d1), dir);
  const side = (hex, t, s, pts) => { for (let i = 1; i + 1 < pts.length; i++) f.tri(hex, P(t, ...pts[0]), P(t, ...pts[i]), P(t, ...pts[i + 1]), [u[0] * s, 0, u[1] * s]); };

  /** One bay from t0 to t1 with half a pillar at each end. */
  const bay = (t0, t1, k) => {
    const p = 0.55, l = t0 + p, r = t1 - p, back = -0.75, m = [l, l + (r - l) * 0.27, l + (r - l) * 0.73, r];
    for (const [x0, x1, s] of [[t0, l, 1], [r, t1, -1]]) {
      const e = s > 0 ? x1 : x0;
      w.quad(GREEN, x0, x1, 1.85, 7.75); w.quad(GRANITE, x0, x1, -1.5, 1.85, 0.04); w.ledge(GRANITE, x0, x1, 1.85, 0, 0.04);
      f.quad(GREEN, P(e, 1.85, 0), P(e, 1.85, back), P(e, 7.75, back), P(e, 7.75, 0), [u[0] * s, 0, u[1] * s]); f.quad(GRANITE, P(e, -1.5, 0.04), P(e, -1.5, back), P(e, 1.85, back), P(e, 1.85, 0.04), [u[0] * s, 0, u[1] * s]);
      w.quad(SEAMS, s > 0 ? e - 0.16 : e + 0.13, s > 0 ? e - 0.13 : e + 0.16, 1.85, 7.75, 0.012); w.quad(SEAMS, x0, x1, 4.78, 4.81, 0.012);
    }
    w.quad(GRANITE, l, r, -1.5, 0.6, back + 0.12); w.ledge(GRANITE, l, r, 0.6, back, back + 0.12);
    // Glass above and below the band of copper reliefs.
    for (let i = 0; i < 3; i++) for (const [y0, y1] of [[0.6, 3.75], [4.65, 7.05]]) w.quad(SHOP, m[i], m[i + 1], y0, y1, back);
    w.quad(RELIEF, l, r, 3.75, 4.65, back + 0.05);
    for (let i = 0, q = Math.round((r - l) / 0.3), s = (r - l) / q; i < q; i++) { // gables in a row
      const h = 0.25 + 0.4 * hash01(k * 37 + i * 11), x = l + s * i + 0.03, x1 = x + s - 0.06, d = back + 0.09, y = 3.83;
      f.quad(RAISED, P(x, y, d), P(x1, y, d), P(x1, y + h * 0.6, d), P(x, y + h * 0.6, d), N); f.tri(RAISED, P(x, y + h * 0.6, d), P(x1, y + h * 0.6, d), P((x + x1) / 2, y + h + 0.05, d), N); w.quad(RELIEF, x + 0.07, x + 0.12, y + 0.06, y + 0.2, d + 0.01);
    }
    for (const t of m) w.box(RED, Math.max(l, t - 0.035), Math.min(r, t + 0.035), 0.6, 7.05, back, back + 0.12);
    for (const y of [0.63, 3.75, 4.65, 7.02]) w.box(RED, l, r, y - 0.035, y + 0.035, back, back + 0.12, false);
    // The cove over the window, from the glass out to the front.
    let y = 7.05, d = back; for (let i = 1; i <= 5; i++) { const q = (i / 5) * (Math.PI / 2), y1 = 7.05 + Math.sin(q) * 0.7, d1 = back * Math.cos(q); slope(COVE, l, r, y, d, y1, d1, [N[0], -1, N[2]]); y = y1; d = d1; }
    // Lamp on the pillar: two half cones, back to back.
    for (const s of [-1, 1]) { const H = (y, r) => [P(t1 - r, y, 0.02), P(t1 - r * 0.6, y, r + 0.02), P(t1 + r * 0.6, y, r + 0.02), P(t1 + r, y, 0.02)], A = H(3.55, 0.05), B = H(3.55 + s * 0.3, 0.11); for (let i = 0; i < 3; i++) f.quad(IRON, A[i], A[i + 1], B[i + 1], B[i], [N[0] + (i - 1) * u[0], 0, N[2] + (i - 1) * u[1]]); f.quad(LIT, ...B, [0, s, 0]); }
  };
  /** The gallery between two points: bays, a frieze with teeth and a seamed roof that leans on the car park. */
  const gallery = (t0, t1, seed) => {
    const k = Math.round((t1 - t0) / 4.9), s = (t1 - t0) / k; for (let i = 0; i < k; i++) bay(t0 + s * i, t0 + s * (i + 1), seed + i);
    w.box(GREEN, t0, t1, 7.75, 8, 0, 0.1); w.quad(DEEP, t0, t1, 8, 8.9, -0.22); w.ledge(GREEN, t0, t1, 8, -0.22, 0, UP);
    for (let i = 0, q = Math.round((t1 - t0) / 0.49), v = (t1 - t0) / q; i < q; i++) { // each tooth leans to one side
      const x = t0 + v * i; f.quad(COVE, P(x, 8, -0.22), P(x + v * 0.6, 8, 0.04), P(x + v * 0.6, 8.9, 0.04), P(x, 8.9, -0.22), [N[0] - u[0], 0, N[2] - u[1]]); f.quad(DEEP, P(x + v * 0.6, 8, 0.04), P(x + v * 0.6, 8, -0.22), P(x + v * 0.6, 8.9, -0.22), P(x + v * 0.6, 8.9, 0.04), [u[0], 0, u[1]]);
    }
    w.box(GREEN, t0, t1, 8.9, HIGH, -0.22, 0.16);
    slope(GREEN, t0, t1, HIGH, 0.05, 11.3, -2.3); slope(GREEN, t0, t1, 11.3, -2.3, 11.4, -DEPTH - 0.6, UP);
    for (let i = 0, q = Math.round((t1 - t0) / 0.62); i <= q; i++) { const x = t0 + ((t1 - t0) * i) / q; slope(SEAMS, Math.max(t0, x - 0.025), Math.min(t1, x + 0.025), HIGH, 0.09, 11.34, -2.3); }
  };
  gallery(0, c - HALF, 0); gallery(c + HALF, len, 20);
  const profile = [[-1.5, -DEPTH - 0.6], [-1.5, 0], [HIGH, 0], [11.3, -2.3], [11.4, -DEPTH - 0.6]];
  for (const [t, s] of [[0, -1], [len, 1]]) { side(GREEN, t, s, profile); side(GRANITE, t + s * 0.03, s, [[-1.5, -DEPTH], [-1.5, 0.04], [1.85, 0.04], [1.85, -DEPTH]]); }

  // The portal: three frames, each a step further in, round three tall windows over the doors.
  const TOP = 11.9, open = 2.75, door = 3.9;
  for (let i = 0; i < 3; i++) {
    const o = HALF - i * 0.52, q = o - 0.52, y1 = TOP - i * 0.72, y0 = y1 - 0.72, d = 0.95 - i * 0.42, d0 = i === 2 ? -0.6 : d - 0.42;
    w.quad(GREEN, c - o, c - q, 1.85, y1, d); w.quad(GREEN, c + q, c + o, 1.85, y1, d); w.quad(GREEN, c - q, c + q, y0, y1, d); w.quad(GRANITE, c - o, c - q, -1.5, 1.85, d + 0.02); w.quad(GRANITE, c + q, c + o, -1.5, 1.85, d + 0.02);
    slope(COVE, c - q, c + q, y0, d, y0 - 0.12, d0, DOWN);
    for (const s of [-1, 1]) for (const [hex, a, b, k] of [[GRANITE, -1.5, 1.85, 0.02], [COVE, 1.85, y0, 0]]) f.quad(hex, P(c + s * q, a, d + k), P(c + s * q, b, d + k), P(c + s * q, b, d0), P(c + s * q, a, d0), [-s * u[0], 0, -s * u[1]]);
    for (const t of [-0.33, 0.33]) w.quad(SEAMS, c + t * 2 * q - 0.015, c + t * 2 * q + 0.015, y0, y1, d + 0.012);
  }
  w.ledge(GREEN, c - HALF, c + HALF, TOP, -DEPTH - 0.6, 0.95); for (const s of [-1, 1]) { side(GRANITE, c + s * HALF, s, [[-1.5, 0], [-1.5, 0.97], [1.85, 0.97], [1.85, 0]]); side(GREEN, c + s * HALF, s, [[1.85, 0], [1.85, 0.95], [TOP, 0.95], [TOP, 0]]); side(GREEN, c + s * HALF, s, [[HIGH, 0], [TOP, 0], [TOP, -DEPTH - 0.6], [11.3, -DEPTH - 0.6], [11.3, -2.3]]); }
  const I = HALF - 1.56, wide = 1.85, gap = (2 * I - 3 * wide) / 4, d = -0.6;
  const cols = [0, 1, 2].map((i) => { const t = c - I + gap + i * (wide + gap); return [t, t + wide]; });
  w.grid(GREEN, door + 0.25, TOP - 2.16, cols, [[door + 0.6, 9.2]], (t0, t1, y0, y1) => {
    w.pane(t0, t1, y0, y1, { shop: true, n: 2, frame: RED, reveal: GREEN, depth: 0.2, d });
    w.box(IRON, t0 - 0.05, t1 + 0.05, y0, y0 + 0.06, d, d + 0.3); w.box(IRON, t0 - 0.05, t1 + 0.05, y0 + 0.75, y0 + 0.8, d + 0.26, d + 0.3); for (let t = t0; t <= t1 + 0.01; t += wide / 12) w.quad(IRON, t - 0.012, t + 0.012, y0 + 0.06, y0 + 0.75, d + 0.28);
  }, c - I, c + I, d);
  // Red door frame, and the passage in to the indoor street under a red ceiling.
  w.box(RED, c - I, c + I, door, door + 0.25, d - 0.1, d + 0.08);
  for (const s of [-1, 1]) {
    const t = [c + s * open, c + s * I].sort((x, y) => x - y); w.quad(RED, ...t, -1.5, door, d + 0.06); w.quad(SHOP, t[0] + 0.12, t[1] - 0.12, 0.35, door - 0.25, d + 0.07);
    f.quad(GRANITE, P(c + s * open, -1.5, d + 0.06), P(c + s * open, 1, d + 0.06), P(c + s * open, 1, -DEPTH - 0.1), P(c + s * open, -1.5, -DEPTH - 0.1), [-s * u[0], 0, -s * u[1]]);
    f.quad(SHOP, P(c + s * open, 1, d + 0.06), P(c + s * open, door, d + 0.06), P(c + s * open, door, -DEPTH - 0.1), P(c + s * open, 1, -DEPTH - 0.1), [-s * u[0], 0, -s * u[1]]);
  }
  w.ledge(CEILING, c - open, c + open, door, -DEPTH - 0.1, d, DOWN);
}

/** What stops the bike: the gallery on both sides of the portal. */
export function northSolids(a, b, gate) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]], c = (gate[0] - a[0]) * u[0] + (gate[1] - a[1]) * u[1];
  const at = (t, d) => [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d], ring = (t0, t1, d) => [at(t0, -0.5), at(t1, -0.5), at(t1, d), at(t0, d)];
  return [ring(0, c - HALF, DEPTH), ring(c - HALF, c - 2.75, DEPTH + 0.9), ring(c + 2.75, c + HALF, DEPTH + 0.9), ring(c + HALF, len, DEPTH)];
}
