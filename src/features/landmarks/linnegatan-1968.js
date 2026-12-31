// The big house of 1968 on Linnégatan, between Villa Ideborg and Djupedalsgatan: yellow brick (city museum's programme, volume 1, p. 220), three wings round a raised yard.
// Plan and eaves: the city's base map (metres over the sea, less 2). Six storeys of 2.7 m over a dark canopy; under it a floor of offices with one long row of windows, then the shops.
// The front to Linnégatan, the end wall to Djupedalsgatan and the eastern wing's front to the yard: photos from the street of 2024 and 2025, one camera fitted to the corners on the map.
// There windows between dark sheet (yellow on the eastern wing) take turns with pairs of balconies set half into the house; at the southern corner a restaurant of black iron and glass, two floors high.
// Roofs: the city's aerial photo of 2025: a sloping band of copper round dark felt over the western and northern wings, all of it yellow-beige over the eastern one, which stands 4.5 m higher;
// roof terraces cut into the bands, stair heads beside the ridge (docs/reference/linnegatan.md).
// Guesses: the walls to the hill, to the north and those of the western wing to the yard, the northern end of the front, the shops' windows, where the doors are, the slopes of the roofs.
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
const BRICK = paint('#a99666', 'brick'), COPPER = sheet('#9cc6b2'), FELT = flat('#62727e'), BEIGE = sheet('#c9bf98'), SCREEN = flat('#dad6ca'), SASH = flat('#4a3d36'), PALE = flat('#dcd7ca'), SHOP = flat('#3b3833'), FOOT = paint('#8d8781', 'granite'), VENT = flat('#b7bab8');
const TIN = flat('#4d4c47'), PATINA = flat('#566b62'), BLACK = flat('#232423'), WALNUT = flat('#5f554b'), OFFICE = paint('#a08c6c', 'brick'), CONCRETE = flat('#a7a296'), PLASTER = flat('#c4beb0');
/** The two fronts with balconies: sheet under and between the windows, their frames, the strips beside them, the balconies' fronts. */
const GREEN = { sheet: TIN, sash: flat('#4b3430'), strip: PATINA, front: flat('#929c89'), fin: flat('#3c5246') }, YELLOW = { sheet: flat('#c4a94e'), sash: flat('#a8925a'), strip: flat('#6d5444'), front: flat('#aaa79c'), fin: flat('#bdb7a9') };
const O = [-840, 1300], L = (x, z) => [x - O[0], z - O[1]], M = (a, b) => edge(L(...a), L(...b));
const LOW = 30.8, HIGH = 35.3, FLOOR = 2.7, CANOPY = 11.9, UPPER = 14.25;
/** Pairs of balconies: where each begins, counted from the southern end of the front, and how wide it is, how far in the wall behind it stands and how far out its front. */
const PAIRS = [3.7, 19.9, 35.8, 51.9], PAIR = 8.7, INSIDE = 1.2, OUT = 0.8;
/** Where the restaurant begins on STREET. */
const BLACK_FROM = 48.6;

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
  const o = { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.045, out: 0.015, depth: 0.12, lit: 0.42 }, white = { ...o, frame: PALE, bar: PALE, bars: [0, 0], fw: 0.08 }, ground = (e, t, d = 0.5) => p.ground(...at(e, t, d));
  // The eastern wing's doors face the hill, each at its stairs: [wall, distance].
  const hill = HIGHS.slice(6, 23).filter((e) => e.len > 3), doors = EAST_STAIRS.map((t) => hill.map((e) => { const u = along(e, at(EYARD, t)), v = Math.min(e.len - 1.5, Math.max(1.5, u)); return [e, v, Math.abs(u - v)]; }).sort((a, b) => a[2] - b[2])[0]);
  // Walls and windows, storey by storey down from the eave, as long as the sill clears the ground.
  for (const [walls, eave] of [[LOWS, LOW], [HIGHS, HIGH]]) walls.forEach((e, i) => {
    if (e === LOWS[27]) return; // where the wings meet; the higher one's wall there, HIGHS[26], has no windows
    if (i === 2) { balconies(e, walls === LOWS ? GREEN : YELLOW, eave, walls === LOWS ? UPPER : null); ledge(f, e, eave - 0.16, eave + 0.02, 0.16, walls === LOWS ? PATINA : BEIGE); return; }
    const dark = walls === LOWS && i > 2 && i < 6, foot = dark ? UPPER : -drop, N = [e.n[0], 0, e.n[1]]; // the restaurant's walls are black below the canopy
    f.quad(i === 3 || i === 1 ? (walls === LOWS ? TIN : YELLOW.strip) : BRICK, V(e.a, foot), V(e.b, foot), V(e.b, eave), V(e.a, eave), N);
    if (dark) f.quad(BLACK, V(e.a, -drop), V(e.b, -drop), V(e.b, UPPER), V(e.a, UPPER), N);
    if (e.len < 3 || e === HIGHS[26]) return;
    const F = front(f, e), shops = walls === LOWS && (i < 6), n = Math.round(e.len / 2.85);
    if (i === 4) { for (let y = eave - 2; y > (shops ? UPPER : ground(e, 2) + 0.6); y -= FLOOR) F.window(2.05, y, 1.55, 1.6, white); ledge(f, e, eave - 0.16, eave + 0.02, 0.16, shops ? PATINA : BEIGE); return; }
    if (i === 5) { // the end walls: brick with a single row of windows, one above the other
      for (let y = eave - 2; y > (shops ? UPPER : ground(e, 5) + 0.6); y -= FLOOR) { F.window(5, y, shops ? 1.5 : 0.9, 1.62, { ...o, bars: [0, 0], ...(shops ? {} : { frame: PALE }) }); if (shops) F.block(5, 1.6, y - 1.02, y - 0.04, 0.03, PATINA); }
      if (shops) F.block(5.9, 0.12, UPPER, eave - 0.1, 0.06, PATINA);
      ledge(f, e, eave - 0.16, eave + 0.02, 0.16, shops ? PATINA : BEIGE); return;
    }
    for (const t of spread(0, e.len, n)) for (let y = eave - FLOOR + 0.85; y > Math.max(shops ? UPPER : -99, ground(e, t) + (doors.some(([w, u]) => w === e && Math.abs(u - t) < 2.2) ? 3 : 0.6)); y -= FLOOR) F.window(t, y, 1.55, 1.35, o);
    if (e === LOWS[0]) for (let y = eave - 2; y > UPPER; y -= FLOOR) balcony(e, GREEN, e.len - 3.4, e.len, y - 0.9, 0); // seen at the very end of the row
    ledge(f, e, eave - 0.16, eave + 0.02, 0.16, walls === LOWS ? PATINA : BEIGE);
    const k = Math.ceil(e.len / 4); if (!shops) for (let j = 0; j < k; j++) { const a = (e.len * j) / k, b = (e.len * (j + 1)) / k; F.block((a + b) / 2, b - a, -drop, Math.max(ground(e, a), ground(e, b)) + 0.25, 0.04, FOOT); }
  });
  roof(f, { eave: LOW, up: 2.5, ridge: 0.8, band: COPPER, top: FELT, other: LOWS[27], sides: [
    { walls: LOWS.slice(0, 5), main: STREET, deep: 2.4, terraces: [[6.5, 15.9], [24.2, 33], [40.5, 49.7], [57.9, 62.8]] }, { walls: LOWS.slice(5, 6), main: SOUTH, deep: 2.6 }, { walls: LOWS.slice(6, 23), main: YARD, deep: 2.9 },
    { walls: LOWS.slice(23, 27), main: NYARD, deep: 2.6, terraces: [[0.6, 7.6], [7.6, 14.6], [14.6, 21.6], [21.6, 28.6]] }, null, { walls: LOWS.slice(28), main: NORTH, deep: 2.4 }] });
  roof(f, { eave: HIGH, up: 2.5, ridge: 0.8, band: BEIGE, top: BEIGE, sides: [
    { walls: [HIGHS[26], ...HIGHS.slice(0, 5)], main: EYARD, deep: 2.7, terraces: [[5, 11.8], [21.6, 29], [38, 45.6], [54.7, 58.4]] }, { walls: HIGHS.slice(5, 6), main: ESOUTH, deep: 2.6 }, { walls: HIGHS.slice(6, 23), main: HILL, deep: 2.2 }, { walls: HIGHS.slice(23, 26), main: ENORTH, deep: 2.4 }] });
  // Stair heads between terrace and ridge, a white and a dark stack beside each.
  for (const [e, ts, eave, hex] of [[STREET, STAIRS, LOW, COPPER], [EYARD, EAST_STAIRS, HIGH, BEIGE]]) for (const t of ts) {
    const y = eave + 2.4, box = (t0, t1, d0, d1, top, h) => p.prism([at(e, t0, -d0), at(e, t0, -d1), at(e, t1, -d1), at(e, t1, -d0)], y, top, h, h);
    box(t - 1.15, t + 1.15, 3.6, 6.9, eave + 4.9, hex); box(t - 3.3, t - 2, 4.4, 5.7, eave + 4.4, VENT); if (e === STREET) box(t - 5, t - 3.9, 3.9, 5, eave + 4.1, VENT);
  }
  /** One balcony on wall `e` from `a` to `b`, its floor `y0` high and `inside` deep behind the wall. */
  function balcony(e, c, a, b, y0, inside) {
    const P = (t, y, d) => V(at(e, t, d), y), N = [e.n[0], 0, e.n[1]], S = [e.b[0] - e.a[0], 0, e.b[1] - e.a[1]], back = S.map((v) => -v), g = f.fine ?? f, mid = (a + b) / 2, rail = y0 + 1.02, l = a + 0.1, r = b - 0.1;
    p.prism([at(e, a, -inside), at(e, a, 0), at(e, l, OUT - 0.03), at(e, r, OUT - 0.03), at(e, b, 0), at(e, b, -inside)].reverse(), y0 - 0.18, y0, CONCRETE);
    f.quad(CONCRETE, P(a, y0 - 0.18, -inside), P(b, y0 - 0.18, -inside), P(r, y0 - 0.18, OUT - 0.03), P(l, y0 - 0.18, OUT - 0.03), [0, -1, 0]);
    // the front of sheets of glass in a frame, seen from both sides, and a rail over it
    for (const [q0, q1, n0] of [[[l, OUT], [r, OUT], N], [[l, 0], [l, OUT], back], [[r, 0], [r, OUT], S]]) for (const k of [1, -1]) f.quad(c.front, P(q0[0], y0 - 0.12, q0[1]), P(q1[0], y0 - 0.12, q1[1]), P(q1[0], rail - 0.12, q1[1]), P(q0[0], rail - 0.12, q0[1]), n0.map((u) => u * k));
    f.block(...at(e, mid, OUT - 0.03), ...e.n, r - l, rail - 0.03, rail + 0.02, 0.07, c.strip); f.quad(c.strip, P(l, rail - 0.03, OUT - 0.03), P(r, rail - 0.03, OUT - 0.03), P(r, rail + 0.02, OUT - 0.03), P(l, rail + 0.02, OUT - 0.03), N.map((v) => -v)); for (let k = 0, m = 8; k <= m; k++) { const q = at(e, l + ((r - l) * k) / m, OUT); g.block(...q, ...e.n, 0.04, y0 - 0.12, rail - 0.03, 0.05, c.strip); }
  }

  /** A front from `base` up (or from the ground): windows between sheet, and pairs of balconies. `e` runs towards the south. */
  function balconies(e, c, eave, base) {
    const F = front(f, e), P = (t, y, d) => V(at(e, t, d), y), N = [e.n[0], 0, e.n[1]], S = [e.b[0] - e.a[0], 0, e.b[1] - e.a[1]], back = S.map((v) => -v);
    const pairs = PAIRS.map((v) => [e.len - v - PAIR, e.len - v]).reverse(), sills = [];
    for (let y = eave - 2; base ? y > base : y - 0.9 > ground(e, e.len / 2); y -= FLOOR) sills.push(y);
    const foot = base ?? sills.at(-1) - 0.9;
    if (!base) f.quad(BRICK, P(0, -drop, 0), P(e.len, -drop, 0), P(e.len, foot, 0), P(0, foot, 0), N);
    let from = 0;
    for (const [a, b] of [...pairs, [e.len, e.len]]) {
      f.quad(c.sheet, P(from, foot, 0), P(a, foot, 0), P(a, eave, 0), P(from, eave, 0), N);
      const w = a - from, n = Math.max(1, Math.round(w / 3.4)); if (w > 1.5) { for (const y of sills) for (const t of spread(from, a, n)) F.window(t, y, w / n - 0.5, 1.62, { ...o, frame: c.sash, bar: c.sash, bars: [w / n > 2.6 ? 2 : 1, 0], fw: 0.07 }); for (const t of [from + 0.09, a - 0.09]) F.block(t, 0.14, foot, eave - 0.16, 0.07, c.strip); }
      from = b; if (a === b) continue;
      const mid = (a + b) / 2;
      f.quad(PLASTER, P(a, foot, -INSIDE), P(b, foot, -INSIDE), P(b, eave, -INSIDE), P(a, eave, -INSIDE), N); f.quad(PLASTER, P(a, eave, -INSIDE), P(b, eave, -INSIDE), P(b, eave, 0.02), P(a, eave, 0.02), [0, -1, 0]);
      for (const [t, d] of [[a, S], [b, back], [mid + 0.06, S], [mid - 0.06, back]]) f.quad(t === a || t === b ? PLASTER : c.fin, P(t, foot, -INSIDE), P(t, foot, 0), P(t, eave, 0), P(t, eave, -INSIDE), d);
      F.block(mid, 0.12, foot, eave, 0.01, c.fin);
      for (const y of sills) {
        const y0 = y - 0.9; balcony(e, c, a, b, y0, INSIDE);
        for (const [u, w] of [[(a + mid) / 2, 2.9], [(mid + b) / 2, 2.9]]) f.window(...at(e, u, -INSIDE), ...e.n, y0 + 0.1, w, 2.15, { ...o, frame: c.sash, bar: c.sash, bars: [2, 0], depth: 0 });
      }
    }
  }

  // Linnégatan: a dark canopy over the offices, a second one over shops and doors.
  const F = front(f, STREET), top = CANOPY - 0.45;
  for (const e of [LOWS[0], STREET, LOWS[4], SOUTH]) { const deep = e === SOUTH ? 2 : 1.2; ledge(f, e, UPPER - 0.2, UPPER, deep, BLACK); ledge(f, e, UPPER, UPPER + 0.04, deep + 0.03, PATINA); }
  for (const [y0, y1, o, hex] of [[UPPER - 0.2, UPPER, 0, BLACK], [UPPER, UPPER + 0.04, 0.03, PATINA]]) { // and round the corner
    const ring = [at(SOUTH, 0, 0), at(SOUTH, 0, 2 + o), at(SOUTH, -1.2 - o, 2 + o), at(SOUTH, -1.2 - o, 0)]; p.prism(ring, y0, y1, hex); f.quad(hex, ...ring.map((q) => V(q, y0)), [0, -1, 0]);
  }
  const patch = (e, hex, t0, t1, y0, y1, d = 0) => f.quad(hex, V(at(e, t0, d), y0), V(at(e, t1, d), y0), V(at(e, t1, d), y1), V(at(e, t0, d), y1), [e.n[0], 0, e.n[1]]);
  { const n = 30, to = BLACK_FROM; patch(STREET, OFFICE, 0, to, CANOPY, UPPER); patch(STREET, WALNUT, 0, to, -drop, CANOPY); for (const t of spread(0, to, n)) F.window(t, 12.75, to / n - 0.16, 1.15, { ...o, bars: [0, 0], fw: 0.05 });
    f.block(...at(STREET, to / 2), ...STREET.n, to, CANOPY - 0.2, CANOPY, 0.9, SHOP); }
  // The restaurant round the corner.
  for (const [e, t0, t1] of [[STREET, BLACK_FROM, STREET.len], [LOWS[4], 0, LOWS[4].len], [SOUTH, 0, 8.6]]) {
    const G = front(f, e), n = Math.max(1, Math.round((t1 - t0) / 2.9)), w = (t1 - t0) / n; if (e === STREET) patch(e, BLACK, t0, t1, -drop, UPPER);
    for (let i = 0; i < n; i++) { const t = t0 + w * (i + 0.5), y = Math.max(ground(e, t - w / 2), ground(e, t + w / 2)) + 0.3; G.window(t, 12.35, w - 0.3, 1.5, { ...o, frame: BLACK, bar: BLACK, bars: [1, 0], lit: 0.9 }); if (e !== STREET && 11.4 - y > 0.9) G.window(t, y, w - 0.3, 11.4 - y, { ...o, frame: BLACK, bar: BLACK, bars: [1, 0], lit: 0.9 }); }
    { const to = e === SOUTH ? e.len : t1; G.block((t0 + to) / 2, to - t0, 11.55, 12.15, 0.1, BLACK); }
  }
  for (const t of SHOPS) { for (const s of [-GLASS, GLASS]) { const y = ground(STREET, t + s) + 0.4; F.window(t + s, y, 2.4, HEAD - y, { frame: SHOP, bar: SHOP, bars: [1, 0], fw: 0.09, out: 0.02, depth: 0.12, lit: 0.9 }); } door(p, F, t, 1.1, HEAD, { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.08 }); }
  { const t = 64.9, y = Math.max(ground(STREET, t - 2.1), ground(STREET, t + 2.1)) + 0.3; F.window(t, y, 4.2, 11.4 - y, { ...o, frame: BLACK, bar: BLACK, bars: [2, 0], lit: 0.9 }); }
  for (const t of STAIRS) door(p, F, t, 1.5, Math.min(top, ground(STREET, t) + 3), { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.12 });
  // The doors of the eastern wing, each under a small roof of its own.
  for (const [e, u] of doors) { const g = ground(e, u); door(p, front(f, e), u, 1.5, g + 2.3, { frame: SHOP, glass: SHOP, bar: SHOP, fw: 0.1 }); f.block(...at(e, u), ...e.n, 2.6, g + 2.55, g + 2.75, 1.1, BEIGE); }
}
const along = (e, q) => ((q[0] - e.a[0]) * (e.b[0] - e.a[0]) + (q[1] - e.a[1]) * (e.b[1] - e.a[1])) / e.len;

/** A steep band `up` metres high round a nearly flat roof. Each side: its walls with their bays, the line they stand on, how `deep` the band is and the `terraces` [from, to] cut out of it along that line. null = the side against the `other` wing, its wall. */
function roof(f, { eave, up, ridge, band, top, sides, other }) {
  const n = sides.length, y1 = eave + up, IN = ({ main, deep }) => edge(at(main, 0, -deep), at(main, main.len, -deep)), inner = sides.map((s) => s && IN(s));
  // Corners where the band meets the flat part; beside the other wing they lie on its wall.
  const corner = (i) => { const s = sides[i], q = sides[(i + 1) % n]; if (s && q) return cross(s.main, s.deep, q.main, q.deep); const w = s ?? q; return cross(w.main, w.deep, other, 0); };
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
