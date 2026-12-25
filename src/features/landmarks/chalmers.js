// Chalmers, after photographs in the city museum's book on the modern city: the entrance of 1961 with its assembly hall (a frame of
// pale concrete round a wall of glass), the students' union behind it with the brick front of 2001 towards the square with the white frame, and
// Kopparbunken, the high-voltage hall of 1954, a hexagon wrapped in copper with a rib up the middle of every side.
// Plans follow the map; floor heights and everything on the backs are guesses. Names and emblems are left out.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { LIT, edges, wall } from './facade.js';
import { hash01 } from '../../core/geo.js';

const BRICK = paint('#87604f', 'brick'), OLD_BRICK = paint('#7c4832', 'brick'), FRAME = paint('#aaaba8', 'step'), EDGE = paint('#8aa595', 'copper'), FELT = paint('#5c5f61', 'roofing'), SLATE = paint('#33363a', 'slate'), GLAZED = paint('#4b4e54', 'slate');
const IRON = paint('#24282b', 0), SASH = paint('#d9d9d3', 0), STONE = paint('#cbc7bb', 'step'), CURTAIN = paint('#7e2320', 0), DARK = paint('#1d1f21', 0), SHEET = paint('#8f9698', 0), GREEN_GLASS = paint('#7f9d98', 0), CUBE = paint('#efede6', 'step'), POLE = paint('#e4e3dd', 0), ROUGH = paint('#8c8780', 'step'), PLANK = paint('#8d7252', 'wood');
const STRIPS = ['#67806f', '#60796a', '#6d8778', '#5a6e61', '#647d71', '#66705f'].map((c) => paint(c, 0)), RIB = paint('#5c7567', 0), DOME = paint('#6d5650', 'copper'), DOME_RIB = paint('#83605a', 'copper'), MOSS = paint('#6b6143', 'step'), PALE = paint('#b9b7ae', 'copper'), TERRACE = paint('#c9c5b8', 'paving'), SKYLIGHT = paint('#5f7f88', 'glass'), TIMBER = paint('#e8e6df', 0), PORCH = paint('#30241f', 'wood');

const O = [408.4, 1990.5], L = (list) => list.map(([x, z]) => [x - O[0], z - O[1]]);
const HALL = L([[400.3, 1995.5], [416.6, 1985.6], [430, 2007.7], [413.7, 2017.6]]);
const LINK = L([[418.2, 1988.2], [443.8, 1972.6], [448.8, 1980.8], [438.5, 1987.1], [443.8, 1995.8], [441.1, 1997.5], [427.6, 2003.7]]);
// The students' union in the parts that the roof outlines of the city's survey show, each with its own height.
const MAIN = L([[430, 2007.7], [445.4, 1998.3], [475.3, 2047.9], [443.2, 2067.2], [434.1, 2052.1], [446.6, 2044.5], [443.4, 2039.3], [431, 2046.7], [413.7, 2017.6]]);
const PASSAGE = L([[465.9, 2032.3], [470.4, 2029.5], [477, 2040.5], [478.2, 2040], [489, 2057.7], [490, 2057.9], [495.7, 2067.2], [489.9, 2070.7], [477.7, 2050.1], [461.4, 2060.2], [469.7, 2073.8], [462.8, 2077.9], [452.8, 2061.4], [475.3, 2047.9]]);
const TERRACED = L([[443.2, 2067.2], [452.8, 2061.4], [465.6, 2082.5], [462.3, 2087.6], [460.8, 2092.2], [459.3, 2092.9]]);
const PORCHED = L([[490, 2057.9], [494.2, 2055.4], [499.9, 2065], [495.7, 2067.2]]), ANNEX = L([[460.8, 2092.2], [464, 2090.2], [476.4, 2110.4], [473.1, 2112.4]]);
const COPPER = [812, 2195], HEX = [[804, 2178.1], [822.5, 2180], [829.9, 2195], [819.3, 2211.3], [800.8, 2209.4], [793.4, 2194.5]].map(([x, z]) => [x - COPPER[0], z - COPPER[1]]);

// The square in front: a row of white stone cubes, a flagpole and, on the lawn, a long bench of rough granite with a wooden seat.
const around = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
const CUBES = L(Array.from({ length: 8 }, (_, i) => [404 + i * 1.95, 1974 - i * 1.18])), [FLAG] = L([[422.5, 1966.5]]);
const SEAT = L([[388.3, 1944.4], [388.9, 1944], [394.1, 1952.3], [393.5, 1952.7]]);

// Six posts along each long side, 25 m by 7 m; the height is read off the shadow in the aerial photo.
const FRAME_AT = [473.1, 2002.5], [FA, FB, , FD] = [[462.8, 1995.2], [486.1, 2003.8], [483.8, 2009.9], [459.9, 2001.8]].map(([x, z]) => [x - FRAME_AT[0], z - FRAME_AT[1]]);
const frameAt = (u, v) => [FA[0] + (FB[0] - FA[0]) * u + (FD[0] - FA[0]) * v, FA[1] + (FB[1] - FA[1]) * u + (FD[1] - FA[1]) * v];
const FRAME_POSTS = [0, 1].flatMap((v) => [0, 1, 2, 3, 4, 5].map((i) => frameAt(i / 5, v)));

export default [
  { name: 'Chalmers entrance', at: [456, 2036], origin: O, heading: 0, door: [-4, -6], hall: true, build: entrance, solids: [L([[416.6, 1985.6], [420.5, 1986.7], [428.7, 2000.4], [430, 2007.7]]), ...CUBES.map(([x, z]) => around(x, z, 0.3)), around(...FLAG, 0.12), SEAT] },
  { name: 'Kopparbunken', at: COPPER, origin: COPPER, heading: 0, door: [10, 19], build: copperHall },
  // What the map takes for a house in the middle of the square is an open frame of white timber that people walk through.
  { name: 'White frame', at: [476.5, 1997.8], origin: FRAME_AT, heading: 0, door: [0, 0], open: true, build: frame, solids: FRAME_POSTS.map(([x, z]) => around(x, z, 0.14)) },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
/** Stretch of a wall, `t0` to `t1` metres from its left end as seen from outside, moved `out` metres. */
const part = (e, t0, t1, out = 0) => {
  const left = e.a[0] * e.n[1] - e.a[1] * e.n[0] < e.b[0] * e.n[1] - e.b[1] * e.n[0], [s, u] = left ? [t0, t1] : [e.len - t1, e.len - t0];
  const move = ([x, z]) => [x + e.n[0] * out, z + e.n[1] * out];
  return { a: move(at(e, s)), b: move(at(e, u)), n: e.n, len: t1 - t0 };
};
const middle = (e) => at(e, e.len / 2);

function flatRoof(f, ring, holes, y, hex) {
  const all = [ring, ...holes].flat(), P = (i) => [all[i][0], y, all[i][1]];
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), holes.map((h) => h.map((v) => new Vector2(...v))))) f.tri(hex, P(a), P(b), P(c), [0, 1, 0]);
}
/** Copper sheet turned down over the top of the wall. */
const copperEdge = (p, f, ring, y, h = 0.85) => { f.band(ring, y - h, y + 0.12, 0.09, EDGE); };

function entrance(p, f, drop) {
  square(p, f);
  // ---- assembly hall: the short side towards the square is all glass
  const H = 12.2, hall = edges(HALL), front = hall[0], W = front.len;
  for (const e of hall.slice(1)) wall(f, e, -drop, H, BRICK);
  flatRoof(f, HALL, [], H + 0.02, FELT); f.band(HALL, H - 0.02, H + 0.16, 0.12, EDGE);
  const across = (u0, u1, y0, y1, d, hex) => f.block(...middle(part(front, u0, u1)), ...front.n, u1 - u0, y0, y1, d, hex);
  across(0, 0.95, -drop, H, 0.9, FRAME); across(W - 0.95, W, -drop, H, 0.9, FRAME); across(0.95, W - 0.95, H - 0.95, H, 0.9, FRAME); across(0.95, W - 0.95, 3.6, 4.15, 0.45, IRON);
  const glass = part(front, 0.95, W - 0.95), N = 14, w = glass.len / N;
  for (let i = 0; i < N; i++) wall(f, part(glass, i * w, (i + 1) * w), 4.1, H - 0.9, LIT);
  for (let i = 0; i <= N; i++) f.block(...at(glass, i * w), ...glass.n, 0.09, 4.1, H - 0.9, 0.14, IRON);
  f.block(...middle(glass), ...glass.n, glass.len, 6.55, 6.64, 0.1, IRON);
  // Under it the entrance, three metres in, between dark walls.
  const back = part(front, 0.95, W - 0.95, -3), B = part(front, 0.95, W - 0.95);
  wall(f, back, -drop, 3.7, LIT);
  for (let i = 0; i <= 8; i++) f.block(...at(back, (back.len * i) / 8), ...back.n, 0.1, -drop, 3.7, 0.12, IRON);
  f.block(...middle(back), ...back.n, back.len, 2.45, 2.55, 0.1, IRON);
  const Q = (v, y) => [v[0], y, v[1]];
  f.quad(DARK, Q(B.a, 3.6), Q(B.b, 3.6), Q(back.b, 3.6), Q(back.a, 3.6), [0, -1, 0]);
  f.quad(SLATE, Q(B.a, 0.02), Q(B.b, 0.02), Q(back.b, 0.02), Q(back.a, 0.02), [0, 1, 0]);
  for (const [u, s] of [[B.a, back.a], [B.b, back.b]]) { const m = middle(B); f.quad(DARK, Q(u, -drop), Q(s, -drop), Q(s, 3.7), Q(u, 3.7), [m[0] - u[0], 0, m[1] - u[1]]); }

  // ---- low part with the gate: closed brick, a strip of copper, a meeting room clad in slate hanging over the way in
  const LOW = 5.6, low = edges(LINK), street = low[0], G = 11.5; // the gate takes the left end
  for (const e of low.slice(1, 6)) wall(f, e, -drop, LOW, BRICK);
  wall(f, part(street, G, street.len), -drop, LOW, BRICK);
  flatRoof(f, LINK, [], LOW + 0.02, FELT); copperEdge(p, f, LINK, LOW, 0.55);
  { // gate
    const g = part(street, 0, G), deep = part(street, 0, G, -4);
    wall(f, deep, -drop, 3.1, LIT);
    for (let i = 0; i <= 7; i++) f.block(...at(deep, (G * i) / 7), ...deep.n, 0.1, -drop, 3.1, 0.12, IRON);
    f.quad(DARK, Q(g.a, 3), Q(g.b, 3), Q(deep.b, 3), Q(deep.a, 3), [0, -1, 0]); f.quad(SLATE, Q(g.a, 0.9), Q(g.b, 0.9), Q(deep.b, 0.9), Q(deep.a, 0.9), [0, 1, 0]);
    for (const [u, s] of [[g.a, deep.a], [g.b, deep.b]]) { const m = middle(g); f.quad(BRICK, Q(u, -drop), Q(s, -drop), Q(s, 3.1), Q(u, 3.1), [m[0] - u[0], 0, m[1] - u[1]]); }
    wall(f, g, 3, LOW, SLATE); f.block(...middle(part(g, 1.4, G - 0.6)), ...g.n, G - 2, 2.95, 4.55, 0.55, SLATE);
    for (let i = 0; i < 5; i++) f.window(...middle(part(g, 1.4 + i * 1.9, 3.3 + i * 1.9)), ...g.n, 4.62, 1.75, 0.36, { frame: IRON, fw: 0.05, out: 0.03, bars: [0, 0], lit: 0.6 });
  }
  f.window(...middle(part(street, G + 5.5, G + 12)), ...street.n, 0.75, 6.2, 1.7, { frame: IRON, fw: 0.09, out: 0.05, bars: [5, 0], bar: IRON, lit: 1, glass: LIT });
  { // clerestory over the foyer
    const box = [part(street, G + 3, street.len - 0.2, -5), part(street, G + 3, street.len - 0.2, -13)], [a, b] = [box[0].a, box[0].b], ring = [a, b, box[1].b, box[1].a], Y = LOW + 3.1;
    for (const e of edges(ring)) {
      wall(f, e, LOW, Y, e.len > 9 ? GREEN_GLASS : BRICK);
      if (e.len > 9) { f.row(e, Math.round(e.len / 1.6), LOW + 0.75, 1.35, 1.75, { frame: SASH, fw: 0.07, out: 0.05, bars: [0, 0], lit: 0.5 }); }
    }
    flatRoof(f, ring, [], Y + 0.02, FELT); copperEdge(p, f, ring, Y, 0.35);
  }

  // ---- students' union: a main house as high as the hall, and low houses round a yard behind it
  const T = H, main = edges(MAIN), FLOORS = [1.4, 5.3, 9.2];
  const rows = (e, skip = 0, top = T) => {
    const n = Math.floor((e.len - 1.2) / 2.7);
    for (let i = 0; i < n; i++) {
      const [x, z] = at(e, e.len / 2 + (i - (n - 1) / 2) * 2.7), g = Math.max(p.ground(x + e.n[0], z + e.n[1]), skip);
      for (const y of FLOORS) if (y > g + 0.6 && y + 1.75 < top) f.window(x, z, ...e.n, y, 1.55, 1.75, { frame: SASH, fw: 0.08, out: 0.03, bars: [1, 0], bar: SASH, lit: 0.4 });
    }
  };
  const PASS = 4.6, court = part(main[1], 18.2, main[1].len), above = part(main[1], 0, 18.2); // the front on the square, and what stands behind the house of 1952
  main.forEach((e, i) => { if (i === 8) return; wall(f, e, -drop, T, BRICK); if (i !== 1) rows(e, i === 0 ? LOW : i === 2 ? PASS : 0); });
  rows(above, PASS);
  flatRoof(f, MAIN, [], T + 0.02, FELT); copperEdge(p, f, MAIN, T, 0.4);
  const low4 = (ring, y, glazed = []) => { // flat-roofed parts of one storey
    edges(ring).forEach((e, i) => { wall(f, e, -drop, y, glazed.includes(i) ? LIT : BRICK); if (glazed.includes(i)) for (let k = 0, n = Math.round(e.len / 1.5); k <= n; k++) f.block(...at(e, (e.len * k) / n), ...e.n, 0.08, -drop, y, 0.08, IRON); });
    flatRoof(f, ring, [], y + 0.02, FELT); copperEdge(p, f, ring, y, 0.3);
  };
  low4(PASSAGE, PASS, [7, 8]); low4(TERRACED, 4.7); low4(PORCHED, 4.8, [1]); low4(ANNEX, 4.2);
  rows(edges(TERRACED)[5], 0, 4.7); rows(edges(ANNEX)[3], 0, 4.2);
  // The roofs as in the aerial photo of 2025: moss either side of a long glazed strip, a terrace, and glass over the passages.
  const lay = (list, y, side, top, h = 0.14) => p.prism(L(list), y, y + h, side, top);
  p.prism(p.grow(HALL, -0.45), H, H + 0.16, EDGE, MOSS);
  lay([[414.6, 2018], [429.4, 2009.1], [447.5, 2038.6], [443.6, 2038.7], [431.3, 2045.9]], T, SLATE, MOSS);
  lay([[434.6, 2005.6], [445, 1999.2], [474.4, 2047.7], [462.2, 2054.9]], T, SLATE, MOSS);
  lay([[435, 2052.3], [447, 2045.2], [450.2, 2046.2], [457.7, 2058.1], [443.6, 2066.4]], T, SLATE, MOSS);
  lay([[430.8, 2007.8], [434, 2005.7], [461.8, 2055.3], [458.3, 2057.5]], T, SLATE, SKYLIGHT, 0.7);
  for (let i = 1; i < 25; i++) { const t = i / 25, a = [430.8 + 27.5 * t - O[0], T + 0.74, 2007.8 + 49.7 * t - O[1]]; p.limb(a, [a[0] + 3.3, a[1], a[2] - 2.2], 0.05, 0.05, SHEET, 4); }
  lay([[444, 2067.3], [452.6, 2062.2], [464.7, 2082.4], [461.6, 2087.4], [459.6, 2092]], 4.7, FELT, TERRACE);
  lay([[453.6, 2061.6], [461, 2057.2], [468.8, 2073.7], [463, 2077.1]], PASS, SLATE, SHEET, 0.3);
  lay([[471.4, 2041.1], [475.7, 2039.4], [478, 2042.8], [475.2, 2047.1]], PASS, SLATE, PALE, 0.3);
  lay([[462.3, 2061.1], [477.4, 2051.9], [477.6, 2050.5], [461.8, 2060.3]], PASS, SLATE, SKYLIGHT, 0.1); lay([[477.8, 2050.4], [489.9, 2070.3], [491.4, 2069.4], [479.3, 2049.5]], PASS, SLATE, SKYLIGHT, 0.1);
  lay([[490.7, 2058.2], [494, 2056.2], [499.2, 2064.8], [495.9, 2066.5]], 4.8, SLATE, MOSS);
  /** A sloping piece of roof over corners [x, z, height], with walls under the edges in `sides`. */
  const slope = (corners, hex, sides = [], clad = BRICK) => {
    const P = corners.map(([x, z, y]) => [x - O[0], y, z - O[1]]), [a, b, c] = P, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    f.quad(hex, ...P, n[1] < 0 ? n.map((w) => -w) : n);
    edges(P.map(([x, , z]) => [x, z])).forEach((e, i) => { const q = P[(i + 1) % 4]; if (sides.includes(i)) f.quad(clad, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], q, P[i], [e.n[0], 0, e.n[1]]); });
  };
  // The first house, of 1952: a lopsided roof of dark tiles, short and steep to the yard, long to the east, lower eaves in its northern half.
  slope([[469, 2027.1, 7.1], [473.9, 2024.1, 12.5], [482.2, 2037.6, 12.5], [477, 2040.5, 7.1]], GLAZED, [0, 2, 3], OLD_BRICK);
  slope([[473.9, 2024.1, 12.5], [482.3, 2019, 4.3], [490.2, 2032, 4.3], [482.2, 2037.6, 12.5]], GLAZED, [0, 1, 2], OLD_BRICK);
  slope([[478.2, 2040, 9.4], [482.2, 2037.6, 12.5], [493, 2055.2, 12.5], [489, 2057.7, 9.4]], GLAZED, [0, 2, 3], OLD_BRICK);
  slope([[482.2, 2037.6, 12.5], [490.9, 2031.3, 6.5], [502, 2049.5, 6.5], [493, 2055.2, 12.5]], GLAZED, [0, 1, 2], OLD_BRICK);
  rows(edges(L([[469, 2027.1], [482.3, 2019], [490.2, 2032]]))[1], 0, 4); rows(edges(L([[490.9, 2031.3], [502, 2049.5], [489, 2057.7]]))[0], 0, 4); rows(edges(L([[469, 2027.1], [482.3, 2019], [490.2, 2032]]))[0], 0, 4);
  // The hall in the south: one slope, high and glazed to the yard, low over the terrace in front, where rooflights stand in darker felt.
  slope([[462.3, 2087.6, 10.7], [498.8, 2065.3, 10.7], [500.8, 2068.7, 9.3], [464.6, 2091, 9.3]], EDGE, [0, 1, 3]);
  slope([[464.6, 2091, 9.3], [500.8, 2068.7, 9.3], [508.7, 2081.5, 5.3], [472.4, 2103.9, 5.3]], PALE, [1, 3]);
  slope([[472.4, 2103.9, 5.3], [508.7, 2081.5, 5.3], [511.8, 2086.5, 4], [475.5, 2108.9, 4]], FELT, [1, 2, 3]);
  slope([[470.4, 2100.2, 6.6], [478.3, 2095.3, 6.6], [484.9, 2106.3, 10.5], [477, 2111.2, 10.5]], SHEET, [1, 2, 3]);
  for (let i = 0; i < 6; i++) p.box(1.7, 0.4, 1.7, SKYLIGHT, 485.6 + i * 4.5 - O[0], 4.75, 2099.3 - i * 2.75 - O[1]);
  { // its glass to the yard, and doors to the terrace
    const [yard, , front] = edges(L([[462.3, 2087.6], [498.8, 2065.3], [511.8, 2086.5], [475.5, 2108.9]]));
    f.row(yard, 14, 5.4, 2.3, 4.4, { frame: IRON, fw: 0.08, out: 0.04, bars: [1, 1], bar: IRON, lit: 0.6 });
    const open = part(front, 9.8, 41.8), y = p.ground(...middle(open));
    f.row(open, 11, y + 0.1, 2.4, 2.9, { frame: IRON, fw: 0.08, out: 0.04, bars: [1, 0], bar: IRON, lit: 0.6 });
  }

  const e = court, M = e.len, y0 = p.ground(...middle(part(e, M / 2 - 1, M / 2 + 1, 2)));
  const open = (u0, u1, y, h, bars, o = {}) => f.window(...middle(part(e, u0, u1)), ...e.n, y, u1 - u0, h, { frame: STONE, fw: 0.24, out: 0.07, bars, bar: IRON, thick: 0.045, glass: LIT, depth: 0.55, ...o });
  const A = [1, 17.4], R = [19.2, M - 1];
  open(...A, 5.1, 6, [7, 1]); open(...R, 5.1, 2.3, [9, 0]); open(...R, 8.7, 2.4, [9, 0]);
  for (const [u0, u1] of [A, R]) { const s = part(e, u0, u1, 0.03); wall(f, s, y0 + 0.1, y0 + 3.2, LIT); for (let i = 0; i <= 9; i++) f.block(...at(s, (s.len * i) / 9), ...s.n, 0.1, y0, y0 + 3.2, 0.1, IRON); f.block(...middle(s), ...s.n, s.len + 0.3, y0 + 3.2, y0 + 3.45, 0.16, STONE); }
  for (const [u0, u1] of [[1.3, 4.6], [12.6, 14], [15.2, 17.2]]) f.block(...middle(part(e, u0, u1, -0.5)), ...e.n, u1 - u0, 5.15, 11.05, 0.06, CURTAIN);
  for (const y of [4.45, 11.25]) for (let u = 0.6; u < M; u += 2.32) f.block(...middle(part(e, u - 0.2, u + 0.2)), ...e.n, 0.42, y, y + 0.42, 0.03, STONE);
  for (let u = 19.8; u < M; u += 2.32) f.block(...middle(part(e, u - 0.2, u + 0.2)), ...e.n, 0.42, 7.85, 8.27, 0.03, STONE);
  { // roofs of glass over the doors, and one on two posts out to the steps
    for (const [u0, u1] of [[7.3, 13.4], [15.6, 21.5], [23, 38.6]]) f.block(...middle(part(e, u0, u1)), ...e.n, u1 - u0, 3.45, 3.55, 2.1, SKYLIGHT);
    const [c, d, a, b] = L([[459, 2020.9], [457.9, 2019.1], [465.6, 2014.4], [466.7, 2016.2]]);
    p.prism([c, d, a, b], 4.2, 4.32, SHEET, SKYLIGHT); for (const [x, z] of [a, b]) p.limb([x, p.ground(x, z) - 0.2, z], [x, 4.2, z], 0.07, 0.07, SHEET, 6);
  }
  { // a gangway of steel and glass hangs out over the court from two stays
    const s = part(e, 8.4, 13.2), m = middle(s), P = (u, y, d) => { const q = middle(part(e, 10.8 + u - 0.01, 10.8 + u + 0.01, d)); return [q[0], y, q[1]]; };
    f.block(...m, ...e.n, 4.8, 5.1, 5.35, 2.6, SHEET);
    for (const [a, b] of [[[-2.4, 0], [-2.4, 2.6]], [[-2.4, 2.6], [2.4, 2.6]], [[2.4, 2.6], [2.4, 0]]]) {
      for (const y of [5.8, 6.35]) p.limb(P(a[0], y, a[1]), P(b[0], y, b[1]), 0.03, 0.03, SHEET, 5);
      for (let i = 0; i <= 3; i++) { const u = a[0] + ((b[0] - a[0]) * i) / 3, d = a[1] + ((b[1] - a[1]) * i) / 3; p.limb(P(u, 5.3, d), P(u, 6.35, d), 0.025, 0.025, SHEET, 5); }
    }
    for (const u of [-2.3, 2.3]) p.limb(P(u, 5.3, 2.5), P(u * 0.4, 11.6, 0), 0.03, 0.03, IRON, 5);
  }
}

function square(p, f) {
  for (const [x, z] of CUBES) { const y = p.ground(x, z); f.block(x, z, 0.52, -0.855, 0.6, y - 0.2, y + 0.55, 0.3, CUBE); f.block(x, z, -0.52, 0.855, 0.6, y - 0.2, y + 0.55, 0.3, CUBE); }
  const [x, z] = FLAG, y = p.ground(x, z);
  p.limb([x, y - 0.1, z], [x, y + 0.5, z], 0.11, 0.11, SHEET, 10); p.limb([x, y + 0.5, z], [x, y + 10.4, z], 0.065, 0.035, POLE, 10); p.limb([x, y + 10.4, z], [x, y + 10.52, z], 0.07, 0.05, POLE, 8);
  // Granite blocks of uneven size, end to end, with planks on top.
  const [a, , , d] = SEAT, len = Math.hypot(d[0] - a[0], d[1] - a[1]), u = [(d[0] - a[0]) / len, (d[1] - a[1]) / len], n = [-u[1], u[0]], mid = (s) => [a[0] + u[0] * s - n[0] * 0.36, a[1] + u[1] * s - n[1] * 0.36];
  for (let s = 0, i = 0; s < len - 0.3; i++) {
    const w = Math.min(0.7 + hash01(i * 3.7) * 0.7, len - s), c = mid(s + w / 2), g = p.ground(...c), out = 0.25 + hash01(i * 5.1) * 0.08;
    for (const k of [1, -1]) f.block(...c, n[0] * k, n[1] * k, w - 0.03, g - 0.3, g + 0.36, out, ROUGH);
    s += w;
  }
  for (const o of [-0.17, 0, 0.17]) {
    const P = (s) => { const c = mid(s); return [c[0] + n[0] * o, 0, c[1] + n[1] * o]; };
    for (let s = 0.25; s + 2 <= len; s += 2.05) {
      const A = P(s), B = P(s + 2), ya = p.ground(A[0], A[2]) + 0.46, yb = p.ground(B[0], B[2]) + 0.46, h = 0.07;
      const v = (E, y, m) => [E[0] + n[0] * m * h, y, E[2] + n[1] * m * h];
      f.quad(PLANK, v(A, ya, -1), v(A, ya, 1), v(B, yb, 1), v(B, yb, -1), [0, 1, 0]);
      for (const m of [-1, 1]) f.quad(PLANK, v(A, ya - 0.1, m), v(B, yb - 0.1, m), v(B, yb, m), v(A, ya, m), [n[0] * m, 0, n[1] * m]);
    }
  }
}

function copperHall(p, f, drop) {
  const EAVES = 10.9, TOP = 14.1, up = HEX.map(([x, z]) => [x * 0.9, z * 0.9]), low = edges(HEX), high = edges(up);
  // Strips of copper about half a metre wide, each with its own shade of green.
  low.forEach((e, i) => {
    const h = high[i], n = Math.round(e.len / 0.55);
    for (let k = 0; k < n; k++) {
      const a = at(e, (e.len * k) / n), b = at(e, (e.len * (k + 1)) / n), c = at(h, (h.len * (k + 1)) / n), d = at(h, (h.len * k) / n), r = hash01(i * 91 + k * 13.7);
      const foot = [a, b].map(([x, z]) => [x, 0, z]), under = -drop, G = (v, y) => [v[0], y, v[1]];
      const split = 2.2 + 6.5 * hash01(i * 17 + k * 5.3), mid = (u, v) => { const t = split / EAVES; return [u[0] + (v[0] - u[0]) * t, split, u[1] + (v[1] - u[1]) * t]; };
      const one = STRIPS[Math.floor(r * 5.4)], two = STRIPS[Math.floor(hash01(k * 7.9 + i) * 5.2)], N = [e.n[0], 0.15, e.n[1]];
      f.quad(one, G(a, under), G(b, under), foot[1], foot[0], N); f.quad(one, ...foot, mid(b, c), mid(a, d), N); f.quad(two, mid(a, d), mid(b, c), G(c, EAVES), G(d, EAVES), N);
      if (k) f.block(...a, ...e.n, 0.045, -drop, 0.25, 0.035, RIB);
      if (k) { const w = 0.022, tx = (e.b[0] - e.a[0]) / e.len * w, tz = (e.b[1] - e.a[1]) / e.len * w, o = 0.035; f.quad(RIB, [a[0] - tx + e.n[0] * o, 0, a[1] - tz + e.n[1] * o], [a[0] + tx + e.n[0] * o, 0, a[1] + tz + e.n[1] * o], [d[0] + tx + e.n[0] * o, EAVES, d[1] + tz + e.n[1] * o], [d[0] - tx + e.n[0] * o, EAVES, d[1] - tz + e.n[1] * o], N); }
      if (k % 3 === 1 && Math.abs(k - n / 2) > 1.2) f.block((c[0] + d[0]) / 2 * 0.998, (c[1] + d[1]) / 2 * 0.998, ...e.n, 0.42, EAVES - 0.62, EAVES - 0.3, 0.06, DARK);
    }
  });
  f.band(up, EAVES - 0.2, EAVES + 0.05, 0.14, EDGE);
  // Brown copper on top, unlike the green walls: six low slopes that meet in a point.
  const bow = (q) => EAVES + 0.05 + (TOP - EAVES) * (1 - q), RINGS = [1, 0.82, 0.62, 0.4, 0.2, 0];
  for (let i = 0; i + 1 < RINGS.length; i++) for (const e of high) {
    const P = (v, q) => [v[0] * q, bow(q), v[1] * q], [q, r] = [RINGS[i], RINGS[i + 1]];
    if (r) f.quad(DOME, P(e.a, q), P(e.b, q), P(e.b, r), P(e.a, r), [e.n[0] * 0.2, 1, e.n[1] * 0.2]); else f.tri(DOME, P(e.a, q), P(e.b, q), [0, bow(0), 0], [0, 1, 0]);
  }
  // Six ribs, one up the middle of each side, that bend over the eaves and meet on top.
  low.forEach((e, i) => {
    const [bx, bz] = middle(e), [tx, tz] = middle(high[i]), R0 = Math.hypot(bx, bz), R1 = Math.hypot(tx, tz), n = [bx / R0, bz / R0], s = [-n[1] * 0.36, n[0] * 0.36];
    const line = [[R0 + 1.15, -drop, R0, -drop], [R1 + 1.25, EAVES + 0.45, R1, EAVES]];
    for (const q of [0.93, 0.82, 0.62, 0.4, 0.2, 0.03]) line.push([R1 * q + 0.5 * q, bow(q) + 0.45 + 0.75 * q, R1 * q, bow(q) - 0.1]);
    const P = (r, y, k) => [n[0] * r + s[0] * k, y, n[1] * r + s[1] * k];
    for (let k = 0; k + 1 < line.length; k++) {
      const [a, b] = [line[k], line[k + 1]];
      f.quad(k ? DOME_RIB : RIB, P(a[0], a[1], -1), P(a[0], a[1], 1), P(b[0], b[1], 1), P(b[0], b[1], -1), k ? [n[0] * 0.3, 1, n[1] * 0.3] : [n[0], 0, n[1]]);
      for (const m of [-1, 1]) f.quad(RIB, P(a[2], a[3], m), P(a[0], a[1], m), P(b[0], b[1], m), P(b[2], b[3], m), [s[0] * m, 0, s[1] * m]);
    }
  });
  { // the only door: a dark porch beside the rib on the south side
    const e = low.reduce((m, o) => (o.n[1] - o.n[0] * 0.5 > m.n[1] - m.n[0] * 0.5 ? o : m)), s = part(e, e.len / 2 - 4, e.len / 2 - 0.4), m = middle(s), y = p.ground(m[0] + e.n[0] * 2, m[1] + e.n[1] * 2);
    f.block(...m, ...e.n, 3.6, -drop, y + 3.9, 1.5, PORCH); f.block(...m, ...e.n, 3.9, y + 3.9, y + 4.15, 1.65, IRON);
    f.window(m[0] + e.n[0] * 1.5, m[1] + e.n[1] * 1.5, ...e.n, y + 0.05, 2.6, 3.1, { glass: PORCH, frame: IRON, fw: 0.1, out: 0.04, bars: [1, 2], bar: IRON });
  }
}

/** Beams from post to post and across, with four lines of thinner ones along. */
function frame(p) {
  const TOP = 5.9, beam = ([x0, z0], [x1, z1], y, r) => p.limb([x0, y, z0], [x1, y, z1], r, r, TIMBER, 4);
  for (const [x, z] of FRAME_POSTS) p.limb([x, p.ground(x, z) - 0.3, z], [x, TOP, z], 0.15, 0.15, TIMBER, 4);
  for (const v of [0, 1]) beam(frameAt(0, v), frameAt(1, v), TOP, 0.16);
  for (let i = 0; i <= 5; i++) beam(frameAt(i / 5, 0), frameAt(i / 5, 1), TOP, 0.16);
  for (const v of [1 / 3, 2 / 3]) beam(frameAt(0, v), frameAt(1, v), TOP, 0.1);
}
