// The western front of the houses for architecture and civil engineering on Sven Hultins gata (1960s): three high parts of plum-red brick that stand forward, two that stand back behind low ones, broad windows of dark metal in rows
// under thin green lines, brown copper above them, and a ground floor of glass between close uprights. The way in lies under a slab of concrete in the middle part; on the square before it stands a sculpture of brick.
// Outlines and heights: the city's survey. The middle part, the low ones and the sculpture: the owner's photo. The sculpture's place and height: its shadow in the aerial photo of 2025.
// Guesses: the northern and southern high parts, drawn like the middle one, and all walls towards the yard. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, at, edges, lid } from './facade.js';

const BRICK = paint('#6e4f47', 'brick'), PLUM = paint('#4d3835', 'brick'), COPPER = paint('#5d4640', 0), LINE = paint('#93a08c', 0), DARK = paint('#2f2d2b', 0), FELT = paint('#4b4f54', 'roofing'), CONCRETE = paint('#a19b8c', 'concrete'), PALE = paint('#c3c2ba', 'step');
const BRONZE = paint('#54382a', 0), FLAG = paint('#6d706b', 'step'), FIRED = paint('#92685a', 'brick'), DUSKY = paint('#7f5f58', 'brick'), CAP = paint('#b2aea2', 'step'), PATH = paint('#8c5143', 'step');
const AT = [628.9, 2319.8], local = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
// Heights of the roofs in metres above the square.
const MIDDLE = { ring: local([[624.4, 2332.5], [616.5, 2314.3], [633.4, 2307.1], [641.2, 2325.2]]), top: 16.6, front: 0 }, NORTH = { ring: local([[608.8, 2293.3], [601, 2275], [616.9, 2268.5], [624.6, 2286.5]]), top: 15.4, front: 0 };
const SOUTH = { ring: local([[634.4, 2352.6], [650.1, 2345.8], [657.9, 2364], [642.3, 2370.8]]), top: 16.6, front: 3 };
const BACK = [{ ring: local([[614.4, 2290.9], [624.6, 2286.5], [633.4, 2307.1], [623.2, 2311.5]]), top: 14.2, front: 3 }, { ring: local([[631.5, 2329.4], [641.2, 2325.2], [650.1, 2345.8], [640.3, 2350]]), top: 14.2, front: 3 }];
const LOW = [local([[604.6, 2294.6], [608.8, 2293.4], [614.4, 2290.9], [623.2, 2311.5], [616.65, 2314.65], [613.95, 2316.35]]), local([[621.3, 2333.4], [624.2, 2332.2], [631.5, 2329.4], [640.3, 2350], [634.3, 2352.6], [630.7, 2354.7]])], LOW_TOP = 5.7;
const [SPOT] = local([[611.5, 2327.6]]), SQUARE = local([[614.5, 2325]])[0];
/** The bench before the middle part: from the bend to both ends, metres along its wall from the northern corner and out of it. */
const BENCH = [[[4.6, 11.7], [5.8, 10.3]], [[5.8, 10.3], [7.3, 9.5]]].map((ends) => {
  const e = edges(MIDDLE.ring)[0], [q, r] = ends.map(([t, d]) => at(e, e.len - t, d)), l = Math.hypot(r[0] - q[0], r[1] - q[1]), w = [(-(r[1] - q[1]) / l) * 0.25, ((r[0] - q[0]) / l) * 0.25];
  return [[q[0] + w[0], q[1] + w[1]], [q[0] - w[0], q[1] - w[1]], [r[0] - w[0], r[1] - w[1]], [r[0] + w[0], r[1] + w[1]]];
});

export default [{ name: 'Sven Hultins gata 8', at: AT, gone: [[614.0, 2303.3], [612.8, 2280.8], [623.9, 2299], [632.6, 2341.2], [646.2, 2358.3]], origin: AT, heading: 0, door: SQUARE,
  solids: [NORTH, SOUTH, ...BACK].map((b) => b.ring).concat(LOW, BENCH, [[[-1.2, -0.7], [1.4, -0.7], [1.4, 0.7], [-1.2, 0.7]].map(([u, v]) => [SPOT[0] + u * 0.4 - v * 0.92, SPOT[1] + u * 0.92 + v * 0.4])]), build }];

function build(p, f, drop) {
  const zero = p.ground(...SQUARE), foot = -drop - 0.5, broad = { frame: DARK, fw: 0.08, out: 0.05, bars: [0, 0], lit: 0.4 };
  const roof = (ring, y, middle) => { lid(f, ring, middle ?? [0, 1].map((i) => ring.reduce((s, v) => s + v[i] / ring.length, 0)), y - 0.2, FELT); for (const { a, b, n } of edges(ring)) f.quad(COPPER, [a[0], y - 0.25, a[1]], [b[0], y - 0.25, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [-n[0], 0, -n[1]]); };
  /** Rows of broad windows, a wide and a narrow pane each, under a line of green metal; `rows` from the top, `stop`: metres above the square under which there are none. */
  const rows = (e, top, stop) => {
    const n = Math.round((e.len - 0.8) / 3.2), gap = (e.len - 0.8) / n;
    for (let y = top - 4.15; y > stop; y -= 2.85) {
      for (let k = 0; k < n; k++) { const t = 0.4 + (k + 0.5) * gap; f.window(...at(e, t), ...e.n, zero + y, 2.3, 1.25, broad); f.block(...at(e, t + 0.45, -0.18), ...e.n, 0.1, zero + y, zero + y + 1.25, 0.08, DARK); }
      f.block(...at(e, e.len / 2), ...e.n, e.len - 0.9, zero + y + 1.33, zero + y + 1.42, 0.07, LINE); f.block(...at(e, e.len / 2), ...e.n, e.len - 0.9, zero + y - 0.12, zero + y - 0.06, 0.07, DARK);
    }
  };
  /** Glass between close uprights from `y0` to `y1`, `t0` to `t1` along the wall. */
  const glazed = (e, t0, t1, y0, y1) => {
    const m = (t0 + t1) / 2, A = at(e, t0, 0.03), B = at(e, t1, 0.03), n = Math.round((t1 - t0) / 0.62);
    f.quad(ROOM, [A[0], zero + y0, A[1]], [B[0], zero + y0, B[1]], [B[0], zero + y1, B[1]], [A[0], zero + y1, A[1]], [e.n[0], 0, e.n[1]]);
    for (let k = 0; k <= n; k++) f.block(...at(e, t0 + ((t1 - t0) * k) / n), ...e.n, 0.09, zero + y0, zero + y1, 0.16, DARK);
    for (const [v, h, d] of [[y0 - 0.1, 0.1, 0.2], [y1, 0.12, 0.2], [y0 + (y1 - y0) * 0.45, 0.06, 0.1]]) f.block(...at(e, m), ...e.n, t1 - t0 + 0.1, zero + v, zero + v + h, d, DARK);
  };
  const high = ({ ring, top, front }, shown) => {
    p.bare(...ring); f.walls(ring, foot, zero + top, BRICK); roof(ring, zero + top);
    f.band(ring, zero + top - 1.55, zero + top - 0.12, 0.06, COPPER); f.band(ring, zero + top - 0.12, zero + top + 0.06, 0.16, DARK);
    edges(ring).forEach((e, i) => {
      if (i === front || i === (front + 2) % 4) rows(e, top, i === front && shown ? 5.4 : 6); // the ends are bare
      if (i !== front || !shown) return;
      for (const t of [0.3, e.len - 0.3]) { f.block(...at(e, t), ...e.n, 0.6, zero - 0.5, zero + top + 0.75, 0.32, BRICK); f.block(...at(e, t), ...e.n, 0.7, zero + top + 0.75, zero + top + 0.95, 0.37, COPPER); f.block(...at(e, t, -0.5), -e.n[0], -e.n[1], 0.6, zero + top - 0.2, zero + top + 0.75, 0.02, BRICK); f.drain(e, t + (t < 1 ? 0.5 : -0.5), zero, zero + top - 1.6, { out: 0.12, hex: COPPER }); }
    });
  };
  for (const b of [MIDDLE, NORTH, SOUTH]) high(b, true); for (const b of BACK) high(b, false);
  for (const b of [NORTH, SOUTH]) { const e = edges(b.ring)[b.front]; glazed(e, 0.7, e.len - 0.7, 0.75, 4.9); }
  LOW.forEach((ring, i) => {
    const e = edges(ring)[5], top = zero + LOW_TOP; p.bare(...ring); f.walls(ring, foot, top, PLUM); roof(ring, top, local([i ? [631.6, 2343] : [614.6, 2304.5]])[0]); f.band(ring, top - 0.6, top + 0.04, 0.08, COPPER);
    glazed(e, 0.9, e.len - 0.9, 2.9, 4.85); const n = Math.round((e.len - 2) / 2.7), way = i ? -9 : 14.7; // the northern one has a door, as on OpenStreetMap
    for (let k = 0; k < n; k++) { const t = 1 + ((k + 0.5) * (e.len - 2)) / n; if (Math.abs(t - way) > 1.9) f.window(...at(e, t), ...e.n, zero + 0.75, 2.1, 1.05, { ...broad, bars: [2, 0], bar: DARK }); }
    if (!i) f.window(...at(e, way), ...e.n, p.ground(...at(e, way, 0.5)) + 0.05, 1.3, 2.2, { frame: BRONZE, fw: 0.1, bars: [1, 1], bar: BRONZE, glass: ROOM });
  });
  { // the way in: glass on both sides, a wall of dark brick with two bronze doors under a slab of concrete with a green edge
    const e = edges(MIDDLE.ring)[0], n = e.n, from = (t) => e.len - t, M = from(6.4), s = [(e.a[0] - e.b[0]) / e.len, (e.a[1] - e.b[1]) / e.len]; // `from`: metres from the northern corner; `s`: towards the south
    const span = (a, b, y0, y1) => glazed(e, Math.min(from(a), from(b)), Math.max(from(a), from(b)), y0, y1); span(0.7, 3, 0.75, 4.9); span(9.9, e.len - 0.7, 0.75, 4.9);
    f.block(...at(e, M), ...n, 6.9, zero - 0.4, zero + 3.7, 0.05, PLUM); f.window(...at(e, from(8)), ...n, zero + 0.3, 2.2, 2.35, { frame: BRONZE, fw: 0.1, bars: [1, 1], bar: BRONZE, glass: ROOM }); f.window(...at(e, from(5)), ...n, zero + 1.7, 2.1, 0.65, { ...broad, glass: PALE });
    f.block(...at(e, M), ...n, 6.7, zero + 2.95, zero + 3.6, 0.09, ROOM);
    for (const t of [3.4, 9.5]) f.block(...at(e, from(t)), ...n, 0.45, zero - 0.3, zero + 3.75, 0.5, PALE);
    const half = 4.25, P = (u, d, y) => { const [x, z] = at(e, M + u, d); return [x, zero + y, z]; }, D = 2.7; // its underside slopes up towards the edge
    f.quad(CONCRETE, P(-half + 0.4, 0, 3.6), P(half - 0.4, 0, 3.6), P(half, D, 3.95), P(-half, D, 3.95), [0, -1, 0]); f.quad(CONCRETE, P(-half, D, 3.95), P(half, D, 3.95), P(half, D, 4.4), P(-half, D, 4.4), [n[0], 0, n[1]]);
    for (const k of [-1, 1]) f.quad(CONCRETE, P(k * (half - 0.4), 0, 3.6), P(k * half, D, 3.95), P(k * half, D, 4.4), P(k * half, 0, 4.4), [-s[0] * k, 0, -s[1] * k]);
    f.quad(FELT, P(-half, 0, 4.42), P(half, 0, 4.42), P(half, D, 4.42), P(-half, D, 4.42), [0, 1, 0]); f.block(...at(e, M, D), ...n, 2 * half + 0.1, zero + 4.36, zero + 4.5, 0.05, LINE);
    p.steps(...at(e, M), ...n, 8.6, zero + 0.28, 1.9);
    // A path of red brick from the doors across the square.
    for (let d = 2.9; d < 21; d += 1.5) { const Q = (u, v) => { const [x, z] = at(e, M - 1.7 + u, v); return [x, p.ground(x, z) + 0.13, z]; }; f.quad(PATH, Q(-0.6, d), Q(0.6, d), Q(0.6, d + 1.5), Q(-0.6, d + 1.5), [0, 1, 0]); }
    // The sculpture: two pillars back to back that lean apart at the top. A list of heights, each with where it begins and ends along the front.
    const ground = p.ground(...SPOT) - 0.2, R = (u, d, y) => [SPOT[0] + s[0] * u + n[0] * d, ground + y, SPOT[1] + s[1] * u + n[1] * d];
    for (const [hex, d0, d1, list] of [[FIRED, -0.65, 0.65, [[0, 0, 1.4], [4, -0.02, 1.28], [6, -0.08, 1.24], [7.4, -0.12, 1.36], [8.4, -0.16, 1.56], [9.2, -0.18, 1.8]]], [DUSKY, -0.6, 0.45, [[0, -1.15, -0.03], [3.6, -1.22, -0.03], [5.2, -1.36, -0.07], [6.3, -1.6, -0.1], [7, -1.86, -0.12], [7.7, -1.5, -0.14]]]]) {
      for (let i = 1; i < list.length; i++) {
        const [y0, a0, b0] = list[i - 1], [y1, a1, b1] = list[i];
        for (const [d, g] of [[d0, -1], [d1, 1]]) f.quad(hex, R(a0, d, y0), R(b0, d, y0), R(b1, d, y1), R(a1, d, y1), [n[0] * g, 0, n[1] * g]);
        for (const [u, v, g] of [[a0, a1, -1], [b0, b1, 1]]) f.quad(hex, R(u, d0, y0), R(u, d1, y0), R(v, d1, y1), R(v, d0, y1), [s[0] * g, 0, s[1] * g]);
      }
      const [y, a, b] = list[list.length - 1]; f.quad(hex, R(a, d0, y), R(b, d0, y), R(b, d1, y), R(a, d1, y), [0, 1, 0]);
    }
    // The low bench of brick with a stone top, bent round the square.
    for (const ring of BENCH) {
      const [x, z] = [0, 1].map((i) => ring.reduce((s, v) => s + v[i] / 4, 0)), y = p.ground(x, z);
      p.prism(ring, y - 0.3, y + 0.42, FIRED, CAP); f.band(ring, y + 0.42, y + 0.52, 0.05, CAP); lid(f, p.grow(ring, 0.05), [x, z], y + 0.525, CAP);
    }
  }
}
