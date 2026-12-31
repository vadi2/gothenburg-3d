// The north side of the block Dragonen in Haga, along Haga Nygata from Sprängkullsgatan to Husargatan: two landshövdingehus of 1880 and a lower one west of them.
// Known from the city museum's programme: the two houses of 1880, plain, with saddle roofs. Read off its photo of the corner of Sprängkullsgatan: level boards over
// brick with pale joints, shop windows with a flat arch, slabs over the windows, wide eaves, a sheet roof with a cut corner. The colours, the
// balcony on the corner, the plant round its door and the wide chimney follow the notes on a colour photo in docs/reference/klippan-karl-johansgatan-hotel.md.
// Read off the city's aerial photo: where one house ends and the next begins, the windows towards Haga Nygata, roofs and chimneys. The corner house's front on Sprängkullsgatan is measured in a photo from the street (KartaView, 28 April 2025): eight axes, the door, floors and eaves; the house beside it has its eaves from the city's base map. Guesses: the western house's height to about half a metre, the fronts on Husargatan, ground floors and doors of the
// two western houses, all yards. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { front } from './haga-corners.js';
import { back, door, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { leaves } from './planters.js';
import { balcony, at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper');
const RED = sheet('#b0665a'), TILES = paint('#b4775a', 'tile'), RIM = sheet('#8a4a42'), CHIM = brick('#a57a68'), STONE = paint('#a39c91', 'granite'), JOINT = flat('#a8966f'), SASH = flat('#6b2f2b'), IRON = flat('#25282a'), PIPE = flat('#c3b9ab'), OAK = paint('#5b2f29', 'wood'), GREENS = ['#4c6238', '#5d7343', '#3d5230'].map(flat);
const UP = [0, 1, 0], N3 = (n, y = 0) => [n[0], y, n[1]], V = ([x, z], y) => [x, y, z];
const O = [-392, 1000], from = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Flat piece of roof seen from above, any convex outline: of sheet, or `tiled`. */
const slope = (f, hex, q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(hex, q[0], q[i], q[i + 1], UP); };
const face = (f, ...q) => slope(f, RED, q), tiled = (f, ...q) => slope(f, TILES, q);

// Every plan runs with the house on its left, from the north end of its western wall.
const CORNER = from([[-382.9, 994], [-384.6, 1003.6], [-380.6, 1004.2], [-380.6, 1013.9], [-370, 1014.8], [-369, 998.1], [-371.2, 995]]);
const ANNEX = from([[-387.8, 1013.5], [-380.6, 1013.9], [-380.6, 1011.2], [-386.9, 1010.7]]);
const MIDDLE = from([[-398.8, 992.6], [-400.9, 1001.6], [-403, 1010.9], [-396.6, 1012.5], [-395.3, 1006.6], [-393.1, 1006.2], [-387.6, 1006.8], [-384.6, 1003.6], [-382.9, 994]]);
const WEST = from([[-423.4, 993.3], [-428.9, 1015.4], [-416.5, 1018.3], [-417, 1014], [-413.9, 1001.2], [-405.5, 1001.6], [-407.5, 1009.9], [-403, 1010.9], [-400.9, 1001.6], [-398.8, 992.6], [-420.3, 990.8]]);
const place = (x, z) => [x - O[0], z - O[1]];

export default [
  { name: 'Haga Nygata/Sprängkullsgatan, south corner', at: [-376, 1006], origin: O, heading: 0, door: place(-369.4, 996), build: corner, fine: true },
  { name: 'Haga Nygata, south side by Husargatan', at: [-404, 997], origin: O, heading: 0, door: place(-393, 991.8), build: (p, f, drop) => { middle(p, f, drop); west(p, f, drop); },
    shops: [counter(round(MIDDLE)[8], [13.6], 10.5, 3.1, 10.65), counter(round(WEST)[9], [17.5, 20], 14.9, 2.65, 9.1, false, onLedge(3.15))] },
];

/** Walls: stone foot, brick with pale joints up to `band`, level boards above; plain boards on the yard walls. */
export function walls(p, f, E, drop, { band, eave, boards, trim, clay, party, streets }) {
  E.forEach((e, i) => {
    const N = N3(e.n), q = (hex, y0, y1) => f.quad(hex, V(e.a, y0), V(e.b, y0), V(e.b, y1), V(e.a, y1), N);
    if (party.includes(i)) return void q(boards, -drop, eave);
    q(clay, -drop, band); q(boards, band, eave);
    if (streets.includes(i)) { ledge(f, e, band - 0.05, band + 0.22, 0.14, trim); ledge(f, e, eave - 0.62, eave - 0.45, 0.08, trim); }
  });
}
/** What is only drawn once the windows of a street front are known: joints of the ground floor (none if `joint` is null) and foot. */
export function skin(p, f, F, { band, joint = JOINT }) {
  const e = F.e;
  if (joint) F.lines(Array.from({ length: Math.floor((band - 0.4) / 0.42) }, (_, i) => 0.2 + (i + 1) * 0.42), 0.05, joint);
  let from = 0; // the foot, in pieces that follow the ground, open at doors and gateways
  for (const [t, w] of [...(F.gaps ?? [])].sort((a, b) => a[0] - b[0]).concat([[e.len, 0]])) {
    const to = t - w / 2, n = Math.max(1, Math.round((to - from) / 3)), l = (to - from) / n;
    if (l > 0.15) for (let i = 0; i < n; i++) { const m = from + (i + 0.5) * l, g = p.ground(...at(e, m)); F.block(m, l, g - 1, g + 0.35, 0.06, STONE); }
    from = t + w / 2;
  }
}
/** Two floors of windows at the distances `ts`; [t, width] for a wide one. */
export function floors(F, ts, sills, { trim, bar = SASH }, h = 1.8) {
  for (const [t, w = 1.1] of ts.map((q) => [q].flat())) for (const y of sills) { F.window(t, y, w, h, { frame: trim, bar, bars: [w > 1.5 ? 3 : 1, 1], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.42 }); F.hood(t, y + h + 0.14, w + 0.5, trim); F.block(t, w + 0.4, y - 0.25, y - 0.13, 0.14, trim); }
}
export const SHOP = (clay, w) => ({ frame: clay, bar: SASH, bars: [w > 1.5 ? 2 : 1, 1], fw: 0.14, out: 0.04, arch: 0.22, lit: 0.85 });
/** Where the edges of the eaves, `d` out from two walls that follow each other, meet. */
export const meet = (a, b, d) => { const k = a.n[0] * b.n[1] - a.n[1] * b.n[0], u = a.a[0] * a.n[0] + a.a[1] * a.n[1] + d, w = b.a[0] * b.n[0] + b.a[1] * b.n[1] + d; return [(u * b.n[1] - w * a.n[1]) / k, (a.n[0] * w - b.n[0] * u) / k]; };
/** Eaves along the street fronts `list` (in order): soffit, gutter board and brackets. Returns their outer edge, one [from, to] for each front. No brackets if `pitch` is 0. */
export function eaves(f, E, list, y, d, trim, pitch = 1.25) {
  const pts = [off(E[list[0]].a, E[list[0]].n, d), ...list.slice(1).map((k, i) => meet(E[list[i]], E[k], d)), off(E[list.at(-1)].b, E[list.at(-1)].n, d)];
  return list.map((k, i) => {
    const e = E[k], g = edge(pts[i], pts[i + 1]);
    f.quad(trim, V(e.a, y - 0.15), V(e.b, y - 0.15), V(g.b, y - 0.15), V(g.a, y - 0.15), [0, -1, 0]); f.quad(RIM, V(g.a, y - 0.17), V(g.b, y - 0.17), V(g.b, y + 0.02), V(g.a, y + 0.02), N3(e.n));
    if (pitch) front(f, e).brackets(y - 0.44, y - 0.15, pitch, 0.1, d * 0.75, trim); return [g.a, g.b];
  });
}
const chimneys = (f, list) => { for (const [x, z, y0, y1, w, d] of list) f.chimney(...place(x, z), y0, y1, w, d, CHIM); };
/** Shop door with its steps. */
export const way = (p, F, t, w, top) => { (F.gaps ??= []).push([t, w + 0.3]); F.keep(t - w / 2 - 0.35, t + w / 2 + 0.35, -9, top + 0.1); door(p, F, t, w, top, { frame: F.trim, fw: 0.14, out: 0.05, glass: OAK, bar: SASH }); };

/**
 * One shop for `shops` in the list of houses: wall `e`, the distances `ts` of its windows, `door` = that of its door, top of the windows, eaves. `bare` = the model has awnings of its own.
 * `name` = where the name board hangs if there is no room between the door and what stands out above it: { y: its middle, out: how far from the wall, t: along the wall, else over the door }.
 */
export function counter(e, ts, door, head, eave, bare = false, name = null) {
  const all = [...ts, door], m = (Math.min(...all) + Math.max(...all)) / 2, k = (e.b[0] - e.a[0]) * e.n[1] - (e.b[1] - e.a[1]) * e.n[0] < 0 ? -1 : 1; // `shops` measures the other way along a wall whose outside is on the other hand
  return { at: at(e, m), out: e.n, w: Math.max(...all) - Math.min(...all) + 1.5, door: k * (door - m), head, eave, axes: bare ? [] : ts.map((t) => k * (t - m)), name: name && { up: name.y - head, out: name.out, u: k * ((name.t ?? door) - m) } };
}

/** A name board before the ledge that `walls` puts round a house at the height `band`. */
export function onLedge(band) { return { y: band + 0.085, out: 0.18 }; }

/** The map's footway into the yard: `passages.js` cuts a gateway here, so the ground floor has no window, joint or foot at it. */
export const gateway = (F, t) => { (F.gaps ??= []).push([t, 2.5]); F.keep(t - 1.25, t + 1.25, -9, 3.05); };
/** Gable from outer eave edge to outer eave edge `a`, `b` under the ridge end `r`; `ends` = [wall corner, eave edge] of eaves whose open end it closes. */
export const gable = (f, hex, a, b, y, r, H, n, ...ends) => { f.tri(hex, V(a, y), V(b, y), V(r, H), N3(n)); for (const [w, o] of ends) f.quad(hex, V(w, y - 0.17), V(o, y - 0.17), V(o, y), V(w, y), N3(n)); };
/** Underside of the eaves towards the yard, any convex outline. */
export const under = (f, hex, y, ...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(hex, V(q[0], y), V(q[i], y), V(q[i + 1], y), [0, -1, 0]); };

/* ---------- the corner of Sprängkullsgatan, 1880 ---------- */
function corner(p, f, drop) {
  const L = { band: 2.75, eave: 9.6, boards: paint('#d8cbb3', 'lap'), trim: flat('#e3d9c5'), clay: brick('#d6b98a'), party: [0], streets: [4, 5, 6] }, H = L.eave + 3;
  const E = round(CORNER), [, yardS, yardW, south, east, cut, north] = E, S = [3.7, 6.65], d = 0.6;
  walls(p, f, E, drop, L);
  for (const [e, up, shops] of [[east, [1.1, 3.15, 5.2, 7.25, 9.35, 11.4, 13.45, 15.5], [1.1, 3.15, 5.2, 'door', 9.35, 11.4, 13.45, 15.5]], [north, [1.75, 3.85, 5.95, 7.95, 10.4], [1.75, 3.85, 5.95, 7.95]]]) {
    const F = front(f, e); F.trim = L.trim; if (e === north) gateway(F, 10.3); floors(F, up, S, L, 1.5);
    shops.forEach((t, i) => { if (t === 'door') return way(p, F, up[i], 1.1, 2.45); const y = low(p, e, t, 0.55); F.window(t, y, 1.15, 2.5 - y, SHOP(L.clay, 1.15)); });
    skin(p, f, F, L); F.drain(e === east ? east.len - 0.3 : 0.35, -drop, L.eave - 0.3, PIPE, 0.12);
  }
  // The cut corner: shop door between climbing leaves, a small balcony with a black rail over it.
  const C = front(f, cut), m = cut.len / 2; C.trim = L.trim; way(p, C, m, 1.3, 2.45);
  C.window(m, 3, 1.15, 2.2, { frame: L.trim, bar: SASH, bars: [1, 2], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.5 }); C.hood(m, 5.34, 1.75, L.trim); floors(C, [m], [S[1]], L, 1.5); skin(p, f, C, L);
  balcony(f, ...at(cut, m), cut.n, 2.98, 1.1, 0.85, STONE, IRON);
  [[0.45, 2.6], [0.8, 2.8], [2.95, 2.8], [3.35, 2.5]].forEach(([t, h], k) => leaves(f, 150, V(off(at(cut, t), cut.n, 0.08), p.ground(...at(cut, t)) + 0.2), h, () => 0.24, 0.2, GREENS, 7 + k * 31)); leaves(f, 90, V(off(at(cut, m), cut.n, 0.1), 2.5), 0.4, (v) => 0.5 + v * 0.6, 0.18, GREENS, 190);
  // Roof: two wings, a hip over the cut corner, fire walls at both ends.
  const R0 = mid(E[0].a, E[0].b), R1 = place(-375, 1000.4), R2 = mid(south.a, south.b), y = L.eave, [[eS, c1], , [c2, nW]] = eaves(f, E, L.streets, y, d, L.trim);
  face(f, V(c2, y), V(nW, y), V(R0, H), V(R1, H)); face(f, V(c1, y), V(c2, y), V(R1, H)); face(f, V(eS, y), V(c1, y), V(R1, H), V(R2, H));
  const I = meet(yardS, yardW, d), yS = off(yardS.a, yardS.n, d), yW = off(yardW.b, yardW.n, d); // the two yard slopes meet over the inner corner
  face(f, V(yS, y), V(I, y), V(R1, H), V(R0, H)); face(f, V(I, y), V(yW, y), V(R2, H), V(R1, H));
  under(f, L.trim, y, yS, yardS.a, yardS.b, I); under(f, L.trim, y, I, yardW.a, yardW.b, yW);
  gable(f, L.boards, nW, yS, y, R0, H, E[0].n, [north.b, nW]); gable(f, L.boards, yW, eS, y, R2, H, south.n, [east.a, eS]);
  chimneys(f, [[-375, 1000.4, H - 0.6, H + 1.35, 2, 0.8], [-375.2, 1007.4, H - 0.6, H + 1.1, 0.8, 0.8]]);
  back(f, E, [1, 2], [3.7, 6.65], { frame: L.trim, bar: SASH }); for (const [e, n] of [[yardS, 1], [{ ...yardW, b: at(yardW, 6.6), len: 6.6 }, 2]]) f.row(e, n, 1, 1.05, 1.4, { frame: L.trim, bar: SASH, fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0 });
  // Low back part against the yard, one floor under a flat lead roof.
  f.walls(ANNEX, -drop, 2.3, L.boards); p.prism(p.grow(ANNEX, 0.1), 2.2, 2.35, RIM, sheet('#a2a5a5'));
}

/* ---------- the house beside it, 1880 ---------- */
function middle(p, f, drop) {
  const L = { band: 3.6, eave: 10.65, boards: paint('#dcc6a3', 'lap'), trim: flat('#e4d6bd'), clay: brick('#d9bf92'), party: [0, 1, 7], streets: [8] }, H = L.eave + 3;
  const E = round(MIDDLE), north = E[8], F = front(f, north), axes = [1.9, [4.8, 2.5], 7.5, 10.5, 13.6], y = L.eave, d = 0.6; F.trim = L.trim;
  walls(p, f, E, drop, L); floors(F, axes, [4.35, 7.6], L);
  for (const [i, t] of [1.9, 4.8, 7.5, 10.5, 13.6].entries()) { if (i === 3) { way(p, F, t, 1.4, 2.9); continue; } const w = i === 1 ? 2.3 : 1.3, s = low(p, north, t, 0.55); F.window(t, s, w, 3.1 - s, SHOP(L.clay, w)); }
  skin(p, f, F, L); F.drain(0.3, -drop, y - 0.3, PIPE, 0.12);
  // Roof: the front wing, and a lower wing that runs into the yard along the neighbour.
  const [[o0, o1]] = eaves(f, E, L.streets, y, d, L.trim), r0 = place(-383.8, 999.2), r1 = place(-400.4, 999.4), yard = edge(place(-401.9, 1006.8), place(-384.6, 1006.9)), wall = E[6];
  // By the neighbour the yard wall runs at an angle: the roof ends along it, higher up, and the wall reaches up to the roof.
  const s1 = off(yard.a, yard.n, 0.3), q5 = meet(yard, wall, 0.3), q6 = off(wall.b, [0, 1], 0.42), inward = (q) => (s1[0] - q[0]) * yard.n[0] + (s1[1] - q[1]) * yard.n[1], up = (q) => V(q, y + ((H - y) * inward(q)) / inward(r0));
  face(f, V(o0, y), V(o1, y), V(r1, H), V(r0, H)); face(f, V(s1, y), V(q5, y), up(q6), V(r0, H), V(r1, H));
  f.quad(L.boards, V(wall.a, y), V(wall.b, y), up(wall.b), up(wall.a), N3(wall.n)); f.quad(L.trim, up(wall.a), up(wall.b), up(q6), V(q5, y), [0, -1, 0]);
  under(f, L.trim, y, off(E[4].a, yard.n, 0.5), E[4].a, E[5].a, wall.a, q5);
  gable(f, L.boards, o1, s1, y, r1, H, E[0].n, [north.b, o1]);
  f.quad(L.boards, V(north.a, y - 0.17), V(o0, y - 0.17), V(o0, y), V(north.a, y), N3(E[7].n)); f.tri(L.boards, V(o0, y), V(wall.b, y), V(r0, H), N3(E[7].n)); f.tri(L.boards, V(wall.b, y), up(q6), V(r0, H), N3(E[7].n));
  const w0 = place(-401.7, 1005), w1 = E[1].b, w2 = E[2].b, v2 = off(w2, E[3].n, 0.4), v3 = off(E[3].b, E[3].n, 0.4), k = place(-398, 1002.4), g = mid(w1, w2), h = y + 1.7;
  face(f, V(w0, y), V(w1, y), V(g, h), V(k, h)); face(f, V(v2, y), V(v3, y), V(k, h), V(g, h)); under(f, L.trim, y, v2, w2, E[3].b, v3); gable(f, L.boards, w1, v2, y, g, h, E[2].n);
  chimneys(f, [[-395.6, 999.4, H - 0.6, H + 1, 0.9, 0.7], [-387.7, 999.3, H - 0.6, H + 1, 0.9, 0.7]]);
  back(f, E, [2, 3, 5, 6], [1.2, 4.5, 7.9], { frame: L.trim, bar: SASH });
}

/* ---------- the lower house by Husargatan ---------- */
function west(p, f, drop) {
  const L = { band: 3.15, eave: 9.1, boards: paint('#ddc99c', 'lap'), trim: flat('#e6dabb'), clay: brick('#d4bc94'), party: [7, 8], streets: [9, 10, 0] }, H = L.eave + 2.9;
  const E = round(WEST), [side, south] = E, north = E[9], cut = E[10], y = L.eave, d = 0.55, S = [3.85, 6.75], doors = [5, 5];
  walls(p, f, E, drop, L);
  for (const [k, [e, ts]] of [[side, [1.5, 4, 6.5, 9, 11.5, 14, 16.5, 19, 21.4]], [north, [1.7, 4, 7, 9.5, 12.4, 14.9, 17.5, 20]]].entries()) {
    const F = front(f, e); F.trim = L.trim; floors(F, ts, S, L, 1.6); if (k) gateway(F, 11.2);
    ts.forEach((t, i) => { if (i === doors[k]) return way(p, F, t, 1.15, 2.5); if (k && (i === 3 || i === 4)) return; const s = low(p, e, t, 0.75); F.window(t, s, 1.15, 2.65 - s, SHOP(L.clay, 1.15)); });
    skin(p, f, F, L); F.drain(k ? 21.2 : 0.4, -drop, y - 0.3, PIPE, 0.12);
  }
  const C = front(f, cut); C.trim = L.trim; floors(C, [cut.len / 2], S, L, 1.6); way(p, C, cut.len / 2, 1.2, 2.5); skin(p, f, C, L);
  // Roof round the yard: along both streets, and a wing back along the neighbour.
  const c = place(-418.1, 996.6), e1 = place(-399.9, 997.1), b = mid(south.a, south.b), [[n0, c2], [, c1], [, w3]] = eaves(f, E, L.streets, y, d, L.trim).map((g) => g.map((q) => V(q, y)));
  tiled(f, n0, c2, V(c, H), V(e1, H)); tiled(f, c2, c1, V(c, H)); tiled(f, c1, w3, V(b, H), V(c, H));
  const Y = L.trim, t0 = at(south, south.len + 0.41), t1 = meet(E[2], E[3], 0.4), t2 = meet(E[3], E[4], 0.4), t3 = off(place(-401, 1001.8), E[4].n, 0.4);
  tiled(f, V(t0, y), V(t1, y), V(b, H)); tiled(f, V(t1, y), V(t2, y), V(c, H), V(b, H)); tiled(f, V(t2, y), V(t3, y), V(e1, H), V(c, H));
  under(f, Y, y, t0, E[2].a, E[3].a, t1); under(f, Y, y, t1, E[3].a, E[4].a, t2); under(f, Y, y, t2, E[4].a, E[5].a, off(E[5].a, E[4].n, 0.4));
  gable(f, L.boards, [w3[0], w3[2]], t0, y, b, H, south.n, [south.a, [w3[0], w3[2]]]); gable(f, L.boards, t3, [n0[0], n0[2]], y, e1, H, E[8].n, [north.a, [n0[0], n0[2]]]);
  const w0 = E[5].a, w1 = E[5].b, w2 = E[6].b, v0 = off(w0, E[5].n, 0.3), v1 = off(w1, E[5].n, 0.3), k = place(-402.4, 997.3), g = mid(w1, w2), h = H - 0.3;
  tiled(f, V(v0, y), V(v1, y), V(g, h), V(k, h)); tiled(f, V(w2, y), V(E[7].b, y), V(k, h), V(g, h)); under(f, Y, y, v0, w0, w1, v1); gable(f, L.boards, v1, w2, y, g, h, E[6].n);
  chimneys(f, [[-418.5, 998, H - 0.7, H + 0.9, 0.8, 0.7], [-413, 996.8, H - 0.6, H + 0.8, 0.6, 0.6], [-408, 996.9, H - 0.6, H + 1, 1.5, 0.7], [-420.2, 1003, H - 0.6, H + 0.9, 0.7, 0.9], [-421.8, 1010, H - 0.6, H + 0.9, 0.7, 1.1]]);
  back(f, E, [2, 3, 4, 5, 6], [1, 3.9, 6.8], { frame: L.trim, bar: SASH });
}
