// The big house of 1968 on Linnégatan, between Villa Ideborg and Djupedalsgatan: yellow brick (city museum's programme, volume 1, p. 220), three wings round a raised yard.
// Plan and eaves: the city's base map (metres over the sea, less 2). From the shops' canopy to the eave are seven storeys of 2.7 m.
// Roofs: the city's aerial photo of 2025: a sloping band of copper round dark felt over the western and northern wings, all of it yellow-beige over the eastern one, which stands 4.5 m higher;
// roof terraces cut into the bands, stair heads beside the ridge (docs/reference/linnegatan.md).
// Guesses: size, spacing and colour of the windows, the shop fronts, where the doors are, the slopes of the roofs, that no wall has a balcony.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { slab } from './haga-kanonen.js';
import { door } from './linne-east.js';
import { edge, ledge } from './linne-row.js';
import { cross } from './linnegatan-64.js';
import { row } from '../../yards/linnegatan-west-gardens.js';

const sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0), V = ([x, z], y) => [x, y, z];
const BRICK = paint('#a99666', 'brick'), COPPER = sheet('#9cc6b2'), FELT = flat('#62727e'), BEIGE = sheet('#c9bf98'), SCREEN = flat('#dad6ca'), SASH = flat('#4a3d36'), SHOP = flat('#3b3833'), FOOT = paint('#8d8781', 'granite'), VENT = flat('#b7bab8');
const O = [-840, 1300], L = (x, z) => [x - O[0], z - O[1]], M = (a, b) => edge(L(...a), L(...b));
const LOW = 30.8, HIGH = 35.3, FLOOR = 2.7, CANOPY = 11.9;

// Walls from left to right as seen from outside. The western and northern wings, from the north-west corner down Linnégatan and back through the yard; then the eastern one, from the yard round to the hill.
const A = [[-877.8, 1268], [-876.6, 1274.2], [-877.4, 1274.3], [-863.8, 1340.3], [-863, 1340.1], [-862.2, 1344.1], [-850, 1341.5], [-851.6, 1333.7], [-850.8, 1333.6], [-852.2, 1327], [-853, 1327.2], [-855, 1317.5], [-854.2, 1317.4], [-855.5, 1310.8], [-856.3, 1310.9],
  [-858.3, 1301.2], [-857.5, 1301], [-858.9, 1294.5], [-859.7, 1294.6], [-861.7, 1284.8], [-860.9, 1284.7], [-862.2, 1278.2], [-863, 1278.4], [-864.1, 1273.3], [-859.7, 1272.4], [-859.5, 1273], [-829.6, 1266.9], [-826.8, 1265.4], [-827.4, 1259.6], [-827.8, 1257.6], [-832.3, 1258.6], [-832.6, 1256.9], [-869.9, 1264.6], [-869.6, 1266.3]].map((q) => L(...q));
const B = [[-826.8, 1265.4], [-826.3, 1267.9], [-827.1, 1268.1], [-814.4, 1330.1], [-813.5, 1329.9], [-812.7, 1333.9], [-800.7, 1331.4], [-802.4, 1323.5], [-801.5, 1323.3], [-802.9, 1316.8], [-803.7, 1317], [-805.7, 1307.3], [-804.9, 1307.1], [-806.2, 1300.6], [-807, 1300.8],
  [-809, 1290.9], [-808.2, 1290.8], [-809.6, 1284.2], [-810.4, 1284.4], [-812.4, 1274.7], [-811.5, 1274.5], [-812.9, 1268], [-813.7, 1268.2], [-816.2, 1256.1], [-821.2, 1257.1], [-821, 1258.3], [-827.4, 1259.6]].map((q) => L(...q));
const wallsOf = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const LOWS = wallsOf(A), HIGHS = wallsOf(B);
// The long lines the bays stand on: towards Linnégatan, the southern end, the two sides of the yard, the north; and the eastern wing's four.
const STREET = M([-877.4, 1274.3], [-863.8, 1340.3]), SOUTH = M([-862.2, 1344.1], [-850, 1341.5]), YARD = M([-850.8, 1333.6], [-862.2, 1278.2]), NYARD = M([-859.5, 1273], [-829.6, 1266.9]), NORTH = M([-832.6, 1256.9], [-869.9, 1264.6]);
const EYARD = M([-827.1, 1268.1], [-814.4, 1330.1]), ESOUTH = M([-812.7, 1333.9], [-800.7, 1331.4]), HILL = M([-801.5, 1323.3], [-812.9, 1268]), ENORTH = M([-816.2, 1256.1], [-827.2, 1258.3]);
// Stairs of the two long wings (distance along STREET and EYARD), and the shops between those of the western one: the middle of each, its two windows GLASS from there.
const STAIRS = [3.8, 20.5, 37.4, 54.3], EAST_STAIRS = [2.6, 17, 33.9, 50.6], SHOPS = [8.3, 16, 25, 32.9, 41.9, 49.8, 58.8], GLASS = 2.35, HEAD = 10.9;

// Before the house: a planted bed (solid, so that no bicycles are parked in it), and the hedges of the cafés' two places towards the street and between them (their tables: src/yards/linnegatan-cafes.js).
const hedge = (a, b, h, wide, kind) => row(L(...a), L(...b), { kind, h, wide });
const BED = [[-880.5, 1294], [-875.9, 1293.1], [-875.4, 1300.8], [-879.2, 1301.6]].map((q) => L(...q));
const HEDGES = [hedge([-874.6, 1323], [-872.3, 1334.2], 1.1, 0.9), hedge([-874.4, 1321.9], [-869.8, 1321], 1.4, 0.9), hedge([-870.3, 1339.2], [-868.8, 1346], 1, 0.9), hedge([-870, 1337.9], [-866.6, 1337.2], 1.4, 0.8),
  hedge([-879.8, 1294.2], [-878.4, 1301], 0.5, 1.8, 'shrubs'), hedge([-877.5, 1294], [-876.4, 1300.6], 0.8, 1.6, 'shrubs')];

export default [{ name: 'Linnégatan, the house of 1968', at: [-820, 1285], origin: O, heading: 0, sea: 2, door: at(STREET, STAIRS[1], 0.6), fine: true, build, open: true, unplanted: true, solids: [A, B, BED], hedges: HEDGES, shops: SHOPS.map((t) => counter(STREET, [t - GLASS, t + GLASS], t, HEAD, LOW)) }];

function build(p, f, drop) {
  const o = { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.045, out: 0.015, depth: 0.12, lit: 0.42 }, ground = (e, t, d = 0.5) => p.ground(...at(e, t, d));
  // The eastern wing's doors face the hill, each at its stairs: [wall, distance].
  const hill = HIGHS.slice(6, 23).filter((e) => e.len > 3), doors = EAST_STAIRS.map((t) => hill.map((e) => { const u = along(e, at(EYARD, t)), v = Math.min(e.len - 1.5, Math.max(1.5, u)); return [e, v, Math.abs(u - v)]; }).sort((a, b) => a[2] - b[2])[0]);
  // Walls and windows, storey by storey down from the eave, as long as the sill clears the ground.
  for (const [walls, eave] of [[LOWS, LOW], [HIGHS, HIGH]]) walls.forEach((e, i) => {
    if (e === LOWS[27]) return; // where the wings meet; the higher one's wall there, HIGHS[26], has no windows
    f.quad(BRICK, V(e.a, -drop), V(e.b, -drop), V(e.b, eave), V(e.a, eave), [e.n[0], 0, e.n[1]]);
    if (e.len < 3 || e === HIGHS[26]) return;
    const F = front(f, e), shops = walls === LOWS && (i < 6), n = Math.round(e.len / 2.85);
    for (const t of spread(0, e.len, n)) for (let y = eave - FLOOR + 0.85; y > Math.max(shops ? CANOPY : -99, ground(e, t) + (doors.some(([w, u]) => w === e && Math.abs(u - t) < 2.2) ? 3 : 0.6)); y -= FLOOR) F.window(t, y, 1.55, 1.35, o);
    ledge(f, e, eave - 0.16, eave + 0.02, 0.16, walls === LOWS ? COPPER : BEIGE);
    const k = Math.ceil(e.len / 4); if (!shops) for (let j = 0; j < k; j++) { const a = (e.len * j) / k, b = (e.len * (j + 1)) / k; F.block((a + b) / 2, b - a, -drop, Math.max(ground(e, a), ground(e, b)) + 0.25, 0.04, FOOT); }
  });
  roof(f, { eave: LOW, up: 2.5, ridge: 0.8, band: COPPER, top: FELT, sides: [
    { walls: LOWS.slice(0, 5), main: STREET, deep: 2.4, terraces: [[6.5, 15.9], [24.2, 33], [40.5, 49.7], [57.9, 62.8]] }, { walls: LOWS.slice(5, 6), main: SOUTH, deep: 2.6 }, { walls: LOWS.slice(6, 23), main: YARD, deep: 2.9 },
    { walls: LOWS.slice(23, 27), main: NYARD, deep: 2.6, terraces: [[0.6, 7.6], [7.6, 14.6], [14.6, 21.6], [21.6, 28.6]] }, null, { walls: LOWS.slice(28), main: NORTH, deep: 2.4 }] });
  roof(f, { eave: HIGH, up: 2.5, ridge: 0.8, band: BEIGE, top: BEIGE, sides: [
    { walls: [HIGHS[26], ...HIGHS.slice(0, 5)], main: EYARD, deep: 2.7, terraces: [[5, 11.8], [21.6, 29], [38, 45.6], [54.7, 58.4]] }, { walls: HIGHS.slice(5, 6), main: ESOUTH, deep: 2.6 }, { walls: HIGHS.slice(6, 23), main: HILL, deep: 2.2 }, { walls: HIGHS.slice(23, 26), main: ENORTH, deep: 2.4 }] });
  // Stair heads between terrace and ridge, a white and a dark stack beside each.
  for (const [e, ts, eave, hex] of [[STREET, STAIRS, LOW, COPPER], [EYARD, EAST_STAIRS, HIGH, BEIGE]]) for (const t of ts) {
    const y = eave + 2.4, box = (t0, t1, d0, d1, top, h) => p.prism([at(e, t0, -d0), at(e, t0, -d1), at(e, t1, -d1), at(e, t1, -d0)], y, top, h, h);
    box(t - 1.15, t + 1.15, 3.6, 6.9, eave + 4.9, hex); box(t - 3.3, t - 2, 4.4, 5.7, eave + 4.4, VENT); if (e === STREET) box(t - 5, t - 3.9, 3.9, 5, eave + 4.1, VENT);
  }
  // Linnégatan: a canopy of copper over shops and doors.
  const F = front(f, STREET), top = CANOPY - 0.45;
  for (const e of [LOWS[0], STREET, SOUTH]) ledge(f, e, ...(e === SOUTH ? [14.25, 14.47, 2] : [CANOPY - 0.22, CANOPY, 1.1]), COPPER); // the southern one lies a storey higher in the base map
  for (const t of SHOPS) { for (const s of [-GLASS, GLASS]) { const y = ground(STREET, t + s) + 0.4; F.window(t + s, y, 2.4, HEAD - y, { frame: SHOP, bar: SHOP, bars: [1, 0], fw: 0.09, out: 0.02, depth: 0.12, lit: 0.9 }); } door(p, F, t, 1.1, HEAD, { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.08 }); }
  for (const t of STAIRS) door(p, F, t, 1.5, Math.min(top, ground(STREET, t) + 3), { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.12 });
  // The doors of the eastern wing, each under a small roof of its own.
  for (const [e, u] of doors) { const g = ground(e, u); door(p, front(f, e), u, 1.5, g + 2.3, { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.1 }); f.block(...at(e, u), ...e.n, 2.6, g + 2.55, g + 2.75, 1.1, BEIGE); }
}
const along = (e, q) => ((q[0] - e.a[0]) * (e.b[0] - e.a[0]) + (q[1] - e.a[1]) * (e.b[1] - e.a[1])) / e.len;

/** A steep band `up` metres high round a nearly flat roof. Each side: its walls with their bays, the line they stand on, how `deep` the band is and the `terraces` [from, to] cut out of it along that line. null = the side against the other wing. */
function roof(f, { eave, up, ridge, band, top, sides }) {
  const n = sides.length, y1 = eave + up, IN = ({ main, deep }) => edge(at(main, 0, -deep), at(main, main.len, -deep)), inner = sides.map((s) => s && IN(s));
  // Corners where the band meets the flat part; beside the other wing they lie on its wall.
  const corner = (i) => { const s = sides[i], q = sides[(i + 1) % n]; if (s && q) return cross(s.main, s.deep, q.main, q.deep); const [w, end] = s ? [s, s.walls.at(-1).b] : [q, q.walls[0].a], e = IN(w); return at(e, along(e, end)); };
  const C = sides.map((_, i) => corner(i));
  sides.forEach((s, i) => {
    if (!s) return;
    const line = inner[i], a = along(line, C[(i + n - 1) % n]), b = along(line, C[i]), foot = (q) => at(line, Math.min(b, Math.max(a, along(line, q))));
    const N = [s.main.n[0], 0, s.main.n[1]], cuts = s.terraces ?? [];
    const slope = (e, t0, t1) => { // from the wall up to the line, with windows lying in it
      const P = at(e, t0), Q = at(e, t1), p1 = foot(P), q1 = foot(Q), long = t1 - t0; slab(f, band, V(P, eave), V(Q, eave), V(q1, y1), V(p1, y1));
      if (long < 3) return;
      const w = (t, k) => { const u = t / long, x = [0, 1].map((j) => (P[j] + (Q[j] - P[j]) * u) * (1 - k) + (p1[j] + (q1[j] - p1[j]) * u) * k); return x; }, m = Math.round(long / 2.85);
      for (const t of spread(0, long, m)) for (const [half, k0, k1, hex, l] of [[0.62, 0.22, 0.84, SCREEN, 0.05], [0.52, 0.27, 0.79, paint('#35444e', 'pane'), 0.08]]) slab(f, hex, ...[[t - half, k0], [t + half, k0], [t + half, k1], [t - half, k1]].map(([u, k]) => V(w(u, k), eave + up * k + l)));
    };
    const cheek = (q, dir) => { const g = foot(q), out = [dir * (s.main.b[0] - s.main.a[0]), 0, dir * (s.main.b[1] - s.main.a[1])]; f.tri(band, V(q, eave), V(g, eave), V(g, y1), out); }; // side of a bay or beside a terrace
    for (const e of s.walls) {
      if (e.n[0] * N[0] + e.n[1] * N[2] < 0.5) { const [q, dir] = outward(e.a, N) > outward(e.b, N) ? [e.a, 1] : [e.b, -1]; cheek(q, dir); continue; } // the step of a bay
      const u0 = along(s.main, e.a), mine = cuts.map(([c, d]) => [Math.max(0, c - u0), Math.min(e.len, d - u0)]).filter(([c, d]) => d - c > 1); let t = 0;
      for (const [c, d] of mine) {
        if (c - t > 0.05) slope(e, t, c);
        if (c > 0.05) cheek(at(e, c), 1);
        const back = edge(foot(at(e, c)), foot(at(e, d))), P = at(e, c), Q = at(e, d); f.quad(SCREEN, V(P, eave + 0.03), V(Q, eave + 0.03), V(back.b, eave + 0.03), V(back.a, eave + 0.03), [0, 1, 0]);
        f.quad(SCREEN, V(back.a, eave), V(back.b, eave), V(back.b, y1), V(back.a, y1), N); ledge(f, back, y1 - 0.02, y1 + 0.14, 0.35, band);
        for (const m of spread(0, back.len, Math.max(1, Math.round(back.len / 3)))) f.window(...at(back, m), ...back.n, eave + 0.1, 1.9, 2.1, { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.07, out: 0.02, depth: 0, lit: 0.42 });
        const rim = (q0, q1) => { const r = edge(q0, q1); f.block(...at(r, r.len / 2), ...r.n, r.len, eave, eave + 0.95, 0.1, band); f.block(...at(r, r.len / 2), -r.n[0], -r.n[1], r.len, eave, eave + 0.95, 0.02, band); }; rim(P, Q);
        const half = at(e, (c + d) / 2), g = foot(half), scr = edge(half, g); for (const z of [1, -1]) f.quad(SCREEN, V(half, eave), V(g, eave), V(g, eave + 1.9), V(half, eave + 0.95), [scr.n[0] * z, 0, scr.n[1] * z]);
        t = d; if (e.len - d > 0.05) cheek(at(e, d), -1);
      }
      if (e.len - t > 0.05) slope(e, t, e.len);
    }
  });
  // Where two sides meet in a corner of the yard, the bands run on to the shared corner of the flat part.
  sides.forEach((s, i) => {
    const next = sides[(i + 1) % n]; if (!s || !next) return;
    const q = s.walls.at(-1).b, on = (line) => at(line, along(line, q)), [l0, l1] = [inner[i], inner[(i + 1) % n]];
    if (along(l0, C[i]) > along(l0, q) + 0.05) for (const g of [on(l0), on(l1)]) f.tri(band, V(q, eave), V(g, y1), V(C[i], y1), [0, 1, 0]);
  });
  // The flat part climbs a little towards the ridge, which runs along the middle; the end sides are hipped.
  const mid = (a, b, k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], yr = y1 + ridge, T = (...q) => { for (let i = 1; i + 1 < q.length; i++) f.tri(top, q[0], q[i], q[i + 1], [0, 1, 0]); };
  if (n === 4) {
    const [s, e, nn, w] = C, half = Math.hypot(e[0] - s[0], e[1] - s[1]) / 2, m0 = mid(w, nn), m1 = mid(s, e), l = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]), r0 = mid(m0, m1, half / l), r1 = mid(m1, m0, half / l);
    T(V(w, y1), V(s, y1), V(r1, yr), V(r0, yr)); T(V(s, y1), V(e, y1), V(r1, yr)); T(V(e, y1), V(nn, y1), V(r0, yr), V(r1, yr)); T(V(nn, y1), V(w, y1), V(r0, yr));
  } else {
    const [sw, se, yc, ye, ne, nw] = C, m1 = mid(sw, se), r = mid(nw, yc), half = Math.hypot(se[0] - sw[0], se[1] - sw[1]) / 2, l = Math.hypot(m1[0] - r[0], m1[1] - r[1]), r1 = mid(m1, r, half / l), re = mid(ye, ne);
    T(V(nw, y1), V(sw, y1), V(r1, yr), V(r, yr)); T(V(sw, y1), V(se, y1), V(r1, yr)); T(V(se, y1), V(yc, y1), V(r, yr), V(r1, yr)); T(V(yc, y1), V(ye, y1), V(re, yr), V(r, yr)); T(V(ne, y1), V(nw, y1), V(r, yr), V(re, yr));
  }
}
const outward = (q, N) => q[0] * N[0] + q[1] * N[2];
