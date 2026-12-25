// The south-east corner of the block Geväret in Haga: the landshövdingehus of 1881 on the corner of Haga Nygata and Husargatan, and Husargatan 13 of 1890 beside it.
// Known from the city museum's programme: the older one has a saddle roof and little decoration; the younger one a steep roof with round dormers, a wide bay and an unusually
// rich border under the eaves. Read off the city's aerial photo: roofs, ridges, chimneys, the six dormers, and how far the bay reaches along the street and out over it.
// The map's outline gives the walls and the round stair tower. No street photo was found, so all colours, windows, ground floors, the pattern of the border and the yards are guesses. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { eaves, floors, counter, gable, gateway, meet, SHOP, skin, under, walls, way } from './haga-dragonen.js';
import { slab, upright } from './haga-kanonen.js';
import { back, low } from './linne-east.js';
import { bay, dormer, edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), RED = paint('#b0665a', 'copper'), CHIM = brick('#a57a68'), SASH = flat('#6b2f2b'), PIPE = flat('#c3b9ab');
const V = ([x, z], y) => [x, y, z], O = [-445, 966], place = (x, z) => [x - O[0], z - O[1]], ringOf = (list) => list.map(([x, z]) => place(x, z));
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

// Every plan runs with the house on its left, from the north end of its western wall; small cut corners in the yards are left out.
const CORNER = ringOf([[-462.3, 963.4], [-463.6, 979.8], [-432.8, 982.6], [-429.8, 980], [-429, 966.9], [-441.4, 966], [-442, 972], [-456.6, 971], [-456.1, 964.2]]);
const RICH = ringOf([[-461.1, 948.6], [-462.3, 963.4], [-455.4, 964.1], [-455.2, 955.5], [-438.4, 956.4], [-439.2, 966.2], [-429, 966.9], [-428.3, 951.2]]);

export default [
  { name: 'Haga Nygata/Husargatan, north-west corner', at: [-446, 976], also: [[-434, 958]], origin: O, heading: 0, door: place(-441, 983), build: (p, f, drop) => { corner(p, f, drop); rich(p, f, drop); },
    shops: [1, 8].map((k) => { const e = round(CORNER)[1], ts = spread(0.4, e.len - 0.4, 12); return counter(e, [ts[k], ts[k + 2]], ts[k + 1], 2.95, 10.3); }) },
];

/* ---------- the corner of 1881: plain, under a saddle roof ---------- */
function corner(p, f, drop) {
  const L = { band: 3.7, eave: 10.3, boards: flat('#ddd8ca'), shade: flat('#b0ab9b'), trim: flat('#e9e5d9'), clay: brick('#9c6f60'), joint: flat('#84594d'), party: [0, 4, 8], streets: [1, 2, 3] }, H = 13.4, y = L.eave, S = [4.35, 7.5];
  const E = round(CORNER), [west, south, cut, east, by, yardW, yardN, yardE, end] = E;
  walls(p, f, E, drop, L);
  const ts = [spread(0.4, south.len - 0.4, 12), spread(0.4, east.len - 0.4, 5)], doors = [[2, 9], [3]];
  [south, east].forEach((e, k) => {
    const F = front(f, e); F.trim = L.trim; floors(F, ts[k], S, L); if (!k) gateway(F, 16.46);
    ts[k].forEach((t, i) => { if (doors[k].includes(i)) return way(p, F, t, 1.2, 2.75); if (!k && i === 6) return; const w = k ? 1.25 : 1.55, s = low(p, e, t, 0.55); F.window(t, s, w, 2.95 - s, SHOP(L.clay, w)); });
    skin(p, f, F, L); F.drain(k ? e.len - 0.3 : 0.3, -drop, y - 0.3, PIPE, 0.12);
  });
  const C = front(f, cut); C.trim = L.trim; floors(C, [cut.len / 2], S, L); way(p, C, cut.len / 2, 1.3, 2.75); skin(p, f, C, L);
  // Saddle roof along both streets; the wing in the west of the yard has one slope, up to the fire wall by the neighbour.
  const K = place(-436, 977), RE = place(-435.4, 966.4), RW = place(-463.3, 976), NW = west.a, [[s0, s1], [, c1], [, e1]] = eaves(f, E, L.streets, y, 0.6, L.trim);
  const a = off(yardW.a, yardW.n, 0.4), I1 = meet(yardW, yardN, 0.4), I2 = meet(yardN, yardE, 0.4), b = off(yardE.b, yardE.n, 0.4);
  slab(f, RED, V(s0, y), V(s1, y), V(K, H), V(RW, H)); slab(f, RED, V(s1, y), V(c1, y), V(K, H)); slab(f, RED, V(c1, y), V(e1, y), V(RE, H), V(K, H));
  slab(f, RED, V(a, y), V(I1, y), V(K, H), V(RE, H)); slab(f, RED, V(I1, y), V(I2, y), V(RW, H), V(K, H)); slab(f, RED, V(I2, y), V(b, y), V(NW, H), V(RW, H));
  under(f, L.trim, y, a, yardW.a, yardW.b, I1); under(f, L.trim, y, I1, yardN.a, yardN.b, I2); under(f, L.trim, y, I2, yardE.a, yardE.b, b);
  gable(f, L.boards, e1, a, y, RE, H, by.n, [east.b, e1]); upright(f, L.boards, end.n, V(b, y), V(NW, y), V(NW, H));
  upright(f, L.boards, west.n, V(s0, y), V(NW, y), V(NW, H), V(RW, H)); upright(f, L.boards, west.n, V(south.a, y - 0.17), V(s0, y - 0.17), V(s0, y), V(south.a, y));
  back(f, E, [5, 6, 7], [1.1, 4.35, 7.5], { frame: L.trim, bar: SASH });
  for (const [x, z, w] of [[-453, 976.2, 0.9], [-446.7, 976.5, 0.8], [-444.4, 976.6, 0.9], [-437.3, 976.2, 1.1]]) f.chimney(...place(x, z), H - 0.6, H + 1.1, w, 0.7, CHIM);
}

/* ---------- Husargatan 13, 1890: steep roof, round dormers, a bay along most of the front ---------- */
function rich(p, f, drop) {
  const L = { band: 3.8, eave: 10.6, boards: flat('#d2c6a6'), shade: flat('#a3997d'), trim: flat('#ece6d6'), clay: brick('#a06c5c'), joint: flat('#875749'), party: [0, 1, 5, 7], streets: [6] }, y = L.eave, H = 14.6, HN = 13, S = [4.6, 7.65];
  const E = round(RICH), [west, end, yardE, yardS, yardW, by, M, north] = E, F = front(f, M); F.trim = L.trim;
  walls(p, f, E, drop, L);
  floors(F, [0.85, 14.65], S, L); gateway(F, 2.9);
  for (const t of [0.85, 5.3, 7.4, 11.7, 14.2]) { const s = low(p, M, t, 0.55), w = t < 1 ? 0.9 : 1.4; F.window(t, s, w, 2.95 - s, SHOP(L.clay, w)); } way(p, F, 9.5, 1.3, 2.8); skin(p, f, F, L); F.drain(M.len - 0.15, -drop, y - 0.3, PIPE, 0.12);
  // The street slope is steep up to a bend, then flatter to a ridge that lies close to the yard.
  const [[e0, e1]] = eaves(f, E, [6], y, 0.6, L.trim), bend = y + 2.3, b0 = off(M.a, M.n, -1.2), b1 = off(M.b, M.n, -1.2), r0 = place(-436.2, 966.4), r1 = place(-435.7, 950.6), a0 = off(yardW.b, yardW.n, 0.4), a1 = off(place(-438, 950.4), yardW.n, 0.4);
  slab(f, RED, V(e0, y), V(e1, y), V(b1, bend), V(b0, bend)); slab(f, RED, V(b0, bend), V(b1, bend), V(r1, H), V(r0, H)); slab(f, RED, V(a0, y), V(a1, y), V(r1, H), V(r0, H));
  for (const [n, e, b, r, a, w] of [[by.n, e0, b0, r0, a0, M.a], [north.n, e1, b1, r1, a1, M.b]]) { upright(f, L.boards, n, V(e, y), V(b, bend), V(r, H), V(a, y)); upright(f, L.boards, n, V(w, y - 0.17), V(e, y - 0.17), V(e, y), V(w, y)); }
  const line = edge(off(M.a, M.n, -0.25), off(M.b, M.n, -0.25)); for (const t of [1.8, 4.8, 6.8, 9, 11.2, 14.1]) dormer(p, f, line, t, y + 0.35, RED, SASH, 1.15, 1.35);
  // The bay: two floors of boards on a sloping foot, its own strip of roof running into the steep one.
  const B = bay(f, M, 1.7, 13.6, 0.85, 0.5), y0 = L.band + 0.35, G = front(f, B.face), out = (d) => B.ring.map((v) => off(v, M.n, d));
  f.walls(B.ring, y0, y, L.boards); for (const e of [B.left, B.face, B.right]) f.quad(L.trim, V(off(e.a, M.n, -0.7), y0 - 0.5), V(off(e.b, M.n, -0.7), y0 - 0.5), V(e.b, y0), V(e.a, y0), [e.n[0], -1, e.n[1]]); p.prism(p.grow(B.ring, 0.4), y - 0.15, y + 0.02, L.trim, RED); f.slope(p.grow(B.ring, 0.4), out(-1.35), y + 0.02, y + 1.3, RED);
  const axes = spread(0.15, B.face.len - 0.15, 6), pitch = axes[1] - axes[0]; floors(G, axes, S, L);
  for (const [i, t] of axes.entries()) { G.hood(t, S[0] + 1.94, 1.55, L.trim, i % 2 ? 'tri' : 'arc', 0.36); G.block(t, 1.15, S[1] - 0.68, S[1] - 0.32, 0.06, L.trim); if (i) G.block(t - pitch / 2, 0.22, y0, 9.75, 0.07, L.trim); }
  G.lines(Array.from({ length: 26 }, (_, i) => y0 + 0.2 + i * 0.21), 0.025, L.shade);
  for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, S[0], 0.5, 1.8, { frame: L.trim, bar: SASH, bars: [0, 1], fw: 0.09, out: 0.04, depth: 0.1 }), front(f, e).window(e.len / 2, S[1], 0.5, 1.8, { frame: L.trim, bar: SASH, bars: [0, 1], fw: 0.09, out: 0.04, depth: 0.1 });
  // The border under the eaves: a ledge, a row of square fields, small teeth and close brackets.
  for (const e of [B.left, B.face, B.right]) {
    const Q = front(f, e), n = Math.max(1, Math.round(e.len / 0.62)); ledge(f, e, y0, y0 + 0.16, 0.1, L.trim); ledge(f, e, 9.72, 9.84, 0.12, L.trim); ledge(f, e, 10.18, 10.26, 0.14, L.trim);
    for (const t of spread(0, e.len, n)) Q.block(t, 0.36, 9.88, 10.14, 0.06, L.clay); Q.brackets(y - 0.34, y - 0.15, 0.4, 0.12, 0.34, L.trim);
  }
  // Wings round the yard under a lower saddle roof.
  const K = place(-458.6, 952), J = place(-436.2, 953.3), RW = place(-458.9, 963.8), w1 = off(west.b, west.n, 0.3), w0 = meet(north, west, 0.3), n1 = off(place(-436.2, 950.6), north.n, 0.3), i0 = off(yardE.a, yardE.n, 0.4), I = meet(yardE, yardS, 0.4), I4 = off(place(-436.2, 956.5), yardS.n, 0.4);
  slab(f, RED, V(w0, y), V(w1, y), V(RW, HN), V(K, HN)); slab(f, RED, V(i0, y), V(I, y), V(K, HN), V(RW, HN)); slab(f, RED, V(I, y), V(I4, y), V(J, HN), V(K, HN)); slab(f, RED, V(n1, y), V(w0, y), V(K, HN), V(J, HN));
  gable(f, L.boards, w1, i0, y, RW, HN, end.n);
  under(f, L.trim, y, w0, west.a, west.b, w1); under(f, L.trim, y, i0, yardE.a, yardE.b, I); under(f, L.trim, y, I, yardS.a, yardS.b, off(yardS.b, yardS.n, 0.4)); under(f, L.trim, y, n1, place(-436.2, 950.6), north.b, w0); under(f, L.trim, y, off(yardW.a, yardW.n, 0.4), yardW.a, yardW.b, a0);
  const A = around(p, { x: place(-439.6, 0)[0], z: place(0, 960)[1], n: yardW.n }, 12); f.walls(A.ring(1.7), -drop, y + 0.5, L.boards); A.stack([[1.95, y + 0.4], [1.95, y + 0.55], [0.05, y + 2.1]], RED);
  A.faces(1.7, 0.7, (e) => { for (const s of [2.8, 5.9, 8.8]) front(f, e).window(e.len / 2, s, 0.65, 1.3, { frame: L.trim, bar: SASH, bars: [0, 1], fw: 0.05, out: 0.02, depth: 0 }); });
  back(f, E, [2, 3], [1.2, 4.6, 7.65], { frame: L.trim, bar: SASH }); for (const s of [1.2, 4.6, 7.65]) front(f, yardW).window(8.3, s, 1.05, 1.65, { frame: L.trim, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.02, depth: 0 });
  for (const [x, z, w, h] of [[-436.4, 953.2, 0.9, H], [-436.5, 962.7, 1.1, H], [-458.8, 958.5, 0.9, HN]]) f.chimney(...place(x, z), h - 0.8, h + 1.1, w, 0.7, CHIM);
}
