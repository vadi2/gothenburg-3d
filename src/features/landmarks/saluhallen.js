// Stora Saluhallen, 1888 (Victor Adler, reworked by Hans Hedlund), with the shops along both sides and the eastern part of 1906:
// a white sheet-metal barrel over the hall, a cross barrel with the clock towards Kungstorget, a gallery of iron and glass all
// round, and low shops in yellow brick banded with granite. Measures come from the drawings of 1887 and 1906 in the owner's
// conservation plan (Tyréns for Higab, 2019), how it looks today from the photos in the same plan and one on the city's guide pages.
// Guesses: how many windows the gallery has, the pattern in the eastern wall, which shops have their awning out.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { edges, facade, LIT, LIT_HALL, rect, UNLIT } from './facade.js';

const BRICK = paint('#bd8c4e', 'brick'), RED = paint('#96604a', 'brick'), GRANITE = paint('#7b5f51', 'granite'), CORNICE = paint('#927260', 'step'), PANEL = paint('#d8cbae', 'ochre'), LIME = paint('#aaa294', 'granite');
const ROOF = paint('#c3cbc8', 0), SEAM = paint('#9ea8a6', 0), LOW = paint('#98a3a3', 'copper'), WHITE = paint('#c9cfcc', 0), ZINC = paint('#8c9191', 0), ZINC_DARK = paint('#6d7272', 0), LOUVRE = paint('#4c5152', 0);
const IRON = paint('#5b504a', 0), TIMBER = paint('#46301f', 0), DARK = paint('#1d1a18', 0), STEEL = paint('#3a3b3c', 0), BRASS = paint('#a08350', 0), GOLD = paint('#d8b46a', 0), SIGN = paint('#b8322c', 0);
const CANVAS = paint('#c4b297', 0), CANVAS_UNDER = paint('#8f7f69', 0), GREEN = paint('#33493c', 0), GREEN_UNDER = paint('#24332a', 0);

const WEST = -28.6, EAST = 33, END = 14.4, PORCH = -31.95, HALF = 14.55, OUT = 19.55, AXIS = -7.2; // END: where the barrel stops; AXIS: the entrances on the long sides
const SILL = 3.7, HEAD = 6.05, EAVE = 6.5, SPRING = 8.7, R = 7.15, CROSS = { r: 5.35, y: 7.05, z: 14.95 };
const PIERS = [1.2, 5.6, 10, 14.4, 18.8, 24, 28.4, 32.8, 37.3, 41.7, 46.1, 50.5, 54.9, 59.4].map((t) => WEST + t);

export default [{ name: 'Stora Saluhallen', at: [64.6, 408.5], origin: [64.6, 408.5], heading: 29.2, door: [0, 20.5], hall: true, build: marketHall }];

const face = (x, z, nx, nz) => (u, v, d = 0) => [x + nz * u + nx * d, v, z - nx * u + nz * d];
const on = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n];
/** Quarter circle in plan, from one angle to another. */
const corner = (x, z, r, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; });

function marketHall(p, f, drop) {
  const b = -drop, H = Math.PI / 2, g = facade(p); // g: what stands inside an opening, which `f` would cut away with the wall
  /** Line from (u0, v0) to (u1, v1) on a wall point, `t` thick. */
  const line = (P, N, u0, v0, u1, v1, d, t, hex) => { const l = Math.hypot(u1 - u0, v1 - v0) || 1, a = (-(v1 - v0) / l) * (t / 2), c = ((u1 - u0) / l) * (t / 2); f.quad(hex, P(u0 - a, v0 - c, d), P(u0 + a, v0 + c, d), P(u1 + a, v1 + c, d), P(u1 - a, v1 - c, d), N); };
  /** Flat half ring between two radii, facing N. */
  const halfRing = (P, N, y, r0, r1, d, hex, n = 24) => { for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, c = (Math.PI * (i + 1)) / n, q = (t, r) => P(Math.cos(t) * r, y + Math.sin(t) * r, d); f.quad(hex, q(a, r0), q(a, r1), q(c, r1), q(c, r0), N); } };
  /** Inside (sign -1) or outside (1) of an arch between two depths. */
  const soffit = (P, w, y, r, d0, d1, hex, sign, n = 24) => { for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, c = (Math.PI * (i + 1)) / n, m = (a + c) / 2, q = (t, d) => P(Math.cos(t) * r, y + Math.sin(t) * r, d); f.quad(hex, q(a, d0), q(c, d0), q(c, d1), q(a, d1), [w[3] * Math.cos(m) * sign, Math.sin(m) * sign, -w[2] * Math.cos(m) * sign]); } };

  // ---- Shops along both sides
  const letters = { S: [[1, 0.85, 0.75, 1], [0.75, 1, 0.2, 1], [0.2, 1, 0, 0.78], [0, 0.78, 1, 0.25], [1, 0.25, 0.8, 0], [0.8, 0, 0.2, 0], [0.2, 0, 0, 0.15]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]], L: [[0, 1, 0, 0], [0, 0, 0.9, 0]], U: [[0, 1, 0, 0.2], [0, 0.2, 0.3, 0], [0.3, 0, 0.7, 0], [0.7, 0, 1, 0.2], [1, 0.2, 1, 1]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.5, 0.8, 0.5], [0, 0, 0.9, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]] };
  for (const s of [-1, 1]) {
    const ring = [[WEST, HALF], ...corner(WEST + 1, OUT - 1, 1, 2 * H, H, 4), ...corner(EAST - 2.7, OUT - 2.7, 2.7, H, 0, 8), [EAST, HALF]].map(([x, z]) => [x, z * s]);
    const z = s * OUT, N = [0, 0, s], u = (x) => s * x, P = face(0, z, 0, s); // P(u(x), y, d)
    f.band(ring, b, 0.5, 0.08, GRANITE);
    f.walls(ring, 0.5, 3.5, BRICK);
    for (const y of [0.95, 1.62, 2.29]) f.band(ring, y, y + 0.27, 0.035, GRANITE);
    f.band(ring, 2.92, 3.42, 0.03, CORNICE); f.band(ring, 3.42, 3.6, 0.2, CORNICE);
    f.walls(ring, 3.6, 4.2, PANEL); f.band(ring, 3.6, 3.7, 0.07, CORNICE); f.band(ring, 4.18, 4.3, 0.12, WHITE);
    // Pilasters through the panels, each with a rounded head.
    for (const x of PIERS) {
      f.block(x, z, 0, s, 0.95, 3.0, 4.3, 0.13, CORNICE);
      for (const k of [-0.2, 0, 0.2]) f.block(x + k, z, 0, s, 0.09, 3.2, 4.05, 0.17, GRANITE);
      const Q = face(x, z, 0, s), w = [x, z, 0, s];
      halfRing(Q, N, 4.3, 0, 0.42, 0.13, CORNICE, 8); soffit(Q, w, 4.3, 0.47, -0.25, 0.17, WHITE, 1, 8); halfRing(Q, N, 4.3, 0.36, 0.47, 0.17, WHITE, 8); halfRing(Q, [0, 0, -s], 4.3, 0, 0.47, -0.25, WHITE, 8);
    }
    PIERS.slice(0, -1).forEach((x0, i) => {
      if (i === 4) return; // the entrance
      const x = (x0 + PIERS[i + 1]) / 2, w = 3.2, whole = s < 0 && i % 3 === 1, side = i % 2 ? 1 : -1, Q = face(x, z, 0, s);
      f.window(x, z, 0, s, 0.1, w, 3.0, { arch: 0.75, frame: TIMBER, fw: 0.05, out: 0.01, glass: LIT, bars: [0, 0], depth: 0.3 });
      const d = -0.24, arch = (v) => 2.35 + 0.75 * Math.sqrt(Math.max(0, 1 - (v / (w / 2)) ** 2)), q = [-w / 2, w / 2 - 1.05];
      if (whole) q[1] = w / 2;
      const S = (a, c, y0, y1, hex, k = d) => g.quad(hex, Q(a * side, y0, k), Q(c * side, y0, k), Q(c * side, y1, k), Q(a * side, y1, k), N);
      S(q[0], q[1], 0.1, 0.62, GRANITE, -0.05); g.quad(GRANITE, Q(q[0] * side, 0.62, -0.05), Q(q[1] * side, 0.62, -0.05), Q(q[1] * side, 0.72, -0.3), Q(q[0] * side, 0.72, -0.3), [0, 1, 0]);
      g.quad(GRANITE, Q(q[1] * side, 0.1, -0.05), Q(q[1] * side, 0.62, -0.05), Q(q[1] * side, 0.72, -0.3), Q(q[1] * side, 0.1, -0.3), [side * s, 0, 0]);
      S(-w / 2, w / 2, 2.25, 2.4, TIMBER); S(q[0], q[1], 0.7, 0.85, TIMBER);
      for (const v of [-w / 2 + 0.06, q[1] - 0.05, w / 2 - 0.06]) S(v - 0.07, v + 0.07, 0.1, arch(v), TIMBER);
      for (const v of [-0.8, 0]) S(v - 0.03, v + 0.03, 2.35, arch(v), TIMBER);
      if (!whole) { S(q[1], w / 2, 0.1, 0.75, TIMBER); S(q[1] + 0.1, q[1] + 0.22, 0.75, 2.3, TIMBER); S(w / 2 - 0.22, w / 2 - 0.1, 0.75, 2.3, TIMBER); S(w / 2 - 0.3, w / 2 - 0.26, 0.95, 1.25, BRASS, d + 0.05); }
      for (let k = 0; k < 10; k++) { const c = (n, e) => { const a = (Math.PI * n) / 10; return Q(Math.cos(a) * (w / 2 + e), 2.35 + Math.sin(a) * (0.75 + e), 0.06); }; g.quad(CORNICE, c(k, 0.03), c(k, 0.34), c(k + 1, 0.34), c(k + 1, 0.03), N); }
      if (s > 0 ? i !== 3 && i !== 9 : i > 9) awning(Q, N, s, 3.9, s > 0 ? [3.38, 1.75, 0.95, CANVAS, CANVAS_UNDER] : [3.38, 0.7, 0.55, GREEN, GREEN_UNDER]);
    });
    // The entrance: a round gable over the parapet, with the word cut into its granite arch.
    const w = [AXIS, z, 0, s], Q = face(...w), y = 3.35, big = 2.75;
    const jambs = (wide, y0, y1, d, hex) => { const l = (wide - 3.4) / 2; for (const k of [-1, 1]) f.block(AXIS + k * (1.7 + l / 2), z, 0, s, l, y0, y1, d, hex); }; // on both sides of the portal
    f.block(...w, 5.2, b, 3.45, 0.22, BRICK); jambs(5.26, b, 0.5, 0.28, GRANITE);
    for (const v of [0.95, 1.62, 2.29]) jambs(5.24, v, v + 0.27, 0.25, GRANITE);
    jambs(5.5, 2.95, y, 0.3, CORNICE);
    halfRing(Q, N, y, 0, 1.95, 0.27, PANEL, 20); halfRing(Q, N, y, 1.9, big, 0.33, CORNICE, 20); soffit(Q, w, y, 1.9, 0.27, 0.33, CORNICE, -1, 20);
    soffit(Q, w, y, big, -0.5, 0.33, CORNICE, 1, 20); soffit(Q, w, y, big + 0.12, -0.55, 0.42, WHITE, 1, 20); halfRing(Q, N, y, big - 0.02, big + 0.12, 0.42, WHITE, 20); halfRing(Q, [0, 0, -s], y, 0, big + 0.12, -0.55, WHITE, 20);
    f.window(AXIS, z + s * 0.22, 0, s, 0.05, 3.3, 3.5, { arch: 1.35, frame: CORNICE, fw: 0.42, out: 0.12, glass: LIT_HALL, bar: STEEL, bars: [3, 2], thick: 0.05, depth: 1.4, door: false });
    [...'SALUHALL'].forEach((c, i) => {
      const a = H - ((i - 3.5) * 0.245), h = 0.4, wide = 0.26, X = (m, n) => { const e = (m - 0.5) * wide, g = 2.13 + n * h; return [Math.cos(a) * g + Math.sin(a) * e, y + Math.sin(a) * g - Math.cos(a) * e]; };
      for (const [m0, n0, m1, n1] of letters[c]) line(Q, N, ...X(m0, n0), ...X(m1, n1), 0.345, 0.055, GRANITE);
    });
    // Lean-to roof behind the parapet.
    const inside = (x0, x1) => f.quad(LOW, [x0, 3.95, s * (OUT - 0.2)], [x1, 3.95, s * (OUT - 0.2)], [x1, 4.25, s * HALF], [x0, 4.25, s * HALF], [0, 1, 0]);
    inside(WEST + 0.1, EAST - 0.1);
    f.quad(WHITE, [WEST, 4.24, s * (OUT - 0.25)], [EAST, 4.24, s * (OUT - 0.25)], [EAST, 3.9, s * (OUT - 0.25)], [WEST, 3.9, s * (OUT - 0.25)], [0, 0, -s]);
  }

  /** Awning over a shop: [height, how far out, how far down, top, underside]. */
  function awning(Q, N, s, w, [y, d, fall, top, under]) {
    const h = w / 2, a = [Q(-h, y, 0.1), Q(h, y, 0.1), Q(h, y - fall, d), Q(-h, y - fall, d)], lip = [Q(-h, y - fall, d), Q(h, y - fall, d), Q(h, y - fall - 0.22, d), Q(-h, y - fall - 0.22, d)];
    f.quad(top, ...a, [0, 1, 0]); f.quad(under, ...a.map(([x, v, z]) => [x, v - 0.02, z]), [0, -1, 0]);
    f.quad(top, ...lip, N); f.quad(under, ...lip.map(([x, v, z]) => [x, v, z - s * 0.02]), [0, 0, -s]);
    for (const k of [-h, h]) p.limb(Q(k * 0.97, y - 0.75, 0.05), Q(k * 0.97, y - fall, d - 0.03), 0.02, 0.02, STEEL, 4);
  }

  // ---- The hall: iron and glass all round over brick
  const hall = rect(WEST, EAST, -HALF, HALF), [north, east, south, west] = edges(hall), porch = rect(PORCH, WEST, -7.25, 7.25);
  let bay = 0;
  /** Band of iron windows: three by three panes, crossed in the upper row, an iron column between every two. */
  const gallery = (e, y0, pitch = 2.15) => {
    const n = Math.round(e.len / pitch), w = e.len / n, [x, z, nx, nz] = on(e, e.len / 2), P = face(x, z, nx, nz), N = [nx, 0, nz], h = HEAD - y0, third = HEAD - h * 0.33;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * w, q = w / 2 - 0.12;
      f.quad(hash01(++bay * 331) < 0.7 ? LIT_HALL : UNLIT, P(u - q, y0, 0.02), P(u + q, y0, 0.02), P(u + q, HEAD, 0.02), P(u - q, HEAD, 0.02), N);
      for (const v of [y0 + 0.05, y0 + h * 0.34, third, HEAD - 0.04]) line(P, N, u - q, v, u + q, v, 0.06, 0.07, IRON);
      for (const k of [-1 / 3, 1 / 3]) line(P, N, u + k * q, y0, u + k * q, HEAD, 0.055, 0.05, IRON);
      for (let k = -1; k < 2; k++) for (const c of [-1, 1]) line(P, N, u + (k * 2 - c) * (q / 3), third, u + (k * 2 + c) * (q / 3), HEAD, 0.05, 0.045, IRON);
    }
    for (let i = 0; i <= n; i++) { const c = on(e, i * w); f.block(...c, 0.26, y0, HEAD + 0.05, 0.16, IRON); f.block(...c, 0.36, HEAD - 0.32, HEAD + 0.02, 0.24, IRON); f.block(...c, 0.36, y0, y0 + 0.18, 0.22, IRON); f.block(...c, 0.2, HEAD + 0.02, EAVE - 0.12, 0.44, ZINC); }
  };
  f.walls(hall, b, EAVE, ZINC_DARK); f.walls(porch, SILL - 0.1, EAVE, ZINC_DARK);
  for (const e of [north, south]) gallery(e, 4.25);
  gallery(east, SILL);
  const P3 = edges(porch); gallery(P3[3], SILL, 2.9); for (const e of [P3[0], P3[2]]) gallery(e, SILL, 3.2);
  for (const [z0, z1] of [[-HALF, -7.25], [7.25, HALF]]) gallery({ a: [WEST, z1], b: [WEST, z0], len: z1 - z0, n: [-1, 0] }, SILL, 2.4);
  for (const r of [hall, porch]) { f.band(r, HEAD, HEAD + 0.12, 0.2, ZINC_DARK); f.band(r, HEAD + 0.12, EAVE - 0.14, 0.32, ZINC); f.band(r, EAVE - 0.14, EAVE, 0.55, ZINC); }

  // East front, towards Kungsportsplatsen: limestone foot in three steps, red brick with a lattice in yellow, iron pilasters.
  f.walls(p.grow(hall, 0.02), b, SILL, RED);
  { // wall between the shops
    const e = east, [x, z, nx, nz] = on(e, e.len / 2), P = face(x, z, nx, nz), N = [nx, 0, nz], DOORS = [-9.4, -1.3, 1.3, 9.4], near = (u) => DOORS.some((c) => Math.abs(u - c) < 1.45);
    for (const [y0, y1, d] of [[b, 0.45, 0.3], [0.45, 0.8, 0.2], [0.8, 1.05, 0.1]]) f.block(x, z, nx, nz, e.len, y0, y1, d, LIME);
    for (let i = 0; i < 44; i++) for (let j = 0; j < 4; j++) for (const k of [0, 1]) {
      const u = (i + 0.5 + k / 2 - 22) * 0.65, v = 1.36 + (j + k / 2) * 0.62, r = 0.2;
      if (v > 3.3 || near(u)) continue;
      f.quad(BRICK, P(u - r, v, 0.03), P(u, v - r, 0.03), P(u + r, v, 0.03), P(u, v + r, 0.03), N);
    }
    f.block(x, z, nx, nz, e.len, SILL - 0.22, SILL, 0.22, ZINC); f.block(x, z, nx, nz, e.len, SILL - 0.4, SILL - 0.22, 0.12, IRON);
    for (let i = 0; i <= 7; i++) f.block(...on(e, (e.len * i) / 7), 0.28, 1.05, SILL - 0.3, 0.14, IRON);
    for (const c of DOORS) entrance(P, N, c, 2.3);
    for (const u of [-12.6, 12.6]) for (const k of [-0.55, 0.55]) { f.quad(LIT, P(u + k - 0.38, 1.3, 0.05), P(u + k + 0.38, 1.3, 0.05), P(u + k + 0.38, 2.9, 0.05), P(u + k - 0.38, 2.9, 0.05), N); for (const t of [-0.38, 0, 0.38]) line(P, N, u + k + t, 1.3, u + k + t, 2.9, 0.07, 0.06, TIMBER); line(P, N, u + k - 0.38, 2.35, u + k + 0.38, 2.35, 0.07, 0.06, TIMBER); }
    [...'SALUHALLEN'].forEach((c, i) => { for (const [m0, n0, m1, n1] of letters[c]) { const u = 2.75 + i * 0.54; line(P, N, u + m0 * 0.38, 2.62 + n0 * 0.62, u + m1 * 0.38, 2.62 + n1 * 0.62, 0.3, 0.13, SIGN); } });
  }
  /** Glazed steel entrance standing in front of a wall. */
  function entrance(P, N, c, w, metal = null) {
    const h = w / 2, q = (u0, u1, y0, y1, d, hex) => f.quad(hex, P(c + u0, y0, d), P(c + u1, y0, d), P(c + u1, y1, d), P(c + u0, y1, d), N);
    q(-h, h, b, SILL - 0.35, 0.32, metal ?? LIT);
    for (const u of [-h + 0.06, 0, h - 0.06]) q(u - 0.06, u + 0.06, b, SILL - 0.35, 0.35, STEEL);
    for (const y of [2.35, SILL - 0.42]) q(-h, h, y - 0.07, y + 0.07, 0.35, STEEL);
    if (!metal) q(-h, h, 0, 0.25, 0.34, STEEL);
    for (const k of [-1, 1]) { const u = c + k * h; f.quad(STEEL, P(u, b, 0), P(u, b, 0.35), P(u, SILL - 0.3, 0.35), P(u, SILL - 0.3, 0), [N[2] * k, 0, -N[0] * k]); }
  }

  // West front: the porch in yellow brick with red courses, two entrances and between them the brass doors of the lift.
  {
    const lower = rect(PORCH, WEST, -7.25, 7.25), e = edges(lower)[3], [x, z, nx, nz] = on(e, e.len / 2), P = face(x, z, nx, nz), N = [nx, 0, nz];
    f.band(lower, b, 0.3, 0.06, LIME); f.walls(lower, 0.3, SILL - 0.1, BRICK);
    for (const y of [0.8, 1.35, 1.9, 2.45, 3]) f.block(x, z, nx, nz, e.len, y, y + 0.14, 0.012, RED);
    f.block(x, z, nx, nz, e.len, SILL - 0.4, SILL - 0.12, 0.15, IRON); f.block(x, z, nx, nz, e.len, SILL - 0.12, SILL + 0.02, 0.25, ZINC);
    for (const u of [-7.1, -3.7, 3.7, 7.1]) f.block(x + nz * u, z - nx * u, nx, nz, 0.3, b, SILL - 0.3, 0.2, STEEL);
    entrance(P, N, -2.35, 2.1); entrance(P, N, 2.35, 2.1); entrance(P, N, 0, 2.2, BRASS);
  }
  // The two low shops of 2012 beside it, with a rounded corner each and a wide flat eave.
  for (const s of [-1, 1]) {
    const m = (q) => q.map(([x, z]) => [x, z * s]), ring = [[PORCH, 7.25], ...corner(PORCH + 3.3, 15.6, 3.3, 2 * H, H, 8), [WEST, 18.9], [WEST, 7.25]], w = m(ring);
    f.band(w, b, 0.25, 0.02, STEEL); f.walls(w, 0.25, 2.95, BRICK);
    const lip = m([[PORCH - 0.75, 7.25], ...corner(PORCH + 3.3, 15.6, 4.05, 2 * H, H, 8)]), foot = m([[PORCH, 7.25], ...corner(PORCH + 3.3, 15.6, 3.3, 2 * H, H, 8)]);
    const e = edges(w);
    // glass: from the porch to the bend, and round it
    for (const { a, b: c, n, len } of e) {
      const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; if (mid[0] > WEST - 0.05 || n[1] * s < -0.5) continue;
      const P = face(...mid, ...n), N = [n[0], 0, n[1]], g = len / 2, straight = len > 3, u = straight ? g - 0.6 : g;
      f.quad(LIT, P(-u, 0.95, 0.03), P(u, 0.95, 0.03), P(u, 2.65, 0.03), P(-u, 2.65, 0.03), N);
      for (const y of [0.97, 2.63]) line(P, N, -u, y, u, y, 0.05, 0.08, STEEL);
      const k = straight ? 5 : 1; for (let i = 0; i <= k; i++) { const q = -u + (2 * u * i) / k; line(P, N, q, 0.95, q, 2.65, 0.05, 0.07, STEEL); }
      if (straight) { const d = s * (g - 1.7); f.quad(LIT, P(d - 0.5, 0.1, 0.04), P(d + 0.5, 0.1, 0.04), P(d + 0.5, 2.6, 0.04), P(d - 0.5, 2.6, 0.04), N); for (const q of [-0.5, 0.5]) line(P, N, d + q, 0.1, d + q, 2.6, 0.06, 0.1, STEEL); line(P, N, d - 0.5, 0.2, d + 0.5, 0.2, 0.06, 0.16, STEEL); }
    }
    for (let i = 0; i + 1 < lip.length; i++) {
      const a = lip[i], c = lip[i + 1], q = foot[i], r = foot[i + 1], T = ([x, z]) => [Math.min(WEST, x + 6), SILL - 0.08, Math.abs(z) > HALF ? s * HALF : z], out = [-(c[1] - a[1]) * s, 0, (c[0] - a[0]) * s];
      f.quad(LOW, [a[0], 3.08, a[1]], [c[0], 3.08, c[1]], T(c), T(a), [0, 1, 0]);
      f.quad(WHITE, [a[0], 2.9, a[1]], [c[0], 2.9, c[1]], [c[0], 3.09, c[1]], [a[0], 3.09, a[1]], out);
      f.quad(WHITE, [a[0], 2.9, a[1]], [c[0], 2.9, c[1]], [r[0], 2.9, r[1]], [q[0], 2.9, q[1]], [0, -1, 0]);
    }
    const last = lip[lip.length - 1]; // where the roof meets the end of the long shops
    f.tri(LOW, [last[0], 3.08, last[1]], [WEST, 3.08, last[1]], [WEST, SILL - 0.08, s * HALF], [0, 1, 0]);
  }

  // ---- Low roofs
  const o = 0.55, E = EAVE - 0.01, foot = SPRING - 0.15;
  for (const s of [-1, 1]) {
    f.quad(LOW, [WEST - o, E, s * (HALF + o)], [END, E, s * (HALF + o)], [END, foot, s * R], [WEST - o, foot, s * R], [0, 1, 0]);
    f.quad(LOW, [END, E, s * (HALF + o)], [EAST + o, E, s * (HALF + o)], [18.6, 9.7, 0], [END, 9.7, 0], [0, 1, 0]);
    f.tri(WHITE, [WEST - o, E, s * (HALF + o)], [WEST - o, E, s * R], [WEST - o, foot, s * R], [-1, 0, 0]);
    f.tri(LOW, [WEST - o, E, s * (7.25 + o)], [PORCH - o, E, s * (7.25 + o)], [WEST - 0.3, 8.05, s * 6.2], [0, 1, 0]);
  }
  f.tri(LOW, [EAST + o, E, -HALF - o], [EAST + o, E, HALF + o], [18.6, 9.7, 0], [0, 1, 0]);
  f.quad(LOW, [PORCH - o, E, -7.25 - o], [PORCH - o, E, 7.25 + o], [WEST - 0.3, 8.05, 6.2], [WEST - 0.3, 8.05, -6.2], [0, 1, 0]);
  f.quad(WHITE, [WEST - 0.35, E, -R], [WEST - 0.35, E, R], [WEST - 0.35, SPRING, R], [WEST - 0.35, SPRING, -R], [-1, 0, 0]);
  for (const s of [-1, 1]) for (const x of [-22, 2, 21]) vent(x, s * 13.2, EAVE + 0.2);
  function vent(x, z, y) { const r = rect(x - 0.45, x + 0.45, z - 0.45, z + 0.45); f.walls(r, y, y + 0.95, SEAM); f.band(r, y + 0.95, y + 1.05, 0.2, ZINC); f.quad(ZINC, ...r.map(([a, c]) => [a, y + 1.05, c]), [0, 1, 0]); }

  // ---- The barrel over the hall
  const x0 = WEST - 0.45, N0 = 26, shell = (a, k = 0) => [SPRING + Math.sin(a) * (R + k), -Math.cos(a) * (R + k)]; // angle from the north foot
  for (let i = 0; i < N0; i++) {
    const a = (Math.PI * i) / N0, c = (Math.PI * (i + 1)) / N0, [ya, za] = shell(a), [yc, zc] = shell(c), m = (a + c) / 2;
    f.quad(ROOF, [x0, ya, za], [END, ya, za], [END, yc, zc], [x0, yc, zc], [0, Math.sin(m), -Math.cos(m)]);
  }
  const seams = (a0, a1, xs, r, w = 0.045, hex = SEAM, k = 0.03) => {
    const n = Math.max(1, Math.round(((a1 - a0) / Math.PI) * N0));
    for (const x of xs) for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, c = a0 + ((a1 - a0) * (i + 1)) / n, [ya, za] = shell(a, k), [yc, zc] = shell(c, k), m = (a + c) / 2; f.quad(hex, [x - w / 2, ya, za], [x + w / 2, ya, za], [x + w / 2, yc, zc], [x - w / 2, yc, zc], [0, Math.sin(m), -Math.cos(m)]); }
  };
  const every = (a, c, step) => { const n = Math.round((c - a) / step); return Array.from({ length: n + 1 }, (_, i) => a + ((c - a) * i) / n); };
  const deg = Math.PI / 180, sky = [33 * deg, 74 * deg]; // the roof lights on the side towards Södra Larmgatan
  seams(0, sky[0], every(x0 + 0.6, END - 0.2, 0.75)); seams(96 * deg, Math.PI, every(x0 + 0.6, END - 0.2, 0.75));
  for (const s of [-1, 1]) f.block(-7.3, s * R, 0, s, END - x0, foot - 0.05, SPRING + 0.12, 0.1, SEAM);
  {
    const xs = every(WEST + 1.6, END - 1.2, 1.25), n = 6;
    for (let j = 0; j + 1 < xs.length; j++) for (let i = 0; i < n; i++) {
      const a = sky[0] + ((sky[1] - sky[0]) * i) / n, c = sky[0] + ((sky[1] - sky[0]) * (i + 1)) / n, [ya, za] = shell(a, 0.07), [yc, zc] = shell(c, 0.07), m = (a + c) / 2;
      f.quad(hash01(j * 53 + (i >> 1) * 17) < 0.6 ? LIT : UNLIT, [xs[j], ya, za], [xs[j + 1], ya, za], [xs[j + 1], yc, zc], [xs[j], yc, zc], [0, Math.sin(m), -Math.cos(m)]);
    }
    seams(...sky, xs, 0, 0.09, ROOF, 0.1);
    for (const t of [0, 0.5, 1]) { const a = sky[0] + (sky[1] - sky[0]) * t, [ya, za] = shell(a - 0.008, 0.11), [yc, zc] = shell(a + 0.008, 0.11); f.quad(ROOF, [xs[0], ya, za], [xs.at(-1), ya, za], [xs.at(-1), yc, zc], [xs[0], yc, zc], [0, Math.sin(a), -Math.cos(a)]); }
  }
  // Ridge: a low box along the whole roof, and a hood with louvres and a rounded lid at the west and the east end.
  const top = SPRING + R;
  f.walls(rect(x0 + 0.4, END - 0.3, -0.95, 0.95), top - 0.2, top + 0.42, WHITE);
  for (const s of [-1, 1]) f.quad(ROOF, [x0 + 0.3, top + 0.4, s * 1.1], [END - 0.2, top + 0.4, s * 1.1], [END - 0.2, top + 0.62, 0], [x0 + 0.3, top + 0.62, 0], [0, 1, 0]);
  for (const x of [x0 + 2.15, END - 2.05]) {
    const box = (e) => rect(x - 1.95 - e, x + 1.95 + e, -1.6 - e, 1.6 + e);
    f.slope(box(0.75), box(0), top - 0.62, top + 0.35, ROOF); f.walls(box(0), top + 0.35, top + 1.6, WHITE); f.band(box(0), top + 0.35, top + 0.5, 0.08, WHITE); f.band(box(0), top + 1.55, top + 1.75, 0.2, WHITE);
    for (const e of edges(box(0))) for (let i = 0; i < 4; i++) { const w = on(e, (e.len * (i + 0.5)) / 4), g = e.len / 4 - 0.22; f.block(...w, g, top + 0.72, top + 1.38, 0.01, LOUVRE); for (let k = 0; k < 4; k++) f.block(...w, g, top + 0.76 + k * 0.16, top + 0.82 + k * 0.16, 0.05, WHITE); }
    let e0 = 0.1, y0 = top + 1.75; for (const [e, y] of [[-0.05, 2.1], [-0.32, 2.42], [-0.7, 2.64], [-1.05, 2.72]]) { f.slope(box(e0), box(e), y0, top + y, ROOF); e0 = e; y0 = top + y; }
    f.walls(box(-1), top + 2.7, top + 2.95, WHITE); f.quad(WHITE, ...box(-0.92).map(([a, c]) => [a, top + 2.95, c]), [0, 1, 0]);
  }
  // Gables: white arch with rosettes, and a window of tall round-headed lights crossed twice by a band of iron.
  for (const [x, nx] of [[x0, -1], [END, 1]]) {
    const w = [x, 0, nx, 0], P = face(...w), N = [nx, 0, 0], r = 6.05, d = 0.3, back = -0.25;
    halfRing(P, N, SPRING, r, R + 0.12, d, WHITE); soffit(P, w, SPRING, R + 0.12, -0.2, d, WHITE, 1); soffit(P, w, SPRING, r, back, d, WHITE, -1);
    halfRing(P, N, SPRING, r + 0.02, r + 0.16, d + 0.05, SEAM); halfRing(P, N, SPRING, R - 0.1, R + 0.12, d + 0.08, WHITE);
    for (let i = 1; i < 26; i++) { const a = (Math.PI * i) / 26, q = P(Math.cos(a) * 6.62, SPRING + Math.sin(a) * 6.62, 0); p.disc(0.13, SEAM, ...q, nx, 0, d + 0.03); }
    halfRing(P, N, SPRING, 0, r, back, LIT_HALL);
    f.block(...w, 2 * R + 0.5, SPRING - 0.4, SPRING, 0.42, WHITE); f.block(...w, 2 * R, SPRING, SPRING + 0.12, 0.2, SEAM);
    const high = (u) => Math.sqrt(Math.max(0, r * r - u * u)), F = back + 0.06, step = r / 6;
    for (let i = -5; i <= 5; i++) line(P, N, i * step, SPRING, i * step, SPRING + high(i * step), i % 2 ? F : F + 0.05, i % 2 ? 0.09 : 0.24, IRON);
    for (const [v0, v1] of [[0.12, 0.62], [2.75, 3.3]]) {
      for (const v of [v0, v1]) line(P, N, -high(v), SPRING + v, high(v), SPRING + v, F + 0.02, 0.07, IRON);
      for (let i = -6; i < 6; i++) if (Math.max(Math.abs(i), Math.abs(i + 1)) * step < high(v1) + 0.1) { line(P, N, i * step, SPRING + v0, (i + 1) * step, SPRING + v1, F, 0.05, IRON); line(P, N, i * step, SPRING + v1, (i + 1) * step, SPRING + v0, F, 0.05, IRON); }
    }
    for (let i = -6; i < 6; i++) { // round heads of the lights: under the band and against the arch
      const m = (i + 0.5) * step, h = step / 2; if (Math.abs(m) + h > high(3)) continue;
      for (let k = 0; k < 6; k++) { const a = (Math.PI * k) / 6, c = (Math.PI * (k + 1)) / 6; line(P, N, m + Math.cos(a) * h, SPRING + 2.75 - h + Math.sin(a) * h, m + Math.cos(c) * h, SPRING + 2.75 - h + Math.sin(c) * h, F, 0.06, IRON); }
    }
  }

  // ---- The cross barrel towards Kungstorget, with the clock
  {
    const { r, y, z } = CROSS, w = [AXIS, z, 0, 1], P = face(...w), N = [0, 0, 1], n = 20, in0 = 3.5, q = (a, k, zz) => [AXIS + Math.cos(a) * (r + k), y + Math.sin(a) * (r + k), zz];
    /** How far in the big barrel meets this one at height v. */
    const meet = (v) => { const t = v - SPRING; return t <= 0 ? R - 0.4 : Math.max(in0, Math.sqrt(Math.max(0, R * R - t * t)) - 0.4); };
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n, c = (Math.PI * (i + 1)) / n, m = (a + c) / 2, D = [Math.cos(m), Math.sin(m), 0], A = q(a, 0, 0), B = q(c, 0, 0);
      f.quad(ROOF, q(a, 0, meet(A[1])), q(a, 0, z), q(c, 0, z), q(c, 0, meet(B[1])), D);
      for (const s of every(6.9, z - 0.6, 0.75)) if (s > Math.max(meet(A[1]), meet(B[1])) + 0.3) f.quad(SEAM, q(a, 0.03, s - 0.022), q(a, 0.03, s + 0.022), q(c, 0.03, s + 0.022), q(c, 0.03, s - 0.022), D);
    }
    f.walls(rect(AXIS - r, AXIS + r, R, z), EAVE, y, WHITE); f.block(...w, 2 * r + 0.3, y - 0.3, y, 0.35, WHITE);
    halfRing(P, N, y, r - 0.5, r + 0.1, 0.12, WHITE); soffit(P, w, y, r + 0.1, -0.15, 0.12, WHITE, 1); soffit(P, w, y, r - 0.5, -1.5, 0.12, ROOF, -1);
    halfRing(P, N, y, r - 1, r - 0.48, -1.45, WHITE); halfRing(P, N, y, r - 0.08, r + 0.1, 0.2, WHITE);
    const gr = r - 1, F = -1.42; halfRing(P, N, y, 0, gr, -1.5, LIT_HALL);
    f.quad(ROOF, P(-r, y + 0.01, 0.1), P(r, y + 0.01, 0.1), P(r, y + 0.01, -1.5), P(-r, y + 0.01, -1.5), [0, 1, 0]);
    for (let i = -4; i <= 4; i++) { const u = i * 0.96; line(P, N, u, y, u, y + Math.sqrt(gr * gr - u * u), F, i % 2 ? 0.06 : 0.12, IRON); }
    for (let i = 0; i < 5; i++) { const v = 0.06 + i * 0.86, k = Math.sqrt(gr * gr - v * v); line(P, N, -k, y + v, k, y + v, F, i === 3 ? 0.13 : 0.06, IRON); }
    // ridge with a small gable
    const c0 = y + r - 0.12, half = 0.95, G = (s, v, zz) => [AXIS + s, v, zz];
    f.quad(WHITE, G(-half, c0 - 0.35, z + 0.2), G(half, c0 - 0.35, z + 0.2), G(half, c0 + 0.62, z + 0.2), G(-half, c0 + 0.62, z + 0.2), N); f.tri(WHITE, G(-half, c0 + 0.62, z + 0.2), G(half, c0 + 0.62, z + 0.2), G(0, c0 + 0.98, z + 0.2), N);
    for (const s of [-1, 1]) {
      f.quad(WHITE, G(s * half, c0 - 0.35, in0), G(s * half, c0 - 0.35, z + 0.2), G(s * half, c0 + 0.62, z + 0.2), G(s * half, c0 + 0.62, in0), [s, 0, 0]);
      f.quad(LOW, G(s * (half + 0.18), c0 + 0.6, in0), G(s * (half + 0.18), c0 + 0.6, z + 0.45), G(0, c0 + 1.06, z + 0.45), G(0, c0 + 1.06, in0), [0, 1, 0]);
      f.quad(WHITE, G(s * (half + 0.18), c0 + 0.45, z + 0.45), G(s * (half + 0.18), c0 + 0.6, z + 0.45), G(0, c0 + 1.06, z + 0.45), G(0, c0 + 0.9, z + 0.45), N);
    }
    // clock in a white case
    const u0 = AXIS, K = face(u0, z, 0, 1), kw = [u0, z, 0, 1], ky = y + 0.95;
    f.quad(WHITE, K(-0.95, y, 0.3), K(0.95, y, 0.3), K(0.95, ky, 0.3), K(-0.95, ky, 0.3), N); halfRing(K, N, ky, 0, 0.95, 0.3, WHITE, 14); soffit(K, kw, ky, 0.95, -1.4, 0.3, WHITE, 1, 14);
    for (const s of [-1, 1]) f.quad(WHITE, K(s * 0.95, y, -1.4), K(s * 0.95, y, 0.3), K(s * 0.95, ky, 0.3), K(s * 0.95, ky, -1.4), [s, 0, 0]);
    f.clock(u0, z + 0.22, 0, 1, ky, 0.68);
    for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 6; line(K, N, Math.cos(a) * 0.5, ky + Math.sin(a) * 0.5, Math.cos(a) * 0.63, ky + Math.sin(a) * 0.63, 0.36, 0.05, DARK); }
  }
  g.done();
  p.limb([AXIS + 3.1, 4.2, OUT - 1.2], [AXIS + 3.1, 15.5, OUT - 1.2], 0.07, 0.035, WHITE, 6); p.ball(0.09, GOLD, AXIS + 3.1, 15.55, OUT - 1.2);
}
