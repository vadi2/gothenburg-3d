// Lorensbergsteatern, 1916: a temple front of plaster with four fluted columns towards the park, the hall behind it, the stage house, and a round end with the dressing rooms.
// Plan from the map. Heights, windows, doors and columns are measured in the drawings of the owner's care plan of 2012 (Higab), colours are read off its photos. The poster is invented.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, LIT, rect } from './facade.js';
import { capitals } from './stroke-letters.js';

const plaster = (hex) => paint(hex, 'ochre'), stone = (hex) => paint(hex, 'step'), flat = (hex) => paint(hex, 0);
const WALL = plaster('#cbb596'), TRIM = plaster('#d6c4a8'), FIELD = plaster('#baa283'), COLUMN = plaster('#d3cfc5'), PLINTH = plaster('#868e98'), SURROUND = plaster('#c6cdd3');
const ROOF = paint('#34383c', 'copper'), TIN = flat('#2b2e31'), GRANITE = stone('#a09b93'), CEMENT = plaster('#a5a199');
const FRAME = flat('#3b2b21'), DOOR = flat('#33251d'), GREY = paint('#4d5359', 'wood'), GREY_BAR = paint('#5b6167', 'wood'), IRON = flat('#1f2122'), INK = flat('#2c2320'), GLOBE = paint('#e9e4d4', 'paneLit'), MINT = flat('#7fb3b4');

const M = -0.1, FLOOR = 1.15, FRONT = -27.2, HALF = 12.48, WIDE = 14.2, HALL = -17.15, END = 25.4; // M = z of the middle; the front, the hall behind it and where that ends
const NICHE = 8.65, BACK = -26.05, LINTEL = 9.6, EAVE = 10.5, RIDGE = 15.85, LOW = 8.6, IN = 1.8; // LOW, EAVE = foot and top of the curved lower roof, which is IN deep
const STAGE = [11.9, 22.1, 10.9], DOORS = [-15.1, -8, -0.94, 6.1], PAIRS = [-11.6, -4.55, 2.54, 9.65], STEPS = 2.76;

const POSTS = [-1, 1].map((s) => rect(-29.25, FRONT, M + s * 9.2 - 0.55, M + s * 9.2 + 0.55));

export default [{
  name: 'Lorensbergsteatern', at: [788.7, 1001.2], origin: [788.7, 1001.2], heading: -44.1, door: [-30.5, 0], fine: true, build: theatre,
  solids: [rect(FRONT - STEPS, FRONT, M - 9.3, M + 9.3), rect(-25.4, HALL, M + HALF, WIDE)],
  hedges: [{ x: -24.6, z: 15.1, rot: 0, len: 7, kind: 'shrubs', luck: 0.4, h: 1.3, wide: 1.3 }],
}];

function theatre(p, f, drop, ground) {
  const fine = f.fine, up = [0, 1, 0];
  /** Points of a wall face: `u` to the right as seen from outside, `v` up, `d` out. */
  const face = (x, z, nx, nz, y = 0) => (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d];
  /** The theatre's window: every pane has a cross and two diagonals. `g` = how far back the glass stands. */
  const star = (x, z, nx, nz, y, w, h, cols, rows, o = {}) => {
    if (!o.bare) f.window(x, z, nx, nz, y, w, h, { frame: FRAME, fw: 0.05, out: 0.02, bars: [cols - 1, rows - 1], thick: 0.045, lit: 0.45, ...o });
    const P = face(x, z, nx, nz, y), N = [nx, 0, nz], a = w / cols, b = h / rows, g = o.g ?? -0.165;
    const bar = (u0, v0, u1, v1) => { const l = Math.hypot(u1 - u0, v1 - v0), q = ((v1 - v0) / l) * 0.012, r = ((u1 - u0) / l) * 0.012; fine.quad(FRAME, P(u0 - q, v0 + r, g), P(u1 - q, v1 + r, g), P(u1 + q, v1 - r, g), P(u0 + q, v0 - r, g), N); };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u = -w / 2 + i * a, v = j * b;
      bar(u, v, u + a, v + b); bar(u + a, v, u, v + b); bar(u + a / 2, v, u + a / 2, v + b); bar(u, v + b / 2, u + a, v + b / 2);
    }
  };
  const wall = (x0, z0, x1, z1, y0, y1, n, hex = WALL) => f.quad(hex, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], n);

  // ---- The front to the park ----
  const front = rect(FRONT, HALL + 0.2, M - HALF, M + HALF), W = [-1, 0, 0];
  for (const s of [-1, 1]) {
    wall(FRONT, M + s * NICHE, FRONT, M + s * HALF, FLOOR, LINTEL, W); wall(FRONT, M + s * NICHE, FRONT, M + s * HALF, -drop, FLOOR, W, PLINTH);
    wall(FRONT, M + s * NICHE, BACK, M + s * NICHE, FLOOR, LINTEL, [0, 0, -s]);
    wall(FRONT, M + s * HALF, HALL, M + s * HALF, FLOOR, LINTEL, [0, 0, s]); wall(FRONT, M + s * HALF, HALL, M + s * HALF, -drop, FLOOR, [0, 0, s], PLINTH);
  }
  wall(BACK, M - NICHE, BACK, M + NICHE, FLOOR, LINTEL, W);
  f.quad(GRANITE, [FRONT, FLOOR, M - NICHE], [BACK, FLOOR, M - NICHE], [BACK, FLOOR, M + NICHE], [FRONT, FLOOR, M + NICHE], up);
  f.quad(TRIM, [FRONT, LINTEL, M - NICHE], [BACK, LINTEL, M - NICHE], [BACK, LINTEL, M + NICHE], [FRONT, LINTEL, M + NICHE], [0, -1, 0]);
  f.walls(front, LINTEL, EAVE, WALL); f.band(front, LINTEL, LINTEL + 0.07, 0.03, TRIM); f.band(front, 10, 10.22, 0.14, TRIM); f.band(front, 10.22, EAVE - 0.02, 0.3, TRIM);
  // Gable: flush with the wall, under a raking cornice, with a fan window.
  f.tri(WALL, [FRONT, EAVE - 0.1, M - HALF], [FRONT, EAVE - 0.1, M + HALF], [FRONT, RIDGE - 0.15, M], W);
  const slope = (z) => EAVE + ((RIDGE - EAVE) * (12.85 - Math.abs(z - M))) / 12.85; // height of the main roof
  for (const s of [-1, 1]) for (const [out, t0, t1] of [[0.34, 0, 0.26], [0.16, 0.26, 0.42]]) {
    const A = (o, t) => [FRONT - o, EAVE - t, M + s * 12.85], B = (o, t) => [FRONT - o, RIDGE - t, M];
    f.quad(TRIM, A(out, t0), B(out, t0), B(out, t1), A(out, t1), W); f.quad(TRIM, A(out, t1), B(out, t1), B(0, t1), A(0, t1), [0, -1, 0]);
  }
  f.window(FRONT, M, -1, 0, 12.4, 2.1, 1.08, { arch: true, frame: FRAME, fw: 0.09, out: 0.05, bars: [0, 0], lit: 0, depth: 0.2 });
  { const P = face(FRONT, M, -1, 0, 12.43); for (let i = 1; i < 6; i++) { const a = (Math.PI * i) / 6, c = Math.cos(a), q = Math.sin(a); fine.quad(FRAME, P(c * 0.3 - q * 0.02, q * 0.3 + c * 0.02, -0.16), P(c * 1.04 - q * 0.02, q * 1.04 + c * 0.02, -0.16), P(c * 1.04 + q * 0.02, q * 1.04 - c * 0.02, -0.16), P(c * 0.3 + q * 0.02, q * 0.3 - c * 0.02, -0.16), W); } }
  f.block(FRONT, M, -1, 0, 2.5, 12.2, 12.32, 0.14, TRIM);

  // Five pairs of doors, French windows over them, and four fluted columns.
  for (let i = -2; i <= 2; i++) {
    const z = M + i * 3.72, P = face(BACK, z, -1, 0);
    f.window(BACK, z, -1, 0, FLOOR, 2.05, 3.08, { frame: FRAME, fw: 0.08, out: 0.05, glass: DOOR, bars: [1, 0], thick: 0.012, bar: IRON });
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const y = FLOOR + 0.45 + k * 0.62, a = s * 0.5;
        fine.quad(LIT, P(a - 0.28, y, -0.175), P(a + 0.28, y, -0.175), P(a + 0.28, y + 0.56, -0.175), P(a - 0.28, y + 0.56, -0.175), W);
        star(BACK, z + a, -1, 0, y, 0.56, 0.56, 1, 1, { bare: true, g: -0.16 });
      }
      p.limb(P(s * 0.1, FLOOR + 0.7, -0.09), P(s * 0.1, FLOOR + 1.6, -0.09), 0.022, 0.022, IRON, 6);
    }
    f.block(BACK, z, -1, 0, 2.42, 4.32, 4.8, 0.1, COLUMN);
    star(BACK, z, -1, 0, 4.86, 2.05, 4.2, 2, 4, { fw: 0.08, out: 0.05, lit: 0.9, glass: LIT });
    for (const v of [4.92, 5.5]) p.limb(P(-1.1, v, 0.2), P(1.1, v, 0.2), 0.018, 0.018, IRON, 4);
    for (let k = 0; k <= 14; k++) fine.block(BACK - 0.19, z - 1.09 + k * 0.1557, -1, 0, 0.014, 4.92, 5.5, 0.014, IRON);
  }
  const flutes = (x, z, r, y0, y1, n, cut) => { const c = Array.from({ length: n * 4 }, (_, i) => { const a = ((i + 0.5) / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r - cut; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }); f.walls(c, y0, y1, COLUMN); };
  for (const i of [-1.5, -0.5, 0.5, 1.5]) { const z = M + i * 3.72, x = FRONT + 0.6; flutes(x, z, 0.6, FLOOR, 9.36, 20, 0.05); p.box(1.42, 0.26, 1.42, COLUMN, x, 9.48, z); }

  // Six steps of granite between two blocks with lamps on fluted posts.
  for (let i = 0; i < 6; i++) { const w = i === 5 ? 9.3 : NICHE, x = FRONT - (i + 1) * (STEPS / 6), r = rect(x, i ? x + STEPS / 6 + 0.02 : BACK - 0.05, M - w, M + w), y = FLOOR - i * (FLOOR / 6); p.prism(r, i === 5 ? -drop : y - 0.5, y + (i ? 0 : 0.004), GRANITE, GRANITE); }
  POSTS.forEach((r) => {
    p.prism(r, -drop, FLOOR, GRANITE, GRANITE);
    const x = -28.2, z = (r[0][1] + r[2][1]) / 2;
    p.box(0.82, 0.12, 0.82, COLUMN, x, FLOOR + 0.06, z); p.cyl(0.3, 0.38, 0.14, 14, COLUMN, x, FLOOR + 0.19, z); flutes(x, z, 0.27, FLOOR + 0.26, 4.4, 12, 0.03); p.box(0.64, 0.12, 0.64, COLUMN, x, 4.46, z);
    p.cyl(0.07, 0.1, 0.12, 8, IRON, x, 4.56, z); p.ball(0.3, GLOBE, x, 4.86, z);
  });

  // Sides of the front part: panes and sunk fields one over another. A name and a poster to the west, over a ramp behind panes of green glass.
  for (const s of [-1, 1]) {
    const z = M + s * HALF, at = [z, 0, s], pane = (x, y, n) => star(x, ...at, y, 0.65, n * 0.66, 1, n), field = (x, y, h) => f.window(x, ...at, y, 0.65, h, { frame: WALL, fw: 0.05, out: 0.004, bars: [0, 0], glass: FIELD, depth: 0.08 });
    for (const x of [-25.25, -23.6]) { pane(x, 3.7, 1); field(x, 4.47, 1.78); pane(x, 6.36, 1); }
    pane(-21.4, 3.7, 1); field(-18.3, 3.7, 1.87); pane(-18.3, 5.68, 2);
    if (s < 0) { field(-21.4, 4.47, 0.44); pane(-21.4, 5.02, 3); field(-19.9, 3.7, 1.21); pane(-19.9, 5.02, 3); } // to the west the poster hangs over these
    for (const x of [-19.9, -18.3]) pane(x, 2.1, 1);
  }
  const west = M + HALF, sign = face(-21.4, west, 0, 1);
  capitals(f, (u, v, d) => sign(u, v + 8.45, d), 'LORENSBERGS', 0.1, 0.07, INK); capitals(f, (u, v, d) => sign(u, v + 7.55, d), 'TEATERN', 0.1, 0.07, INK);
  f.block(-20.6, west, 0, 1, 3.5, 4.55, 6.45, 0.12, IRON); f.block(-20.6, west, 0, 1, 3.4, 4.6, 6.4, 0.13, flat('#e7e2d2'));
  { const P = face(-20.6, west, 0, 1, 4.6), N = [0, 0, 1], q = (hex, u0, u1, v0, v1) => fine.quad(hex, P(u0, v0, 0.14), P(u1, v0, 0.14), P(u1, v1, 0.14), P(u0, v1, 0.14), N); // a yellow sun over blue hills
    q(flat('#e2b93b'), -1.7, 1.7, 0.75, 1.8); q(flat('#315a78'), -1.7, 1.7, 0.42, 0.78);
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, b = a + Math.PI / 8; fine.tri(flat('#f5efe0'), P(0.75, 1.25, 0.145), P(0.75 + Math.cos(a) * 0.36, 1.25 + Math.sin(a) * 0.36, 0.145), P(0.75 + Math.cos(b) * 0.36, 1.25 + Math.sin(b) * 0.36, 0.145), N); }
    q(INK, -1.45, -0.1, 1.2, 1.32); q(INK, -1.45, -0.4, 1, 1.09); q(INK, -1.45, 0.6, 0.18, 0.26); }
  f.window(-24.35, west, 0, 1, FLOOR, 1.1, 2.1, { frame: SURROUND, fw: 0.1, glass: GREY, bars: [1, 0], bar: GREY_BAR, fan: false });
  const ramp = rect(-25.4, HALL, west, WIDE); p.prism(ramp, -drop, FLOOR, CEMENT, CEMENT);
  f.block(-21.28, WIDE - 0.12, 0, 1, 8.2, FLOOR, 2.05, 0.05, MINT); f.back(-21.28, WIDE - 0.12, 0, 1, 8.2, FLOOR, 2.05, MINT); for (let i = 0; i < 7; i++) p.box(0.05, 1, 0.05, IRON, -25.36 + i * 1.36, FLOOR + 0.5, WIDE - 0.16);

  // ---- The hall: sides, and the round end ----
  const CX = 20.37, R = 13.38, SPAN = (67.9 * Math.PI) / 180, FIELDS = 11;
  const bow = Array.from({ length: FIELDS + 1 }, (_, i) => { const a = -SPAN + (2 * SPAN * i) / FIELDS; return [CX + Math.cos(a) * R, M + Math.sin(a) * R]; });
  const ring = [[HALL, -WIDE], [END, -WIDE], ...bow, [END, WIDE], [HALL, WIDE]], all = edges(ring);
  f.walls(ring, FLOOR, LOW, WALL); f.band(ring, -drop, FLOOR, 0.03, PLINTH); f.band(ring, LOW - 0.32, LOW - 0.14, 0.1, TRIM); f.band(ring, LOW - 0.14, LOW, 0.24, TRIM);
  for (const s of [-1, 1]) {
    const z = s * WIDE, w = [z, 0, s], e = all[s < 0 ? 0 : ring.length - 2], along = (x) => (s < 0 ? x - HALL : END - x);
    for (const x of DOORS) {
      f.window(x, ...w, FLOOR, 1.8, 2.15, { frame: SURROUND, fw: 0.33, out: 0.12, glass: GREY, bars: [1, 0], bar: GREY_BAR, fan: false });
      f.block(x, ...w, 2.46, 3.63, 3.72, 0.12, SURROUND); f.block(x, ...w, 2.46, -drop, FLOOR, 0.06, SURROUND);
      const P = face(x, ...w, 3.72), t = (d) => [P(-1.23, 0, d), P(1.23, 0, d), P(0, 0.33, d)], [a, b, c] = t(0.12), [a0, b0, c0] = t(0);
      f.tri(SURROUND, a, b, c, [0, 0, s]); f.quad(SURROUND, a, c, c0, a0, up); f.quad(SURROUND, b, c, c0, b0, up);
      p.ball(0.12, GLOBE, x, 3.76, z + s * 0.26);
      p.steps(x, z + s * 0.06, 0, s, 2.45, FLOOR, 0.62);
    }
    for (const x of PAIRS) { star(x, ...w, 5.65, 1.35, 2, 2, 3); star(x, ...w, 2.4, 1.35, 1.32, 2, 2); }
    for (const x of [13.6, 15.8, 18.4, 21]) { star(x, ...w, 5.85, 0.65, 2, 1, 3); star(x, ...w, 2.5, 0.65, 1.33, 1, 2); }
    star(22.9, ...w, 3.85, 0.65, 2, 1, 3); star(22.9, ...w, 7.2, 0.65, 0.65, 1, 1);
    const low = Math.max(0, ground(22.9, z + s) + 0.05);
    f.window(22.9, ...w, low, 1.35, Math.min(2.5, 3.6 - low), { frame: SURROUND, fw: 0.1, glass: GREY, bars: [1, 0], bar: GREY_BAR, fan: false }); if (low < FLOOR) f.block(22.9, ...w, 1.7, -drop, low, 0.5, GRANITE);
    f.drain(e, along(10.96), -drop, LOW - 0.3, { out: 0.05, hex: WALL });
  }
  const round = all.slice(2, 2 + FIELDS);
  round.forEach((e, i) => {
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2, w = [x, z, ...e.n], back = i === (FIELDS - 1) / 2;
    star(...w, 5.3, 0.65, 2.6, 1, 4);
    if (back) { const y = ground(x + 1, z) + 0.08; f.window(...w, y, 1, 2.15, { frame: SURROUND, fw: 0.12, glass: GREY, bars: [1, 0], bar: GREY_BAR, fan: false }); } else star(...w, 2.6, 0.65, 1.32, 1, 2);
    if (i) f.block(...e.a, Math.cos(Math.atan2(e.a[1] - M, e.a[0] - CX)), Math.sin(Math.atan2(e.a[1] - M, e.a[0] - CX)), 0.65, FLOOR, LOW - 0.32, 0.1, TRIM);
  });

  // Lower roof, hollow like a scotia, all along the hall and round the end.
  const long = [[HALL - 6, -WIDE], ...ring.slice(1, -1), [HALL - 6, WIDE]], N = 6;
  const curve = Array.from({ length: N + 1 }, (_, k) => { const a = (Math.PI / 2) * (k / N), line = p.grow(long, 0.28 - (IN + 0.28) * Math.sin(a)); line[0][0] = line.at(-1)[0] = HALL - 0.12; return { line, y: LOW + (EAVE - LOW) * (1 - Math.cos(a)) }; });
  for (let k = 0; k < N; k++) for (let i = 0; i + 1 < long.length; i++) {
    const [a, b] = [curve[k], curve[k + 1]], P = (c, j) => [c.line[j][0], c.y, c.line[j][1]], n = all[i].n;
    f.quad(ROOF, P(a, i), P(a, i + 1), P(b, i + 1), P(b, i), [n[0], 0.5, n[1]]);
  }
  for (const i of [0, long.length - 1]) { // its end over the front part
    const s = i ? 1 : -1, foot = [HALL - 0.12, LOW, M + s * HALF];
    for (let k = 0; k < N; k++) f.tri(TIN, foot, ...[curve[k], curve[k + 1]].map((c) => [HALL - 0.12, c.y, c.line[i][1]]), W);
  }
  // Oval windows on the break of the roof.
  const oval = (x, z, nx, nz) => { p.limb([x - nx * 1.2, EAVE + 0.02, z - nz * 1.2], [x + nx * 0.22, EAVE + 0.02, z + nz * 0.22], 0.4, 0.4, TIN, 12); p.disc(0.31, LIT, x + nx * 0.21, EAVE + 0.02, z + nz * 0.21, nx, nz, 0.03); };
  for (const s of [-1, 1]) for (const x of [...PAIRS, 17.1]) oval(x, s * (WIDE - IN), 0, s);
  for (const i of [1, 3, 5, 7, 9]) { const e = round[i], x = (e.a[0] + e.b[0]) / 2 - e.n[0] * IN, z = (e.a[1] + e.b[1]) / 2 - e.n[1] * IN; oval(x, z, ...e.n); }

  // ---- Main roof, stage house and its round back ----
  const [S0, S1, SH] = STAGE, rim = 12.85;
  for (const s of [-1, 1]) {
    const Q = (x, z) => [x, slope(z), z];
    f.quad(ROOF, Q(FRONT - 0.36, M + s * rim), Q(S0, M + s * rim), Q(S0, M), Q(FRONT - 0.36, M), up); f.quad(ROOF, Q(S0, M + s * rim), Q(S1 + 0.5, M + s * rim), Q(S1 + 0.5, M + s * SH), Q(S0, M + s * SH), up);
    f.quad(TIN, [FRONT - 0.36, EAVE - 0.1, M + s * rim], [HALL, EAVE - 0.1, M + s * rim], [HALL, EAVE, M + s * rim], [FRONT - 0.36, EAVE, M + s * rim], [0, 0, s]);
  }
  const top = curve[N].line, cone = [CX - 0.23, 14.2, M];
  for (let i = 0; i + 1 < top.length; i++) { const [a, b] = [top[i], top[i + 1]].map(([x, z]) => [Math.max(x, S1), z]); if (a[0] > S1 || b[0] > S1) f.tri(ROOF, [a[0], EAVE, a[1]], [b[0], EAVE, b[1]], cone, up); }
  const stage = rect(S0, S1, M - SH, M + SH), HIGH = 19.6, PEAK = 24.86;
  f.walls(stage, 10.4, HIGH, WALL); f.band(stage, 17.72, 17.86, 0.12, TRIM); f.band(stage, 17.86, 18.02, 0.24, TRIM); f.band(stage, 19.16, 19.36, 0.16, TRIM); f.band(stage, 19.36, HIGH, 0.32, TRIM);
  for (const [i, n] of [[0, 3], [2, 3], [1, 2], [3, 2]]) { const e = edges(stage)[i]; for (let k = 0; k < n; k++) f.block(...[0, 1].map((q) => e.a[q] + ((e.b[q] - e.a[q]) / e.len) * (0.4 + ((e.len - 0.8) * k) / (n - 1))), ...e.n, 0.8, 11, 17.72, 0.1, TRIM); }
  for (const s of [-1, 1]) {
    f.quad(ROOF, [S0 - 0.34, HIGH, M + s * (SH + 0.34)], [S1 + 0.34, HIGH, M + s * (SH + 0.34)], [S1 + 0.34, PEAK, M], [S0 - 0.34, PEAK, M], up);
    const x = s < 0 ? S0 : S1, o = x + s * 0.32;
    f.tri(WALL, [x, HIGH, M - SH], [x, HIGH, M + SH], [x, PEAK - 0.18, M], [s, 0, 0]);
    for (const q of [-1, 1]) { const a = [o, HIGH, M + q * (SH + 0.34)], b = [o, PEAK, M]; f.quad(TRIM, a, b, [o, PEAK - 0.34, M], [o, HIGH - 0.3, M + q * (SH + 0.34)], [s, 0, 0]); f.quad(TRIM, [o, HIGH - 0.3, a[2]], [o, PEAK - 0.34, M], [x, PEAK - 0.34, M], [x, HIGH - 0.3, a[2]], [0, -1, 0]); }
  }
  const HX = 20.14, HR = 9.16, open = Math.acos((S1 - HX) / HR), horizon = Array.from({ length: 17 }, (_, i) => { const a = -open + (2 * open * i) / 16; return [HX + Math.cos(a) * HR, M + Math.sin(a) * HR]; });
  f.walls(horizon, 10.6, 18, WALL); f.band(horizon, 17.5, 17.72, 0.12, TRIM); f.band(horizon, 17.72, 18, 0.26, TRIM);
  p.grow(horizon, 0.32).forEach((a, i, l) => { if (i) f.tri(ROOF, [l[i - 1][0], 18, l[i - 1][1]], [a[0], 18, a[1]], [S1, 22.4, M], up); });

  // Ventilation on the ridge: one large drum with a lid and louvres, two small ones.
  const vent = (x, r, y0, h) => { p.cyl(r * 0.86, r * 0.86, h, 20, TIN, x, y0 + h / 2, M); for (let y = y0 + h * 0.45; y < y0 + h - 0.05; y += 0.16) p.cyl(r * 0.88, r, 0.07, 20, ROOF, x, y, M); p.cyl(r * 0.35, r * 1.08, 0.3, 20, ROOF, x, y0 + h + 0.15, M); };
  vent(0, 1.55, 15.1, 2); vent(-9.5, 0.42, 15.5, 1.1); vent(6.5, 0.42, 15.5, 1.1);
}
