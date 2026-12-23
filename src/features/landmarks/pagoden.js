// Pagoden: the warehouse and offices of the tobacco monopoly on Gullbergs Strandgata, brown brick under a great bell-cast tile roof, rebuilt as
// offices in 2012. Bays, floor heights, roof line and dormers from the published elevations, colours and the brick lattice on the court side from
// photos; the long wings behind follow the outline on the map and the section. Local frame: x along the quay to the north-east, z away from the river.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, edges, rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';
import { planter } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const BRICK = paint('#81695d', 'brick'), DARK = paint('#66534b', 'brick'), STONE = paint('#b9b2a5', 'step'), PLASTER = flat('#d3cfc5'), TILE = paint('#63493f', 'tile'), GRANITE = paint('#8f9496', 'granite');
const CREAM = flat('#cfc79f'), OAK = flat('#a8672f'), OAK2 = flat('#8a5225'), IRON = flat('#3a3633'), COPPER = flat('#6d4636'), SOFFIT = flat('#dfe3e4'), ZINC = flat('#7d8283'), RAIL = flat('#a9adaf');
const L = 86.4, W = 32.1, BELT = 17.7, EAVE = 22.1, RIDGE = 34;

/** Window with many small panes in a flat stone frame that stands a little out of the brick. */
function window(w, [t0, t1, y0, y1], nx, ny, { rim = 0.42, depth = 0.24, frame = CREAM } = {}) {
  w.pane(t0, t1, y0, y1, { depth, n: nx, rails: Array.from({ length: ny - 1 }, (_, i) => y0 + ((y1 - y0) * (i + 1)) / ny), reveal: STONE, frame, bar: 0.075, lit: 0.55, blinds: 0.08 });
  if (!rim) return;
  for (const [a, b, c, d] of [[t0 - rim, t1 + rim, y0 - rim, y0], [t0 - rim, t1 + rim, y1, y1 + rim], [t0 - rim, t0, y0, y1], [t1, t1 + rim, y0, y1]]) w.quad(STONE, a, b, c, d, 0.09);
  w.ledge(STONE, t0 - rim, t1 + rim, y1 + rim, 0, 0.09); w.ledge(STONE, t0 - rim, t1 + rim, y0 - rim, 0, 0.09, DOWN);
}

/** Lattice of brick on edge over the glass, as on the court side. */
function lattice(w, t0, t1, y0, y1, step = 1.08, r = 0.115) {
  const h = y1 - y0, l = t1 - t0, { P, N } = w;
  for (const s of [1, -1]) for (let c = -h; c < l; c += step) { // the line t = c + y, or the same from the right
    const a = Math.max(0, -c), b = Math.min(h, l - c);
    if (b - a < 0.15) continue;
    const T = (y) => (s > 0 ? t0 + c + y : t1 - c - y), k = r * Math.SQRT2, q = (y, o) => P(Math.min(t1, Math.max(t0, T(y) + o)), y0 + y, 0.02);
    w.lattice.quad(DARK, q(a, -k), q(a, k), q(b, k), q(b, -k), N);
  }
}

/** Low half-round dormer on the slope: `P(u, y, d)` = along the eaves, height, distance in from the wall. */
function eyebrow(f, P, n, u, y, d, r, h, back) {
  const m = 8, ring = (k, e) => Array.from({ length: m + 1 }, (_, i) => { const a = (Math.PI * i) / m; return P(u - Math.cos(a) * (r + e), y + Math.sin(a) * (h + e), k); });
  const inner = ring(d, -0.16), front = ring(d - 0.12, 0), far = ring(d + back, 0.05), base = P(u, y, d);
  for (let i = 0; i < m; i++) {
    const a = (Math.PI * (i + 0.5)) / m, up = P(-Math.cos(a), Math.sin(a), 0).map((v, k) => v - P(0, 0, 0)[k]);
    f.tri(ROOM, base, inner[i], inner[i + 1], n);
    f.quad(CREAM, front[i], front[i + 1], inner[i + 1], inner[i], n);
    f.quad(TILE, front[i], front[i + 1], far[i + 1], far[i], up);
  }
  for (const i of [2, 4, 6]) rod(f, base, inner[i], 0.035, CREAM);
  f.quad(CREAM, P(u - r, y - 0.12, d - 0.13), P(u + r, y - 0.12, d - 0.13), P(u + r, y + 0.1, d - 0.13), P(u - r, y + 0.1, d - 0.13), n);
}

function mainHouse(p, f) {
  const S = rect(0, L, 0, W), E = edges(S), ROWS = [[1.9, 5.05, 4], [6.75, 9.5, 4], [11.15, 13.1, 3], [14.95, 16.65, 3]];
  let seed = 951;
  const attic = (w, n, a, l) => { // floor under the eaves: wide windows between white piers that spread out at the top
    const s = l / n;
    w.grid(DARK, BELT, EAVE, Array.from({ length: n }, (_, i) => [a + s * (i + 0.5) - s * 0.31, a + s * (i + 0.5) + s * 0.31]), [[18.55, 20.75]], (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 6, 3, { rim: 0.26 }), a, a + l);
    for (let i = 0; i <= n; i++) {
      const t = Math.min(a + l - 0.3, Math.max(a + 0.3, a + s * i)), { P, N } = w;
      w.box(PLASTER, t - 0.3, t + 0.3, BELT + 0.1, EAVE, 0, 0.4);
      for (let k = 0; k < 4; k++) { // the pier spreads into a bracket
        const g = (q) => 0.3 + 0.75 * (q / 4) ** 2, y = (q) => EAVE - 1.5 + (1.5 * q) / 4, o = (q) => 0.4 + 0.6 * (q / 4) ** 2;
        f.quad(PLASTER, P(t - g(k), y(k), o(k)), P(t + g(k), y(k), o(k)), P(t + g(k + 1), y(k + 1), o(k + 1)), P(t - g(k + 1), y(k + 1), o(k + 1)), N);
        for (const q of [-1, 1]) f.quad(PLASTER, P(t + q * g(k), y(k), 0), P(t + q * g(k), y(k), o(k)), P(t + q * g(k + 1), y(k + 1), o(k + 1)), P(t + q * g(k + 1), y(k + 1), 0), [q * (P(1, 0, 0)[0] - P(0, 0, 0)[0]), -0.6, q * (P(1, 0, 0)[2] - P(0, 0, 0)[2])]);
      }
    }
  };
  const brick = (e, n, doors) => {
    const w = onWall(f, e, 0, seed++), cols = w.cols(n, 2.75), s = e.len / n;
    w.quad(GRANITE, -0.12, e.len + 0.12, -1.5, 0.75, 0.12); w.ledge(GRANITE, -0.12, e.len + 0.12, 0.75, 0, 0.12);
    let t = 0; // the street floor bay by bay, for the doors in it
    for (let i = 0; i < n; i++) {
      const kind = doors[i], c = s * (i + 0.5), half = kind ? (kind === 'small' ? 0.95 : 2.35) : 1.375, [y0, y1] = kind ? [0.86, kind === 'small' ? 4.4 : 5.2] : ROWS[0];
      w.quad(BRICK, t, c - half, 0.7, 6); w.quad(BRICK, c - half, c + half, 0.7, y0); w.quad(BRICK, c - half, c + half, y1, 6); t = c + half;
      if (!kind) { window(w, [c - half, c + half, y0, y1], 4, 4); continue; }
      if (kind === 'small') { // stair door in a heavy stone frame
        w.quad(OAK2, c - half, c + half, y0, y1, -0.35); for (const k of [0, 1]) for (const [a, b] of [[1.1, 1.8], [2, 2.9]]) w.box(OAK, c - 0.85 + k * 0.9, c - 0.05 + k * 0.9, a, b, -0.35, -0.3);
        w.pane(c - half + 0.15, c + half - 0.15, 3.25, 4.25, { depth: 0.3, n: 3, rails: [3.75], frame: OAK, lit: 1, blinds: 0 });
      } else {
        w.pane(c - half, c + half, y0, y1, { depth: 0.45, n: 8, rails: [1.5, 2.15, 2.8, 3.5, 4.35], reveal: STONE, frame: OAK, bar: 0.09, lit: 1, blinds: 0 });
        if (kind === 'main') for (const k of [-1, 1]) { const a = k < 0 ? c - 1.02 : c + 0.02; w.box(OAK, a, a + 1, y0, 3.45, -0.45, -0.32); for (const [q, r] of [[1, 1.75], [1.9, 3.25]]) w.quad(OAK2, a + 0.17, a + 0.83, q, r, -0.31); rod(f, w.P(c + k * 0.12, 1.75, -0.24), w.P(c + k * 0.12, 2.35, -0.24), 0.025, PLASTER); }
      }
      const g = kind === 'small' ? 0.4 : 0.5;
      for (const q of [-1, 1]) w.box(STONE, q < 0 ? c - half - g : c + half, q < 0 ? c - half : c + half + g, 0.1, y1, -0.2, 0.2);
      w.box(STONE, c - half - g, c + half + g, y1, y1 + 0.6, 0, 0.2); for (const q of [-1, 1]) w.box(STONE, c + q * (half + 0.12) - 0.55, c + q * (half + 0.12) + 0.55, y1 + 0.25, y1 + 0.85, 0, 0.26); w.box(STONE, c - 0.3, c + 0.3, y1 - 0.15, y1 + 0.75, 0, 0.32);
    }
    w.quad(BRICK, t, e.len, 0.7, 6);
    w.grid(BRICK, 6, BELT, cols, ROWS.slice(1).map(([a, b]) => [a, b]), (t0, t1, y0, y1, c, r) => window(w, [t0, t1, y0, y1], 4, ROWS[r + 1][2]));
    attic(w, n, 0, e.len);
    return w;
  };
  // rect(): 0 = the river, 1 = Torsgatan, 2 = the courts, 3 = Kämpegatan
  const back = E[0].b[0] > E[0].a[0] ? 8 : 5;
  brick(E[0], 14, { [back]: 'main' }); const flip = (e, i) => (e.a[1] < e.b[1] ? i : 4 - i);
  brick(E[1], 5, { [flip(E[1], 4)]: 'small', [flip(E[1], 2)]: 'wide' }); brick(E[3], 5, { [flip(E[3], 4)]: 'small', [flip(E[3], 3)]: 'wide' });
  const r = E[2], w = onWall(f, r, 0, seed++), at = (u) => Math.abs(u - r.a[0]), [c0, c1] = [at(20.4), at(69.1)].sort((a, b) => a - b);
  w.lattice = f.fine ?? f;
  w.quad(BRICK, 0, r.len, BELT - 0.6, BELT); w.quad(BRICK, 0, c0, 12, BELT); w.quad(BRICK, c1, r.len, 12, BELT); w.quad(GRANITE, 0, r.len, -1.5, 0.05, 0.02);
  attic(w, 14, 0, r.len);
  const n = 8, s = (c1 - c0) / n;
  for (let i = 0; i < n; i++) {
    const a = c0 + s * i, b = a + s, l = a + 0.95, q = b - 0.95, m = (l + q) / 2;
    w.quad(BRICK, a, l, 0, BELT - 0.6); w.quad(BRICK, q, b, 0, BELT - 0.6); w.box(BRICK, a, a + 0.55, 0, BELT - 0.6, 0, 0.22); w.box(BRICK, b - 0.55, b, 0, BELT - 0.6, 0, 0.22);
    w.pane(l, q, 0.05, 3.7, { depth: 0.3, n: 6, rails: [2.5], frame: CREAM, reveal: BRICK, shop: true }); w.box(COPPER, l, q, 3.7, 4.1, -0.3, 0.05); w.quad(BRICK, l, q, 4.1, 4.9);
    for (let k = 0; k < 3; k++) {
      const y0 = 4.9 + k * 4.1, y1 = y0 + 3.85;
      w.pane(l, q, y0, y1, { depth: 0.25, reveal: BRICK, frame: IRON, bar: 0.06, lit: 0.5, blinds: 0 }); w.quad(BRICK, l, q, y1, y0 + 4.1); w.quad(BRICK, m - 0.2, m + 0.2, y0, y1, 0.02);
      lattice(w, l, m - 0.2, y0, y1); lattice(w, m + 0.2, q, y0, y1);
    }
  }
  f.band(S, BELT - 0.14, BELT + 0.14, 0.14, DARK);
  // The roof: steep at the top, flaring out over the eaves
  const LINE = [[-1.75, EAVE + 0.05], [0.4, 22.85], [3, 24.35], [6, 26.6], [9.5, 29.35], [13, 32.05], [W / 2, RIDGE]], END = 0.7;
  const ring = (d) => { const e = d < 0 ? d : d * END; return rect(e, L - e, Math.min(d, W / 2 - 0.02), Math.max(W - d, W / 2 + 0.02)); };
  for (let i = 0; i + 1 < LINE.length; i++) f.slope(ring(LINE[i][0]), ring(LINE[i + 1][0]), LINE[i][1], LINE[i + 1][1], TILE);
  f.band(ring(-1.65), EAVE - 0.12, EAVE + 0.1, 0.12, IRON);
  for (const e of edges(ring(-1.75))) { const q = onWall(f, e, 0, 1); q.ledge(SOFFIT, 0, e.len, EAVE - 0.05, -2.2, 0, DOWN); }
  const inset = (y) => { for (let i = 0; i + 1 < LINE.length; i++) if (y <= LINE[i + 1][1]) return LINE[i][0] + ((LINE[i + 1][0] - LINE[i][0]) * (y - LINE[i][1])) / (LINE[i + 1][1] - LINE[i][1]); return W / 2; };
  const brow = (long, side, u, y, size) => {
    const k = long ? 1 : END, d = inset(y) * k, h = 0.95 * size, deep = (inset(y + h) - inset(y)) * k + 0.3;
    const P = long ? (a, b, c) => [a, b, side ? W - c : c] : (a, b, c) => [side ? L - c : c, b, a];
    eyebrow(f, P, long ? [0, 0, side ? 1 : -1] : [side ? 1 : -1, 0, 0], u, y, d + 0.05, 1.45 * size, h, deep);
  };
  for (const side of [0, 1]) {
    for (let i = 0; i < 12; i++) brow(true, side, L / 2 + (i - 5.5) * (L / 14), 24.6, 1);
    for (let i = 0; i < 10; i++) brow(true, side, L / 2 + (i - 4.5) * (L / 14), 28.7, 0.8);
    for (let i = 0; i < 3; i++) brow(false, side, W / 2 + (i - 1) * (W / 5), 24.6, 1);
    brow(false, side, W / 2, 28.7, 0.8);
  }
  for (const x of [18, L / 2, L - 18]) { const c = rect(x - 2.7, x + 2.7, W / 2 - 0.65, W / 2 + 0.65); f.walls(c, RIDGE - 1.4, RIDGE + 0.9, DARK); f.band(c, RIDGE + 0.7, RIDGE + 0.95, 0.12, GRANITE); f.quad(IRON, ...c.map(([a, b]) => [a, RIDGE + 0.93, b]), UP); }
  for (const e of [E[0], E[2]]) for (const t of [0.75, e.len - 0.75]) f.drain(e, t, 0, EAVE - 0.4, { out: 0.16 });
  p.steps(back === 8 ? E[0].a[0] + (8.5 * L) / 14 : L - (5.5 * L) / 14, 0, 0, -1, 4.6, 0.86, 3.2);
}

// The forecourt, from the ground plan. Planters: [x and z of the left end at the back, x and z of the right end, how deep, plants]
const BEDS = [[6, -10.8, 12.1, -9.8, 1.9], [18.4, -7.1, 24.5, -6.1, 1.9], [28.2, -8.4, 37.2, -6.8, 1.9, [0.12, 0.5, 0.88]], [40.9, -6.8, 49.9, -5.2, 1.9, [0.5, 0.93]], [54.9, -7.1, 56.7, -7.1, 5.8, [0.5]], [62.2, -8.4, 63.9, -8.4, 3], [73.6, -9.9, 75.3, -9.9, 3]]
  .map(([a, b, c, d, deep, trees]) => ({ ring: [[a, b], [c, d], [c, d + deep], [a, b + deep]], trees }));
const RACKS = [57.6, 61.4]; // x of the bicycle stands beside the door, from and to

function forecourt(p, f) {
  BEDS.forEach(({ ring, trees }, i) => { planter(p, f, ring, 0.95, 0.95, { grow: 'shrubs', trees, seed: 40 + i * 9 }); p.bare(...p.grow(ring, 0.15)); });
  for (let z = -6.4; z < -1; z += 0.95) for (const x of [RACKS[0] + 0.3, RACKS[1] - 0.9]) { // hoops to lean a bicycle on
    const g = p.ground(x, z), q = [[x, g - 0.1, z], [x, g + 0.72, z], [x + 0.6, g + 0.72, z], [x + 0.6, g - 0.1, z]];
    for (let k = 0; k < 3; k++) rod(f, q[k], q[k + 1], 0.024, RAIL);
  }
}

/** Long wing of the same brick with rows of small windows and a pitched roof. `skip(edge)` = joined to something there. */
function wing(f, x0, x1, z0, z1, eave, ridge, floors, seed, skip) {
  const S = rect(x0, x1, z0, z1), h = (eave - 0.9) / floors;
  edges(S).forEach((e, i) => {
    if (skip.includes(i)) return;
    const w = onWall(f, e, 0, seed + i), n = Math.max(1, Math.round(e.len / 4.6));
    w.quad(GRANITE, 0, e.len, -1.5, 0.6, 0.06);
    w.grid(BRICK, 0.6, eave, w.cols(n, 1.5), Array.from({ length: floors }, (_, k) => [1.7 + k * h, 1.7 + k * h + Math.min(1.9, h - 1.3)]), (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 2, 3, { rim: 0.2, depth: 0.18 }));
    w.box(DARK, 0, e.len, eave - 0.35, eave, 0, 0.12);
    if (n > 6) w.cols(n, 1.7).forEach(([t0, t1], c) => { // a door every seven windows
      if (c % 7 !== 3) return;
      w.box(STONE, t0 - 0.35, t1 + 0.35, -0.6, 3.95, 0, 0.12); w.quad(OAK2, t0, t1, 0.02, 3.6, 0.13); for (const k of [0, 0.87]) for (const [a, b] of [[0.2, 1.05], [1.2, 2.45]]) w.quad(OAK, t0 + 0.08 + k, t0 + 0.75 + k, a, b, 0.14);
      w.pane(t0 + 0.08, t1 - 0.08, 2.7, 3.5, { d: 0.17, depth: 0.03, n: 3, frame: OAK, lit: 1, blinds: 0 });
    });
  });
  return S;
}

function build(p, f) {
  mainHouse(p, f); forecourt(p, f);
  wing(f, 0, 20.4, W, 146.8, 14.6, 19.6, 4, 981, [0, 2]); // along Kämpegatan
  f.hip(0, 20.4, W, 147.2, 14.6, 19.8, TILE, { over: 0.45, end: 0, wall: BRICK });
  wing(f, 0, 29.2, 146.8, 182.3, 17.6, 25, 5, 985, []); f.hip(0, 29.2, 146.8, 182.3, 17.6, 25, TILE, { over: 0.6 });
  wing(f, 69.1, L, W, 105.9, 16, 21.5, 4, 989, [0]); // along Torsgatan
  f.hip(69.1, L, W, 105.9, 16, 21.4, TILE, { over: 0.45, end: 0, wall: BRICK });
  for (const [x0, x1, z0, z1, h] of [[34.2, 42, W, 77, 4.6], [42, 50.9, 65.5, 84.1, 5.4], [20.4, 25.7, 104.7, 112.7, 9]]) { // low houses between the courts
    const S = rect(x0, x1, z0, z1);
    edges(S).forEach((e, i) => { if (!i && z0 === W) return; const w = onWall(f, e, 0, 995 + i), n = Math.max(1, Math.round(e.len / 4)); w.grid(DARK, -1.5, h, w.cols(n, 1.7), [[1, 3]], (t0, t1, y0, y1) => window(w, [t0, t1, y0, y1], 2, 2, { rim: 0, depth: 0.15 })); });
    flatRoof(p, f, S, h + 0.3, { up: 0.3, coping: ZINC, inside: DARK, busy: 0.4 });
    f.walls(S, h, h + 0.3, ZINC);
  }
}

export default [
  { name: 'Pagoden', at: [410, -935], origin: [372.7, -923.2], heading: 34.63, door: [49.8, -1], fine: true, solids: BEDS.map((b) => b.ring), build },
];
