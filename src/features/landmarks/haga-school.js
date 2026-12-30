// The little square on Haga Nygata: the school of 1988 in the block Soldaten, and the wooden house Haga Nygata 15 across Kaponjärgatan.
// Heights of the eaves and all outlines: the city's base map (CC0). Read off a photo from a window over the square (docs/reference/haga-square.md): the school's western gable, ridge and
// red sheet; the wooden house's eastern gable, boards, frames, awning. Read off the aerial photo of 2025, which shows north walls at a slant: the school's roofs, hoods, dormers, yards and the small windows of its gables.
// Guesses: every other wall of the school, its doors, and how the wooden house looks to Haga Nygata and the yard. Signs are left out.
import { paint, SEA } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { counter, gable, under } from './haga-dragonen.js';
import { foot, slab, upright } from './haga-kanonen.js';
import { back, door, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), RED = paint('#9d564b', 'copper'), RIM = paint('#8a4a42', 'copper'), PIPE = flat('#7d413a'), UP = [0, 1, 0];
const V = ([x, z], y) => [x, y, z], N3 = (n) => [n[0], 0, n[1]], round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

/* ---------- the school: metres along the square (u, eastwards) and away from it (v), from its corner on Kaponjärgatan ---------- */
const PALE = paint('#cfc7bd', 'brick'), WOOD = flat('#5d5047'), HATCH = flat('#a98a80'), FOOT = paint('#8d8982', 'granite');
const OVER = 0.45, GLASS = { frame: WOOD, bar: WOOD, bars: [1, 0], fw: 0.06, out: 0.02, depth: 0.12, lit: 0.35 };
const WEST = [[0, 0], [0, 43.4], [10.65, 43.4], [10.65, 0]], EAST = [[28.2, 0], [28.2, 20.9], [39.1, 20.9], [39.1, 0]];
const SOUTH = [[24.2, 20.9], [24.2, 48.4], [34.8, 48.4], [34.8, 42.6], [36.2, 42.6], [36.2, 28.9], [37.8, 28.8], [37.8, 20.9]];
const HALL = [[10.65, 8.1], [10.65, 34.4], [24.2, 34.4], [24.2, 20.9], [28.2, 20.9], [28.2, 4.7], [18.9, 4.7], [16.4, 8.1]], PORCH = [[28.2, 0.3], [10.65, 0.3], [10.65, 5.3], [16, 5.3], [18.9, 2.3], [28.2, 2.3]];

/* ---------- Haga Nygata 15: its outline from the corner of the square, west along Haga Nygata ---------- */
const O = [-632, 974], INN = [[-621.4, 970.6], [-640.9, 965.9], [-643.5, 976.4], [-623.9, 981.1]].map(([x, z]) => [x - O[0], z - O[1]]), DOOR = 4.9;

export default [
  { name: 'Haga, school of 1988', at: [-603, 1008], origin: [-616.9, 980.8], heading: -12.63, door: [22, -0.5], sea: SEA, build: school },
  { name: 'Haga Nygata 15', at: O, origin: O, heading: 0, door: off(at(edge(INN[0], INN[1]), DOOR), edge(INN[0], INN[1]).n, 0.5), sea: SEA, build: inn, shops: [counter(edge(INN[0], INN[1]), [2.2, 7.4], DOOR, 3.55, 7.1, true), counter(edge(INN[0], INN[1]), [13.4], 15.8, 3, 7.1, true)] },
];

/** Saddle roof with its ridge along v at u = `m`: eaves (outer edge) at `y`, ridge at `top`; gables in `hex` at the ends v0 and v1 where `ends` says so, with rafters under the overhang. */
function saddle(f, [u0, u1], [v0, v1], m, y, top, hex, ends) {
  const a = v0 - (ends[0] ? OVER : 0), b = v1 + (ends[1] ? OVER : 0);
  for (const [u, s] of [[u0 - OVER, -1], [u1 + OVER, 1]]) {
    slab(f, RED, [u, y, a], [u, y, b], [m, top, b], [m, top, a]);
    f.quad(RIM, [u, y - 0.16, a], [u, y - 0.16, b], [u, y + 0.02, b], [u, y + 0.02, a], [s, 0, 0]);
    f.quad(WOOD, [u, y - 0.16, a], [u, y - 0.16, b], [m, top - 0.16, b], [m, top - 0.16, a], [0, -1, 0]);
    for (const [i, v] of [a, b].entries()) f.quad(ends[i] ? RIM : hex, [u, y - 0.16, v], [m, top - 0.16, v], [m, top + 0.02, v], [u, y + 0.02, v], [0, 0, i ? 1 : -1]);
  }
  for (const i of [0, 1]) if (ends[i]) {
    const v = [v0, v1][i], s = i ? 1 : -1, rise = (u) => (u < m ? y + ((u - u0 + OVER) * (top - y)) / (m - u0 + OVER) : y + ((u1 + OVER - u) * (top - y)) / (u1 + OVER - m));
    upright(f, hex, [0, s], [u0, y - 0.1, v], [u1, y - 0.1, v], [u1, rise(u1) - 0.1, v], [m, top - 0.1, v], [u0, rise(u0) - 0.1, v]);
    for (let u = u0 + 0.5; u < u1; u += 0.95) f.block(u, v, 0, s, 0.12, rise(u) - 0.42, rise(u) - 0.2, OVER - 0.08, WOOD);
  }
  for (const [u, s] of [[u0 - OVER, -1], [u1 + OVER, 1]]) { const w = m + s * 0.16, h = top + 0.02 - (0.16 * (top - y)) / Math.abs(u - m); f.quad(RIM, [m, top + 0.06, a], [w, h, a], [w, h, b], [m, top + 0.06, b], [s * 0.5, 1, 0]); }
}

/** Any other piece of roof, convex: red sheet above, boards below, an edge all round. */
function plate(f, ...q) {
  const T = 0.14, down = ([x, y, z]) => [x, y - T, z], mx = q.reduce((a, c) => a + c[0], 0) / q.length, mz = q.reduce((a, c) => a + c[2], 0) / q.length;
  slab(f, RED, ...q);
  for (let i = 1; i + 1 < q.length; i++) f.tri(WOOD, down(q[0]), down(q[i]), down(q[i + 1]), [0, -1, 0]);
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], n = [b[2] - a[2], 0, a[0] - b[0]], s = n[0] * (a[0] - mx) + n[2] * (a[2] - mz) < 0 ? -1 : 1; f.quad(RIM, down(a), down(b), b, a, n.map((v) => v * s)); });
}

/** A gable in a slope: its front, `half` wide each way round (u, v) and looking towards `n`; the ridge at `top` runs `deep` back into the slope that starts at `y`. */
function cross(f, u, v, [nu, nv], half, y, top, deep) {
  const P = (t, h, d) => [u + nv * t + nu * d, h, v - nu * t + nv * d];
  upright(f, PALE, [nu, nv], P(-half, y, 0), P(half, y, 0), P(0, top - 0.05, 0));
  for (const s of [-1, 1]) plate(f, P(s * (half + 0.3), y - 0.1, 0.3), P(0, top, 0.3), P(0, top, -deep));
}

function school(p, f, drop) {
  const y0 = -drop - 0.5, wall = (e, ha, hb = ha) => f.quad(PALE, V(e.a, y0), V(e.b, y0), V(e.b, hb), V(e.a, ha), N3(e.n));
  const [W, E, S, H, P] = [WEST, EAST, SOUTH, HALL, PORCH].map(round);
  // The wing on Kaponjärgatan, two floors; the one on Östra Skansgatan, lower; behind that a single floor whose wall steps back twice under eaves of one height; the hall and the low front between them.
  for (const e of W) wall(e, 8.35); for (const e of E) wall(e, 7.05);
  const R = 29.5, top = 7.7, end = 48.4 + OVER, EDGE = 4, SOUTHS = [[20.9, 28.95, 38.1], [28.95, 42.65, 36.5], [42.65, end, 35.1]], slope = (u, k) => top - ((u - R) * (top - EDGE)) / (SOUTHS[k][2] - R);
  wall(S[0], 4.03); wall(S[1], 3.9); for (const [i, k] of [[2, 2], [3, 1], [4, 1], [5, 0], [6, 0]]) wall(S[i], slope(S[i].a[0], k) - 0.05, slope(S[i].b[0], k) - 0.05);
  wall(H[1], 4.05); for (const i of [5, 6, 7]) wall(H[i], 7.15); wall(P[0], 3.86); for (const i of [2, 3, 4]) wall(P[i], 4);
  saddle(f, [0, 10.65], [0, 43.4], 5.33, 8.2, 12, PALE, [1, 1]); saddle(f, [28.2, 39.1], [0, 20.9], 33.65, 6.9, 10.6, PALE, [1, 1]);
  // Roof of the low wing: one slope towards the yard, three towards Östra Skansgatan, each a little steeper than the one before.
  plate(f, [23.75, 3.8, 20.9], [23.75, 3.8, end], [R, top, end], [R, top, 20.9]);
  SOUTHS.forEach(([v0, v1, u], k) => { const from = v0 - (k ? 0.06 : 0); plate(f, [R, top, from], [R, top, v1], [u, EDGE, v1], [u, EDGE, from]); if (k < 2) upright(f, PALE, [0, 1], [R, top, v1 - 0.04], [SOUTHS[k + 1][2], EDGE, v1 - 0.04], [SOUTHS[k + 1][2], slope(SOUTHS[k + 1][2], k), v1 - 0.04]); });
  upright(f, PALE, [0, 1], [24.2, 3.85, 48.4], [34.8, 3.85, 48.4], [34.8, slope(34.8, 2) - 0.05, 48.4], [R, top - 0.05, 48.4], [24.2, 4.05, 48.4]);
  // The hall between the wings: a flat slope to the north with a lower strip before it, a longer one to the south with a step, and a gable over the way into the yard. Its ends lie under the wings' roofs.
  const hall = (u0, u1, v0, h0, v1, h1) => plate(f, [u0, h0, v0], [u1, h0, v0], [u1, h1, v1], [u0, h1, v1]), S1 = 9.67;
  hall(8, 32.7, 9.5, 8.1, 19.7, 10); hall(8, R + 0.04, 19.7, 10, 28.4, 7.6); hall(10, R, 28.4, 7, 34.75, 3.95);
  plate(f, [R, 10, 19.7], [32.7, 10, 19.7], [32.16, S1, 20.94], [R, S1, 20.94]); upright(f, PALE, [0, 1], [R, 7.9, 20.9], [32.16, S1, 20.9], [R, S1, 20.9]); upright(f, PALE, [1, 0], [R, 7.6, 20.9], [R, 7.6, 28.4], [R, S1, 20.9]);
  upright(f, RIM, [0, -1], [10.65, 7.6, 9.5], [28.2, 7.1, 9.5], [29.66, 8.1, 9.5], [10.65, 8.1, 9.5]); f.quad(RIM, [8, 6.9, 28.4], [R, 6.9, 28.4], [R, 7.6, 28.4], [8, 7.6, 28.4], [0, 0, 1]);
  plate(f, [10.65, 7.2, 7.9], [16.3, 7.2, 7.9], [16.3, 7.9, 9.5], [10.65, 7.9, 9.5]); plate(f, [16.3, 7.2, 7.9], [18.8, 7.2, 4.45], [28.2, 7.2, 4.45], [28.2, 7.9, 9.5], [16.3, 7.9, 9.5]);
  plate(f, [10.65, 3.9, 0], [28.2, 3.9, 0], [28.2, 4.2, 2.5], [19, 4.2, 2.5], [10.65, 4.2, 2.5]); plate(f, [10.65, 4.2, 2.5], [19, 4.2, 2.5], [16.1, 4.6, 5.5], [10.65, 4.6, 5.5]);
  cross(f, 18.1, 34.5, [0, 1], 3.4, 4.05, 6.9, 5.9); cross(f, 10.75, 39.7, [1, 0], 3.2, 8.2, 10.4, 2.9);
  // Hoods of sheet along the ridges, a chimney and two roof lights.
  const box = (u, v, r, a, b) => { const q = [[u - r, v - r], [u - r, v + r], [u + r, v + r], [u + r, v - r]]; f.walls(q, a, b, RIM); f.slope(q, p.grow(q, -r + 0.03), b, b + 0.35, RED); };
  for (const [u, v, h] of [[4.4, 13.1, 12.4], [4.4, 18.4, 12.4], [4.4, 22.7, 12.4], [4.2, 36.4, 12.9], [4.2, 44.1 - 2.2, 12.9]]) box(u, v, 0.45, h - 2, h);
  for (const [u, v] of [[31, 24.6], [30.5, 29.5], [30.4, 34.9], [30.3, 39.4]]) box(u, v, 0.4, 6.7, 8.5);
  f.chimney(9, 19.9, 9, 12.1, 0.8, 0.8, RIM);
  const hall19 = (v) => 8.1 + ((v - 9.5) * 1.9) / 10.2; for (const u of [25.6, 27]) f.quad(paint('#5c6b74', 'smooth'), [u - 0.5, hall19(13.7) + 0.05, 13.7], [u + 0.5, hall19(13.7) + 0.05, 13.7], [u + 0.5, hall19(15) + 0.05, 15], [u - 0.5, hall19(15) + 0.05, 15], UP);

  // The gables on the square: two pairs of small windows low down, on the western one a wider window above and three small vents under the ridge.
  const north = front(f, W[3]), east = front(f, E[3]), small = { ...GLASS, bars: [0, 0], depth: 0.16 };
  for (const u of [1.9, 2.55, 7.6, 8.25]) north.window(10.65 - u, 2.35, 0.42, 0.75, small); north.window(5.1, 4.75, 1.5, 1.05, GLASS);
  for (const [t, y] of [[4.85, 9.0], [5.55, 9.0], [5.2, 9.45]]) north.block(t, 0.28, y, y + 0.22, 0.012, HATCH);
  for (const u of [3, 3.65, 7.1, 7.75]) east.window(10.9 - u, 2.5, 0.42, 0.75, small);
  const way = front(f, P[0]); door(p, way, 6.2, 1.5, 3.05, { glass: WOOD, bar: WOOD, frame: WOOD, fw: 0.07 }); for (const t of [2, 3.6, 9.2, 10.8, 13.6, 15.2]) way.window(t, 2, 1, 1.15, GLASS);
  // Along the streets and yards: plain rows.
  const rows = (e, list, ys, h = 1.35) => { const F = front(f, e); for (const t of list) for (const y of ys) F.window(t, y, 1.25, h, GLASS); return F; };
  const street = rows(W[0], spread(1, 42.4, 12), [2.25, 5.5]); for (const t of [0.3, 21.7, 43.1]) street.drain(t, 0, 8, PIPE);
  const side = rows(E[2], spread(0.6, 20.3, 6), [2.45, 5.05], 1.2); side.drain(0.3, 0, 6.8, PIPE);
  rows(W[1], [2.4, 5.3, 8.2], [2.35, 5.5]); rows(S[1], [2.2, 5.3, 8.4], [2.45], 1.2); rows(W[2], [2, 5.4], [2.35, 5.5]); rows(S[0], spread(14, 27, 4), [2.35], 1.1);
  for (const [i, list] of [[2, [2.9]], [4, spread(0.5, 13.2, 4)]]) rows(S[i], list, [2.35], 0.95);
  const yard = rows(H[1], [1.7, 10.9, 12.4], [2.35], 1.1); door(p, yard, 6.1, 1.8, 3.4, { glass: WOOD, bar: WOOD, frame: WOOD, fw: 0.07 });
  // A grey foot that follows the ground, open at the doors.
  way.gaps = [[6.2, 1.9]]; for (const F of [street, side, north, east, way, ...[W[1], S[1], S[2], S[4], S[6]].map((e) => front(f, e))]) foot(p, F, FOOT, 0.35);
}

function inn(p, f, drop) {
  const BOARDS = paint('#cfccc4', 'battens'), TRIM = flat('#d5d2ca'), GREEN = flat('#27352f'), TILE = paint('#b5654a', 'tile'), STONE = paint('#a39c91', 'granite'), y = 7.1, H = 9.95, d = 0.45, E = round(INN), [street, west, yard, square] = E;
  E.forEach((e) => f.quad(BOARDS, V(e.a, -drop), V(e.b, -drop), V(e.b, y), V(e.a, y), N3(e.n)));
  const o = { frame: TRIM, bar: GREEN, bars: [1, 2], fw: 0.11, out: 0.05, depth: 0.09, lit: 0.45 }, win = (F, t, s, h, w = 1.1) => { F.window(t, s, w, h, o); F.block(t, w + 0.34, s - 0.16, s - 0.11, 0.12, TRIM); };
  // The gable on the square: four windows, below them three and a wide one by the corner, a closed hatch under the ridge.
  const F = front(f, square), G = front(f, street);
  for (const t of [1.85, 4.25, 6.7, 9.1]) win(F, t, 4.2, 1.75);
  win(F, 2.1, 1.3, 1.7); win(F, 4.5, 1.3, 1.7); win(F, 6.75, 1.3, 1.7); F.window(9.1, low(p, square, 9.1, 0.55), 1.6, 2.4, { ...o, bars: [1, 0], lit: 0.85 });
  F.block(square.len / 2, 1.24, 7.35, 8.7, 0.05, TRIM); F.block(square.len / 2, 1.04, 7.45, 8.6, 0.06, GREEN);
  // Haga Nygata: eight windows above; the café's door between wide windows under a green awning, then the way into the yard's side.
  for (const t of spread(0.5, street.len - 0.5, 8)) win(G, t, 4.2, 1.75);
  for (const t of [2.2, 7.4]) { const s = low(p, street, t, 0.6); G.window(t, s, 1.7, 2.95 - s, { ...o, bars: [1, 0], lit: 0.85 }); } door(p, G, DOOR, 1.15, 2.85, { glass: GREEN, bar: GREEN, frame: TRIM });
  for (const t of [11, 13.4, 18.2]) win(G, t, 1.3, 1.65); door(p, G, 15.8, 1.1, 2.75, { glass: GREEN, bar: GREEN, frame: TRIM });
  awning(f, at(street, 4.6), street.n, 7.6, 2.55, 3.55, 1.9, flat('#2f6b4b'));
  for (const t of [0.09, square.len - 0.09]) F.block(t, 0.18, 0.3, y - 0.2, 0.035, TRIM); G.block(0.09, 0.18, 0.3, y - 0.2, 0.035, TRIM); G.drain(street.len - 0.3, 0, y - 0.2, flat('#b9b6ae'));
  F.gaps = [[9.1, 1.9]]; G.gaps = [[DOOR, 1.45], [15.8, 1.4]]; for (const Q of [F, G]) foot(p, Q, STONE, 0.3);
  // Saddle roof of tiles, white boards along its edge.
  const s0 = off(off(street.a, street.n, d), square.n, d), s1 = off(street.b, street.n, d), y0 = off(yard.a, yard.n, d), y1 = off(off(yard.b, yard.n, d), square.n, d), r1 = at(west, west.len / 2), r0 = off(at(square, square.len / 2), square.n, d), g0 = off(square.a, yard.n, d), g1 = off(square.b, street.n, d);
  slab(f, TILE, V(s0, y), V(s1, y), V(r1, H), V(r0, H)); slab(f, TILE, V(y0, y), V(y1, y), V(r0, H), V(r1, H));
  gable(f, BOARDS, g0, g1, y, at(square, square.len / 2), H, square.n, [street.a, g1], [yard.b, g0]); gable(f, BOARDS, s1, y0, y, r1, H, west.n, [street.b, s1], [yard.a, y0]);
  for (const [a, b] of [[y1, r0], [r0, s0]]) { const [ha, hb] = [a === y1 ? y : H, a === y1 ? H : y]; f.quad(TRIM, V(a, ha - 0.26), V(b, hb - 0.26), V(b, hb + 0.03), V(a, ha + 0.03), N3(square.n)); f.quad(TRIM, V(a, ha - 0.05), V(b, hb - 0.05), V(off(b, square.n, -d), hb - 0.05), V(off(a, square.n, -d), ha - 0.05), [0, -1, 0]); }
  for (const [a, b, e] of [[s0, s1, street], [y0, y1, yard]]) f.quad(TRIM, V(a, y - 0.17), V(b, y - 0.17), V(b, y + 0.02), V(a, y + 0.02), N3(e.n));
  under(f, TRIM, y - 0.15, s0, off(street.a, square.n, d), street.b, s1); under(f, TRIM, y - 0.15, y0, yard.a, off(yard.b, square.n, d), y1);
  for (const [t, w] of [[2.7, 0.9], [8, 0.7], [15.2, 0.9]]) { const q = off(at(street, t), street.n, -5.4); f.chimney(...q, H - 0.6, H + 1.1, w, 0.7, paint('#8f6a5c', 'brick')); }
  back(f, E, [2], [1.3, 4.2], { frame: TRIM, bar: GREEN });
}
