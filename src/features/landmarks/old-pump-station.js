// The old pump station of 1923 on Volrat Thamsgatan, and its northern wing of 1985. One floor of yellow brick with deep level joints and arched windows under a high roof of green copper
// with dormers; over the door a gable front with a curved top. The wing: beige render, tall green windows, a low roof of pale sheet, joined by a glazed link.
// Both stand in a hollow two metres below the pavement, behind a wall with a railing. The game's smooth ground knows nothing of it: `pits` opens the ground there.
// From two photos in the city's plan description of 2015, the outline and eaves of the city's survey, its laser scan of the ground and the aerial photo of 2025. Guesses: the eastern sides, the height of the roofs.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges, rect } from './facade.js';

const BRICK = paint('#b8a77a', 'brick'), JOINT = paint('#6f5f49', 0), SILL = paint('#8d8a80', 'granite'), COPPER = paint('#749c8b', 'copper'), SEAM = paint('#84a999', 'copper'), TIMBER = paint('#3a332d', 0), WHITE = paint('#e4e1d6', 0);
const RENDER = paint('#c9b896', 'trim'), RELIEF = paint('#a99a7c', 0), GREEN = paint('#5f8279', 0), SHEET = paint('#a4b8ac', 'copper'), BASE = paint('#7e7466', 'step'), STONE = paint('#a39c8c', 'granite'), IRON = paint('#2b2f31', 0), RAIL = paint('#7f878b', 0);
const SOIL = paint('#5d5644', 0), WALL = paint('#85807a', 'rubble'), COPING = paint('#9b978e', 'granite'), STEP = paint('#8f8b82', 'step'), DARK = paint('#1f2224', 0);

// Local: x along the front from the old house's northern corner to the south, z out to the street; y = 0 lies 44 m above the sea.
const L = 16.83, D = -9.71, EAVES = 4.9, RIDGE = 11.2, INSET = 5.5, MID = D / 2;
const OLD = rect(0, L, D, 0), WING = rect(-19.9, -2.4, -9.95, -0.1), LINK = rect(-2.45, 0.05, -7.65, -2.45), WING_EAVES = 4.6, FOOT = -4.6;
const FLOOR = [[-21, -0.95], [-2, -1], [1, -0.9], [3, -0.25], [5, 0.25], [8, 0.55], [22, 0.4]]; // the hollow's ground along the front, laser scan
const SOUTH = 19.6, NORTH = -20.4, edge = (x) => 1.84 + (x + 8.77) * 0.083; // where the retaining wall stands
const floor = (x) => { const i = Math.max(1, FLOOR.findIndex(([a]) => a >= x)), [a, y] = FLOOR[i - 1], [b, w] = FLOOR[i]; return y + ((w - y) * (x - a)) / (b - a); };
const thin = (a, b, w = 0.12) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [((b[1] - a[1]) / l) * w, (-(b[0] - a[0]) / l) * w]; return [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]; };
const CORNER = [SOUTH, edge(SOUTH)], BACK = [SOUTH, -8], START = [NORTH, edge(NORTH)];
const PITS = [[[NORTH, -0.4], [SOUTH, -0.4], CORNER, START], [[L - 0.3, -8], [SOUTH, -8], [SOUTH, -0.4], [L - 0.3, -0.4]], [[-2.6, -2.7], [0.2, -2.7], [0.2, -0.4], [-2.6, -0.4]]]; // the last: before the glazed link, which stands back

export default [{
  name: 'Old pump station', at: [1155, 1692], origin: [1149, 1687.6], heading: -69.85, door: [8.4, 0], sea: 44, build,
  pits: PITS,
  fences: PITS, // all of it, not only the railing: street-details.js would lay its pavement on over the hollow as far as the house
  hedges: [[-14.5, 9], [-6.5, 5], [13, 6]].map(([x, len]) => ({ x, z: edge(x) - 0.55, rot: Math.PI / 2, len, kind: 'hedge', luck: 0.4, h: 0.9, wide: 0.8, top: floor(x) })),
}];

function build(p, f, drop) {
  const foot = Math.min(FOOT, -drop - 0.5);
  old(p, f, foot); wing(f, foot); link(f, foot); yard(p, f);
}

/** The house of 1923. */
function old(p, f, foot) {
  f.walls(OLD, foot, EAVES, BRICK);
  const [east, south, west, north] = [[0, -1], [1, 0], [0, 1], [-1, 0]].map((n) => edges(OLD).find((e) => Math.abs(e.n[0] - n[0]) + Math.abs(e.n[1] - n[1]) < 0.01));
  const SPRING = 3.05, along = (e, x, z) => Math.hypot(x - e.a[0], z - e.a[1]);
  /** An arched window or door and the fan of joints round it. */
  const arch = (e, t, w, y, o = {}) => {
    const h = SPRING + w / 2 - y;
    f.window(...at(e, t), ...e.n, y, w, h, { arch: true, frame: WHITE, fw: 0.05, out: 0.02, depth: 0.22, bars: [2, 2], bar: WHITE, lit: 0.6, ...o });
    if (!o.door) f.block(...at(e, t), ...e.n, w + 0.35, y - 0.2, y - 0.04, 0.12, SILL);
    for (let k = 0; k <= 8; k++) {
      const a = (Math.PI * k) / 8, c = Math.cos(a), s = Math.sin(a), P = (r, d) => { const [x, z] = at(e, t + c * r + s * d, 0.015); return [x, SPRING + s * r - c * d, z]; }, r0 = w / 2 + 0.1, r1 = w / 2 + 0.62;
      f.quad(JOINT, P(r0, -0.025), P(r1, -0.025), P(r1, 0.025), P(r0, 0.025), [e.n[0], 0, e.n[1]]);
    }
    return [t - w / 2 - 0.12, t + w / 2 + 0.12, y - 0.2, SPRING + w / 2 + 0.66, t, w / 2 + 0.66];
  };
  const cellar = (e, t) => f.window(...at(e, t), ...e.n, 0.95, 0.85, 0.55, { frame: WHITE, fw: 0.05, out: 0.02, depth: 0.15, bars: [1, 0], bar: WHITE, lit: 0 });
  /** Level joints from the ground to the eaves, broken at the windows and their fans. */
  const courses = (e, holes, from) => {
    for (let y = from; y < EAVES - 0.3; y += 0.48) {
      let runs = [[0.05, e.len - 0.05]];
      for (const [a, b, lo, hi, t, r] of holes) {
        if (y < lo || y > hi) continue;
        const w = t !== undefined && y > SPRING ? Math.sqrt(Math.max(0, r * r - (y - SPRING) ** 2)) : (b - a) / 2, m = (a + b) / 2;
        runs = runs.flatMap(([s, q]) => [[s, Math.min(q, m - w)], [Math.max(s, m + w), q]].filter(([u, v]) => v - u > 0.1));
      }
      for (const [s, q] of runs) f.quad(JOINT, ...[[s, y], [q, y], [q, y + 0.05], [s, y + 0.05]].map(([t, h]) => { const [x, z] = at(e, t, 0.012); return [x, h, z]; }), [e.n[0], 0, e.n[1]]);
    }
  };

  { // the front to the street
    const X = (x) => along(west, x, 0), holes = [2, 4.75, 12.1, 14.85].map((x) => arch(west, X(x), 1.35, 2.05));
    for (const x of [11.7, 12.6, 14.4, 15.3]) cellar(west, X(x));
    // the gable front over the door: a little forward, higher than the eaves, under a curved top
    const w = 3.5, c = 8.4, out = 0.35, TOP = EAVES + 1.7, front = edges(rect(c - w / 2, c + w / 2, -4, out)).find((e) => e.n[1] > 0.9);
    f.walls(rect(c - w / 2, c + w / 2, -4, out), foot, TOP, BRICK);
    const n = 14, rise = 0.95, P = (i, z, r = 0) => { const a = (Math.PI * i) / n; return [c - Math.cos(a) * (w / 2 + r), TOP + Math.sin(a) * (rise + r), z]; };
    for (let i = 0; i < n; i++) {
      const m = Math.PI * ((i + 0.5) / n), up = [-Math.cos(m), Math.sin(m) + 0.2, 0];
      f.tri(BRICK, P(i, out), P(i + 1, out), [c, TOP, out], [0, 0, 1]);
      f.quad(TIMBER, P(i, out + 0.4, 0.12), P(i + 1, out + 0.4, 0.12), P(i + 1, out + 0.4, 0.36), P(i, out + 0.4, 0.36), [0, 0, 1]); // the dark cornice
      f.quad(TIMBER, P(i, out, 0.12), P(i + 1, out, 0.12), P(i + 1, out + 0.4, 0.12), P(i, out + 0.4, 0.12), up.map((q) => -q));
      f.quad(COPPER, P(i, out + 0.42, 0.38), P(i + 1, out + 0.42, 0.38), P(i + 1, -4.3, 0.38), P(i, -4.3, 0.38), up);
    }
    for (const s of [-1, 1]) {
      f.block(c + s * (w / 2 - 0.35), out, 0, 1, 0.42, TOP - 0.75, TOP - 0.02, 0.3, STONE); f.block(c + s * (w / 2 - 0.1), out, 0, 1, 0.75, TOP - 0.12, TOP + 0.12, 0.44, TIMBER); // brackets
      f.quad(TIMBER, [c + s * (w / 2 + 0.02), EAVES, out], [c + s * (w / 2 + 0.02), TOP, out], [c + s * (w / 2 + 0.02), TOP, -4], [c + s * (w / 2 + 0.02), EAVES, -4], [s, 0, 0]);
    }
    const m = front.len / 2;
    f.window(...at(front, m), 0, 1, EAVES + 0.15, 0.95, 1.95, { arch: true, frame: WHITE, fw: 0.06, out: 0.03, depth: 0.2, bars: [1, 3], bar: WHITE, lit: 1 });
    f.window(...at(front, m), 0, 1, 1.35, 1.4, 2.75, { arch: true, glass: WHITE, frame: STONE, fw: 0.14, out: 0.05, depth: 0.3, bars: [1, 1], bar: RELIEF, door: true });
    f.block(...at(front, m), 0, 1, 0.75, EAVES - 0.62, EAVES - 0.05, 0.2, STONE); f.block(...at(front, m), 0, 1, 0.5, EAVES - 0.95, EAVES - 0.55, 0.16, STONE); // a stone shield, left plain
    f.block(...at(front, m - 1.15), 0, 1, 0.2, 4.1, 4.5, 0.28, IRON); // lantern
    const door = [m - 0.9, m + 0.9, 1, 4.25];
    courses(front, [door, [m - 0.6, m + 0.6, EAVES - 1, TOP + 1]], 0.2);
    courses(west, [...holes, [X(c) - w / 2, X(c) + w / 2, -9, 99]], 0.2);
    for (let k = 0; k < 5; k++) f.block(c, out, 0, 1, 1.9, foot, 1.33 - k * 0.17, 0.75 + k * 0.3, STEP); // the steps up from the hollow
    for (const s of [-1, 1]) { // their railing
      const A = [c + s * 0.9, 2.25, out + 0.1], B = [c + s * 0.9, 2.2, out + 0.75], C = [c + s * 0.9, 1.5, out + 1.95]; p.limb(A, B, 0.025, 0.025, IRON, 5); p.limb(B, C, 0.025, 0.025, IRON, 5);
      for (let k = 0; k <= 8; k++) { const q = k / 8, z = out + 0.75 + 1.2 * q; p.limb([A[0], 1.3 - 0.75 * q, z], [A[0], 2.2 - 0.7 * q, z], 0.012, 0.012, IRON, 4); }
    }
  }
  for (const [e, list] of [[south, [1.9, 4.85, 7.8]], [east, [2, 4.75, 8.4, 12.1, 14.85]], [north, []]]) {
    const holes = list.map((t, i) => (e === south && i === 1 ? arch(e, t, 1.35, 1.15, { bars: [2, 4] }) : arch(e, t, 1.35, 2.05)));
    for (const t of list) if (e === east || t !== 4.85) cellar(e, t);
    courses(e, holes, e === east ? -2.2 : -0.28);
  }

  // The roof: a wide dark eave, a foot that is less steep, then up to the ridge.
  const lip = p.grow(OLD, 0.6), knee = p.grow(OLD, -0.75), K = EAVES + 0.95;
  f.band(OLD, EAVES - 0.38, EAVES + 0.02, 0.52, TIMBER); f.band(p.grow(OLD, 0.5), EAVES - 0.02, EAVES + 0.09, 0.1, SEAM); f.slope(lip, knee, EAVES + 0.08, K, COPPER);
  const R0 = [INSET, RIDGE, MID], R1 = [L - INSET, RIDGE, MID], k = 0.75, up = [0, 1, 0], c = [[k, K, -k], [L - k, K, -k], [L - k, K, D + k], [k, K, D + k]];
  f.quad(COPPER, c[0], c[1], R1, R0, up); f.quad(COPPER, c[3], c[2], R1, R0, up); f.tri(COPPER, c[0], c[3], R0, up); f.tri(COPPER, c[1], c[2], R1, up);
  p.limb(R0, R1, 0.07, 0.07, SEAM, 6); for (const [a, b] of [[c[0], R0], [c[3], R0], [c[1], R1], [c[2], R1]]) p.limb(a, b, 0.05, 0.05, SEAM, 5);

  /** A dormer of dark timber with a pair of white casements under a curved lid; `o`: outward, x and z of its front. */
  const dormer = (x, z, nx, nz) => {
    const y = K + 0.05, w = 1.35, h = 1.35, n = 8, deep = 2.4, Q = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d], N = [nx, 0, nz];
    f.quad(TIMBER, Q(-w / 2, -0.3, 0), Q(w / 2, -0.3, 0), Q(w / 2, h, 0), Q(-w / 2, h, 0), N);
    for (const s of [-1, 1]) f.quad(TIMBER, Q((s * w) / 2, -0.3, 0), Q((s * w) / 2, h, 0), Q((s * w) / 2, h, -deep), Q((s * w) / 2, -0.3, -deep), [nz * s, 0, -nx * s]);
    const A = (i, r, d) => { const a = (Math.PI * i) / n; return Q(Math.cos(a) * (w / 2 + r), h + Math.sin(a) * (0.36 + r * 0.6), d); };
    for (let i = 0; i < n; i++) {
      const a = Math.PI * ((i + 0.5) / n), out = [nz * Math.cos(a), Math.sin(a) + 0.3, -nx * Math.cos(a)];
      f.tri(TIMBER, A(i, 0, 0), A(i + 1, 0, 0), Q(0, h, 0), N); f.quad(TIMBER, A(i, 0, 0.16), A(i + 1, 0, 0.16), A(i + 1, 0.16, 0.16), A(i, 0.16, 0.16), N); f.quad(COPPER, A(i, 0.16, 0.18), A(i + 1, 0.16, 0.18), A(i + 1, 0.16, -deep), A(i, 0.16, -deep), out);
    }
    f.window(x, z, nx, nz, y + 0.02, 0.85, 1.45, { arch: 0.25, frame: WHITE, fw: 0.07, out: 0.05, bars: [1, 0], bar: WHITE, lit: 0.4 });
  };
  for (const x of [3.5, 13.3]) dormer(x, -0.95, 0, 1);
  for (const x of [3.8, 8.4, 13]) dormer(x, D + 0.95, 0, -1);
  dormer(L - 0.95, MID, 1, 0); dormer(0.95, MID, -1, 0);
  for (const x of [INSET + 0.2, L - INSET - 0.2]) { // chimneys clad in copper
    const b = rect(x - 0.6, x + 0.6, MID - 0.5, MID + 0.5); f.walls(b, RIDGE - 1.2, RIDGE + 2.1, SEAM); f.band(b, RIDGE + 1.85, RIDGE + 2.2, 0.12, COPPER); f.band(b, RIDGE - 0.9, RIDGE + 0.05, 0.1, TIMBER); f.quad(DARK, ...b.map(([a, z]) => [a, RIDGE + 2.12, z]), up);
  }
  f.drain(west, along(west, L - 0.35, 0), foot, EAVES - 0.3, { hex: IRON }); f.drain(west, along(west, 0.35, 0), foot, EAVES - 0.3, { hex: IRON });
}

/** The wing of 1985: two storeys, the lower one half hidden by the hollow and the slope. */
function wing(f, foot) {
  const up = [0, 1, 0], [x0, x1, z0, z1] = [-19.9, -2.4, -9.95, -0.1], m = (z0 + z1) / 2, o = 0.35, E = WING_EAVES, T = E + 2.5, inset = 4.6;
  f.walls(WING, foot, E, RENDER); f.band(WING, E - 0.28, E - 0.12, 0.1, RENDER); f.band(WING, E - 0.12, E, 0.3, RENDER);
  for (const e of edges(WING)) {
    if (e.n[0] > 0.9) continue; // towards the link
    const n = e.len > 12 ? 5 : 3, step = e.len / n;
    f.block(...at(e, e.len / 2), ...e.n, e.len, foot, -0.55, 0.06, BASE);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * step, green = { frame: GREEN, fw: 0.09, out: 0.03, depth: 0.16, bar: GREEN };
      f.window(...at(e, t), ...e.n, 1.75, 1.35, 2.3, { ...green, bars: [1, 2], lit: 0.6 }); f.block(...at(e, t), ...e.n, 1.5, 1.72, 1.98, 0.05, GREEN);
      if (e.n[0] > -0.5) f.window(...at(e, t), ...e.n, -0.5, 1.35, 1.6, { ...green, bars: [1, 1], lit: 0.4 }); // not towards the car park in the north
      for (const s of [-1, 1]) for (const y of [3.85, 3.97, 4.09]) f.block(...at(e, t + s * (step / 2 - (step - 1.7) / 4)), ...e.n, (step - 1.9) / 2, y, y + 0.045, 0.03, RELIEF); // three lines beside the head of every window
    }
    for (const t of n === 5 ? [step, 4 * step] : [0.3]) f.drain(e, t, foot, E - 0.2, { hex: GREEN });
  }
  const lip = [[x0 - o, z0 - o], [x1 + o, z0 - o], [x1 + o, z1 + o], [x0 - o, z1 + o]].map(([x, z]) => [x, E, z]), A = [x0 + inset, T, m], B = [x1 - inset, T, m];
  f.quad(SHEET, lip[0], lip[1], B, A, up); f.quad(SHEET, lip[3], lip[2], B, A, up); f.tri(SHEET, lip[0], lip[3], A, up); f.tri(SHEET, lip[1], lip[2], B, up);
  f.band(WING, E - 0.02, E + 0.05, o, GREEN);
}

/** Steel and glass between the two. */
function link(f, foot) {
  const TOP = 4.4;
  for (const e of edges(LINK)) {
    if (Math.abs(e.n[0]) > 0.5) continue;
    f.quad(UNLIT, ...[[0, foot], [e.len, foot], [e.len, TOP], [0, TOP]].map(([t, y]) => { const [x, z] = at(e, t); return [x, y, z]; }), [0, 0, e.n[1]]); f.grid(e, -1, TOP, 0.85, 5, GREEN, 0.09, 0.03);
    f.block(...at(e, e.len / 2), ...e.n, e.len, foot, -0.9, 0.06, BASE);
  }
  f.quad(SHEET, ...LINK.map(([x, z]) => [x, TOP, z]), [0, 1, 0]);
}

/** The hollow: its ground, the retaining wall and the railing on it. */
function yard(p, f) {
  p.bare([NORTH, -0.4], [SOUTH, -0.4], CORNER, START); p.bare([L - 0.4, -8.2], [SOUTH, -8.2], [SOUTH, 0], [L - 0.4, 0]); p.bare([-2.4, -2.6], [0, -2.6], [0, -0.4], [-2.4, -0.4]);
  const up = [0, 1, 0], N = 20, X = (i) => NORTH + ((SOUTH - NORTH) * i) / N, end = (x) => p.ground(x, BACK[1]), low = Math.min(floor(SOUTH), end(SOUTH));
  for (let i = 0; i < N; i++) { const [a, b] = [X(i), X(i + 1)]; f.quad(SOIL, [a, floor(a), -0.5], [b, floor(b), -0.5], [b, floor(b), edge(b)], [a, floor(a), edge(a)], up); }
  f.quad(SOIL, [L - 0.4, floor(L), -0.5], [SOUTH, floor(SOUTH), -0.5], [SOUTH, end(SOUTH), -8.4], [L - 0.4, end(L - 0.4), -8.4], up); // runs out into the slope
  f.quad(SOIL, [-2.6, floor(-2.6), -0.4], [0.2, floor(0.2), -0.4], [0.2, floor(0.2), -2.7], [-2.6, floor(-2.6), -2.7], up);
  const run = (a, b, y) => { // from a to b with the hollow on the right-hand side
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 2.2)), Q = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], high = (q) => p.ground(...q);
    for (let i = 0; i < n; i++) {
      const [s, q] = [Q(i), Q(i + 1)], e = edges(thin(s, q, 0.17));
      for (const w of e) f.quad(WALL, [w.a[0], Math.min(y(s), y(q)) - 0.3, w.a[1]], [w.b[0], Math.min(y(s), y(q)) - 0.3, w.b[1]], ...[w.b, w.a].map((c) => [c[0], (Math.hypot(c[0] - s[0], c[1] - s[1]) < 0.5 ? high(s) : high(q)) + 0.1, c[1]]), [w.n[0], 0, w.n[1]]);
      const t = thin(s, q, 0.2); f.quad(COPING, ...t.map((c) => [c[0], (Math.hypot(c[0] - s[0], c[1] - s[1]) < 0.5 ? high(s) : high(q)) + 0.12, c[1]]), up);
      // a panel of the railing: two level tubes in a frame with round corners
      const at2 = (u, h) => { const x = s[0] + (q[0] - s[0]) * u, z = s[1] + (q[1] - s[1]) * u; return [x, high(s) + (high(q) - high(s)) * u + 0.1 + h, z]; }, r = 0.028;
      const path = [[0.03, 0], [0.03, 0.85], [0.07, 0.95], [0.93, 0.95], [0.97, 0.85], [0.97, 0]].map((c) => at2(...c)); for (let k = 0; k < 5; k++) p.limb(path[k], path[k + 1], r, r, RAIL, 6);
      p.limb(at2(0.03, 0.5), at2(0.97, 0.5), r * 0.8, r * 0.8, RAIL, 5);
    }
  };
  run(START, CORNER, (q) => floor(q[0])); run(CORNER, BACK, () => low); run([NORTH, -0.1], START, () => floor(NORTH));
  f.quad(WALL, ...[[NORTH - 0.1, -1.4], [-19.8, -1.4], [-19.8, p.ground(-19.8, -0.4) + 0.05], [NORTH - 0.1, p.ground(NORTH, -0.4) + 0.05]].map(([x, y]) => [x, y, -0.38]), [0, 0, 1]); // from the end of the wall to the house
}
