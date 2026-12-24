// Beside the amusement park's main gate (liseberg-gate.js): the long hall with two green eaves on Örgrytevägen, and two domed kiosks.
// Outlines follow the map; heights and colours are read off a photo in the city's Korsvägen report of 2013 (reference only).
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect, wall, beam, LIT, ROOM, UNLIT } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { O } from './liseberg-gate.js';

const PINK = paint('#c9a6a2', 'ochre'), ROSE = paint('#ad8683', 'ochre'), WHITE = paint('#e6e3dc', 0), CREAM = paint('#e4e0d6', 'ochre'), GREEN = paint('#92ae8f', 'copper'), MINT = paint('#8cb5a9', 'copper');
const YELLOW = paint('#dda52c', 0), METAL = paint('#c9cdcd', 0), FLAT = paint('#6c7072', 'roofing'), FLAGS = [paint('#6f5a9c', 0), paint('#6fae62', 0), paint('#4f7fae', 0)];

const HALL = [[-14.2, -11.1], [-52.9, -11.1], [-52.8, -23.2], [-39.9, -23.2], [-39.9, -27], [-24.6, -27], [-24.8, -31], [-6.8, -30.1], [-7.1, -17.6], [-14.2, -17.6]];
const POLES = [-19, -27, -35, -43, -51].map((x) => [x, -4.6]);
const stud = ([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15);

export default [
  { name: 'Park kiosk', at: [1453, 1137], ...O, door: [-13, 1], build: (p, f, drop) => { kiosk(p, f, -12.3, -2.9, 2.75, 0, drop, 1); kiosk(p, f, -16.4, -5.9, 2.5, -0.1, drop, 2); } },
  { name: 'Park hall', at: [1476, 1150], also: [[1468, 1141]], ...O, door: [-30, -10], solids: POLES.map(stud), build: hall },
];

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
