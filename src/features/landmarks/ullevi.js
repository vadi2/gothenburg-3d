// Ullevi, 1958: a ring of stands under a roof that rises and falls like a wave, open between slanting concrete legs, the main roof
// hung on cables from two white pylons. Heights read off the elevations printed in the city museum's report of 2013, the plan is the
// map's own outline; its step in the north and the south-east is the extension of 1995. What is under the stands, the rows of the lower
// tier and the square's small things are guesses. Reference only: docs/reference/ullevi.md.
// Local frame: +x along the main stand to the south-east, +z out of it towards Skånegatan, y = 0 at the ground in front of it.
import { C, paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, LIT } from './facade.js';
import { HOUSE_SOLIDS, serviceHouses } from './ullevi-houses.js';

const FELT = paint('#5b6670', 'smooth'), FELT_MAIN = paint('#7b8892', 'smooth'), RIB = paint('#a9a6a2', 0), SOFFIT = paint('#c2c4c6', 0), UNDER = paint('#9fa3a8', 0), RISER = paint('#b5b1aa', 0);
const WHITE = paint('#dad9d3', 'ochre'), LEG = paint('#d0cfca', 'ochre'), PYLON = paint('#e4e6e3', 'ochre'), LINE = paint('#3b6fa8', 0), BLUE = paint('#38597f', 0);
const SEAT = paint('#2f5f85', 52), YELLOW = paint('#8d9a55', 52), STAIR = paint('#98948c', 0), DECK = paint('#85817b', 0), MOUTH = paint('#4a4a4a', 0);
const CABLE = paint('#c9cccb', 0), STEEL = paint('#a8adae', 0), PALE = paint('#c9c4b4', 0), LAMP = paint('#e8ecee', 42);
const TRACK = paint('#93493c', 0), LANE = paint('#d9cfc6', 0), GREEN = paint('#3f5f4b', 0), MIRROR = paint('#c3cace', 'pane'), POLISHED = paint('#cdd2d4', 'gold'), BASIN = paint('#87827a', 0);

export const MID = [1221, 143], K = Math.SQRT1_2;
/** Map metres (x east, z south) to the local frame. */
const loc = (x, z) => [(x - MID[0] + z - MID[1]) * K, (z - MID[1] - x + MID[0]) * K];
// The roof's outer edge: the old ring from the south-east round the main stand to the north, and the extension from there back.
const OLD = [[1317.5, 196.5], [1312, 209.2], [1304.8, 221.6], [1294.5, 232.7], [1282.9, 241.6], [1270.4, 248.7], [1260.7, 253.2], [1247.9, 256.2], [1232.5, 257.5], [1217.4, 256.1],
  [1199.8, 253.6], [1185.2, 250], [1171.9, 243.5], [1159.1, 235.8], [1146.3, 224.9], [1137.4, 216.4], [1127.9, 204.6], [1120.7, 193.1], [1114.2, 180], [1109.2, 166], [1106.4, 151.9],
  [1105.2, 136.5], [1106.4, 121.7], [1109.6, 107.4], [1114.5, 93.7], [1121.8, 80.6], [1130.8, 69], [1141.7, 59.3], [1154.4, 51.7], [1168.5, 45.9]].map((v) => loc(...v));
const NEW = [[1164.2, 31.7], [1181, 27.6], [1198.3, 26.2], [1215.6, 26.9], [1232.6, 29.4], [1249.4, 34.1], [1263.6, 39.1], [1279, 48.7], [1292.3, 59.9], [1305, 72.7], [1316.5, 86.3],
  [1324.2, 98.9], [1330.9, 114.6], [1334.9, 130.9], [1336.5, 148.5], [1336.5, 166], [1335, 184.1], [1332.1, 200.6]].map((v) => loc(...v));
// The roof's inner edge.
const HOLE = [[1219, 237.2], [1230.8, 241], [1241.5, 242.8], [1256, 242.2], [1265.9, 240], [1275, 236], [1284, 230.4], [1297.3, 217.2], [1312.5, 188.4], [1322.7, 155.2], [1325.1, 133.4],
  [1322.9, 117.6], [1316.5, 103.8], [1304.1, 88.3], [1274.5, 58.3], [1260.9, 48.9], [1246.8, 41.8], [1230.4, 39.3], [1205.3, 42.5], [1181, 48.8], [1158.2, 56.1], [1148.6, 62], [1138, 71.6],
  [1127.2, 87.7], [1121.6, 103.2], [1121, 113.3], [1122, 130.7], [1130, 151.4], [1146.4, 173.9], [1159.3, 190.2], [1180.5, 210], [1204, 228.3]].map((v) => loc(...v));

const HALF = 42.2, LAP = 36.5, LANES = 8, WIDE = 1.22, ROW1 = 51; // the running track: half a straight, radius of the bend, lanes; first row of seats
const rim = (a, c) => 11 + (c > 0 ? 17 : 16) * Math.max(0, Math.cos((Math.PI / 2) * Math.min(1, Math.abs(a) / 117)));

/** Where a section line starting at `f` in direction `d` crosses the roof's inner edge: metres from f. */
function crossing(f, d, far) {
  let best = far;
  HOLE.forEach((a, i) => {
    const b = HOLE[(i + 1) % HOLE.length], ex = b[0] - a[0], ez = b[1] - a[1], q = d[0] * ez - d[1] * ex;
    if (Math.abs(q) < 1e-9) return;
    const s = ((a[0] - f[0]) * ez - (a[1] - f[1]) * ex) / q, t = ((a[0] - f[0]) * d[1] - (a[1] - f[1]) * d[0]) / q;
    if (s > 0 && t >= 0 && t <= 1) best = Math.min(best, s);
  });
  return best;
}

/** One frame: the section from the first row out to the edge of the roof, square to the running track. */
function frame(o) {
  const core = Math.max(-HALF, Math.min(HALF, o[0])), l = Math.hypot(o[0] - core, o[1]), d = [(o[0] - core) / l, o[1] / l];
  const f = [core + d[0] * ROW1, d[1] * ROW1], D = l - ROW1, top = rim(...o), low = 0.42 * D, back = D - Math.min(12, 0.2 * D + 0.6), wide = D - crossing(f, d, D - 6);
  return {
    o, d, D, top, low, back, in: D - wide,
    at: (s) => [f[0] + d[0] * s, f[1] + d[1] * s], // `s` metres out from the first row
    lip: top + wide * 0.125, // the roof leans outwards
    front: 1.7 + top * 0.245, // foot of the upper tier
    lowTop: low * 0.3 - 0.9, seats: top - 3.5, floor: Math.min(5.2, 1.4 + top * 0.16),
    foot: Math.min(0.25 * top, D - back - 1),
  };
}
const RINGS = [OLD.map(frame), NEW.map(frame)];
const BAYS = RINGS.flatMap((r, k) => r.slice(1).map((b, i) => ({ a: r[i], b, i, ext: k === 1, seed: i + k * 31 })));
// At both short ends the ring stands open on the ground: this is where the lorries, the runners and the bicycle come in.
const way = (y) => Math.abs((y.a.o[1] + y.b.o[1]) / 2) < 16 && !y.ext;
for (const y of BAYS) y.way = way(y);

export function stadium(p, f, drop, ground = () => 0, quality = 'standard') {
  const P = (n, s, y) => { const [x, z] = n.at(s); return [x, y, z]; };
  const on = (n, s, y = 0) => { const [x, z] = n.at(s); return [x, ground(x, z) + y, z]; };
  const mix = (u, v, t) => u.map((q, i) => q + (v[i] - q) * t);
  /** Beam with a rectangular section from A to B: `w` wide across `side`, `h` deep. */
  const bar = (A, B, side, w, h, hex, w1 = w, h1 = h) => {
    const dir = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], S = [side[0], 0, side[1]], U = [dir[1] * S[2] - dir[2] * S[1], dir[2] * S[0] - dir[0] * S[2], dir[0] * S[1] - dir[1] * S[0]], ul = Math.hypot(...U) || 1;
    const c = (Q, i, k, ww, hh) => Q.map((q, j) => q + (S[j] * i * ww) / 2 + ((U[j] / ul) * k * hh) / 2), un = U.map((q) => q / ul);
    for (const s of [-1, 1]) {
      f.quad(hex, c(A, s, -1, w, h), c(A, s, 1, w, h), c(B, s, 1, w1, h1), c(B, s, -1, w1, h1), S.map((q) => q * s));
      f.quad(hex, c(A, -1, s, w, h), c(A, 1, s, w, h), c(B, 1, s, w1, h1), c(B, -1, s, w1, h1), un.map((q) => q * s));
    }
    for (const [Q, ww, hh, s] of [[A, w, h, -1], [B, w1, h1, 1]]) f.quad(hex, c(Q, -1, -1, ww, hh), c(Q, 1, -1, ww, hh), c(Q, 1, 1, ww, hh), c(Q, -1, 1, ww, hh), dir.map((q) => q * s));
  };

  for (const { a, b, ext, seed, way: open } of BAYS) {
    const out = [(a.d[0] + b.d[0]) / 2, 0, (a.d[1] + b.d[1]) / 2], inw = out.map((q) => -q), UP = [0, 1, 0], DOWN = [0, -1, 0];
    /** Strip between two lines round the ring, each given per frame as [distance, height]; t0..t1 = part of the bay. */
    const strip = (hex, u, v, n, t0 = 0, t1 = 1) => {
      const q = (g, t) => mix(P(a, ...g(a)), P(b, ...g(b)), t);
      f.quad(hex, q(u, t0), q(u, t1), q(v, t1), q(v, t0), n);
    };
    const tilt = (u, v) => { const [s0, y0] = u(a), [s1, y1] = v(a); return [out[0] * (y0 - y1), s1 - s0, out[2] * (y0 - y1)]; };
    // Roof: felt, its edges, the underside.
    const eave = (n) => [n.D, n.top], lip = (n) => [n.in, n.lip];
    strip(a.o[1] > 0 && a.top > 15 ? FELT_MAIN : FELT, eave, lip, UP); // paler over the main stand
    strip(SOFFIT, (n) => [n.D, n.top - 0.55], (n) => [n.in, n.lip - 0.55], DOWN);
    strip(WHITE, (n) => [n.D, n.top - 0.55], (n) => [n.D, n.top - 0.14], out); strip(LINE, (n) => [n.D, n.top - 0.14], eave, out);
    strip(RIB, (n) => [n.in, n.lip - 0.55], lip, inw);
    // The band under it: windows two metres wide over white concrete.
    const face = (y) => (n) => [n.D - 0.55, n.top + y], glass = seed % 4 === 1 ? LIT : seed % 3 ? ROOM : UNLIT;
    strip(glass, face(-1.75), face(-0.55), out); strip(WHITE, face(-3.9), face(-1.75), out);
    strip(WHITE, (n) => [n.D - 0.55, n.top - 3.9], (n) => [n.D - 0.85, n.top - 3.9], DOWN); strip(PALE, (n) => [n.D - 0.85, n.top - 3.9], (n) => [n.D - 0.85, n.top - 0.55], inw);
    for (let i = 1; i < 6; i++) { const t = i / 6, w = 0.012; strip(WHITE, (n) => [n.D - 0.48, n.top - 1.75], (n) => [n.D - 0.48, n.top - 0.55], out, t - w, t + w); }
    // Upper tier: seats between stairs, the white front with its rail, and what is seen of it from below.
    const s0 = (n) => n.low - 1, foot = (n) => [s0(n), n.front], back = (n) => [n.D - 0.85, n.seats];
    for (const [t0, t1, hex] of [[0, 0.05, STAIR], [0.05, 0.95, SEAT], [0.95, 1, STAIR]]) strip(hex, foot, back, tilt(foot, back), t0, t1);
    // From below the rows are steps of dark concrete.
    const rows = Math.max(5, Math.round((a.seats - a.front) / 1.1)), under = (i, k) => (n) => [s0(n) + ((n.D - 0.55 - s0(n)) * i) / rows, n.front - 0.6 + ((n.seats - 0.4 - n.front + 0.6) * k) / rows];
    for (let i = 0; i < rows; i++) { strip(UNDER, under(i, i), under(i + 1, i), DOWN); strip(RISER, under(i + 1, i), under(i + 1, i + 1), out); }
    const y = (h) => (n) => [s0(n), n.front + h];
    strip(WHITE, y(-0.6), y(0.75), inw); strip(WHITE, y(0.75), (n) => [s0(n) + 0.25, n.front + 0.75], UP); strip(STEEL, y(1), y(1.05), inw);
    if (seed % 2 && a.top > 13) { // the mouth of a stair, with white walls round it
      const t = 0.47, m = (k, u) => { const n = (u ? b : a), s = n.low + (n.D - n.low) * k; return [s, n.front + ((n.seats - n.front) * (s - s0(n))) / (n.D - 0.85 - s0(n))]; };
      const k0 = 0.28, k1 = 0.42, q = (k, w, h) => { const A = P(a, ...m(k, 0)), B = P(b, ...m(k, 1)), r = mix(A, B, t + w); r[1] += h; return r; }, w = 0.11;
      const y1 = q(k1, 0, 0)[1] + 1 - q(k0, 0, 0)[1];
      f.quad(MOUTH, q(k0, -w, 0), q(k0, w, 0), q(k0, w, y1), q(k0, -w, y1), inw);
      const low = (u, h) => q(k0 - 0.002, u, h);
      f.quad(WHITE, q(k0, -w, y1), q(k0, w, y1), q(k1, w, 1), q(k1, -w, 1), UP);
      f.quad(WHITE, low(-w, y1 * 0.72), low(w, y1 * 0.72), low(w, y1), low(-w, y1), inw);
      for (const e of [-1, 1]) f.quad(WHITE, low(e * w, 0), low(e * w * 0.72, 0), low(e * w * 0.72, y1), low(e * w, y1), inw);
      for (const s of [-1, 1]) f.quad(WHITE, q(k0, s * w, -0.2), q(k1, s * w, 0), q(k1, s * w, 1), q(k0, s * w, y1), [(b.o[0] - a.o[0]) * s, 0, (b.o[1] - a.o[1]) * s]);
    }
    if (open) continue;
    // Lower tier and the gallery behind it.
    const field = (n) => on(n, 0)[1], first = (n) => [0, field(n) + 1.1], last = (n) => [n.low, n.lowTop];
    strip(WHITE, (n) => [0, field(n) - 0.4], first, inw);
    for (const [t0, t1, hex] of [[0, 0.05, STAIR], [0.05, 0.95, ext && a.top > 15 ? YELLOW : SEAT], [0.95, 1, STAIR]]) strip(hex, first, last, tilt(first, last), t0, t1);
    strip(DECK, last, (n) => [n.low + 3, n.lowTop], UP);
    strip(seed % 3 ? PALE : ROOM, (n) => [n.low + 3, n.lowTop], (n) => [n.low + 3, n.front + 1], inw);
    // Ground floor, set back under the stand: glass and blue sheet, a deck with a railing on top.
    const wall = (y0, y1) => [(n) => [n.back, y0(n)], (n) => [n.back, y1(n)]], base = (n) => on(n, n.back)[1];
    for (let i = 0; i < 4; i++) {
      const t0 = i / 4, t1 = (i + 1) / 4, kind = (seed * 5 + i * 3) % 7, hex = kind < 3 ? (kind ? ROOM : LIT) : kind < 4 ? BLUE : kind < 5 ? PALE : UNLIT;
      strip(hex, ...wall((n) => base(n) - 1, (n) => n.floor - 0.5), out, t0, t1);
      strip(WHITE, (n) => [n.back + 0.06, base(n) - 1], (n) => [n.back + 0.06, n.floor - 0.5], out, t0, t0 + 0.012);
      if (hex === ROOM || hex === LIT) for (const h of [0.35, 2.3]) strip(WHITE, (n) => [n.back + 0.05, Math.min(n.floor - 0.6, base(n) + h)], (n) => [n.back + 0.05, Math.min(n.floor - 0.5, base(n) + h + 0.09)], out, t0, t1);
    }
    strip(WHITE, (n) => [n.back + 0.5, n.floor - 0.5], (n) => [n.back + 0.5, n.floor], out); strip(WHITE, (n) => [n.back, n.floor - 0.5], (n) => [n.back + 0.5, n.floor - 0.5], DOWN);
    strip(DECK, (n) => [n.back + 0.5, n.floor], (n) => [n.low + 3, n.floor], UP);
    strip(PALE, (n) => [n.low + 3.05, n.floor], (n) => [n.low + 3.05, n.front + 0.8], out);
    if (a.top > 15) for (const h of [0.45, 1.05]) strip(BLUE, (n) => [n.back + 0.42, n.floor + h], (n) => [n.back + 0.42, n.floor + h + 0.06], out);
  }

  // The frames: a leg that slants outwards to the knee, up through the band, and the beam under the seats.
  RINGS.forEach((ring, k) => ring.forEach((n, i) => {
    const side = [-n.d[1], n.d[0]], g = on(n, n.D - n.foot)[1], knee = P(n, n.D - 0.75, n.top - 4.1), big = n.top > 18;
    bar(P(n, n.D - n.foot - 0.4, g - 1.5), knee, side, 0.75, big ? 1.5 : 1.1, LEG, 0.75, big ? 1.9 : 1.3);
    bar(P(n, n.D - 0.72, n.top - 4.6), P(n, n.D - 0.5, n.top - 0.5), side, 0.7, 0.75, LEG);
    bar(P(n, n.low - 0.4, n.front - 1), P(n, n.D - 0.9, n.seats - 1.5), side, 0.6, 1.2, LEG);
    bar(on(n, n.back + 0.1, -1), P(n, n.back + 0.1, n.front + ((n.seats - n.front) * (n.back - n.low)) / (n.D - n.low) - 1), side, 0.6, 0.6, LEG);
    bar(on(n, n.low + 2, -1), P(n, n.low + 2, n.front - 0.4), side, 0.5, 0.5, LEG);
    // Rib on the roof.
    bar(P(n, n.D + 0.05, n.top + 0.1), P(n, n.in - 0.05, n.lip + 0.1), side, 0.42, 0.42, RIB);
    // The ends of both rings are closed by a wall.
    if (i && i < ring.length - 1) return;
    const s = (i ? 1 : -1), t = [side[0] * s, 0, side[1] * s];
    for (const q of [1, -1]) {
      const v = t.map((c) => c * q);
      f.quad(WHITE, P(n, n.low - 1, n.front - 0.6), P(n, n.D - 0.5, n.seats - 1), P(n, n.D - 0.5, n.top - 0.5), P(n, n.in, n.lip - 0.5), v);
      f.tri(WHITE, P(n, n.low - 1, n.front - 0.6), P(n, n.in, n.lip - 0.5), P(n, n.low - 1, n.front + 0.8), v);
      if (k) f.quad(PALE, on(n, 0, -0.5), on(n, n.back, -1), P(n, n.back, n.floor), P(n, 0, on(n, 0, 1.1)[1]), v);
    }
  }));
  // Side walls of the two ways in.
  for (const y of BAYS) if (!y.way) for (const [n, s] of [[y.a, -1], [y.b, 1]]) {
    if (!BAYS.some((q) => q.way && (q.a === n || q.b === n))) continue;
    const v = [-n.d[1], 0, n.d[0]].map((c) => c * s), w = [(y.b.o[0] - y.a.o[0]) * s, 0, (y.b.o[1] - y.a.o[1]) * s];
    f.quad(PALE, on(n, 0, -0.5), on(n, n.low, -0.5), P(n, n.low, n.lowTop), on(n, 0, 1.1), w); f.quad(PALE, on(n, n.low, -0.5), on(n, n.back + 0.5, -1), P(n, n.back + 0.5, n.floor), P(n, n.low, n.front), v[0] * w[0] + v[2] * w[2] > 0 ? v : w);
  }

  const main = RINGS[0].filter((n) => n.o[1] > 0);
  for (const s of [-1, 1]) pylon(p, f, bar, ground, P, s, main.filter((n) => n.o[0] * s > 0).sort((u, v) => Math.abs(u.o[0]) - Math.abs(v.o[0])).slice(0, 8));
  track(f, ground);
  for (const [x, z] of [[1332, 127], [1237, 32]]) mast(p, bar, ground, ...loc(x, z));
  square(p, f, bar, ground, quality === 'cinematic' ? POLISHED : MIRROR); // steel mirrors the sky there; Standard has only the mirror of its panes
}

const FOOT = [52.5, 104]; // of the pylons, give or take ten metres
/** A pylon, 53 m high, leaning in over the roof, its lamps, and fourteen cables to the beams of the roof. */
function pylon(p, f, bar, ground, P, s, beams) {
  const [x, z] = [FOOT[0] * s, FOOT[1]], y0 = ground(x, z) - 1, TOP = 53, side = [1, 0], c = [x, TOP - 0.6, z - 6];
  bar([x, y0, z], [x, TOP, z - 6], side, 3, 5, PYLON, 1.6, 2.5);
  for (const q of [-1, 1]) bar([x + q * 1.2, 15, z - 3.2], [x + q * 13, 5, z - 12], [0, 1], 0.9, 1.1, PYLON); // the struts at its foot
  // Platform with a railing, and the panel of lamps leaning over the pitch.
  p.box(4.4, 0.25, 4, STEEL, x, TOP + 0.1, z - 6.2);
  for (const e of [[-2.2, -2, 2.2, -2], [-2.2, 2, 2.2, 2], [-2.2, -2, -2.2, 2], [2.2, -2, 2.2, 2]]) for (const h of [0.6, 1.1]) p.limb([x + e[0], TOP + h, z - 6.2 + e[1]], [x + e[2], TOP + h, z - 6.2 + e[3]], 0.04, 0.04, STEEL, 4);
  lamps(bar, p, [x, TOP + 3.8, z - 7.6], [0, -1], 6, 10);
  const pin = beams.map((n, i) => P(n, n.in + (n.D - n.in) * (i % 2 ? 0.42 : 0.27), n.lip + (n.top - n.lip) * (i % 2 ? 0.42 : 0.27) + 0.6));
  pin.forEach((q, i) => {
    for (const o of i > 5 ? [0] : [-0.22, 0.22]) p.limb([c[0] + o, c[1], c[2] - 0.8], [q[0] + o, q[1], q[2]], 0.05, 0.05, CABLE, 5);
    if (i) p.limb(pin[i - 1], q, 0.25, 0.25, PYLON, 8);
    const n = beams[i];
    p.limb(q, P(n, n.D - 1.5, n.top + 0.3), 0.2, 0.2, PYLON, 6);
  });
}

/** Panel of floodlights, `nx` wide and `ny` high, looking along `d` and leaning forward. */
function lamps(bar, p, [x, y, z], d, nx, ny) {
  const side = [-d[1], d[0]], w = nx * 0.72, h = ny * 0.6, at = (u, v, o) => [x + side[0] * u + d[0] * (o + v * 0.22), y + v, z + side[1] * u + d[1] * (o + v * 0.22)];
  for (let i = 0; i < ny; i++) { const v = (i + 0.5) * 0.6 - h / 2; bar(at(-w / 2, v, 0), at(w / 2, v, 0), [0, 0], 0.1, 0.12, STEEL); p.limb(at(-w / 2, v - 0.2, 0), at(w / 2, v - 0.2, 0), 0.05, 0.05, STEEL, 4); }
  for (const u of [-w / 2, 0, w / 2]) p.limb(at(u, -h / 2 - 0.8, -0.1), at(u, h / 2, -0.1), 0.07, 0.07, STEEL, 4);
  for (let i = 0; i < ny; i++) for (let k = 0; k < nx; k++) { const A = at((k + 0.5) * 0.72 - w / 2, (i + 0.5) * 0.6 - h / 2, 0), B = [A[0] + d[0] * 0.3, A[1] - 0.12, A[2] + d[1] * 0.3]; p.limb(A, B, 0.12, 0.24, MOUTH, 8); p.limb(B, [B[0] + d[0] * 0.03, B[1] - 0.012, B[2] + d[1] * 0.03], 0.21, 0.21, LAMP, 8); }
}

/** Lattice mast behind the extension, 45 m high. */
function mast(p, bar, ground, x, z) {
  const y0 = ground(x, z) - 0.5, H = 41, r = (y) => 0.95 - (0.45 * (y - y0)) / (H - y0), legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], N = 16;
  const P = (k, y) => [x + legs[k][0] * r(y), y, z + legs[k][1] * r(y)];
  for (let k = 0; k < 4; k++) {
    p.limb(P(k, y0), P(k, H), 0.09, 0.07, STEEL, 5);
    for (let i = 0; i < N; i++) { const a = y0 + ((H - y0) * i) / N, b = y0 + ((H - y0) * (i + 1)) / N; p.limb(P(i % 2 ? k : (k + 1) % 4, a), P(i % 2 ? (k + 1) % 4 : k, b), 0.035, 0.035, STEEL, 4); }
  }
  lamps(bar, p, [x, H + 2.6, z], [0, 1], 6, 7);
}

/** The red track with its eight lanes, the red bends inside it and the dark green round it, laid on the terrain. The pitch is the map's. */
function track(f, ground) {
  const N = 14, loop = [];
  for (const s of [1, -1]) { for (let i = 0; i <= N; i++) { const a = (-0.5 + i / N) * Math.PI; loop.push([HALF * s, Math.cos(a) * s, Math.sin(a) * s]); } for (let i = 1; i < 12; i++) loop.push([HALF * s * (1 - i / 6), 0, s]); }
  const at = ([core, dx, dz], r) => { const x = core + dx * r, z = dz * r; return [x, ground(x, z) + 0.07, z]; };
  const lay = (hex, r0, r1) => loop.forEach((a, i) => { const b = loop[(i + 1) % loop.length]; f.quad(hex, at(a, r0), at(b, r0), at(b, r1), at(a, r1), [0, 1, 0]); });
  for (let i = 0; i <= LANES; i++) { const r = LAP + i * WIDE; lay(LANE, r, r + 0.06); if (i < LANES) lay(TRACK, r + 0.06, r + WIDE); }
  const edge = LAP + LANES * WIDE + 0.06;
  lay(GREEN, edge, 49); lay(GREEN, 49, ROW1 + 0.1);
  // Inside the lanes: from the kerb in to the edge of the pitch.
  const near = ([x, , z]) => { const u = Math.max(-54, Math.min(54.5, x)), v = Math.max(-32.5, Math.min(34.5, z)); return [u, ground(u, v) + 0.07, v]; };
  loop.forEach((a, i) => {
    const b = loop[(i + 1) % loop.length], A = at(a, LAP), B = at(b, LAP), Q = near(A), R = near(B), n = Math.max(1, Math.ceil(Math.hypot(A[0] - Q[0], A[2] - Q[2]) / 5)), bend = Math.abs(a[0]) === HALF && a[0] === b[0];
    const m = (U, V, t) => { const x = U[0] + (V[0] - U[0]) * t, z = U[2] + (V[2] - U[2]) * t; return [x, ground(x, z) + 0.07, z]; };
    for (let k = 0; k < n; k++) f.quad(bend ? TRACK : GREEN, m(A, Q, k / n), m(B, R, k / n), m(B, R, (k + 1) / n), m(A, Q, (k + 1) / n), [0, 1, 0]);
  });
}

const BALL = [6, 131], STAIRS = [-15, 15], POLES = Array.from({ length: 6 }, (_, i) => [-11.3 + i * 3.6, 117.6 + i * 0.25]);
/** In front of the main stand (the service houses there: ullevi-houses.js): two straight stairs, flagpoles, and a polished steel ball on a round basin. */
function square(p, f, bar, ground, steel) {
  for (const x of STAIRS) {
    const y1 = 5.2, z1 = 93.5, y0 = ground(x, 107), n = Math.max(6, Math.round((y1 - y0) / 0.17)), z0 = z1 + n * 0.36;
    for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (i + 1)) / n, z = z0 - i * 0.36; p.block(x - 3, x + 3, y - 0.45, y, z - 0.4, z, STAIR); }
    for (const s of [-1, 1]) {
      bar([x + s * 3.1, y0 - 0.2, z0], [x + s * 3.1, y1 - 0.2, z1], [1, 0], 0.2, 0.7, WHITE);
      for (const h of [0.6, 1.05]) p.limb([x + s * 3.1, y0 + h, z0], [x + s * 3.1, y1 + h, z1], 0.03, 0.03, BLUE, 5);
      for (let i = 0; i < 5; i++) { const t = i / 4, y = y0 + (y1 - y0) * t; p.limb([x + s * 3.1, y, z0 + (z1 - z0) * t], [x + s * 3.1, y + 1.05, z0 + (z1 - z0) * t], 0.03, 0.03, BLUE, 5); }
    }
  }
  for (const [x, z] of POLES) { const y = ground(x, z); p.limb([x, y - 0.3, z], [x, y + 10, z], 0.07, 0.04, C.white, 7); p.ball(0.09, C.white, x, y + 10, z); }
  const [x, z] = BALL, y = ground(x, z);
  p.cyl(3.4, 3.4, 1, 36, BASIN, x, y - 0.05, z); p.cyl(3.1, 3.1, 0.06, 28, C.water, x, y + 0.46, z); p.cyl(0.8, 1, 0.8, 16, BASIN, x, y + 0.6, z);
  sphere(p, 1.5, x, y + 2.35, z, steel);
}
/** Polished ball, smooth all round. */
function sphere(p, R, x, y, z, hex) {
  const pos = [], nor = [], index = [], U = 36, V = 20;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const a = (i / U) * 2 * Math.PI, b = (j / V) * Math.PI, n = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)];
    nor.push(...n); pos.push(x + n[0] * R, y + n[1] * R, z + n[2] * R);
    if (i < U && j < V) { const k = j * (U + 1) + i; index.push(k, k + 1, k + U + 1, k + 1, k + U + 2, k + U + 1); }
  }
  p.put({ pos, nor, index }, hex);
}

const around = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
/** What the bike meets: the stands from the first row to the wall of the ground floor, the legs, the pylons, and the things on the square. */
export const STADIUM_SOLIDS = [
  ...BAYS.filter((y) => !y.way).map(({ a, b }) => [a.at(0), a.at(a.back + 0.5), b.at(b.back + 0.5), b.at(0)]),
  ...RINGS.flat().map((n) => around(n.at(n.D - n.foot), 0.8)),
  ...[-1, 1].map((s) => around([FOOT[0] * s, FOOT[1]], 2.5)),
  ...STAIRS.map((x) => [[x - 3.2, 92], [x + 3.2, 92], [x + 3.2, 105], [x - 3.2, 105]]),
  ...POLES.map((v) => around(v, 0.12)), around(BALL, 3.2),
  ...[[1332, 127], [1237, 32]].map((v) => around(loc(...v), 1)),
];

export default [{
  name: 'Ullevi', at: [1112, 172], also: [[1310, 130], [1150, 170]], covers: [[1111, 197]], open: true, hollow: true, origin: MID, heading: -45, door: [0, 112], solids: [...STADIUM_SOLIDS, ...HOUSE_SOLIDS],
  build(p, f, ...rest) { stadium(p, f, ...rest); serviceHouses(p, f); },
}];
