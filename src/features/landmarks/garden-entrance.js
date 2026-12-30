// Trädgårdsföreningen's entrance at Slussgatan: the seed shop of 1875 with the gate and gatehouse of 1890, and behind them the stable
// of 1874 (now a café) and the pupils' house of 1868. Plans follow the map outlines. The two houses at the gate are read off street
// photos in the county's care plan for the park (2006), brown as the map has them today; in 2005 they were light ochre. The stable
// follows one photo of its gable and a description, the pupils' house a photo of one corner. The rest of those two is a guess, as are
// the looks of the garage of 1986, the sheds and the hut: the map has their plans only.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, LIT, rect } from './facade.js';

const TIMBER = paint('#8f6b4a', 0), LAP = paint('#5a4230', 0), UMBER = paint('#3d2a1e', 0), RUBBLE = paint('#8e877b', 'rubble'), GREEN = paint('#8fae9a', 'copper'), BRICK = paint('#8d5a45', 'brick');
const TAR = paint('#5a4232', 'wood'), TILE = paint('#a4573f', 'tile'), HATCH = paint('#b8793a', 'wood'), OAK = paint('#4a3222', 'wood'), DULL = paint('#6c7370', 'copper');
const RED = paint('#87644a', 0), RED_LAP = paint('#573b27', 0), PALE = paint('#e2dac6', 0), WHITE = paint('#eceae2', 0), IRON = paint('#202524', 0), POST = paint('#b9b2a4', 'step');

export default [
  { name: 'Trädgårdsföreningen, seed shop', at: [491, 27], origin: [491, 27], heading: -65.8, door: [-19.6, 0], fine: true, build: seedShop },
  { name: 'Trädgårdsföreningen, gatehouse', at: [504, 4], origin: [504, 4], heading: 0, door: [0, -3], fine: true, build: gatehouse,
    solids: [[-12, 1.9], [-6.9, -0.6]].map(([x, z]) => rect(x - 0.35, x + 0.35, z - 0.35, z + 0.35)) },
  { name: 'Trädgårdsföreningen, stable', at: [546, 66], origin: [546, 66], heading: 34, door: [8, 4.6], build: stable },
  { name: 'Trädgårdsföreningen, pupils\' house', at: [534, 35], origin: [534, 33], heading: 35, door: [-4, 5.6], build: pupilsHouse },
  { name: 'Trädgårdsföreningen, garage', at: [549.3, 42.1], origin: [549.3, 42.1], heading: 34, door: [-3.4, 0], build: garage },
  { name: 'Trädgårdsföreningen, sheds', at: [531.2, 52.3], also: [[531, 45.2], [531.3, 59.6]], origin: [531.2, 52.3], heading: 34.5, door: [-4.7, 0], build: sheds },
  { name: 'Trädgårdsföreningen, hut', at: [532.2, 78.4], origin: [532.2, 78.4], heading: 34.5, door: [0, 2.8], build: hut },
];

/** The point `t` metres along a wall and `d` in front of it. */
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];

/** Windows and doors of a house, and lying boards round them. */
export function boarded(f, lap) {
  const holes = new Map();
  return {
    open(e, t, y, w, h, o) {
      f.window(...on(e, t), ...e.n, y, w, h, o);
      if (!holes.has(e)) holes.set(e, []);
      const m = (o.fw ?? 0.16) - 0.01;
      holes.get(e).push([t - w / 2 - m, t + w / 2 + m, y - m - 0.1, y + h + m]);
    },
    laps(e, y0, y1, { t0 = () => 0, t1 = () => e.len, pitch = 0.2 } = {}) {
      const line = (a, b, y) => { if (b - a < 0.05) return; const p = on(e, a, 0.006), q = on(e, b, 0.006); f.quad(lap, [p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + 0.02, q[1]], [p[0], y + 0.02, p[1]], [e.n[0], 0, e.n[1]]); };
      for (let y = y0 + pitch; y < y1 - 0.04; y += pitch) {
        let a = t0(y);
        for (const [h0, h1] of (holes.get(e) ?? []).filter(([, , b, c]) => y > b && y < c).sort((p, q) => p[0] - q[0])) { line(a, h0, y); a = Math.max(a, h1); }
        line(a, t1(y), y);
      }
    },
  };
}

/** One slope of a roof, as a slab: from the ridge (v0, y0) down to the eaves (v1, y1) between u0 and u1; `X` = the ridge runs along x.
 * `verge` = which ends stand free and get a bargeboard. */
function slab(f, X, u0, u1, v0, y0, v1, y1, hex, board, verge = [true, true]) {
  const P = (u, y, v) => (X ? [u, y, v] : [v, y, u]), s = Math.sign(v1 - v0), up = P(0, Math.abs(v1 - v0), s * (y0 - y1)), T = 0.15;
  f.quad(hex, P(u0, y0 + T, v0), P(u1, y0 + T, v0), P(u1, y1 + T, v1), P(u0, y1 + T, v1), up);
  f.quad(board, P(u0, y0, v0), P(u1, y0, v0), P(u1, y1, v1), P(u0, y1, v1), up.map((q) => -q));
  f.quad(board, P(u0, y1 - 0.03, v1), P(u1, y1 - 0.03, v1), P(u1, y1 + T - 0.01, v1), P(u0, y1 + T - 0.01, v1), P(0, 0, s));
  [u0, u1].forEach((u, i) => {
    const o = i ? 1 : -1, low = verge[i] ? 0.14 : 0, out = u + (verge[i] ? o * 0.03 : 0);
    f.quad(board, P(out, y0 - low, v0), P(out, y0 + T + low / 4, v0), P(out, y1 + T + low / 4, v1), P(out, y1 - low, v1), P(o, 0, 0));
    if (verge[i]) f.quad(board, P(u - o * 0.05, y0 - low, v0), P(u - o * 0.05, y0, v0), P(u - o * 0.05, y1, v1), P(u - o * 0.05, y1 - low, v1), P(-o, 0, 0));
  });
}

/** Saddle roof over u0..u1, v0..v1 with its eaves line on the walls at `eave`. */
function saddle(f, X, u0, u1, v0, v1, eave, ridge, hex, board, over = 0.6, end = 0.6, verge = [true, true]) {
  const m = (v0 + v1) / 2, k = (ridge - eave) / (m - v0), a = u0 - (verge[0] ? end : 0), b = u1 + (verge[1] ? end : 0);
  slab(f, X, a, b, m, ridge, v0 - over, eave - k * over, hex, board, verge); slab(f, X, a, b, m, ridge, v1 + over, eave - k * over, hex, board, verge);
}

function seedShop(p, f, drop) {
  const N = -18.6, S = 18.1, E = -7.3, W = 7.15, FOOT = 0.45, EAVE = 4.4, RIDGE = 8.5, mid = (E + W) / 2, k = (RIDGE - EAVE) / (W - mid);
  const ring = [[N, E], [-15.7, E], [-15.7, -8.3], [-7.5, -8.3], [-7.5, -4], [2.2, -4], [2.2, E], [S, E], [S, W], [N, W]], e = edges(ring), top = RIDGE - k * (mid + 4);
  const b = boarded(f, LAP), sash = { frame: UMBER, fw: 0.14, out: 0.07, bars: [1, 1], bar: PALE, sill: 0.16, lit: 0.6, depth: 0.12 }, door = { ...sash, sill: 0, glass: OAK, bars: [1, 1], panes: true, bar: UMBER };
  f.band(ring, -drop, FOOT, 0.12, RUBBLE); f.walls(ring, FOOT, EAVE, TIMBER); f.band(ring, FOOT, FOOT + 0.22, 0.1, UMBER);
  for (const [i, d] of e.entries()) { if (d.len > 1.5) for (const t of [0.1, d.len - 0.1]) f.block(...on(d, t), ...d.n, 0.2, FOOT + 0.2, EAVE, 0.045, UMBER); if (i !== 4) f.block(...on(d, d.len / 2), ...d.n, d.len, 3.86, 4.0, 0.04, UMBER); }
  const [, , wing, , recess, , east, south, west, north] = e;
  // Along the moat, the park path and in the recess between the wings.
  for (let i = 0; i < 11; i++) if (i === 5) { b.open(west, 18.35, FOOT + 0.1, 1.3, 2.6, door); p.steps(...on(west, 18.35, 0.1), ...west.n, 2.2, FOOT + 0.1, 1); } else b.open(west, 1.67 + i * 3.336, 1.3, 1.1, 2.1, sash);
  for (const t of [2.2, 6.1, 9.9, 13.7]) b.open(east, t, 1.3, 1.1, 2.1, sash);
  for (const t of [2.6, 5.6]) b.open(wing, t, 1.3, 1.1, 2.1, sash);
  for (const t of [1.5, 8.2]) b.open(recess, t, 1.3, 1.1, 2.1, sash);
  b.open(recess, 4.85, FOOT + 0.1, 1.5, 2.6, door); p.steps(...on(recess, 4.85, 0.1), ...recess.n, 2.4, FOOT + 0.1, 0.9);
  for (const [i, d] of e.entries()) if (d.len > 0.8) b.laps(d, FOOT + 0.2, i === 4 ? top : EAVE);
  // Gables: north to Slussgatan with a shop window under its own little roof, south with a flight of steps.
  const gable = (x, s, face, v) => {
    const over = (y) => (y - EAVE) / k, h = boarded(f, LAP), g = { a: [x, E], b: [x, W], n: [s, 0], len: W - E }, c = g.len / 2;
    f.tri(TIMBER, [x, EAVE, E], [x, EAVE, W], [x, RIDGE, mid], [s, 0, 0]);
    h.open(g, c, 5.55, 3, 0.95, { ...sash, bars: [3, 0], sill: 0.12 }); h.laps(g, EAVE, RIDGE - 0.4, { t0: over, t1: (y) => g.len - over(y) });
    f.block(x, mid, s, 0, W - E, EAVE - 0.06, EAVE + 0.14, 0.09, UMBER);
    for (let i = 0; i < 48; i++) f.block(x, E + 0.15 + i * 0.3, s, 0, 0.15, EAVE - 0.2, EAVE - 0.06, 0.06, UMBER); // toothed board
    for (const z of [E + 0.25, W - 0.25]) p.limb([x, EAVE - 1, z], [x + s * 0.62, EAVE - 0.12, z], 0.06, 0.06, UMBER, 5);
    p.limb([x + s * 0.6, RIDGE - 1.1, mid], [x + s * 0.6, RIDGE + 0.55, mid], 0.05, 0.05, UMBER, 5); p.limb([x + s * 0.6, RIDGE - 0.75, mid - 1.25], [x + s * 0.6, RIDGE - 0.75, mid + 1.25], 0.05, 0.05, UMBER, 5);
  };
  gable(N, -1); gable(S, 1);
  const across = (d, z) => Math.abs(d.a[1] - z); // walls across the house, by local z
  b.open(north, across(north, -4.2), 1.2, 1.1, 2.1, sash); b.open(north, across(north, 4.7), FOOT + 0.1, 1.25, 2.7, door); p.steps(N - 0.1, 4.7, -1, 0, 2, FOOT + 0.1, 0.7);
  for (const z of [-4.6, -1, 2.4]) b.open(south, across(south, z), 1.3, 1.1, 2.1, sash);
  b.open(south, across(south, 5.4), FOOT + 0.1, 1.1, 2.6, door); p.steps(S + 0.1, 5.4, 1, 0, 1.7, FOOT + 0.1, 0.9);
  const bay = [[N + 0.05, -2.1], [N - 0.85, -1.4], [N - 0.85, 1.6], [N + 0.05, 2.3]], glass = bay.map(([x, z]) => [x + 0.04, z * 0.98 + 0.002]);
  f.band(bay, -drop, 0.3, 0.05, RUBBLE); f.walls(bay, 0.3, 0.85, UMBER); f.walls(glass, 0.85, 3.2, LIT); f.walls(bay, 3.2, 3.5, UMBER); f.band(bay, 0.8, 0.92, 0.07, UMBER); f.band(bay, 3.45, 3.6, 0.16, UMBER);
  for (const d of edges(bay).slice(0, 3)) for (let i = 0, n = d.len > 2 ? 3 : 1; i <= n; i++) f.block(...on(d, (d.len * i) / n, -0.02), ...d.n, 0.11, 0.85, 3.2, 0.06, UMBER);
  f.slope(p.grow(bay, 0.2), [[N, -1.5], [N - 0.1, -1.2], [N - 0.1, 1.4], [N, 1.7]], 3.6, 4.05, GREEN);
  // The recess: a taller wall under the same long roof, with the cheeks of the wings on either side.
  f.quad(TIMBER, [-7.5, EAVE, -4], [2.2, EAVE, -4], [2.2, top, -4], [-7.5, top, -4], [0, 0, -1]);
  for (const [x, s] of [[-7.5, 1], [2.2, -1]]) f.tri(TIMBER, [x, EAVE, E], [x, EAVE, -4], [x, top, -4], [s, 0, 0]);
  const O = 0.75, low = EAVE - k * O;
  slab(f, true, N - 0.7, S + 0.7, mid, RIDGE, W + O, low, GREEN, UMBER);
  slab(f, true, N - 0.7, -7.3, mid, RIDGE, E - O, low, GREEN, UMBER, [true, true]); slab(f, true, 2, S + 0.7, mid, RIDGE, E - O, low, GREEN, UMBER, [true, true]);
  slab(f, true, -7.3, 2, mid, RIDGE, -4 - O, top - k * O, GREEN, UMBER, [false, false]);
  for (const [z, s, spans] of [[W, 1, [[N, S]]], [E, -1, [[N, -15.8], [2.2, S]]]]) for (const [a, c] of spans) {
    for (let x = a + 0.4, n = Math.max(1, Math.round((c - a - 0.8) / 1.7)), i = 0; i <= n; i++) { const u = x + ((c - a - 0.8) * i) / n; p.limb([u, EAVE - 0.95, z], [u, low + 0.02, z + s * 0.6], 0.05, 0.05, UMBER, 4); }
    p.limb([a - 0.6, low + 0.06, z + s * (O + 0.07)], [c + 0.6, low + 0.06, z + s * (O + 0.07)], 0.07, 0.07, UMBER, 6);
  }
  f.drain(east, 0.5, -drop, low, { out: 0.16, hex: UMBER }); f.drain(west, 0.5, -drop, low, { out: 0.16, hex: UMBER }); f.drain(west, west.len - 0.5, -drop, low, { out: 0.16, hex: UMBER });
  // The wing by the path with a gable of its own.
  const wx = -11.6, WR = 6.75;
  f.tri(TIMBER, [-15.7, EAVE, -8.3], [-7.5, EAVE, -8.3], [wx, WR, -8.3], [0, 0, -1]); f.block(wx, -8.3, 0, -1, 8.2, EAVE - 0.06, EAVE + 0.14, 0.09, UMBER);
  f.window(wx, -8.3, 0, -1, 5, 1.5, 0.75, { ...sash, bars: [2, 0], sill: 0.1 });
  saddle(f, false, -8.3, mid, -15.7, -7.5, EAVE, WR, GREEN, UMBER, 0.65, 0.7, [true, false]);
  for (const [x, z] of [[-12.4, mid + 0.5], [9, mid - 0.4]]) f.chimney(x, z, RIDGE - 0.6, RIDGE + 1.15, 0.95, 0.75, BRICK);
}

function gatehouse(p, f, drop) {
  const house = rect(-2, 4.5, -2.75, 2.95), kiosk = rect(-4.5, -2, -2.4, 2.6), b = boarded(f, LAP), [n, e, s, w] = edges(house), EAVE = 3, RIDGE = 4.65, mid = 0.1;
  const sash = { frame: UMBER, fw: 0.13, out: 0.07, bars: [1, 1], bar: PALE, sill: 0.14, lit: 0.6, depth: 0.12 };
  f.band(house, -drop, 0.25, 0.08, RUBBLE); f.walls(house, 0.25, EAVE, TIMBER); f.band(house, 0.25, 0.42, 0.07, UMBER);
  for (const t of [1.7, 4.8]) b.open(n, t, 1.05, 0.95, 1.4, sash);
  b.open(s, 1.6, 1.05, 0.95, 1.4, sash); b.open(s, 4.7, 0.27, 0.95, 2.1, { ...sash, sill: 0, glass: OAK, panes: true, bar: UMBER }); b.open(e, e.len / 2, 1.05, 0.95, 1.4, sash);
  for (const d of [n, e, s, w]) { b.laps(d, 0.4, EAVE); for (const t of [0.09, d.len - 0.09]) f.block(...on(d, t), ...d.n, 0.18, 0.4, EAVE, 0.045, UMBER); }
  for (const [x, q] of [[-2, -1], [4.5, 1]]) f.tri(TIMBER, [x, EAVE, -2.75], [x, EAVE, 2.95], [x, RIDGE, mid], [q, 0, 0]);
  saddle(f, true, -2, 4.5, -2.75, 2.95, EAVE, RIDGE, GREEN, UMBER, 0.6, 0.6); f.chimney(0.6, mid, RIDGE - 0.3, RIDGE + 0.95, 0.6, 0.6, BRICK);
  // Ticket office: a white glazed box with a flat roof and a wide moulding.
  f.band(kiosk, -drop, 0.7, 0.03, WHITE); f.walls(kiosk, 0.7, 2.35, LIT); f.walls(kiosk, 2.35, 2.7, WHITE); f.band(kiosk, 2.62, 2.85, 0.22, WHITE); f.quad(DULL, [-4.5, 2.84, -2.4], [-2, 2.84, -2.4], [-2, 2.84, 2.6], [-4.5, 2.84, 2.6], [0, 1, 0]);
  for (const d of edges(kiosk)) if (d.n[0] < 0.5) for (let i = 0, m = Math.round(d.len / 0.85); i <= m; i++) f.block(...on(d, (d.len * i) / m), ...d.n, 0.09, 0.7, 2.4, 0.04, WHITE);
  // The gate: two stone posts, an iron arch over them, both leaves standing open, and railings to the houses.
  const A = [-12, 1.9], B = [-6.9, -0.6], g = p.ground, bars = (a, c, h) => {
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]), m = Math.max(2, Math.round(L / 0.14));
    for (let i = 0; i <= m; i++) { const x = a[0] + ((c[0] - a[0]) * i) / m, z = a[1] + ((c[1] - a[1]) * i) / m, y = g(x, z); p.limb([x, y + 0.08, z], [x, y + h + (i % 2 ? 0.12 : 0), z], 0.013, 0.013, IRON, 4); }
    for (const v of [0.18, 0.75, h - 0.1]) p.limb([a[0], g(...a) + v, a[1]], [c[0], g(...c) + v, c[1]], 0.022, 0.022, IRON, 4);
  };
  for (const [x, z] of [A, B]) { const y = g(x, z); p.box(0.62, 3, 0.62, POST, x, y + 1.2, z); p.box(0.8, 0.16, 0.8, POST, x, y + 2.75, z); p.box(0.74, 0.35, 0.74, POST, x, y + 0.17, z); p.ball(0.2, POST, x, y + 3, z); }
  const u = [(B[0] - A[0]) / 5.68, (B[1] - A[1]) / 5.68], v = [-u[1], u[0]], y0 = Math.max(g(...A), g(...B)) + 2.7;
  const arc = (r, i) => { const a = Math.PI - (Math.PI * i) / 16; return [(A[0] + B[0]) / 2 + u[0] * Math.cos(a) * 2.6, y0 + 0.25 + Math.sin(a) * r, (A[1] + B[1]) / 2 + u[1] * Math.cos(a) * 2.6]; };
  for (let i = 0; i < 16; i++) { p.limb(arc(1.5, i), arc(1.5, i + 1), 0.03, 0.03, IRON, 5); p.limb(arc(1, i), arc(1, i + 1), 0.025, 0.025, IRON, 5); if (i) p.limb(arc(1, i), arc(1.5, i), 0.014, 0.014, IRON, 4); }
  for (const [q, s2] of [[A, 1], [B, -1]]) { const a = [q[0] + u[0] * s2 * 0.4, q[1] + u[1] * s2 * 0.4]; bars(a, [a[0] + v[0] * 2.3 + u[0] * s2 * 0.25, a[1] + v[1] * 2.3 + u[1] * s2 * 0.25], 2); }
  bars([A[0] - u[0] * 0.35, A[1] - u[1] * 0.35], [-13.5, 2.75], 1.9); bars([B[0] + u[0] * 0.35, B[1] + u[1] * 0.35], [-4.55, -1.7], 1.9);
}

function stable(p, f, drop) {
  const wing = rect(-13.2, -3.7, -6, 5.9), low = rect(-3.7, 19.7, -4.55, 4.25), W = edges(wing), L = edges(low), o = { frame: UMBER, fw: 0.12, out: 0.06, bars: [1, 2], bar: PALE, sill: 0.12, lit: 0.6, depth: 0.12 };
  const EAVE = 3.5, RIDGE = 6.5, cx = -8.45, le = 2.95, lr = 5.35;
  for (const [r, y] of [[wing, EAVE], [low, le]]) { f.band(r, -drop, 0.4, 0.08, RUBBLE); f.walls(r, 0.4, y, TAR); f.band(r, 0.4, 0.55, 0.06, UMBER); }
  for (const [z, s, i] of [[-6, -1, 0], [5.9, 1, 2]]) {
    f.tri(TAR, [-13.2, EAVE, z], [-3.7, EAVE, z], [cx, RIDGE, z], [0, 0, s]); f.block(cx, z, 0, s, 9.5, EAVE - 0.08, EAVE + 0.1, 0.07, UMBER);
    // Hayloft doors in the gable, standing half open.
    f.window(cx, z, 0, s, 4.05, 1.1, 1.25, { ...o, bars: [1, 1], sill: 0 }); for (const q of [-1, 1]) f.block(cx + q * 1.05, z, 0, s, 0.62, 4, 5.3, 0.09, HATCH);
    f.row(W[i], 3, 1.15, 1.15, 1.6, o);
  }
  f.row(W[3], 4, 1.15, 1.1, 1.6, { ...o, at: (i) => (i === 2 ? { glass: HATCH, sill: 0, bars: [1, 1], planks: true } : {}) });
  saddle(f, false, -6, 5.9, -13.2, -3.7, EAVE, RIDGE, TILE, UMBER, 0.7, 0.7);
  // The low part between the old wings: glazed doors to the rose garden, small stable windows behind.
  f.row(L[2], 7, 0.42, 1.7, 2.1, { ...o, sill: 0, bars: [1, 2], lit: 1, margin: 0.8 }); f.row(L[0], 8, 1.5, 0.9, 0.9, { ...o, bars: [1, 1], margin: 0.6 });
  f.tri(TAR, [19.7, le, -4.55], [19.7, le, 4.25], [19.7, lr, -0.15], [1, 0, 0]); f.row(L[1], 2, 1.15, 1.1, 1.5, o);
  saddle(f, true, -4, 19.7, -4.55, 4.25, le, lr, TILE, UMBER, 0.6, 0.6, [false, true]);
  for (const [x, z, y] of [[cx, -2.4, RIDGE], [10, -0.15, lr]]) f.chimney(x, z, y - 0.4, y + 1, 0.8, 0.7, BRICK);
}

function pupilsHouse(p, f, drop) {
  const main = rect(-9.55, 12.4, -2.65, 5.4), ell = rect(-9.55, -0.75, -6.5, -2.65), b = boarded(f, RED_LAP), [n, e, s, w] = edges(main), EAVE = 6.1, RIDGE = 8.6, mid = 1.375;
  const o = { frame: PALE, fw: 0.13, out: 0.07, bars: [1, 2], bar: PALE, sill: 0.14, hood: 0.14, lit: 0.5, depth: 0.12 }, door = { ...o, sill: 0, glass: OAK, bars: [1, 1], panes: true };
  f.band(main, -drop, 0.5, 0.1, RUBBLE); f.walls(main, 0.5, EAVE, RED); f.band(main, 0.5, 0.68, 0.08, PALE); f.band(main, 3.45, 3.62, 0.06, PALE);
  for (const [d, m, at] of [[s, 7, 2], [n, 7, 9]]) for (let i = 0; i < m; i++) {
    const t = (d.len * (i + 0.5)) / m;
    if (i === at) { b.open(d, t, 0.6, 1.2, 2.5, door); p.steps(...on(d, t, 0.1), ...d.n, 2, 0.6, 0.8); } else if (d === s || on(d, t)[0] > 0) b.open(d, t, 1.25, 1.05, 1.75, o);
    b.open(d, t, 4.05, 1.05, 1.5, o);
  }
  for (const d of [e, w]) for (const t of [2.4, 5.6]) for (const [y, h] of [[1.25, 1.75], [4.05, 1.5]]) b.open(d, t, y, 1.05, h, o);
  for (const d of [n, e, s, w]) { b.laps(d, 0.68, 3.45); b.laps(d, 3.62, EAVE); for (const t of [0.11, d.len - 0.11]) f.block(...on(d, t), ...d.n, 0.22, 0.6, EAVE, 0.05, PALE); }
  for (const [x, q] of [[-9.55, -1], [12.4, 1]]) { f.tri(RED, [x, EAVE, -2.65], [x, EAVE, 5.4], [x, RIDGE, mid], [q, 0, 0]); f.block(x, mid, q, 0, 8.05, EAVE - 0.05, EAVE + 0.1, 0.06, PALE); f.window(x, mid, q, 0, 6.8, 0.8, 0.9, { ...o, bars: [1, 1], hood: 0 }); }
  saddle(f, true, -9.55, 12.4, -2.65, 5.4, EAVE, RIDGE, DULL, PALE, 0.55, 0.5);
  // Lower back part under a lean-to roof, in upright boards.
  const [en, ee, , ew] = edges(ell);
  f.band(ell, -drop, 0.5, 0.08, RUBBLE); f.walls(ell, 0.5, 2.9, TAR); f.row(en, 3, 1.3, 1, 1.3, { ...o, hood: 0, skip: (i) => i === 1 });
  f.window(...on(en, en.len / 2), ...en.n, 0.55, 0.95, 2.05, { ...door, hood: 0 }); p.steps(...on(en, en.len / 2, 0.08), ...en.n, 1.5, 0.54, 0.6);
  for (const d of [ee, ew]) f.tri(TAR, [d.a[0], 2.9, -6.5], [d.a[0], 2.9, -2.65], [d.a[0], 3.95, -2.65], [d.n[0], 0, 0]);
  slab(f, true, -9.9, -0.4, -2.6, 3.95, -6.95, 2.76, DULL, PALE);
  for (const x of [-4.5, 6.5]) f.chimney(x, mid, RIDGE - 0.4, RIDGE + 1.05, 0.95, 0.7, BRICK);
}

/** Plain outbuilding in upright boards under a saddle roof. */
function shed(f, drop, r, X, eave, ridge, roof) {
  const [[x0, z0], , [x1, z1]] = r, m = X ? (z0 + z1) / 2 : (x0 + x1) / 2;
  f.band(r, -drop, 0.25, 0.05, RUBBLE); f.walls(r, 0.25, eave, TAR); for (const e of edges(r)) for (const t of [0.08, e.len - 0.08]) f.block(...on(e, t), ...e.n, 0.16, 0.25, eave, 0.04, UMBER);
  for (const s of [-1, 1]) { const u = X ? (s < 0 ? x0 : x1) : s < 0 ? z0 : z1; if (X) f.tri(TAR, [u, eave, z0], [u, eave, z1], [u, ridge, m], [s, 0, 0]); else f.tri(TAR, [x0, eave, u], [x1, eave, u], [m, ridge, u], [0, 0, s]); }
  if (X) saddle(f, true, x0, x1, z0, z1, eave, ridge, roof, UMBER, 0.4, 0.4); else saddle(f, false, z0, z1, x0, x1, eave, ridge, roof, UMBER, 0.4, 0.4);
  return edges(r);
}
const GATE = { frame: UMBER, fw: 0.12, out: 0.05, bars: [1, 1], glass: OAK, planks: true, depth: 0.1 }, PANE = { frame: UMBER, fw: 0.1, out: 0.05, bars: [1, 1], bar: PALE, lit: 0.2, depth: 0.1 };

function garage(p, f, drop) {
  const [n, e, s, w] = shed(f, drop, rect(-3.2, 3.2, -6.4, 6.4), false, 2.9, 4.9, TILE);
  for (const d of [n, s]) f.window(...on(d, d.len / 2), ...d.n, 0.1, 2.9, 2.4, GATE);
  f.row(e, 4, 1.3, 1, 1, PANE); f.row(w, 4, 1.3, 1, 1, { ...PANE, skip: (i) => i === 1 }); f.window(...on(w, w.len * 0.375), ...w.n, 0.1, 1, 2.1, GATE);
}

function sheds(p, f, drop) { // three in a stepping row
  for (const [x, z] of [[3.8, -6], [0, 0], [-3.9, 6]]) {
    const y = p.ground(x - 4.7, z), g = shed(f, drop, rect(x - 4.55, x + 4.55, z - 2.95, z + 2.95), true, 2.6 + Math.max(0, y), 4.1 + Math.max(0, y), DULL);
    f.window(...on(g[3], g[3].len / 2), -1, 0, y + 0.1, 2.3, 2.2, GATE); f.window(...on(g[1], g[1].len / 2), 1, 0, Math.max(0, y) + 1.3, 1.2, 0.8, PANE);
  }
}

function hut(p, f, drop) {
  const [n, e, s, w] = shed(f, drop, rect(-2.4, 2.4, -2.5, 2.5), true, 2.4, 3.6, DULL);
  f.window(...on(s, 1.4), ...s.n, 0.15, 0.95, 2.05, GATE); f.window(...on(s, 3.5), ...s.n, 1.1, 1.1, 1, PANE); for (const d of [n, e, w]) f.window(...on(d, d.len / 2), ...d.n, 1.2, 1, 0.9, PANE);
}
