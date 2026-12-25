// The south side of the block Kanonen in Haga, along Haga Nygata from Skolgatan to Östra Skansgatan: two wooden houses, a plastered one and a landshövdingehus.
// Known from the city museum's programme: the wooden house on Skolgatan of 1854 with three floors, the one of 1858 beside it with two and an attic furnished
// towards the yard, both with plain boards; the plastered house of 1887, three floors, neo-Renaissance; the corner of 1892 with a domed corner tower and a rich front.
// Read off the programme's photo from Skolgatan: windows, openings under the eaves, ledge, shop windows and roof of the house of 1854, and the heights of its neighbours beside it.
// Its colours, awnings, brackets and steps follow the notes on a colour photo in docs/reference/browser-finds.md (H2). Read off the city's aerial photo: roofs, ridges, chimneys, the
// four little gables over Östra Skansgatan. Guesses: colours of the other three, the fronts of the two western houses in detail, the shape of the tower, ground floors, yards. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { counter, eaves, floors, gable, meet, SHOP, skin, under, walls, way } from './haga-dragonen.js';
import { back, low } from './linne-east.js';
import { edge, ledge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), plaster = (h) => paint(h, 'ochre');
const RED = sheet('#b0665a'), TILE = paint('#b07c62', 'tile'), LEAD = sheet('#55585c'), CHIM = brick('#a57a68'), STONE = paint('#a39c91', 'granite'), SASH = flat('#6b2f2b'), DARK = flat('#3a3836'), PIPE = flat('#c3b9ab'), GREEN = flat('#205852');
const V = ([x, z], y) => [x, y, z], O = [-525, 975], place = (x, z) => [x - O[0], z - O[1]], ringOf = (list) => list.map(([x, z]) => place(x, z));
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Flat piece of roof seen from above, any convex outline. */
export const slab = (f, hex, ...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(hex, q[0], q[i], q[i + 1], [0, 1, 0]); };
/** Upright piece of wall, any convex outline. */
export const upright = (f, hex, n, ...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(hex, q[0], q[i], q[i + 1], [n[0], 0, n[1]]); };

// Every plan runs with the house on its left, from the north end of its western wall.
const OLD = ringOf([[-509.9, 960.8], [-511.1, 976], [-500.7, 976.8], [-499.4, 961.6]]);
const YOUNG = ringOf([[-530.2, 965.8], [-530.9, 974.4], [-511.1, 976], [-510.4, 967.4]]);
const PLASTER = ringOf([[-544.5, 963.6], [-545.3, 973.2], [-530.9, 974.4], [-530.1, 963.6], [-534.9, 963.3], [-535.1, 964.6]]);
const TOWER = ringOf([[-558.4, 956.7], [-559.5, 970.6], [-558.3, 972.2], [-545.3, 973.2], [-544.6, 964.7], [-550.3, 964.2], [-549.7, 957.4]]);

export default [
  { name: 'Haga Nygata, north side from Skolgatan to Östra Skansgatan', at: [-505, 969], also: [[-521, 971], [-538, 969], [-554, 969]], origin: O, heading: 0, door: place(-525, 977.5), build: (p, f, drop) => { old(p, f, drop); young(p, f, drop); plastered(p, f, drop); tower(p, f, drop); },
    shops: [counter(round(OLD)[1], [4.1, 6.4], 8.9, 3.1, 10.1, true), counter(round(YOUNG)[1], [6.1, 10.8], 8.45, 2.85, 7.9), ((e) => { const ts = spread(0.5, e.len - 0.5, 6); return counter(e, [ts[1], ts[3]], ts[2], 3.05, 10.8); })(round(PLASTER)[1])] },
];

/** Stone foot along a front, in pieces that follow the ground, open at its doors. */
export function foot(p, F, hex = STONE, high = 0.4) {
  let from = 0;
  for (const [t, w] of [...(F.gaps ?? [])].sort((a, b) => a[0] - b[0]).concat([[F.e.len, 0]])) {
    const to = t - w / 2, n = Math.max(1, Math.round((to - from) / 3)), l = (to - from) / n;
    if (l > 0.15) for (let i = 0; i < n; i++) { const m = from + (i + 0.5) * l, g = p.ground(...at(F.e, m)); F.block(m, l, g - 1, g + high, 0.07, hex); }
    from = t + w / 2;
  }
}
/** Window of a wooden house: flat surround, a slab over it. */
const pane = (F, t, y, w, h, trim, bar, hood = true) => { F.window(t, y, w, h, { frame: trim, bar, bars: [1, h > 1.7 ? 2 : 1], fw: 0.12, out: 0.05, depth: 0.1, lit: 0.42 }); if (hood) F.hood(t, y + h + 0.13, w + 0.45, trim); };
/** Shop window from knee height to `top`, higher where the ground rises. */
const shop = (p, F, t, w, top, trim, bar, hood = true) => { const y = low(p, F.e, t, 0.55); F.window(t, y, w, top - y, { frame: trim, bar, bars: [w > 1.4 ? 1 : 0, 0], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.85 }); if (hood) F.hood(t, top + 0.16, w + 0.5, trim); };

/* ---------- the corner of Skolgatan, 1854 ---------- */
function old(p, f, drop) {
  const L = { band: 4.1, eave: 10.1, boards: flat('#dcd6c5'), trim: flat('#e6e1d2'), clay: flat('#dcd6c5'), party: [0, 3], streets: [] }, SHADE = flat('#b3ac99'), H = 13.2, y = L.eave;
  const E = round(OLD), [, south, east, north] = E;
  walls(p, f, E, drop, L);
  const tops = [[1.35, 3.8, 6.25, 8.7], [1.45, 2.95, 4.9, 6.9, 8.8, 10.7, 12.5, 14.1]];
  [south, east].forEach((e, k) => {
    const F = front(f, e); F.trim = L.trim;
    for (const t of tops[k]) { pane(F, t, 4.55, 1.05, 2.05, L.trim, SASH); pane(F, t, 7.65, 1.05, 1.5, L.trim, DARK, false); }
    // Small openings to the attic between the brackets, right under the eaves.
    for (const t of tops[k]) F.window(t, 9.44, 0.42, 0.36, { frame: L.trim, bar: DARK, bars: [0, 0], fw: 0.05, out: 0.03, depth: 0.05, lit: 0 });
    if (k) { shop(p, F, 1.65, 1.6, 3.1, L.trim, DARK); shop(p, F, 4.6, 1.5, 3.1, L.trim, DARK); way(p, F, 6.75, 1.15, 2.9); for (const t of [8.8, 10.7, 12.5, 14.1]) shop(p, F, t, 1.05, 3.1, L.trim, SASH); }
    else { for (const t of [1.6, 4.1, 6.4]) shop(p, F, t, 1.55, 3.1, L.trim, DARK, false); way(p, F, 8.9, 1.15, 2.9); awning(f, at(e, 2.85), e.n, 4.3, 2.75, 3.45, 1.4, GREEN); awning(f, at(e, 6.4), e.n, 1.9, 2.95, 3.45, 0.5, GREEN); }
    F.strips(0.21, 0.045, 0.3, 3.95, SHADE); F.strips(0.21, 0.045, 4.4, 9.28, SHADE); ledge(f, e, 9.28, 9.38, 0.1, L.trim);
    [0, ...tops[k], e.len].forEach((t, i, all) => { if (i) F.block(i === 1 ? 0.15 : i === all.length - 1 ? e.len - 0.15 : (all[i - 1] + t) / 2, 0.1, y - 0.44, y - 0.15, 0.52, L.trim); });
    ledge(f, e, 4.02, 4.34, 0.24, L.trim); foot(p, F); F.drain(k ? 14.95 : 0.25, -drop, y - 0.3, PIPE, 0.14);
  });
  const R1 = place(-505.8, 971.9), R0 = mid(north.a, north.b), [[w0, w1], [, s1], [, e1]] = eaves(f, E, [0, 1, 2], y, 0.7, L.trim, 0);
  slab(f, TILE, V(w0, y), V(w1, y), V(R1, H), V(R0, H)); slab(f, TILE, V(w1, y), V(s1, y), V(R1, H)); slab(f, TILE, V(s1, y), V(e1, y), V(R0, H), V(R1, H));
  gable(f, L.boards, e1, w0, y, R0, H, north.n, [east.b, e1], [E[0].a, w0]);
  f.chimney(...place(-505.6, 970.3), H - 0.6, H + 1.5, 1.3, 0.8, CHIM); f.chimney(...place(-505, 965.6), H - 0.6, H + 1.2, 0.8, 0.8, CHIM);
  f.dormer(...place(-502.9, 968), ...east.n, y + 1.85, 0.9, 0.5, 1, DARK, DARK, { rise: 0, frame: DARK, bar: DARK, sill: 0.1, trim: 0.3, bars: [0, 0], lit: 0 });
}

/* ---------- the lower house beside it, 1858 ---------- */
function young(p, f, drop) {
  const L = { band: 3.7, eave: 7.9, boards: flat('#dccf9f'), trim: flat('#e8e0c6'), clay: flat('#dccf9f'), party: [0, 2, 3], streets: [1] }, SHADE = flat('#b3a77c'), H = 10.1, y = L.eave, rear = 8.6;
  const E = round(YOUNG), [west, south, east, north] = E, F = front(f, south); F.trim = L.trim;
  walls(p, f, E, drop, L);
  const axes = [1.4, 3.75, 6.1, 8.45, 10.8, 13.15, 15.5, 18.2];
  for (const t of axes) { pane(F, t, 4.15, 1.05, 1.75, L.trim, SASH); F.window(t, 6.85, 0.42, 0.34, { frame: L.trim, bar: DARK, bars: [0, 0], fw: 0.05, out: 0.03, depth: 0.05, lit: 0 }); }
  axes.forEach((t, i) => { if (i === 3) return way(p, F, t, 1.15, 2.7); if (i < 7) shop(p, F, t, i % 3 ? 1.2 : 1.6, 2.85, L.trim, SASH); });
  // The gate to the yard under the seam of the two houses, with boarded leaves.
  const g = p.ground(...at(south, 18.2)); F.window(18.2, g + 0.05, 2.3, 2.75 - g, { frame: L.trim, glass: paint('#5b4a3a', 'wood'), bar: DARK, bars: [1, 1], fw: 0.16, out: 0.06, depth: 0.15, door: true, planks: true }); (F.gaps ??= []).push([18.2, 2.6]);
  F.strips(0.21, 0.045, 0.3, 3.55, SHADE); F.strips(0.21, 0.045, 3.95, y - 0.65, SHADE); foot(p, F); F.drain(0.3, -drop, y - 0.3, PIPE, 0.14);
  const [[o0, o1]] = eaves(f, E, [1], y, 0.6, L.trim), n0 = off(north.b, north.n, 0.4), n1 = off(north.a, north.n, 0.4), r0 = place(-530.6, 970), r1 = place(-510.8, 971.6), front0 = y + (H - y) * 0.12;
  slab(f, TILE, V(o0, y), V(o1, y), V(r1, H), V(r0, H)); slab(f, TILE, V(n1, rear), V(n0, rear), V(r0, H), V(r1, H));
  upright(f, L.boards, north.n, V(north.a, y), V(north.b, y), V(north.b, rear), V(north.a, rear)); under(f, L.trim, rear, n1, north.a, north.b, n0);
  for (const [w, o, e] of [[south.a, o0, west], [south.b, o1, east]]) upright(f, L.boards, e.n, V(w, y - 0.17), V(o, y - 0.17), V(o, y), V(w, front0));
  for (const [w, o, e] of [[north.b, n0, west], [north.a, n1, east]]) upright(f, L.boards, e.n, V(w, rear), V(o, rear), V(w, rear + 0.15));
  back(f, E, [3], [1.1, 4.2], { frame: L.trim, bar: SASH }); f.row(north, 7, 6.85, 0.9, 1.1, { frame: L.trim, bar: SASH, fw: 0.06, out: 0.02, bars: [1, 0], lit: 0.4, depth: 0 });
  for (const [x, z, w] of [[-526.3, 970.2, 0.8], [-520.4, 970.7, 0.6], [-516.4, 971.1, 0.9]]) f.chimney(...place(x, z), H - 0.6, H + 1.1, w, 0.7, CHIM);
}

/* ---------- the plastered house, 1887 ---------- */
function plastered(p, f, drop) {
  const WALL = plaster('#ddd5c4'), TRIM = plaster('#e9e3d6'), JOINT = flat('#b5ac99'), FOOT = plaster('#bab2a5'), y = 10.8, H = 13.9, BAND = 4;
  const E = round(PLASTER), [west, south, east, end, side, north] = E, F = front(f, south); F.trim = TRIM;
  f.walls(PLASTER, -drop, y, WALL);
  const axes = spread(0.5, south.len - 0.5, 6), o = { frame: TRIM, bar: SASH, bars: [1, 2], fw: 0.14, out: 0.07, depth: 0.18, lit: 0.42 };
  axes.forEach((t, i) => {
    if (i === 2) way(p, F, t, 1.4, 3); else { const s = low(p, south, t, 0.75); F.window(t, s, 1.3, 3.05 - s, { ...o, arch: 0.2, bars: [1, 1], lit: 0.8 }); }
    F.window(t, 4.95, 1.1, 2.1, o); F.hood(t, 7.24, 1.75, TRIM, i % 2 ? 'arc' : 'tri', 0.42); F.block(t, 1.5, 4.6, 4.8, 0.14, TRIM); F.block(t, 1.2, 4.3, 4.55, 0.05, TRIM);
    F.window(t, 8.35, 1.1, 1.65, { ...o, bars: [1, 1] }); F.hood(t, 10.12, 1.45, TRIM); F.block(t, 1.4, 8.08, 8.22, 0.12, TRIM);
  });
  F.lines([1.15, 1.6, 2.05, 2.5, 2.95, 3.4], 0.05, JOINT); foot(p, F, FOOT, 0.6);
  ledge(f, south, BAND - 0.22, BAND + 0.12, 0.22, TRIM); ledge(f, south, 7.86, 8.02, 0.1, TRIM); F.corners([0.35, south.len - 0.35], BAND + 0.2, y - 0.5, 0.6, TRIM); F.drain(0.15, -drop, y - 0.3, PIPE, 0.2);
  const [[s0, s1]] = eaves(f, E, [1], y, 0.5, TRIM, 0.6), r0 = place(-544.9, 968.8), r1 = place(-530.5, 969.2), n0 = off(north.b, north.n, 0.3), I = meet(side, north, 0.3), w0 = off(side.a, side.n, 0.3), top = end.a;
  // Saddle roof; the wing in the yard has one slope, up to the fire wall by the neighbour.
  slab(f, RED, V(s0, y), V(s1, y), V(r1, H), V(r0, H)); slab(f, RED, V(I, y), V(n0, y), V(r0, H), V(r1, H)); slab(f, RED, V(w0, y), V(I, y), V(r1, H), V(top, H));
  under(f, TRIM, y, I, north.a, north.b, n0); under(f, TRIM, y, w0, side.a, side.b, I);
  gable(f, WALL, n0, s0, y, r0, H, west.n, [south.a, s0]); upright(f, WALL, east.n, V(s1, y), V(top, y), V(top, H), V(r1, H)); upright(f, WALL, east.n, V(south.b, y - 0.17), V(s1, y - 0.17), V(s1, y), V(south.b, y)); upright(f, WALL, end.n, V(top, y), V(w0, y), V(top, H));
  const A = around(p, { x: place(-540, 0)[0], z: place(0, 964.1)[1], n: north.n }, 12); f.walls(A.ring(1.6), -drop, y + 0.7, WALL); A.stack([[1.85, y + 0.6], [1.85, y + 0.75], [0.05, y + 2]], RED);
  A.faces(1.6, 0.8, (e) => { for (const s of [2.9, 6.1, 9]) front(f, e).window(e.len / 2, s, 0.6, 1.3, { frame: TRIM, bar: SASH, bars: [0, 1], fw: 0.05, out: 0.02, depth: 0 }); });
  back(f, E, [3, 4], [1.2, 4.7, 8], { frame: TRIM, bar: SASH }); for (const t of [1.2, 8]) for (const s of [1.2, 4.7, 8]) front(f, north).window(t, s, 1.05, 1.65, { ...o, bars: [1, 1], fw: 0.06, out: 0.02, depth: 0 });
  for (const [x, z, w] of [[-543.2, 968.9, 0.9], [-539.6, 969.1, 0.9], [-535.8, 969.2, 0.7]]) f.chimney(...place(x, z), H - 0.6, H + 1.1, w, 0.7, CHIM);
}

/* ---------- the corner of Östra Skansgatan with its tower, 1892 ---------- */
function tower(p, f, drop) {
  const L = { band: 3.8, eave: 10.6, boards: flat('#cdc2a8'), shade: flat('#a1977f'), trim: flat('#e8e0cb'), clay: brick('#a5776a'), joint: flat('#8b6055'), party: [3, 6], streets: [0, 1, 2] }, H = 13.7, y = L.eave, S = [4.7, 7.95];
  const E = round(TOWER), [west, cut, south, party, yardN, yardE, north] = E;
  walls(p, f, E, drop, L);
  for (const e of [west, south]) {
    const F = front(f, e), axes = spread(e === south ? 1.5 : 0.4, e.len - (e === south ? 0.3 : 1.4), 5), pitch = axes[1] - axes[0]; F.trim = L.trim; floors(F, axes, S, L);
    for (const [i, t] of axes.entries()) {
      // Panels under the windows, gables over those of the first floor, pilasters between the axes.
      F.hood(t, S[0] + 1.94, 1.7, L.trim, 'tri', 0.4); for (const s of S) F.block(t, 1.15, s - 0.72, s - 0.32, 0.06, L.trim);
      if (i) F.block(t - pitch / 2, 0.24, L.band + 0.25, y - 0.65, 0.07, L.trim);
      if (i === 2) { way(p, F, t, 1.2, 2.8); continue; } const wide = e === south ? 1.6 : 1.25, s = low(p, e, t, 0.55); F.window(t, s, wide, 3 - s, SHOP(L.clay, wide));
    }
    ledge(f, e, 7.02, 7.16, 0.1, L.trim); skin(p, f, F, L); F.drain(e === south ? e.len - 0.3 : 0.3, -drop, y - 0.3, PIPE, 0.14);
  }
  for (const t of [2.65, 4.95]) awning(f, at(south, t), south.n, 2, 2.75, 3.4, 1.2, flat('#6d2f33'));
  const C = front(f, cut); C.trim = L.trim; way(p, C, cut.len / 2, 1.15, 2.7); skin(p, f, C, L);
  const K = place(-555, 968.5), R0 = mid(north.a, north.b), R2 = mid(party.a, party.b), [[w0, w1], [, c1], [, s1]] = eaves(f, E, L.streets, y, 0.6, L.trim, 0.65), n = off(yardN.a, yardN.n, 0.4), I = meet(yardN, yardE, 0.4), e = off(yardE.b, yardE.n, 0.4);
  slab(f, RED, V(w0, y), V(w1, y), V(K, H), V(R0, H)); slab(f, RED, V(w1, y), V(c1, y), V(K, H)); slab(f, RED, V(c1, y), V(s1, y), V(R2, H), V(K, H));
  slab(f, RED, V(n, y), V(I, y), V(K, H), V(R2, H)); slab(f, RED, V(I, y), V(e, y), V(R0, H), V(K, H)); under(f, L.trim, y, n, yardN.a, yardN.b, I); under(f, L.trim, y, I, yardE.a, yardE.b, e);
  gable(f, L.boards, s1, n, y, R2, H, party.n, [south.b, s1]); gable(f, L.boards, e, w0, y, R0, H, north.n, [west.a, w0]);
  // Eight-sided corner tower from the first floor up, on a flaring foot, under a dome.
  const q = off(at(cut, cut.len / 2), cut.n, -0.5), A = around(p, { x: q[0], z: q[1], n: cut.n }, 8), r = 1.6;
  A.stack([[0.7, 3.1], [r, L.band + 0.15]], L.trim); f.walls(A.ring(r), L.band + 0.15, 11.5, L.boards);
  for (const [y0, y1, d] of [[L.band + 0.15, L.band + 0.4, 0.1], [7.02, 7.16, 0.08], [10, 10.15, 0.06], [11.2, 11.5, 0.22]]) p.prism(A.ring(r + d), y0, y1, L.trim, L.trim);
  A.faces(r, 0.3, (g) => { const G = front(f, g); for (const s of S) { G.window(g.len / 2, s, 0.72, 1.8, { frame: L.trim, bar: SASH, bars: [0, 1], fw: 0.1, out: 0.04, depth: 0.1, lit: 0.42 }); G.block(g.len / 2, 0.8, s - 0.72, s - 0.32, 0.05, L.trim); } G.block(g.len / 2, 0.7, 10.35, 10.95, 0.05, L.trim); });
  A.stack([[r + 0.32, 11.5], [r + 0.3, 11.66], [r + 0.02, 11.8], [r - 0.02, 12.3], [1.38, 12.85], [1, 13.35], [0.5, 13.7], [0.2, 13.85], [0.17, 14.3], [0.03, 15.4]], LEAD);
  // Four little gables over the eaves on Östra Skansgatan.
  for (const t of spread(0.4, west.len - 1.4, 5).slice(0, 4)) f.dormer(...off(at(west, t), west.n, -0.05), ...west.n, y - 0.05, 1.5, 1.15, 1.7, L.trim, RED, { rise: 0.6, trim: 0.7, frame: L.trim, bar: SASH, bars: [1, 0], depth: 0.08 });
  back(f, E, [4, 5], [1.2, 4.7, 7.95], { frame: L.trim, bar: SASH });
  for (const [x, z, w] of [[-554.8, 967.3, 0.9], [-554.6, 962.6, 1.1], [-553, 959.5, 0.7]]) f.chimney(...place(x, z), H - 0.8, H + 1.1, w, 0.7, CHIM);
}
