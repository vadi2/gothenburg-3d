// Three modern buildings: the round timber hall south of the amusement park, Valhallabadet and Guldhedskyrkan.
// From published descriptions: the hall is 110 m across and almost 30 m high, has a slightly tilted planted roof with a
// curved penthouse, 51 glulam columns along its edge and a roof that reaches 10 m past the glass. The bath (1956, Nils Olsson)
// has ribbed yellow brick, a visible concrete frame, teak glazing bars in uneven grids, a copper roof with its ridge off
// the middle, saw-tooth roof lights and a south side all of glass. The church (1966, Helge Zimdal) has dark brick, large
// plain walls, flat roofs and a glazed passage to the parish hall. Plans follow the map; all other details are guesses.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges, lid, rect, wall } from './facade.js';
import { posterCase, revolvingDoor, slidingDoors } from './glass-doors.js';

const SPRUCE = paint('#b59468', 0), SPRUCE_IN = paint('#7d6547', 0), SOFFIT = paint('#b0916a', 'wood'), EDGE = paint('#b9b2a3', 0), MULLION = paint('#4c4f4e', 0), FLOOR = paint('#8d877b', 0);
const MEADOW = paint('#6d7650', 'step'), HEDGE = paint('#4f5c3c', 'step'), PATH = paint('#a8a294', 'paving'), CONCRETE = paint('#a5a198', 'step'), BOULDER = paint('#86827a', 'granite'), SHUTTER = paint('#6b7072', 0), GLOW = paint('#d8cdb2', 'paneLit');
const YELLOW = paint('#b5a988', 'brick'), FRAME = paint('#aaa598', 'step'), TEAK = paint('#694c3b', 0), TEAK_DOOR = paint('#6f4c37', 'wood'), GREEN_ROOF = paint('#8aa797', 'copper'), SHEET = paint('#8b9a98', 0), OPAL = paint('#a9b7b4', 0);
const DARK_BRICK = paint('#694f45', 'brick'), FASCIA = paint('#3b3d3d', 0), FELT = paint('#6a6863', 'roofing'), PINE = paint('#7d6147', 'wood'), PINE_BAR = paint('#7a624b', 0);

/** Clockwise from the north end of the garden deck to its south end; the square in the west stays open under the eaves. */
const DECK = [[18.8, 51.2], [20.9, 55], [16.8, 62.3], [14, 63.5], [-14.7, 64.4], [-14.7, 57.8], [-32, 57.2], [-72.9, 57.3], [-72.8, -25], [-74.8, -25], [-74.7, -85.6], [15, -85.6], [23, -80.4], [46.2, -80.7], [49.1, -24]];
const GLASS = 44.6, EAVES = 54.6, TUNNEL = [-69, -59];
const polar = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
const A0 = Math.atan2(51.2, 18.8), A1 = Math.atan2(-24, 49.1) + Math.PI * 2;
const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n));

export default [
  { name: 'Round timber hall', at: [1829.6, 1962.6], origin: [1829.617, 1962.591], heading: -159.5, door: [47, 0], hall: true, open: true, build: hall,
    solids: [[...DECK.filter(([x]) => x > -50).slice(0, 7), [TUNNEL[1], 57.3], [TUNNEL[1], -85.6], ...DECK.slice(11), ...arc(GLASS + 0.3, A1 - Math.PI * 2, A0, 24)], [[TUNNEL[0], 57.3], [-72.9, 57.3], [-72.8, -25], [-74.8, -25], [-74.7, -85.6], [TUNNEL[0], -85.6]]] },
  { name: 'Valhallabadet', at: [1415, 797], origin: [1415, 797], heading: -178.7, door: [4, 21], hall: true, build: bath },
  { name: 'Guldhedskyrkan', at: [375.8, 2456], origin: [369, 2437], heading: 154.7, door: [-7, -4.5], build: church, also: [[353.5, 2419], [361.5, 2424], [376, 2432], [385, 2437]] },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

function hall(p, f, drop) {
  const under = (x) => 19.4 + (x * 2) / EAVES, top = (x) => under(x) + 1.5; // the roof tilts up towards the square
  const land = (x) => 3.4 + 6.5 * Math.min(1, Math.max(0, (46 - x) / 101)); // the garden climbs with the ground behind it
  const N = 102, dir = (a) => [Math.cos(a), 0, Math.sin(a)], P = (r, a, y) => { const [x, z] = polar(r, a); return [x, typeof y === 'function' ? y(x) : y, z]; };
  const annulus = (r0, r1, y, hex, up = 1, n = N, a0 = 0, a1 = Math.PI * 2) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n; f.quad(hex, P(r0, a, y), P(r1, a, y), P(r1, b, y), P(r0, b, y), [0, up, 0]); } };
  const drum = (r, y0, y1, hex, s = 1) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, d = dir((a + b) / 2); f.quad(hex, P(r, a, y0), P(r, b, y0), P(r, b, y1), P(r, a, y1), d.map((v) => v * s)); } };

  // Glass cylinder: tall panes, floors that show behind them everywhere but at the open hall in the west.
  const levels = [5, 9.7, 14.4];
  for (let i = 0; i < N; i++) {
    const a = ((i - 0.5) / N) * Math.PI * 2, b = ((i + 0.5) / N) * Math.PI * 2, m = (a + b) / 2, open = Math.cos(m) > 0.72, d = dir(m), x = Math.cos(m) * GLASS;
    const face = (r, y0, y1, hex, u0 = 0, u1 = 1) => f.quad(hex, P(r, a + (b - a) * u0, y0), P(r, a + (b - a) * u1, y0), P(r, a + (b - a) * u1, y1), P(r, a + (b - a) * u0, y1), d);
    face(GLASS, -0.8, under, open || hash01(i * 3.7) < 0.75 ? LIT : ROOM);
    if (i % 2) face(GLASS + 0.02, -0.5, under, SPRUCE_IN, 0.36, 0.64); // the columns stand just inside
    if (!open) for (const y of levels) if (y > land(x) + 1) face(GLASS + 0.03, y - 0.28, y + 0.28, FLOOR);
    for (const y of open ? [3.4, 7.4, 11.4, 15.4] : levels.map((v) => v + 1.9)) if (y > (open ? 0 : land(x) + 0.5)) face(GLASS + 0.09, y - 0.035, y + 0.035, MULLION);
    face(GLASS + 0.12, (q) => under(q) - 0.35, under, MULLION);
    const [mx, mz] = polar(GLASS, a); f.block(mx, mz, Math.cos(a), Math.sin(a), 0.07, -0.6, under(mx), 0.16, MULLION);
  }
  drum(GLASS + 0.14, -1, 0.12, CONCRETE);

  // Eaves: boarded underside between glulam beams that get thinner towards the edge.
  annulus(GLASS, EAVES, under, SOFFIT, -1); drum(EAVES, under, (x) => under(x) + 0.75, EDGE); drum(EAVES - 0.35, (x) => under(x) + 0.7, top, EDGE); annulus(EAVES - 0.35, EAVES, (x) => under(x) + 0.75, EDGE);
  for (let i = 0; i < 51; i++) {
    const a = ((i * 2 + 1) / N) * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)], w = 0.19;
    const Q = (r, u, y) => [c * r - s * u, y, s * r + c * u], y0 = under(c * GLASS), y1 = under(c * (EAVES - 0.3)), A = [GLASS, y0 - 2.6], M = [GLASS + 3.2, under(c * (GLASS + 3.2)) - 1.15], B = [EAVES - 0.3, y1 - 0.4];
    for (const u of [-w, w]) { const n = [-s * u, 0, c * u]; f.quad(SPRUCE, Q(GLASS, u, y0), Q(...[A[0], u, A[1]]), Q(M[0], u, M[1]), Q(M[0], u, under(c * M[0])), n); f.quad(SPRUCE, Q(M[0], u, under(c * M[0])), Q(M[0], u, M[1]), Q(B[0], u, B[1]), Q(B[0], u, y1), n); }
    for (const [E, G] of [[A, M], [M, B]]) f.quad(SPRUCE, Q(E[0], -w, E[1]), Q(E[0], w, E[1]), Q(G[0], w, G[1]), Q(G[0], -w, G[1]), [c * 0.3, -1, s * 0.3]);
    f.quad(SPRUCE, Q(B[0], -w, B[1]), Q(B[0], w, B[1]), Q(B[0], w, y1), Q(B[0], -w, y1), [c, 0, s]);
    if (i % 3 === 0) f.quad(GLOW, Q(GLASS + 5, 0.9, under(c * GLASS + c * 5) - 0.02), Q(GLASS + 5, 1.2, under(c * GLASS + c * 5) - 0.02), Q(GLASS + 5.3, 1.2, under(c * GLASS + c * 5.3) - 0.02), Q(GLASS + 5.3, 0.9, under(c * GLASS + c * 5.3) - 0.02), [0, -1, 0]);
  }

  // Roof garden round a curved penthouse.
  const wave = (a, k = 0) => 18 + 3.4 * Math.sin(a * 2 + 0.7) + 2.2 * Math.sin(a * 3 + 1.9) + k, ox = -5, oz = 3, M = 72;
  const W = (a, k, y) => { const x = ox + Math.cos(a) * wave(a, k), z = oz + Math.sin(a) * wave(a, k); return [x, typeof y === 'function' ? y(x) : y, z]; };
  const PH = 28.2, bump = (x) => top(x) + 0.04;
  for (let i = 0; i < M; i++) {
    const a = (i / M) * Math.PI * 2, b = ((i + 1) / M) * Math.PI * 2, d = dir((a + b) / 2), out = (s) => d.map((v) => v * s);
    const aa = Math.atan2(W(a, 4, 0)[2], W(a, 4, 0)[0]), bb = Math.atan2(W(b, 4, 0)[2], W(b, 4, 0)[0]);
    f.quad(MEADOW, W(a, 4, top), W(b, 4, top), P(EAVES - 0.35, bb, top), P(EAVES - 0.35, aa, top), [0, 1, 0]);
    f.quad(PATH, W(a, 0, bump), W(b, 0, bump), W(b, 4, bump), W(a, 4, bump), [0, 1, 0]);
    f.quad(hash01(i * 1.3) < 0.7 ? LIT : UNLIT, W(a, 0, top), W(b, 0, top), W(b, 0, PH - 0.7), W(a, 0, PH - 0.7), d);
    const [mx, , mz] = W(a, 0, 0); f.block(mx, mz, d[0], d[2], 0.09, top(mx), PH - 0.7, 0.12, SPRUCE);
    f.quad(SOFFIT, W(a, 0, PH - 0.7), W(b, 0, PH - 0.7), W(b, 2.2, PH - 0.5), W(a, 2.2, PH - 0.5), [0, -1, 0]);
    f.quad(EDGE, W(a, 2.2, PH - 0.5), W(b, 2.2, PH - 0.5), W(b, 2.2, PH), W(a, 2.2, PH), out(1));
    f.tri(FELT, W(a, 2.2, PH), W(b, 2.2, PH), [ox, PH + 0.15, oz], [0, 1, 0]);
  }
  for (let i = 0; i < 90; i++) { // shrubs and a few stones in the roof meadow
    const a = hash01(i * 7.1) * Math.PI * 2, r = 30 + hash01(i * 3.3) * 22, [x, z] = polar(r, a), s = 0.5 + hash01(i * 9.7) * 0.9;
    if (Math.hypot(x - ox, z - oz) < wave(Math.atan2(z - oz, x - ox), 5)) continue;
    p.cyl(s * 0.3, s, s * 0.9, 7, i % 6 ? HEDGE : BOULDER, x, top(x) + s * 0.35, z);
  }

  // Entrance on the square.
  slidingDoors(f, p, GLASS + 0.1, 0, 1, 0, { sets: 2, h: 2.9, metal: MULLION, canopy: 3.2, landing: 0 });
  for (const s of [-1, 1]) { const a = s * 0.17, [x, z] = polar(GLASS + 0.05, a); revolvingDoor(f, p, x, z, Math.cos(a), Math.sin(a), { metal: MULLION }); }

  // Garden deck over the garage: walls to the streets, planted top, a path along the glass, and the street that runs under it.
  const crossing = (a) => { // where a ray from the middle meets the outline
    const [c, s] = polar(1, a); let far = 0;
    for (let i = 0; i + 1 < DECK.length; i++) { const [ax, az] = DECK[i], [bx, bz] = DECK[i + 1], dx = bx - ax, dz = bz - az, q = c * dz - s * dx; if (Math.abs(q) < 1e-9) continue; const u = (s * ax - c * az) / q, r = Math.abs(c) > 0.5 ? (ax + u * dx) / c : (az + u * dz) / s; if (u > -1e-6 && u < 1 + 1e-6 && r > far) far = r; }
    return far;
  };
  const wrap = (x, z) => { const a = Math.atan2(z, x); return a < A0 - 1e-6 ? a + Math.PI * 2 : a; };
  const rays = [...DECK.map((v) => wrap(...v)), ...TUNNEL.flatMap((x) => [wrap(x, 57.24), wrap(x, -85.6)]), ...Array.from({ length: 61 }, (_, i) => A0 + ((A1 - A0) * i) / 60)].sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 1e-4);
  const rim = rays.map((a) => polar(crossing(a), a)), HEAD = 9.1;
  const inTunnel = (x) => x > TUNNEL[0] && x < TUNNEL[1];
  for (let i = 0; i + 1 < rays.length; i++) {
    const a = rays[i], b = rays[i + 1], A = rim[i], B = rim[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), T = (v, k, y = land) => { const r = Math.hypot(...v), q = (GLASS + (r - GLASS) * k) / r, x = v[0] * q; return [x, y(x), v[1] * q]; };
    const near = (v) => Math.min(0.9, 5 / (Math.hypot(...v) - GLASS)), ka = near(A), kb = near(B);
    f.quad(PATH, T(A, 0), T(B, 0), T(B, kb), T(A, ka), [0, 1, 0]); f.quad(MEADOW, T(A, ka), T(B, kb), T(B, 1), T(A, 1), [0, 1, 0]);
    if (L < 0.01) continue;
    const n = [(B[1] - A[1]) / L, -(B[0] - A[0]) / L], e = { a: A, b: B, n: n[0] * A[0] + n[1] * A[1] > 0 ? n : n.map((v) => -v), len: L }, mouth = Math.abs(e.n[1]) > 0.9 && inTunnel((A[0] + B[0]) / 2);
    wall(f, e, mouth ? HEAD : -drop, (x) => land(x), CONCRETE);
    const lip = { ...e, a: [A[0] + e.n[0] * 0.12, A[1] + e.n[1] * 0.12], b: [B[0] + e.n[0] * 0.12, B[1] + e.n[1] * 0.12] };
    wall(f, lip, (x) => land(x) - 0.35, (x) => land(x) + 0.12, EDGE);
    const S = (v, o, y) => [v[0] + e.n[0] * o, land(v[0]) + y, v[1] + e.n[1] * o];
    f.quad(EDGE, S(A, 0.12, 0.12), S(B, 0.12, 0.12), S(B, -0.3, 0.12), S(A, -0.3, 0.12), [0, 1, 0]); f.quad(EDGE, S(A, 0.12, -0.35), S(B, 0.12, -0.35), S(B, 0, -0.35), S(A, 0, -0.35), [0, -1, 0]);
    for (const [o, d] of [[-0.5, 1], [-1.4, -1]]) f.quad(HEDGE, S(A, o, 0), S(B, o, 0), S(B, o, 0.95), S(A, o, 0.95), [e.n[0] * d, 0, e.n[1] * d]); // hedge behind the edge
    f.quad(HEDGE, S(A, -0.5, 0.95), S(B, -0.5, 0.95), S(B, -1.4, 0.95), S(A, -1.4, 0.95), [0, 1, 0]);
    for (let t = 1.5; t < L - 0.3; t += 3) f.block(...at(e, t), ...e.n, 0.04, mouth ? HEAD : -drop, land(at(e, t)[0]) - 0.35, 0.012, MULLION); // joints
  }
  for (const [v, s] of [[DECK[0], 1], [DECK[14], -1]]) { // the two ends of the deck, against the square
    const g = polar(GLASS, Math.atan2(v[1], v[0])), l = Math.hypot(v[0] - g[0], v[1] - g[1]), e = { a: g, b: v, len: l, n: [(s * (v[1] - g[1])) / l, (-s * (v[0] - g[0])) / l] };
    wall(f, e, -drop, (x) => land(x) + 0.12, CONCRETE);
    for (let i = 0; i <= 7; i++) { const [x, z] = at(e, (l * i) / 7); p.cyl(0.025, 0.025, 1, 5, MULLION, x, land(x) + 0.6, z); }
    p.limb([g[0], land(g[0]) + 1.1, g[1]], [v[0], land(v[0]) + 1.1, v[1]], 0.03, 0.03, SPRUCE, 5);
  }
  const [t0, t1] = TUNNEL;
  f.quad(CONCRETE, [t0, HEAD, 57.3], [t1, HEAD, 57.3], [t1, HEAD, -85.6], [t0, HEAD, -85.6], [0, -1, 0]);
  for (const [x, s] of [[t0, 1], [t1, -1]]) { f.quad(CONCRETE, [x, -drop, 57.3], [x, -drop, -85.6], [x, HEAD, -85.6], [x, HEAD, 57.3], [s, 0, 0]); for (let z = -80; z < 56; z += 9) f.block(x, z, s, 0, 0.5, -drop, HEAD, 0.25, EDGE); }
  for (let z = -78; z < 54; z += 9) for (const x of [-66.5, -61.5]) p.box(0.25, 0.08, 1.6, GLOW, x, HEAD - 0.05, z);
  // Garage doors where the parking lanes come out.
  for (const [x, z, s] of [[-31.9, 57.2, 1], [-44, 57.23, 1], [-25.1, -85.6, -1]]) { const y = p.ground(x, z + s) - 0.05; f.window(x, z + (s > 0 ? 0.03 : 0), 0, s, y, 4.6, 2.5, { glass: SHUTTER, door: false, frame: EDGE, bar: MULLION, bars: [0, 7], fw: 0.2, depth: 0.35 }); }
  for (let i = 0; i < 70; i++) { // boulders and bushes on the slope
    const a = A0 + 0.1 + (A1 - A0 - 0.2) * hash01(i * 5.9), far = crossing(a) - 3, r = GLASS + 6.5 + hash01(i * 2.3) * (far - GLASS - 6.5), s = 0.5 + hash01(i * 8.1);
    if (far < GLASS + 8) continue;
    const [x, z] = polar(r, a); p.cyl(s * 0.3, s, s, i % 3 ? 7 : 5, i % 3 ? HEDGE : BOULDER, x, land(x) + s * 0.4, z);
  }
}

/** Glass wall in an uneven grid of teak: posts at `cols`, rails at `rows` (metres), some fields closed with sheet metal or opal glass. */
function teakGrid(f, e, y0, cols, rows, seed, closed = 0.18, out = 0.1) {
  for (let i = 0; i + 1 < cols.length; i++) for (let k = 0; k + 1 < rows.length; k++) {
    const h = hash01(seed + i * 17.3 + k * 5.1), low = rows[k + 1] - rows[k] < 1.3;
    wall(f, span(e, cols[i], cols[i + 1]), y0 + rows[k], y0 + rows[k + 1], low && h < closed * 2.4 ? (h < closed ? SHEET : OPAL) : LIT);
  }
  for (const t of cols) f.block(...at(e, Math.min(e.len - 0.06, Math.max(0.06, t))), ...e.n, 0.12, y0, y0 + rows.at(-1), out + 0.06, TEAK);
  for (const y of rows) f.block(...at(e, e.len / 2), ...e.n, e.len, y0 + y - 0.05, y0 + y + 0.05, out, TEAK);
}
const uneven = (len, steps) => { const l = [0]; for (let i = 0; l.at(-1) + steps[i % steps.length] < len - 0.8; i++) l.push(l.at(-1) + steps[i % steps.length]); return [...l, len]; };

function bath(p, f, drop) {
  const pool = [[-30.6, -10], [-28.8, -33.7], [24.7, -33.7], [27, -10]], mid = [[-32.1, 10.2], [-30.6, -10], [27, -10], [28.3, 3.4], [23.3, 4.1], [-18.7, 8.6]], front = [[-18.7, 8.6], [23.3, 4.1], [24.3, 17.4], [-18.1, 21.5]];
  const ribbed = (e, y0, y1, bay = 5.6) => { // brick between concrete posts, under a concrete beam
    const Y1 = typeof y1 === 'function' ? y1 : () => y1, n = Math.max(1, Math.round(e.len / bay));
    wall(f, e, y0, y1, YELLOW);
    for (let i = 0; i <= n; i++) { const q = at(e, Math.min(e.len - 0.18, Math.max(0.18, (e.len * i) / n))); f.block(...q, ...e.n, 0.36, y0, Y1(...q), 0.16, FRAME); }
    const P = (v, y, d) => [v[0] + e.n[0] * d, y, v[1] + e.n[1] * d];
    f.quad(FRAME, P(e.a, Y1(...e.a) - 0.45, 0.18), P(e.b, Y1(...e.b) - 0.45, 0.18), P(e.b, Y1(...e.b), 0.18), P(e.a, Y1(...e.a), 0.18), [e.n[0], 0, e.n[1]]);
  };
  const base = (ring, skip = []) => edges(ring).forEach((e, i) => { if (!skip.includes(i)) { wall(f, e, -drop, 1.9, FRAME); } });
  /** Two slopes along x that meet off the middle, with a copper edge. `zs` = eaves, ridge, eaves; `ys` = their heights. */
  const roof = (west, east, zs, ys, over = 0.55) => {
    const X = (l, z) => { const [a, b] = l, k = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; }, tilt = [(ys[1] - ys[0]) / (zs[1] - zs[0]), (ys[2] - ys[1]) / (zs[2] - zs[1])];
    const z = [zs[0] + Math.sign(zs[0] - zs[1]) * over, zs[1], zs[2] + Math.sign(zs[2] - zs[1]) * over], y = [ys[0] + tilt[0] * (z[0] - zs[0]), ys[1], ys[2] + tilt[1] * (z[2] - zs[2])], V = (l, i, s, d) => [X(l, z[i]) + s * over, y[i] + d, z[i]];
    for (const i of [0, 1]) { f.quad(GREEN_ROOF, V(west, i, -1, 0.3), V(east, i, 1, 0.3), V(east, i + 1, 1, 0.3), V(west, i + 1, -1, 0.3), [0, 1, 0]); f.quad(FRAME, V(west, i, -1, 0), V(east, i, 1, 0), V(east, i + 1, 1, 0), V(west, i + 1, -1, 0), [0, -1, 0]); for (const [l, s] of [[west, -1], [east, 1]]) f.quad(GREEN_ROOF, V(l, i, s, 0), V(l, i + 1, s, 0), V(l, i + 1, s, 0.3), V(l, i, s, 0.3), [s, 0, 0]); }
    for (const [i, d] of [[0, Math.sign(zs[0] - zs[1])], [2, Math.sign(zs[2] - zs[1])]]) f.quad(GREEN_ROOF, V(west, i, -1, 0), V(east, i, 1, 0), V(east, i, 1, 0.3), V(west, i, -1, 0.3), [0, 0, d]);
  };
  const line = (zs, ys) => (x, z) => { const i = (z - zs[1]) * (zs[0] - zs[1]) > 0 ? 0 : 1, a = i ? 1 : 0; return ys[a] + ((ys[a + 1] - ys[a]) * (z - zs[a])) / (zs[a + 1] - zs[a]); };

  // Pool hall: brick to the east and west, glass from floor to roof in the south.
  const PZ = [-10, -25.5, -33.7], PY = [9.8, 14.6, 12.6], pe = edges(pool); // east (street), south, west, north: local +x points west here
  const gable = (e, ridge) => { const k = ((ridge - e.a[1]) / (e.b[1] - e.a[1])) * e.len; return [span(e, 0, k), span(e, k, e.len)]; };
  base(pool, [3]);
  for (const e of [pe[0], pe[2]]) for (const s of gable(e, PZ[1])) ribbed(s, 1.9, line(PZ, PY), 5.2);
  teakGrid(f, pe[1], 1.9, uneven(pe[1].len, [1.7, 1.7, 2.6, 1.7, 3.4, 1.1]), [0, 1, 3.4, 4.3, 7.2, 8.1, 10.7], 3);
  wall(f, pe[3], 6, PY[0], YELLOW); f.row(pe[3], 14, 7.6, 3, 1.3, { frame: TEAK, fw: 0.1, bars: [2, 0], lit: 1 });
  roof([pool[0], pool[1]], [pool[3], pool[2]], PZ, PY);
  { // tall uneven window in the street gable
    const e = span({ ...pe[0], a: pe[0].b, b: pe[0].a }, 9.6, 18.8), g = { ...e, a: [e.a[0] - 0.2, e.a[1]], b: [e.b[0] - 0.2, e.b[1]] };
    teakGrid(f, g, 3.2, [0, 1.3, 4.2, 5.5, 9.2], [0, 1, 3.6, 4.6, 7.4], 11);
    f.block(...at(e, 4.6), ...e.n, 9.5, 2.95, 3.12, 0.45, FRAME); f.block(...at(e, 4.6), ...e.n, 9.5, 10.68, 10.85, 0.45, FRAME);
  }

  // Changing rooms between: a flat roof with saw-tooth lights that look north.
  const H = 6.8, me = edges(mid);
  base(mid, [1, 4]);
  for (const i of [0, 2, 3, 5]) ribbed(me[i], 1.9, H);
  for (const [i, n] of [[0, 4], [2, 2], [5, 2]]) f.row(me[i], n, 4.3, 2.4, 1.1, { frame: TEAK, fw: 0.1, bars: [1, 0], proud: 0.1 });
  lid(f, p.grow(mid, 0.25), [0, -3], H + 0.02, FELT); f.band(mid, H - 0.05, H + 0.28, 0.25, GREEN_ROOF);
  for (let i = 0; i < 4; i++) { const z = -7.4 + i * 3, x0 = -27, x1 = i > 2 ? -8 : 23, y = H + 0.05, N = [0, 0, 1]; f.quad(LIT, [x0, y, z + 1.1], [x1, y, z + 1.1], [x1, y + 1.5, z + 1.1], [x0, y + 1.5, z + 1.1], N); f.quad(GREEN_ROOF, [x0, y, z - 1.1], [x1, y, z - 1.1], [x1, y + 1.6, z + 1.2], [x0, y + 1.6, z + 1.2], [0, 1, 0]); for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(GREEN_ROOF, [x, y, z - 1.1], [x, y, z + 1.1], [x, y + 1.55, z + 1.1], [s, 0, 0]); f.grid({ a: [x0, z + 1.1], b: [x1, z + 1.1], n: [0, 1], len: x1 - x0 }, y, y + 1.5, 1.5, 1, TEAK); }

  // Entrance wing: low towards the street, its ridge near the back.
  const fe = edges(front), tilt = (x) => (-4.1 * (x + 18.1)) / 42.4, FZ = (x) => [21.5 + tilt(x), 11 + tilt(x), 8.6 + tilt(x) * 1.09], FY = [6.2, 9.4, 8.2];
  const slope = (x, z) => line(FZ(x), FY)(x, z);
  base(front, [0]);
  for (const e of [fe[1], fe[3]]) for (const s of gable(e, FZ(e.a[0])[1])) ribbed(s, 1.9, slope, 4.4);
  const street = fe[2], hx = street.b[0] < street.a[0]; // from the east end to the west end
  const seg = (t0, t1) => (hx ? span(street, t0, t1) : span(street, street.len - t1, street.len - t0));
  for (const [t0, t1] of [[0, 7], [31, street.len]]) ribbed(seg(t0, t1), 1.9, FY[0], 3.8);
  { const e = seg(7, 31); teakGrid(f, e, 1.9, uneven(24, [1.2, 2.4, 1.2, 3]), [0, 0.9, 3.1, 3.85], 7, 0.12); wall(f, e, 5.7, FY[0], FRAME); f.block(...at(e, 12), ...e.n, 24.4, 5.7, FY[0], 0.2, FRAME); }
  { // copper roof over the slanting wing
    const V = (q, i, s, d) => { const x = q + s * 0.55, o = i ? (i > 1 ? 0 : 0) : 0.8, zz = FZ(q)[i] + o, y = FY[i] - (i ? 0 : 0.24); return [x, y + d, zz]; };
    const W = [-18.4, 24];
    for (const i of [0, 1]) { f.quad(GREEN_ROOF, V(W[0], i, -1, 0.3), V(W[1], i, 1, 0.3), V(W[1], i + 1, 1, 0.3), V(W[0], i + 1, -1, 0.3), [0, 1, 0]); f.quad(FRAME, V(W[0], i, -1, 0), V(W[1], i, 1, 0), V(W[1], i + 1, 1, 0), V(W[0], i + 1, -1, 0), [0, -1, 0]); for (const [q, s] of [[W[0], -1], [W[1], 1]]) f.quad(GREEN_ROOF, V(q, i, s, 0), V(q, i + 1, s, 0), V(q, i + 1, s, 0.3), V(q, i, s, 0.3), [s, 0, 0]); }
    f.quad(GREEN_ROOF, V(W[0], 0, -1, 0), V(W[1], 0, 1, 0), V(W[1], 0, 1, 0.3), V(W[0], 0, -1, 0.3), [0, 0, 1]);
    wall(f, { a: [W[0], FZ(W[0])[2]], b: [W[1], FZ(W[1])[2]], n: [0, -1] }, H, FY[2], YELLOW);
  }
  { // teak doors under a thin concrete roof on two posts
    const e = seg(14.5, 21.5), [x, z] = at(e, 3.5), [nx, nz] = e.n, O = (u, d) => [x + nz * u + nx * d, z - nx * u + nz * d], y = Math.max(0.1, p.ground(...O(0, 1.5)) + 0.05);
    f.block(x, z, nx, nz, 7.4, -drop, 3.3, 0.22, FRAME);
    for (const u of [-2.3, 0, 2.3]) f.window(...O(u, 0.22), nx, nz, y, 1.8, 2.5, { glass: TEAK_DOOR, panes: true, fan: true, frame: TEAK, fw: 0.12, out: 0.06, bars: [1, 2], bar: TEAK, depth: 0.2 });
    f.block(x, z, nx, nz, 10.4, 3.3, 3.52, 3.6, FRAME); for (const u of [-4.7, 4.7]) { const [a, b] = O(u, 3.3); p.cyl(0.09, 0.09, 4.2, 10, SHEET, a, 1.2, b); }
    for (const u of [-3.4, -1.1, 1.1, 3.4]) { const [a, b] = O(u, 1.8); p.box(0.4, 0.06, 0.4, GLOW, a, 3.28, b); }
    p.steps(...O(0, 0.22), nx, nz, 7.2, y, 2.2);
    for (const [u, s] of [[-5.6, 3], [5.6, 8]]) posterCase(f, ...O(u, 0.2), nx, nz, { metal: TEAK, seed: s, y: 1 });
  }
}

function church(p, f, drop) {
  const cap = (ring, y, h = 0.34) => p.prism(p.grow(ring, 0.16), y, y + h, FASCIA, FELT), base = (ring) => f.band(ring, -drop, 0.22, 0.05, C.graniteDark);
  const slit = { frame: PINE_BAR, fw: 0.07, out: 0.03, bars: [0, 4], lit: 1, depth: 0.4 }, wide = { frame: PINE_BAR, fw: 0.08, out: 0.04, bars: [2, 0], lit: 0.5, depth: 0.24 };
  const body = (ring, y) => { base(ring); f.walls(ring, 0.22, y, DARK_BRICK); f.band(ring, y - 0.42, y - 0.34, 0.03, DARK_BRICK); cap(ring, y); };
  // The church room is a plain tall box, ten by twenty metres; the hall, kitchen and vestibule lie under a lower roof beside it.
  const room = rect(-20.45, -10, -29.7, -9.55), side = rect(-10, 0, -29.7, -9.5), HI = 9.6, LO = 4.7;
  body(room, HI); body(side, LO); body(rect(0, 3.7, -19.8, -16.5), 3.3);
  const [south, east, north, west] = edges(room);
  { const e = { ...east, a: [-10, -29], b: [-10, -10.2], len: 18.8 }; f.row(e, 9, 6.6, 1.7, 1.7, { ...wide, bars: [1, 0], lit: 1 }); } // light from above the lower roof
  for (const [e, t] of [[south, 1.5], [north, 1.5], [south, 2.6]]) f.window(...at(e, e.a[0] < e.b[0] ? t : e.len - t), ...e.n, 1.2, 0.55, 7, slit);
  for (let i = 0; i < 5; i++) f.window(...at(west, west.a[1] < west.b[1] ? 14.6 + i * 1.05 : west.len - 14.6 - i * 1.05), ...west.n, 2.4 + i * 0.5, 0.5, 5.4 - i * 0.5, slit);
  { const [x, z] = [-20.45, -24]; p.box(0.12, 3.6, 0.14, PINE_BAR, x - 0.22, 6, z); p.box(0.12, 0.14, 1.9, PINE_BAR, x - 0.22, 6.8, z); for (const y of [4.8, 7.2]) p.box(0.24, 0.05, 0.05, FASCIA, x - 0.1, y, z); }
  const s = edges(side); f.row(s[0], 3, 1.1, 2.1, 1.7, wide); f.row(span(s[1], 0.6, 9.2), 3, 1.1, 1.9, 1.7, wide); f.row(span(s[1], 14, 20), 2, 1.1, 1.9, 1.7, wide);
  // Glazed passage of 2002.
  const link = [[-5.4, -9.5], [0, -9.5], [1.1, 1.15], [-4.6, 1.15]], [, le, , lw] = edges(link), H = 3.2;
  for (const e of [le, lw]) { wall(f, e, -drop, 0.12, CONCRETE); wall(f, e, 0.12, H, ROOM); f.grid(e, 0.12, H, 1.33, 1, FASCIA, 0.07, 0.07); }
  cap(link, H, 0.24);
  { const m = at(lw, lw.len / 2 + (lw.a[1] < lw.b[1] ? -0.4 : 0.4)); slidingDoors(f, p, ...m, ...lw.n, { sets: 1, h: 2.4, metal: FASCIA, canopy: 1.6, y: 0.06, out: 0.2 }); }
  // Parish hall of 1975: one storey in the same brick, with a taller assembly room.
  const parish = [[-20.2, 1.3], [5.7, 1.2], [5.7, 3.85], [17.4, 3.9], [17.4, 13.1], [14.6, 13.1], [14.5, 15.8], [8.5, 15.8], [8.4, 13.15], [5.7, 13.1], [5.7, 10.6], [-0.8, 10.5], [-0.8, 13.1], [-12.5, 13], [-12.5, 11.2], [-17.3, 11.2]], PH = 4.4;
  body(parish, PH);
  const upper = rect(-11, -1.6, 2.2, 10.2); f.walls(upper, PH, 6.6, DARK_BRICK); cap(upper, 6.6); f.row(edges(upper)[0], 5, 5.05, 1.5, 0.95, { ...wide, bars: [1, 0], lit: 0.8 });
  edges(parish).forEach((e, i) => {
    if (e.len < 5 || i === 0) return;
    const n = Math.max(1, Math.round(e.len / 2.9));
    f.row(e, n, 1.05, 1.9, 1.75, { ...wide, margin: 0.4, skip: (k) => i === 11 && k === 2 });
    if (i === 11) { const [x, z] = at(e, (e.len - 0.8) * (2.5 / n) + 0.4), y = p.ground(x, z + 1) + 0.08; f.window(x, z, ...e.n, y, 1.5, 2.3, { glass: PINE, panes: true, frame: FASCIA, fw: 0.1, out: 0.05, bars: [1, 2], bar: PINE }); f.block(x, z, ...e.n, 2.8, y + 2.6, y + 2.75, 1.3, FASCIA); }
  });
  { const e = edges(parish)[0]; for (const t of [2.2, 5.1, 8, 10.9]) f.window(...at(e, e.a[0] < 0 ? t : e.len - t), ...e.n, 1.05, 1.9, 1.75, wide); }
  const shed = [[19.3, 7.1], [25.5, 8.1], [25, 12.5], [18.7, 12]]; body(shed, 3.5); { const e = edges(shed)[2], m = at(e, e.len / 2); f.window(...m, ...e.n, p.ground(m[0], m[1] + 1) + 0.05, 2.2, 2.2, { glass: PINE, frame: FASCIA, fw: 0.1, bars: [1, 2], bar: PINE, planks: true }); }
  for (const [x, z, y] of [[-15, -14, HI], [-14, -25, HI], [-5, -24, LO], [-5, -13, LO], [11, 9, PH], [-14, 6, PH]]) { p.box(1.4, 0.4, 1.4, SHEET, x, y + 0.5, z); p.cyl(0.13, 0.13, 0.9, 8, FASCIA, x + 1.7, y + 0.75, z); }
}
