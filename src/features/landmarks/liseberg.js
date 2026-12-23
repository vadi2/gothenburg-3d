// The amusement park's main entrance on Örgrytevägen: two pink towers with white edges (first built 1940) and a white grid between
// them, on a gate with a green roof; a row of small domed booths, and the long hall beside it with two green eaves.
// Places and outlines follow the map; heights and colours are read off a photo in the city's Korsvägen report of 2013 (reference
// only). The booths have no photo: they copy the domed kiosk that stands in front of the gate there. No name, no logo.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect, wall, beam, LIT, ROOM, UNLIT } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const PINK = paint('#c9a6a2', 'ochre'), ROSE = paint('#ad8683', 'ochre'), WHITE = paint('#e6e3dc', 0), CREAM = paint('#e4e0d6', 'ochre'), GREEN = paint('#92ae8f', 'copper'), JADE = paint('#6fa291', 'copper'), MINT = paint('#8cb5a9', 'copper');
const YELLOW = paint('#dda52c', 0), RED = paint('#b8433c', 0), BROWN = paint('#4a3a33', 0), BULB = paint('#f1ead8', 42), METAL = paint('#c9cdcd', 0), FLAT = paint('#6c7072', 'roofing'), FLAGS = [paint('#6f5a9c', 0), paint('#6fae62', 0), paint('#4f7fae', 0)];

const O = { origin: [1439.725, 1139.45], heading: 207.56 }; // midway between the towers; +x = west along the gate, +z = the street
const TOWER = 5.13, SIDE = 8.6, INNER = 3.75, DEEP = 2.5; // the gate house: closed from INNER to SIDE, open between
const BOOTHS = [[12.2, -0.9, 0], [17.1, -0.9, 0.25], [21.4, 0.4, 0.5], [25.7, 2.2, 0.55], [29.4, 4.8, 0.6], [33.1, 8.3, 0.7], [36.9, 11.5, 0.75]]; // x, z, how much the ground has risen
const HALL = [[-14.2, -11.1], [-52.9, -11.1], [-52.8, -23.2], [-39.9, -23.2], [-39.9, -27], [-24.6, -27], [-24.8, -31], [-6.8, -30.1], [-7.1, -17.6], [-14.2, -17.6]];
const POLES = [-19, -27, -35, -43, -51].map((x) => [x, -4.6]);
const stud = ([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15);

export default [
  { name: 'Park entrance', at: [1435.2, 1141.8], also: [[1444.3, 1137.1]], ...O, open: true, solids: [rect(INNER, SIDE, -DEEP, DEEP), rect(-SIDE, -INNER, -DEEP, DEEP)], build: gate },
  { name: 'Park booths', at: [1429, 1146], also: [[1425, 1148], [1420, 1149], [1416, 1149], [1411, 1149], [1407, 1148], [1401, 1146]], ...O, door: [12.2, 2.4], build: booths },
  { name: 'Park kiosk', at: [1453, 1137], ...O, door: [-13, 1], build: (p, f, drop) => { kiosk(p, f, -12.3, -2.9, 2.75, 0, drop, 1); kiosk(p, f, -16.4, -5.9, 2.5, -0.1, drop, 2); } },
  { name: 'Park hall', at: [1476, 1150], also: [[1468, 1141]], ...O, door: [-30, -10], solids: POLES.map(stud), build: hall },
];

/** One small lamp: a single face, for there are hundreds of them. Arguments as for f.block(). */
function bulb(f, x, z, nx, nz, w, y0, y1, d) {
  const P = (u, y) => [x + nz * u + nx * d, y, z - nx * u + nz * d];
  f.quad(BULB, P(-w / 2, y0), P(w / 2, y0), P(w / 2, y1), P(-w / 2, y1), [nx, 0, nz]);
}

/** A banner hanging along its mast, seen from both sides; it bends a little away from it. */
function banner(f, x, y, z, w, h, hex) {
  const at = (i) => [x + (w * i) / 4, z + Math.sin(i * 1.3) * 0.09];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = at(i), [bx, bz] = at(i + 1), low = (k) => y - h + 0.14 * Math.sin(k * 0.9);
    for (const s of [1, -1]) f.quad(hex, [ax, low(i), az + s * 0.012], [bx, low(i + 1), bz + s * 0.012], [bx, y, bz + s * 0.012], [ax, y, az + s * 0.012], [0, 0, s]);
  }
}

/** Eight-sided booth: pink panels between white posts, ticket windows, and a curved copper hat with a ball on top. */
function kiosk(p, f, x, z, r, y, drop, seed) {
  const ring = Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), top = y + 3;
  f.walls(ring, -drop, y + 0.35, ROSE); f.walls(ring, y + 0.35, top, PINK);
  edges(ring).forEach((e, i) => {
    const [mx, mz] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], open = (i + seed) % 2 === 0, w = e.len - 0.75;
    p.limb([e.a[0], y - 0.3, e.a[1]], [e.a[0], top, e.a[1]], 0.11, 0.1, WHITE, 6);
    f.block(mx, mz, ...e.n, w + 0.2, y + 0.98, y + 2.5, 0.05, WHITE);
    f.block(mx, mz, ...e.n, w, y + 1.08, y + 2.4, 0.06, open ? LIT : UNLIT);
    f.block(mx, mz, ...e.n, 0.05, y + 1.08, y + 2.4, 0.08, WHITE);
    if (open) f.block(mx, mz, ...e.n, w + 0.2, y + 0.92, y + 0.99, 0.32, WHITE); else f.block(mx, mz, ...e.n, w + 0.2, y + 1.7, y + 1.76, 0.08, WHITE);
  });
  f.band(ring, top - 0.28, top, 0.08, WHITE); f.band(ring, top, top + 0.16, 0.28, WHITE);
  const eave = r + 0.32, s = r / 2.9;
  p.lathe([[eave, 0], [eave * 0.95, 0.2], [eave * 0.86, 0.62 * s], [eave * 0.7, 1.12 * s], [eave * 0.46, 1.52 * s], [eave * 0.2, 1.8 * s], [0.13, 2.1 * s], [0.07, 2.55 * s]], 16, MINT, x, top + 0.14, z);
  p.lathe([[0, -0.19], [0.15, -0.11], [0.19, 0], [0.15, 0.11], [0, 0.19]], 8, WHITE, x, top + 0.24 + 2.6 * s, z);
}
function booths(p, f, drop) { BOOTHS.forEach(([x, z, y], i) => kiosk(p, f, x, z, i === 0 || i === 6 ? 2.95 : 2.62, y, drop, i)); }

function tower(p, f, x) {
  const w = 1.2, y0 = 7.8, y1 = 20.2, y2 = 23.2, ring = rect(x - w, x + w, -w, w), slim = rect(x - 0.92, x + 0.92, -0.92, 0.92);
  f.walls(ring, y0, y1, PINK);
  for (const e of edges(ring)) { // white ribs, and a white edge at each corner
    const q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
    for (const t of [0.07, 0.93]) f.block(...q(t), ...e.n, 0.34, y0, y1, 0.09, CREAM);
    for (const t of [0.35, 0.65]) f.block(...q(t), ...e.n, 0.12, y0, y1 - 0.4, 0.07, CREAM);
    for (const t of [0.07, 0.93]) for (let y = y0 + 0.5; y < y1; y += 0.62) bulb(f, ...q(t), ...e.n, 0.1, y, y + 0.1, 0.15);
    for (let y = y0 + 2.6; y < y1 - 1; y += 3.1) f.block(...q(0.5), ...e.n, 0.2, y, y + 0.34, 0.03, BROWN);
  }
  f.band(ring, y1 - 0.1, y1 + 0.18, 0.14, CREAM); f.band(ring, y1 + 0.18, y1 + 0.62, 0.3, JADE); f.band(ring, y1 + 0.62, y1 + 0.74, 0.12, CREAM);
  p.prism(ring, y1 + 0.5, y1 + 0.74, CREAM, CREAM);
  f.walls(slim, y1 + 0.74, y2, PINK);
  for (const e of edges(slim)) for (const t of [0.09, 0.5, 0.91]) f.block(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, ...e.n, t === 0.5 ? 0.12 : 0.3, y1 + 0.74, y2 + (t === 0.5 ? -0.3 : 0.22), 0.08, CREAM);
  f.band(slim, y2 - 0.3, y2, 0.06, JADE); p.prism(slim, y2 - 0.2, y2, CREAM, JADE);
  // Rod, dish and star.
  p.limb([x, y2 - 0.1, 0], [x, y2 + 2.7, 0], 0.06, 0.04, METAL, 6); p.lathe([[0.05, 0], [0.34, 0.12], [0.05, 0.24]], 8, JADE, x, y2 + 1.2, 0);
  const c = y2 + 3.1; p.lathe([[0, -0.2], [0.2, 0], [0, 0.2]], 8, RED, x, c, 0);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 0.48 : 0.68; for (const [u, v] of [[Math.cos(a), 0], [Math.cos(a) * 0.4, Math.cos(a) * 0.9]]) if (v || !(i % 1)) p.limb([x, c, 0], [x + u * r, c + Math.sin(a) * r, v * r], 0.09, 0.012, RED, 5); }
}

function gate(p, f, drop) {
  for (const s of [-1, 1]) {
    tower(p, f, s * TOWER);
    // The two closed ends with ticket windows, white columns in front of them and behind.
    const body = rect(Math.min(s * INNER, s * SIDE), Math.max(s * INNER, s * SIDE), -DEEP + 0.5, DEEP - 0.5);
    f.walls(body, -drop, 0.7, ROSE); f.walls(body, 0.7, 5, PINK); f.band(body, 0.66, 0.78, 0.05, CREAM);
    for (const e of edges(body)) {
      const n = e.len > 4 ? [0.3, 0.7] : [0.5], m = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
      for (const t of n) { f.block(...m(t), ...e.n, 1.5, 0.95, 3.25, 0.06, CREAM); f.block(...m(t), ...e.n, 1.18, 1.1, 3.1, 0.07, t < 0.6 ? ROOM : LIT); f.block(...m(t), ...e.n, 0.05, 1.1, 3.1, 0.1, CREAM); f.block(...m(t), ...e.n, 1.18, 2.5, 2.56, 0.1, CREAM); f.block(...m(t), ...e.n, 1.6, 0.9, 1, 0.36, CREAM); }
      f.block(...m(0.5), ...e.n, e.len, 3.75, 3.87, 0.05, CREAM);
    }
    for (const z of [-DEEP + 0.12, DEEP - 0.12]) for (const x of [INNER + 0.1, INNER + 1.35, SIDE - 1.45, SIDE - 0.2]) {
      p.limb([s * x, -drop, z], [s * x, 4.75, z], 0.25, 0.2, CREAM, 12); f.block(s * x, z - 0.32, 0, 1, 0.64, 4.75, 5, 0.64, CREAM);
    }
    // A white spiral on each shoulder of the roof.
    const at = (i) => { const a = i * 0.75, r = 0.52 - i * 0.011; return [s * (SIDE - 0.5) + Math.cos(a) * r, 7.05 + i * 0.075, Math.sin(a) * r]; };
    for (let i = 0; i < 30; i++) p.limb(at(i), at(i + 1), 0.09, 0.085, WHITE, 5);
    p.limb([s * (SIDE - 0.5), 6.9, 0], [s * (SIDE - 0.5), 9.5, 0], 0.05, 0.03, METAL, 5);
    // White lattice gates, folded back against the walls of the passage.
    for (const z of [-1.35, 0, 1.35]) f.block(s * (INNER - 0.02), z, -s, 0, 0.07, 0.15, 2.5, 0.1, WHITE);
    for (const y of [0.15, 1.3, 2.43]) f.block(s * (INNER - 0.02), 0, -s, 0, 2.77, y, y + 0.07, 0.1, WHITE);
    for (let k = -5; k <= 5; k++) f.block(s * (INNER - 0.02), k * 0.25, -s, 0, 0.025, 0.2, 2.45, 0.08, WHITE);
  }
  // Beam, green roof all round, and the stepped front above it.
  const beamRing = rect(-SIDE, SIDE, -DEEP, DEEP);
  p.prism(beamRing, 5, 5.45, ROSE, ROSE); f.band(beamRing, 5.33, 5.45, 0.16, CREAM);
  const lip = rect(-SIDE - 0.95, SIDE + 0.95, -DEEP - 0.95, DEEP + 0.95), inner = rect(-SIDE + 0.1, SIDE - 0.1, -DEEP + 0.9, DEEP - 0.9);
  p.prism(lip, 5.45, 5.68, CREAM, JADE); f.slope(lip, inner, 5.68, 6.25, JADE);
  p.prism(inner, 5.7, 6.95, PINK, JADE); f.band(inner, 6.82, 6.97, 0.12, JADE);
  const front = rect(-6.6, 6.6, -1.75, 1.75); p.prism(front, 6.2, 7.85, PINK, JADE); f.band(front, 7.72, 7.9, 0.14, JADE); f.band(front, 6.24, 6.36, 0.05, CREAM);
  for (const s of [-1, 1]) { // zigzag, a wreath in the middle, and a sunflower under each tower
    const z = s * 1.75, zig = (i) => [(-3.8 + i * 0.38), i % 2 ? 7.36 : 6.86];
    for (let i = 0; i < 20; i++) { const [ax, ay] = zig(i), [bx, by] = zig(i + 1); if (Math.abs(ax + 0.19) > 0.8) f.quad(CREAM, [ax, ay - 0.05, z + s * 0.03], [bx, by - 0.05, z + s * 0.03], [bx, by + 0.06, z + s * 0.03], [ax, ay + 0.06, z + s * 0.03], [0, 0, s]); }
    p.disc(0.42, CREAM, 0, 7.1, z, 0, s, 0.03); p.disc(0.27, JADE, 0, 7.1, z, 0, s, 0.05);
    for (const x of [-TOWER, TOWER]) {
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, b = a + 0.3, c = a - 0.3, P = (t, r) => [x + Math.cos(t) * r, 7.1 + Math.sin(t) * r, z + s * 0.05]; f.tri(YELLOW, P(c, 0.27), P(a, 0.53), P(b, 0.27), [0, 0, s]); }
      p.disc(0.3, YELLOW, x, 7.1, z, 0, s, 0.055); p.disc(0.19, BROWN, x, 7.1, z, 0, s, 0.07);
    }
    for (let x = -SIDE - 0.6; x <= SIDE + 0.6; x += 0.62) bulb(f, x, s * (DEEP + 0.95), 0, s, 0.1, 5.52, 5.62, 0.06);
    // Lamps under the lintel, and the dark board with today's hours, without words.
    f.block(0, s * (DEEP - 0.1), 0, s, 5.2, 4.1, 4.9, 0.12, BROWN); for (const x of [-1.3, 1.3]) f.block(x, s * (DEEP - 0.1), 0, s, 1.9, 4.42, 4.52, 0.13, CREAM);
  }
  // The grid between the towers: three uprights, four rails, a white board, and three banners above.
  const E = TOWER - 1.2, rail = (y, w = 0.16) => f.block(0, -w / 2, 0, 1, E * 2, y - w / 2, y + w / 2, w, WHITE);
  for (const y of [10.7, 13.4, 16.1, 18.8]) rail(y);
  for (const x of [-1.96, 0, 1.96]) f.block(x, -0.08, 0, 1, 0.16, 7.8, 18.8, 0.16, WHITE);
  for (const s of [-1, 1]) for (const y of [13.4, 16.1, 18.8]) for (let x = -E + 0.3; x < E; x += 0.56) bulb(f, x, 0, 0, s, 0.1, y - 0.05, y + 0.05, 0.13);
  p.prism(rect(-3.4, 2.9, -0.2, 0.2), 9.5, 12.1, CREAM, CREAM);
  for (const s of [-1, 1]) { [11.45, 11.05, 10.65, 10.25, 9.95].forEach((y, i) => f.block(-0.4, s * 0.2, 0, s, [3.6, 2.8, 3.9, 3.2, 1.6][i], y, y + 0.11, 0.012, ROSE)); }
  [[3.5, 11.9, 0.62], [4, 11.1, 0.5], [3.3, 10.4, 0.55], [3.7, 9.8, 0.42], [2.9, 12.3, 0.4]].forEach(([x, y, r], i) => { // painted flowers at the corner of the board
    for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + i; p.disc(r * 0.42, i % 2 ? GREEN : JADE, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, 0, 0, s, 0.24 + i * 0.012); } p.disc(r * 0.34, i % 2 ? YELLOW : RED, x, y, 0, 0, s, 0.31); }
  });
  [-1.96, 0, 1.96].forEach((x, i) => { p.limb([x, 18.8, 0], [x, 22.4, 0], 0.045, 0.035, METAL, 6); banner(f, x + 0.04, 22.2, 0, 1.25, 2.9, FLAGS[[0, 1, 0][i]]); });
}

/** Two storeys of pink panels in a white grid; each has a green eave all round, and a grey flat roof lies on top. */
function hall(p, f, drop) {
  const up = p.grow(HALL, -2.6), W = 2.42;
  const grid = (ring, y0, y1, rails, windows) => {
    for (const e of edges(ring)) {
      const n = Math.max(1, Math.round(e.len / W)), q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t], w = e.len / n;
      for (let i = 0; i <= n; i++) f.block(...q(i / n), ...e.n, 0.14, y0, y1, 0.07, CREAM);
      for (const y of rails) f.block(...q(0.5), ...e.n, e.len, y, y + 0.11, 0.06, CREAM);
      if (windows && e.len > 5) for (let i = 0; i < n; i++) if (i % 5 !== 4) { f.block(...q((i + 0.5) / n), ...e.n, w - 0.5, ...windows, 0.05, (i * 7) % 5 < 2 ? ROOM : UNLIT); f.block(...q((i + 0.5) / n), ...e.n, 0.06, ...windows, 0.08, CREAM); }
    }
  };
  f.walls(HALL, -drop, 0.4, C.graniteDark); f.walls(HALL, 0.4, 7.2, PINK); grid(HALL, 0.4, 6.3, [0.4, 3.05, 3.5, 6], [3.75, 5.85]);
  const lip = p.grow(HALL, 1.35); p.prism(lip, 6.3, 6.42, CREAM, GREEN); f.slope(lip, up, 6.42, 7.75, GREEN);
  f.walls(up, 7.4, 13, PINK); grid(up, 7.75, 13, [8.7, 9.7, 11.1, 12.3], null);
  const high = p.grow(up, 1.2); p.prism(high, 9.75, 9.86, CREAM, GREEN); f.slope(high, p.grow(up, -0.02), 9.86, 10.75, GREEN);
  const cap = p.grow(up, 0.55); p.prism(cap, 12.95, 13.3, CREAM, FLAT);
  // Shop and entrance towards the street: glass behind a white fascia, with a flat roof over the doors.
  const Z = HALL[0][1], e = { a: [-23, Z + 0.09], b: [-41, Z + 0.09], n: [0, 1], len: 18 };
  wall(f, e, 0.1, 2.95, ROOM); f.block(-32, Z, 0, 1, 18.4, 2.95, 3.6, 0.55, CREAM);
  for (let i = 0; i <= 9; i++) f.block(-23 - i * 2, Z, 0, 1, 0.12, 0.1, 2.95, 0.16, CREAM);
  for (const x of [-28, -36]) slidingDoors(f, p, x, Z, 0, 1, { sets: 1, metal: CREAM, canopy: 0, out: 0.3 });
  p.prism(rect(-38.5, -25.5, Z, Z + 2.9), 3.5, 3.72, CREAM, GREEN); for (const x of [-38, -32, -26]) p.limb([x, -drop, Z + 2.6], [x, 3.55, Z + 2.6], 0.09, 0.09, CREAM, 8);
  POLES.forEach(([x, z], i) => { p.limb([x, -drop, z], [x, 9.6, z], 0.075, 0.045, WHITE, 8); p.lathe([[0, -0.09], [0.09, 0], [0, 0.09]], 6, YELLOW, x, 9.68, z); banner(f, x + 0.06, 9.3, z, 1.35, 3.3, FLAGS[i % 3]); beam(p, [x, 9.32, z], [x + 1.42, 9.32, z], 0.04, METAL); });
}
