// The old textile mill in Gamlestaden: the sugar mill of 1733 with its smithy and the spinning house of 1917, the brick spinning house of
// 1875, the boiler house (1903) with its storehouse and a stub of the chimney, the gas works (1883), the low halls of 1941 to 1954 and the
// clothes factory of 1942. Walls are read off the photographs of a published study, places off its plan, roofs off a drawing of 1951, the
// outlines come from the map. Guesses: heights in metres (the storeys are published), all backs, the wall of the spinning house towards
// the alley in the south, and the clothes factory's far sides. No letters or signs.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, UNLIT, wall } from './facade.js';
import { at } from './school-jarntorget.js';

const FELT = paint('#4f5152', 'roofing'), SHEET = paint('#34373a', 0), PALE = paint('#a3a8aa', 0), BLACK = paint('#1b1d1e', 0), GRANITE = paint('#7d7b77', 'granite');
const RED = paint('#8d6559', 'brick'), STRIPE = paint('#ab9468', 'brick'), HOOD = paint('#8b9193', 'roofing'), GREEN = paint('#5b7363', 0), MAROON = paint('#7a2f33', 0), CONCRETE = paint('#a5a39b', 'step'), PLASTER = paint('#b3b0a6', 'ochre'), SMOOTH = paint('#bfbcb2', 0);
const MILL = { origin: [2300, -2100], heading: 11.57 }; // the grid the old houses share: x along the lanes, z towards the south

export default [
  { ...MILL, name: 'Gamlestaden mill, sugar mill and spinning house of 1917', at: [2298, -2132], also: [[2270, -2128], [2334, -2134]], door: [0, -23], build: sugar },
  { ...MILL, name: 'Gamlestaden mill, spinning house of 1875', at: [2351, -2107], door: [108.5, 2], build: spinning },
  { ...MILL, name: 'Gamlestaden mill, boiler house', at: [2309, -2090], door: [-5, 6], build: boiler },
  { ...MILL, name: 'Gamlestaden mill, gas works', at: [2275, -2100], door: [-37, 3], build: gas },
  { name: 'Gamlestaden mill, finishing hall', at: [2273, -2028], origin: [2272, -2027], heading: -10.2, door: [29.5, -8], build: finishing },
  { name: 'Gamlestaden mill, weaving halls', at: [2288, -1946], origin: [2284, -1953], heading: 13.98, door: [57, -52], build: weaving },
  { name: 'Gamlestaden mill, clothes factory', at: [2373, -1970], origin: [2380, -1965], heading: -10.3, door: [29, -4], build: clothes },
];

/** Rows of yellow brick round a wall. */
const stripes = (f, ring, ys) => { for (const y of ys) f.band(ring, y, y + 0.09, 0.02, STRIPE); };
/** Yellow brick set on end over an opening. */
const brow = (f, x, z, n, w, y) => { for (let i = -2; i <= 2; i++) f.block(x + n[1] * i * w * 0.24, z - n[0] * i * w * 0.24, ...n, w * 0.13, y - 0.1, y + 0.16, 0.02, STRIPE); };
/** Roof light like a tent, its ridge along z (or x): felt or sheet, with a strip of glass on one slope; without `lights` a plain low roof. */
function tent(f, x0, x1, z0, z1, y, h, along = 'z', sheet = PALE, end = BLACK, lights = true) {
  const X = along === 'x', [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (v0 + v1) / 2, P = (u, q, v) => (X ? [u, q, v] : [v, q, u]);
  for (const [v, s] of [[v0, -1], [v1, 1]]) {
    const run = m - v, top = 0.8, G = (u, t) => { const q = P(u, y + h * t + 0.05, v + run * t); q[X ? 2 : 0] += s * 0.05; return q; }, up = P(0, Math.abs(run), s * h);
    f.quad(sheet, P(u0, y, v), P(u1, y, v), P(u1, y + h, m), P(u0, y + h, m), up);
    if (s < 0 || !lights) continue;
    f.quad(UNLIT, G(u0 + 0.6, 0.3), G(u1 - 0.6, 0.3), G(u1 - 0.6, top), G(u0 + 0.6, top), up);
    for (let u = u0 + 1.4; u < u1 - 1; u += 0.8) { const a = G(u - 0.05, 0.3), b = G(u + 0.05, 0.3), c = G(u + 0.05, top), d = G(u - 0.05, top); for (const q of [a, b, c, d]) q[1] += 0.03; f.quad(sheet, a, b, c, d, up); }
  }
  for (const [u, s] of [[u0, -1], [u1, 1]]) f.tri(end, P(u, y, v0), P(u, y, v1), P(u, y + h, m), P(s, 0, 0));
}

/** 1733: three storeys of rough pale plaster under a black hipped roof. To the west the white smithy, to the east four storeys of 1917. */
function sugar(p, f, drop) {
  const RIM = paint('#8a9296', 0), DOOR = paint('#66777f', 0), WHITE = paint('#cfccc3', 'ochre'), GREY = paint('#a19f97', 'ochre'), BANDS = paint('#adaba2', 0);
  const old = rect(-16.1, 10.6, -41.9, -24.8), E = edges(old), EAVE = 10.7, RIDGE = 15.4, m = -33.35;
  f.walls(old, -drop, EAVE, PLASTER); f.band(old, -drop, 0.35, 0.08, GRANITE); f.band(old, EAVE - 0.35, EAVE, 0.28, SMOOTH);
  const two = { frame: SMOOTH, bar: RIM, fw: 0.14, out: 0.03, depth: 0.16, bars: [1, 2], lit: 0.35, sill: 0.08 };
  for (const e of [E[2], E[0]]) for (let i = 0; i < 8; i++) {
    const u = e === E[2] ? e.len - (1.9 + i * 3.25) : 1.9 + i * 3.25, [x, z] = at(e, u);
    for (const y of [4.7, 8]) f.window(x, z, ...e.n, y, 1.15, 1.75, two);
    if (e === E[2] && (i === 0 || i === 7)) { f.window(x, z, ...e.n, 0.05, 1.35, 2.35, { frame: SMOOTH, bar: DOOR, glass: DOOR, door: true, fw: 0.14, out: 0.04, depth: 0.2 }); if (i) f.block(x, z, ...e.n, 2.6, 2.95, 3.05, 1.4, RIM); }
    else f.window(x, z, ...e.n, 1.15, 1.15, 1.7, two);
    if (i % 2) for (const y of [4, 7.35]) f.block(...at(e, u + 1.6), ...e.n, 0.05, y, y + 0.75, 0.05, BLACK); // wall anchors
  }
  // Roof with a half hip to the west, where the attic has three windows.
  const w = 3.6, k = (w / (RIDGE - EAVE)) * 8.95, up = [0, 1, 0], x0 = -16.4, x1 = 10.6, z0 = m - 8.95, z1 = m + 8.95;
  for (const [z, s] of [[z0, -1], [z1, 1]]) { f.tri(SHEET, [x0, EAVE, z], [x0, EAVE + w - 0.4, m + s * (8.95 - k + 1)], [x0 + 4, RIDGE, m], up); f.quad(SHEET, [x0, EAVE, z], [x1, EAVE, z], [x1, RIDGE, m], [x0 + 4, RIDGE, m], up); f.tri(PLASTER, [x1, EAVE, z], [x1, EAVE, m], [x1, RIDGE, m], [1, 0, 0]);
    for (let x = x0 + 5; x < x1; x += 0.6) p.limb([x, EAVE + 0.03, z], [x, RIDGE + 0.03, m], 0.025, 0.025, SHEET, 3); }
  const h = 8.95 - k + 1, y = EAVE + w - 0.4; f.tri(SHEET, [x0, y, m - h], [x0, y, m + h], [x0 + 4, RIDGE, m], up); f.quad(PLASTER, [-16.1, EAVE, z0], [-16.1, EAVE, z1], [-16.1, y, m + h], [-16.1, y, m - h], [-1, 0, 0]);
  for (const z of [-2.2, 0, 2.2]) f.window(-16.1, m + z, -1, 0, EAVE + 1, 0.75, 1.5, two);
  for (const x of [-7.4, 0.3, 4.6]) f.dormer(x, z1 - 1.5, 0, 1, EAVE + 0.7, 1.7, 1.55, 3, SHEET, SHEET, { rise: 0.55, frame: RIM, bar: RIM, trim: 0.5 });
  for (const u of [0.25, 26.4]) f.drain(E[2], u, 0.2, EAVE - 0.3, { hex: SHEET });

  // The smithy: whitewashed brick, one storey under felt, with a higher part behind that shows a small gable to the yard.
  const low = rect(-30.5, -23, -41.8, -24.9), high = rect(-23, -16.1, -41.8, -24.9);
  f.walls(low, -drop, 3.9, WHITE); f.band(low, 3.75, 4, 0.25, BLACK); p.prism(p.grow(low, 0.25), 3.95, 4.05, BLACK, FELT);
  f.walls(high, -drop, 7, WHITE); f.hip(-23, -16.1, -41.8, -24.9, 7, 8.7, SHEET, { over: 0.3, end: 0, wall: WHITE });
  const green = { frame: GREEN, bar: GREEN, fw: 0.09, out: 0.02, depth: 0.2, bars: [1, 1], lit: 0.4 }, W = edges(low)[3];
  [[2.2, 1.9, 2.1, 0], [5.6, 1.9, 2.1, 0], [12.2, 1.4, 2.4, 0.3], [15.2, 1.4, 2.4, 0.3]].forEach(([u, ww, hh, arch]) => f.window(...at(W, W.len - u), ...W.n, 0.75, ww, hh, { ...green, ...(arch ? { arch } : {}) }));
  f.window(...at(W, W.len - 8.8), ...W.n, 0, 1.1, 2.7, { ...green, glass: GREEN, door: true });
  for (const z of [-38.5, -33.4, -28.3]) f.window(-23, z, -1, 0, 4.9, 1, 1.5, { ...two, frame: RIM });
  f.window(-19.5, -24.9, 0, 1, 4.6, 1.2, 1.6, two); f.window(-19.5, -24.9, 0, 1, 1, 1.2, 1.7, two); f.row(edges(low)[2], 2, 0.9, 1.3, 1.9, green);

  // 1917: grey plaster in upright bands, wide windows in all four storeys, a flat roof and the tower with its balustrade.
  const late = [[14.9, -18.1], [16.3, -41.3], [23.2, -41.2], [51.5, -36.5], [59.3, -36.7], [60, -17.5], [50.6, -17.8], [40.4, -18.1], [40.4, -15.5], [37.2, -15.6], [37.2, -18.1]], TOP = 16.6;
  f.walls(late, -drop, TOP, GREY); f.band(late, -drop, 0.9, 0.08, GRANITE); f.band(late, TOP - 0.55, TOP - 0.2, 0.3, BANDS); f.band(late, 4.3, 4.5, 0.12, BANDS); p.prism(late, TOP - 0.1, TOP, CONCRETE, FELT);
  const link = [[10.3, -18.4], [10.3, -30], [15.4, -30], [14.9, -18.4]]; f.walls(link, -drop, TOP - 1.2, GREY); p.prism(link, TOP - 1.2, TOP - 1, BANDS, FELT); f.band(link, TOP - 1.5, TOP - 1.2, 0.2, BANDS);
  for (const y of [1.2, 4.9, 8.4, 11.9]) { f.window(12.6, -18.4, 0, 1, y, 1.1, 1.8, two); f.window(10.3, -21.6, -1, 0, y, 1, 1.8, two); }
  const wide = { frame: BANDS, bar: RIM, fw: 0.1, out: 0.02, depth: 0.22, bars: [3, 2], lit: 0.4, thick: 0.03 };
  for (const e of edges(late)) {
    if (e.len < 6 || e.n[0] < -0.5) continue;
    const n = Math.max(2, Math.round(e.len / 3.9)), s = e.len / n;
    [1.6, 5, 8.7, 12.4].forEach((yy, i) => f.row(e, n, yy, s - 1.25, i ? 2.7 : 2.2, wide));
    for (let i = 0; i <= n; i++) f.block(...at(e, Math.min(e.len - 0.35, Math.max(0.35, i * s))), ...e.n, 0.7, 0.9, TOP - 0.55, 0.14, BANDS);
  }
  const tower = rect(51.8, 60, -26.7, -17.6), T = 21; f.walls(tower, TOP - 0.1, T, GREY); f.band(tower, T - 0.4, T, 0.35, BANDS); p.prism(p.grow(tower, 0.3), T - 0.05, T + 0.05, BANDS, FELT);
  for (const e of edges(tower)) { f.row(e, 3, TOP + 1.1, 1.2, 2.1, { ...two, frame: BANDS }); const n = 14; for (let i = 0; i <= n; i++) { const [x, z] = at(e, (i * e.len) / n), big = i % 7 === 0; p.box(big ? 0.45 : 0.16, 1, big ? 0.45 : 0.16, BANDS, x, T + 0.5, z); } const [x, z] = at(e, e.len / 2), X = Math.abs(e.n[1]) > 0.5; p.box(X ? e.len + 0.5 : 0.36, 0.2, X ? 0.36 : e.len + 0.5, BANDS, x, T + 1.1, z); }
  for (const [x, z] of [[24, -30], [33, -27], [42, -30]]) p.box(1.6, 1.1, 1.6, CONCRETE, x, TOP + 0.5, z);
}

/** 1875: four storeys of red brick striped in yellow under a low felt roof with a long roof light, one-storey rooms before it in the east. */
function spinning(p, f, drop) {
  const EAVE = 14.4, RIDGE = 18, core = rect(21.1, 95, -9.8, 20), E = edges(core), BLIND = paint('#c9bfa6', 0);
  f.walls(core, -drop, EAVE, RED); f.band(core, -drop, 0.3, 0.1, GRANITE); f.band(core, EAVE - 0.3, EAVE + 0.05, 0.35, MAROON); stripes(f, core, [3.5, 3.75, 7.1, 7.35, 10.55, 10.8]);
  f.hip(21.1, 95, -9.8, 20, EAVE, RIDGE, FELT, { over: 0.4, end: 0, wall: RED });
  for (const s of [-1, 1]) for (const [z0, z1] of [[-9.8, 5.1], [20, 5.1]]) p.limb([s < 0 ? 20.7 : 95.4, EAVE - 0.1, z0], [s < 0 ? 20.7 : 95.4, RIDGE + 0.02, z1], 0.17, 0.17, MAROON, 4);
  for (const x of [42.5, 57.3, 71.7, 86.3]) p.box(7, 1.8, 5, paint('#d3d6d5', 0), x, RIDGE - 0.75, -0.5); // off the aerial photo of 2025
  const old = { frame: MAROON, bar: MAROON, fw: 0.09, out: 0.02, depth: 0.2, bars: [2, 3], lit: 0.4, thick: 0.03 };
  for (const e of [E[0], E[2]]) { const n = 21;
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) * e.len) / n, [x, z] = at(e, u);
      if (e === E[2] || (x > 47 && x < 75)) f.window(x, z, ...e.n, 0.4, 1.7, 2.3, { ...old, arch: 0.4 }), brow(f, x, z, e.n, 1.7, 2.85);
      f.window(x, z, ...e.n, 4.5, 1.7, 2.1, { ...old, arch: 0.35 }); brow(f, x, z, e.n, 1.7, 6.7);
      f.window(x, z, ...e.n, 8, 1.6, 2, i % 3 === 1 ? { ...old, glass: BLIND, bars: [0, 0], door: false } : old); brow(f, x, z, e.n, 1.6, 10.1); }
    f.block(...at(e, e.len / 2), ...e.n, e.len - 3, 11.55, 13.6, 0.06, MAROON); // the strip of windows under the eaves
    const m = 44; for (let i = 0; i < m; i++) { const w = (e.len - 3.4) / m, q = (u) => at(e, 1.7 + u).map((c, j) => c + e.n[j] * 0.08); wall(f, { ...e, a: q(i * w + 0.06), b: q((i + 1) * w - 0.06) }, 11.7, 13.45, UNLIT); }
  }
  // The western gable looks out over the boiler house, the eastern one over the front rooms.
  for (const e of [E[1], E[3]]) { f.row(e, 9, 11.3, 1.4, 1.9, { ...old, arch: 0.3 }); f.row(e, 9, 8, 1.4, 1.9, { ...old, arch: 0.3 }); for (const s of [-1, 1]) { const z = 5.1 + s * 7; f.block(e.a[0], 5.1 + s * 5, ...e.n, 9, 14.5, 14.6, 0.03, STRIPE); f.window(e.a[0], z - s * 4, ...e.n, 14.9, 1, 1.3, { ...old, glass: BLIND, bars: [0, 0], door: false }); } }

  // Engine house to the north-west: two storeys of brick with two of grey plaster on top.
  const engine = rect(21.1, 31, -15.7, -9.8), N = edges(engine); f.walls(engine, -drop, 8, RED); f.walls(engine, 8, 16, CONCRETE); stripes(f, engine, [2.7, 2.95, 5.9, 6.15, 7.7]); f.band(engine, 7.9, 8.15, 0.1, STRIPE); f.band(engine, 15.85, 16.1, 0.2, BLACK); p.prism(engine, 16, 16.12, BLACK, FELT);
  const three = { ...old, bars: [1, 2] }; for (const [e, n] of [[N[0], 6], [N[3], 3]]) for (const y of [0.6, 3.7, 9.4, 12.8]) f.row(e, n, y, 1.15, y > 9 ? 2.3 : 1.9, y > 9 ? { ...three, frame: GREEN, bar: GREEN } : three);
  const annex = rect(31, 46.5, -15.5, -9.8); f.walls(annex, -drop, 4.2, RED); f.band(annex, 4, 4.35, 0.15, MAROON); p.prism(annex, 4.2, 4.3, BLACK, FELT); f.row(edges(annex)[0], 5, 0.5, 1.6, 2.2, old);
  // The rooms of 1930 along the road, with a roof that climbs to the old wall.
  const front = [[76.4, -15.7], [107.2, -15.7], [107.3, 20], [95, 20], [95, -9.8], [76.4, -9.8]], F = edges(front), top = [[76.4, -9.8], [95, -9.8], [95, 20], [95, 20], [95, -9.8], [76.4, -9.8]];
  f.walls(front, -drop, 4.7, RED); f.band(front.slice(0, 3).concat([[95, 20], [95, -9.8], [76.4, -9.8]]), 4.45, 4.75, 0.3, MAROON); f.band(front, -drop, 0.4, 0.08, GRANITE); stripes(f, front, [3.75, 4]);
  f.quad(FELT, [76.4, 4.75, -16], [107.5, 4.75, -16], [95, 7.6, -9.8], [76.4, 7.6, -9.8], [0, 1, 0]); f.quad(FELT, [107.6, 4.75, -16], [107.6, 4.75, 20.3], [95, 7.6, 20], [95, 7.6, -9.8], [0, 1, 0]); f.tri(RED, [107.3, 4.7, 20], [95, 4.7, 20], [95, 7.5, 20], [0, 0, 1]); f.quad(RED, [76.4, 4.7, -15.7], [76.4, 4.7, -9.8], [76.4, 7.5, -9.8], [76.4, 4.75, -15.7], [-1, 0, 0]);
  const tall = { ...old, bars: [2, 4] };
  f.row(F[0], 9, 0.95, 2, 2.5, tall); f.row(F[2], 3, 0.95, 2, 2.5, tall); f.row(F[1], 11, 0.95, 2, 2.5, { ...tall, skip: (i) => i === 5 }); for (const [e, n] of [[F[0], 9], [F[1], 11]]) for (let i = 0; i < n; i++) brow(f, ...at(e, ((i + 0.5) * e.len) / n), e.n, 2, 3.5);
  f.window(...at(F[1], F[1].len / 2), ...F[1].n, 0, 2.2, 3.2, { frame: STRIPE, fw: 0.25, out: 0.06, depth: 0.35, bars: [1, 1], bar: GREEN, lit: 1 });
  const shaft = rect(73.1, 76.4, -13.7, -9.8); f.walls(shaft, -drop, 16.4, CONCRETE); f.band(shaft, 16.2, 16.5, 0.15, MAROON); p.prism(shaft, 16.4, 16.5, MAROON, FELT);
  p.prism([[28.8, 20], [32.6, 20], [32.6, 23.4], [28.8, 23.4]], -drop, 3.4, RED, FELT);
  for (const x of [26, 28.5]) { p.cyl(0.75, 0.75, 1.5, 12, BLACK, x, RIDGE + 0.3, 3.5); p.cyl(0.95, 0.95, 0.35, 12, BLACK, x, RIDGE + 1.1, 3.5); }
}

/** 1903: two gables of striped brick side by side, one with a wide arched window; a storehouse, battlements and the foot of the chimney. */
function boiler(p, f, drop) {
  const x0 = -4, x1 = 21, YELLOW = paint('#b59c69', 'brick'), IRON = paint('#46525a', 0), a = -3.9, b = 9.2, c = 20.3, EAVE = 5.6;
  const body = rect(x0, x1, a, c); f.walls(body, -drop, EAVE, RED); f.band(body, -drop, 0.35, 0.08, GRANITE); stripes(f, body, [1.6, 1.8, 3.9, 4.1]);
  for (const [z0, z1, top] of [[a, b, 9.4], [b, c, 8.6]]) {
    const m = (z0 + z1) / 2, half = (z1 - z0) / 2, V = 5.9, over = 0.45;
    for (const [x, s] of [[x0, -1], [x1, 1]]) { f.quad(RED, [x, EAVE, z0], [x, EAVE, z1], [x, V, z1], [x, V, z0], [s, 0, 0]); f.tri(RED, [x, V, z0], [x, V, z1], [x, top, m], [s, 0, 0]); }
    for (const s of [-1, 1]) {
      const z = m + s * half; f.quad(PALE, [x0 - over, V + 0.12, z], [x1, V + 0.12, z], [x1, top + 0.12, m], [x0 - over, top + 0.12, m], [0, 1, s * 0.4]); f.quad(PALE, [x0 - over, V - 0.1, z], [x0 - over, top - 0.1, m], [x0 - over, top + 0.12, m], [x0 - over, V + 0.12, z], [-1, 0, 0]); f.quad(PALE, [x0 - over, V - 0.1, z], [x0, V - 0.1, z], [x0, top - 0.1, m], [x0 - over, top - 0.1, m], [0, -1, 0]);
      for (const d of [0.75, 1.05]) { const P = (t, q, y) => [x0 - q, V - y + (top - V) * t, z + (m - z) * t]; f.quad(STRIPE, P(0.12, 0.05, d), P(1, 0.05, d), P(1, 0.05, d - 0.14), P(0.12, 0.05, d - 0.14), [-1, 0, 0]); } // stripes along the verge
    }
    tent(f, x0 + 4, x1 - 3, m - 1.3, m + 1.3, top - 0.35, 1.1, 'x', PALE, PALE);
  }
  for (const z of [a + 0.4, a + 3.2, b - 0.45, c - 0.4]) f.block(x0, z, -1, 0, 0.75, 0, 5.4, 0.16, RED);
  const dark = { frame: IRON, bar: IRON, fw: 0.1, out: 0.02, depth: 0.3, bars: [2, 1], lit: 0.8 }, arch = (z, y, w, h, r, o) => { f.window(x0, z, -1, 0, y, w, h, { ...dark, arch: r, ...o }); for (let i = 0; i <= 12; i++) { const q = (Math.PI * (i + 0.5)) / 13, A = (R, t) => [x0 - 0.04, y + h - r + Math.sin(t) * (r + R), z + Math.cos(t) * (w / 2 + R)]; f.quad(STRIPE, A(0.12, q - 0.055), A(0.12, q + 0.055), A(0.5, q + 0.055), A(0.5, q - 0.055), [-1, 0, 0]); } };
  arch(-1.7, 0, 1.5, 3, 0.45, { bars: [1, 1] }); arch(2.9, 2.2, 4.3, 3.9, 1.1, { bars: [2, 1] }); arch(7.2, 2.3, 2.3, 1.7, 0.45, { bars: [2, 0] });
  for (const u of [1.7, 2.9, 4.1]) f.block(x0, u, -1, 0, 1, 1.15, 1.95, 0.06, STRIPE);
  f.window(x0, 12.9, -1, 0, 0, 3.2, 3.3, { ...dark, bars: [3, 2] }); f.block(x0, 14.3, -1, 0, 6.6, 4.35, 4.55, 0.15, CONCRETE); f.window(x0, 17.6, -1, 0, 1.2, 1.8, 2.2, { ...dark, frame: GREEN, bar: GREEN, bars: [1, 2] });

  // Battlements round the low part in the north, with a corner turret.
  const north = [[-3.3, -3.9], [-3.3, -5.9], [-2.2, -6.8], [-0.2, -6.8], [-0.2, -9], [14.9, -9.2], [15, -3.9]]; f.walls(north, -drop, 7, RED); stripes(f, north, [2.9, 3.15, 5.9]); f.band(north, 6.35, 6.6, 0.12, STRIPE); p.prism(north, 6.4, 6.5, BLACK, FELT);
  edges(north).slice(0, 6).forEach((e) => { const n = Math.max(1, Math.round(e.len / 1.1)); for (let i = 0; i < n; i++) { const [x, z] = at(e, ((i + 0.5) * e.len) / n); f.block(x - e.n[0] * 0.25, z - e.n[1] * 0.25, ...e.n, (e.len / n) * 0.55, 7, 7.55, 0.32, RED); f.block(x - e.n[0] * 0.28, z - e.n[1] * 0.28, ...e.n, (e.len / n) * 0.62, 7.55, 7.63, 0.38, STRIPE); } });
  const sash = { frame: GREEN, bar: GREEN, fw: 0.08, out: 0.02, depth: 0.2, bars: [1, 3], lit: 0.4 }, G = edges(north)[4]; for (const y of [0.8, 3.7]) f.row(G, 5, y, 1.3, 1.9, { ...sash, arch: 0.25 });

  // The storehouse of 1900: two storeys, green windows, a flat roof; beside it all that is left of the chimney.
  const store = [[2.4, 20.3], [2.3, 30.4], [8.9, 32.8], [8.9, 28.4], [12.4, 28.4], [12.2, 20.3]], SE = edges(store); f.walls(store, -drop, 7.4, RED); f.band(store, -drop, 0.3, 0.06, GRANITE); stripes(f, store, [0.75, 3, 3.25, 3.5, 5.6, 6.6]); f.band(store, 7.15, 7.45, 0.3, PALE); p.prism(p.grow(store, 0.28), 7.4, 7.5, PALE, FELT);
  const big = { ...sash, bars: [2, 2] }; f.row(SE[0], 4, 4.2, 1.6, 1.7, big); f.row(SE[0], 4, 1, 1.6, 1.8, { ...big, skip: (i) => i === 3 }); f.window(...at(SE[0], (SE[0].len * 7) / 8), ...SE[0].n, 0, 1.6, 2.9, { ...sash, bars: [1, 1], lit: 1 });
  for (const y of [1, 4.2]) { f.row(SE[1], 3, y, 1.2, 1.7, big); f.row(SE[4], 2, y, 1.3, 1.7, big); } for (let i = 0; i < 4; i++) for (const y of [2.95, 6]) brow(f, ...at(SE[0], ((i + 0.5) * SE[0].len) / 4), SE[0].n, 1.6, y);
  const stack = rect(8.9, 13.7, 28.4, 33.2), H = 12.5; f.walls(stack, -drop, H, YELLOW); f.band(stack, 0.9, 1.2, 0.12, YELLOW); f.band(stack, H - 1.9, H - 1.65, 0.14, YELLOW); f.band(stack, H - 0.7, H - 0.35, 0.28, YELLOW); f.band(stack, H - 0.35, H + 0.05, 0.42, PALE); p.prism(p.grow(stack, 0.4), H, H + 0.08, PALE, FELT);
  const SLIT = paint('#5f5138', 0); for (const e of edges(stack)) { for (const u of [1.2, 2.4, 3.6]) { const [x, z] = at(e, u); f.block(x, z, ...e.n, 0.2, 2.2, H - 2.6, 0.03, SLIT); f.block(x, z, ...e.n, 0.36, H - 2.8, H - 2.6, 0.03, SLIT); } for (let i = 0; i < 12; i++) f.block(...at(e, 0.2 + i * 0.4), ...e.n, 0.2, H - 1, H - 0.7, 0.2, YELLOW); }
}

/** 1883: plain red brick, and on it a storey of boards under black sheet with a hoist in the gable. */
function gas(p, f, drop) {
  const TAR = paint('#26282a', 0), LIME = paint('#8f9c7c', 0), m = 2.9, x0 = -35.5, x1 = -14.1, HIP = 7.9, TOP = 10.6;
  const main = rect(x0, x1, -1.8, 7.6), M = edges(main); f.walls(main, -drop, 5, RED); f.band(main, -drop, 0.95, 0.05, CONCRETE); const upper = p.grow(main, 0.12); f.walls(upper, 4.95, HIP, TAR); f.band(main, 4.9, 5, 0.16, TAR);
  f.hip(x0 - 0.12, x1 + 0.12, -1.92, 7.72, HIP, TOP, SHEET, { over: 0.35, end: 0, wall: TAR }); f.band(upper, HIP - 0.3, HIP - 0.02, 0.36, TAR);
  for (const e of M) for (let u = 0.5; u < e.len; u += 0.9) f.block(...at(e, u).map((v, i) => v + e.n[i] * 0.12), ...e.n, 0.05, 5, HIP, 0.03, SHEET); // seams
  const big = { frame: LIME, bar: LIME, fw: 0.1, out: 0.03, depth: 0.2, bars: [1, 1], lit: 0.7 }, red = { frame: MAROON, bar: MAROON, fw: 0.09, out: 0.04, bars: [2, 1], lit: 0.3, proud: 0.12 };
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    for (const z of [m - 2.4, m + 2.4]) { f.window(x, z, s, 0, 1.05, 2.7, 2.9, big); f.window(x, z + Math.sign(z - m) * 0.4, s, 0, 5.75, 1.9, 1.4, red); }
    for (const q of [-0.55, 0.55]) f.window(x + s * 0.02, m + q, s, 0, 8.55, 0.8, 0.95, { ...red, bars: [1, 1] }); f.block(x + s * 0.12, m, s, 0, 1.5, 4.7, 7.2, 0.05, BLACK); p.box(1.3, 0.16, 0.16, BLACK, x + s * 0.7, 10.1, m); f.block(x, m, s, 0, 0.8, 3.1, 3.6, 0.04, STRIPE);
  }
  f.row(M[2], 5, 5.75, 2.2, 1.4, { ...red, bars: [3, 1] }); f.row(M[2], 5, 1.4, 1.5, 2.2, { ...big, arch: 0.3 }); f.row(M[0], 5, 6.1, 2.2, 1.2, { ...red, bars: [3, 1] });
  // The lower half with its rounded end, and the passage to the smithy.
  const half = [[-36.1, -11], [-13.9, -11.4], [-11.1, -8.7], [-10.9, -4.3], [-14.1, -1.8], [-36.1, -1.8]], L = edges(half); f.walls(half, -drop, 3.9, RED); f.band(half, 3.75, 4, 0.25, BLACK); f.quad(FELT, [-36.4, 3.95, -11.3], [-13.8, 3.95, -11.7], [-14.1, 5.4, -1.8], [-36.4, 5.4, -1.8], [0, 1, 0]); f.quad(FELT, [-13.8, 3.95, -11.7], [-10.8, 3.95, -8.8], [-10.6, 3.95, -4.2], [-14.1, 5.4, -1.8], [0, 1, 0]);
  f.tri(RED, [-36.1, 3.9, -11], [-36.1, 3.9, -1.8], [-36.1, 5.35, -1.8], [-1, 0, 0]);
  const small = { ...big, bars: [1, 2], lit: 0.5 }; f.row(L[5], 3, 1, 1.1, 2, small); for (const i of [1, 2, 3]) f.row(L[i], i === 2 ? 2 : 1, 1, 1.2, 2, { ...small, arch: 0.25 }); f.row(L[0], 2, 1, 1.2, 2, { ...small, margin: 0.8, skip: (i) => i === 0 });
  const pass = rect(-26.9, -16.1, -24.9, -11.2), Q = edges(pass); f.walls(pass, -drop, 3.4, RED); f.band(pass, 3.2, 3.5, 0.2, BLACK); p.prism(pass, 3.4, 3.5, BLACK, FELT); for (const e of [Q[1], Q[3]]) f.row(e, 4, 0.9, 1.2, 1.9, small);
}

/** 1941: one storey of red brick straight on the ground, with long roof lights. */
function finishing(p, f, drop) {
  const ring = [[-26.6, 25.2], [-26, -15.2], [28.1, -15.2], [28.4, 0.6]], E = edges(ring), TOP = 5.2, WOOD = paint('#6d5a53', 0), south = (x) => 25.2 - ((x + 26.6) / 55) * 24.6;
  f.walls(ring, -drop, TOP, RED); f.band(ring, -drop, 0.3, 0.05, CONCRETE); f.band(ring, TOP - 0.2, TOP + 0.05, 0.35, PALE); p.prism(p.grow(ring, 0.3), TOP, TOP + 0.08, BLACK, FELT);
  const o = { frame: WOOD, bar: WOOD, fw: 0.08, out: 0.02, depth: 0.15, bars: [2, 1], lit: 0.4, sill: 0.08 };
  f.row(E[1], 14, 1.5, 1.7, 1.9, { ...o, skip: (i) => i === 4 || i === 9 }); f.row(E[0], 10, 1.5, 1.7, 1.9, o); f.row(E[2], 3, 1.5, 1.8, 1.9, { ...o, skip: (i) => i === 1 });
  for (const i of [4, 9]) { const c = at(E[1], ((i + 0.5) * E[1].len) / 14); f.block(...c, ...E[1].n, 2.9, 0, 3.4, 0.05, MAROON); for (let j = -2; j <= 2; j++) f.block(c[0] + j * 0.55, c[1], ...E[1].n, 0.04, 0, 3.4, 0.07, BLACK); f.block(...c, ...E[1].n, 3.6, 3.6, 3.75, 1.3, CONCRETE); }
  for (let x = -21; x < 24; x += 7) tent(f, x, x + 3.4, -12.8, south(x + 3.4) - 2.5, TOP + 0.05, 1.7, 'z', SHEET, BLACK);
}

/** 1947 to 1954: broad brick halls in one storey over a garage, their western edge in steps, rows of tent-shaped roof lights. */
function weaving(p, f, drop) {
  const ring = [[-42.9, -62.5], [56.1, -62.5], [56.1, -42.7], [51, -42.6], [51.1, 26.3], [45.9, 26.4], [45.8, 42.3], [39.6, 42.3], [39.7, 76.7], [3.8, 76.7], [3.7, 60], [-2, 60], [-2, 42.9], [-13.2, 42.9], [-13.3, 25.3], [-19.2, 25.4], [-19.3, 8.3], [-25.3, 8.3], [-25.3, -9.1], [-31.2, -9.1], [-31.3, -26.7], [-37.1, -26.8], [-37.2, -43.7], [-42.9, -43.7]];
  const E = edges(ring), TOP = 7.6, WHITE = paint('#cfcdc6', 0), o = { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.02, depth: 0.14, bars: [1, 1], lit: 0.3 }, YARD = [2, 3, 4, 5, 6, 7];
  f.walls(ring, -drop, TOP, RED); f.band(ring, -drop, 0.35, 0.05, CONCRETE); f.band(ring, TOP - 0.15, TOP + 0.12, 0.3, PALE); p.prism(p.grow(ring, 0.25), TOP + 0.05, TOP + 0.13, PALE, FELT);
  E.forEach((e, i) => {
    if (e.len < 9) return;
    const n = Math.round(e.len / 5.7); f.row(e, n, 4.6, 1.5, 1.25, o); f.row(e, n, 1.7, 1.3, 0.8, { ...o, skip: (k) => (k + i) % 3 === 2 });
    for (let k = 0; k < n; k++) { const [x, z] = at(e, ((k + 0.5) * e.len) / n); f.block(x, z, ...e.n, 1.9, 4.3, 4.45, 0.05, CONCRETE); } // sills
    for (const y of [6.5, 6.75, 7]) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.08, 0.03, RED); // simple courses under the eaves
    for (let k = 0; k <= n; k += 3) f.drain(e, Math.min(e.len - 0.3, Math.max(0.3, (k * e.len) / n)), 0, TOP - 0.2, { hex: PALE });
  });
  // Loading docks and the way down to the garage on the side of the yard.
  const D = E[3], dock = (u, w) => { const c = at(D, u); f.block(...c, ...D.n, w, -drop, 1.15, 2.2, CONCRETE); f.block(...c, ...D.n, w + 1, 4.9, 5.2, 3.2, BLACK); f.block(...c, ...D.n, w, 1.15, 4.7, 0.08, SHEET); for (let k = 0; k < 3; k++) { const q = at(D, u + (k - 1) * (w / 3)); f.block(...q, ...D.n, w / 3 - 1, 1.2, 4.1, 0.14, k % 2 ? MAROON : PALE); for (let y = 1.7; y < 4; y += 0.5) f.block(...q, ...D.n, w / 3 - 1, y, y + 0.04, 0.16, SHEET); f.block(...q, ...D.n, 0.9, 2.8, 3.1, 0.17, BLACK); } };
  dock(13, 13); dock(47, 16);
  const G = E[8], g = at(G, G.len * 0.3); f.block(...g, ...G.n, 6, -drop, 3.1, 0.06, BLACK); f.block(...g, ...G.n, 6.6, 3.1, 3.5, 0.7, CONCRETE);
  const stair = [[14, 76.7], [22, 76.7], [22, 79.5], [14, 79.5]]; f.walls(stair, -drop, 5.4, RED); f.band(stair, 5.2, 5.5, 0.2, PALE); p.prism(stair, 5.4, 5.5, PALE, FELT); f.row(edges(stair)[2], 2, 2.7, 1.2, 1.4, o);
  // Off the aerial photo of 2025: low ridges of pale sheet side by side over every bay, a few hatches, and in the north-east a flat roof with a white one on it. Heights are guesses.
  const SHED = paint('#8d9aa3', 0), bays = [[-62.5, -43.7, -42.9, 9], [-43.7, -26.7, -37.1, 9], [-26.7, -9.1, -31.2, 9], [-9.1, 4, -25.3, 9], [4, 25.4, -19.2, 51], [25.4, 42.3, -13.2, 45.8], [42.9, 60, -2, 39.7], [60, 76.7, 3.8, 39.7]];
  p.prism([[9, -62.5], [56.1, -62.5], [56.1, -42.7], [51, -42.6], [51, 4], [9, 4]], TOP, TOP + 0.2, SHED, HOOD); p.prism([[30, -62.4], [55.9, -62.4], [55.9, -42.9], [50.8, -42.8], [50.8, -17], [30, -17]], TOP, TOP + 1.2, PALE, WHITE);
  for (const [z0, z1, x0, x1] of bays) {
    const n = Math.round((x1 - x0) / 5.7), s = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { tent(f, x0 + i * s, x0 + (i + 1) * s, z0, z1, TOP + 0.1, 1, 'z', SHED, SHED, false); if (i % 3 === 1) p.box(1, 0.7, 1.8, BLACK, x0 + (i + 0.5) * s, TOP + 1.2, (z0 + z1) / 2); }
  }
}

/** 1942: two storeys of yellow brick over a pale foot, dark red windows in close rows, a very low gable to the road. */
function clothes(p, f, drop) {
  const ring = rect(-27.5, 27.8, -15.9, 17.9), E = edges(ring), YELLOW = paint('#b8a580', 'brick'), FOOT = paint('#b8b3a7', 'step'), EAVE = 8.6, RIDGE = 11, o = { frame: MAROON, bar: MAROON, fw: 0.09, out: 0.02, depth: 0.16, bars: [0, 1], lit: 0.45 };
  f.walls(ring, -drop, 1.7, FOOT); f.walls(ring, 1.7, EAVE, YELLOW); f.band(ring, 1.65, 1.8, 0.05, FOOT);
  f.hip(-27.5, 27.8, -15.9, 17.9, EAVE, RIDGE, FELT, { over: 0.35, end: 0, wall: YELLOW });
  for (const s of [-1, 1]) for (const [a, b] of [[-16.25, 1], [18.25, 1]]) p.limb([s < 0 ? -27.8 : 28.1, EAVE, a], [s < 0 ? -27.8 : 28.1, RIDGE, b], 0.13, 0.13, PALE, 4);
  E.forEach((e, i) => {
    const n = Math.round(e.len / 2.12), mid = i === 1 ? 11 : -1; f.row(e, n, 6, 1.3, 1.85, { ...o, sill: 0.06 });
    f.row(e, n, 2.6, 1.3, 1.85, { ...o, sill: 0.06, skip: (k) => (i === 0 && k < 9) || k === mid || k === mid + 1 }); f.row(e, n, 0.3, 1.25, 0.9, { ...o, bars: [1, 1], lit: 0.15, skip: (k) => (i === 0 && k < 9) || k === mid || k === mid + 1 });
  });
  const c = at(E[1], (E[1].len * 12) / 16); f.window(...c, ...E[1].n, 0, 2.3, 3.5, { frame: MAROON, bar: MAROON, fw: 0.14, out: 0.05, depth: 0.4, bars: [1, 1], lit: 1 }); f.block(...c, ...E[1].n, 3.4, 3.8, 3.95, 1.2, MAROON);
  // Loading dock under a canopy at the west end of the north side.
  const dock = rect(-24.7, -10.7, -19.1, -15.9); f.walls(dock, -drop, 1.1, CONCRETE); p.prism(dock, 1.05, 1.12, CONCRETE, CONCRETE); f.block(-17.3, -15.9, 0, -1, 17, 5, 5.3, 4, MAROON);
  for (const x of [-22, -14]) { f.block(x, -15.9, 0, -1, 2.7, 1.15, 4.2, 0.08, MAROON); for (let j = -2; j <= 2; j++) f.block(x + j * 0.5, -15.9, 0, -1, 0.04, 1.15, 4.2, 0.1, BLACK); } for (const x of [-25.3, -9.3]) p.cyl(0.08, 0.08, 5, 8, SHEET, x, 2.5, -19.5);
  f.block(-27.5, 1, -1, 0, 31, 7.95, 8.02, 1.2, PALE); // sun screen over the western windows
  p.cyl(0.9, 0.9, 1.4, 12, BLACK, -3, RIDGE + 0.5, 3);
  // Five strips of glass across the ridge, off the aerial photo of 2025.
  for (const x of [-18.7, -10.8, 4.5, 12.2, 19.6]) for (const end of [-11.5, 9]) {
    const y = RIDGE - Math.abs(end - 1) * 0.14, P = (dx, up, z) => [x + dx, (z === 1 ? RIDGE : y) + up, z];
    for (const s of [-1, 1]) {
      f.quad(UNLIT, P(s * 1.3, 0.1, 1), P(s * 1.3, 0.1, end), P(0, 1, end), P(0, 1, 1), [s, 1, 0]);
      for (let i = 1; i < 9; i++) { const z = 1 + (end - 1) * i / 9, up = RIDGE - Math.abs(z - 1) * 0.14; p.limb([x + s * 1.3, up + 0.13, z], [x, up + 1.03, z], 0.04, 0.04, PALE, 3); }
    }
    f.tri(PALE, P(-1.3, 0, end), P(1.3, 0, end), P(0, 1, end), [0, 0, Math.sign(end - 1)]);
  }
}
