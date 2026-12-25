// The church and the hall of shops by Brunnsbotorget. The church: low walls of pale concrete on a square with a point on each side, a band of windows under blue
// timber, over it a steep roof of four dark slopes with a cross; a low wing with blue gables to the north and an open belfry of dark timber to the south-east.
// The hall: one floor of red brick, a glazed entrance to the square and a tall white roof light over it, glass to the north and sun panels to the south.
// Outlines from the map, the porch behind the church and what is where on the roofs off the city's aerial photo of 2025; walls and heights off photos (within half a metre or so).
// docs/reference/brunnsbo.md says what is a guess. The name of the square stands on the hall; the names of its shops are left out.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, lid, wall, beam, posts, at } from './facade.js';

const PALE = paint('#c3bcae', 'ochre'), BLUE = paint('#596879', 0), BOARDS = paint('#586876', 'wood'), BLACK = paint('#34373a', 0), RIB = paint('#4b4e52', 0), SHEET = paint('#6d777d', 0), STEEL = paint('#b9bdbf', 0);
const TIMBER = paint('#4b3d35', 'wood'), BELL = paint('#59675a', 0), LAMP = paint('#dfe6ea', 0), SKY = paint('#4f7594', 'pane');
const BRICK = paint('#6c4b41', 'brick'), CAP = paint('#9c5a4d', 0), WHITE = paint('#e8e9e5', 0), FELT = paint('#6b7378', 'roofing'), DARK = paint('#33302e', 0), PANEL = paint('#25384f', 0), AWNING = paint('#2e3f55', 0), BROWN = paint('#4a3a32', 0), GLASS = paint('#36454f', 'paneLit');

const UP = [0, 1, 0];
const LOW = 2.75, HEAD = 3.4, EAVE = 3.7; // of the church: top of the concrete, of the windows, of the blue edge

// Local metres from the middle of the big roof, x east and z south
const HALF = 6.35, POINT = 9.4, WIDE = 3, APEX = 10.8;
const SQUARE = rect(-HALF, HALF, -HALF, HALF);
const STAR = [[HALF, -HALF], [HALF, -WIDE], [POINT, 0], [HALF, WIDE], [HALF, HALF], [WIDE, HALF], [0, POINT], [-WIDE, HALF], [-HALF, HALF], [-HALF, WIDE], [-POINT, 0], [-HALF, -WIDE], [-HALF, -HALF]];
const WING = [-15.3, 13.7, -19.4, -10.5], ANNEX = [-17.6, -7.3, -9.6, -3.1], LINK = rect(-15, HALF, -10.5, -HALF), PORCH = rect(-8.8, -2.6, -22.7, -19.4);
const BELFRY = [13.6, 4.2];

// Local metres from the middle of the hall
const HALL = [[30.4, -15.2], [30.2, 15.7], [-30.6, 14.9], [-30.1, -15.2]], ROOF = 4.6;
const STORES = [[-30, -22, -23.2, 3.9], [-7.5, 3.4, -26.4, 3.9], [-22, 5, -19.2, 3.4]]; // x0, x1, z0, height: behind it, to its north wall
const PORTAL = rect(9.2, 15.8, 14.6, 17.1);
const LIGHT = { x0: 0.6, x1: 26, front: 11.6, top: 5.2, back: 0.4, h: 6.3 };

export default [
  { name: 'Brunnsbo church', at: [198, -2315], origin: [198.05, -2315.5], heading: 0, door: [7.5, -9], open: true, fine: true, build: church,
    solids: [STAR, rect(...WING), rect(...ANNEX), LINK, PORCH, rect(BELFRY[0] - 1.2, BELFRY[0] + 1.2, BELFRY[1] - 1.75, BELFRY[1] + 1.75)] },
  { name: 'Brunnsbotorget, hall', at: [214, -2372], origin: [214, -2372.4], heading: 0, door: [12.5, 17.5], fine: true, solids: [PORTAL], build: hall },
];

function church(p, f, drop) {
  const foot = -drop - 1;
  // One wall: concrete, a band of windows between blue posts, a blue edge that sinks towards the points.
  const dip = (x, z) => 0.35 * Math.min(1, Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - HALF) / (POINT - HALF));
  const ring = edges(STAR), edge = edges(p.grow(STAR, 0.12)), head = (x, z) => HEAD - dip(x, z);
  wall(f, ring.at(-1), 3.2, EAVE, PALE); // over the low roof behind
  ring.slice(0, -1).forEach((e, i) => {
    wall(f, e, foot, LOW, PALE);
    wall(f, e, LOW, head, GLASS);
    const o = edge[i], P = ([x, z], y = head(x, z)) => [x, y, z];
    wall(f, o, head, (x, z) => EAVE + 0.05 - dip(x, z), BLUE);
    f.quad(BLUE, P(e.a), P(e.b), P(o.b), P(o.a), [0, -1, 0]);
    f.block(...at(e, e.len / 2), ...e.n, e.len, LOW - 0.06, LOW + 0.04, 0.07, BLUE);
    const n = Math.max(1, Math.round(e.len / 1.15));
    for (let k = 1; k < n; k++) { const [x, z] = at(e, (e.len * k) / n); f.block(x, z, ...e.n, 0.07, LOW, head(x, z), 0.06, BLUE); }
    f.block(...at(e, 0.09), ...e.n, 0.16, 0, head(...e.a), 0.08, BLUE);
  });
  for (const [a, b, c] of [[1, 2, 3], [5, 6, 7], [9, 10, 11]]) { // the low roofs of the points
    const P = (i, y) => { const [x, z] = STAR[i], k = 1 + 0.17 / POINT; return [x * k, y - dip(x, z), z * k]; };
    f.tri(SHEET, P(a, EAVE + 0.06), P(b, EAVE + 0.06), P(c, EAVE + 0.06), UP);
  }

  // The big roof: corrugated black sheet, darker strips on the hips, a cap and a cross with a ring
  const o = HALF + 0.3, eave = EAVE + 0.02, hip = (s, t, k, lift = 0) => [s * o * (1 - k), eave + (APEX - eave) * k + lift, t * o * (1 - k)];
  const sides = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (const [nx, nz] of sides) {
    const corner = (s) => [nx ? nx : s, nz ? nz : s], n = [nx, 0.9, nz];
    f.tri(BLACK, hip(...corner(-1), 0), hip(...corner(1), 0), [0, APEX, 0], n);
    f.quad(BLUE, [nx * o - nz * o, eave - 0.2, nz * o - nx * o], [nx * o + nz * o, eave - 0.2, nz * o + nx * o], [nx * o + nz * o, eave, nz * o + nx * o], [nx * o - nz * o, eave, nz * o - nx * o], [nx, 0, nz]);
    const N = 34, r = 0.09; // the ribs run up the slope and end at the hips
    for (let i = 1; i < N; i++) {
      const u = -o + (2 * o * i) / N, k = 1 - Math.abs(u) / o, Q = (v, q, l) => { const d = o * (1 - q), y = eave + (APEX - eave) * q + l; return [nx * d + (nx ? 0 : v), y, nz * d + (nx ? v : 0)]; };
      if (k < 0.04) continue;
      f.quad(RIB, Q(u - r, 0, 0), Q(u, 0, 0.09), Q(u, k, 0.09), Q(u - r, k, 0), n);
      f.quad(BLACK, Q(u + r, 0, 0), Q(u, 0, 0.09), Q(u, k, 0.09), Q(u + r, k, 0), n);
    }
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) beam(p, hip(s, t, 0, 0.03), hip(s, t, 0.97, 0.03), 0.26, BLACK);
  for (const [nx, nz] of sides) { const c = (s) => hip(nx ? nx : s, nz ? nz : s, 0.87, 0.2); f.tri(SHEET, c(-1), c(1), [0, APEX + 0.3, 0], [nx, 0.9, nz]); }
  f.quad(BLACK, [-o, eave - 0.2, -o], [o, eave - 0.2, -o], [o, eave - 0.2, o], [-o, eave - 0.2, o], [0, -1, 0]);
  p.cyl(0.05, 0.06, 3.3, 8, STEEL, 0, APEX + 1.75, 0);
  p.block(-0.06, 0.06, APEX + 2.5, APEX + 2.62, -0.62, 0.62, STEEL);
  for (let i = 0; i < 12; i++) { const q = (k) => [0, APEX + 2.56 + Math.sin((k * Math.PI) / 6) * 0.27, Math.cos((k * Math.PI) / 6) * 0.27]; beam(p, q(i), q(i + 1), 0.05, STEEL); }

  gabled(f, foot, ...WING, 3.05, 4.5, true);
  gabled(f, foot, ...ANNEX, 2.9, 3.9, false);
  f.walls(LINK, foot, 3.24, PALE); lid(f, LINK, [-4, -8.4], 3.24, SHEET);
  const gap = rect(ANNEX[1], -HALF, ANNEX[2], ANNEX[3]);
  f.walls(gap, foot, 2.87, PALE); lid(f, gap, [-6.8, -6], 2.87, SHEET);
  f.walls(PORCH, foot, 2.7, PALE); f.band(PORCH, 2.7, 2.95, 0.2, BLUE); lid(f, PORCH, [-5.7, -21], 2.95, SHEET);
  f.window(-5.7, -22.7, 0, -1, 0, 1.8, 2.15, { glass: BOARDS, frame: BLUE, fw: 0.08 });
  // The entrance, all glass between blue posts, in the corner between the big roof and the wing
  f.window(HALF, -8.4, 1, 0, 0.05, 2.6, 2.3, { frame: BLUE, fw: 0.1, out: 0.05, bars: [2, 0], lit: 1 });
  f.window(9.6, -10.5, 0, 1, 0.05, 2.4, 2.3, { frame: BLUE, fw: 0.1, out: 0.05, bars: [2, 0], lit: 1 });

  // A long roof light on the wing, a box of machines behind it
  const [x0, x1, z0, z1] = [-12.5, -5.4, -12.6, -9.3], top = 4.75, low = 3.95;
  f.quad(SKY, [x0, low, z1], [x1, low, z1], [x1, top, z0], [x0, top, z0], [0, 1, 0.3]);
  f.quad(LAMP, [x0, 3, z0], [x1, 3, z0], [x1, top, z0], [x0, top, z0], [0, 0, -1]); f.quad(LAMP, [x0, 3, z1], [x1, 3, z1], [x1, low, z1], [x0, low, z1], [0, 0, 1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(LAMP, [x, 3, z0], [x, 3, z1], [x, low, z1], [x, top, z0], [s, 0, 0]);
  for (let i = 0; i <= 6; i++) { const x = x0 + ((x1 - x0) * i) / 6; beam(p, [x, low + 0.03, z1], [x, top + 0.03, z0], 0.07, LAMP); }
  p.block(-5, -3.9, 3.3, 5.2, -18.3, -16.9, LAMP);

  belfry(p, f, ...BELFRY);
}

/** A low house with its ridge from west to east: concrete to `head`, blue boards in the gables, windows between blue posts. */
function gabled(f, foot, x0, x1, z0, z1, eave, ridge, long) {
  const ring = rect(x0, x1, z0, z1), [back, right, front, left] = edges(ring), mid = (z0 + z1) / 2, lip = 0.4, head = 2.35;
  const slope = (ridge - eave) / (mid - z0), low = eave - lip * slope;
  f.walls(ring, foot, eave, PALE);
  for (const e of [back, front]) f.block(...at(e, e.len / 2), ...e.n, e.len, eave - 0.32, eave - 0.02, 0.05, BLUE);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    f.quad(BOARDS, [x + s * 0.06, head, z0], [x + s * 0.06, head, z1], [x + s * 0.06, eave, z1], [x + s * 0.06, eave, z0], [s, 0, 0]);
    f.tri(BOARDS, [x + s * 0.06, eave, z0], [x + s * 0.06, eave, z1], [x + s * 0.06, ridge, mid], [s, 0, 0]);
    for (const [z, t] of [[z0, -1], [z1, 1]]) f.quad(BLUE, [x + s * 0.3, low - 0.14, z + t * lip], [x + s * 0.3, low + 0.12, z + t * lip], [x + s * 0.3, ridge + 0.12, mid], [x + s * 0.3, ridge - 0.14, mid], [s, 0, 0]);
  }
  for (const [z, t] of [[z0 - lip, -1], [z1 + lip, 1]]) {
    f.quad(SHEET, [x0 - 0.3, low + 0.12, z], [x1 + 0.3, low + 0.12, z], [x1 + 0.3, ridge + 0.12, mid], [x0 - 0.3, ridge + 0.12, mid], UP);
    f.quad(BLUE, [x0 - 0.3, low - 0.14, z], [x1 + 0.3, low - 0.14, z], [x1 + 0.3, low + 0.12, z], [x0 - 0.3, low + 0.12, z], [0, 0, t]);
    f.quad(BLUE, [x0 - 0.3, low - 0.14, z], [x1 + 0.3, low - 0.14, z], [x1 + 0.3, low - 0.14, z - t * lip], [x0 - 0.3, low - 0.14, z - t * lip], [0, -1, 0]);
    for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(BLUE, [x, low - 0.14, z], [x + s * 0.3, low - 0.14, z], [x + s * 0.3, ridge - 0.14, mid], [x, ridge - 0.14, mid], [0, -1, 0]);
  }
  const o = { frame: BLUE, fw: 0.09, out: 0.05, depth: 0.12, bars: [1, 0] };
  if (!long) { f.row(front, 3, 0.8, 1.5, 1.4, { ...o, margin: 0.8 }); f.row(left, 1, 0.8, 1.7, 1.4, o); return; }
  f.window(x1, mid - 0.9, 1, 0, 0.35, 1.5, 1.95, { ...o, bars: [0, 0] }); f.window(x1, mid + 0.9, 1, 0, 0.35, 1.5, 1.95, { ...o, bars: [0, 0] });
  f.row(back, 9, 0.8, 1.7, 1.4, { ...o, margin: 1, skip: (i) => i === 2 || i === 3 }); f.row(left, 2, 0.8, 1.6, 1.4, { ...o, margin: 1 });
}

/** Four splayed legs, boarded between them, under a steep roof whose gables, to the east and west, are open. */
function belfry(p, f, x, z) {
  const g = (dx, dz) => p.ground(x + dx, z + dz), TOP = 5.5, EDGE = 3.5, ALONG = 1.05;
  const leg = (sx, sz, y) => { const k = 1 - y / EDGE; return [x + sx * (0.8 + 0.25 * k), y, z + sz * (0.85 + 0.75 * k)]; };
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [a, , c] = leg(sx, sz, 0);
      beam(p, [a, g(a - x, c - z) - 0.3, c], leg(sx, sz, EDGE), 0.24, TIMBER);
      beam(p, [x + sx * 0.8, EDGE - 0.1, z + sz * 1.3], [x + sx * 0.8, TOP - 0.05, z], 0.2, TIMBER);
    }
    beam(p, leg(sx, -1.62, EDGE - 0.08), leg(sx, 1.62, EDGE - 0.08), 0.22, TIMBER); // the rafters stand on it
  }
  for (let i = 0; i < 4; i++) { // boards round the legs
    const y = 1.75 + i * 0.24, h = 0.2, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => leg(s, t, y));
    const ring = p.grow(c.map(([a, , b]) => [a, b]), 0.14);
    p.prism(ring, y, y + h, TIMBER, TIMBER);
  }
  for (const s of [-1, 1]) { // the roof, seen from below as well
    const low = [EDGE - 0.3, 1.5], P = (sx, t, d) => [x + sx * ALONG, low[0] + (TOP + 0.1 - low[0]) * t + d, z + s * low[1] * (1 - t)];
    f.quad(TIMBER, P(-1, 0, 0.1), P(1, 0, 0.1), P(1, 1, 0.1), P(-1, 1, 0.1), [0, 0.5, s]);
    f.quad(TIMBER, P(-1, 0, 0), P(1, 0, 0), P(1, 1, 0), P(-1, 1, 0), [0, -0.5, -s]);
    f.quad(TIMBER, P(-1, 0, 0), P(1, 0, 0), P(1, 0, 0.1), P(-1, 0, 0.1), [0, 0, s]);
    for (const e of [-1, 1]) f.quad(TIMBER, P(e, 0, -0.1), P(e, 1, -0.1), P(e, 1, 0.12), P(e, 0, 0.12), [e, 0, 0]);
  }
  p.cyl(0.13, 0.36, 0.42, 14, BELL, x, 3.0, z); p.cyl(0.05, 0.13, 0.12, 14, BELL, x, 3.27, z);
  beam(p, [x - 0.8, 3.42, z], [x + 0.8, 3.42, z], 0.14, TIMBER);
}

function hall(p, f, drop) {
  const foot = -drop - 1, ring = edges(HALL), front = ring[1], top = ROOF + 0.3, out = (x, d = 0) => at(front, front.a[0] - x, d), n = front.n;
  f.walls(HALL, foot, ROOF, BRICK);
  f.band(HALL, ROOF, top, 0.12, CAP); f.walls(HALL, ROOF, top, CAP, true); lid(f, HALL, [0, 0], ROOF + 0.04, FELT);

  // Towards the square: shop windows under dark blue awnings, a glazed porch, brown sheet at the end; plain brick to the west
  const shop = { frame: DARK, fw: 0.08, out: 0.05, depth: 0.15, lit: 1 };
  for (const [x, w] of [[-3.5, 4.4], [1.4, 4.4], [6.2, 4.4], [18.2, 3.6]]) {
    f.window(...out(x), ...n, 0.45, w, 2.1, { ...shop, bars: [3, 0] });
    const P = (u, y, d) => { const [a, b] = out(x + u, d); return [a, y, b]; }, h = w / 2 + 0.1;
    f.quad(AWNING, P(-h, 2.95, 0.05), P(h, 2.95, 0.05), P(h, 2.5, 0.95), P(-h, 2.5, 0.95), UP);
    f.quad(AWNING, P(-h, 2.93, 0.05), P(h, 2.93, 0.05), P(h, 2.48, 0.95), P(-h, 2.48, 0.95), [0, -1, 0]);
    f.quad(AWNING, P(-h, 2.3, 0.95), P(h, 2.3, 0.95), P(h, 2.5, 0.95), P(-h, 2.5, 0.95), [0, 0, 1]);
  }
  f.block(...out(25.1), ...n, 9.6, 0.05, 2.85, 0.06, BROWN);
  for (const x of [-26, -21, -16, -11]) f.window(...out(x), ...n, 1.6, 2.6, 0.9, { ...shop, bars: [2, 0], lit: 0.5 });
  f.walls(PORTAL, foot, 0.06, DARK); f.walls(PORTAL, 0.06, 2.65, GLASS); f.band(PORTAL, 2.6, 2.95, 0.1, WHITE); lid(f, PORTAL, [12.5, 16.2], 2.95, WHITE);
  for (const e of edges(PORTAL).slice(1)) posts(f, e, 0, 2.62, e.len > 3 ? 1.12 : 0.9, 0.09, 0.05, WHITE);
  write(f, 'BRUNNSBO', 2.7, 3.4, out, n); write(f, 'TORGET', 14.7, 3.4, out, n);

  // Other sides: a few high windows, doors for goods behind
  f.row(ring[0], 5, 2.4, 2.6, 0.9, { ...shop, bars: [2, 0], lit: 0.5, margin: 2 });
  f.row(ring[2], 4, 2.4, 2.6, 0.9, { ...shop, bars: [2, 0], lit: 0.5, margin: 2 });
  for (const [x0, x1, z0, h] of STORES) {
    const store = rect(x0, x1, z0, -17.2);
    f.walls(store, foot, h, BRICK); f.band(store, h - 0.05, h + 0.2, 0.08, CAP); lid(f, store, [(x0 + x1) / 2, z0 + 1], h + 0.2, FELT);
  }
  const link = rect(-30, 4.9, -17.2, -15.2);
  f.walls(link, foot, 2.7, BRICK); lid(f, link, [-10, -16], 2.72, FELT);
  const gate = { glass: STEEL, frame: DARK, fw: 0.1, bars: [0, 0], door: false, depth: 0.15 };
  const sill = (x, z) => p.ground(x, z - 0.6) + 0.1; // the ground falls a metre to the north
  for (const [x, z] of [[-26, -23.2], [-4.4, -26.4], [0.6, -26.4]]) f.window(x, z, 0, -1, sill(x, z), 3, 2.8, gate);
  f.window(-12, -19.2, 0, -1, sill(-12, -19.2), 1.1, 2.1, { glass: BROWN, frame: DARK, fw: 0.06, bars: [0, 0], door: false });

  roofLight(f);
  for (const x of [3, 8, 13, 18, 23]) p.block(x - 0.5, x + 0.5, ROOF, ROOF + 0.9, -4.9, -3.9, CAP);
  for (const z of [-7.5, 3.2, 6.8]) p.block(-26.1, -25.1, ROOF, ROOF + 0.9, z - 0.5, z + 0.5, CAP);
  for (const z of [-4.8, 0.2]) p.block(-26.3, -24.9, ROOF, ROOF + 0.6, z - 0.6, z + 0.6, LAMP);
  p.block(-11.1, -8.8, ROOF, ROOF + 1.4, 8, 12, LAMP);
}

/** White sheet towards the square with sun panels low on it, glass on the other side. */
function roofLight(f) {
  const { x0, x1, front, top, back, h } = LIGHT, y0 = ROOF, y1 = ROOF + h;
  const S = (u, t, d = 0) => [x0 + (x1 - x0) * u, y0 + h * t + d, front + (top - front) * t + d], N = (u, t, d = 0) => [x0 + (x1 - x0) * u, y0 + h * t + d, back + (top - back) * t - d];
  const face = (hex, F, u0, u1, t0, t1, d, dir) => f.quad(hex, F(u0, t0, d), F(u1, t0, d), F(u1, t1, d), F(u0, t1, d), dir);
  face(WHITE, S, 0, 1, 0, 1, 0, [0, 1, 1]); face(SKY, N, 0, 1, 0, 1, 0, [0, 1, -1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(WHITE, [x, y0, front], [x, y0, back], [x, y1, top], [s, 0, 0]);
  for (let i = 0; i < 24; i++) for (const t of [0.12, 0.3]) face(PANEL, S, 0.03 + i * 0.0392, 0.03 + i * 0.0392 + 0.037, t, t + 0.17, 0.05, [0, 1, 1]);
  for (let i = 0; i <= 16; i++) { const u = Math.min(0.994, Math.max(0.006, i / 16)); face(WHITE, N, u - 0.0025, u + 0.0025, 0, 1, 0.03, [0, 1, -1]); }
  for (const t of [0.33, 0.66]) face(WHITE, N, 0, 1, t - 0.006, t + 0.006, 0.03, [0, 1, -1]);
}

// Strokes of capital letters, from (0, 0) at the lower left to (0.72, 1)
const LETTERS = {
  B: [[0, 0, 0, 1], [0, 1, 0.55, 1], [0, 0.52, 0.6, 0.52], [0, 0, 0.6, 0], [0.62, 0.55, 0.62, 0.97], [0.68, 0.03, 0.68, 0.5]],
  R: [[0, 0, 0, 1], [0, 1, 0.62, 1], [0, 0.48, 0.62, 0.48], [0.66, 0.52, 0.66, 0.97], [0.3, 0.46, 0.68, 0]],
  U: [[0, 0.03, 0, 1], [0.7, 0.03, 0.7, 1], [0.03, 0, 0.67, 0]], N: [[0, 0, 0, 1], [0.7, 0, 0.7, 1], [0.02, 0.98, 0.68, 0.02]],
  S: [[0.03, 1, 0.7, 1], [0, 0.55, 0, 0.97], [0.03, 0.52, 0.67, 0.52], [0.7, 0.03, 0.7, 0.49], [0, 0, 0.67, 0]], O: [[0, 0.03, 0, 0.97], [0.7, 0.03, 0.7, 0.97], [0.03, 0, 0.67, 0], [0.03, 1, 0.67, 1]],
  T: [[0.35, 0, 0.35, 1], [0, 1, 0.7, 1]], G: [[0, 0.03, 0, 0.97], [0.03, 1, 0.7, 1], [0.03, 0, 0.67, 0], [0.7, 0.03, 0.7, 0.45], [0.4, 0.45, 0.7, 0.45]], E: [[0, 0, 0, 1], [0, 1, 0.68, 1], [0, 0.52, 0.58, 0.52], [0, 0, 0.68, 0]],
};
/** Flat white letters 0.95 m high from `x` on, 6 cm off the wall. */
function write(f, text, x, y, out, [nx, nz]) {
  const h = 0.8, r = 0.075;
  [...text].forEach((letter, i) => {
    LETTERS[letter].forEach(([u0, v0, u1, v1], k) => {
      const l = Math.hypot(u1 - u0, v1 - v0), a = ((u1 - u0) / l) * r, b = ((v1 - v0) / l) * r, d = 0.06 + k * 0.002; // strokes cross: never in one plane
      const P = (u, v) => { const [px, pz] = out(x + i * 0.98 + u, d); return [px, y + v, pz]; };
      const [p0, q0, p1, q1] = [u0 * h - a, v0 * h - b, u1 * h + a, v1 * h + b];
      f.quad(WHITE, P(p0 + b, q0 - a), P(p1 + b, q1 - a), P(p1 - b, q1 + a), P(p0 - b, q0 + a), [nx, 0, nz]);
    });
  });
}
