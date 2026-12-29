// Gamlestaden's large brick and concrete: the textile mill's head office (1903) and dyeworks (1928) with the low wings of 1927 and 1959,
// and the office slab of the 1960s over the river Säveån. Walls are read off photographs in two published studies, the places of the houses
// off the study's plan, the outlines come from the map. Slab: 45 m from its section drawing. Guesses: the other houses' heights in metres
// (the storeys are published), how deep the dyeworks' wings are, all backs, and the doors of the dyeworks and the slab. No letters or signs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, LIT, ROOM, UNLIT, wall } from './facade.js';
import { at } from './school-jarntorget.js';

const FELT = paint('#5b5c5d', 'roofing'), BLACK = paint('#1d1f20', 0);
/** Outline moved inwards by k metres, also round inner corners. */
const inset = (ring, k) => { const E = edges(ring); return ring.map((v, i) => { const a = E[(i + ring.length - 1) % ring.length].n, b = E[i].n, q = k / (1 + a[0] * b[0] + a[1] * b[1]); return [v[0] - (a[0] + b[0]) * q, v[1] - (a[1] + b[1]) * q]; }); };
const from = (x, z, ring) => ring.map(([a, b]) => [a - x, b - z]);

export default [
  { name: 'Gamlestaden mill, head office', at: [2386, -2007], origin: [2385.5, -2007.3], heading: 0, door: [21, 3.8], build: office },
  { name: 'Gamlestaden mill, dyeworks', at: [2363, -2174], origin: [2385, -2178], heading: 0, door: [13.5, 0], build: dyeworks },
  { name: 'Office slab by the Säveån', at: [2783, -2325], origin: [2782.8, -2324.5], heading: 0, door: [10, -3.5], build: slab },
];

/** Four storeys of yellow brick on rough brown stone, everything of wood painted dark red; the door sits in the fifth bay of the east front. */
function office(p, f, drop) {
  const BRICK = paint('#b09c78', 'brick'), PALE = paint('#c3b28e', 'brick'), STONE = paint('#77685c', 'rubble'), TRIM = paint('#8f7d6c', 'step'), RED = paint('#6d2d30', 0), OAK = paint('#a9692a', 'wood'), COPPER = paint('#7fa694', 'copper'), IRON = paint('#242526', 0);
  const ring = [[17.7, 18], [-23, 10.4], [-17.7, -18], [23, -10.4]], E = edges(ring), TOP = 15.2, front = E[3];
  f.walls(ring, -drop, 5.5, STONE); f.walls(ring, 5.5, TOP, BRICK);
  f.band(ring, 1.45, 1.8, 0.1, TRIM); f.band(ring, 5.4, 5.8, 0.18, TRIM); f.band(ring, 12.55, 12.85, 0.2, TRIM); f.band(ring, TOP - 0.45, TOP - 0.1, 0.3, TRIM); f.band(ring, TOP - 0.1, TOP + 0.12, 0.45, COPPER);
  p.prism(p.grow(ring, 0.44), TOP + 0.1, TOP + 0.13, COPPER, FELT);
  const o = { frame: RED, bar: RED, fw: 0.1, out: 0.02, depth: 0.22, lit: 0.35 };
  for (const e of E) {
    const n = Math.round(e.len / 3.2), w = e.len / n, N = e.n, mid = e === front ? n >> 1 : -1;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w, [x, z] = at(e, u);
      if (i !== mid) {
        f.window(x, z, ...N, 0.35, 1.9, 0.85, { ...o, bars: [3, 0], lit: 0.1 }); // cellar
        f.window(x, z, ...N, 2.5, 2, 2.55, { ...o, bars: [2, 2], arch: 1.25 });
      } else {
        f.block(x, z, ...N, 2.5, -drop, 0.18, 1.5, TRIM); f.window(x, z, ...N, 0.2, 1.7, 4.6, { frame: TRIM, fw: 0.3, out: 0.12, depth: 0.35, arch: true, bars: [1, 1], bar: OAK, glass: OAK, door: true });
      }
      for (const [y, h] of [[6.2, 2.2], [9.8, 2.2]]) { f.window(x, z, ...N, y, 2, h, { ...o, bars: [2, 1], sill: 0.1 }); f.block(x, z, ...N, 2.3, y + h + 0.12, y + h + 0.3, 0.06, PALE); }
      // Lozenges of brick under the third storey's windows.
      f.block(x, z, ...N, w - 0.75, 8.72, 9.58, 0.05, PALE); for (let j = -3; j <= 3; j++) { const [a, b] = at(e, u + j * 0.34), P = (du, y) => [a + N[1] * du + N[0] * 0.07, y, b - N[0] * du + N[1] * 0.07]; f.quad(TRIM, P(0, 8.85), P(0.14, 9.15), P(0, 9.45), P(-0.14, 9.15), [N[0], 0, N[1]]); }
      for (const s of [-0.48, 0.48]) f.window(...at(e, u + s), ...N, 13.15, 0.74, 1.2, { ...o, bars: [1, 0] });
    }
    for (let i = 0; i <= n; i++) { // piers with a carved head under the top storey
      const u = Math.min(e.len - 0.35, Math.max(0.35, i * w)), [x, z] = at(e, u);
      f.block(x, z, ...N, 0.7, 5.8, 12.55, 0.1, BRICK); f.block(x, z, ...N, 0.9, 11.75, 12.55, 0.28, PALE); f.block(x, z, ...N, 0.55, 11.4, 11.75, 0.2, TRIM);
      f.block(x, z, ...N, 0.8, 0, 5.4, 0.12, STONE);
    }
  }
  // Iron posts with chains in front.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const [x, z] = at(front, front.len / 2 + s * (2.2 + i * 2.9)), X = x + front.n[0] * 2.6, Z = z + front.n[1] * 2.6, y = p.ground(X, Z); p.cyl(0.09, 0.12, 0.95, 8, IRON, X, y + 0.45, Z); p.cyl(0.02, 0.13, 0.16, 8, IRON, X, y + 1, Z);
    if (i < 4) { const [a, b] = at(front, front.len / 2 + s * (3.65 + i * 2.9)); f.block(a + front.n[0] * 2.6, b + front.n[1] * 2.6, ...front.n, 2.9, y + 0.62, y + 0.65, 0.03, IRON); } }
  // Off the aerial photo of 2025: pale copper on four slopes round a flat dark middle that lies nearer the north side. Its height is a guess.
  const SEAMED = paint('#a3c0aa', 'copper'), R = (u, v, y) => { const [c, d, a, b] = ring, m = (i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v; return [m(0), y, m(1)]; };
  const low = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => R(u, v, TOP + 0.14)), high = [[0.32, 0.12], [0.73, 0.12], [0.73, 0.6], [0.32, 0.6]].map(([u, v]) => R(u, v, TOP + 3.2));
  low.forEach((a, i) => f.quad(SEAMED, a, low[(i + 1) % 4], high[(i + 1) % 4], high[i], [0, 1, 0]));
  f.quad(FELT, ...high, [0, 1, 0]); p.box(6, 1.6, 5, FELT, -2, TOP + 3.9, -4);
}

/** Four storeys of dark plaster along the road, their corner cut off; behind it a grey low wing, and to the west the long brick hall. */
function dyeworks(p, f, drop) {
  const O = [2385, -2178], PLASTER = paint('#6f605e', 'ochre'), MOULD = paint('#5f504e', 'ochre'), FOOT = paint('#85857f', 'step'), GREY = paint('#a9a8a3', 'ochre'), BRICK = paint('#7f5650', 'brick'), CONCRETE = paint('#9b9a95', 0), WOOD = paint('#c9c5bb', 0), DOOR = paint('#6a3740', 0), ROOF = paint('#3b3a3c', 'roofing');
  const high = from(...O, [[2371.6, -2204.1], [2388.7, -2210.7], [2393.1, -2208.2], [2401.8, -2152.2], [2387.4, -2151.9], [2344, -2150.7], [2340.2, -2171], [2376.8, -2171]]);
  const wing = from(...O, [[2337.3, -2191.9], [2336.6, -2196.4], [2359.6, -2200.5], [2359.2, -2203.1], [2366.2, -2204.3], [2366.6, -2201.7], [2371.9, -2202.6], [2376.8, -2171], [2340.2, -2171]]);
  const hall = from(...O, [[2337.3, -2191.9], [2267, -2174.1], [2275.6, -2139.8], [2343.4, -2157], [2343.9, -2155.3], [2342.9, -2155.1], [2344, -2150.7], [2340.2, -2171]]);
  const TOP = 16.6, FLOORS = [1.9, 6.7, 10.2, 13.6];
  f.walls(high, -drop, 1.5, FOOT); f.walls(high, 1.5, TOP, PLASTER); f.band(high, 1.4, 1.6, 0.08, FOOT);
  for (const [y, h, d] of [[5.1, 0.18, 0.16], [6.15, 0.25, 0.26], [9.75, 0.2, 0.18], [13.15, 0.2, 0.18]]) f.band(high, y, y + h, d, MOULD);
  const lip = inset(high, -0.75), ridge = inset(high, 5.5); p.prism(lip, TOP - 0.05, TOP + 0.14, BLACK, ROOF); f.slope(lip, ridge, TOP + 0.14, TOP + 2, ROOF); p.prism(ridge, TOP + 1.9, TOP + 2.01, ROOF, ROOF);
  p.box(5, 1.8, 4, BLACK, 4, TOP + 2.8, 2);
  const SASH = paint('#a8a398', 0), big = { frame: SASH, bar: SASH, fw: 0.06, out: 0.02, depth: 0.2, bars: [3, 1], lit: 0.35 };
  edges(high).forEach((e, s) => {
    if (s === 1) { // the cut corner
      const c = at(e, e.len / 2); for (const y of FLOORS.slice(0, 3)) f.window(...c, ...e.n, y, 1.5, 2.3, { ...big, bars: [2, 1], sill: 0.1 });
      const P = (r, q, d) => { const [x, z] = at(e, e.len / 2 + r * Math.cos(q)); return [x + e.n[0] * d, 14.7 + r * Math.sin(q), z + e.n[1] * d]; };
      for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10, b = ((i + 1) * Math.PI) / 10; f.tri(UNLIT, P(0, 0, 0.03), P(0.72, a, 0.03), P(0.72, b, 0.03), [e.n[0], 0, e.n[1]]); f.quad(WOOD, P(0.66, a, 0.06), P(0.66, b, 0.06), P(0.8, b, 0.06), P(0.8, a, 0.06), [e.n[0], 0, e.n[1]]); f.quad(MOULD, P(0.8, a, 0.1), P(0.8, b, 0.1), P(1, b, 0.1), P(1, a, 0.1), [e.n[0], 0, e.n[1]]); }
      f.block(...c, ...e.n, 0.06, 14, 15.4, 0.07, WOOD); f.block(...c, ...e.n, 1.4, 14.67, 14.73, 0.07, WOOD); return;
    }
    if (e.len < 6) return;
    const low = s === 6 || s === 7, n = Math.round(e.len / 3.15);
    FLOORS.forEach((y, k) => { if (!(low && k < 2)) f.row(e, n, y, 2.3, k ? 2.35 : 2.7, { ...big, sill: 0.08 }); });
    if (!low) f.row(e, n >> 1, 0.35, 1.2, 0.6, { ...big, bars: [1, 0], lit: 0.05 });
    if (s === 2) for (let i = 0; i < 90; i++) f.block(...at(e, 0.6 + i * (e.len - 1.2) / 89), ...e.n, 0.3, 5.5, 5.95, 0.05, i % 3 ? MOULD : PLASTER); // the ornament between the mouldings
    for (const u of [0.35, e.len / 2, e.len - 0.35]) f.drain(e, u, 0.2, TOP - 0.2);
  });
  const S = edges(high)[4], door = at(S, S.len * 0.3); f.window(...door, ...S.n, 0, 2.2, 3, { frame: MOULD, fw: 0.2, out: 0.1, depth: 0.3, bars: [1, 0], bar: BLACK, lit: 1 }); f.block(...door, ...S.n, 3.4, 3.2, 3.4, 1.4, BLACK);
  const stair = from(...O, [[2387.4, -2151.9], [2400.4, -2152.1], [2400.5, -2149.3], [2397.6, -2149.3], [2397.6, -2147.1], [2387.4, -2147]]); f.walls(stair, -drop, 4.6, PLASTER); p.prism(p.grow(stair, 0.15), 4.55, 4.8, MOULD, ROOF);

  // The grey wing: one storey over a cellar.
  f.walls(wing, -drop, 7, GREY); f.band(wing, 6.85, 7.15, 0.2, BLACK); p.prism(wing, 7, 7.1, BLACK, FELT);
  const plain = { frame: WOOD, bar: WOOD, fw: 0.08, out: 0.02, depth: 0.15, bars: [1, 0], lit: 0.4 };
  for (const e of edges(wing).slice(0, 6)) if (e.len > 4) for (const y of [0.7, 4.1]) f.row(e, Math.max(2, Math.round(e.len / 2.7)), y, 1.5, y < 1 ? 1 : 1.5, plain);

  // The hall of 1959: brick, and one unbroken band of windows under a flat roof.
  f.walls(hall, -drop, 1.1, CONCRETE); f.walls(hall, 1.1, 9, BRICK); f.band(hall, 8.75, 9.15, 0.35, BLACK); p.prism(p.grow(hall, 0.3), 9.05, 9.16, BLACK, FELT);
  for (const e of edges(hall).filter((_, i) => i < 3)) {
    const n = Math.round(e.len / 1.6); f.block(...at(e, e.len / 2), ...e.n, e.len - 0.6, 5.9, 8.45, 0.05, WOOD);
    for (let i = 0; i < n; i++) { const w = (e.len - 0.8) / n, a = at(e, 0.4 + i * w + 0.05), b = at(e, 0.4 + (i + 1) * w - 0.05), q = (v) => v.map((c, j) => c + e.n[j] * 0.07); wall(f, { ...e, a: q(a), b: q(b) }, 6, 8.35, hash01(i * 7 + e.len) < 0.25 ? ROOM : UNLIT); }
    const m = Math.max(1, Math.round(e.len / 17)); for (let i = 0; i < m; i++) { const c = at(e, ((i + 0.5) * e.len) / m); f.block(...c, ...e.n, 3.2, 0.1, 3.7, 0.08, DOOR); for (let j = -3; j <= 3; j++) f.block(...at(e, ((i + 0.5) * e.len) / m + j * 0.45), ...e.n, 0.04, 0.1, 3.7, 0.1, BLACK); f.block(...c, ...e.n, 4.4, 3.95, 4.1, 1.5, CONCRETE); }
  }
  for (let i = 0; i < 6; i++) p.box(2, 1, 2, CONCRETE, -108 + i * 11 + 3, 9.6, 21 - i * 2.4 + 6); // fans
}

/** Bands of beige panels and windows between pairs of concrete fins, on a set-back foot of dark glass, under a closed white box. */
function slab(p, f, drop) {
  const PANEL = paint('#beb29a', 'step'), FIN = paint('#c2beb3', 0), WHITE = paint('#e6e4de', 0), RIB = paint('#cfcdc7', 0), FRAME = paint('#dcdad3', 0), DARK = paint('#26282a', 0), SOFFIT = paint('#8d8b85', 0);
  const ring = [[3.3, 35.3], [-21.8, -28], [-3.4, -35.3], [21.8, 27.9]], FOOT = 6.2, H = 3.1, LEVELS = 10, OPEN = FOOT + LEVELS * H, BOX = OPEN + H, TOP = 45.4;
  const core = inset(ring, 2.4); for (const e of edges(core)) { wall(f, e, -drop, 0.2, DARK); wall(f, e, 0.2, FOOT, LIT); f.grid(e, 0.2, FOOT, 2.1, 2, DARK, 0.1); }
  ring.forEach((a, i) => { const b = ring[(i + 1) % 4]; f.tri(SOFFIT, [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [0, FOOT, 0], [0, -1, 0]); });
  edges(ring).forEach((e, s) => {
    const n = e.len > 40 ? 11 : 3, w = e.len / n, c = at(e, e.len / 2);
    for (let k = 0; k < LEVELS; k++) {
      const y = FOOT + k * H; f.block(...c, ...e.n, e.len + 0.2, y - (k ? 0.1 : 0), y + 1.45, 0.12, PANEL);
      for (let i = 0; i < n * 4; i++) wall(f, { ...e, a: at(e, (i * w) / 4), b: at(e, ((i + 1) * w) / 4) }, y + 1.45, y + H - 0.1, hash01(s * 611 + k * 47 + (i >> 1) * 5) < 0.22 ? ROOM : UNLIT);
      for (let i = 0; i <= n * 4; i++) f.block(...at(e, Math.min(e.len - 0.1, Math.max(0.1, (i * w) / 4))), ...e.n, 0.16, y + 1.45, y + H - 0.1, 0.07, FRAME);
    }
    f.block(...c, ...e.n, e.len + 0.2, OPEN - 0.1, OPEN + 1, 0.12, PANEL);
    for (let i = 1; i < n; i++) for (const q of [-0.42, 0.42]) { const [x, z] = at(e, i * w + q); f.block(x - e.n[0] * 0.5, z - e.n[1] * 0.5, ...e.n, 0.42, -drop, FOOT, 1.3, FIN); f.block(x, z, ...e.n, 0.42, FOOT, BOX + 1.7, 0.8, FIN); }
  });
  f.walls(inset(ring, 1.6), OPEN, BOX, DARK); lid(f, ring, [0, 0], OPEN + 0.05, SOFFIT);
  const box = inset(ring, -0.5); f.walls(box, BOX, TOP, WHITE); box.forEach((a, i) => { const b = box[(i + 1) % 4]; f.tri(SOFFIT, [a[0], BOX, a[1]], [b[0], BOX, b[1]], [0, BOX, 0], [0, -1, 0]); });
  for (const e of edges(box)) for (let u = 0.3; u < e.len; u += 0.6) { const [x, z] = at(e, u); f.block(x, z, ...e.n, 0.12, BOX, TOP, 0.05, RIB); }
  p.prism(box, TOP - 0.02, TOP + 0.05, WHITE, FELT); p.box(5, 2.2, 9, WHITE, -1, TOP + 1.1, -4);
  // The way in, on the long side away from the river.
  const e = edges(core)[2]; f.block(...at(e, e.len / 2), ...e.n, 9, 3.4, 3.8, 5, WHITE); for (const u of [-2, -0.7, 0.7, 2]) f.block(...at(e, e.len / 2 + u), ...e.n, 0.14, 0, 3.3, 0.14, FRAME);
}
