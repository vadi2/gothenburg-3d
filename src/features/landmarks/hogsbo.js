// Högsbo, after photographs in the city museum's book on the modern city: the church of 1966 in raw concrete with its bell tower standing
// free, and the heating plant of 1960 on Marklandsgatan, saw-teeth edged in copper with a south end of glass, and a round brick chimney. And the parking
// deck of Högsbohöjd, after the aerial photo. Plans and most heights are the city's survey (Baskarta); the backs are guesses.
import { paint } from '../../core/landmark-kit.js';
import { LIT, edges, lid, wall } from './facade.js';

const RAW = paint('#8f8c84', 'step'), RAW_EDGE = paint('#7c7870', 'step'), FELT = paint('#4a4e50', 'roofing'), PALE = paint('#bdc3c3', 'roofing'), SLAB = paint('#8e8c86', 'step'), ASPHALT = paint('#77777a', 'step'), PAINT = paint('#c9c9c4', 0), SHEET = paint('#8b9296', 0), GLASS = paint('#4c585d', 0), IRON = paint('#2b2e30', 0), DARK = paint('#17191b', 0), AWNING = paint('#8c2f33', 0);
const COPPER = paint('#8fa693', 'copper'), YELLOW = paint('#99896c', 'brick'), CHIMNEY = paint('#8b7162', 'brick'), BRONZE = paint('#5f6b58', 'bronze'), WHITE = paint('#dcdcd6', 0);

const CHURCH = [-2165, 3987], PLANT = [-1762, 3898.2], DECK = [-3314.4, 3865.8];
const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const TOWER = [21.5, -18.2], BELL = [2.95, 1.7, 0.45, 0.95], STACK = [10.8, -6.4]; // BELL: half its width and depth, how thick the slabs are, half the slit
const from2 = ([ox, oz], list) => list.map(([[x0, z0], [x1, z1], ...rest]) => [[x0 - ox, z0 - oz], [x1 - ox, z1 - oz], ...rest]);
const WINGS = [[[-1759.3, 3911], [-1731.9, 3922.6], [0.39, -0.921], true], [[-1770.3, 3883.7], [-1758.5, 3856.3], [0.918, 0.396], false]]; // from, to, the way they face, windows?
const HUTS = [[[-3343.3, 3865.2], [-3342, 3858.2], [-3339.5, 3858.7], [-3340.7, 3865.7]], [[-3322.1, 3868.9], [-3320.7, 3860.6], [-3318.1, 3861], [-3319.5, 3869.4]], [[-3286.9, 3875.2], [-3285.3, 3866.8], [-3282.8, 3867.3], [-3284.3, 3875.7]]];
const behind = ([[x0, z0], [x1, z1], [nx, nz]]) => [[x0, z0], [x1, z1], [x1 - nx * 0.35, z1 - nz * 0.35], [x0 - nx * 0.35, z0 - nz * 0.35]];

export default [
  { name: 'Högsbo church', at: CHURCH, also: [[-2165, 4007], [-2163, 4029]], origin: CHURCH, heading: 0, door: [18.5, 6], build: church,
    solids: [box(TOWER[0] - BELL[0], TOWER[0] + BELL[0], TOWER[1] - BELL[1], TOWER[1] + BELL[1])] },
  { name: 'Heating plant', at: PLANT, origin: PLANT, heading: 0, door: [4, -4], build: plant,
    solids: [box(STACK[0] - 1.7, STACK[0] + 1.7, STACK[1] - 1.7, STACK[1] + 1.7), ...from2(PLANT, WINGS).map(behind)] },
  { name: 'Parking deck', at: DECK, origin: DECK, heading: 0, door: [47, 8], build: deck },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lip = (f, ring, y) => f.band(ring, y - 0.28, y + 0.18, 0.05, RAW_EDGE);

function church(p, f, drop) {
  const outline = from(CHURCH, [[-2154.7, 3999.4], [-2175.1, 3999.9], [-2175, 3994.7], [-2179.8, 3994.8], [-2180, 3982.1], [-2182, 3982.1], [-2182.2, 3974.1], [-2178.1, 3974], [-2178, 3975.6], [-2149.6, 3975], [-2149.5, 3983.1], [-2147.4, 3983.1], [-2147.1, 4000.1], [-2154.7, 4000.3]]);
  const LOW = 9.4, HIGH = 14.6, foot = -drop - 0.5;
  // The church hall: a closed cube over lower blocks.
  for (const e of edges(outline)) wall(f, e, foot, LOW, RAW);
  const C = (r) => { const c = r.reduce(([x, z], v) => [x + v[0] / r.length, z + v[1] / r.length], [0, 0]); return c; };
  lid(f, outline, C(outline), LOW + 0.02, PALE); lip(f, outline, LOW);
  const cube = box(-10.5, 15.6, -12.2, 10.6);
  for (const e of edges(cube)) wall(f, e, e.n[0] > 0.5 || e.n[1] < -0.5 ? foot : LOW, HIGH, RAW);
  lid(f, cube, C(cube), HIGH + 0.02, PALE); lip(f, cube, HIGH);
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
    lid(f, ring, C(ring), top + 0.02, PALE); lip(f, ring, top);
  }
  for (const [x, z, a, h] of [[-3, 22, 3, 1.6], [2, 34, 2.4, 1.3], [-14, 0, 2.2, 1.2]]) p.box(a, h, a * 0.8, RAW_EDGE, x, (x < -10 ? LOW : z > 28 ? PARISH : LOW - 0.6) + h / 2, z);

  // The bell tower: two bent slabs of concrete with a slit right through between them, open at the top where the bells hang. Plan and height are surveyed (30 m).
  const [tx, tz] = TOWER, g = p.ground(tx, tz), H = g + 30.1, B = H - 5.5, [W, D, T, S] = BELL;
  const slab = (x0, x1, z0, z1, y0, y1, hex = RAW) => p.block(tx + x0, tx + x1, y0, y1, tz + z0, tz + z1, hex);
  const down = g - 1.5;
  for (const s of [-1, 1]) {
    const x = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    slab(...x(W - T, W), -D, D, down, H);
    for (const [z0, z1] of [[-D, -D + T], [D - T, D]]) slab(...x(S, W - T), z0, z1, down, H);
  }
  slab(-W, W, -D, D, H - 0.35, H + 0.05, PALE);
  for (const [y, r] of [[B + 3.2, 0.75], [B + 1.2, 0.55]]) { p.box(S * 2 + 0.3, 0.14, 0.14, IRON, tx, y + r * 0.7, tz); p.cyl(r * 0.45, r, r * 1.25, 14, BRONZE, tx, y, tz); }
}

/**
 * Six saw-teeth in a fan round a lawn that lies 3 m below the road behind them. The roof's outline and its inner height are surveyed (Baskarta), the outer height
 * is read off the photo and the shadow in the aerial photo; the south end is the photo's, the other walls are guesses.
 */
function plant(p, f, drop) {
  const outer = from(PLANT, [[-1759.3, 3911], [-1764, 3908.6], [-1767.9, 3904.6], [-1770.7, 3899.9], [-1772.1, 3894.6], [-1772.1, 3889.1], [-1770.3, 3883.7]]); // from south to north
  const inner = from(PLANT, [[-1754.4, 3899.2], [-1756.1, 3898.1], [-1757.5, 3896.7], [-1758.6, 3894.8], [-1759.2, 3892.8], [-1759.3, 3890.8], [-1758.8, 3888.7]]);
  const foot = -drop - 0.5, LAWN = p.ground(3, 9), RIM = LAWN + 7, EAVE = LAWN + 3.5, N = outer.length - 1, CUT = [1.15, 0.5], OVER = 0.55; // CUT: how far each tooth falls to the next one, at the rim and at the eave
  const out = ([x, z], [x1, z1], by) => { const l = Math.hypot(x - x1, z - z1); return [x + ((x - x1) / l) * by, z + ((z - z1) / l) * by]; };
  const V = ([x, z], y) => [x, y, z];
  for (let i = 0; i < N; i++) {
    const a = out(outer[i], inner[i], OVER), b = out(outer[i + 1], inner[i + 1], OVER), c = out(inner[i + 1], outer[i + 1], OVER), d = out(inner[i], outer[i], OVER);
    const low = [RIM - CUT[0], EAVE - CUT[1]], south = [(a[1] - d[1]) * -1, (a[0] - d[0])], l = Math.hypot(...south), n = [south[0] / -l, 0, south[1] / -l]; // n: across the ridge, to the south
    if (n[2] < 0) { n[0] = -n[0]; n[2] = -n[2]; }
    f.quad(FELT, V(a, RIM), V(b, low[0]), V(c, low[1]), V(d, EAVE), [0, 1, 0]);
    f.quad(FELT, V(a, RIM - 0.25), V(b, low[0] - 0.25), V(c, low[1] - 0.25), V(d, EAVE - 0.25), [0, -1, 0]);
    // The high edge: a broad board of copper with a narrow top, over the roof of the tooth before.
    const deep = i ? [CUT[0], CUT[1]] : [0.75, 0.75], A = [a[0] + n[0] * 0.12, a[1] + n[2] * 0.12], D = [d[0] + n[0] * 0.12, d[1] + n[2] * 0.12], B = [a[0] - n[0] * 0.2, a[1] - n[2] * 0.2], C = [d[0] - n[0] * 0.2, d[1] - n[2] * 0.2];
    f.quad(COPPER, V(A, RIM - deep[0]), V(D, EAVE - deep[1]), V(D, EAVE + 0.12), V(A, RIM + 0.12), n);
    f.quad(COPPER, V(A, RIM + 0.12), V(D, EAVE + 0.12), V(C, EAVE + 0.12), V(B, RIM + 0.12), [0, 1, 0]);
    // Copper along the rim and the eave as well.
    for (const [P, Q, hp, hq] of [[a, b, RIM, low[0]], [d, c, EAVE, low[1]]]) f.quad(COPPER, V(P, hp - 0.4), V(Q, hq - 0.4), V(Q, hq + 0.1), V(P, hp + 0.1), P === a ? [a[0] - d[0], 0, a[1] - d[1]] : [d[0] - a[0], 0, d[1] - a[1]]);
    const away = [outer[i][0] - inner[i][0], outer[i][1] - inner[i][1]];
    f.quad(YELLOW, V(outer[i], foot), V(outer[i + 1], foot), V(outer[i + 1], low[0]), V(outer[i], RIM - 0.1), [away[0], 0, away[1]]);
    f.quad(YELLOW, V(inner[i], foot), V(inner[i + 1], foot), V(inner[i + 1], low[1]), V(inner[i], EAVE - 0.05), [-away[0], 0, -away[1]]);
  }
  f.quad(YELLOW, V(outer[N], foot), V(inner[N], foot), V(inner[N], EAVE - CUT[1]), V(outer[N], RIM - CUT[0]), [0, 0, -1]);
  // The south end: glass from the ground to the roof between white bars.
  const o = outer[0], q = inner[0], len = Math.hypot(o[0] - q[0], o[1] - q[1]), M = 14, at = (t) => [q[0] + (o[0] - q[0]) * t, q[1] + (o[1] - q[1]) * t], top = (t) => EAVE - 0.7 + (RIM - EAVE) * t, sill = LAWN + 0.35;
  const n = [(o[1] - q[1]) / len, -(o[0] - q[0]) / len].map((v, _, w) => (w[1] > 0 ? v : -v));
  f.quad(YELLOW, V(q, foot), V(o, foot), V(o, sill), V(q, sill), [n[0], 0, n[1]]);
  for (let i = 0; i <= M; i++) {
    if (i < M) f.quad(LIT, V(at(i / M), sill), V(at((i + 1) / M), sill), V(at((i + 1) / M), top((i + 1) / M)), V(at(i / M), top(i / M)), [n[0], 0, n[1]]);
    f.block(...at(i / M), ...n, 0.13, sill, top(i / M), 0.12, WHITE);
  }
  for (const y of [sill, LAWN + 2.6, LAWN + 4.9]) { const t0 = Math.max(0, (y + 0.1 - EAVE + 0.7) / (RIM - EAVE)); f.block(...at((1 + t0) / 2), ...n, len * (1 - t0), y, y + 0.1, 0.1, WHITE); }
  // Doors and windows on the side of the lawn.
  for (let i = 1; i < N; i++) { const a = inner[i], b = inner[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nn = [(b[1] - a[1]) / w, -(b[0] - a[0]) / w].map((v, _, k) => (k[0] > 0 ? v : -v)); f.window(...m, ...nn, LAWN + (i === 3 ? 0.05 : 1), 1.3, i === 3 ? 2.1 : 1.2, { frame: IRON, fw: 0.07, out: 0.02, bars: [1, 0], bar: IRON, lit: 0.4 }); }
  // The walls that hold up the road behind, running out from both ends: brick, the southern one with a row of windows.
  for (const [[x0, z0], [x1, z1], face, windows] of from2(PLANT, WINGS)) {
    const w = Math.hypot(x1 - x0, z1 - z0), many = Math.ceil(w / 3), P = (t) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t], h = (t) => Math.max(LAWN + 3.1 - 1.4 * t, p.ground(...P(t)) + 0.5);
    for (let i = 0; i < many; i++) {
      const a = P(i / many), b = P((i + 1) / many), ha = h(i / many), hb = h((i + 1) / many), t = 0.35, A = [a[0] - face[0] * t, a[1] - face[1] * t], B = [b[0] - face[0] * t, b[1] - face[1] * t];
      f.quad(YELLOW, V(a, foot), V(b, foot), V(b, hb), V(a, ha), [face[0], 0, face[1]]); f.quad(YELLOW, V(A, foot), V(B, foot), V(B, hb), V(A, ha), [-face[0], 0, -face[1]]);
      f.quad(COPPER, V(a, ha), V(b, hb), V(B, hb), V(A, ha), [0, 1, 0]);
      const m = P((i + 0.5) / many), y = p.ground(m[0] + face[0], m[1] + face[1]);
      if (windows && i < many * 0.6 && ha - y > 2.3) f.window(...m, ...face, y + 1.1, 1.2, 0.8, { frame: WHITE, fw: 0.07, out: 0.02, bars: [1, 0], bar: WHITE, lit: 0.3 });
    }
    f.quad(YELLOW, V([x1, z1], foot), V([x1 - face[0] * 0.35, z1 - face[1] * 0.35], foot), V([x1 - face[0] * 0.35, z1 - face[1] * 0.35], h(1)), V([x1, z1], h(1)), [x1 - x0, 0, z1 - z0]);
  }
  // The chimney: 3.5 m across at the foot and 39 m high, surveyed.
  const [cx, cz] = STACK, g = p.ground(cx, cz), H = g + 39;
  p.cyl(1.32, 1.75, H - g + 1, 28, CHIMNEY, cx, (H + g - 1) / 2, cz);
  for (const y of [H - 0.9, H - 0.25]) p.cyl(1.45, 1.45, 0.3, 28, y > H - 0.5 ? IRON : CHIMNEY, cx, y, cz);
  p.cyl(1.05, 1.05, 0.12, 20, DARK, cx, H - 0.06, cz);
}

/** Parking deck, -3314,3866: its top is surveyed level with the street in the east, and 3 m above the ground in the north and south. */
function deck(p, f, drop) {
  const ring = from(DECK, [[-3267.8, 3856.6], [-3273.9, 3890.3], [-3280.6, 3889.2], [-3360.7, 3875], [-3354.8, 3841.3]]), foot = -drop - 0.5, walls = edges(ring);
  const Y = Math.max(...ring.flatMap(([x, z], i) => [0, 0.25, 0.5, 0.75].map((t) => { const [u, v] = ring[(i + 1) % ring.length]; return p.ground(x + (u - x) * t, z + (v - z) * t); }))) + 0.15;
  for (const e of walls) wall(f, e, foot, Y, SLAB);
  lid(f, ring, [0, 0], Y, ASPHALT);
  const along = [Math.cos(0.1752), Math.sin(0.1752)], P = (u, v) => [u * along[0] - v * along[1], u * along[1] + v * along[0]]; // the long way, falling to the east; world z grows south
  // A kerb and a railing where it drops to the ground. The way in is from the street in the east.
  for (const e of walls) {
    if (e.n[0] > 0.7) continue;
    const m = mid(e);
    f.block(m[0] - e.n[0] * 0.3, m[1] - e.n[1] * 0.3, ...e.n, e.len, Y, Y + 0.25, 0.3, SLAB);
    f.block(m[0] - e.n[0] * 0.15, m[1] - e.n[1] * 0.15, ...e.n, e.len, Y + 1.02, Y + 1.08, 0.05, IRON); f.block(m[0] - e.n[0] * 0.15, m[1] - e.n[1] * 0.15, ...e.n, e.len, Y + 0.6, Y + 0.64, 0.03, IRON);
    const many = Math.round(e.len / 2.5);
    for (let i = 0; i <= many; i++) { const t = i / many; f.block(e.a[0] + (e.b[0] - e.a[0]) * t - e.n[0] * 0.15, e.a[1] + (e.b[1] - e.a[1]) * t - e.n[1] * 0.15, ...e.n, 0.05, Y + 0.2, Y + 1.05, 0.05, IRON); }
  }
  // Bays along both edges and on both sides of the middle, as in the aerial photo.
  for (let u = -42; u <= 42; u += 2.5) for (const v of [-14.2, -2.6, 2.6, 14.2]) { const c = P(u, v); f.block(...c, ...along, 4.9, Y - 0.02, Y + 0.015, 0.1, PAINT); }
  // Three stairs down, each under a sloping roof of sheet.
  for (const h of HUTS) {
    const r = from(DECK, h), c = r.reduce(([x, z], v) => [x + v[0] / 4, z + v[1] / 4], [0, 0]), top = (x, z) => Y + 2.9 + ((c[1] - z) / 4.2) * 0.45;
    for (const e of edges(r)) wall(f, e, Y - 0.1, top, e.n[1] > 0.7 ? GLASS : SHEET);
    lid(f, p.grow(r, 0.25), c, (x, z) => top(x, z) + 0.12, SHEET); lid(f, p.grow(r, 0.25), c, (x, z) => top(x, z) + 0.02, SHEET);
  }
}
