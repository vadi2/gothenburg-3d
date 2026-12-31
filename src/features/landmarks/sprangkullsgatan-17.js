// Sprängkullsgatan 17, the university's house of 1987-88 between the landshövdingehus on the corner of Haga Nygata and the brick front of
// Dragonen (haga-campus.js), with the narrow brick piece that joins it to the latter.
// Known from the city museum's programme: when the block was built. Measured in two photos from the street (KartaView, 28 April 2025), with the
// eaves of the city's base map as the scale: axes, storeys, the two bowed bays, the stairs with their windows half a floor off, how far up the
// stone reaches, the entrance, colours. Read off the city's aerial photo of 2025: the steep skirt of sheet round a nearly flat top, dormers,
// the low strip towards the yard. Guesses: all windows towards the yard, and what the small boxes on the roof are.
import { paint } from '../../core/landmark-kit.js';
import { SEAM, onWall, wallOf } from './on-wall.js';
import { dormer, edge, off } from './linne-row.js';
import { UNLIT, ROOM } from './facade.js';

const flat = (h) => paint(h, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const PLASTER = flat('#c6ad95'), STONE = paint('#a8a6a3', 'granite'), JOINT = flat('#77736f'), BRICK = paint('#8a6a5e', 'brick'), GREEN = flat('#3f5a53'), DARK = flat('#2a2422'), PANEL = flat('#4a2f2a');
const SHEET = paint('#a4594c', 'copper'), RIM = paint('#7d463d', 'copper'), PIPE = flat('#7a4a40'), SOFFIT = flat('#cdbfa8'), STEEL = flat('#b9bcbc'), VENT = flat('#6d5a52');
const O = [-371.5, 1029.2], L = (x, z) => [x - O[0], z - O[1]];

// Along the street from north to south; `t` runs that way, heights are above the pavement at the entrance.
const A = L(-370.1, 1014.7), B = L(-371.65, 1038.1), YARD = [L(-383.3, 1013.8), L(-384.5, 1032.7)], LOW = [L(-386.2, 1013.6), L(-387.4, 1032)];
const BAND = 4.13, EAVE = 14.4, BREAK = 18.1, RIDGE = 18.7, IN = 2.85, HIGH = 16.05, TOP = 16.33; // HIGH = the front edge of the roof over the stairs, TOP = where their wall meets it
const PLAIN = 18.7; // where the plaster ends and the brick begins
const SILLS = [[2.33, BAND], [5.53, 7.05], [8.83, 10.33], [11.98, 13.58]];
const STAIR = [7.55, 12];

export default [
  { name: 'Sprängkullsgatan 17', at: [-378.6, 1024.2], origin: O, heading: 0, door: [0.8, -0.9], build: house, fine: true },
];

const V = ([x, z], y) => [x, y, z];

/** Wall from t0 to t1 with one column of windows c0 to c1: stone up to `stone`, plaster over it. `hole(k)` gives how window k is divided. */
function bay(w, foot, t0, t1, c0, c1, rows, hole, stone = BAND, upper = PLASTER, top = EAVE) {
  const wall = (a, b, y0, y1) => { w.quad(STONE, a, b, y0, Math.min(y1, stone)); w.quad(upper, a, b, Math.max(y0, stone), y1); };
  wall(t0, c0, foot, top); wall(c1, t1, foot, top);
  let y = foot;
  rows.forEach(([a, b], k) => {
    wall(c0, c1, y, a); y = b;
    w.pane(c0, c1, a, b, { depth: 0.13, frame: GREEN, bar: 0.11, reveal: b <= stone ? STONE : upper, lit: 0.3, blinds: 0.25, ...hole(k) });
    w.box(GREEN, c0 - 0.03, c1 + 0.03, a - 0.07, a, 0, 0.05);
  });
  wall(c0, c1, y, top);
}

/** A shallow bow out of the wall from t0 to t1, from the stone to the eaves, with a curved window from c0 to c1 in every storey. */
function bow(f, w, t0, t1, c0, c1, rows, posts) {
  const K = 8, deep = 0.42, m = (t0 + t1) / 2, half = (t1 - t0) / 2, fine = f.fine ?? f;
  const out = (t, d = 0) => deep * (1 - ((t - m) / half) ** 2) + d, at = (t, y, d = 0) => w.P(t, y, out(t, d));
  const cuts = [...new Set([t0, c0, ...Array.from({ length: K - 1 }, (_, i) => c0 + ((c1 - c0) * (i + 1)) / K), c1, t1])], N = (a, b) => { const p = at(a, 0), q = at(b, 0), x = q[0] - p[0], z = q[2] - p[2], s = Math.sign(z * w.N[0] - x * w.N[2]); return [s * z, 0, -s * x]; };
  const sheet = (g, hex, y0, y1, d, from = t0, to = t1) => { for (let i = 0; i + 1 < cuts.length; i++) { const a = Math.max(from, cuts[i]), b = Math.min(to, cuts[i + 1]); if (b - a > 0.001) g.quad(hex, at(a, y0, d), at(b, y0, d), at(b, y1, d), at(a, y1, d), N(a, b)); } };
  const shelf = (g, hex, y, d0, d1, dir, from = t0, to = t1) => { for (let i = 0; i + 1 < cuts.length; i++) { const a = Math.max(from, cuts[i]), b = Math.min(to, cuts[i + 1]); if (b - a > 0.001) g.quad(hex, at(a, y, d0), at(b, y, d0), at(b, y, d1), at(a, y, d1), dir); } };
  let y = BAND;
  for (const [a, b] of rows) {
    sheet(f, PLASTER, y, a, 0); y = b;
    sheet(f, PLASTER, a, b, 0, t0, c0); sheet(f, PLASTER, a, b, 0, c1, t1);
    const G = -0.13, edges = [c0, ...posts, c1];
    for (let i = 0; i + 1 < edges.length; i++) sheet(f, (i + Math.round(a)) % 4 === 0 ? ROOM : UNLIT, a, b, G, edges[i], edges[i + 1]);
    shelf(fine, PLASTER, a, G, 0, UP, c0, c1); shelf(fine, PLASTER, b, G, 0, DOWN, c0, c1);
    for (const [t, s] of [[c0, 1], [c1, -1]]) fine.quad(PLASTER, at(t, a, G), at(t, a, 0), at(t, b, 0), at(t, b, G), w.A.map((v) => v * s));
    for (const [y0, y1] of [[a, a + 0.11], [b - 0.11, b]]) sheet(fine, GREEN, y0, y1, G + 0.05, c0, c1);
    edges.forEach((t, i) => { const r = i === 0 || i === edges.length - 1 ? 0.11 : 0.12; sheet(fine, GREEN, a, b, G + 0.055, Math.max(c0, t - r), Math.min(c1, t + r)); });
    sheet(fine, GREEN, a - 0.07, a, 0.05, c0, c1); shelf(fine, GREEN, a, 0, 0.05, UP, c0, c1);
  }
  sheet(f, PLASTER, y, EAVE, 0);
  // The underside, over the stone
  for (let i = 0; i + 1 < cuts.length; i++) f.quad(PLASTER, w.P(cuts[i], BAND, 0), w.P(cuts[i + 1], BAND, 0), at(cuts[i + 1], BAND), at(cuts[i], BAND), DOWN);
}

/** Joints of the slabs: courses at `ys` and uprights at `ts`, left out where the wall has a hole [t0, t1, y0, y1]. */
function slabs(w, ys, ts, foot, holes) {
  const free = (a, b, test) => { let parts = [[a, b]]; for (const h of holes) { const q = test(h); if (q) parts = parts.flatMap(([s, e]) => [[s, Math.min(e, q[0])], [Math.max(s, q[1]), e]].filter(([u, v]) => v - u > 0.02)); } return parts; };
  for (const y of ys) for (const [a, b] of free(0, w.len, (h) => y > h[2] - 0.08 && y < h[3] && [h[0], h[1]])) w.quad(JOINT, a, b, y - 0.009, y + 0.009, 0.006);
  for (const [t, top = BAND] of ts) for (const [a, b] of free(foot, top, (h) => t > h[0] - 0.02 && t < h[1] + 0.02 && [h[2] - 0.08, h[3]])) w.quad(JOINT, t - 0.009, t + 0.009, a, b, 0.006);
}

/** The way in: a deep porch of dark glass, two leaves with half-round grips that make a ring. */
function entrance(f, w, t0, t1) {
  const D = 0.55, m = (t0 + t1) / 2, top = 3.39, g = f.fine ?? f;
  w.pane(t0, t1, 0.02, top, { depth: D, n: 2, frame: DARK, bar: 0.09, reveal: STONE, rails: [2.3], lit: 1, blinds: 0 });
  w.quad(DARK, t0, t1, -0.6, 0.02, -D); w.ledge(STONE, t0, t1, 0.02, -D, 0.05);
  for (const s of [-1, 1]) {
    w.quad(PANEL, m + s * 0.62 - 0.42, m + s * 0.62 + 0.42, 1.55, 2.2, -D + 0.02);
    const c = m + s * 0.07, K = 8, r = 0.24, P = (a, q, d) => w.P(c + s * Math.sin(a) * q, 1.12 + Math.cos(a) * q, d);
    for (let i = 0; i < K; i++) { const a = (i * Math.PI) / K, b = ((i + 1) * Math.PI) / K; g.quad(STEEL, P(a, r, -D + 0.14), P(b, r, -D + 0.14), P(b, r + 0.045, -D + 0.14), P(a, r + 0.045, -D + 0.14), w.N); }
  }
}

function house(p, f, drop) {
  const e = wallOf(A, B, L(-380, 1024)), w = onWall(f, e, 0, 17), low = -drop - 0.5, P = w.P, len = e.len;
  const three = () => ({ widths: [1.05, 0.85, 0.6] }), stairs = (k) => (k ? { n: 2, rails: [0], bar: 0.09 } : { n: 2, bar: 0.09 });

  // The street front, from the north: small windows, a bow, the stairs, a bow over the entrance, small windows, brick.
  w.quad(STONE, 0, 1.33, low, 2.4); w.quad(PLASTER, 0, 1.33, 2.4, EAVE);
  bay(w, low, 1.33, 4.95, 1.35, 3.85, [[0.13, 1.23], ...SILLS], three);
  bay(w, low, 4.95, STAIR[0], 5.05, 7.45, [[0.13, 1.23], SILLS[0]], three, BAND, PLASTER, BAND); bow(f, w, 4.95, STAIR[0], 5.05, 7.45, SILLS.slice(1), [6.05, 6.9]);
  const flights = [[-0.05, 2.25], [3.13, 5.43], [6.4, 8.73], [9.58, 11.93], [12.73, 15.03]];
  bay(w, low, ...STAIR, 8.85, 10.75, flights, (k) => ({ ...stairs(k), rails: k ? [flights[k][0] + 0.85] : [] }), BAND, PLASTER, TOP);
  w.quad(STONE, STAIR[1], 14.8, 3.39, BAND); w.quad(STONE, STAIR[1], 12.5, low, 3.39); entrance(f, w, 12.5, 14.8); bow(f, w, STAIR[1], 14.8, 12.2, 14.62, SILLS.slice(1), [13.05, 14.05]);
  bay(w, low, 14.8, PLAIN, 16.2, 18.25, [[0.41, 1.13], ...SILLS], () => ({ n: 2 }));
  bay(w, low, PLAIN, len, 20.1, 22.6, [[2.03, 3.85], [5.1, 7.07], [8.5, 10.1], [11.58, 13.25]], () => ({ n: 2 }), 3.97, BRICK);
  slabs(w, [0.65, 1.23, 1.78, 2.35, 2.98, 3.47], [[0.7, 2.4], [1.34], [3.88], [4.45], [5.03], [7.48], [8.2], [8.83], [10.77], [11.5], [12.48], [14.83], [15.5], [16.18], [18.27], [PLAIN], [19.4], [20.08], [22.62]], low, [[0, 1.33, 2.4, 9], [1.35, 3.85, 0.06, 1.23], [1.35, 3.85, 2.26, 9], [5.05, 7.45, 0.06, 1.23], [5.05, 7.45, 2.26, 9], [8.85, 10.75, -9, 2.25], [8.85, 10.75, 3.06, 9], [12.5, 14.8, -9, 3.39], [16.2, 18.25, 0.34, 1.13], [16.2, 18.25, 2.26, 9], [20.1, 22.6, 1.96, 3.85], [PLAIN, 99, 3.97, 9]]);
  const pipe = { out: 0.02, hex: PIPE };
  for (const t of [0.25, PLAIN, len - 0.25]) f.drain(e, t, low, EAVE - 0.1, pipe);

  // Eaves: a thin edge of sheet, broken by the stairs
  const over = 0.45, y = EAVE + 0.12;
  for (const [a, b] of [[-0.3, STAIR[0]], [STAIR[1], len + 0.3]]) w.box(SOFFIT, a, b, EAVE - 0.02, EAVE + 0.04, 0, over - 0.03, false);
  for (const [a, b] of [[-0.3, STAIR[0]], [STAIR[1], len + 0.3]]) w.quad(RIM, a, b, EAVE - 0.06, y, over);

  // The other walls. The one to the north stands over the neighbour's roof, the brick one stands free before Dragonen.
  const [nw, sw] = YARD, [lnw, lsw] = LOW, wall = (hex, a, b, y0, y1, n) => f.quad(hex, V(a, y0), V(b, y0), V(b, y1), V(a, y1), n);
  const lean = (q, r) => 4.95 + (1.25 * 0.3) / (0.3 + edge(q, r).len); // the strip's roof where it passes over the wall below
  wall(PLASTER, A, nw, low, EAVE, [0, 0, -1]); for (const [q, r, n] of [[lnw, nw, -1], [lsw, sw, 1]]) { wall(PLASTER, q, r, low, 5, [0, 0, n]); f.quad(PLASTER, V(q, 5), V(r, 5), V(r, 6.2), V(q, lean(q, r)), [0, 0, n]); }
  const back = L(-373.9, 1038.35); wall(STONE, B, back, low, 3.97, [0, 0, 1]); wall(BRICK, B, back, 3.97, EAVE, [0, 0, 1]);
  const yard = edge(nw, sw), strip = edge(lnw, lsw), glass = { frame: GREEN, bar: GREEN, bars: [1, 0], fw: 0.06, out: 0.02, lit: 0.35, depth: 0 };
  wall(PLASTER, nw, sw, 5.9, EAVE, [-1, 0, 0]); wall(PLASTER, lnw, lsw, low, 5, [-1, 0, 0]);
  for (const s of [8.83, 11.98]) f.row(yard, 6, s, 1.5, 1.45, glass);
  for (const s of [0.3, 3.1]) f.row(strip, 6, s, 1.5, 1.4, { ...glass, skip: (i) => i > 2 }); // the southern half stands behind a house in the yard
  f.quad(SOFFIT, V(lnw, 4.85), V(lsw, 4.85), V(off(lsw, strip.n, 0.3), 4.85), V(off(lnw, strip.n, 0.3), 4.85), DOWN);
  f.quad(SHEET, V(off(lnw, strip.n, 0.3), 4.95), V(off(lsw, strip.n, 0.3), 4.95), V(sw, 6.2), V(nw, 6.2), [-0.3, 1, 0]);
  wall(RIM, off(lnw, strip.n, 0.3), off(lsw, strip.n, 0.3), 4.85, 4.95, [-1, 0, 0]);
  { const o = off(lnw, strip.n, 0.3); f.quad(RIM, V(o, 4.85), V(o, 4.95), V(lnw, lean(lnw, nw)), V(lnw, 4.85), [0, 0, -1]); } // the northern end of its eaves

  // Roof: steep sheet on three sides up to a break, then nearly flat. `s` = metres from the north end along the street or the yard.
  const slope = (BREAK - y) / (IN + over), E = (t, d, h) => P(t, h, d), end = PLAIN - 0.4, W = (t, d, h) => { const [x, z] = off([nw[0] + ((sw[0] - nw[0]) * t) / yard.len, nw[1] + ((sw[1] - nw[1]) * t) / yard.len], yard.n, d); return [x, h, z]; };
  const rise = (d) => y + (over - d) * slope, face = (dir, ...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(SHEET, q[0], q[i], q[i + 1], dir); };
  const e0 = E(-0.3, over, y), eB = E(IN, -IN, BREAK), w0 = W(-0.3, over, y), wB = W(IN, -IN, BREAK), eS = E(end, -IN, BREAK), wS = W(yard.len, -IN, BREAK), sun = [e.n[0], 0.6, e.n[1]];
  face(sun, e0, E(STAIR[0], over, y), E(STAIR[0], -IN, BREAK), eB); face(sun, E(STAIR[1], over, y), E(end, over, y), eS, E(STAIR[1], -IN, BREAK));
  face([yard.n[0], 0.6, yard.n[1]], w0, W(yard.len, over, y), wS, wB); face([0, 0.6, -1], e0, w0, wB, eB);
  const mid = (a, b, h, k = 0) => [(a[0] + b[0]) / 2, h, (a[2] + b[2]) / 2 + k], r0 = mid(eB, wB, RIDGE, 3.4), r1 = mid(eS, wS, RIDGE);
  face(UP, eB, eS, r1, r0); face(UP, wB, wS, r1, r0); face(UP, eB, wB, r0);
  // Its south end over the brick house, and the lean-to roof of the brick piece against that house's wall
  const s0 = E(end, 0, rise(0)), s1 = W(yard.len, 0, rise(0));
  for (const q of [[s0, eS, r1], [s0, r1, s1], [s1, r1, wS]]) f.tri(SHEET, ...q, [0, 0, 1]);
  f.quad(SHEET, [s0[0], EAVE - 1, s0[2]], [s1[0], EAVE - 1, s1[2]], s1, s0, [0, 0, 1]);
  face(sun, E(end, over, y), E(len + 0.3, over, y), E(len + 0.3, -2.4, rise(-2.4)), E(end, -2.4, rise(-2.4)));
  f.tri(BRICK, V(B, EAVE), V(B, rise(0)), V(back, rise(-2.2)), [0, 0, 1]); f.tri(BRICK, V(B, EAVE), V(back, rise(-2.2)), V(back, EAVE), [0, 0, 1]); f.quad(RIM, E(len + 0.3, over, y - 0.1), E(len + 0.3, over, y), E(len + 0.3, -2.4, rise(-2.4)), E(len + 0.3, -2.4, rise(-2.4) - 0.1), w.A);
  f.quad(RIM, E(len + 0.3, over, EAVE - 0.02), E(len + 0.3, over, y - 0.1), E(len + 0.3, 0, rise(0) - 0.1), E(len + 0.3, 0, EAVE - 0.02), w.A); f.quad(RIM, E(len + 0.3, 0, EAVE - 0.02), E(len + 0.3, 0, rise(0) - 0.1), E(len, 0, rise(0) - 0.1), E(len, 0, EAVE - 0.02), w.N.map((v) => -v));
  f.quad(SOFFIT, E(len - 0.05, over, y - 0.1), E(len + 0.3, over, y - 0.1), E(len + 0.3, -2.4, rise(-2.4) - 0.1), E(len - 0.05, -2.4, rise(-2.4) - 0.1), DOWN);
  // Undersides of the eaves to the north and the yard
  const n0 = [e0[0], e0[2]], n1 = [w0[0], w0[2]], w1 = W(yard.len, over, y); wall(RIM, n0, n1, EAVE - 0.03, y, [0, 0, -1]); wall(RIM, n1, [w1[0], w1[2]], EAVE - 0.03, y, [-1, 0, 0]);
  f.quad(SOFFIT, V(A, EAVE), V(nw, EAVE), V(n1, EAVE), V(n0, EAVE), DOWN); f.quad(SOFFIT, V(nw, EAVE), V(sw, EAVE), [w1[0], EAVE, w1[2]], V(n1, EAVE), DOWN);

  // The stairs rise through the eaves under a roof of their own
  const [a, b] = STAIR, H = HIGH + 0.08;
  f.quad(SHEET, E(a - 0.3, over + 0.05, H), E(b + 0.3, over + 0.05, H), E(b + 0.3, -IN - 0.1, BREAK + 0.05), E(a - 0.3, -IN - 0.1, BREAK + 0.05), sun);
  f.quad(SOFFIT, E(a - 0.3, over + 0.05, H - 0.1), E(b + 0.3, over + 0.05, H - 0.1), E(b + 0.3, -IN - 0.1, BREAK - 0.05), E(a - 0.3, -IN - 0.1, BREAK - 0.05), DOWN);
  w.quad(RIM, a - 0.3, b + 0.3, H - 0.1, H, over + 0.05);
  for (const [t, s] of [[a, 1], [b, -1]]) f.quad(RIM, E(t, over, EAVE - 0.06), E(t, over, y), E(t, 0, rise(0)), E(t, 0, EAVE), w.A.map((v) => v * s)); // the cut ends of the eaves beside them
  const lid = (d) => H + ((over + 0.05 - d) * (BREAK + 0.05 - H)) / (over + IN + 0.15);
  for (const [t, s] of [[a, -1], [b, 1]]) {
    const dir = w.A.map((v) => v * s); f.tri(SHEET, E(t, -0.35, EAVE), E(t, -0.35, lid(-0.35) - 0.1), E(t, -IN, BREAK), dir); f.quad(PLASTER, E(t, 0, EAVE), E(t, 0, TOP), E(t, -0.35, lid(-0.35) - 0.1), E(t, -0.35, EAVE), dir);
    f.quad(RIM, E(t + s * 0.3, over + 0.05, H - 0.1), E(t + s * 0.3, over + 0.05, H), E(t + s * 0.3, -IN - 0.1, BREAK + 0.05), E(t + s * 0.3, -IN - 0.1, BREAK - 0.05), dir);
  }
  // Round-headed dormers
  const M = edge(B, A);
  for (const t of [14.7, 17.6]) dormer(p, f, M, len - t, y, SHEET, GREEN, 1.35, 1.75);
  for (const t of [6.3, 9.6, 13]) dormer(p, f, yard, t, y, SHEET, GREEN, 1.35, 1.75);
  // Small boxes on the flat top
  for (const [x, z, h] of [[-376.3, 1026.4, 0.7], [-375.4, 1026.4, 0.7], [-375.6, 1029.3, 0.6]]) { const [u, v] = L(x, z); p.prism([[u - 0.25, v - 0.4], [u + 0.25, v - 0.4], [u + 0.25, v + 0.4], [u - 0.25, v + 0.4]], BREAK, RIDGE + h, VENT, SEAM); }
}
