// The old seamen's church at Stigbergstorget, today a music house: a brick gable with a copper edge and a copper ship, a porch on four columns,
// and a lower wing on the slope to the east. Outline from the map; colours, parts and heights from the notes read off a photo of the front
// (docs/reference/landmarks-compared.md), whose heights are themselves estimates. A visitor's picture of the hall shows tall windows in its long side.
// The roofs are read off the city's photo from the air. Guesses: how steep they are, the sides and the back, the small windows by the porch, how the ship is rigged. The letters on the front are left out.
// Local frame: x along the gable to the east, z out of it towards the square, y = 0 at the foot of the steps.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const BRICK = paint('#b39e85', 'brick'), WING = paint('#a3968a', 'brick'), COPPER = paint('#7d9f91', 'copper'), EDGE = paint('#6b8a7d', 0), STONE = paint('#a39686', 'step');
const DOOR = paint('#5b4638', 'wood'), SASH = paint('#ddd9cf', 0), IRON = paint('#3d4442', 0);

const X0 = -6.8, X1 = 6.65, BACK = -22.75, EAVE = 9.2, RIDGE = 12.2, FLOOR = 0.75; // the hall
const W = { x0: X1, x1: 33.1, z0: -20.45, z1: -5.75, top: 5.6 }; // the wing
const PORCH = { x: 3.1, z: 2.6, y: 3.75 }, LAST = 1.6; // half the width, depth, top of the balcony; how far the steps reach beyond it

function church(p, f, drop, ground) {
  const hall = rect(X0, X1, BACK, 0), wing = rect(W.x0, W.x1, W.z0, W.z1), mid = (X0 + X1) / 2, white = { frame: SASH, bar: SASH, fw: 0.07, out: 0.03, depth: 0.14, lit: 0.4 };
  // Hall: walls, both gables, the roof with its copper edge close to the brick.
  f.walls(hall, -drop, EAVE, BRICK);
  for (const [z, s] of [[0, 1], [BACK, -1]]) {
    f.tri(BRICK, [X0, EAVE, z], [X1, EAVE, z], [mid, RIDGE, z], [0, 0, s]);
    for (const x of [X0, X1]) { // copper band up the slope of the gable: front, and underside
      const e = Math.sign(x - mid), o = z + s * 0.12, A = [x + e * 0.12, EAVE - 0.4], B = [mid, RIDGE - 0.4], h = 0.52;
      f.quad(EDGE, [A[0], A[1], o], [B[0], B[1], o], [B[0], B[1] + h, o], [A[0], A[1] + h, o], [0, 0, s]);
      f.quad(EDGE, [A[0], A[1], z], [B[0], B[1], z], [B[0], B[1], o], [A[0], A[1], o], [0, -1, 0]);
    }
  }
  for (const x of [X0, X1]) {
    const e = Math.sign(x - mid), o = x + e * 0.12, r = 0.12;
    f.quad(COPPER, [o, EAVE + 0.12, r], [o, EAVE + 0.12, BACK - r], [mid, RIDGE + 0.12, BACK - r], [mid, RIDGE + 0.12, r], [e * 3, 6.7, 0]);
    f.quad(EDGE, [o, EAVE - 0.28, r], [o, EAVE - 0.28, BACK - r], [o, EAVE + 0.12, BACK - r], [o, EAVE + 0.12, r], [e, 0, 0]); f.quad(EDGE, [x, EAVE - 0.28, r], [x, EAVE - 0.28, BACK - r], [o, EAVE - 0.28, BACK - r], [o, EAVE - 0.28, r], [0, -1, 0]);
  }
  p.limb([mid, RIDGE + 0.14, 0.12], [mid, RIDGE + 0.14, BACK - 0.12], 0.09, 0.09, EDGE, 6);
  // Three tall narrow windows close together over the porch; a door behind the balcony, low windows beside it.
  for (const x of [-1.25, 0, 1.25]) { f.window(mid + x, 0, 0, 1, 4.75, 0.72, 4.1, { ...white, frame: STONE, fw: 0.1, bars: [0, 5], lit: 1 }); f.block(mid + x, 0, 0, 1, 1, 4.6, 4.73, 0.12, STONE); }
  for (const x of [-5.1, 5.1]) f.window(mid + x, 0, 0, 1, 1.6, 1.15, 1.45, { ...white, bars: [1, 0] });
  ship(p, f, mid - 4.95, 5.05);
  // Long side towards the slope, and the piece of the other above the wing.
  for (let i = 0; i < 5; i++) { const z = -3 - i * 4.2; f.window(X0, z, -1, 0, 3.1, 1.25, 5, { ...white, bars: [1, 5], lit: 0.7 }); f.block(X0, z, -1, 0, 1.5, 2.95, 3.08, 0.12, STONE); if (ground(X0 - 1, z) < -0.7) f.window(X0, z, -1, 0, Math.max(-1.3, ground(X0 - 1, z) + 0.6), 1.1, 1.3, { ...white, bars: [1, 0] }); }
  for (let i = 0; i < 4; i++) f.window(X1, -7.7 - i * 3.6, 1, 0, 6.4, 1.1, 2.2, { ...white, bars: [1, 2], lit: 0.7 });
  for (const x of [-3.6, 0, 3.6]) for (const y of [-2.2, 0.8, 4.2]) f.window(mid + x, BACK, 0, -1, y, 1.1, 1.5, { ...white, bars: [1, 0] });
  // Copper downpipes.
  const pipe = (x, z, nx, nz, y1, y0) => f.drain({ a: [x, z], b: [x + 1, z], n: [nx, nz], len: 1 }, 0, y0, y1, { hex: EDGE, out: 0.02 });
  pipe(X1 - 0.35, 0, 0, 1, EAVE - 0.1, ground(X1, 0.3)); pipe(X0 + 0.35, 0, 0, 1, EAVE - 0.1, ground(X0, 0.3));

  // Wing: two floors over a basement that comes out of the slope, a low hipped roof in the same green sheet, two chimneys on it and a small pointed roof in the north-east corner.
  f.walls(wing, -drop, W.top, WING); f.band(wing, W.top - 0.35, W.top + 0.1, 0.14, EDGE);
  const y1 = W.top + 0.1, r1 = y1 + 0.55, zm = (W.z0 + W.z1) / 2;
  f.quad(COPPER, [W.x0, y1, W.z1], [W.x1, y1, W.z1], [W.x1 - 5, r1, zm], [W.x0, r1, zm], [0, 1, 0.1]); f.quad(COPPER, [W.x0, y1, W.z0], [W.x1, y1, W.z0], [W.x1 - 5, r1, zm], [W.x0, r1, zm], [0, 1, -0.1]); f.tri(COPPER, [W.x1, y1, W.z0], [W.x1, y1, W.z1], [W.x1 - 5, r1, zm], [0.1, 1, 0]);
  f.chimney(W.x0 + 7.9, zm + 0.5, r1 - 0.3, r1 + 1.1, 1.1, 0.8, WING); f.chimney(W.x0 + 20.6, zm - 1.2, r1 - 0.4, r1 + 1.9, 1.1, 0.9, WING);
  { const [a, b, c, d, h] = [W.x1 - 4.6, W.x1 + 0.14, W.z0 - 0.14, W.z0 + 5.2, y1 + 1.5], top = [(a + b) / 2, h, (c + d) / 2], q = [[a, c], [b, c], [b, d], [a, d]].map(([x, z]) => [x, y1 + 0.03, z]); q.forEach((v, i) => { const w = q[(i + 1) % 4]; f.tri(COPPER, v, w, top, [(v[0] + w[0]) / 2 - top[0], 3, (v[2] + w[2]) / 2 - top[2]]); }); }
  const rows = [-3.9, -0.55, 2.9];
  for (const [z, s, n] of [[W.z1, 1, 9], [W.z0, -1, 9]]) for (let i = 0; i < n; i++) for (const y of rows) {
    const x = W.x0 + 2 + (i * (W.x1 - W.x0 - 3.6)) / (n - 1); if (ground(x, z + s) + 0.45 > y || (s > 0 && i === 1 && y < 1)) continue;
    f.window(x, z, 0, s, y, 1.05, 1.35, { ...white, bars: [1, 0] });
  }
  for (let i = 0; i < 4; i++) for (const y of rows) { const z = W.z0 + 2.2 + i * 3.4; if (ground(W.x1 + 1, z) + 0.45 < y) f.window(W.x1, z, 1, 0, y, 1.05, 1.35, { ...white, bars: [1, 0] }); }
  { const x = W.x0 + 2 + (W.x1 - W.x0 - 3.6) / 8, g = ground(x, W.z1 + 0.5) + 0.15; f.window(x, W.z1, 0, 1, g, 1.1, 2.2, { ...white, glass: DOOR, bar: DOOR, frame: STONE, door: true }); f.block(x, W.z1, 0, 1, 1.9, g - 0.6, g, 0.9, STONE); f.block(x, W.z1, 0, 1, 1.9, g + 2.5, g + 2.62, 1.1, EDGE); }
  pipe(W.x1 - 0.4, W.z1, 0, 1, W.top - 0.1, ground(W.x1, W.z1 + 0.3));
  f.chimney(mid + 2.2, BACK + 5, RIDGE - 1.6, RIDGE + 1.3, 1, 0.8, WING);
  porch(p, f, mid, ground, white);
}

/** Porch: a stone floor up five steps, two round columns in front and two square ones by the wall, a balcony edged in copper, a brown double door. */
function porch(p, f, mid, ground, white) {
  const { x: w, z: d, y } = PORCH, low = Math.min(ground(mid - w, d + LAST), ground(mid + w, d + LAST)) - 0.4;
  p.block(mid - w, mid + w, low, FLOOR, 0, d, STONE);
  const g = ground(mid, d + LAST), n = 5, rise = (FLOOR - g) / n;
  for (let i = 1; i < n; i++) p.block(mid - w, mid + w, low, FLOOR - i * rise, d + (i - 1) * 0.36, d + i * 0.36, STONE);
  f.window(mid, 0, 0, 1, FLOOR, 1.9, 2.35, { ...white, glass: DOOR, bar: DOOR, frame: STONE, fw: 0.16, door: true, panes: true, bars: [1, 2] });
  for (const s of [-1, 1]) {
    const x = mid + s * (w - 0.4);
    p.cyl(0.2, 0.23, y - 0.35 - FLOOR, 16, STONE, x, (y - 0.35 + FLOOR) / 2, d - 0.4); p.cyl(0.32, 0.32, 0.12, 16, STONE, x, FLOOR + 0.06, d - 0.4); p.cyl(0.31, 0.24, 0.16, 16, STONE, x, y - 0.42, d - 0.4);
    p.block(x - 0.2, x + 0.2, FLOOR, y - 0.35, 0, 0.32, STONE);
    // Railing beside the steps.
    const X = mid + s * (w - 0.08), Z = d + (n - 1) * 0.36;
    p.limb([X, FLOOR + 0.95, d], [X, g + 1, Z], 0.03, 0.03, IRON, 6); for (const [yy, z] of [[FLOOR, d], [g, Z]]) p.limb([X, yy - 0.1, z], [X, yy + 0.98, z], 0.028, 0.028, IRON, 6);
    p.limb([X, FLOOR + 0.95, 0.3], [X, FLOOR + 0.95, d], 0.03, 0.03, IRON, 6);
  }
  p.block(mid - w, mid + w, y - 0.35, y, 0, d, STONE);
  // The balcony's front: seamed copper sheet with a handrail.
  p.block(mid - w - 0.05, mid + w + 0.05, y - 0.3, y + 0.75, d - 0.05, d + 0.05, COPPER); for (const s of [-1, 1]) p.block(mid + s * (w + 0.01) - 0.05, mid + s * (w + 0.01) + 0.05, y - 0.3, y + 0.75, 0, d, COPPER);
  p.block(mid - w - 0.1, mid + w + 0.1, y + 0.75, y + 0.82, d - 0.1, d + 0.1, EDGE);
}

/** Relief in copper: a full-rigged ship, 3 m high, standing a hand's breadth off the wall. */
function ship(p, f, x, y) {
  const N = [0, 0, 1], q = (hex, pts, z) => { for (let i = 1; i < pts.length - 1; i++) f.tri(hex, ...[pts[0], pts[i], pts[i + 1]].map(([a, b]) => [x + a, y + b, z]), N); };
  // Every piece has a rim down to the wall, so that it throws a shadow.
  const piece = (hex, pts, z = 0.14) => { q(hex, pts, z); pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], c = pts.reduce((s, v) => [s[0] + v[0] / pts.length, s[1] + v[1] / pts.length], [0, 0]), m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1], 0]; f.quad(hex, [x + a[0], y + a[1], 0], [x + b[0], y + b[1], 0], [x + b[0], y + b[1], z], [x + a[0], y + a[1], z], m); }); };
  piece(EDGE, [[-1.3, 0.62], [-1.12, 0.12], [0.85, 0.1], [1.3, 0.72], [0.9, 0.58], [-0.9, 0.52]]);
  for (const [a, b] of [[-1.35, -0.1], [-0.35, -0.02], [0.65, 0.06]]) piece(EDGE, [[a, b], [a + 0.5, b + 0.1], [a + 0.95, b], [a + 0.5, b - 0.09]], 0.08); // waves
  for (const [m, h, w] of [[-0.78, 2.5, 0.36], [0, 3, 0.44], [0.72, 2.6, 0.36]]) {
    p.limb([x + m, y + 0.5, 0.08], [x + m, y + h, 0.08], 0.03, 0.018, EDGE, 5);
    const s = (h - 0.85) / 3; for (let i = 0; i < 3; i++) { const a = w * (1 - i * 0.18), b = w * (0.86 - i * 0.18), y0 = 0.78 + i * s; piece(COPPER, [[m - a, y0], [m, y0 + 0.07], [m + a, y0], [m + b, y0 + s * 0.84], [m - b, y0 + s * 0.84]]); }
  }
  piece(COPPER, [[1.25, 0.95], [1.78, 1.08], [1.08, 2.1]], 0.1); p.limb([x + 1.1, y + 0.7, 0.08], [x + 1.85, y + 1.1, 0.08], 0.03, 0.015, EDGE, 5);
}

const mid = (X0 + X1) / 2;
export default [{
  name: 'Sjömanskyrkan', at: [-1922, 840], origin: [-1920.7, 851], heading: 7.5, door: [mid, PORCH.z + LAST], build: church,
  solids: [rect(mid - PORCH.x, mid + PORCH.x, 0, PORCH.z + LAST)],
}];
