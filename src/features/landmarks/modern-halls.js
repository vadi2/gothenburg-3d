// Two modern buildings: the round timber hall south of the amusement park and Guldhedskyrkan.
// From published descriptions: the hall is 110 m across and almost 30 m high, has a slightly tilted planted roof with a
// curved penthouse, 51 glulam columns along its edge and a roof that reaches 10 m past the glass. The church (1966, Helge Zimdal) has
// plain walls of white render, copper roofs that lean, a choir of reddish granite and a bell tower on four piers, after photos and the city's aerial
// picture of 2025; a glazed passage leads to the parish hall. Plans follow the map, see docs/reference/landala-egnahem.md for what is a guess.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges, rect, wall } from './facade.js';
import { revolvingDoor, slidingDoors } from './glass-doors.js';

const SPRUCE = paint('#b59468', 0), SPRUCE_IN = paint('#7d6547', 0), SOFFIT = paint('#b0916a', 'wood'), EDGE = paint('#b9b2a3', 0), MULLION = paint('#4c4f4e', 0), FLOOR = paint('#8d877b', 0);
const MEADOW = paint('#6d7650', 'step'), HEDGE = paint('#4f5c3c', 'step'), PATH = paint('#a8a294', 'paving'), CONCRETE = paint('#a5a198', 'step'), BOULDER = paint('#86827a', 'granite'), SHUTTER = paint('#6b7072', 0), GLOW = paint('#d8cdb2', 'paneLit');
const SHEET = paint('#8b9a98', 0);
const RENDER = paint('#dbd9d2', 'ochre'), GREEN = paint('#86b3a0', 'copper'), GREEN_EDGE = paint('#587068', 0), ROSE_GRANITE = paint('#8f7b71', 'granite'), WHITE = paint('#e4e2dc', 'step'), SLATS = paint('#2c2826', 0), SLATS_LIGHT = paint('#4a413a', 0), FASCIA = paint('#3b3d3d', 0), FELT = paint('#6a6863', 'roofing'), PINE = paint('#7d6147', 'wood');

/** Clockwise from the north end of the garden deck to its south end; the square in the west stays open under the eaves. */
const DECK = [[18.8, 51.2], [20.9, 55], [16.8, 62.3], [14, 63.5], [-14.7, 64.4], [-14.7, 57.8], [-32, 57.2], [-72.9, 57.3], [-72.8, -25], [-74.8, -25], [-74.7, -85.6], [15, -85.6], [23, -80.4], [46.2, -80.7], [49.1, -24]];
const GLASS = 44.6, EAVES = 54.6, TUNNEL = [-69, -59];
const polar = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
const A0 = Math.atan2(51.2, 18.8), A1 = Math.atan2(-24, 49.1) + Math.PI * 2;
const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n));

export default [
  { name: 'Round timber hall', at: [1829.6, 1962.6], origin: [1829.617, 1962.591], heading: -159.5, door: [47, 0], hall: true, open: true, build: hall,
    solids: [[...DECK.filter(([x]) => x > -50).slice(0, 7), [TUNNEL[1], 57.3], [TUNNEL[1], -85.6], ...DECK.slice(11), ...arc(GLASS + 0.3, A1 - Math.PI * 2, A0, 24)], [[TUNNEL[0], 57.3], [-72.9, 57.3], [-72.8, -25], [-74.8, -25], [-74.7, -85.6], [TUNNEL[0], -85.6]]] },
  { name: 'Guldhedskyrkan', at: [375.8, 2456], origin: [369, 2437], heading: 154.7, door: [-7, -4.5], build: church, also: [[353.5, 2419], [385, 2437]], solids: [rect(-23.1, -20.45, -28.4, -22.4)] },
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
  for (const [x, z, s] of [[-31.9, 57.2, 1], [-44, 57.23, 1], [-25.1, -85.6, -1], [-42.1, -85.6, -1]]) { const y = p.ground(x, z + s) - 0.05; f.window(x, z + (s > 0 ? 0.03 : 0), 0, s, y, 4.6, 2.5, { glass: SHUTTER, door: false, frame: EDGE, bar: MULLION, bars: [0, 7], fw: 0.2, depth: 0.35 }); }
  for (let i = 0; i < 70; i++) { // boulders and bushes on the slope
    const a = A0 + 0.1 + (A1 - A0 - 0.2) * hash01(i * 5.9), far = crossing(a) - 3, r = GLASS + 6.5 + hash01(i * 2.3) * (far - GLASS - 6.5), s = 0.5 + hash01(i * 8.1);
    if (far < GLASS + 8) continue;
    const [x, z] = polar(r, a); p.cyl(s * 0.3, s, s, i % 3 ? 7 : 5, i % 3 ? HEDGE : BOULDER, x, land(x) + s * 0.4, z);
  }
}

function church(p, f, drop) {
  const base = (ring) => f.band(ring, -drop, 0.15, 0.03, CONCRETE), at0 = (e, t) => at(e, e.a[0] < e.b[0] ? t : e.len - t);
  const slit = { frame: FASCIA, fw: 0.08, out: 0.03, bars: [0, 4], lit: 1, depth: 0.4 }, wide = { frame: FASCIA, fw: 0.08, out: 0.04, bars: [2, 0], lit: 0.5, depth: 0.24 };
  /** Walls up to a roof that falls from `y1` at the side z1 to `y0` at z0, copper with a narrow edge. */
  const shed = (ring, [z0, y0], [z1, y1]) => {
    const Y = (z, o = 0) => y0 + ((y1 - y0) * (z - z0)) / (z1 - z0) + o, V = ([x, z], o) => [x, Y(z, o), z];
    base(ring);
    for (const { a, b, n } of edges(ring)) f.quad(RENDER, [a[0], -drop, a[1]], [b[0], -drop, b[1]], V(b, 0), V(a, 0), [n[0], 0, n[1]]);
    const out = p.grow(ring, 0.18);
    for (const { a, b, n } of edges(out)) f.quad(GREEN_EDGE, V(a, -0.12), V(b, -0.12), V(b, 0.14), V(a, 0.14), [n[0], 0, n[1]]);
    f.quad(GREEN, ...out.map((v) => V(v, 0.14)), [0, 1, 0]);
  };
  // The church room is highest on the ridge between its two roofs; the lower one, over the side rooms, starts below it.
  const SPLIT = -19.2, room = rect(-20.45, 0, -29.7, SPLIT), side = rect(-20.45, 0, SPLIT, -9.5);
  shed(room, [-29.7, 7], [SPLIT, 8.4]); shed(side, [-9.5, 4.6], [SPLIT, 5.9]);
  const front = edges(room).reduce((m, e) => (e.n[1] < m.n[1] ? e : m)), [, sideEast, back, sideWest] = edges(side); // towards the street, x falls from west to east
  f.window(-15.9 - 0.9, -29.7, 0, -1, 2.2, 1.1, 4.6, slit); f.window(-3.8, -29.7, 0, -1, 1.4, 1.2, 1.7, { ...wide, bars: [1, 1], lit: 1 });
  f.block(-12.7, -29.7, ...front.n, 0.14, 0, 7, 0.12, GREEN_EDGE);
  for (const e of [back, sideEast, sideWest]) f.row(e, 3, 1.1, 1.8, 1.5, { ...wide, margin: 1.4 });
  // The choir: a block of reddish granite outside the east wall, with a strip of small lit panes where they meet.
  const choir = rect(-23.1, -20.45, -28.4, -22.4); f.walls(choir, -drop, 6.1, ROSE_GRANITE); p.prism(p.grow(choir, 0.1), 6.1, 6.3, GREEN_EDGE, GREEN);
  f.window(-20.75, -28.4, 0, -1, 0.7, 0.42, 5.2, { frame: ROSE_GRANITE, fw: 0.05, out: 0.02, bars: [0, 11], lit: 1 });
  p.box(1.3, 1.6, 1.3, RENDER, -19.4, 9, SPLIT + 0.2); p.box(1.45, 0.14, 1.45, GREEN_EDGE, -19.4, 9.85, SPLIT + 0.2);
  // The bell tower: four white piers, dark slats round the bells at the top, below them open to the wind.
  const [tx, tz, half, TOWER] = [1.9, -18.1, 1.6, 13.4], g = p.ground(tx, tz);
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.block(tx + a * half - 0.27, tx + a * half + 0.27, g - 0.5, TOWER, tz + b * half - 0.27, tz + b * half + 0.27, WHITE);
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    f.block(tx + nx * (half - 0.05), tz + nz * (half - 0.05), nx, nz, 2 * half - 0.5, TOWER - 4.4, TOWER, 0.1, SLATS);
    for (let y = TOWER - 4.3; y < TOWER; y += 0.3) f.block(tx + nx * half, tz + nz * half, nx, nz, 2 * half - 0.5, y, y + 0.17, 0.12, SLATS_LIGHT);
    for (const u of [-0.6, 0, 0.6]) p.limb([tx + nx * half + nz * u, g + 0.2, tz + nz * half + nx * u], [tx + nx * half + nz * u, TOWER - 4.4, tz + nz * half + nx * u], 0.035, 0.035, FASCIA, 5);
    for (const y of [3.1, 6]) f.block(tx + nx * half, tz + nz * half, nx, nz, 2 * half - 0.5, y, y + 0.12, 0.06, FASCIA);
  }
  p.prism(rect(tx - 1.95, tx + 1.95, tz - 1.95, tz + 1.95), TOWER, TOWER + 0.25, GREEN_EDGE, GREEN);
  // Glazed passage of 2002.
  const link = [[-5.4, -9.5], [0, -9.5], [1.1, 1.15], [-4.6, 1.15]], [, le, , lw] = edges(link), H = 3.2;
  for (const e of [le, lw]) { wall(f, e, -drop, 0.12, CONCRETE); wall(f, e, 0.12, H, ROOM); f.grid(e, 0.12, H, 1.33, 1, FASCIA, 0.07, 0.07); }
  p.prism(p.grow(link, 0.16), H, H + 0.24, FASCIA, FELT);
  { const m = at(lw, lw.len / 2 + (lw.a[1] < lw.b[1] ? -0.4 : 0.4)); slidingDoors(f, p, ...m, ...lw.n, { sets: 1, h: 2.4, metal: FASCIA, canopy: 1.6, y: 0.06, out: 0.2 }); }
  // Parish hall of 1975: one storey in the same render, copper but for the grey west end.
  const parish = [[-20.2, 1.3], [5.7, 1.2], [5.7, 3.85], [17.4, 3.9], [17.4, 13.1], [14.6, 13.1], [14.5, 15.8], [8.5, 15.8], [8.4, 13.15], [5.7, 13.1], [5.7, 10.6], [-0.8, 10.5], [-0.8, 13.1], [-12.5, 13], [-12.5, 11.2], [-17.3, 11.2]], PH = 4.4;
  base(parish); f.walls(parish, 0.15, PH, RENDER); p.prism(p.grow(parish, 0.16), PH, PH + 0.3, GREEN_EDGE, GREEN);
  p.prism([[5.75, 4], [17.4, 4.05], [17.4, 13], [14.5, 13], [14.4, 15.7], [8.6, 15.7], [8.5, 13], [5.75, 13]], PH + 0.3, PH + 0.42, FASCIA, FELT);
  const upper = rect(-11, -1.6, 2.2, 10.2); f.walls(upper, PH, 5.9, RENDER); p.prism(p.grow(upper, 0.16), 5.9, 6.2, GREEN_EDGE, GREEN); f.row(edges(upper)[0], 5, 4.85, 1.5, 0.75, { ...wide, bars: [1, 0], lit: 0.8 });
  edges(parish).forEach((e, i) => {
    if (e.len < 5 || i === 0) return;
    const n = Math.max(1, Math.round(e.len / 2.9));
    f.row(e, n, 1.05, 1.9, 1.75, { ...wide, margin: 0.4, skip: (k) => i === 11 && k === 2 });
    if (i === 11) { const [x, z] = at(e, (e.len - 0.8) * (2.5 / n) + 0.4), y = p.ground(x, z + 1) + 0.08; f.window(x, z, ...e.n, y, 1.5, 2.3, { glass: PINE, panes: true, frame: FASCIA, fw: 0.1, out: 0.05, bars: [1, 2], bar: PINE }); f.block(x, z, ...e.n, 2.8, y + 2.6, y + 2.75, 1.3, FASCIA); }
  });
  for (const t of [2.2, 5.1, 8, 10.9]) f.window(...at0(edges(parish)[0], t), ...edges(parish)[0].n, 1.05, 1.9, 1.75, wide);
  const shedRing = [[19.3, 7.1], [25.5, 8.1], [25, 12.5], [18.7, 12]]; base(shedRing); f.walls(shedRing, 0.15, 3.3, RENDER); p.prism(p.grow(shedRing, 0.16), 3.3, 3.55, FASCIA, FELT);
  { const e = edges(shedRing)[2], m = at(e, e.len / 2); f.window(...m, ...e.n, p.ground(m[0], m[1] + 1) + 0.05, 2.2, 2.2, { glass: PINE, frame: FASCIA, fw: 0.1, bars: [1, 2], bar: PINE, planks: true }); }
}
