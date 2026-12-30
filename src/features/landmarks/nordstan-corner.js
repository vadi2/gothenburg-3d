// Where Nordstan meets the square and the canal: the gable house of 1912-14 on the cut corner, pale plaster under a skirt of black-brown tiles, and the hotel north of it,
// red brick and glass under a high roof of silver-grey sheet. Read off one photo from the bridge whose camera was worked out from the outlines (docs/reference/hotel-eggers.md),
// plan and roofs off the city's aerial photos of 2023 and 2025. Not seen, so assumed: the ground floors, the hotel towards Postgatan, the walls to the yard. No sign on the roof.
import { paint } from '../../core/landmark-kit.js';
import { onWall, rod, wallOf, FELT, PLANT, STEEL } from './on-wall.js';

const flat = (hex) => paint(hex, 0), metal = (hex) => paint(hex, 'copper'), DOWN = [0, -1, 0];
const WALL = paint('#cdc7bf', 'ochre'), TRIM = paint('#dcd7cf', 'ochre'), STONE = paint('#6d6862', 'granite'), OAK = flat('#5a3a32'), SKIRT = paint('#3b2b28', 'tile'), TILE = paint('#5f4c42', 'tile'), GREEN = metal('#74a08e'), BRICKS = paint('#6e4438', 'brick'), COVER = flat('#c4c9c6');
const RED = paint('#96604a', 'brick'), SHEET = metal('#a4adb6'), GREY = flat('#7f868b'), SLAB = flat('#c2c5c5'), RAIL = flat('#6f777c'), GLASS = paint('#5b7480', 'pane'), FRAME = flat('#555c61');

// Corners in world metres. The gable house: N to A along the square, A to B the cut corner with the gable, B to W along the canal; K is the corner in the yard.
const N = [275, -64.1], A = [281.7, -45.55], B = [277, -41.8], W = [264, -39.2], NW = [261.7, -48.7], K = [268.05, -50.6], N2 = [264.6, -60.4];
const H = [263.1, -99.3], H2 = [247.4, -94.5], S2 = [258.1, -59.2]; // the hotel: N to H along the square, H to H2 along Postgatan
/** The part of the corner that stands outside the outline of the map. */
export const SKEW = [W, B, A, [281, -44.1]];

/** L: world to local; g: height of the pavement, floor: of the yard. */
export function squareCorner(p, f, L, g, floor) {
  gableHouse(p, f, L, g); hotel(p, f, L, g);
  const yard = [NW, K, N2, S2, [258.3, -58]].map(L);
  p.prism(yard, floor - 0.2, floor, FELT, FELT);
}

/** A flat face through corners [x, y, z], turned to the side `dir` looks to. */
function face(f, hex, pts, dir) {
  const [a, b, c] = pts, u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]);
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1, s = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? -1 : 1;
  n = n.map((q) => (q * s) / l);
  if (pts.length === 4) f.quad(hex, ...pts, n); else f.tri(hex, ...pts, n);
}

function gableHouse(p, f, L, g) {
  const CORNICE = 15.5, EAVE = 18.3, RIDGE = 24.7, from = L([270, -51]), wall = (a, b, seed) => onWall(f, wallOf(L(a), L(b), from), g, seed);
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], J = [275.4, -46.4], R = [269.9, -62.3]; // tip of the gable; where its ridge meets the long one; that one's end at the hotel
  const P = (v, y, d = [0, 0]) => { const [x, z] = L([v[0] + d[0], v[1] + d[1]]); return [x, g + y, z]; };
  const frame = (w, t0, t1, y0, y1, o = {}) => w.pane(t0, t1, y0, y1, { frame: OAK, reveal: WALL, depth: 0.16, bar: 0.08, lit: 0.25, ...o });
  // The square, and the canal: windows of three lights, a band with small teeth, narrow windows close together above it
  const street = wall(A, N, 201), canal = wall(B, W, 202);
  for (const [w, axes, wide] of [[street, [1.95, 6.8, 11.7, 16.55], 2.1], [canal, [3.3, 9.3], 1.9]]) {
    const pairs = axes.flatMap((t) => [[t - 1.15, t - 0.15], [t + 0.15, t + 1.15]]), big = axes.map((t) => [t - wide / 2, t + wide / 2]), n = Math.round((w.len - 1.3) / 1.24), long = w === street;
    w.shops(STONE, 3.35, long ? 4 : 3, 0.9, { sign: 0.5, signHex: STONE }); w.box(TRIM, 0, w.len, 3.3, 3.5, 0, 0.12);
    w.grid(WALL, 3.35, 6.6, pairs, [[4.15, 5.9]], (a, b, y0, y1) => frame(w, a, b, y0, y1, { rails: [y1 - 0.55] }));
    w.grid(WALL, 6.6, 12.5, big, [[7.2, 8.95], [10.3, 12]], (a, b, y0, y1) => { frame(w, a, b, y0, y1, { n: 3, rails: [y1 - 0.55, y0 + 0.55] }); w.box(TRIM, a - 0.1, b + 0.1, y0 - 0.1, y0, 0, 0.1); });
    w.grid(WALL, 12.5, CORNICE, long ? w.cols(n, 0.86, 0.55, w.len - 0.55) : big, [[13.05, 14.9]], (a, b, y0, y1) => frame(w, a, b, y0, y1, { n: long ? 1 : 3, rails: [y1 - 0.6] }));
    if (long) { w.box(TRIM, 0.3, w.len - 0.2, 12.62, 12.9, 0, 0.22); for (let t = 0.4; t < w.len - 0.3; t += 0.42) w.box(TRIM, t, t + 0.2, 12.42, 12.62, 0, 0.16); }
    for (const t of long ? [4.4, 9.25, 14.1] : [6.4]) w.quad(TRIM, t - 0.12, t + 0.12, 6.7, 12.4, 0.05); // flat strips between the axes
    w.box(long ? STONE : GREEN, 0, w.len, CORNICE - 0.14, CORNICE + 0.08, -0.1, 0.3);
    // The skirt of tiles, nearly upright, with a window under a pointed gable of copper in each axis
    f.quad(SKIRT, w.P(0, CORNICE, 0.12), w.P(w.len, CORNICE, 0.12), w.P(w.len, EAVE, -0.3), w.P(0, EAVE, -0.3), [w.N[0], 0.14, w.N[2]]);
    w.box(COVER, 0, w.len, EAVE - 0.08, EAVE + 0.06, -0.5, -0.14);
    for (const t of axes) {
      const a = t - 0.95, b = t + 0.95, y0 = 16.45, y1 = 18.2, tip = 19.8, d = 0.12, back = -1.5, side = w.A.map((v) => -v), low = 16.25;
      w.quad(OAK, a, b, low, y1 + 0.05, d - 0.03); w.pane(a + 0.13, b - 0.13, y0, y1 - 0.1, { d: d + 0.02, depth: 0.03, n: 2, rails: [y1 - 0.65], frame: OAK, bar: 0.09, lit: 0.2, blinds: 0.8 });
      for (const [s, dir] of [[a, side], [b, w.A]]) f.quad(SKIRT, w.P(s, low, back), w.P(s, low, d - 0.03), w.P(s, y1, d - 0.03), w.P(s, y1, back), dir);
      f.tri(GREEN, w.P(a - 0.14, y1, d + 0.06), w.P(b + 0.14, y1, d + 0.06), w.P(t, tip, d + 0.06), w.N);
      for (const [s, dir] of [[a - 0.14, side], [b + 0.14, w.A]]) f.quad(GREEN, w.P(s, y1, d + 0.12), w.P(t, tip, d + 0.12), w.P(t, tip, back - 0.9), w.P(s, y1, back + 0.6), [dir[0], 1, dir[2]]);
    }
  }
  // The roof: one long ridge along the square, bent to the tip of the gable, and a hip that comes up along the canal
  const e = EAVE, out = [0.05, -0.02], hex = TILE;
  face(f, hex, [P(N, e), P(A, e, out), P(J, RIDGE), P(R, RIDGE)], [1, 1, 0]); face(f, hex, [P(A, e, out), P(M, RIDGE), P(J, RIDGE)], [1, 1, 0]);
  face(f, hex, [P(B, e), P(M, RIDGE), P(J, RIDGE)], [-0.5, 1, 1]); face(f, hex, [P(B, e), P(W, e), P(J, RIDGE)], [0, 1, 1]);
  face(f, hex, [P(W, e), P(NW, e - 1), P(J, RIDGE)], [-1, 1, 0]); face(f, hex, [P(NW, e - 1), P(K, e - 1), P(J, RIDGE)], [-1, 1, -1]); face(f, hex, [P(K, e - 1), P(N2, e - 1), P(R, RIDGE), P(J, RIDGE)], [-1, 1, 0]);
  const [r0, r1] = [P(R, RIDGE), P(J, RIDGE)], [r2] = [P(M, RIDGE)]; p.limb(r0, r1, 0.14, 0.14, SKIRT, 6); p.limb(r1, r2, 0.14, 0.14, SKIRT, 6);
  // Half-round dormers over the pointed ones, and two broad chimneys on the ridge
  const run = 5.6, at = (y) => -((y - EAVE) / (RIDGE - EAVE)) * run - 0.05; // how far in the slope to the square is at a height
  for (const t of [1.7, 6.5, 11.35, 16.05]) {
    const y0 = 19.65, r = 0.68, d = at(y0) + 0.12, arc = Array.from({ length: 9 }, (_, i) => [Math.cos((Math.PI * i) / 8), Math.sin((Math.PI * i) / 8)]);
    for (let i = 0; i < 8; i++) {
      const [[c0, s0], [c1, s1]] = [arc[i], arc[i + 1]], q = (c, s, k, o) => w3(t + c * k, y0 + s * k * 1.4, o);
      f.tri(COVER, q(0, 0, 0, d), q(c0, s0, r, d), q(c1, s1, r, d), street.N); f.tri(GLASS, q(0, 0.1, 0.4, d + 0.03), q(c0, s0, r * 0.72, d + 0.03), q(c1, s1, r * 0.72, d + 0.03), street.N);
      const m = (c0 + c1) / 2, dir = [street.A[0] * m, (s0 + s1) / 2, street.A[2] * m]; f.quad(GREEN, q(c0, s0, r * 1.18, d + 0.1), q(c1, s1, r * 1.18, d + 0.1), q(c1, s1, r * 1.18, at(y0 + 1.1) - 0.5), q(c0, s0, r * 1.18, at(y0 + 1.1) - 0.5), dir);
      f.quad(GREEN, q(c0, s0, r, d + 0.1), q(c1, s1, r, d + 0.1), q(c1, s1, r * 1.18, d + 0.1), q(c0, s0, r * 1.18, d + 0.1), street.N);
    }
  }
  function w3(t, y, d) { return street.P(t, y, d); }
  for (const t of [5.2, 11.6]) { const o = street.P(t, 0, -run); p.box(0.9, 2.4, 2.1, BRICKS, o[0], g + RIDGE - 0.35, o[2]); p.box(1.05, 0.18, 2.25, STONE, o[0], g + RIDGE + 0.9, o[2]); }
  // The gable on the cut corner: plain, between flat pillars, with one tall strip of narrow windows and a round balcony over it
  const G = wall(B, A, 203), D = 0.28, c = G.len / 2, strip = [c - 1.15, c + 1.15], SHOULDER = 18.5;
  G.shops(STONE, 3.35, 1, 1.6, { sign: 0.5, signHex: STONE, depth: 0.5 }); G.box(TRIM, 0, G.len, 3.3, 3.5, 0, 0.12 + D);
  G.box(WALL, 0, strip[0], 3.5, SHOULDER, 0, D); G.box(WALL, strip[1], G.len, 3.5, SHOULDER, 0, D);
  G.quad(WALL, ...strip, 3.5, 7.1, D); frame(G, c - 0.8, c + 0.8, 4.15, 5.9, { d: D + 0.02, depth: 0.03, n: 3, rails: [5.35], reveal: null });
  const narrow = [0, 1, 2].map((i) => [strip[0] + 0.22 + i * 0.66, strip[0] + 0.76 + i * 0.66]);
  G.grid(WALL, 7.1, 15.3, narrow, [[7.4, 9.4], [9.8, 12], [12.4, 14.9]], (a, b, y0, y1) => frame(G, a, b, y0, y1, { rails: [y1 - 0.6] }), ...strip); G.quad(WALL, ...strip, 15.3, SHOULDER, 0); G.ledge(WALL, ...strip, SHOULDER, 0, D, DOWN);
  narrow.forEach(([a, b]) => frame(G, a, b, 16.9, 18.3, { d: 0.03, depth: 0.02, reveal: null }));
  for (const t of [strip[0] - 0.12, strip[1] - 0.12]) { G.box(TRIM, t, t + 0.24, 6.9, 18.9, D, D + 0.16); }
  const b0 = G.P(c, 0, D); for (const [y, r, h] of [[15.25, 1.15, 1.45], [6.75, 0.95, 0.3]]) p.cyl(r, r * (h < 1 ? 0.6 : 0.96), h, 14, TRIM, b0[0], g + y + h / 2, b0[2]);
  for (const t of [0.95, G.len - 0.95]) frame(G, t - 0.33, t + 0.33, 16.4, 17.7, { d: D + 0.02, depth: 0.03, reveal: null });
  // its point, with the copper along the edge, a small opening and a slit
  const tip = G.P(c, RIDGE + 0.45, D), sh = [G.P(0, SHOULDER, D), G.P(G.len, SHOULDER, D)]; f.tri(WALL, ...sh, tip, G.N);
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const a = sh[i], n = [G.A[0] * s, 0.7, G.A[2] * s], back = (v, k) => [v[0] - G.N[0] * k, v[1], v[2] - G.N[2] * k], lift = (v, k) => [v[0] + G.A[0] * s * k * 0.7, v[1] + k, v[2] + G.A[2] * s * k * 0.7];
    f.quad(GREEN, lift(back(a, -0.08), 0.12), lift(back(tip, -0.08), 0.12), lift(back(tip, 0.75), 0.12), lift(back(a, 0.75), 0.12), n); f.quad(GREEN, back(a, -0.08), back(tip, -0.08), lift(back(tip, -0.08), 0.12), lift(back(a, -0.08), 0.12), G.N);
    f.quad(WALL, back(a, 0.7), back(tip, 0.7), lift(back(tip, 0.7), 0.12), lift(back(a, 0.7), 0.12), G.N.map((v) => -v));
  }
  f.tri(WALL, ...sh.map((v) => v.map((q, i) => q - G.N[i] * 0.7)), tip.map((q, i) => q - G.N[i] * 0.7), G.N.map((v) => -v));
  G.quad(OAK, c - 0.24, c + 0.24, 21.3, 22, D + 0.02); G.quad(OAK, c - 0.07, c + 0.07, 22.9, 24, D + 0.02);
  // Walls to the yard and over the hotel's low part, a stair tower with a low dome, and the green spire on the ridge
  for (const [a, b, i] of [[W, NW, 0], [NW, K, 1], [K, N2, 2], [N2, N, 3]]) {
    const w = wall(a, b, 210 + i), top = i === 3 ? EAVE : EAVE - 1;
    if (i !== 1 && i !== 2) { w.quad(WALL, 0, w.len, 0, top); if (i === 3) f.tri(WALL, w.P(0, top - 1, 0), w.P(w.len, top, 0), P(R, RIDGE), w.N); continue; }
    w.grid(WALL, 0, top, w.cols(Math.max(2, Math.round(w.len / 2.6)), 1.2), [6.4, 9.5, 12.6, 15].map((y) => [y, y + 1.6]), (t0, t1, y0, y1) => frame(w, t0, t1, y0, y1, { n: 2 }));
  }
  const [sx, , sz] = P([267.4, -55], 0); p.cyl(1.35, 1.35, 21, 10, WALL, sx, g + 10, sz); p.lathe([[1.55, 0], [1.5, 0.3], [1.1, 1.1], [0.5, 1.6], [0.08, 2.1], [0, 2.15]], 10, GREEN, sx, g + 20.4, sz);
  const [tx, , tz] = P([273.2, -45.7], 0); p.lathe([[1.2, 0], [1.05, 1.6], [0.95, 2.2], [0.6, 2.9], [0.55, 3.2], [0.78, 3.5], [0.8, 3.8], [0.5, 4.3], [0.36, 4.5], [0.33, 5.3], [0.4, 5.4], [0.2, 6.5], [0.05, 9.2], [0, 9.3]], 8, GREEN, tx, g + 23.7, tz);
  const edge = [P(N, EAVE), P(R, RIDGE)], up = (v, h, k) => [v[0] + street.A[0] * k, v[1] + h, v[2] + street.A[2] * k]; // copper along the roof's end, against the hotel
  f.quad(GREEN, up(edge[0], 0.35, 0.05), up(edge[1], 0.35, 0.05), up(edge[1], 0.35, -0.45), up(edge[0], 0.35, -0.45), [street.N[0], 1, street.N[2]]); f.quad(GREEN, up(edge[0], 0.35, -0.45), up(edge[1], 0.35, -0.45), up(edge[1], 0, -0.45), up(edge[0], 0, -0.45), street.A.map((v) => -v));
}

function hotel(p, f, L, g) {
  const LOW = 4.6, FLOOR = 2.72, BRICK = 15.5, DECK = 15.9, EAVE = 19, RIDGE = 28, WEST = 23.5, from = L([260, -78]), wall = (a, b, seed) => onWall(f, wallOf(L(a), L(b), from), g, seed);
  const P = (v, y) => { const [x, z] = L(v); return [x, g + y, z]; };
  const front = wall(N, H, 221), side = wall(H, H2, 222);
  for (const [w, bays] of [[front, 5], [side, 2]]) {
    const s = w.len / bays, k = s / 7.35, cols = Array.from({ length: bays }, (_, i) => [[1.15, 3.3], [4.05, 6.2]].map((c) => c.map((t) => s * i + t * k))).flat();
    w.shops(GREY, LOW, bays * 2, 0.6, { sign: 0.9 }); w.box(GREY, 0, w.len, LOW - 0.1, LOW + 0.12, 0, 0.18);
    w.grid(RED, LOW, BRICK, cols, [0, 1, 2, 3].map((k) => [LOW + k * FLOOR + 0.42, LOW + k * FLOOR + 2.62]), (a, b, y0, y1) => {
      w.pane(a, b, y0, y1, { n: 2, reveal: RED, frame: FRAME, depth: 0.14, bar: 0.07, lit: 0.3 });
      for (const y of [0.3, 0.6, 0.9]) w.quad(RAIL, a, b, y0 + y, y0 + y + (y > 0.8 ? 0.06 : 0.03), 0.06);
    });
    // The floor of glass behind a narrow terrace, and the eaves of sheet over it
    w.box(SLAB, 0, w.len, BRICK, DECK, 0, 0.3); w.ledge(SLAB, 0, w.len, DECK, -1.4, 0.3);
    const n = Math.round(w.len / 1.25), D = -0.8;
    w.pane(0, w.len, DECK, EAVE - 0.25, { d: D, depth: 0.02, n, frame: RAIL, bar: 0.08, lit: 0.3, blinds: 0.15 });
    for (let i = 0; i <= bays; i++) { const t = Math.min(w.len - 0.04, Math.max(0.04, (w.len * i) / bays)); w.box(SLAB, t - 0.04, t + 0.04, DECK, EAVE - 0.2, D, -0.1); } // screens between the rooms
    for (const y of [0.25, 0.5, 0.75]) w.quad(RAIL, 0, w.len, DECK + y, DECK + y + 0.03, 0.2); w.box(RAIL, 0, w.len, DECK + 1, DECK + 1.06, 0.17, 0.24);
    w.box(SHEET, 0, w.len, EAVE - 0.22, EAVE + 0.04, D, 0.45);
  }
  // The roof: steep to the square and to Postgatan, low and stepped to the west where the machines stand
  const R0 = [267.2, -62.4], R1 = [258, -91.4], N1 = P(N, EAVE), HE = P(H, EAVE), HW = P(H2, EAVE), W0 = P(S2, WEST), W1 = P([249.2, -88.8], WEST), r0 = P(R0, RIDGE), r1 = P(R1, RIDGE);
  face(f, SHEET, [N1, HE, r1, r0], [1, 1, 0]); face(f, SHEET, [HE, HW, r1], [0, 1, -1]); face(f, SHEET, [HW, W1, r1], [-1, 1, -1]); face(f, SHEET, [W0, W1, r1, r0], [-1, 1, 0]);
  const n1 = front.P(0, EAVE, 0), h1 = front.P(front.len, EAVE, 0), slope = (t, k) => n1.map((v, i) => (v * (1 - t) + h1[i] * t) * (1 - k) + (r0[i] * (1 - t) + r1[i] * t) * k); // seams of the sheet
  for (let i = 1; i < 44; i++) { const a = slope(i / 44, 0.005), b = slope(i / 44, 0.995); a[1] += 0.03; b[1] += 0.03; rod(f.fine ?? f, a, b, 0.035, SHEET); }
  p.limb(r0, r1, 0.16, 0.16, SHEET, 6);
  for (const t of [3.7, 10.4, 17.2, 23.9, 30.7]) { // five grey boxes low in the slope, open like sails towards the square
    const a = t - 0.95, b = t + 0.95, y0 = 19.7, y1 = 21.65, d = -0.55, back = -3.2, s = front.A.map((v) => -v);
    front.quad(GREY, a, b, y0, y1, d); front.pane(a + 0.18, b - 0.18, y0 + 0.2, y1 - 0.2, { d: d + 0.03, depth: 0.02, n: 1, frame: GREY, lit: 0.3 });
    front.ledge(SHEET, a - 0.1, b + 0.1, y1, back, d + 0.15); front.ledge(GREY, a - 0.1, b + 0.1, y1 - 0.02, back, d + 0.15, DOWN);
    for (const [q, dir] of [[a, s], [b, front.A]]) f.quad(GREY, front.P(q, y0 - 0.6, back), front.P(q, y0 - 0.6, d), front.P(q, y1, d), front.P(q, y1, back), dir);
  }
  // The brick gable that rises over the neighbour, and plain walls to the yards
  const G = wall(N, S2, 223), q = [P(N, 0), P(S2, 0)]; G.quad(RED, 0, G.len, 0, EAVE);
  face(f, RED, [[q[0][0], g + EAVE, q[0][2]], [q[1][0], g + EAVE, q[1][2]], W0, r0], [G.N[0], 0, G.N[2]]);
  const V = [249.2, -88.8], back = wall(S2, V, 224), rest = wall(V, H2, 225);
  back.grid(GREY, 0, WEST, back.cols(9, 1.3), [14.2, 17.1, 20].map((y) => [y, y + 1.7]), (a, b, y0, y1) => back.pane(a, b, y0, y1, { n: 2, reveal: GREY, frame: FRAME, depth: 0.14 }));
  rest.quad(GREY, 0, rest.len, 0, EAVE); f.tri(GREY, P(V, EAVE), HW, W1, rest.N);
  for (const [x, z, w, h, d] of [[256.4, -76, 3, 1.5, 2.4], [255.2, -80.5, 2, 1.2, 2], [259.5, -69.5, 1.6, 1.1, 1.6]]) { const [u, , v] = P([x, z], 0); p.box(w, h + 1.6, d, PLANT, u, g + WEST + 1.6 + h / 2, v); }
  for (const k of [0.42, 0.55, 0.67]) { const v = slope(k, 1); rod(f, v, [v[0], v[1] + 5.4, v[2]], 0.05, STEEL); }
}
