// Axel Dahlströms torg in Högsbo, 1953 to 1956, by Sven Brolid and Jan Wallinder: the community house with shops below and glass between white
// bands above, a stair of concrete and a red lift up to it, a wall of marble at its end, and the tower block of cream render on the other side of
// the square. After photos of the front, of the end and of the tower; see docs/reference/suburbs.md.
// The marble wall is a picture by Endre Nemes: this one only has its size and its colours, the pattern is made up. Guesses: the back of the
// community house, the two sides of the tower that the photo does not show (they repeat the other two).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, edges, lid, wall } from './facade.js';

const WHITE = paint('#d6d3c8', 'trim'), BAND = paint('#dbd8cd', 0), STEEL = paint('#8b9092', 0), FRAME = paint('#7b5d50', 0), BROWN = paint('#4c4039', 0), CANOPY = paint('#9a9d9c', 0), CONCRETE = paint('#a8a49a', 'step'), RED = paint('#a97c6e', 'trim');
const FELT = paint('#6d7173', 'roofing'), RAIL = paint('#4e7a72', 0), DARK = paint('#33373a', 0), CREAM = paint('#d9d2ba', 'trim'), FIN = paint('#e4e1d6', 0), FRONT = paint('#a9a698', 0), SLAB = paint('#b9b4a6', 0), SASH = paint('#6a5a4c', 0), BLUE = paint('#4a6d92', 0), SLABS = paint('#a8a298', 'paving');
const SIGNS = ['#3f5f6d', '#8a4a3c', '#d5cfbd', '#5a6b4c'].map((c) => paint(c, 0)), MARBLE = ['#8d8b86', '#6b6a68', '#a59a8c', '#c9c2b4', '#4a4a4b', '#7f6e60', '#b3aca2', '#5d6468', '#94837a', '#d8d3c8', '#393a3d'].map((c) => paint(c, 0));

const HEADING = 146.7, SOUTH_EAST = [-2336.8, 4069.1], box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// The house: origin in the south-east corner towards the square, +x along the front to the north-west. The tower: origin in its middle, same directions.
const LEN = 61.6, END = 77, DEEP = 9.3, BACK = 14.9, STAIR = { x0: 23.2, x1: 31, z0: 5.6, z1: 7.8, end: 33.5 }, LIFT = box(33.6, 36.1, 3.9, 7); // the stair stands where the map has it
// The white folded canopies along the slab on the west side, which reach out over the square; from the aerial photo, x east and z south: two corners at the wall, two in front.
const FOLDS = [[[-2355.7, 3990.0], [-2352.9, 3984.6], [-2350.6, 3987.1], [-2350.3, 3989.6]], [[-2358.4, 3993.7], [-2356.6, 3990.9], [-2350.1, 3989.6], [-2350.4, 3994.4]], [[-2360.7, 3998.2], [-2358.6, 3993.9], [-2353.0, 3997.5], [-2354.3, 3999.3]], [[-2364.3, 4002.3], [-2361.3, 3998.8], [-2356.1, 4002.4], [-2357.5, 4004.1]], [[-2367.4, 4007.3], [-2364.6, 4003.6], [-2359.3, 4007.1], [-2360.7, 4008.9]], [[-2370.2, 4012.1], [-2367.9, 4008.2], [-2362.5, 4011.8], [-2363.9, 4013.7]], [[-2375.7, 4020.4], [-2371.1, 4013.6], [-2365.9, 4016.8], [-2368.6, 4022.0]]].map((q) => q.map(([x, z]) => {
  const a = HEADING * Math.PI / 180, dx = x - SOUTH_EAST[0], dz = z - SOUTH_EAST[1];
  return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
}));
const TX = 9.75, TZ = 7.4;

export default [
  { name: 'Axelhuset', at: [-2383, 4051], origin: SOUTH_EAST, heading: HEADING, door: [15, 2], build: house, solids: [box(STAIR.x0 - 1.1, STAIR.end, STAIR.z0, STAIR.z1), LIFT] },
  { name: 'Tower block, Axel Dahlströms torg', at: [-2319, 4012], origin: [-2319.4, 4012.3], heading: HEADING, door: [0, 9], build: tower },
];

/** Each a thin sheet with a fold down its middle, lowest at the wall. How high they hang is a guess. */
function canopies(p, f) {
  for (const [a, b, c, d] of FOLDS) {
    const mid = ([x0, z0], [x1, z1]) => [(x0 + x1) / 2, (z0 + z1) / 2], m = mid(a, b), n = mid(c, d), y = p.ground(...n) + 3;
    const V = ([x, z], up) => [x, y + up, z];
    for (const side of [1, -1]) {
      const under = side < 0 ? -0.06 : 0;
      f.quad(FIN, V(a, 0.35 + under), V(m, under), V(n, 0.5 + under), V(d, 1 + under), [0, side, 0]);
      f.quad(FIN, V(m, under), V(b, 0.35 + under), V(c, 1 + under), V(n, 0.5 + under), [0, side, 0]);
    }
    for (const [q, r, hq, hr] of [[b, c, 0.35, 1], [c, n, 1, 0.5], [n, d, 0.5, 1], [d, a, 1, 0.35]]) {
      const out = [q[1] - r[1], r[0] - q[0]], s = Math.sign(out[0] * ((q[0] + r[0]) / 2 - (m[0] + n[0]) / 2) + out[1] * ((q[1] + r[1]) / 2 - (m[1] + n[1]) / 2)) || 1;
      f.quad(FIN, V(q, hq - 0.06), V(r, hr - 0.06), V(r, hr), V(q, hq), [out[0] * s, 0, out[1] * s]);
    }
  }
}

function house(p, f, drop) {
  canopies(p, f);
  const foot = -drop - 0.5, SHOP = 3.65, UP = 5.4, EAVE = 9.35, bays = 10, bay = LEN / bays;
  const main = box(0, 72.4, -DEEP, 0), rear = box(0, END, -BACK, -DEEP), [, , front] = edges(main);
  const glass = { frame: FRAME, bar: FRAME, fw: 0.07, out: 0.05, depth: 0.16, thick: 0.045, lit: 0.6 };

  // ---- the front: shops, a canopy, a row of low panes, a white band, tall glass, and low panes again under the roof
  wall(f, front, SHOP, EAVE, WHITE); wall(f, front, foot, SHOP, BROWN);
  for (let i = 0; i < bays; i++) {
    const a = i * bay, m = a + bay / 2, g = Math.max(-0.4, p.ground(a, 0.6), p.ground(a + bay, 0.6)) + 0.04, sill = g + 0.45, left = i % 2 === 0;
    if (SHOP - sill > 0.9) {
      f.window(m + (left ? 0.75 : -0.75), 0, 0, 1, sill, bay - 2.1, SHOP - 0.25 - sill, { frame: BROWN, bar: BROWN, fw: 0.06, out: 0.05, bars: [2, 0], thick: 0.035, glass: LIT, depth: 0.12 });
      const d = a + (left ? 0.85 : bay - 0.85);
      if (SHOP - g > 2.3) f.window(d, 0, 0, 1, g, 1.05, SHOP - 0.25 - g, { frame: BROWN, bar: BROWN, fw: 0.08, out: 0.06, bars: [0, 0], glass: LIT, depth: 0.45 });
      if (i % 3 !== 1) f.block(m, 0, 0, 1, 3.4, SHOP + 0.25, SHOP + 0.95, 0.22, SIGNS[i % 4]);
    }
    f.window(m, 0, 0, 1, SHOP + 0.25, bay - 0.25, 0.62, { ...glass, frame: BROWN, bar: BROWN, fw: 0.05, bars: [3, 0], lit: 0.3 });
    const wide = bay - 2.0;
    f.window(a + (left ? 0.15 : 1.85) + wide / 2, 0, 0, 1, UP, wide, 2.25, { ...glass, bars: [1, 0] });
    f.window(a + (left ? wide + 1.05 : 0.95), 0, 0, 1, UP, 1.55, 2.25, { ...glass, bars: [1, 1] });
    f.window(m, 0, 0, 1, UP + 2.5, bay - 0.25, 0.62, { ...glass, frame: DARK, bar: STEEL, fw: 0.05, bars: [3, 0], lit: 0.4 });
    if (i % 3 === 0) f.drain(front, Math.min(72.2, 72.4 - a), SHOP + 0.2, EAVE, { hex: STEEL, out: 0.06 });
  }
  f.block(LEN / 2, 0, 0, 1, LEN, SHOP, SHOP + 0.1, 1.5, CANOPY);
  f.block(LEN / 2, 0, 0, 1, LEN, UP - 0.12, UP - 0.06, 0.09, STEEL); f.block(LEN / 2, 0, 0, 1, LEN, UP + 2.36, UP + 2.4, 0.07, STEEL);

  // ---- the other sides, the roofs, and the raised light over the hall
  for (const e of edges(main)) if (e.n[1] < 0.5) wall(f, e, foot, EAVE, WHITE);
  lid(f, main, [36, -4.6], EAVE + 0.28, FELT); f.band(main, EAVE - 0.02, EAVE + 0.28, 0.32, STEEL);
  const LOW = 8.2, walls = edges(rear);
  for (const e of walls) wall(f, e, foot, LOW, WHITE);
  for (let x = 4; x < END - 2; x += 4.4) { const g = p.ground(x, -BACK - 0.5); for (const y of [1.6, UP]) if (y > g + 0.3 && !(y > 5 && Math.abs(x - 32) < 3.6)) f.window(x, -BACK, 0, -1, y, 2.4, 1.5, { ...glass, bars: [1, 0], lit: 0.35 }); }
  lid(f, rear, [38, -12], LOW + 0.2, FELT); f.band(rear, LOW, LOW + 0.2, 0.15, STEEL);
  { const g = p.ground(20, -BACK - 0.6); f.window(19.4, -BACK, 0, -1, g + 0.05, 1.1, 2.1, { frame: BROWN, fw: 0.08, out: 0.05, bars: [0, 0], depth: 0.2 }); }
  const x0 = 33, x1 = 56, z = -3.4, y = EAVE + 0.28, top = [[x0, z - 4.5], [x1, z - 4.5]];
  f.quad(STEEL, [x0, y + 0.9, z], [x1, y + 0.9, z], [x1, y + 2.1, z - 4.5], [x0, y + 2.1, z - 4.5], [0, 1, 0.3]); wall(f, { a: [x0, z], b: [x1, z], n: [0, 1] }, y, y + 0.9, BAND); wall(f, { a: top[0], b: top[1], n: [0, -1] }, y, y + 2.1, BAND);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(BAND, [x, y, z], [x, y, z - 4.5], [x, y + 2.1, z - 4.5], [x, y + 0.9, z], [s, 0, 0]);
  for (let x = x0 + 1.4; x < x1; x += 2.2) p.cyl(0.42, 0.42, 0.3, 10, CANOPY, x, y + 1.45, z - 1.6);

  { // where the footbridge from the slope behind comes in, a little above the floor (the map's bridges only have one height): a porch with glass doors
    const porch = box(29.9, 34.1, -BACK - 0.05, -BACK + 3.4), Y = 7.08;
    for (const e of edges(porch)) wall(f, e, LOW - 0.9, Y + 2.7, WHITE);
    lid(f, porch, [32, -BACK + 1.6], Y + 2.88, FELT); f.band(porch, Y + 2.7, Y + 2.88, 0.2, STEEL);
    f.window(32, -BACK - 0.05, 0, -1, Y + 0.1, 1.8, 2.15, { frame: BROWN, bar: BROWN, fw: 0.09, out: 0.06, bars: [1, 0], glass: LIT, depth: 0.16 });
  }
  { // slabs from the shops to the setts of the square, on the slope
    const X = LEN / 28, P = (i, z) => [i * X, p.ground(i * X, z) + 0.06, z];
    for (let i = 0; i < 28; i++) for (const [a, b] of [[0, 2.5], [2.5, 5], [5, 7.5]]) f.quad(SLABS, P(i, a), P(i + 1, a), P(i + 1, b), P(i, b), [0, 1, 0]);
    // The map's way through the house, behind the stair (in reality upstairs, from the footbridge), has the same slabs.
    const Q = (x, z) => [x, p.ground(x, z) + 0.06, z];
    for (let z = -BACK - 1; z < -0.1; z += 1.59) f.quad(SLABS, Q(30, z), Q(33.8, z), Q(33.8, z + 1.59), Q(30, z + 1.59), [0, 1, 0]);
    p.bare([0, 0], [LEN, 0], [LEN, 7.5], [0, 7.5]); p.bare([30, -BACK - 1], [33.8, -BACK - 1], [33.8, 0], [30, 0]);
  }
  marble(p, f, 0.45, EAVE - 0.5);
  stairs(p, f, UP, foot);
}

/** The end of the house, 9.3 m wide: long splinters of marble, standing, leaning against each other. */
function marble(p, f, y0, y1) {
  const X = -0.12, g = Math.min(p.ground(-0.5, -1), p.ground(-0.5, -9)), P = (u, v, d = 0) => [X - d, y0 + v, -u], N = [-1, 0, 0], W = DEEP, H = y1 - y0;
  f.block(0, -W / 2, -1, 0, W, g - 0.4, y1 + 0.12, 0.1, STEEL);
  const cols = 9, rows = 5, node = (c, r) => [c === 0 ? 0 : c === cols ? W : (W * c) / cols + (hash01(c * 7.1 + r * 3.7) - 0.5) * 0.62, r === 0 ? 0 : r === rows ? H : (H * r) / rows + (hash01(c * 5.3 + r * 9.1) - 0.5) * 1.1];
  const tri = (a, b, c, k, d = 0) => f.tri(MARBLE[Math.floor(hash01(k) * MARBLE.length)], P(...a, d), P(...b, d), P(...c, d), N);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const a = node(c, r), b = node(c + 1, r), d = node(c + 1, r + 1), e = node(c, r + 1), k = c * 31 + r * 17, m = [(a[0] + b[0] + d[0] + e[0]) / 4 + (hash01(k) - 0.5) * 0.4, (a[1] + b[1] + d[1] + e[1]) / 4 + (hash01(k + 3) - 0.5) * 0.9];
    [[a, b], [b, d], [d, e], [e, a]].forEach(([s, t], i) => {
      const q = [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2];
      if (hash01(k + i * 2.3) > 0.45) { tri(s, q, m, k + i * 7.7); tri(q, t, m, k + i * 7.7 + 1.9); } else tri(s, t, m, k + i * 7.7);
    });
  }
  for (let i = 0; i < 46; i++) { // narrow slips laid over the joints
    const r = (k) => hash01(i * 11.3 + k * 47.7), h = 0.7 + r(1) * 1.9, u = 0.3 + r(2) * (W - 0.6), v = 0.1 + r(3) * (H - h - 0.2), w = 0.05 + r(4) * 0.13, lean = (r(5) - 0.5) * 0.7, c = (o) => Math.max(0.05, Math.min(W - 0.05, o));
    const hex = MARBLE[Math.floor(r(6) * MARBLE.length)], mid = v + h * (0.3 + 0.4 * r(7));
    f.tri(hex, P(c(u), v, 0.012), P(c(u + lean / 2 + w), mid, 0.012), P(c(u + lean), v + h, 0.012), N); f.tri(hex, P(c(u), v, 0.012), P(c(u + lean / 2 - w), mid, 0.012), P(c(u + lean), v + h, 0.012), N);
  }
}

/** Straight flight between two walls of concrete on red legs, a landing in front of the glass, and the lift. */
function stairs(p, f, UP, foot) {
  const { x0, x1, z0, z1, end } = STAIR, g = p.ground(x0, 3.3), up = (x) => g + ((UP - g) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))), n = Math.round((UP - g) / 0.17);
  for (const [a, b] of [[z0, z0 + 0.18], [z1 - 0.18, z1]]) { // the side walls, which carry the steps
    const at = (x, y) => (z) => [x, y, z], line = [[x0 - 1.1, g - 0.3, g + 0.95], [x0, g - 0.3, g + 0.95], [x0 + 0.9, g - 0.3, up(x0 + 0.9) + 0.95], [x1, UP - 0.7, UP + 0.95], [end, UP - 0.45, UP + 0.95]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [xa, la, ha] = line[i], [xb, lb, hb] = line[i + 1], c = [at(xa, la), at(xb, lb), at(xb, hb), at(xa, ha)];
      f.quad(CONCRETE, ...c.map((q) => q(b)), [0, 0, 1]); f.quad(CONCRETE, ...c.map((q) => q(a)), [0, 0, -1]);
      f.quad(CONCRETE, c[3](a), c[2](a), c[2](b), c[3](b), [0, 1, 0]); f.quad(CONCRETE, c[0](a), c[1](a), c[1](b), c[0](b), [0, -1, 0]);
    }
    f.quad(CONCRETE, [x0 - 1.1, g - 0.3, a], [x0 - 1.1, g - 0.3, b], [x0 - 1.1, g + 0.95, b], [x0 - 1.1, g + 0.95, a], [-1, 0, 0]); f.quad(CONCRETE, [end, UP - 0.45, a], [end, UP - 0.45, b], [end, UP + 0.95, b], [end, UP + 0.95, a], [1, 0, 0]);
    p.limb([x0, g + 1.1, (a + b) / 2], [x1, UP + 1.1, (a + b) / 2], 0.03, 0.03, RAIL, 5); p.limb([x1, UP + 1.1, (a + b) / 2], [end, UP + 1.1, (a + b) / 2], 0.03, 0.03, RAIL, 5);
  }
  const step = (x1 - x0) / n, rise = (UP - g) / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * step, y = g + i * rise; f.quad(CONCRETE, [x, y, z0], [x, y, z1], [x, y + rise, z1], [x, y + rise, z0], [-1, 0, 0]); f.quad(CONCRETE, [x, y + rise, z0], [x + step, y + rise, z0], [x + step, y + rise, z1], [x, y + rise, z1], [0, 1, 0]); }
  f.quad(CONCRETE, [x0 + 0.9, g - 0.3, z0], [x1, UP - 0.75, z0], [x1, UP - 0.75, z1], [x0 + 0.9, g - 0.3, z1], [0, -1, 0]);
  p.block(x1, end, UP - 0.3, UP, 0, z1, CONCRETE); // landing, up to the door, with rails on both sides and a roof of glass and steel
  for (const [x, zb] of [[x1 + 0.05, z0], [end - 0.05, LIFT[0][1]]]) {
    for (const y of [0.35, 0.7, 1.05]) p.limb([x, UP + y, 0.1], [x, UP + y, zb], 0.022, 0.022, y > 1 ? RAIL : STEEL, 5);
    for (let z = 0.2; z < zb; z += 1.25) p.limb([x, UP, z], [x, UP + 1.05, z], 0.022, 0.022, STEEL, 5);
    for (const z of [0.3, 3.6]) p.limb([x, UP, z], [x, UP + 2.75, z], 0.04, 0.04, STEEL, 6);
  }
  p.block(x1 - 0.5, end + 0.1, UP + 2.75, UP + 2.87, 0.05, 4.2, CANOPY);
  f.block(end, (z0 + z1) / 2, 1, 0, z1 - z0, UP - 0.45, UP + 0.95, 0.05, BAND); f.block((x1 + end) / 2, z1, 0, 1, 2.1, UP - 0.4, UP + 0.45, 0.05, BLUE); // the boards at the top
  f.window(x1 + 1.2, 0, 0, 1, UP + 0.02, 1.7, 2.2, { frame: BROWN, bar: BROWN, fw: 0.09, out: 0.09, bars: [1, 0], glass: LIT, depth: 0.16 });
  for (const x of [x1 - 2.6, x1 + 0.4]) for (const s of [0, 1]) { const y = up(x) - 0.55, b = s ? x + 0.9 : x; f.quad(RED, [b, foot, z0 + 0.25], [b, foot, z1 - 0.25], [b - 0.25, y, z1 - 0.25], [b - 0.25, y, z0 + 0.25], [s ? 1 : -1, 0, 0]); for (const [z, d] of [[z0 + 0.25, -1], [z1 - 0.25, 1]]) if (s) f.quad(RED, [x, foot, z], [b, foot, z], [b - 0.25, y, z], [x - 0.25, y, z], [0, 0, d]); }
  // The lift: red corners, glass between them, a flat lid.
  const T = UP + 3.1, [bx0, bx1] = [LIFT[0][0], LIFT[1][0]];
  for (const e of edges(LIFT)) { wall(f, e, foot, T, RED); if (e.n[1] < -0.5) continue; const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], b = p.ground(m[0] + e.n[0], m[1] + e.n[1]); f.window(...m, ...e.n, b + 0.1, e.len - 1, T - b - 0.75, { frame: BROWN, bar: BROWN, fw: 0.05, out: 0.03, bars: [e.len > 3 ? 1 : 0, 3], glass: LIT, depth: 0.12 }); }
  lid(f, LIFT, [(bx0 + bx1) / 2, 5.4], T + 0.16, FELT); f.band(LIFT, T, T + 0.16, 0.12, BAND);
}

/** Fifteen floors over a glazed ground floor. On each side two stacks of balconies let into the wall between white fins, and windows beside them. */
function tower(p, f, drop) {
  const foot = -drop - 0.5, BASE = 4.3, FLOORS = 15, H = 2.95, TOP = BASE + FLOORS * H + 0.4, IN = 1.35, ring = box(-TX, TX, -TZ, TZ);
  for (const e of edges(ring)) {
    const long = e.len > 16, tx = (e.b[0] - e.a[0]) / e.len, tz = (e.b[1] - e.a[1]) / e.len, flip = tx * e.n[1] - tz * e.n[0] < 0; // measure from the left, seen from outside
    const at = (u, d = 0) => { const t = flip ? e.len - u : u; return [e.a[0] + tx * t + e.n[0] * d, e.a[1] + tz * t + e.n[1] * d]; };
    const strip = (u0, u1, y0, y1, hex, d = 0, n = e.n) => f.quad(hex, ...[[u0, y0], [u1, y0], [u1, y1], [u0, y1]].map(([u, y]) => { const [x, z] = at(u, d); return [x, y, z]; }), [n[0], 0, n[1]]);
    const stacks = long ? [[6.9, 10.6], [11, 14.7]] : [[0.75, 4.35], [4.75, 8.35]], gaps = long ? [[0, 6.9], [10.6, 11], [14.7, e.len]] : [[0, 0.75], [4.35, 4.75], [8.35, e.len]];
    for (const [a, b] of gaps) strip(a, b, BASE, TOP, CREAM);
    for (const [a, b] of stacks) {
      const m = (a + b) / 2, w = b - a;
      strip(a, b, BASE, TOP, CREAM, -IN); strip(a, b, TOP - 0.45, TOP, CREAM);
      for (const [u, s] of [[a, 1], [b, -1]]) { const A = at(u), B = at(u, -IN), t = flip ? -s : s; f.quad(CREAM, [A[0], BASE, A[1]], [B[0], BASE, B[1]], [B[0], TOP, B[1]], [A[0], TOP, A[1]], [tx * t, 0, tz * t]); }
      for (let i = 0; i < FLOORS; i++) {
        const y = BASE + i * H, inner = at(m, -IN);
        f.block(...inner, ...e.n, w, y - 0.12, y + 0.04, IN + 0.35, SLAB);
        const out = at(m, 0.27); f.block(...out, ...e.n, w - 0.04, y + 0.02, y + 0.86, 0.08, FRONT); f.back(...out, ...e.n, w - 0.04, y + 0.02, y + 0.86, FRONT); f.block(...at(m, 0.27), ...e.n, w - 0.04, y + 0.98, y + 1.02, 0.05, DARK);
        const [dx, dz] = at(a + 0.75, -IN), [wx, wz] = at(b - 1.15, -IN);
        f.window(dx, dz, ...e.n, y + 0.08, 0.8, 2.15, { frame: SASH, fw: 0.05, out: 0.04, bars: [0, 0], depth: 0.05, lit: 0.35 }); f.window(wx, wz, ...e.n, y + 0.9, 1.7, 1.33, { frame: SASH, fw: 0.05, out: 0.04, bars: [1, 0], depth: 0.05, lit: 0.35 });
      }
      if (gaps[1][0] === b) for (const u of [a - 0.17, (gaps[1][0] + gaps[1][1]) / 2, stacks[1][1] + 0.17]) f.block(...at(u), ...e.n, 0.34, BASE - 0.1, TOP, 0.42, FIN);
    }
    for (const [u, w] of long ? [[3.4, 1.15], [17.2, 0.95]] : [[11.6, 1]]) for (let i = 0; i < FLOORS; i++) f.window(...at(u), ...e.n, BASE + i * H + 0.95, w, 1.25, { frame: SASH, fw: 0.05, out: 0.03, bars: [0, 0], depth: 0.14, lit: 0.35 });
    // ---- the ground floor stands back between piers
    strip(0, e.len, foot, 0.35, SLAB); strip(0.4, e.len - 0.4, 0.35, BASE - 0.55, LIT, 0.004); strip(0, e.len, BASE - 0.55, BASE, CREAM, 0.01);
    for (let i = 0, n = long ? 6 : 4; i <= n; i++) f.block(...at(0.3 + ((e.len - 0.6) * i) / n), ...e.n, 0.55, foot, BASE - 0.5, 0.12, CREAM);
    for (let u = 1.3; u < e.len - 0.6; u += 1.02) f.block(...at(u), ...e.n, 0.06, 0.3, BASE - 0.55, 0.05, DARK);
    f.block(...at(e.len / 2), ...e.n, e.len - 0.6, 2.75, 2.85, 0.06, DARK);
  }
  lid(f, p.grow(ring, 0.7), [0, 0], TOP + 0.22, FELT); f.band(ring, TOP, TOP + 0.22, 0.7, BAND);
  const plant = box(-4.6, 6.4, -3.6, 3.4), Y = TOP + 0.2;
  for (const e of edges(plant)) wall(f, e, Y, Y + 2.9, CREAM);
  lid(f, plant, [0.9, 0], Y + 3.05, FELT); f.band(plant, Y + 2.9, Y + 3.05, 0.25, BAND);
  p.limb([1, Y + 3, 0], [1, Y + 9, 0], 0.06, 0.035, STEEL, 6);
}
