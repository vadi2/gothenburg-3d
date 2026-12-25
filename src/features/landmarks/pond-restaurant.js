// The restaurant by the big pond in Slottsskogen, 1936, one of the town's first functionalist houses, in yellow plaster: a block of
// two floors with wide windows and awnings in the corner towards the water, and behind it one high floor that ends round in the south, with pale
// canvas on posts along its whole curve. With its terrace, the low pavilion and the white chairs on the shore. Outlines, eaves and the canvas from
// the city's base map, the roofs from its aerial photo (docs/reference/slottsskogen-houses.md); the north front, the block, the terrace and the shore are read off four
// photos (looked at only), heights scaled from the widths of the outline. The house's name is left out, the plain words on the wall are real.
// Guesses: the whole east side, how steep the roofs are, the windows of the rounded end, how the pavilion looks close up, where each table stands.
// Local frame: x along the north front to the east, the front at -z, y = 0 on the terrace in front of the door.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges, lid, rect } from './facade.js';

<<<<<<< HEAD
const WALL = paint('#d2c195', 'ochre'), FOOT = paint('#bcad87', 'ochre'), WHITE = paint('#deddd8', 0), EAVE = paint('#d2cfc6', 0), FELT = paint('#4b4c4b', 0), BOX = paint('#5c6467', 0), ROOFING = paint('#73787d', 0), PALE = paint('#92979b', 0), PIPE = paint('#d9d3bd', 0);
=======
const WALL = paint('#d2c195', 'ochre'), FOOT = paint('#bcad87', 'ochre'), WHITE = paint('#deddd8', 0), EAVE = paint('#d2cfc6', 0), FELT = paint('#5f6a70', 0), BOX = paint('#5c6467', 0), PIPE = paint('#d9d3bd', 0);
>>>>>>> origin/main
const LETTER = paint('#86433b', 0), CLOTH = paint('#ddd6c4', 0), FOLD = paint('#c3bfb4', 0), PLUM = paint('#54404a', 0), TEAK = paint('#75502f', 'wood'), LATH = paint('#7f6b52', 0), STEEL = paint('#2c2f31', 0), WICKER = paint('#474a52', 0), CANE = paint('#8d7d68', 0), TOP = paint('#d6d3cb', 0);
const PAVE = paint('#9d8f84', 'paving'), STONE = paint('#a29d93', 'step'), POT = paint('#a2664a', 0), SHEET = paint('#7d8c7c', 0), GLOBE = paint('#fff1d2', 42), LEAF = ['#33491f', '#3f5727', '#2b3f1d', '#4b6430'].map((h) => paint(h, 0));

const ORIGIN = [-1178, 2660], TURN = -26.6, COS = Math.cos((TURN * Math.PI) / 180), SIN = Math.sin((TURN * Math.PI) / 180);
/** From the map's metres to the house's own. */
const own = (x, z) => [(x - ORIGIN[0]) * COS - (z - ORIGIN[1]) * SIN, (x - ORIGIN[0]) * SIN + (z - ORIGIN[1]) * COS];
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];

const A = [-4.05, -17.45], B = [8.95, -17.45], J = [-9.2, -5], K = [-13.3, -5], L = [-13.3, -15.05], M = [-4.05, -15.05];
const BEND = [[9.3, 19.55], [4.6, 20.3], [1.2, 19.85], [-1.33, 18.55], [-3.5, 17.15], [-5.45, 15.25], [-7.15, 12.75], [-8.2, 9.6], [-8.7, 6.35]];
const RING = [A, B, ...BEND, J, K, L, M];
/** The block of two floors, the high floor behind it, and the low rooms at its south end. */
const BLOCK = [A, B, [9.07, -5], K, L, M], HALL = [[9.07, -5], ...BEND, J], TAIL = [[4.6, 19.4], [8.7, 19], [8.6, 27.1], [4.6, 27.1]];
/** The canvas: along the wall from the block to the south end, and its outer edge. */
const SHELTER = [J, ...BEND.slice(1).reverse()], RIM = [[-14, -5], [-13.9, 6.2], [-12.9, 11.2], [-11.3, 14.9], [-9, 17.6], [-6.1, 20.2], [-3.2, 21.9], [0, 22.9], [4.2, 23.8]];
const DOOR = 1.2, SILL = 2.2, UPPER = 5.1, ROOF = 7.5, HIGH = 4.4, LOW = 3.1; // floor behind the door; window sills; underside of the eaves of the three parts
const POLE = own(-1173, 2631.5), HUT = [[-1203.2, 2650.9], [-1201.3, 2660.1], [-1206.1, 2661.2], [-1208.1, 2652]].map((v) => own(...v));
const LAMPS = [[-1191.6, 2636.2], [-1198.4, 2640], [-1193, 2650], [-1200.2, 2664.5], [-1196, 2632.2], [-1207.2, 2638.6]].map((v) => own(...v));
const SHADES = [[-16.6, -8.6], [-16.2, -1.4], [-16, 4.8], [-14.6, 12.4], [-10.4, 20.6]], CLOSED = [[-10.5, -17.3], [-6.2, -17.5]], LAWN = [[-1188, 2632.2], [-1193.5, 2634.6]].map((v) => own(...v));
const ON_PATHS = [0, 1, 3, 4, 11, 12, 19, 20, 27, 28]; // these would stand on the two paths across the lawn
const GARDEN = Array.from({ length: 33 }, (_, i) => i).filter((i) => !ON_PATHS.includes(i)).map((i) => own(-1163.3 + (i % 8) * 2.9 + Math.floor(i / 8) * 0.7 + hash01(i * 3.1) * 1.2, 2628.2 + Math.floor(i / 8) * 2.7 + hash01(i * 7.7) * 1.1));
const BUSH = [[4.4, -18.6, 1.1, 1.7], [2.7, -18.5, 0.95, 1.3], [-11.9, -15.9, 0.6, 0.75], [-9.6, -15.9, 0.6, 0.7]];

/* Roman capitals as strokes in a cell one high: thick stems, thin arms, small feet. */
const bar = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), a = (-(y1 - y0) / l) * (w / 2), b = ((x1 - x0) / l) * (w / 2); return [[x0 - a, y0 - b], [x1 - a, y1 - b], [x1 + a, y1 + b], [x0 + a, y0 + b]]; };
const arc = (cx, cy, rx, ry, a0, a1, thick = 0.15, n = 12) => Array.from({ length: n }, (_, i) => {
  const at = (k) => { const q = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180, w = 0.05 + (thick - 0.05) * Math.cos(q) ** 2, c = Math.cos(q), s = Math.sin(q); return [[cx + c * (rx - w), cy + s * (ry - w)], [cx + c * rx, cy + s * ry]]; };
  const [p, q] = at(i), [r, s] = at(i + 1); return [p, q, s, r];
});
const stem = (x, w = 0.15) => [bar(x, 0, x, 1, w), bar(x - w, 0.025, x + w, 0.025, 0.05), bar(x - w, 0.975, x + w, 0.975, 0.05)];
const GLYPH = {
  C: [0.8, [...arc(0.42, 0.5, 0.4, 0.51, 48, 312), bar(0.7, 0.68, 0.7, 0.98, 0.05)]], G: [0.86, [...arc(0.42, 0.5, 0.4, 0.51, 48, 300), bar(0.68, 0.05, 0.68, 0.42, 0.14), bar(0.52, 0.42, 0.82, 0.42, 0.05), bar(0.7, 0.68, 0.7, 0.98, 0.05)]],
  A: [0.8, [bar(0.1, 0, 0.4, 1, 0.055), bar(0.38, 1, 0.68, 0, 0.16), bar(0.2, 0.33, 0.56, 0.33, 0.05), bar(0, 0.025, 0.22, 0.025, 0.05), bar(0.54, 0.025, 0.82, 0.025, 0.05)]],
  F: [0.68, [...stem(0.17), bar(0.2, 0.975, 0.62, 0.975, 0.05), bar(0.2, 0.52, 0.5, 0.52, 0.05), bar(0.61, 0.76, 0.61, 1, 0.05), bar(0.49, 0.42, 0.49, 0.62, 0.04)]],
  E: [0.74, [...stem(0.17), bar(0.2, 0.975, 0.63, 0.975, 0.05), bar(0.2, 0.025, 0.66, 0.025, 0.05), bar(0.2, 0.52, 0.5, 0.52, 0.05), bar(0.62, 0.78, 0.62, 1, 0.05), bar(0.655, 0, 0.655, 0.24, 0.05), bar(0.49, 0.42, 0.49, 0.62, 0.04)]],
  '&': [0.98, [...arc(0.36, 0.26, 0.33, 0.27, 40, 330), ...arc(0.42, 0.78, 0.2, 0.23, -60, 235, 0.1), bar(0.3, 0.68, 0.82, 0.02, 0.14), bar(0.62, 0.42, 0.84, 0.5, 0.05), bar(0.62, 0.38, 0.72, 0.47, 0.05), bar(0.74, 0.5, 0.92, 0.5, 0.045)]],
  R: [0.82, [...stem(0.17), ...arc(0.34, 0.75, 0.3, 0.26, -90, 90, 0.15, 8), bar(0.2, 0.975, 0.36, 0.975, 0.05), bar(0.2, 0.515, 0.36, 0.515, 0.05), bar(0.36, 0.52, 0.72, 0.02, 0.15), bar(0.62, 0.025, 0.82, 0.025, 0.05)]],
  S: [0.62, [...arc(0.3, 0.74, 0.24, 0.27, 40, 230, 0.12, 9), ...arc(0.3, 0.26, 0.26, 0.27, -140, 55, 0.12, 9), bar(0.17, 0.63, 0.44, 0.4, 0.16), bar(0.5, 0.74, 0.5, 0.98, 0.04), bar(0.06, 0.02, 0.06, 0.28, 0.04)]],
  T: [0.76, [bar(0.38, 0, 0.38, 1, 0.15), bar(0.04, 0.975, 0.72, 0.975, 0.05), bar(0.04, 0.74, 0.04, 1, 0.05), bar(0.72, 0.74, 0.72, 1, 0.05), bar(0.24, 0.025, 0.52, 0.025, 0.05)]],
  U: [0.84, [bar(0.18, 0.3, 0.18, 1, 0.15), bar(0.68, 0.3, 0.68, 1, 0.06), ...arc(0.41, 0.31, 0.3, 0.32, 180, 360, 0.12, 9), bar(0.04, 0.975, 0.33, 0.975, 0.05), bar(0.57, 0.975, 0.8, 0.975, 0.05)]],
  N: [0.88, [bar(0.16, 0, 0.16, 1, 0.055), bar(0.72, 0, 0.72, 1, 0.055), bar(0.16, 0.95, 0.72, 0.05, 0.15), bar(0.02, 0.975, 0.24, 0.975, 0.05), bar(0.04, 0.025, 0.28, 0.025, 0.05), bar(0.6, 0.975, 0.84, 0.975, 0.05)]],
};
GLYPH.É = [GLYPH.E[0], [...GLYPH.E[1], bar(0.34, 1.07, 0.5, 1.24, 0.07)]];
/** Raised letters on a wall, from `t` metres left of its middle as one stands before it. */
function letters(f, e, t, y, h, text, hex, gap = 0.08) {
  const [cx, cz] = on(e, e.len / 2), [nx, nz] = e.n, P = (u, v, d) => [cx + nz * u + nx * d, y + v * h, cz - nx * u + nz * d];
  for (const c of text) {
    if (c === ' ') { t += 0.3 * h; continue; }
    const [w, parts] = GLYPH[c];
    for (const q of parts) f.quad(hex, ...q.map(([u, v]) => P(t + u * h, v, 0.05)), [nx, 0, nz]);
    t += (w + gap) * h;
  }
}

/** Box with its middle at (x, z), turned by `a`; six quads, so small things can go into the mesh without shadow. */
function crate(f, x, z, a, w, d, y0, y1, hex) { const nx = Math.sin(a), nz = Math.cos(a); f.block(x - (nx * d) / 2, z - (nz * d) / 2, nx, nz, w, y0, y1, d, hex); f.back(x - (nx * d) / 2, z - (nz * d) / 2, nx, nz, w, y0, y1, hex); }

/** Clipped or loose shrub: leaves on a dome, darker inside. */
function shrub(f, x, z, r, h, y, seed) {
  const rnd = (i) => hash01(seed * 91.7 + i * 1.618), n = Math.round(260 * r * h);
  for (let i = 0; i < n; i++) {
    const a = rnd(i) * 6.283, s = rnd(i + 0.31) ** 0.8, c = Math.sqrt(1 - s * s * 0.92), k = 0.82 + 0.24 * rnd(i + 0.57), P = [x + Math.cos(a) * r * c * k, y + 0.05 + s * h * k, z + Math.sin(a) * r * c * k];
    const q = 0.09 + 0.08 * rnd(i + 0.73), b = rnd(i + 0.91) * 6.283, up = [Math.cos(a) * c, 0.35 + s, Math.sin(a) * c], u = [-Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], v = [-Math.cos(a) * s * Math.cos(b), c * Math.cos(b) + 0.3, -Math.sin(a) * s * Math.cos(b)];
    const V = (i1, j1) => P.map((o, m) => o + (u[m] * i1 + v[m] * j1) * q);
    f.quad(LEAF[Math.floor(rnd(i + 0.17) * 3.2 + s * 0.8) % 4], V(-1, 0), V(0, -0.7), V(1, 0), V(0, 0.7), up);
  }
}

function umbrella(p, f, x, z, y, a, size = 3.6) {
  const c = Math.cos(a), s = Math.sin(a), h = size / 2, P = (u, v, w) => [x + u * c + v * s, y + w, z - u * s + v * c], E = [[-h, -h], [h, -h], [h, h], [-h, h]];
  p.cyl(0.035, 0.035, 3, 8, WHITE, x, y + 1.5, z); crate(f, x, z, a, 0.7, 0.7, y, y + 0.1, STONE);
  E.forEach((q, i) => {
    const r = E[(i + 1) % 4], out = [q[0] + r[0], q[1] + r[1]], n = [out[0] * c + out[1] * s, 0, -out[0] * s + out[1] * c];
    f.tri(CLOTH, P(...q, 2.3), P(...r, 2.3), P(0, 0, 3.05), [0, 1, 0]); f.tri(FOLD, P(...q, 2.28), P(...r, 2.28), P(0, 0, 3.02), [0, -1, 0]);
    f.quad(CLOTH, P(...q, 2.1), P(...r, 2.1), P(...r, 2.3), P(...q, 2.3), n); f.quad(FOLD, P(...q, 2.1), P(...r, 2.1), P(...r, 2.3), P(...q, 2.3), n.map((v) => -v));
    p.limb(P(0, 0, 2.35), P(q[0] * 0.96, q[1] * 0.96, 2.27), 0.015, 0.012, WHITE, 4);
  });
}
/** Round white table with cane or dark wicker armchairs. */
function table(p, f, x, z, y, a, n, seat) {
  p.cyl(0.42, 0.42, 0.03, 14, TOP, x, y + 0.73, z); p.cyl(0.03, 0.04, 0.72, 6, STEEL, x, y + 0.36, z); p.cyl(0.2, 0.24, 0.03, 10, STEEL, x, y + 0.02, z);
  for (let i = 0; i < n; i++) {
    const q = a + (i * 6.283) / n, cx = x + Math.sin(q) * 0.85, cz = z + Math.cos(q) * 0.85, r = [Math.cos(q), -Math.sin(q)], o = [Math.sin(q), Math.cos(q)];
    const at = (u, d) => [cx + r[0] * u + o[0] * d, cz + r[1] * u + o[1] * d];
    crate(f, cx, cz, q, 0.5, 0.5, y + 0.33, y + 0.44, seat); crate(f, ...at(0, 0.27), q, 0.6, 0.06, y + 0.3, y + 0.86, seat);
    for (const s of [-1, 1]) { crate(f, ...at(0.29 * s, 0), q, 0.07, 0.52, y + 0.6, y + 0.65, seat); for (const d of [-0.23, 0.26]) crate(f, ...at(0.28 * s, d), q, 0.05, 0.05, y, y + 0.6, seat); }
  }
}
/** White wooden garden chair with a leaning back of boards, looking along (nx, nz). */
function lounger(f, x, z, y, a) {
  const o = [Math.sin(a), Math.cos(a)], r = [o[1], -o[0]], P = (u, d, v) => [x + r[0] * u + o[0] * d, y + v, z + r[1] * u + o[1] * d];
  const board = (u0, u1, d0, v0, d1, v1, n) => { f.quad(WHITE, P(u0, d0, v0), P(u1, d0, v0), P(u1, d1, v1), P(u0, d1, v1), n); f.quad(WHITE, P(u0, d0 - 0.02, v0 - 0.025), P(u1, d0 - 0.02, v0 - 0.025), P(u1, d1 - 0.02, v1 - 0.025), P(u0, d1 - 0.02, v1 - 0.025), n.map((v) => -v)); };
  for (let i = 0; i < 5; i++) { const u = -0.27 + i * 0.11; board(u, u + 0.1, -0.22, 0.24, -0.55, 0.98 - Math.abs(i - 2) * 0.045, [o[0], 0.4, o[1]]); }
  for (let i = 0; i < 4; i++) board(-0.28, 0.28, -0.2 + i * 0.15, 0.25 + i * 0.035, -0.07 + i * 0.15, 0.28 + i * 0.035, [0, 1, 0]);
  for (const s of [-1, 1]) { const [ax, , az] = P(s * 0.34, 0.02, 0); crate(f, ax, az, a, 0.13, 0.75, y + 0.53, y + 0.56, WHITE); const [bx, , bz] = P(s * 0.31, 0.33, 0); crate(f, bx, bz, a, 0.04, 0.1, y, y + 0.53, WHITE); const [cx, , cz] = P(s * 0.31, -0.4, 0); crate(f, cx, cz, a, 0.04, 0.1, y, y + 0.53, WHITE); }
}
/** Square white garden table on one foot, with four chairs. */
function gardenTable(f, x, z, y, a) {
  crate(f, x, z, a, 0.8, 0.8, y + 0.7, y + 0.73, WHITE); crate(f, x, z, a, 0.07, 0.07, y, y + 0.7, WHITE); crate(f, x, z, a, 0.5, 0.5, y, y + 0.03, WHITE);
  for (let k = 0; k < 4; k++) {
    const b = a + k * 1.571, spot = (d) => [x + Math.sin(b) * d, z + Math.cos(b) * d];
    crate(f, ...spot(0.72), b, 0.42, 0.42, y + 0.4, y + 0.44, WHITE); // seat
    crate(f, ...spot(0.93), b, 0.42, 0.04, y + 0.44, y + 0.85, WHITE); // back
    for (const d of [0.55, 0.9]) crate(f, ...spot(d), b, 0.4, 0.03, y, y + 0.4, WHITE); // legs
  }
}
/** Three-sided blind on two arms over a window `w` wide. */
function awning(p, f, e, t, w, y, fall = 0.85, out = 1.35) {
  const P = (u, v, d) => { const [x, z] = on(e, t + u, d); return [x, y + v, z]; }, h = w / 2, N = [e.n[0], 0.9, e.n[1]], F = [e.n[0], 0, e.n[1]], back = (n) => n.map((v) => -v);
  f.quad(CLOTH, P(-h, 0, 0.08), P(h, 0, 0.08), P(h, -fall, out), P(-h, -fall, out), N); f.quad(FOLD, P(-h, -0.02, 0.08), P(h, -0.02, 0.08), P(h, -fall - 0.02, out), P(-h, -fall - 0.02, out), back(N));
  f.quad(CLOTH, P(-h, -fall - 0.2, out), P(h, -fall - 0.2, out), P(h, -fall, out), P(-h, -fall, out), F); f.quad(FOLD, P(-h, -fall - 0.2, out), P(h, -fall - 0.2, out), P(h, -fall, out), P(-h, -fall, out), back(F));
  f.block(...on(e, t), ...e.n, w + 0.1, y - 0.04, y + 0.1, 0.14, STEEL);
  for (const s of [-h, h]) p.limb(P(s, -fall - 0.05, 0.04), P(s, -fall, out), 0.018, 0.018, WHITE, 5);
}

function house(p, f, drop, ground) {
  const s = edges(RING), [front, east] = s, bend = s.slice(3, 10), west = s[10], block = s[12], north = s[13], fine = f.fine ?? f;
  f.walls(BLOCK, -drop, ROOF + 0.02, WALL); f.walls(HALL, -drop, HIGH + 0.02, WALL); f.walls(TAIL, -drop, LOW + 0.02, WALL); f.band(RING, -drop, 0.3, 0.03, FOOT);
  const pane = { frame: WHITE, fw: 0.07, out: 0.05, bars: [1, 0], sill: 0.09, depth: 0.12, lit: 0.4 }, wide = { ...pane, bars: [0, 0], fw: 0.08, lit: 0.7, sill: 0.12, depth: 0.15 };
  const T = (d) => front.len - d; // metres from the north-east corner
  // North: casements in even steps, three narrow ones over the way in.
  for (const d of [2.05, 3.5, 4.9, 6.35, 7.8, 9.2]) f.window(...on(front, T(d)), ...front.n, UPPER, 0.98, 1.38, pane);
  for (const d of [10.65, 11.6, 12.45]) f.window(...on(front, T(d)), ...front.n, UPPER, 0.62, 1.38, { ...pane, bars: [0, 0] });
  for (const d of [2.05, 3.5, 4.9, 6.35, 7.8]) f.window(...on(front, T(d)), ...front.n, SILL, 0.98, 1.38, pane);
  f.window(...on(front, T(12)), ...front.n, SILL - 0.4, 1.1, 1.78, pane); f.block(...on(front, T(4.6)), ...front.n, 1.1, 1.05, 1.4, 0.03, FOLD);
  { // Timber porch round the door, steps up to it.
    const t = T(10), [x, z] = on(front, t), [nx, nz] = front.n; p.steps(x, z, nx, nz, 2.3, DOOR, 1.3);
    f.window(x, z, nx, nz, DOOR + 0.02, 1.35, 2.15, { door: true, glass: TEAK, panes: true, fan: false, frame: TEAK, fw: 0.12, out: 0.08, bars: [1, 0] });
    for (const u of [-1.02, 1.02]) f.block(...on(front, t + u), nx, nz, 0.12, DOOR, DOOR + 2.5, 1.05, TEAK);
    const roof = [[-1.3, 0], [1.3, 0], [1.3, 1.35], [-1.3, 1.35]].map(([u, d]) => on(front, t + u, d)); f.walls(roof, DOOR + 2.5, DOOR + 2.66, TEAK); f.quad(FELT, ...roof.map(([a, b]) => [a, DOOR + 2.66, b]), [0, 1, 0]); f.quad(TEAK, ...roof.map(([a, b]) => [a, DOOR + 2.5, b]), [0, -1, 0]);
    p.ball(0.13, GLOBE, ...((q) => [q[0], DOOR + 2.1, q[1]])(on(front, t + 1.35, 0.2)));
  }
  // The block in the corner: three wide windows under awnings on each side, the words over them.
  for (const e of [block, north]) {
    const m = e.len / 2;
    for (const u of [-3.05, 0, 3.05]) { f.window(...on(e, m + u), ...e.n, 1.02, 2.25, 2.25, wide); awning(p, fine, e, m + u, 2.6, 3.42); }
    letters(fine, e, -4.12, 3.68, 0.62, 'CAFÉ & RESTAURANG', LETTER, 0.07);
    for (const u of e === block ? [-3.05, 0, 3.05] : [-0.55, 2.9]) f.window(...on(e, m + u), ...e.n, UPPER, 2.2, 1.42, { ...wide, lit: 0.4 });
  }
  // South-west: wide panes in every facet of the rounded end but the first, where the low rooms stand.
  for (const e of bend) f.window(...on(e, e.len / 2), ...e.n, 1.1, e.len - 0.75, 2.1, { ...wide, bars: [e.len > 3 ? 1 : 0, 0] });
  for (const t of [3.3, 8.6]) f.window(...on(west, west.len - t), ...west.n, 0.12, 2.6, 2.9, { ...wide, fw: 0.1, bars: [2, 1], sill: 0 });
  f.window(...on(west, west.len - 5.95), ...west.n, 1.1, 1.5, 1.92, wide);
  // The east side, towards the drive: casements, goods door, a steel stair to the upper floor.
  for (let i = 0; i < 17; i++) { const t = 3.1 + i * 1.95; if (i < 5 && i !== 2) f.window(...on(east, t), ...east.n, UPPER, 0.98, 1.38, pane); if (i !== 2 && i !== 8 && i !== 9) f.window(...on(east, t), ...east.n, SILL + (i > 9 ? 0 : 0.3), 0.98, i > 9 ? 1.38 : 1.08, pane); }
  { const [x, z] = on(east, 3.1 + 8.5 * 1.95), y = ground(x + 1, z) - 0.02; f.window(x, z, ...east.n, y, 1.9, 2.3, { door: true, glass: paint('#6d6f6c', 0), frame: EAVE, fw: 0.08, out: 0.06, bars: [1, 0], fan: false }); f.block(x, z, ...east.n, 2.8, y + 2.6, y + 2.74, 1.3, FELT); }
  {
    const [x, z] = on(east, 3.1 + 2 * 1.95), top = UPPER - 0.75, foot = ground(x + 1.2, z + 7), n = 20, run = 5.4, at = (k) => [x + 0.95, top + ((foot - top) * k) / n, z + 0.8 + (run * k) / n];
    f.window(x, z, ...east.n, top, 0.95, 2.1, { door: true, glass: paint('#76634f', 0), frame: WHITE, fw: 0.07, bars: [1, 0], fan: false });
    p.box(1.5, 0.08, 1.6, STEEL, x + 0.78, top - 0.05, z); for (const o of [-0.7, 0.7]) p.limb([x + 1.45, foot - 0.3, z + o], [x + 1.45, top + 1, z + o], 0.035, 0.035, STEEL, 6);
    for (let k = 1; k < n; k++) crate(fine, ...((q) => [q[0], q[2]])(at(k)), 0, 1, 0.27, at(k)[1] - 0.03, at(k)[1], STEEL);
    for (const o of [-0.5, 0.5]) { const a = at(0), b = at(n); p.limb([a[0] + o, a[1] - 0.05, a[2]], [b[0] + o, b[1], b[2]], 0.05, 0.05, STEEL, 4); p.limb([a[0] + o, a[1] + 0.95, a[2]], [b[0] + o, b[1] + 0.95, b[2]], 0.022, 0.022, STEEL, 5); for (let k = 0; k <= n; k += 4) { const q = at(k); p.limb([q[0] + o, q[1], q[2]], [q[0] + o, q[1] + 0.95, q[2]], 0.018, 0.018, STEEL, 4); } }
    p.limb([x + 1.45, top + 0.95, z - 0.75], [x + 1.45, top + 0.95, z + 0.75], 0.022, 0.022, STEEL, 5); p.limb([x + 0.1, top + 0.95, z - 0.75], [x + 1.45, top + 0.95, z - 0.75], 0.022, 0.022, STEEL, 5);
  }
  // The block: a low hipped roof, and a flat strip over the part that stands forward in the north.
  const LEVEL = [0, 1, 0], sheet = (hex, y, ring) => lid(f, ring, [0, 1].map((k) => ring.reduce((n, v) => n + v[k], 0) / ring.length), y, hex);
  const trim = (ring, y, out = 0.42) => { f.band(ring, y, y + 0.16, out, EAVE); f.band(ring, y + 0.16, y + 0.25, out + 0.05, FELT); };
  trim(BLOCK, ROOF); sheet(ROOFING, ROOF + 0.23, [[A[0] - 0.4, A[1] - 0.4], [B[0] + 0.4, B[1] - 0.4], [B[0] + 0.4, -15], [A[0] - 0.4, -15]]);
  f.slope(rect(-13.7, 9.45, -15.45, -4.6), rect(-8.3, 4.1, -10.05, -10), ROOF + 0.24, ROOF + 1.35, ROOFING);
  // The high floor: its roof rises from the curve to a flat top along the east side, with a step at the edge of that; the machines stand on it.
  trim(HALL, HIGH); trim(TAIL, LOW, 0.2); sheet(ROOFING, LOW + 0.24, p.grow(TAIL, 0.2));
  const outer = p.grow(HALL, 0.42).slice(1), inner = [[9.3, 11.4], [5.4, 11.2], [4, 10.8], [2.8, 10.1], [1.4, 9.1], [0.3, 7.7], [-0.8, 6], [-1.6, 3.4], [-1.9, 0.6], [-0.7, -5]], rise = HIGH + 1.15, top = rise + 0.4;
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]], n = [c[1] - d[1], 0, d[0] - c[0]]; // out of the step, towards the curve
    f.quad(ROOFING, [a[0], HIGH + 0.24, a[1]], [b[0], HIGH + 0.24, b[1]], [c[0], rise, c[1]], [d[0], rise, d[1]], LEVEL);
    f.quad(BOX, [d[0], rise - 0.05, d[1]], [c[0], rise - 0.05, c[1]], [c[0], top, c[1]], [d[0], top, d[1]], n);
  }
  sheet(ROOFING, top, [[9.3, -5], ...inner]); f.quad(WALL, [9.3, HIGH, 11.4], [9.3, HIGH, -5], [9.3, top, -5], [9.3, top, 11.4], [1, 0, 0]); f.tri(WALL, [9.3, HIGH, 19.6], [9.3, HIGH, 11.4], [9.3, rise, 11.4], [1, 0, 0]);
  for (const [x, z, w, h, d] of [[6.4, 6.9, 5.2, 1.3, 6], [6.2, -2.7, 4.8, 0.7, 3.2], [2.2, -3.6, 1.6, 1, 1.4]]) { p.box(w, h, d, BOX, x, top + h / 2, z); p.box(w + 0.1, 0.08, d + 0.1, PALE, x, top + h, z); }
  p.box(0.9, 1.6, 0.7, paint('#8a5238', 'brick'), 3.1, ROOF + 1.3, -12.2); for (const [x, z] of [[4, 1.6], [2.4, 0.8], [6.4, 1.8]]) p.cyl(0.22, 0.22, 0.6, 10, BOX, x, top + 0.3, z);
  for (const [e, t] of [[front, 0.35], [front, T(0.35)], [east, 0.3], [east, 12], [north, 0.25], [north, north.len - 0.25], [block, 0.25]]) f.drain(e, t, 0, ROOF, { out: 0.03, hex: PIPE });
  terrace(p, f, fine, ground);
}

function terrace(p, f, fine, ground) {
  // Slabs laid on the ground between the house and the path round it.
  const inner = [[-13.3, -15], [-13.3, -10], [-13.3, -5], [-9.2, -5], [-9, 0.7], [-8.7, 6.35], [-8.2, 9.6], [-7.15, 12.75], [-5.45, 15.25], [-3.5, 17.15]], outer = [[-17.3, -14.2], [-17.8, -10.8], [-18.3, -7], [-18.3, -3.5], [-18.2, 0.7], [-18, 6.3], [-17, 11.4], [-14.8, 16.8], [-11.6, 21.2], [-7.5, 24.6]];
  const pave = (a, b, c, d, n, m) => { p.bare(a, b, c, d); const q = (u, v) => { const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, z = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v; return [x, ground(x, z) + 0.05, z]; }; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) f.quad(PAVE, q(i / n, k / m), q((i + 1) / n, k / m), q((i + 1) / n, (k + 1) / m), q(i / n, (k + 1) / m), [0, 1, 0]); };
  for (let i = 0; i + 1 < inner.length; i++) pave(inner[i], inner[i + 1], outer[i + 1], outer[i], 3, 4);
  pave([-4.1, -15.05], [-13.3, -15.05], [-15, -17.6], [-4.1, -18.5], 5, 2);
  // Plum-coloured posts under the canvas, one row along its outer edge.
  const IN = 3.35, OUT = 2.35, posts = RIM.map((v, i) => [v, SHELTER[i]]); // each post, and the place on the wall behind it
  const between = ([a, b], t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  posts.splice(1, 0, ...[1 / 3, 2 / 3].map((t) => [between(RIM, t), between(SHELTER, t)])); // two more along the straight wall
  posts.forEach(([a, b], i) => {
    const y = ground(...a); p.box(0.16, OUT - y + 0.1, 0.16, PLUM, a[0], (OUT + y - 0.1) / 2, a[1]); p.limb([b[0], IN, b[1]], [a[0], OUT, a[1]], 0.045, 0.045, PLUM, 4);
    if (!i) return;
    const [c, d] = posts[i - 1], n = [a[1] - c[1], 0, c[0] - a[0]], P = (v, h) => [v[0], h, v[1]]; p.limb(P(c, OUT), P(a, OUT), 0.06, 0.06, PLUM, 4);
    for (const [o, s, hex] of [[0.07, 1, CLOTH], [0.05, -1, FOLD]]) { f.quad(hex, P(d, IN + o), P(b, IN + o), P(a, OUT + o), P(c, OUT + o), [0, s, 0]); f.quad(hex, P(c, OUT + o), P(a, OUT + o), P(a, OUT - 0.2), P(c, OUT - 0.2), n.map((v) => -v * s)); }
  });
  for (const [x, z] of SHADES) umbrella(p, f, x, z, ground(x, z) + 0.05, hash01(x) * 0.5, 3.5);
  for (const [x, z] of LAWN) umbrella(p, f, x, z, ground(x, z), 0.4, 3.2);
  for (const [x, z] of CLOSED) { const y = ground(x, z); p.cyl(0.03, 0.03, 3, 6, WHITE, x, y + 1.5, z); p.cyl(0.07, 0.24, 1.9, 8, FOLD, x, y + 2, z); crate(fine, x, z, 0, 0.6, 0.6, y, y + 0.1, STONE); }
  const seats = [...SHADES.flatMap(([x, z]) => (x < -16 ? [[x - 0.2, z + 0.6]] : [[x - 1, z - 0.8], [x + 1, z + 0.9]])), ...LAWN.map(([x, z]) => [x + 0.5, z + 0.7]), [-12, -17.4], [-8.4, -17.1], [-5.2, -16.9], [-11.6, -3], [-11.8, 0.6], [-11.6, 4.4], [-11, 8.4], [-9.8, 12.2], [-7.8, 15.6], [-5, 18.4], [-15.8, 8.6], [-12.7, 16.9]];
  seats.forEach(([x, z], i) => table(p, fine, x, z, ground(x, z) + 0.05, i * 1.3, i % 3 ? 3 : 4, i % 5 < 3 ? CANE : WICKER));
  // White garden tables on the lawn north of the house, in no order, as the aerial photo shows them.
  GARDEN.forEach(([x, z], i) => gardenTable(fine, x, z, ground(x, z), hash01(i * 5.3) * 1.57));
  BUSH.forEach(([x, z, r, h], i) => shrub(fine, x, z, r, h, ground(x, z), i + 1));
  for (const [x, z] of [[-13.9, -15.7], [-13.9, -4.4], [-9.3, 10.4], [-3.4, -18.6]]) { const y = ground(x, z) + 0.05; p.cyl(0.3, 0.21, 0.45, 12, POT, x, y + 0.22, z); shrub(fine, x, z, 0.34, 0.75, y + 0.35, x + 40); }
  // A low lath fence below the windows in the north, on the lawn's side.
  for (let x = 1.6; x < 8.9; x += 0.16) { const y = ground(x, -19.7); crate(fine, x, -19.7, 0, 0.07, 0.025, y + 0.12, y + 0.95, LATH); }
  for (const x of [1.6, 4, 6.4, 8.8]) p.box(0.09, 1.3, 0.09, LATH, x, ground(x, -19.7) + 0.45, -19.76); for (const h of [0.3, 0.78]) p.limb([1.5, ground(1.5, -19.7) + h, -19.73], [8.9, ground(8.9, -19.7) + h, -19.73], 0.025, 0.025, LATH, 4);
  // White globes on short posts.
  for (const [x, z] of LAMPS) { const y = ground(x, z); p.cyl(0.04, 0.06, 2.5, 8, STEEL, x, y + 1.25, z); p.cyl(0.11, 0.05, 0.14, 8, STEEL, x, y + 2.5, z); p.lathe([[0, -0.21], [0.13, -0.17], [0.2, -0.06], [0.2, 0.06], [0.13, 0.17], [0, 0.21]], 12, GLOBE, x, y + 2.76, z); }
  { // The flag.
    const [x, z] = POLE, y = ground(x, z), H = 11.5, cols = 10; p.limb([x, y - 0.4, z], [x, y + H, z], 0.08, 0.04, WHITE, 8); p.ball(0.09, C.gold, x, y + H + 0.06, z); p.cyl(0.24, 0.28, 0.4, 8, STONE, x, y + 0.1, z);
    const BLUE = paint('#2c5a86', 0), YELLOW = paint('#d8b43c', 0), us = [0, 0.3125, 0.4375, 1], vs = [0, 0.4, 0.6, 1], F = (u, v) => [x - 0.07 - u * 2.2 * 0.93, y + H - 0.3 - v * 1.4 - u * 0.32 - u * u * 0.12, z + Math.sin(u * 7 + v * 0.7) * 0.17 * Math.sqrt(u) + u * 0.5];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const n = Math.max(1, Math.round((us[a + 1] - us[a]) * cols)); for (let i = 0; i < n; i++) { const u = us[a] + ((us[a + 1] - us[a]) * i) / n, w = us[a] + ((us[a + 1] - us[a]) * (i + 1)) / n; for (const d of [-1, 1]) f.quad(a === 1 || b === 1 ? YELLOW : BLUE, F(u, vs[b]), F(w, vs[b]), F(w, vs[b + 1]), F(u, vs[b + 1]), [0, 0, d]); } }
  }
}

/** The low pavilion between terrace and pond, and the row of white chairs along the shore. */
function pavilion(p, f, drop, ground) {
  const EAVES = 2.65, PEAK = 4.1, fine = f.fine ?? f, mid = [0, 1].map((k) => HUT.reduce((n, v) => n + v[k], 0) / 4);
  f.band(HUT, -drop, 0.35, 0.06, STONE); f.walls(HUT, 0.35, 0.8, TEAK);
  edges(HUT).forEach((e, k) => {
    const n = Math.round(e.len / 1.15);
    for (let i = 0; i < n; i++) { const a = on(e, (e.len * i) / n), b = on(e, (e.len * (i + 1)) / n); f.quad([LIT, ROOM, UNLIT][Math.floor(hash01(k * 7 + (i >> 1) * 3.1) * 2.5)], [a[0], 0.8, a[1]], [b[0], 0.8, b[1]], [b[0], EAVES, b[1]], [a[0], EAVES, a[1]], [e.n[0], 0, e.n[1]]); f.block(...a, ...e.n, 0.08, 0.35, EAVES, 0.07, STEEL); }
    f.block(...on(e, e.len / 2), ...e.n, e.len, 0.78, 0.86, 0.09, STEEL); f.block(...on(e, e.len / 2), ...e.n, e.len, 2.02, 2.08, 0.06, STEEL);
  });
  const e = edges(HUT).reduce((a, b) => (b.n[0] > a.n[0] ? b : a)), d = on(e, e.len / 2); f.window(...d, ...e.n, 0.1, 1.5, 2.1, { door: true, glass: TEAK, panes: true, fan: false, frame: STEEL, fw: 0.08, out: 0.1, bars: [1, 0], depth: 0 });
  // A low hipped roof in green sheet with a small white lantern.
  const lip = p.grow(HUT, 0.55), top = HUT.map((v) => [mid[0] + (v[0] - mid[0]) * 0.16, mid[1] + (v[1] - mid[1]) * 0.16]); f.band(HUT, EAVES - 0.02, EAVES + 0.14, 0.55, EAVE); f.slope(lip, top, EAVES + 0.14, PEAK, SHEET);
  lip.forEach((v, i) => p.limb([v[0], EAVES + 0.16, v[1]], [top[i][0], PEAK + 0.02, top[i][1]], 0.05, 0.05, SHEET, 4));
  f.walls(top, PEAK - 0.1, PEAK + 0.5, WHITE); f.quad(SHEET, ...top.map((v) => [v[0], PEAK, v[1]]), [0, 1, 0]); { const g = p.grow(top, 0.15); g.forEach((a, i) => { const b = g[(i + 1) % 4]; f.tri(SHEET, [a[0], PEAK + 0.5, a[1]], [b[0], PEAK + 0.5, b[1]], [mid[0], PEAK + 0.85, mid[1]], [0, 1, 0]); f.tri(WHITE, [a[0], PEAK + 0.5, a[1]], [b[0], PEAK + 0.5, b[1]], [mid[0], PEAK + 0.5, mid[1]], [0, -1, 0]); }); }
  const hedge = edges(HUT).reduce((a, b) => (b.n[1] < a.n[1] ? b : a)); for (let t = 0.5; t < hedge.len; t += 0.85) { const [x, z] = on(hedge, t, 0.75); shrub(fine, x, z, 0.55, 0.95, ground(x, z), t + 9); }
  SEATS.forEach(([x, z, a]) => lounger(fine, x, z, ground(x, z), a));
}
/** Two groups of chairs on the grass, looking over the water to the north. */
const SEATS = [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13].map((i) => {
  const a = own(-1195.2, 2631.6), b = own(-1209.6, 2639.4), t = i / 13, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2((a[1] - b[1]) / -l, (b[0] - a[0]) / l) + (hash01(i * 3.7) - 0.5) * 0.25];
});
const spot = ([x, z], r = 0.12) => rect(x - r, x + r, z - r, z + r);

export default [
  { name: 'Restaurant by the big pond', at: ORIGIN, origin: ORIGIN, heading: TURN, door: [-9, -18.5], gates: false, fine: true,
    solids: [spot(POLE, 0.2), ...LAMPS.map((v) => spot(v)), ...[...SHADES, ...LAWN, ...CLOSED].map((v) => spot(v, 0.35)), rect(9, 10.5, -14.5, -5.2), TAIL], build: house },
  { name: 'Pavilion by the big pond', at: [-1204.6, 2656], origin: ORIGIN, heading: TURN, door: [-22, 8], gates: false, fine: true, build: pavilion },
];
