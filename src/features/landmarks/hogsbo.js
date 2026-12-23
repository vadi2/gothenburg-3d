// Högsbo, after photographs in the city museum's book on the modern city: the church of 1966 in raw concrete with its bell tower standing
// free, and the heating plant of 1960 on Marklandsgatan with a front of glass, four saw-teeth edged in copper, and a round brick chimney.
// Plans follow the map; heights are read off the photos, the backs are guesses.
import { paint } from '../../core/landmark-kit.js';
import { LIT, edges, lid, wall } from './facade.js';

const RAW = paint('#7d776d', 'step'), RAW_EDGE = paint('#6b665e', 'step'), FELT = paint('#55585a', 'roofing'), IRON = paint('#2b2e30', 0), DARK = paint('#17191b', 0), AWNING = paint('#8c2f33', 0);
const COPPER = paint('#8fa693', 'copper'), YELLOW = paint('#a08c66', 'brick'), CHIMNEY = paint('#86583f', 'brick'), WHITE = paint('#dcdcd6', 0);

const CHURCH = [-2165, 3987], PLANT = [-1843, 3800];
const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const TOWER = [22.5, -21], STACK = [15.5, -20.5];

export default [
  { name: 'Högsbo church', at: CHURCH, also: [[-2165, 4007], [-2163, 4029]], origin: CHURCH, heading: 0, door: [18.5, 6], build: church,
    solids: [box(TOWER[0] - 2.2, TOWER[0] + 2.2, TOWER[1] - 2.2, TOWER[1] + 2.2)] },
  { name: 'Heating plant', at: [-1845, 3794], also: [[-1843, 3810]], origin: PLANT, heading: 0, door: [6.5, -6], build: plant,
    solids: [box(STACK[0] - 1.7, STACK[0] + 1.7, STACK[1] - 1.7, STACK[1] + 1.7)] },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lip = (f, ring, y) => f.band(ring, y - 0.28, y + 0.18, 0.05, RAW_EDGE);

function church(p, f, drop) {
  const outline = from(CHURCH, [[-2154.7, 3999.4], [-2175.1, 3999.9], [-2175, 3994.7], [-2179.8, 3994.8], [-2180, 3982.1], [-2182, 3982.1], [-2182.2, 3974.1], [-2178.1, 3974], [-2178, 3975.6], [-2149.6, 3975], [-2149.5, 3983.1], [-2147.4, 3983.1], [-2147.1, 4000.1], [-2154.7, 4000.3]]);
  const LOW = 9.4, HIGH = 14.6, foot = -drop - 0.5;
  // The church hall: a closed cube over lower blocks.
  for (const e of edges(outline)) wall(f, e, foot, LOW, RAW);
  const C = (r) => { const c = r.reduce(([x, z], v) => [x + v[0] / r.length, z + v[1] / r.length], [0, 0]); return c; };
  lid(f, outline, C(outline), LOW + 0.02, FELT); lip(f, outline, LOW);
  const cube = box(-10.5, 15.6, -12.2, 10.6);
  for (const e of edges(cube)) wall(f, e, e.n[0] > 0.5 || e.n[1] < -0.5 ? foot : LOW, HIGH, RAW);
  lid(f, cube, C(cube), HIGH + 0.02, FELT); lip(f, cube, HIGH);
  for (const e of edges(cube)) for (const y of [4.1, 7.6, 11.1]) f.block(...mid(e), ...e.n, e.len - 0.1, y, y + 0.035, 0.012, RAW_EDGE); // joints between the lifts of concrete
  // One opening at the ground, with panes set deep.
  f.window(17.7, 9.2, 1, 0, 0.5, 5.4, 2.9, { frame: IRON, fw: 0.08, out: 0.02, bars: [4, 0], bar: IRON, depth: 0.4, glass: LIT, lit: 0.6 });

  // The parish rooms run south from it: glass at the ground, a row of windows high up under red awnings.
  const PARISH = 7.6, link = from(CHURCH, [[-2175.1, 3999.9], [-2154.7, 3999.4], [-2154.6, 4014.7], [-2174.8, 4015.2]]), hall = from(CHURCH, [[-2169.6, 4015], [-2156.7, 4014.7], [-2156.3, 4043.9], [-2169.1, 4044.1]]);
  for (const [ring, top] of [[link, LOW - 0.6], [hall, PARISH]]) {
    for (const e of edges(ring)) {
      wall(f, e, foot, top, RAW);
      if (Math.abs(e.n[0]) < 0.5) continue; // the long sides, east and west
      const n = Math.floor((e.len - 1) / 2.6), y0 = p.ground(...mid(e).map((v, i) => v + e.n[i] * 1.5));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t;
        if (e.n[0] > 0) f.window(x, z, ...e.n, y0 + 0.5, 2.1, 2.1, { frame: IRON, fw: 0.08, out: 0.02, bars: [1, 0], bar: IRON, depth: 0.35, lit: 0.5 });
        if (top - 1.9 > y0 + 3) f.window(x, z, ...e.n, top - 1.9, 2.2, 1.05, { frame: IRON, fw: 0.06, out: 0.02, bars: [1, 0], bar: IRON, depth: 0.25, lit: 0.4 });
      }
      if (e.n[0] > 0 && ring === hall) { const m = mid(e); f.block(m[0] + 0.02, m[1], ...e.n, e.len - 2, top - 0.95, top - 0.72, 0.75, AWNING); }
    }
    lid(f, ring, C(ring), top + 0.02, FELT); lip(f, ring, top);
  }
  for (const [x, z, a, h] of [[-3, 22, 3, 1.6], [2, 34, 2.4, 1.3], [-14, 0, 2.2, 1.2]]) p.box(a, h, a * 0.8, RAW_EDGE, x, (x < -10 ? LOW : z > 28 ? PARISH : LOW - 0.6) + h / 2, z);

  // The bell tower: two bent slabs of concrete with a slit between them, open at the top where the bells hang.
  const [tx, tz] = TOWER, g = p.ground(tx, tz), H = g + 21, W = 2.1, T = 0.45, S = 0.42, B = H - 5;
  const slab = (x0, x1, z0, z1, y0, y1, hex = RAW) => p.block(tx + x0, tx + x1, y0, y1, tz + z0, tz + z1, hex);
  const down = g - 1.5;
  slab(-W, W, -W, -W + T, down, H); slab(-W, W, W - T, W, down, H);                       // closed sides
  for (const s of [-1, 1]) for (const q of [-1, 1]) slab(s > 0 ? W - T : -W, s > 0 ? W : -W + T, q > 0 ? S : -W + T, q > 0 ? W - T : -S, down, B); // either side of the slits
  slab(-W + T, W - T, -W + T, W - T, B - 0.3, B, RAW_EDGE); slab(-W + 0.6, W - 0.6, -W + T, W - T, down, B - 0.3, DARK);
  slab(-W, W, -W, W, H - 0.35, H, RAW);
  for (const [y, r] of [[B + 2.9, 0.75], [B + 1.2, 0.5]]) { p.box(0.14, 0.14, W * 2 - T, IRON, tx, y + 0.75, tz); p.cyl(r * 0.45, r, r * 1.25, 14, paint('#5f6b58', 'bronze'), tx, y, tz); }
}

function plant(p, f, drop) {
  const foot = -drop - 0.5, X0 = -10.6, X1 = 5.7, Z0 = -15.6, Z1 = 3.3, N = 4, w = (X1 - X0) / N; // the tall room, its high end to the south
  const high = (z) => 3.4 + ((z - Z0) / (Z1 - Z0)) * 6.4, CUT = 2.1, V = (x, y, z) => [x, y, z];
  for (let i = 0; i < N; i++) {
    // A saw-tooth: high on its east side, where a strip of glass looks out, and falling to the foot of the next one.
    const a = X1 - i * w, b = a - w, low = (z) => high(z) - CUT;
    f.quad(FELT, V(a, high(Z0), Z0), V(a, high(Z1), Z1), V(b, low(Z1), Z1), V(b, low(Z0), Z0), [-0.4, 1, -0.3]);
    if (i) f.quad(LIT, V(a, low(Z0), Z0), V(a, low(Z1), Z1), V(a, high(Z1), Z1), V(a, high(Z0), Z0), [1, 0, 0]);
    for (const [z, s] of [[Z0, -1], [Z1, 1]]) f.quad(YELLOW, V(a, foot, z), V(b, foot, z), V(b, low(z), z), V(a, high(z), z), [0, 0, s]);
    // Copper boards along the slanting edge and up both ends.
    const edge = (P, Q, h, d) => f.quad(COPPER, V(P[0] + d, P[1] - h, P[2]), V(Q[0] + d, Q[1] - h, Q[2]), V(Q[0] + d, Q[1] + 0.12, Q[2]), V(P[0] + d, P[1] + 0.12, P[2]), [1, 0, 0]);
    edge(V(a, high(Z0), Z0 - 0.3), V(a, high(Z1), Z1 + 0.3), i ? 0.55 : 0.85, 0.32);
    f.quad(COPPER, V(a + 0.32, high(Z0) + 0.12, Z0 - 0.3), V(a + 0.32, high(Z1) + 0.12, Z1 + 0.3), V(a - 0.5, high(Z1) + 0.06, Z1 + 0.3), V(a - 0.5, high(Z0) + 0.06, Z0 - 0.3), [0, 1, -0.3]);
    for (const [z, s] of [[Z0 - 0.3, -1], [Z1 + 0.3, 1]]) f.quad(COPPER, V(a + 0.32, high(z) - 0.5, z), V(b, low(z) - 0.5, z), V(b, low(z) + 0.1, z), V(a + 0.32, high(z) + 0.12, z), [0, 0, s]);
  }
  f.quad(YELLOW, V(X0, foot, Z0), V(X0, foot, Z1), V(X0, high(Z1) - CUT, Z1), V(X0, high(Z0) - CUT, Z0), [-1, 0, 0]);
  // The glass front to the east, in white frames that follow the slope.
  const M = 13, step = (Z1 - Z0) / M;
  f.quad(YELLOW, V(X1, foot, Z0), V(X1, foot, Z1), V(X1, 0.45, Z1), V(X1, 0.45, Z0), [1, 0, 0]);
  for (let i = 0; i <= M; i++) {
    const z = Z0 + i * step, z1 = z + step;
    p.box(0.16, high(z) - 0.9, 0.12, WHITE, X1 + 0.05, 0.45 + (high(z) - 0.9) / 2 - 0.05, z);
    if (i < M) f.quad(LIT, V(X1, 0.45, z), V(X1, 0.45, z1), V(X1, high(z1) - 0.3, z1), V(X1, high(z) - 0.3, z), [1, 0, 0]);
  }
  for (const y of [0.5, 2.6, 5.2]) { const s = Math.max(Z0, Z0 + ((y + 0.5 - 3.4) / 6.4) * (Z1 - Z0)); p.box(0.14, 0.1, Z1 - s, WHITE, X1 + 0.05, y, (Z1 + s) / 2); }
  // Low rooms to the south.
  const rooms = from(PLANT, [[-1828.3, 3805.9], [-1828.2, 3807.1], [-1825.6, 3807.1], [-1825.4, 3816.1], [-1855, 3815.9], [-1859.8, 3803.1], [-1830.6, 3803.8], [-1830.6, 3805.9]]), R = 3.6;
  for (const e of edges(rooms)) {
    wall(f, e, foot, R, YELLOW);
    if (e.len > 6) { const n = Math.floor(e.len / 3.4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f.window(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, ...e.n, 1.1, 1.7, 1.3, { frame: WHITE, fw: 0.08, out: 0.03, bars: [1, 0], bar: WHITE, lit: 0.3 }); } }
  }
  lid(f, rooms, [0, 10], R + 0.02, FELT); f.band(rooms, R - 0.35, R + 0.14, 0.12, COPPER);
  // The chimney.
  const [cx, cz] = STACK, g = p.ground(cx, cz), H = g + 39;
  p.cyl(1.32, 1.62, H - g + 1, 28, CHIMNEY, cx, (H + g - 1) / 2, cz);
  for (const y of [H - 0.9, H - 0.25]) p.cyl(1.45, 1.45, 0.3, 28, y > H - 0.5 ? IRON : CHIMNEY, cx, y, cz);
  p.cyl(1.05, 1.05, 0.12, 20, DARK, cx, H - 0.06, cz);
}
