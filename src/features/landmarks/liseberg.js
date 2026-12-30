// Beside the amusement park's main gate (liseberg-gate.js): the double ticket booth and the low hall on Örgrytevägen, as they stand since the high hall behind it
// made way for the railway tunnel. Outlines, heights and the scalloped rim: the city's base map; roofs and the small striped dome: its aerial photo of 2025. The
// front follows the lower floor in a photo of the city's Korsvägen report of 2013 (all looked at only). Guesses: that this front is still there, the hall's sides
// and back, how high the dome is.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect, wall, beam, ROOM, UNLIT } from './facade.js';
import { slidingDoors } from './glass-doors.js';
import { O, booth, planted } from './liseberg-gate.js';

const PINK = paint('#c9a6a2', 'ochre'), WHITE = paint('#e6e3dc', 0), CREAM = paint('#e4e0d6', 'ochre'), OLIVE = paint('#a3ad8b', 'copper'), MINT = paint('#c0d3c6', 'roofing'), STRIPES = [paint('#e3e7e1', 0), paint('#8fb3a3', 0)];
const YELLOW = paint('#dda52c', 0), METAL = paint('#c9cdcd', 0), FLAGS = [paint('#6f5a9c', 0), paint('#6fae62', 0), paint('#4f7fae', 0)];

const HALL = [[-14.2, -11.1], [-52.9, -11.1], [-52.8, -23.2], [-39.9, -23.2], [-39.9, -27], [-24.6, -27], [-24.8, -31], [-6.8, -30.1], [-7.1, -17.6], [-14.2, -17.6]];
const DOUBLE = [[-12.4, -1.6], [-16.3, -4.6]]; // the two booths under one roof
const RIM = [[-10.6, -0.4], [-9.8, -2], [-9.6, -3.3], [-9.9, -4.1], [-10.4, -5.3], [-11.3, -5.8], [-12.8, -6.1], [-13.5, -6.7], [-14.1, -8.2], [-14.5, -8.5], [-16.1, -8.7], [-17.4, -8], [-19.2, -5.8], [-19.2, -4.7], [-18.8, -4.3], [-18.6, -3], [-18.2, -2.5], [-16, -2], [-15.3, -1.5], [-14.1, 0.5], [-12.5, 0.7], [-11.7, 0.4]];
const POLES = [-19, -27, -35, -43, -51].map((x) => [x, -4.6]);
const stud = ([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15);

export default [
  { name: 'Park kiosk', at: [1453, 1137], ...O, door: [-13, 1], build: (p, f, drop, ground) => { DOUBLE.forEach(([x, z], i) => booth(p, f, x, z, ground(x, z) - 0.05, drop, i + 2, ground)); planted(p, f, RIM, ground(-14.3, -3) + 3.3, DOUBLE); } },
  { name: 'Park hall', at: [1476, 1150], also: [[1468, 1141]], ...O, door: [-30, -10], fine: true, solids: POLES.map(stud), build: hall },
];

/** A banner hanging along its mast, seen from both sides; it bends a little away from it. */
function banner(f, x, y, z, w, h, hex) {
  const at = (i) => [x + (w * i) / 4, z + Math.sin(i * 1.3) * 0.09];
  for (let i = 0; i < 4; i++) {
    const [ax, az] = at(i), [bx, bz] = at(i + 1), low = (k) => y - h + 0.14 * Math.sin(k * 0.9);
    for (const s of [1, -1]) f.quad(hex, [ax, low(i), az + s * 0.012], [bx, low(i + 1), bz + s * 0.012], [bx, y, bz + s * 0.012], [ax, y, az + s * 0.012], [0, 0, s]);
  }
}

/** One low storey of pink panels in a white grid: a sloping strip of olive green along the street, behind it a flat mint roof with a small striped dome at the corner. */
function hall(p, f, drop) {
  const W = 2.42, EAVE = 5.25, TOP = 5.75, LOW = 4.45, [strip, back, wing] = [rect(-52.9, -14.2, -17.6, -11.1), [[-24.6, -17.6], [-24.6, -27], [-39.9, -27], [-39.9, -23.2], [-52.8, -23.2], [-52.9, -17.6]], [[-7.1, -17.6], [-6.8, -30.1], [-24.8, -31], [-24.6, -17.6]]];
  const front = (e) => e.n[1] > 0.9 && e.a[1] > -12;
  f.walls(HALL, -drop, 0.4, C.graniteDark); f.walls(HALL, 0.4, LOW, PINK);
  for (const [ring, top] of [[strip, EAVE], [back, TOP]]) f.walls(ring, LOW - 0.02, top, PINK);
  for (const e of edges(HALL)) {
    const n = Math.max(1, Math.round(e.len / W)), q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t], w = e.len / n;
    for (let i = 0; i <= n; i++) f.block(...q(i / n), ...e.n, 0.14, 0.4, LOW, 0.07, CREAM);
    for (const y of [0.4, 3.05, LOW - 0.11]) f.block(...q(0.5), ...e.n, e.len, y, y + 0.11, 0.06, CREAM);
    if (e.len > 5) for (let i = 0; i < n; i++) if (i % 5 !== 4) for (const [y0, y1] of front(e) ? [[3.75, 4.3]] : [[1.1, 2.7]]) { f.block(...q((i + 0.5) / n), ...e.n, w - 0.5, y0, y1, 0.05, (i * 7) % 5 < 2 ? ROOM : UNLIT); f.block(...q((i + 0.5) / n), ...e.n, 0.06, y0, y1, 0.08, CREAM); }
  }
  // roofs: the strip rises a little to the flat roof, which has a pale edge
  { const [x0, x1, z0, z1] = [-53.3, -13.8, -17.6, -10.5], P = (x, z, y) => [x, y, z]; f.quad(OLIVE, P(x0, z1, EAVE), P(x1, z1, EAVE), P(x1, z0, TOP - 0.1), P(x0, z0, TOP - 0.1), [0, 1, 0.1]);
    f.quad(CREAM, P(x0, z1, EAVE - 0.22), P(x1, z1, EAVE - 0.22), P(x1, z1, EAVE), P(x0, z1, EAVE), [0, 0, 1]); f.quad(CREAM, P(x0, z1, EAVE - 0.22), P(x1, z1, EAVE - 0.22), P(x1, -11.1, EAVE - 0.22), P(x0, -11.1, EAVE - 0.22), [0, -1, 0]);
    f.quad(PINK, P(x0, z0, EAVE - 0.02), P(x1, z0, EAVE - 0.02), P(x1, z0, TOP - 0.1), P(x0, z0, TOP - 0.1), [0, 0, -1]);
    for (const [x, s] of [[x0, -1], [x1, 1]]) { f.quad(CREAM, P(x, z1, EAVE - 0.22), P(x, z0, EAVE - 0.22), P(x, z0, TOP - 0.1), P(x, z1, EAVE), [s, 0, 0]); f.quad(CREAM, P(x, z1, EAVE - 0.22), P(x, z0, EAVE - 0.22), P(x - s * 0.5, z0, EAVE - 0.22), P(x - s * 0.5, z1, EAVE - 0.22), [0, -1, 0]); }
    for (let x = x0 + 1.2; x < x1; x += 1.2) f.fine.quad(CREAM, [x, EAVE + 0.02, z1], [x + 0.03, EAVE + 0.02, z1], [x + 0.03, TOP - 0.08, z0], [x, TOP - 0.08, z0], [0, 1, 0.1]); }
  f.band(back, TOP - 0.25, TOP + 0.08, 0.12, CREAM); lid(f, back, [-39.5, -20], TOP, MINT);
  f.walls(wing, LOW - 0.02, LOW + 0.35, CREAM); for (const { a, b, n } of edges(wing)) if (a[1] !== b[1]) wall(f, { a: b, b: a, n: [-n[0], -n[1]] }, LOW, LOW + 0.35, CREAM); f.band(wing, LOW + 0.15, LOW + 0.35, 0.1, CREAM); lid(f, wing, [-16, -24], LOW + 0.1, MINT);
  dome(f, -11.4, -21.2, 3, LOW + 0.1, 2.5); for (const [x, z] of [[-19.5, -13], [-23, -14.6], [-31, -20], [-31.5, -24]]) p.box(0.9, 0.7, 0.9, METAL, x, (z > -17.6 ? EAVE + 0.2 : TOP) + 0.3, z);
  // Shop and entrance towards the street: glass behind a white fascia, with a flat roof over the doors.
  const Z = HALL[0][1], e = { a: [-23, Z + 0.09], b: [-41, Z + 0.09], n: [0, 1], len: 18 };
  wall(f, e, 0.1, 2.95, ROOM); f.block(-32, Z, 0, 1, 18.4, 2.95, 3.6, 0.55, CREAM);
  for (let i = 0; i <= 9; i++) f.block(-23 - i * 2, Z, 0, 1, 0.12, 0.1, 2.95, 0.16, CREAM);
  for (const x of [-28, -36]) slidingDoors(f, p, x, Z, 0, 1, { sets: 1, metal: CREAM, canopy: 0, out: 0.3 });
  p.prism(rect(-38.5, -25.5, Z, Z + 2.9), 3.5, 3.72, CREAM, OLIVE); for (const x of [-38, -32, -26]) p.limb([x, -drop, Z + 2.6], [x, 3.55, Z + 2.6], 0.09, 0.09, CREAM, 8);
  POLES.forEach(([x, z], i) => { p.limb([x, -drop, z], [x, 9.6, z], 0.075, 0.045, WHITE, 8); p.lathe([[0, -0.09], [0.09, 0], [0, 0.09]], 6, YELLOW, x, 9.68, z); banner(f, x + 0.06, 9.3, z, 1.35, 3.3, FLAGS[i % 3]); beam(p, [x, 9.32, z], [x + 1.42, 9.32, z], 0.04, METAL); });
}
/** Low dome of sixteen sheets, pale green and white in turn, that bulge a little. */
function dome(f, x, z, r, y, high) {
  const P = (k, t) => { const a = (k * Math.PI) / 16, c = Math.cos((t * Math.PI) / 2) * r * (k % 2 ? 1.05 : 1); return [x + Math.cos(a) * c, y + Math.sin((t * Math.PI) / 2) * high, z + Math.sin(a) * c]; };
  for (let k = 0; k < 32; k++) for (let i = 0; i < 6; i++) { const [a, b, c, d] = [P(k, i / 6), P(k + 1, i / 6), P(k + 1, (i + 1) / 6), P(k, (i + 1) / 6)], n = [a[0] - x, 0.3 + i * 0.6, a[2] - z]; if (i < 5) f.quad(STRIPES[(k >> 1) % 2], a, b, c, d, n); else f.tri(STRIPES[(k >> 1) % 2], a, b, [x, y + high, z], n); }
}
