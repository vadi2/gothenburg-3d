// The old slaughterhouse of 1905 in Gamlestaden: the exchange and its two gabled neighbours round the forecourt on Slakthusgatan, and the engine
// house with the water tower and the 40 m chimney. Flamed brick in every shade from purple-brown to grey-beige, bottle-green windows, white plaster
// fields, dark sheet roofs that hang far out. Outlines from the map; proportions from the elevations of 1902, colours and today's state from photos
// in the owner's conservation plan (looked at only). Written there: tower 23 m, chimney 40 m. Guesses: the other heights within half a metre, sides
// no picture shows, the plan of the northern house (the map has a plain rectangle of 18 x 16 m; it mirrors its twin, 23 m long), and most of the engine house's later
// halls, which are kept plain. Lettering and signs are left out; the patterns in the two round gable fields are simplified to white plates.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const MIX = 129; // brick of mixed shades, see drawn() in the kit
const BRICK = paint('#98806c', MIX), ARCH = paint('#7d6257', MIX), YELLOW = paint('#b1a185', MIX), STACK = paint('#8f857c', MIX);
const FOOT = paint('#8e8a82', 'granite'), LIME = paint('#aaa498', 'step'), WHITE = paint('#e4e0d4', 'ochre'), LOUVRE = paint('#dfddd5', 0);
const SHEET = paint('#4c5058', 'copper'), FELT = paint('#53565a', 'roofing'), EDGE = paint('#3a3d43', 0), SOFFIT = paint('#c9c0a4', 'wood');
const GREEN = paint('#2f6350', 0), RED = paint('#7b302c', 'wood'), OAK = paint('#9b6d3f', 'wood'), PINK = paint('#cbac9d', 'ochre'), IRON = paint('#585d61', 0), DARK = paint('#2b2d2f', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0];

/** A wall to draw on: P(u, y, d) with u to one side, d metres out of the wall through (x, z); `s` = -1 mirrors u. */
const face = (f, x, z, nx, nz, s = 1) => {
  const at = (u, d = 0) => [x + s * nz * u + nx * d, z - s * nx * u + nz * d], P = (u, y, d = 0) => { const q = at(u, d); return [q[0], y, q[1]]; }, N = [nx, 0, nz], R = [s * nz, 0, -s * nx];
  const F = {
    P, N, R, at,
    window(u, y, w, h, o = {}) { f.window(...at(u), nx, nz, y, w, h, { frame: ARCH, bar: GREEN, fw: 0.17, out: 0.035, bars: [1, 2], depth: 0.16, lit: 0.35, ...o }); if (!o.door) f.block(...at(u), nx, nz, w + 0.3, y - 0.13, y - 0.01, 0.09, o.sill ?? GREEN); },
    block(u, w, y0, y1, d, hex) { f.block(...at(u), nx, nz, w, y0, y1, d, hex); },
    flat(u0, u1, y0, y1, hex, d = 0.025) { f.quad(hex, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), N); },
    /** Field with a round top, y1 = its highest point. */
    round(u, w, y0, y1, hex, d = 0.025, n = 6) { const r = w / 2, c = P(u, y1 - r, d); if (y1 - r > y0) F.flat(u - r, u + r, y0, y1 - r, hex, d); for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI); f.tri(hex, c, P(u + Math.cos(a) * r, y1 - r + Math.sin(a) * r, d), P(u + Math.cos(b) * r, y1 - r + Math.sin(b) * r, d), N); } },
    disc(u, y, r, hex, d = 0.03, n = 16) { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2); f.tri(hex, P(u, y, d), P(u + Math.cos(a) * r, y + Math.sin(a) * r, d), P(u + Math.cos(b) * r, y + Math.sin(b) * r, d), N); } },
    /** Half ring over an opening. */
    arch(u, y, r0, r1, hex, d = 0.04, n = 12) { for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI), Q = (q, r, e) => P(u + Math.cos(q) * r, y + Math.sin(q) * r, e), out = [R[0] * Math.cos(a), Math.sin(a + 0.1), R[2] * Math.cos(a)]; f.quad(hex, Q(a, r0, d), Q(b, r0, d), Q(b, r1, d), Q(a, r1, d), N); f.quad(hex, Q(a, r1, 0), Q(b, r1, 0), Q(b, r1, d), Q(a, r1, d), out); } },
    /** Small white squares between bricks, under the eaves. */
    teeth(u0, u1, y, h = 0.3, pitch = 0.5) { const n = Math.max(1, Math.round((u1 - u0) / pitch)); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; F.flat(u - 0.13, u + 0.13, y, y + h, WHITE); } },
    drain(u, y0, y1) { const b = at(u); f.drain({ a: b, b: at(u + 1), len: 1, n: [nx, nz] }, 0, y0, y1, { out: 0.05, hex: DARK }); },
  };
  return F;
};

/** Gable with its roof over a face: `half` wide at the eaves y0, ridge at y1, tips `out` in front of the wall. `clip` = half the width of the little
 * hip that cuts off the point, `hip` = how far that leans back. The roof starts `run` in front of the wall at the eaves and its ridge ends `back` behind it. */
function gable(f, F, { half, y0, y1, out, run = out, back, clip = 0, hip = 0, wall = null, wallHalf = half - out, base = y0, roof = SHEET, th = 0.2, boards = WHITE, hang = 1 }) {
  const { P, N, R } = F, k = (y1 - y0) / half, yc = y1 - k * clip, lean = hip ? [N[0], hip / (y1 - yc), N[2]] : N;
  for (const s of [-1, 1]) {
    const poly = [P(0, y1, out - hip), P(s * clip, yc, out), P(s * half, y0, out), P(s * half, y0, run), P(0, y1, -back)], up = [R[0] * s * k, 1, R[2] * s * k];
    for (let i = 1; i < 4; i++) f.tri(roof, poly[0], poly[i], poly[i + 1], up);
    f.quad(SOFFIT, P(s * clip, yc - th, out), P(s * half, y0 - th, out), P(s * half, y0 - th, 0), P(s * clip, yc - th, 0), up.map((v) => -v));
    f.quad(boards, P(s * clip, yc - th - 0.08, out + 0.02), P(s * half, y0 - th - 0.08, out + 0.02), P(s * half, y0 - 0.05, out + 0.02), P(s * clip, yc - 0.05, out + 0.02), N);
    f.quad(EDGE, P(s * clip, yc - 0.05, out + 0.03), P(s * half, y0 - 0.05, out + 0.03), P(s * half, y0 + 0.03, out + 0.03), P(s * clip, yc + 0.03, out + 0.03), N);
    if (hang) f.quad(EDGE, P(s * half, y0 - th, Math.min(run, 0)), P(s * half, y0 - th, out), P(s * half, y0, out), P(s * half, y0, Math.min(run, 0)), [R[0] * s, 0, R[2] * s]);
  }
  if (clip) {
    f.tri(roof, P(-clip, yc, out), P(clip, yc, out), P(0, y1, out - hip), lean); f.quad(SOFFIT, P(-clip, yc - th, 0), P(clip, yc - th, 0), P(clip, yc - th, out), P(-clip, yc - th, out), DOWN);
    F.flat(-clip, clip, yc - th - 0.08, yc - 0.05, boards, out + 0.02); F.flat(-clip, clip, yc - 0.05, yc + 0.03, EDGE, out + 0.03);
  }
  if (wall) {
    const y = y1 - k * wallHalf - th;
    f.quad(wall, P(-wallHalf, base), P(wallHalf, base), P(wallHalf, y), P(-wallHalf, y), N); f.quad(wall, P(-wallHalf, y), P(wallHalf, y), P(clip, yc - th), P(-clip, yc - th), N);
  }
}

/** Hipped roof with wide eaves on timber brackets over the rectangle x0..x1, z0..z1; ridge from xa to xb. `street` / `yard` = stretch of x without eaves, for a gable. */
function hipped(f, { x0, x1, z0, z1, y, top, xa, xb, over = 0.9, street = null, yard = null, roof = SHEET, fine = true }) {
  const zr = (z0 + z1) / 2, t = over / (zr - z0 + over), ym = y + (top - y) * t, L = x0 - over, M = x1 + over, hx = [L + (xa - L) * t, M + (xb - M) * t], th = 0.2;
  const strip = (a, b, n) => { // fascia, soffit and brackets from a to b, which lie on the outer edge
    const N = [n[0], 0, n[1]], q = (v, d, h) => [v[0] - n[0] * d, h, v[1] - n[1] * d], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len / 1.4));
    f.quad(EDGE, q(a, 0, y - th), q(b, 0, y - th), q(b, 0, y + 0.03), q(a, 0, y + 0.03), N); f.quad(SOFFIT, q(a, 0, y - th), q(b, 0, y - th), q(b, over, y - th), q(a, over, y - th), DOWN);
    if (fine) for (let i = 1; i < k; i++) f.block(a[0] + ((b[0] - a[0]) * i) / k - n[0] * over, a[1] + ((b[1] - a[1]) * i) / k - n[1] * over, ...n, 0.13, y - th - 0.16, y - th, over - 0.12, EDGE);
  };
  for (const [z, s, gap] of [[z0, -1, street], [z1, 1, yard]]) {
    const o = z + s * over, dir = [0, zr - z0 + over, s * (top - y)];
    f.quad(roof, [hx[0], ym, z], [hx[1], ym, z], [xb, top, zr], [xa, top, zr], dir);
    for (const [a, b, ia, ib] of gap ? [[L, gap[0], hx[0], gap[0]], [gap[1], M, gap[1], hx[1]]] : [[L, M, hx[0], hx[1]]]) { if (b <= a) continue; f.quad(roof, [a, y, o], [b, y, o], [Math.max(ib, ia), ym, z], [ia, ym, z], dir); strip([a, o], [b, o], [0, s]); }
  }
  f.tri(roof, [L, y, z0 - over], [L, y, z1 + over], [xa, top, zr], [-(top - y), xa - L, 0]); strip([L, z0 - over], [L, z1 + over], [-1, 0]);
  f.tri(roof, [M, y, z0 - over], [M, y, z1 + over], [xb, top, zr], [top - y, M - xb, 0]); strip([M, z0 - over], [M, z1 + over], [1, 0]);
  f.block((xa + xb) / 2, zr, 0, 1, Math.max(0.3, xb - xa), top - 0.04, top + 0.07, 0.08, EDGE); f.block((xa + xb) / 2, zr, 0, -1, Math.max(0.3, xb - xa), top - 0.04, top + 0.07, 0.08, EDGE);
}

/** Low dormer with a flat lid on the slope of a face: `wall`(d) = height of the roof d metres in front of the wall. */
function lid(f, F, u, w, y0, y1, n, slope, y, over) {
  const d0 = over - (y0 - y) / slope, d1 = over - (y1 + 0.35 - y) / slope, { P, N, R } = F, h = w / 2;
  f.quad(SHEET, P(u - h, y0, d0), P(u + h, y0, d0), P(u + h, y1, d0), P(u - h, y1, d0), N);
  for (const s of [-1, 1]) f.tri(SHEET, P(u + s * h, y0, d0), P(u + s * h, y1, d0), P(u + s * h, y1 + 0.35, d1), [R[0] * s, 0, R[2] * s]);
  f.quad(SHEET, P(u - h - 0.2, y1, d0 + 0.3), P(u + h + 0.2, y1, d0 + 0.3), P(u + h + 0.2, y1 + 0.35, d1), P(u - h - 0.2, y1 + 0.35, d1), UP); f.quad(EDGE, P(u - h - 0.2, y1 - 0.12, d0 + 0.3), P(u + h + 0.2, y1 - 0.12, d0 + 0.3), P(u + h + 0.2, y1, d0 + 0.3), P(u - h - 0.2, y1, d0 + 0.3), N);
  for (let i = 0; i < n; i++) f.window(...F.at(u + ((i + 0.5) / n - 0.5) * (w - 0.3), d0), N[0], N[2], y0 + 0.16, (w - 0.3) / n - 0.16, y1 - y0 - 0.36, { frame: GREEN, bar: GREEN, fw: 0.06, out: 0.03, bars: [1, 0], depth: 0, lit: 0.2 });
}
const stack = (f, x, z, y0, y1, w, d) => { f.chimney(x, z, y0, y1, w, d, ARCH); f.band(rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y1 - 0.75, y1 - 0.6, 0.08, ARCH); };
/** Stone steps up to a door sill `y` high, out of a wall that looks along -z (dz = -1) or +z. */
const steps = (p, x, z, dz, w, y, low) => { const n = Math.max(2, Math.round(y / 0.18)); for (let i = 0; i < n; i++) { const d = 0.6 + (n - 1 - i) * 0.3; p.block(x - w / 2, x + w / 2, low, ((i + 1) * y) / n - 0.02, Math.min(z, z + dz * d), Math.max(z, z + dz * d), LIME); } };

/** One of the twins: three floors, a wide clipped gable at the end by the forecourt. `t` counts from the outer end; s = -1 is the mirrored one. */
function twin(p, f, drop, s) {
  const L = 23.4, X = (t) => s * (11.7 - t), D = 15.9, EAVE = 12.75, TOP = 19.2, g = 18.4, B = 1.1, sort = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const ring = [[X(0), 0], [X(L), 0], [X(L), D], [X(5.4), D], [X(5.4), 13.8], [X(0), 13.8]];
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, EAVE + 0.4, BRICK); f.band(ring, B, B + 0.1, 0.05, LIME); f.band(ring, 3.42, 3.62, 0.03, LIME); f.band(ring, EAVE - 1.05, EAVE - 0.93, 0.05, ARCH);
  const S = face(f, X(0), 0, 0, -1, s), G = face(f, X(g), 0, 0, -1, s), C = face(f, X(L), 0, -s, 0, s), O = face(f, X(0), 0, s, 0, -s), Y = face(f, X(0), D, 0, 1, -s), YN = face(f, X(0), 13.8, 0, 1, -s);
  // S and G: u grows with t. C and O: u grows with z.
  const [x0, x1] = sort(X(0), X(L)), [xa, xb] = sort(X(4.6), X(18.8)), slope = (TOP - EAVE) / (D / 2 + 0.9);
  hipped(f, { x0, x1, z0: 0, z1: D, y: EAVE, top: TOP, xa, xb, street: sort(X(g - 6.2), X(g + 6.2)), yard: sort(X(9.8), X(16.2)) });
  gable(f, G, { half: 6.2, y0: EAVE, y1: TOP, out: 1.1, run: 0.9, back: D / 2, clip: 1.5, hip: 1.3, wall: BRICK, wallHalf: 5, base: EAVE - 0.4 });
  const axis = (F, t, w, { shut = [], fields = true } = {}) => {
    const blind = (i, y, h, o) => { if (shut.includes(i)) F.round(t, w, y, y + h, PINK, 0.02); else F.window(t, y, w, h, o); };
    blind(0, 2.2, 2.1, { arch: true, bars: [1, 2] }); blind(1, 6.1, 2, { arch: 0.22 }); blind(2, 10.05, 1.85, { arch: 0.22 });
    if (fields) for (const u of [-0.36, 0, 0.36]) if (Math.abs(u) + 0.13 < w / 2 + 0.05) F.flat(t + u - 0.11, t + u + 0.11, 8.65, 9.45, WHITE);
  };
  axis(S, 6.2, 1.15, { shut: [0] }); for (const t of [9.75, 12, 15.2, 17.25, 19.45, 21.6]) axis(S, t, 1.15, { shut: t === 15.2 ? [1] : [] });
  // The staircase by the outer end: a double door under a little roof, tall windows half a floor out of step.
  S.window(2.1, B - 0.02, 1.7, 2.75, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.3, lit: 0 }); S.block(2.1, 2.6, 4.15, 4.3, 0.95, EDGE); for (const u of [1.1, 3.1]) S.block(u, 0.16, 3.6, 4.15, 0.6, EDGE);
  S.window(2.1, 4.95, 1.1, 2, { arch: 0.2 }); S.window(2.1, 8.6, 1.1, 2.6, { arch: true }); for (const u of [1.74, 2.1, 2.46]) S.flat(u - 0.11, u + 0.11, 7.55, 8.15, WHITE);
  steps(p, X(2.1), 0, -1, 2.2, B - 0.04, -drop);
  // Gable: a twin window in a white field under a round arch, white squares and brick ribs below the slopes.
  G.round(0, 2.3, 13.6, 15.75, WHITE); G.arch(0, 14.6, 1.15, 1.5, ARCH, 0.05); for (const u of [-0.5, 0.5]) G.window(u, 13.75, 0.68, 1.45, { arch: true, fw: 0.05, bars: [0, 1] });
  G.teeth(-1.25, 1.25, 16.7, 0.26, 0.42); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const u = 1.95 + i * 0.55; G.flat(q * u - 0.11, q * u + 0.11, 13.55, 16.05 - i * 0.55, i % 2 ? ARCH : WHITE); }
  G.block(0, 10, 12.86, 13.02, 0.07, ARCH); G.teeth(-4.8, 4.8, 12.2); S.teeth(0.3, 13.2, 12.08);
  const dorm = face(f, X(8.4), 0, 0, -1, s); lid(f, dorm, 0, 4, 14.75, 15.95, 3, slope, EAVE, 0.9);
  // Forecourt side: door and windows in one axis, a small gable of its own over it.
  const mid = 7.95; C.window(mid, B - 0.02, 1.5, 3.1, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: true, lit: 0 }); C.window(mid, 6.1, 1.15, 2, { arch: 0.22 }); C.window(mid, 10.05, 1.15, 1.85, { arch: 0.22 }); for (const u of [-0.36, 0, 0.36]) C.flat(mid + u - 0.11, mid + u + 0.11, 8.65, 9.45, WHITE);
  C.teeth(0.3, 15.6, 12.08); const n = Math.round((B - 0.04) / 0.18); for (let i = 0; i < n; i++) C.block(mid, 2, -drop, ((i + 1) * (B - 0.04)) / n, 0.6 + (n - 1 - i) * 0.3, LIME);

  gable(f, face(f, X(L) - s * 0.95, mid, -s, 0, s), { half: 1.75, y0: EAVE + 0.75, y1: EAVE + 2.55, out: 0.4, back: 2.6, clip: 0.5, hip: 0.4, wall: BRICK, wallHalf: 1.2, base: EAVE - 0.25 });
  { const e = face(f, X(L) - s * 0.95, mid, -s, 0, s); e.window(0, EAVE + 0.15, 1.1, 1.15, { arch: true, fw: 0.1 }); for (const q of [-1, 1]) f.quad(BRICK, e.P(q * 1.2, EAVE - 0.25, 0), e.P(q * 1.2, EAVE - 0.25, -1.6), e.P(q * 1.2, EAVE + 1.2, -1.6), e.P(q * 1.2, EAVE + 1.2, 0), [0, 0, q]); }
  // Outer side: two windows a floor and a small one between them.
  for (const u of [4.2, 10]) axis(O, u, 1.1, { shut: u === 10 ? [1] : [] }); for (const y of [2.6, 6.4, 10.2]) O.window(7.2, y, 0.7, 1.25, { arch: 0.15, bars: [1, 1] }); O.teeth(0.3, 13.5, 12.08);
  // Yard: a row of windows, a door, and a gable half as high. (u runs from the outer end.)
  for (const u of [7, 9.7, 11.8, 14.2, 16.3, 19, 21.4]) axis(Y, u, 1.1, { shut: u === 16.3 ? [2] : u === 11.8 ? [1] : [] });
  YN.window(2.7, B - 0.02, 1.15, 2.5, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.2, lit: 0 }); for (const y of [5.1, 8.9]) YN.window(2.7, y, 1.1, 1.9, { arch: 0.2 }); steps(p, X(2.7), 13.8, 1, 1.7, B - 0.04, -drop);
  gable(f, face(f, X(13), D, 0, 1, -s), { half: 3.2, y0: EAVE, y1: 16.3, out: 0.9, back: 4, clip: 0.9, hip: 0.7, wall: BRICK, wallHalf: 2.4, base: EAVE - 0.4 }); face(f, X(13), D, 0, 1, -s).window(0, 13.1, 1.1, 1.3, { arch: true });
  Y.teeth(5.7, 23.1, 12.08);
  for (const u of [4, 13.05]) S.drain(u, -drop, EAVE - 0.15); Y.drain(5.8, -drop, EAVE - 0.15); Y.drain(L - 0.4, -drop, EAVE - 0.15);
  stack(f, X(17.3), D / 2 + 0.6, 17.5, 20.9, 1.5, 0.8); stack(f, X(7), D / 2 + 0.5, 17.5, 20.7, 0.9, 0.8);
}

/** The exchange: two floors under a hipped roof, a wide gable over the stone portal. x = 0 in the middle of the front, the yard towards +z. */
function exchange(p, f, drop) {
  const EAVE = 9.3, TOP = 15.6, B = 1.05, g = 0.08, W = 9.7, back = [-5.1, 4.4], ring = [[-15.1, 0], [g - W / 2, 0], [g - W / 2, -0.35], [g + W / 2, -0.35], [g + W / 2, 0], [15.1, 0], [15.1, 14.2], [back[1], 14.2], [back[1], 16.5], [back[0], 16.5], [back[0], 14.2], [-15.1, 14.2]];
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, EAVE + 0.35, BRICK); f.band(ring, B, B + 0.1, 0.05, LIME); f.band(ring, 3.7, 3.9, 0.03, LIME); f.band(ring, 5.35, 5.45, 0.04, ARCH); f.band(ring, 8.75, 8.85, 0.04, ARCH);
  const S = face(f, 0, 0, 0, -1, -1), G = face(f, g, -0.35, 0, -1, -1), Y = face(f, 0, 14.2, 0, 1), YG = face(f, -0.35, 16.5, 0, 1), sides = [face(f, 15.1, 7.1, 1, 0), face(f, -15.1, 7.1, -1, 0)]; // S and G: u = x
  const slope = (TOP - EAVE) / 8;
  hipped(f, { x0: -15.1, x1: 15.1, z0: 0, z1: 14.2, y: EAVE, top: TOP, xa: -8.2, xb: 8.2, street: [g - W / 2, g + W / 2], yard: [-6.1, 5.4] });
  gable(f, G, { half: 6.2, y0: 10.35, y1: 16.2, out: 1.15, run: -0.43, back: 7.4, clip: 1.9, hip: 1.7, wall: BRICK, wallHalf: W / 2, base: EAVE });
  for (const q of [-1, 1]) f.quad(BRICK, [g + (q * W) / 2, EAVE, -0.35], [g + (q * W) / 2, EAVE, 1.6], [g + (q * W) / 2, 11.4, 1.6], [g + (q * W) / 2, 11.4, -0.35], [q, 0, 0]);
  const low = { arch: true, bars: [1, 2] }, high = { arch: 0.24, bars: [1, 1] };
  for (const x of [-12.6, -9, 9, 12.6]) { const door = x === 9; S.window(x, 6, 1.2, 2.1, high); if (door) S.window(x, B, 1.5, 3.3, { door: true, glass: OAK, bar: OAK, bars: [1, 1], arch: true, lit: 0, panes: true }); else if (x === 12.6) S.round(x, 1.5, 2, 4.55, BRICK, 0.02); else S.window(x, 2, 1.55, 2.55, low); if (door) steps(p, x, 0, -1, 2.3, B, -drop); }
  for (const u of [-3.75, -2.35, 2.35, 3.75]) { const wide = Math.abs(u) > 3; G.window(wide ? u * 0.985 : u * 0.93, 2, 1.15, 2.5, low); G.window(wide ? u * 0.985 : u * 0.93, 6, 1.05, 2.1, high); } G.window(0, 6.05, 1.2, 2.05, high);
  // Portal: a limestone arch between two columns of ringed brick, a white and brick frieze over it.
  G.block(-1.35, 0.55, B, 4.95, 0.22, LIME); G.block(1.35, 0.55, B, 4.95, 0.22, LIME); G.flat(-1.1, 1.1, 3.9, 4.95, LIME, 0.2); G.block(0, 3.3, 4.8, 5, 0.3, LIME); G.arch(0, 3.05, 1.08, 1.4, LIME, 0.27);
  G.window(0, B, 2.1, 3.02, { door: true, glass: OAK, bar: OAK, bars: [1, 1], arch: true, lit: 0, panes: true, fw: 0.1, frame: LIME, proud: 0.22, depth: 0 });
  G.teeth(-1.2, 1.2, 5.05, 0.42, 0.4); G.block(0, 3.5, 5.5, 5.62, 0.16, LIME);
  for (const q of [-1, 1]) { const [x, z] = G.at(q * 1.78, 0.2); for (let i = 0; i < 14; i++) p.cyl(0.17, 0.17, 0.155, 10, i % 3 ? ARCH : YELLOW, x, 3.35 + i * 0.16, z); p.cyl(0.3, 0.12, 0.35, 10, LIME, x, 3.12, z); p.cyl(0.3, 0.2, 0.14, 10, LIME, x, 4.75, z); p.ball?.(0.18, LIME, x, 5.78, z); }
  steps(p, g, -0.35, -1, 2.9, B, -drop); for (const q of [-1, 1]) p.block(g + q * 1.62 - 0.17, g + q * 1.62 + 0.17, -drop, 0.75, -1.75, -0.35, LIME);
  // Up in the gable: a half-round window in three parts, white plates, ribs and squares.
  const sun = (F, y, r, w) => { F.round(0, 2 * r, y, y + r, GREEN, 0.02, 14); F.arch(0, y, r, r + 0.32, ARCH, 0.06, 14); F.window(0, y - 0.25, w, r + 0.1, { fw: 0.06, bars: [2, 3], lit: 0.8, depth: 0, proud: 0.03 }); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = w / 2 + 0.2 + ((r - w / 2 - 0.35) * i) / 3, b = a + (r - w / 2 - 0.35) / 3 - 0.05, h = Math.sqrt(Math.max(0.02, r * r - (b + 0.02) ** 2)) - 0.12; if (h > 0.25) F.window((q * (a + b)) / 2, y + 0.1, b - a, h, { fw: 0.02, bars: [0, h > 1 ? 3 : 1], lit: 0.8, depth: 0, proud: 0.03 }); } };
  sun(G, 11.65, 1.45, 1.1); for (const q of [-1, 1]) { G.disc(q * 3.1, 10.45, 0.75, ARCH, 0.04); G.disc(q * 3.1, 10.45, 0.57, WHITE, 0.06); for (const u of [1.95, 4.3]) G.block(q * u, 0.22, 9.4, u < 3 ? 13.4 : 11.2, 0.07, ARCH); } G.block(0, W, 9.35, 9.47, 0.06, ARCH); G.teeth(-1.5, 1.5, 13.85, 0.27, 0.42);
  for (const q of [-1, 1]) for (const [u, y] of [[1.9, 13.9], [4.6, 11.3]]) G.block(q * u, 0.14, y - 0.55, y, 0.95, WHITE);
  for (const x of [-9.9, 9.9]) lid(f, face(f, x, 0, 0, -1, -1), 0, 2.1, 10.9, 11.95, 2, slope, EAVE, 0.9);
  // Yard: a huge half-round window over two arched ones.
  for (const x of [-13, -9.6, -6.6, 6.2, 9.4, 12.8]) { Y.window(x, 2, 1.4, 2.5, low); Y.window(x, 6, 1.15, 2.1, high); }
  for (const u of [-2.2, 2.2]) YG.window(u, 2, 1.8, 2.7, low); sun(YG, 5.9, 3.3, 1.9);
  gable(f, YG, { half: 5.75, y0: EAVE, y1: 13.4, out: 0.9, run: -1.4, back: 5.5, clip: 1.3, hip: 1, wall: BRICK, wallHalf: 4.75, base: EAVE - 0.1 }); YG.window(0, 10.6, 1.1, 1.3, { bars: [2, 1] }); YG.teeth(-0.9, 0.9, 9.75, 0.4, 0.42);
  for (const F of sides) { F.window(3.9, 2, 1.5, 2.5, low); F.window(3.9, 6, 1.15, 2.1, high); F.window(-3.9, 6, 1.15, 2.1, high); F.window(-3.9, B, 1.2, 2.6, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.2, lit: 0 }); F.window(0, 2.5, 0.6, 1.5, { arch: true, bars: [0, 2] }); F.window(0, 6.6, 0.6, 1, { bars: [0, 1] }); for (let i = 0; i < 5; i++) F.block(-3.9, 1.8, -drop, ((i + 1) * (B - 0.03)) / 5, 0.7 + (4 - i) * 0.3, LIME); F.teeth(-6.8, 6.8, 8.92, 0.24); }
  for (const [a, b] of [[-14.8, -5], [5.2, 14.8]]) { S.teeth(a, b, 8.92, 0.24); Y.teeth(a, b, 8.92, 0.24); }
  for (const x of [-14.8, -5.05, 5.25, 14.8]) S.drain(x, -drop, EAVE - 0.15);
  stack(f, -4.2, 7.6, 14, 17.3, 1.1, 0.9); stack(f, 4, 7.6, 14, 17.3, 1.1, 0.9); stack(f, 7, 9.4, 13.5, 16.6, 0.9, 0.7);
}

/** Water tower: the brick shaft with its steep hood of four crossed gables and the white lantern. Centre at the origin of the frame. */
function tower(p, f, y0) {
  const H = 3.75, ring = rect(-H, H, -H, H);
  f.walls(ring, y0, 19.4, BRICK); f.band(ring, 17.3, 17.42, 0.05, ARCH); f.band(ring, 18.72, 18.84, 0.05, ARCH);
  for (const n of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const F = face(f, n[0] * H, n[1] * H, ...n);
    for (const u of [-1.1, 1.1]) F.window(u, 11.8, 0.95, 1.5, { bars: [1, 2], arch: 0.12 });
    F.window(0, 14.8, 3.4, 1.9, { arch: 1.55, bars: [5, 3], fw: 0.3, lit: 1 });
    for (let i = 0; i < 9; i++) F.round((i - 4) * 0.76, 0.5, 17.65, 18.35, WHITE, 0.03, 5);
    for (const q of [-1, 1]) [[1.55, 2.75], [2.05, 2.05], [2.5, 1.37], [3, 0.73]].forEach(([u, h]) => F.flat(q * u - 0.13, q * u + 0.13, 19.1, 19.1 + h, WHITE, 0.03));
    F.round(0, 1.5, 19.95, 21.75, WHITE, 0.03, 10); F.arch(0, 21, 0.75, 1.05, ARCH, 0.06, 10); for (const u of [-0.36, 0.36]) F.window(u, 20, 0.5, 1.2, { arch: true, fw: 0.04, bars: [0, 2], proud: 0.03, depth: 0 });
    F.teeth(-1.15, 1.15, 22.3, 0.25, 0.42); F.block(0, 2.4, 19.7, 19.82, 0.06, ARCH);
    gable(f, F, { half: 4.43, y0: 19.3, y1: 25.5, out: 0.68, back: H, clip: 1.6, hip: 1.93, wall: BRICK, wallHalf: H, base: 19.1, th: 0.16 });
    // Lantern: louvres in white frames under a hood of the same cut.
    const K = face(f, n[0] * 0.95, n[1] * 0.95, ...n); f.quad(SHEET, K.P(-1.15, 24.7, 0.2), K.P(1.15, 24.7, 0.2), K.P(0.95, 26.05, 0), K.P(-0.95, 26.05, 0), [n[0], 0.15, n[1]]);
    K.flat(-0.95, 0.95, 26.05, 27.7, LOUVRE, 0); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) K.flat(q * 0.42 - 0.33, q * 0.42 + 0.33, 26.22 + i * 0.2, 26.32 + i * 0.2, EDGE, 0.015);
    gable(f, K, { half: 1.45, y0: 27.25, y1: 29.05, out: 0.5, back: 0.95, clip: 0.5, hip: 0.55, wall: LOUVRE, wallHalf: 0.95, base: 27.2, th: 0.1 });
  }
  for (const x of [-H + 0.12, H - 0.12]) face(f, x, H, 0, 1).drain(0, y0, 19.2);
}

/** Chimney, 40 m: a square foot of patterned brick, a round shaft with iron rings and a ladder, a railing round the top. */
function chimney(p, f, x, z, drop) {
  const h = 2.25, foot = rect(x - h, x + h, z - h, z + h), T = 40, R = (y) => 1.95 - (y - 6.4) * 0.0155;
  f.walls(foot, -drop, 5.2, BRICK); f.band(foot, 4.1, 4.2, 0.04, ARCH); [[5.2, 0.1], [5.4, 0.2], [5.6, 0.3]].forEach(([y, d]) => f.band(foot, y, y + 0.22, d, ARCH)); f.band(foot, 5.82, 5.95, 0.42, EDGE); f.slope(p.grow(foot, 0.42), p.grow(foot, -0.5), 5.95, 6.35, SHEET);
  for (const n of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const F = face(f, x + n[0] * h, z + n[1] * h, ...n); for (let i = 0; i < 7; i++) F.block((i - 3) * 0.42, 0.18, 4.3, 4.62, 0.05, ARCH); }
  p.lathe([[2.3, 5.9], [2.3, 6.5], [2.12, 6.6], [2.12, 7.2], [R(7.3), 7.3], [R(16), 16], [R(25), 25], [R(34), 34], [R(38.6), 38.6]], 28, STACK, x, 0, z);
  p.lathe([[R(38.6), 38.6], [R(38.6) + 0.12, 38.7], [R(38.6) + 0.12, 39.1], [R(38.6), 39.2], [R(38.6), T], [0.95, T], [0.95, 38.5]], 28, STACK, x, 0, z); p.cyl(0.95, 0.95, 0.1, 16, DARK, x, 39, z);
  for (let y = 9; y < 38; y += 2.35) p.lathe([[R(y) + 0.005, y], [R(y) + 0.035, y], [R(y) + 0.035, y + 0.09], [R(y) + 0.005, y + 0.09]], 20, IRON, x, 0, z);
  const top = R(38.6) + 0.5; p.lathe([[R(38.6), 38.95], [top, 38.95], [top, 39.02], [R(38.6), 39.02]], 20, IRON, x, 0, z); for (const y of [39.5, 40.05]) p.lathe([[top - 0.03, y], [top + 0.03, y], [top + 0.03, y + 0.05], [top - 0.03, y + 0.05]], 20, IRON, x, 0, z);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, c = [x + Math.cos(a) * top, z + Math.sin(a) * top]; p.limb([c[0], 39, c[1]], [c[0], 40.1, c[1]], 0.025, 0.025, IRON, 4); }
  const L = (u, y) => [x + u, y, z + R(y) + 0.18]; for (const u of [-0.22, 0.22]) p.limb(L(u, 6.6), L(u, 39), 0.03, 0.03, IRON, 4); for (let y = 7; y < 38.8; y += 0.5) { const c = L(0, y); p.box(0.44, 0.03, 0.03, IRON, ...c); }
}

/** Engine house: the boiler house with the tower in its corner, the gabled wing beside the chimney, and the later cold store, kept plain. */
function engine(p, f, drop) {
  const low = { arch: 0.25, bars: [1, 3] }, B = 0.8;
  const part = (ring, y, wall, foot = B) => { f.walls(ring, -drop, foot, FOOT); f.walls(ring, foot, y, wall); };
  // Boiler house, one tall floor; a lean-to runs along its front, past the foot of the tower.
  part([[-26.9, -23.8], [3.6, -23.8], [3.6, 3.8], [-26.9, 3.8]], 6.4, BRICK); part([[-19.2, 3.7], [3.55, 3.7], [3.55, 5.5], [-19.2, 5.5]], 5.4, BRICK);
  hipped(f, { x0: -26.9, x1: 3.6, z0: -23.8, z1: 3.8, y: 6.3, top: 9.2, xa: -18, xb: -5, over: 0.7, roof: FELT, yard: [-19.6, 3.7] });
  const tilt = (x0, x1, z0, y0, z1, y1, over = 0.5) => { f.quad(FELT, [x0 - 0.3, y0, z0], [x1 + 0.3, y0, z0], [x1 + 0.3, y1, z1 + over], [x0 - 0.3, y1, z1 + over], UP); f.quad(EDGE, [x0 - 0.3, y1 - 0.2, z1 + over], [x1 + 0.3, y1 - 0.2, z1 + over], [x1 + 0.3, y1, z1 + over], [x0 - 0.3, y1, z1 + over], [0, 0, 1]); f.quad(SOFFIT, [x0 - 0.3, y1 - 0.2, z1], [x1 + 0.3, y1 - 0.2, z1], [x1 + 0.3, y1 - 0.2, z1 + over], [x0 - 0.3, y1 - 0.2, z1 + over], DOWN); };
  tilt(-19.2, 3.55, 3.7, 6.45, 5.5, 5.5); f.quad(FELT, [-19.6, 6.3, 3.8], [3.7, 6.3, 3.8], [3.7, 6.62, 3.2], [-19.6, 6.62, 3.2], UP);
  const front = face(f, 0, 5.5, 0, 1); front.window(-16.6, 0.05, 2.7, 3.5, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.6, lit: 0 }); for (const x of [-13.4, -10.4, -7.4, -4.4, -1.4]) front.window(x, 2, 1.45, 2.1, low); front.window(1.6, 0.05, 1.2, 2.3, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.2, lit: 0 });
  const west = face(f, -33.5, -9.7, -1, 0), rear = face(f, 0, -23.8, 0, -1);
  face(f, 0, 3.8, 0, 1).window(-23.1, 2, 1.45, 2.3, low); for (const u of [-1.4, 5.6, 9, 12.4, 15.8, 19.2, 22.6]) rear.window(u, 2, 1.45, 2.4, low);
  // Coal store at the south-west end, under a roof that leans against the boiler house.
  part([[-33.5, -23.1], [-26.8, -23.1], [-26.8, 3.65], [-33.5, 3.65]], 4.9, BRICK); f.quad(FELT, [-34, 4.85, -23.6], [-34, 4.85, 4.15], [-26.8, 6.1, 4.15], [-26.8, 6.1, -23.6], UP); f.quad(EDGE, [-34, 4.65, -23.6], [-34, 4.65, 4.15], [-34, 4.85, 4.15], [-34, 4.85, -23.6], [-1, 0, 0]); f.quad(SOFFIT, [-34, 4.65, -23.6], [-34, 4.65, 4.15], [-33.5, 4.65, 4.15], [-33.5, 4.65, -23.6], DOWN);
  for (const [z, q] of [[-23.1, -1], [3.65, 1]]) { f.tri(BRICK, [-33.5, 4.9, z], [-26.8, 4.9, z], [-26.8, 6.1, z], [0, 0, q]); f.quad(EDGE, [-34, 4.65, z + q * 0.5], [-26.8, 5.9, z + q * 0.5], [-26.8, 6.1, z + q * 0.5], [-34, 4.85, z + q * 0.5], [0, 0, q]); f.quad(SOFFIT, [-34, 4.65, z + q * 0.5], [-26.8, 5.9, z + q * 0.5], [-26.8, 5.9, z], [-34, 4.65, z], DOWN); }
  for (const u of [-10, -3.4, 3.2, 9.8]) west.window(u, 0.05, 2.5, 3.2, { door: true, glass: RED, bar: RED, bars: [1, 1], arch: 0.4, lit: 0 }); for (const u of [-6.7, 0, 6.5]) west.window(u, 2, 1.2, 1.6, low);
  tower(p, f, 4); chimney(p, f, 5.8, 9.6, drop);
  // The gabled wing: two floors, low roof, open brick arches over green windows.
  const E = 8.6, wing = rect(8.4, 22.3, -12, 20.7); part(wing, E, BRICK); const g = face(f, 15.35, 20.7, 0, 1); gable(f, g, { half: 7.9, y0: E - 0.2, y1: 10.9, out: 0.9, back: 33.4, wall: BRICK, wallHalf: 6.95, base: E - 0.2, roof: FELT, boards: EDGE });
  gable(f, face(f, 15.35, -12, 0, -1), { half: 7.9, y0: E - 0.2, y1: 10.9, out: 0.7, back: 0.5, wall: BRICK, wallHalf: 6.95, base: E - 0.2, roof: FELT, boards: EDGE });
  for (const u of [-2.2, 2.2]) g.window(u, 5.8, 1.3, 1.8, { ...low, glass: GREEN, bars: [1, 5] }); g.disc(0, 9, 0.62, ARCH, 0.04); g.disc(0, 9, 0.46, WHITE, 0.06); for (const u of [-5, 0, 5]) g.window(u, 1.9, 1.4, 2, low); f.band(wing, 4.7, 4.82, 0.05, ARCH);
  for (const [F, us] of [[face(f, 8.4, 0, -1, 0), [14.5, 18]], [face(f, 22.3, 0, 1, 0), [-6, -10, -14, -18]]]) for (const u of us) F.window(u, 5.8, 1.2, 1.7, low);
  // Cold store: yellow brick, hardly a window, a loading deck under a flat roof. (The red brick office of 1963 at its end is a separate outline.)
  const cold = [[22.2, -23], [22.2, 12.5], [70, 12.5], [71, -23]], back = [[3.6, -23.7], [22.3, -23.2], [22.3, -11.9], [3.6, -11.9]]; part(cold, 6.8, YELLOW, 0.9); part(back, 6.3, BRICK); p.prism(back, 6.2, 6.35, EDGE, FELT);
  hipped(f, { x0: 22.2, x1: 70.4, z0: -23, z1: 12.5, y: 6.8, top: 9.3, xa: 34, xb: 58, over: 0.3, roof: FELT, fine: false }); p.prism([[24, 12.4], [69.4, 12.4], [69.4, 18.9], [34, 18.9], [34, 20.6], [24, 20.6]], 4.1, 4.4, IRON, FELT); p.prism([[24, 12.4], [69.4, 12.4], [69.4, 18.6], [24, 18.6]], -drop, 1.05, LIME);
  for (let x = 25; x < 69; x += 5.3) p.box(0.14, 4.2, 0.14, IRON, x, 2, 18.2); const deck = face(f, 0, 12.5, 0, 1); for (const x of [28, 36, 44, 52, 60, 67]) deck.window(x, 1.06, 2.4, 2.7, { door: true, glass: IRON, bar: IRON, bars: [1, 1], planks: false, fw: 0.08, lit: 0 });
}

const HEAD = -31.17;
export default [
  { name: 'Slakthuset, the exchange', at: [2090, -2508], origin: [2090.5, -2516.4], heading: HEAD, door: [0, -2.4], build: exchange },
  { name: 'Slakthuset, southern gatehouse', at: [2124, -2516], origin: [2127.35, -2523.75], heading: HEAD, door: [0, -1.5], build: (p, f, drop) => twin(p, f, drop, 1) },
  { name: 'Slakthuset, northern gatehouse', at: [2080.9, -2536], origin: [2080.7, -2551.9], heading: HEAD, door: [0, -1.5], solids: [rect(-11.7, 11.7, 0, 15.9)], build: (p, f, drop) => twin(p, f, drop, -1) },
  { name: 'Slakthuset, engine house and water tower', at: [2128, -2360], also: [[2175, -2400], [2118, -2347]], origin: [2141.3, -2367.3], heading: 60.17, door: [-8, 7], solids: [rect(3.5, 8.1, 7.3, 11.9)], build: engine },
];
