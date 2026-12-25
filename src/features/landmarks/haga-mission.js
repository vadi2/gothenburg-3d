// The old free church at Haga Nygata 25, on the corner of Skolgatan: a wooden house of the 1860s that became a chapel in 1907.
// Known from the city museum's programme: age, the change of 1907, and today's use by a choir. Read off its photo of Haga Nygata: pointed windows under steep hoods between pale pilasters, a pair of
// them over a gateway with a pointed arch, dark polished stone pillars between the shop windows, and on the corner a plainer part under a gable with wide eaves. Read off the city's aerial photo:
// where the windows sit, the pale bay with a small gable over the gateway, roofs and chimneys. The eaves have the map's height.
// Read off a photo of Skolgatan of 2022 (skanstorget-report in docs/reference/photos.md): the south end of the front there: pale yellow, level boards, shop window with small panes, deep door, red awning, panels,
// upright boards, narrow windows in a pair. Guesses: that this goes on along the whole front, the colours on Haga Nygata, the shop windows there in detail, the yard side. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front } from './haga-corners.js';
import { gable, meet, under, way } from './haga-dragonen.js';
import { foot, slab, upright } from './haga-kanonen.js';
import { back, low } from './linne-east.js';
import { edge, ledge, off, plate } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0);
const RED = paint('#b0665a', 'copper'), TILE = paint('#b07c62', 'tile'), RIM = paint('#8a4a42', 'copper'), CHIM = paint('#a57a68', 'brick'), POLISHED = paint('#62534d', 'granite'), STONE = paint('#a39c91', 'granite');
const WALL = paint('#cbc4b0', 'battens'), WHITE = flat('#ebe7da'), YELLOW = paint('#dcd3b0', 'battens'), LEVEL = paint('#dbd2af', 'lap'), CREAM = flat('#e4d9b4'), RUST = flat('#7d3a30'), AWNING = flat('#8f2f2f'), SASH = flat('#4a4340'), DARK = flat('#1f1d1c'), OAK = paint('#6a3a2c', 'wood'), PIPE = flat('#c3b9ab');
const V = ([x, z], y) => [x, y, z], O = [-485, 994], place = (x, z) => [x - O[0], z - O[1]], ringOf = (list) => list.map(([x, z]) => place(x, z));
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Where the line through `a` along `u` meets the line through `b` along `v`. */
const cross = (a, u, b, v) => { const k = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]); return [a[0] + u[0] * k, a[1] + u[1] * k]; };

// The plan runs with the house on its left, from the corner of the two streets; the two round bays in the yard are parts of their own.
const BAYS = [[[-487.6, 995.3], [-486.4, 995.6], [-486.4, 997.1], [-485.4, 998.3], [-483.9, 998.4], [-482.5, 997.4], [-482.4, 995.8]], [[-479.3, 996], [-479.3, 997.4], [-478.3, 998.7], [-476.1, 998], [-476, 996.3]]].map(ringOf);
const PLAN = ringOf([[-495.1, 985.3], [-499.5, 1003.3], [-490.4, 1005.5], [-487.6, 995.3], [-473, 996.6], [-472.1, 986.7]]);
const EAVE = 8.1, H = 11.6, SPLIT = 14.6; // SPLIT = how far along Haga Nygata the plain part under the gable begins

export default [
  { name: 'Haga Nygata 25, old free church', at: [-484, 990], origin: O, heading: 0, door: place(-484, 984.9), build: chapel },
];

/** Two slanting boards that meet over a pointed window. */
function peak(f, e, t, y, half, rise, d = 0.16, hex = WHITE) {
  const n = e.n, P = (u, v, q) => { const [x, z] = off(at(e, t + u), n, q); return [x, v, z]; }, w = 0.17, l = at(e, 0), r = at(e, 1);
  for (const s of [-1, 1]) {
    f.quad(hex, P(s * half, y, d), P(0, y + rise, d), P(0, y + rise + w, d), P(s * half, y + w, d), [n[0], 0, n[1]]);
    f.quad(hex, P(s * half, y + w, 0), P(0, y + rise + w, 0), P(0, y + rise + w, d), P(s * half, y + w, d), [0, 1, 0]);
    f.quad(hex, P(s * half, y, 0), P(0, y + rise, 0), P(0, y + rise, d), P(s * half, y, d), [0, -1, 0]);
    f.quad(hex, P(s * half, y, 0), P(s * half, y, d), P(s * half, y + w, d), P(s * half, y + w, 0), [s * (r[0] - l[0]), 0, s * (r[1] - l[1])]);
  }
}

function chapel(p, f, drop) {
  const E = round(PLAN), [west, south, yardE, yardS, east, north] = E, F = front(f, north), G = front(f, west), y = EAVE, L = north.len, s = at(north, SPLIT); F.trim = G.trim = WHITE;
  upright(f, LEVEL, west.n, V(west.a, -drop), V(west.b, -drop), V(west.b, 3.75), V(west.a, 3.75)); upright(f, YELLOW, west.n, V(west.a, 3.75), V(west.b, 3.75), V(west.b, y), V(west.a, y));
  for (const e of [south, yardE, yardS, east]) upright(f, e === south ? YELLOW : WALL, e.n, V(e.a, -drop), V(e.b, -drop), V(e.b, y), V(e.a, y));
  // Haga Nygata, from the left: four bays between pilasters, the pale bay over the gateway, the plain part.
  const PIL = [0.28, 3.8, 6.45, 9.15, 12.1, 14.55], GATE = 13.35;
  for (const [t0, t1, y0, y1, hex] of [[0, 12.1, -drop, 3.1, POLISHED], [0, 12.1, 3.1, y, WALL], [12.1, SPLIT, -drop, 2.6, POLISHED], [12.1, SPLIT, 2.6, y, WHITE], [SPLIT, L, -drop, y, YELLOW]]) upright(f, hex, north.n, V(at(north, t0), y0), V(at(north, t1), y0), V(at(north, t1), y1), V(at(north, t0), y1));
  for (const t of [2.35, 5.1, 7.8, 10.6]) {
    F.window(t, 3.8, 1.1, 2.4, { point: true, frame: WHITE, bar: SASH, bars: [1, 3], fw: 0.14, out: 0.06, depth: 0.14, lit: 0.3 }); peak(f, north, t, 5.25, 0.82, 1.3); F.keep(t - 0.85, t + 0.85, 3.5, 6.8);
    F.block(t, 1.6, 3.6, 3.72, 0.15, WHITE);
  }
  for (const u of [-0.47, 0.47]) F.window(GATE + u, 3.8, 0.68, 2.1, { point: true, frame: WHITE, bar: SASH, bars: [0, 3], fw: 0.08, out: 0.06, depth: 0.14, lit: 0.3 });
  { const P = (u, v, d) => { const [x, z] = off(at(north, GATE + u), north.n, d); return [x, v, z]; }, N = [north.n[0], 0, north.n[1]]; plate(f, P, N, 0, 6.15, 0.27, 0.27, 0.05, SASH); peak(f, north, GATE, 5.2, 1.08, 1.75); }
  F.block(GATE, 2.1, 3.6, 3.72, 0.15, WHITE);
  // The gateway: a deep dark mouth in a frame of polished stone.
  { const g = p.ground(...at(north, GATE)); F.window(GATE, g + 0.02, 1.45, 3.12 - g, { point: true, frame: POLISHED, glass: DARK, bars: [0, 0], fw: 0.2, out: 0.14, depth: 0.45, lit: 0 }); (F.gaps ??= []).push([GATE, 1.9]); }
  for (const t of PIL) { F.block(t, t > 14 ? 0.3 : 0.42, 3.36, y - 0.5, 0.1, WHITE); F.keep(t - 0.25, t + 0.25, 3, y); }
  // Shop windows between pillars of polished stone, under a deep ledge.
  for (const t of PIL.slice(0, 5)) F.block(t, 0.62, -1, 3.02, 0.16, POLISHED);
  PIL.slice(0, 4).forEach((t, i) => { const m = (t + PIL[i + 1]) / 2, w = PIL[i + 1] - t - 1; if (i === 2) return way(p, F, m, 1.2, 2.75); const b = low(p, north, m, 0.6); F.window(m, b, w, 2.8 - b, { frame: SASH, bar: SASH, bars: [w > 2.2 ? 1 : 0, 0], fw: 0.08, out: 0.04, depth: 0.2, lit: 0.85 }); });
  for (const [y0, y1, d] of [[3, 3.2, 0.2], [3.2, 3.36, 0.3]]) F.block(6.05, 12.1, y0, y1, d, WHITE);
  // The plain part: two windows, one in the gable, panels between flat mouldings, shop windows with a row of small panes at the top.
  const C = (SPLIT + L) / 2, two = [C - 1.4, C + 1.4], o = { frame: WHITE, bar: SASH, bars: [1, 2], fw: 0.13, out: 0.05, depth: 0.12, lit: 0.4 };
  for (const t of two) { F.window(t, 4.05, 1.05, 1.95, o); F.hood(t, 6.15, 1.6, WHITE); F.block(t, 1.45, 3.8, 3.92, 0.14, WHITE); }
  F.window(C, 7.7, 0.95, 1.35, { ...o, bars: [1, 1] });
  for (const t of [C - 2.75, C, C + 2.75]) F.block(t, 0.16, 3.45, 6.9, 0.05, YELLOW);
  for (const [t, w] of [[16.4, 2.1], [21.2, 2]]) { const b = low(p, north, t, 0.5); F.window(t, b, w, 2.2 - b, { frame: WHITE, bar: SASH, bars: [1, 0], fw: 0.08, out: 0.04, depth: 0.14, lit: 0.85 }); F.window(t, 2.36, w, 0.5, { frame: WHITE, bar: SASH, bars: [6, 0], fw: 0.08, out: 0.04, depth: 0.14, lit: 0.5 }); }
  way(p, F, 18.8, 1.15, 2.6); for (const [y0, y1, d] of [[3.1, 3.32, 0.18], [6.95, 7.15, 0.12]]) F.block(C, L - SPLIT, y0, y1, d, WHITE);
  F.block(6.05, 12.1, y - 0.42, y - 0.22, 0.1, WHITE); foot(p, F, STONE, 0.45); F.drain(12.42, -drop, y - 0.2, PIPE, 0.16);
  // Skolgatan: level boards round shop windows with red awnings and deep doors, a band of flat panels, upright boards with narrow windows in pairs.
  const W = (d) => west.len - d, BAND = [2.95, 3.75], shop = { frame: CREAM, bar: RUST, fw: 0.06, out: 0.02, lit: 0.85 }; G.trim = CREAM;
  for (const d of [1.65, 5.35, 9.05, 12.75, 16.45]) for (const u of [-0.55, 0.55]) { G.window(W(d + u), 4.15, 0.72, 1.85, { frame: CREAM, bar: RUST, bars: [1, 2], fw: 0.1, out: 0.04, depth: 0.12, lit: 0.4 }); G.block(W(d + u), 0.98, 3.95, 4.05, 0.1, CREAM); }
  for (const d of [1.55, 6.6, 11.65]) {
    const g = p.ground(...at(west, W(d))), sill = Math.max(0.5, g + 0.4), y = p.ground(...at(west, W(d + 1.3))) + 0.1;
    G.window(W(d), sill, 1.3, 2.1 - sill, { ...shop, bars: [0, 0], depth: 0.14 }); G.window(W(d), 2.18, 1.3, 0.66, { ...shop, bars: [5, 0], depth: 0.14 });
    G.window(W(d + 1.3), y, 0.95, 2.1 - y, { ...shop, glass: OAK, bar: OAK, bars: [0, 1], depth: 0.45, lit: 0 }); G.window(W(d + 1.3), 2.18, 0.95, 0.66, { ...shop, bars: [1, 0], depth: 0.14 }); (G.gaps ??= []).push([W(d + 1.3), 1.15]);
    G.block(W(d + 1.3), 1.15, y - 0.9, y, 0.3, STONE); awning(f, at(west, W(d + 0.62)), west.n, 2.7, 2.72, 3, 0.75, AWNING);
  }
  G.window(W(15.6), 1, 1.05, 1.7, { ...shop, bars: [1, 1], depth: 0.14 });
  G.keep(0, west.len, ...BAND);
  for (const s of BAND) ledge(f, west, s - 0.05, s + 0.07, 0.09, CREAM); for (let i = 0, n = 13; i <= n; i++) G.block(0.08 + ((west.len - 0.16) * i) / n, 0.13, ...BAND, 0.035, CREAM);
  foot(p, G); G.drain(west.len - 0.12, -drop, y - 0.2, PIPE, 0.12);

  // Roof: a saddle along Skolgatan with its gable over Haga Nygata, and one along Haga Nygata that runs into it at the same height.
  const u = [(west.b[0] - west.a[0]) / west.len, (west.b[1] - west.a[1]) / west.len], v = [(north.b[0] - north.a[0]) / L, (north.b[1] - north.a[1]) / L], along = (q, d) => [q[0] + u[0] * d, q[1] + u[1] * d];
  const RS = mid(south.a, south.b), RN = cross(RS, u, north.a, v), RE = mid(east.a, east.b), J = cross(RS, u, RE, v), out = 0.85, eave = 0.5;
  const we = cross(off(west.a, west.n, eave), u, north.a, v), w0 = along(we, -out), w1 = off(west.b, west.n, eave), g0 = along(RN, -out), v0 = along(s, -out), n0 = off(north.a, north.n, eave), n1 = cross(s, u, n0, v), I = meet(yardE, yardS, 0.4), e0 = off(yardE.a, yardE.n, 0.4), e1 = off(yardS.b, yardS.n, 0.4);
  slab(f, TILE, V(w0, y), V(w1, y), V(RS, H), V(g0, H)); slab(f, TILE, V(g0, H), V(v0, y), V(n1, y), V(J, H)); slab(f, TILE, V(J, H), V(I, y), V(e0, y), V(RS, H));
  slab(f, RED, V(n0, y), V(n1, y), V(J, H), V(RE, H)); slab(f, RED, V(I, y), V(e1, y), V(RE, H), V(J, H));
  upright(f, YELLOW, north.n, V(s, y), V(we, y), V(RN, H)); upright(f, YELLOW, north.n, V(west.a, y - 0.17), V(we, y - 0.17), V(we, y), V(west.a, y)); gable(f, YELLOW, w1, e0, y, RS, H, south.n, [west.b, w1]); gable(f, WALL, e1, n0, y, RE, H, east.n, [north.a, n0]);
  // Undersides and edge boards: the wide verge of the gable, the eaves along both streets and in the yard.
  for (const [a, b] of [[we, w0], [s, v0]]) { f.quad(WHITE, V(a, y - 0.04), V(RN, H - 0.04), V(g0, H - 0.04), V(b, y - 0.04), [0, -1, 0]); f.quad(WHITE, V(b, y - 0.24), V(g0, H - 0.24), V(g0, H), V(b, y), [north.n[0], 0, north.n[1]]); f.quad(WHITE, V(b, y - 0.24), V(g0, H - 0.24), V(g0, H), V(b, y), [-north.n[0], 0, -north.n[1]]); }
  under(f, WHITE, y - 0.05, west.a, west.b, w1, we); under(f, WHITE, y - 0.05, n0, north.a, s, n1); under(f, WALL, y, e0, yardE.a, yardE.b, I); under(f, WALL, y, I, yardS.a, yardS.b, e1);
  f.quad(RIM, V(w0, y - 0.17), V(w1, y - 0.17), V(w1, y + 0.02), V(w0, y + 0.02), [west.n[0], 0, west.n[1]]); f.quad(RIM, V(n0, y - 0.17), V(n1, y - 0.17), V(n1, y + 0.02), V(n0, y + 0.02), [north.n[0], 0, north.n[1]]);
  // The small gable over the pale bay.
  const m = off(at(north, GATE), north.n, eave), a = off(at(north, 12.05), north.n, eave), b = off(at(north, 14.62), north.n, eave), top = y + 1.7, deep = off(at(north, GATE), north.n, -((1.7 / (H - y)) * 5.2)), N = [north.n[0], 0, north.n[1]];
  f.tri(WHITE, V(a, y), V(b, y), V(m, top), N); f.tri(TILE, V(a, y), V(m, top), V(deep, top), [0, 1, 0]); f.tri(TILE, V(b, y), V(m, top), V(deep, top), [0, 1, 0]);
  const Q = edge(a, b); peak(f, Q, edge(a, m).len, y - 0.08, 1.35, 1.72, 0.08);
  back(f, E, [2], [1, 4.05], { frame: WHITE, bar: SASH });
  const yard = (e, t) => { for (const h of [1, 4.05]) front(f, e).window(t, h, 1.05, 1.65, { frame: WHITE, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.02, depth: 0 }); };
  yard(yardS, 6.75); yard(yardS, 13.1);
  BAYS.forEach((ring, i) => { f.walls(ring, -drop, y - 0.2, WALL); slab(f, RED, ...ring.map((q) => V(q, y - 0.2))); const e = round(ring)[i ? 2 : 3]; yard(e, e.len / 2); });
  for (const [x, z] of [[-487.8, 991.3], [-493, 993.6], [-494.9, 1003.4]]) f.chimney(...place(x, z), H - 0.8, H + 1.1, 0.9, 0.7, CHIM);
}
