// The houses round the pool in the amusement park: the long restaurant of two floors with white awnings on the north side, the long pink house with a lantern
// tower on the south side, the second tower with the covered hall by the river, two kiosks on the lawn.
// Lines, steps, awnings and the height of every edge from the city's base map; roofs from its aerial photos of 2017 to 2025 (the restaurant replaced an older
// house between 2017 and 2021); the towers and the long house's east end off a photo of about 2013, the restaurant's colours and floors off three newer ones
// that show it in the background (docs/reference/liseberg-inside.md). Guesses: how doors and windows are spread, the backs, all of the hall but its outline.
// Local frames: +z = the front towards the pool, x along it, y = 0 on the paving at the door.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, edges, joints, lid, LIT, rect, threshold, UNLIT } from './facade.js';

const flat = (hex) => paint(hex, 0);
const PINK = flat('#b98b85'), GROOVE = flat('#a57a75'), WHITE = flat('#e6e2da'), FOOT = paint('#8f8a84', 'granite'), STEP = paint('#a9a49b', 'step'), DECK = paint('#8d8172', 'wood');
const SHEET = flat('#a3bfae'), SEAM = flat('#8fac9b'), EAVE = flat('#4f8069'), FELT = paint('#5f6366', 'roofing'), DARK = flat('#3c3f42'), CLOTH = flat('#ece8de'), CLEAR = paint('#b9c4c4', 'pane');
const GOLD = paint('#c9a552', 12), LEAD = flat('#3d7a68'), LAWN = flat('#5f8f43'), LEAF = ['#4f6b33', '#5d7a3c'].map(flat), BLOOM = ['#eceae2', '#e3a9b4', '#d8798a'].map(flat);

const UP = 4.5, EAVES = 8.55, BAY = 2.86, W0 = -25.4, W1 = 20.36; // the restaurant: floor of its terrace, eaves, one bay, the ends of the terrace
const TOP = [[-45.3, -32.5], [44, -10.2], [41.5, -0.4], [30.1, -3.2], [29.8, -1.8], [W1, -4.3], [W0, -4.3], [W0, -0.4], [-40.7, -0.4], [-40.5, -11.5], [-39.4, -11.5], [-39.4, -20.1], [-45.6, -21.8]]; // its upper floor
const LOW = [[42.6, -10.5], [66, -4.2], [64.7, 4.5], [48.1, 0.3], [40.4, 0], [W1, 0], [W1, -5]], EAST = [[65.2, -4.4], [78.6, -0.7], [76.6, 7], [64.7, 7]]; // the low part with a terrace on top, the house at its end

const PARTS = [[-21.3, 20.9, -14.3, 0, 9.5, 11.1], [-31, -21, -13.3, -0.9, 7.7, 8.9], [-39.5, -31, -13.3, -1, 5.4, 6.5], [20.6, 31.9, -13.4, -1, 7.8, 9], [31.6, 42.2, -13.2, -1, 5.6, 6.7]]; // the long house: x0, x1, z0, z1, eaves, ridge
const GATE = [0.1, 3.1, 3.3]; // the footway through it: from x, to x, height
const HALL = [[-3.8, -33.7], [2.8, -29.9], [4.4, -22.2], [10.9, -16.7], [11, -1.2], [-20.5, -2.2], [-15.1, -33.3]], TOWERS = [rect(42, 48.2, -13, -3.6), rect(-4.5, 4.6, -9.2, 0)];
/** A part of the long house, the one with the footway in two halves. */
const halves = ([x0, x1, z0, z1]) => (x0 < GATE[0] && x1 > GATE[1] ? [rect(x0, GATE[0], z0, z1), rect(GATE[1], x1, z0, z1)] : [rect(x0, x1, z0, z1)]);

export default [
  { name: 'Restaurant by the pool', at: [1522, 1198], also: [[1589, 1181]], origin: [1531, 1203], heading: 23.4957, door: [0, 4], fine: true, build: restaurant, solids: [rect(22.5, 38.4, 0, 1.6), rect(-35, W0, -0.4, 0.6)], fences: [rect(W0 - 0.2, 17.7, 2.95, 3.25), rect(W0 - 0.3, W0, 0.6, 3.2), rect(17.5, 17.8, 0, 3.2)] },
  { name: 'Long house by the pool', at: [1560, 1256], origin: [1566.2, 1242.4], heading: 205.1, door: [0, 2], fine: true, open: true, solids: [...PARTS.flatMap(halves), TOWERS[0]], roofs: [{ ring: rect(GATE[0], GATE[1], PARTS[0][2], PARTS[0][3]), under: GATE[2], top: PARTS[0][5] }], build: longHouse }, // the outline in the data is up to 2 m off the walls,
  { name: 'Tower and covered hall by the river', at: [1621, 1241], origin: [1611.6, 1224.2], heading: 205.1, door: [0, 2], fine: true, open: true, solids: [HALL, TOWERS[1]], build: hall },
  { name: 'Kiosk on the lawn', at: [1570, 1213], origin: [1569.9, 1213.5], heading: 292.3, door: [0, 5], build: (p, f, drop) => kiosk(f, drop, 3.8, 2.35, LAWN) },
  { name: 'Kiosk by the lawn', at: [1539, 1238], origin: [1539.4, 1238.4], heading: 23.5, door: [0, 5], build: (p, f, drop) => kiosk(f, drop, 4.05, 1.75, FELT) },
];

// ---- Shared parts ----------------------------------------------------------------------------------------------------------------
/** Pink boards on a stone foot, a white cornice under a green sheet edge. */
function pinkWalls(f, ring, drop, y1, { eave = true, base = [ring] } = {}) {
  const y = base.length > 1 ? GATE[2] : y1; if (y < y1) f.walls(ring, y, y1, PINK);
  for (const r of base) { f.walls(r, 0.3, y, PINK); f.band(r, -drop, 0.3, 0.06, FOOT); }
  if (eave) { f.band(ring, y1 - 0.45, y1 - 0.12, 0.14, WHITE); f.band(ring, y1 - 0.12, y1 + 0.12, 0.42, EAVE); }
}

const DOORS = { frame: WHITE, fw: 0.14, out: 0.08, depth: 0.12, glass: WHITE, bars: [1, 1], door: true, panes: true }; // white double door with panes
const white = (o) => ({ frame: WHITE, fw: 0.14, out: 0.07, depth: 0.14, bars: [1, 1], thick: 0.03, lit: 0.6, ...o });
/** Window under a white shelf, as in the photo of the long house. */
const shelved = (f, x, z, nz, y, w, h) => { f.window(x, z, 0, nz, y, w, h, white({ bars: [1, 0] })); f.fine.block(x, z, 0, nz, w + 0.7, y + h + 0.16, y + h + 0.34, 0.2, WHITE); };
/** White double door with panes, a deep white lintel over it. */
function pair(p, f, x, z, nz, y = threshold(p, x, z, 0, nz, 1.9)) {
  f.window(x, z, 0, nz, y, 1.9, 2.25, { ...DOORS, fw: 0.16, fan: false });
  f.block(x, z, 0, nz, 2.7, y + 2.45, y + 3.05, 0.12, WHITE); f.fine.block(x, z, 0, nz, 3, y + 3.05, y + 3.2, 0.24, WHITE);
}

/** Cloth on a frame from (z0, y0) down to (z1, y1) with a hem, seen from both sides. */
function awning(f, x0, x1, z0, y0, z1, y1, hem, hex) {
  const n = [0, Math.abs(z1 - z0), (y0 - y1) * Math.sign(z1 - z0)], s = Math.sign(z1 - z0);
  for (const [d, m] of [[0, n], [-0.02, n.map((v) => -v)]]) f.quad(hex, [x0, y0 + d, z0], [x1, y0 + d, z0], [x1, y1 + d, z1], [x0, y1 + d, z1], m);
  for (const [d, m] of [[0, s], [-0.015 * s, -s]]) f.quad(hex, [x0, y1, z1 + d], [x1, y1, z1 + d], [x1, y1 - hem, z1 + d], [x0, y1 - hem, z1 + d], [0, 0, m]);
}

/** White rail with upright slats between two points. */
function rail(p, f, a, b, ya, yb = ya, h = 1) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 0.24), N = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], P = (t) => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t, a[1] + (b[1] - a[1]) * t];
  for (const q of [0.1, h]) { const [u, v] = [P(0), P(1)]; p.limb([u[0], u[1] + q, u[2]], [v[0], v[1] + q, v[2]], 0.035, 0.035, WHITE, 4); }
  for (let i = 0; i <= n; i++) { const [x, y, z] = P(i / n), thick = i % 8 === 0 || i === n ? 0.05 : 0.02; for (const s of [-1, 1]) f.fine.back(x, z, s * N[0], s * N[1], 2 * thick, y, y + h, WHITE); }
}

/** Straight flight along x from (x0, y0) up to (x1, y1), closed below, rails on the outer side. */
function flight(p, f, x0, x1, z0, z1, y0, y1, drop) {
  const n = Math.round((y1 - y0) / 0.17), run = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * (i + 1)) / n; p.block(x0 + i * run, x1, i ? y - (y1 - y0) / n - 0.04 : -drop, y - 0.04, z0, z1, WHITE); p.block(x0 + i * run, x0 + (i + 1.1) * run, y - 0.04, y, z0, z1 + 0.02, STEP); }
  rail(p, f, [x0, z1 - 0.06], [x1, z1 - 0.06], y0, y1);
}

/** Low roof whose eaves turn up at the corners: `inner` = its upper edge, `over` = how far it stands out. */
function pagoda(f, inner, over, y, rise) {
  const lip = 0.3, [[x0, z0], , [x1, z1]] = inner, X = [x0 - over, x1 + over], Z = [z0 - over, z1 + over], corners = [[X[0], Z[0]], [X[1], Z[0]], [X[1], Z[1]], [X[0], Z[1]]];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4], c = inner[i], d = inner[(i + 1) % 4], M = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], ts = [0, 0.09, 0.2, 0.8, 0.91, 1], up = [lip, lip * 0.35, 0, 0, lip * 0.35, lip], n = [i === 1 ? 1 : i === 3 ? -1 : 0, i === 2 ? 1 : i === 0 ? -1 : 0];
    for (let k = 0; k < 5; k++) {
      const p0 = M(a, b, ts[k]), p1 = M(a, b, ts[k + 1]), q0 = M(c, d, ts[k]), q1 = M(c, d, ts[k + 1]), y0 = y + up[k], y1 = y + up[k + 1];
      f.quad(SHEET, [p0[0], y0, p0[1]], [p1[0], y1, p1[1]], [q1[0], y + rise, q1[1]], [q0[0], y + rise, q0[1]], [n[0] * 0.3, 1, n[1] * 0.3]);
      f.quad(EAVE, [p0[0], y0, p0[1]], [p1[0], y1, p1[1]], [p1[0], y1 - 0.16, p1[1]], [p0[0], y0 - 0.16, p0[1]], [n[0], 0, n[1]]);
      f.quad(WHITE, [p0[0], y0 - 0.16, p0[1]], [p1[0], y1 - 0.16, p1[1]], [q1[0], y - 0.2, q1[1]], [q0[0], y - 0.2, q0[1]], [0, -1, 0]);
    }
  });
  f.quad(SHEET, ...inner.map(([x, z]) => [x, y + rise, z]), [0, 1, 0]);
}

/** Round window with a star of white bars in a wide white ring. */
function rose(p, f, x, y, z, nx, nz, r) {
  p.disc(r, WHITE, x, y, z, nx, nz, 0.07); p.disc(r * 0.66, UNLIT, x, y, z, nx, nz, 0.1);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 6, c = Math.cos(a) * r * 0.66, s = Math.sin(a) * r * 0.66, w = 0.03, P = (k, o) => [x + nz * (c * k - s * o) + nx * 0.12, y + s * k + c * o, z - nx * (c * k - s * o) + nz * 0.12], q = w / (r * 0.66); f.fine.quad(WHITE, P(-1, -q), P(1, -q), P(1, q), P(-1, q), [nx, 0, nz]); }
}

/** The golden lantern on a tower: a green stem with a crown of leaves, a gilded cup, a lid with leaves and a finial. */
function lantern(p, x, y, z) {
  p.lathe([[0.5, 0], [0.42, 0.25], [0.16, 0.45], [0.16, 0.8], [0.62, 1.15], [0.78, 1.5], [0.5, 1.55]], 10, LEAD, x, y, z);
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, c = Math.cos(a), s = Math.sin(a); p.limb([x + c * 0.6, y + 1.35, z + s * 0.6], [x + c * 0.98, y + 1.72, z + s * 0.98], 0.13, 0.02, LEAD, 4); p.limb([x + c * 0.5, y + 3.2, z + s * 0.5], [x + c * 0.72, y + 3.52, z + s * 0.72], 0.1, 0.02, LEAD, 4); }
  p.lathe([[0.42, 1.55], [0.72, 3.05]], 10, GOLD, x, y, z); p.lathe([[0.8, 3.05], [0.82, 3.2], [0.3, 3.45], [0.12, 3.7], [0.05, 4.2], [0.01, 4.25]], 10, LEAD, x, y, z); p.ball(0.14, GOLD, x, y + 4.3, z);
}

/** Square tower: pink boards, white corner posts, a low roof, on it a small storey with white panels, a second roof and the lantern. `faces` = walls that are seen. */
function tower(p, f, ring, drop, ground, eaves, faces, doors) {
  const es = edges(ring), [[x0, z0], , [x1, z1]] = ring, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  pinkWalls(f, ring, drop, eaves, { eave: false }); f.band(ring, eaves - 0.3, eaves, 0.12, WHITE);
  for (const e of es) for (const t of [0.1, e.len - 0.1]) f.block(...at(e, t), ...e.n, 0.2, 0.3, eaves - 0.3, 0.06, WHITE);
  for (const i of faces) {
    const e = es[i], [x, z] = at(e, e.len / 2), g = ground(...at(e, e.len / 2, 0.5));
    if (doors.includes(i)) {
      rose(p, f, x, eaves - 1.75, z, ...e.n, 1); rose(p, f, x, eaves - 4.35, z, ...e.n, 1);
      f.window(x, z, ...e.n, g + 0.08, 1.45, 2.3, { ...DOORS, fw: 0.12 });
      for (const s of [-1, 1]) f.fine.block(...at(e, e.len / 2 + s * 0.9), ...e.n, 0.16, 0.3, eaves - 4.7, 0.08, WHITE);
      f.window(...at(e, e.len * 0.18), ...e.n, g + 1.05, 0.8, 1.2, white());
    } else { rose(p, f, x, eaves - 1.75, z, ...e.n, 0.85); for (const s of [-1, 1]) f.window(...at(e, e.len / 2 + s * 1.75), ...e.n, eaves - 2.35, 0.65, 1.05, white({ bars: [0, 1] })); }
    joints(f.fine, e, 0.3, eaves - 0.5, GROOVE, f.holes(e), 0.6);
  }
  const s = Math.min(x1 - x0, z1 - z0) * 0.32, small = rect(mx - s, mx + s, mz - s, mz + s);
  pagoda(f, small, Math.min(x1 - x0, z1 - z0) / 2 - s + 0.55, eaves, 0.42); // the longer sides get a flat strip below
  f.quad(SHEET, [x0, eaves + 0.02, z0], [x1, eaves + 0.02, z0], [x1, eaves + 0.02, z1], [x0, eaves + 0.02, z1], [0, 1, 0]); f.band(ring, eaves - 0.02, eaves + 0.16, 0.5, EAVE);
  const y = eaves + 0.36; f.walls(small, y, y + 1.75, PINK);
  for (const e of edges(small)) { for (let k = 0; k < 3; k++) { const [x, z] = at(e, (e.len * (k + 0.5)) / 3); f.block(x, z, ...e.n, 1.05, y + 0.4, y + 1.5, 0.05, WHITE); f.block(x, z, ...e.n, 0.72, y + 0.55, y + 1.36, 0.07, PINK); } f.block(...at(e, e.len / 2), ...e.n, e.len, y + 1.6, y + 1.75, 0.08, WHITE); }
  pagoda(f, rect(mx - 0.6, mx + 0.6, mz - 0.6, mz + 0.6), s - 0.6 + 0.5, y + 1.78, 0.55);
  lantern(p, mx, y + 2.3, mz);
}

/** Boxes with leaves and flowers along a rail. */
function boxes(f, x0, x1, y, z) {
  f.fine.block((x0 + x1) / 2, z - 0.12, 0, 1, x1 - x0, y - 0.2, y, 0.24, WHITE);
  for (let i = 0, n = Math.round((x1 - x0) * 34); i < n; i++) { const r = (k) => hash01(i * 13 + k * 7 + x0 * 5), s = 0.035 + 0.035 * r(1), x = x0 + r(2) * (x1 - x0), h = y + 0.04 + 0.2 * r(3), c = z + (r(4) - 0.5) * 0.26, a = r(5) * 3, P = (k) => [x + Math.cos(a + k) * s, h + Math.sin(a + k) * s, c + Math.sin(a + k) * s * 0.5]; f.fine.quad(r(6) < 0.62 ? LEAF[i % 2] : BLOOM[i % 3], P(0), P(1.57), P(3.14), P(4.71), [0, 0.4, 1]); }
}

// ---- The restaurant --------------------------------------------------------------------------------------------------------------
function restaurant(p, f, drop, ground) {
  const es = edges(TOP), n = Math.round((W1 - W0) / BAY), bay = (W1 - W0) / n, X = (i) => W0 + bay * i;
  pinkWalls(f, TOP, drop, EAVES); restaurantRoof(f);
  // Ground floor under the terrace: tall dark-framed glass between pink piers.
  const under = rect(W0, W1, -4.4, 0); f.walls(under, 0.3, UP - 0.1, PINK); f.band(under, -drop, 0.3, 0.06, FOOT);
  p.block(W0, W1, UP - 0.12, UP, -4.3, 0, DECK); f.block((W0 + W1) / 2, 0, 0, 1, W1 - W0, UP - 0.5, UP + 0.1, 0.16, WHITE);
  for (let i = 0; i < n; i++) {
    const x = X(i + 0.5);
    const sill = Math.max(0.3, ground(x, 0.3) + 0.04); f.window(x, 0, 0, 1, sill, bay - 0.75, 3.5 - sill, { frame: DARK, fw: 0.06, out: 0.03, depth: 0.16, bars: [2, 0], thick: 0.04, glass: i % 5 === 3 ? UNLIT : LIT });
    f.fine.block(x, 0, 0, 1, bay - 0.7, 2.6, 2.7, 0.05, DARK);
    if (i % 5 === 2) f.window(x, -4.3, 0, 1, UP + 0.02, 1.5, 2.2, { ...DOORS, out: 0.07 }); else f.window(x, -4.3, 0, 1, UP + 0.95, 1.25, 1.45, white());
  }
  // The west stair arrives on a landing in front of the terrace.
  const L = W0 + 1.3; p.block(W0, L, UP - 0.12, UP, 0, 0.6, DECK); f.block((W0 + L) / 2, 0.6, 0, 1, 1.3, UP - 0.3, UP + 0.02, 0.04, WHITE); rail(p, f, [W0, 0.56], [L, 0.56], UP); rail(p, f, [L, 0.56], [L, 0.02], UP); rail(p, f, [L, 0.02], [W1, 0.02], UP);
  // Frames of the awnings on both levels; below the cloth is out, above it is half drawn in.
  for (let i = 0; i <= n; i++) {
    const x = Math.min(W1 - 0.06, Math.max(W0 + 0.06, X(i))), low = x < 17.6;
    p.box(0.09, 2.45, 0.09, WHITE, i ? x : L, UP + 1.22, -0.12); p.limb([x, 8.1, -4.3], [x, UP + 2.42, -0.08], 0.05, 0.05, WHITE, 4);
    if (low) { p.box(0.1, 3.3, 0.1, WHITE, x, 1.15, 3.02); p.limb([x, 4.05, 0.1], [x, 2.75, 3.06], 0.05, 0.05, WHITE, 4); }
  }
  p.box(W1 - W0, 0.1, 0.1, WHITE, (W0 + W1) / 2, UP + 2.42, -0.12); awning(f, W0, W1, -4.28, 8.17, -2.4, 7.62, 0.12, CLOTH);
  awning(f, W0, 17.6, 0.18, 4.14, 3.12, 2.86, 0.24, CLOTH);
  for (const [x, z] of [[W0 - 0.15, 0.6], [17.65, 0.1]]) rail(p, f, [x, z], [x, 3.05], ground(x, z), ground(x, 3.05), 0.85);
  for (let i = 0; i < n - 1; i++) { // rail with flowers along the tables below, a gate without them at every fifth bay
    const a = X(i) + 0.05, b = X(i + 1) - 0.05, g = ground((a + b) / 2, 2.4); rail(p, f, [a, 3.05], [b, 3.05], ground(a, 3.05), ground(b, 3.05), 0.85);
    if (i % 5 === 2) continue;
    boxes(f, a + 0.2, b - 0.2, g + 0.98, 3.1);
    for (const s of [0.3, 0.72]) { const x = a + (b - a) * s, z = 1.55 + (i % 2) * 0.3; p.cyl(0.42, 0.42, 0.04, 10, DECK, x, g + 0.74, z); p.cyl(0.03, 0.2, 0.76, 6, DARK, x, g + 0.36, z); for (const d of [-0.62, 0.62]) { p.box(0.4, 0.05, 0.4, DARK, x + d, g + 0.45, z); p.box(0.04, 0.45, 0.4, DARK, x + d * 1.3, g + 0.7, z); p.box(0.05, 0.5, 0.34, DARK, x + d, g + 0.2, z); } }
  }
  // West block: three windows upstairs, below them one wide one beside the stair; its door under a dark canopy towards the main walk.
  for (const x of [-37.8, -33, -28.2]) f.window(x, -0.4, 0, 1, 5.55, 1.5, 1.7, white());
  const low = ground(-42, -6); f.window(-38.2, -0.4, 0, 1, low + 0.9, 2.4, 2.3, white({ frame: DARK, bars: [2, 0], lit: 1 }));
  const north = es[0], west = es[8], street = es[12];
  const door = at(west, west.len / 2); f.window(...door, ...west.n, low + 0.05, 2.6, 2.7, { frame: DARK, fw: 0.08, out: 0.05, depth: 0.16, bars: [2, 1], glass: LIT }); f.block(...door, ...west.n, 2.6, low + 3, low + 3.22, 3.2, DARK);
  for (const s of [-1.2, 1.2]) { const q = at(west, west.len / 2 + s, 3); p.box(0.1, 3 + low + drop, 0.1, DARK, q[0], (3 + low - drop) / 2, q[1]); }
  for (const t of [2.2, west.len - 2.2]) for (const [y, h] of [[low + 1, 1.8], [5.55, 1.7]]) f.window(...at(west, t), ...west.n, y, 1.5, h, white());
  for (const e of [es[10], es[11]]) f.row(e, Math.max(1, Math.round(e.len / 4)), 5.55, 1.5, 1.7, white());
  f.row(street, 3, 5.55, 1.5, 1.7, white({ margin: 1 })); f.row(street, 3, 0.9, 1.8, 2.2, white({ margin: 1 })); f.row(north, 14, 5.7, 1.2, 1.2, white({ margin: 3 })); f.row(es[1], 2, 5.7, 1.2, 1.3, white({ margin: 1 }));
  f.row(es[2], 4, 5.45, 1.25, 1.45, white({ margin: 0.5 })); f.row(es[4], 3, 5.45, 1.25, 1.45, white({ margin: 0.4 }));
  for (const e of es) for (const t of [0.14, e.len - 0.14]) if (e.len > 3) f.fine.block(...at(e, t), ...e.n, 0.28, 0.3, EAVES - 0.45, 0.08, WHITE);
  // The low part to the east with a terrace on top, and the taller house at its end.
  pinkWalls(f, LOW, drop, UP + 0.1, { eave: false }); f.band(LOW, UP - 0.3, UP + 0.1, 0.14, WHITE); lid(f, LOW, [45, -3], UP + 0.1, DECK);
  for (const i of [2, 3, 4]) { const e = edges(LOW)[i]; rail(p, f, i === 4 ? [38.4, 0] : e.a, i === 4 ? [e.a[0], 0] : e.b, UP + 0.1); const k = Math.max(1, Math.round(e.len / 4)); for (let j = 0; j <= k; j++) f.block(...at(e, Math.min(e.len - 0.2, Math.max(0.2, (e.len * j) / k))), ...e.n, 0.34, 0.3, UP - 0.3, 0.1, WHITE); if (i === 2) f.row(e, k, 0.9, 1.7, 2, white({ skip: (j) => j === 1 })); }
  pair(p, f, 44.2, 0.17, 1); rail(p, f, [W1, 0], [37.3, 0], UP + 0.1);
  p.block(37.3, 38.4, -drop, UP - 0.02, 0, 1.6, WHITE); p.block(37.3, 38.4, UP - 0.02, UP + 0.1, 0, 1.62, DECK); rail(p, f, [37.3, 1.54], [38.34, 1.54], UP + 0.1); rail(p, f, [38.34, 1.54], [38.34, 0], UP + 0.1); // landing of the east stair
  pinkWalls(f, EAST, drop, 9.2, { eave: false }); f.band(EAST, 8.8, 9.25, 0.12, WHITE); lid(f, EAST, [71, 1], 9.1, FELT);
  const q = edges(EAST); for (const i of [0, 2]) { f.row(q[i], 3, 5.6, 1.2, 1.4, white()); f.row(q[i], 3, 1, 1.2, 1.6, white()); } for (const e of q) for (const t of [0.15, e.len - 0.15]) f.block(...at(e, t), ...e.n, 0.3, 0.3, 8.8, 0.08, WHITE);
  flight(p, f, 22.6, 37.3, 0.1, 1.6, ground(22.4, 0.9), UP + 0.1, drop); flight(p, f, -35, W0, -0.4, 0.6, ground(-35.2, 0.2), UP, drop);
}

/** Pale green sheet: a ridge near the back wall, a steep side to the north and a long, nearly flat one to the south. Over the west block a dark flat field. */
function restaurantRoof(f) {
  const y = EAVES + 0.12, top = y + 1.15, R = (a) => [a, top, -28.9 + (a + 45.3) * 0.2497], E = (a, c) => [a, y, c], q = (hex, ...v) => f.quad(hex, ...v, [0, 1, 0]);
  const r0 = R(-42.6), r1 = R(39.5), ne = E(44.5, -10.5), nw = E(-45.7, -33), se = E(41.7, 0), w = [W0, y + 0.45, -8], v = [-38.4, y + 0.45, -8], a = [-38.4, y + 0.8, -5], b = [W0, y + 0.8, -5];
  q(EAVE, nw, ne, r1, r0); f.tri(EAVE, ne, se, r1, [0, 1, 0]); f.tri(EAVE, nw, E(-46, -21.6), r0, [0, 1, 0]);
  q(SHEET, r0, R(-39), E(-39, -19.8), E(-46, -21.6)); q(SHEET, R(-39), R(W0), w, [-39, y + 0.45, -8]);
  q(FELT, [-34.4, y + 1, -18.6], [-23, y + 1, -16.4], [-23, y + 0.66, -8], [-34.4, y + 0.66, -8]);
  q(EAVE, v, w, b, a); q(SHEET, a, b, E(W0 + 0.4, 0), E(-41.1, 0)); q(EAVE, E(-41, -11.9), v, a, E(-41.1, 0)); f.tri(SHEET, E(-41, -11.9), E(-39, -11.9), v, [0, 1, 0]); f.tri(SHEET, E(-39, -11.9), [-39, y + 0.45, -8], v, [0, 1, 0]); q(SHEET, E(-39.9, -20.2), E(-39, -19.8), E(-39, -11.8), E(-39.9, -11.8)); for (const c of [R(-39), E(-39, -11.9)]) f.tri(SHEET, E(-39, -19.8), [-39, y + 0.45, -8], c, [-1, 0, 0]);
  f.quad(PINK, [W0, y - 0.2, -8], [W0, y - 0.2, 0], [W0, y, 0], b, [1, 0, 0]); f.tri(PINK, [W0, y - 0.2, -8], b, w, [1, 0, 0]);
  q(SHEET, R(W0), R(W1), E(W1, -3.9), E(W0, -3.9)); q(SHEET, R(W1), R(29.9), E(29.9, -1.4), E(W1, -3.9)); q(SHEET, R(29.9), r1, se, E(29.9, -2.8)); f.tri(SHEET, R(29.9), E(29.9, -2.8), E(29.9, -1.4), [1, 0, 0]);
  for (let u = -24; u < 39.5; u += 1.8) { const r = R(u), z = u < W1 ? -3.9 : u < 29.9 ? -3.9 + (u - W1) * 0.262 : -2.8 + (u - 29.9) * 0.24; f.fine.quad(SEAM, [u, r[1] + 0.03, r[2]], [u + 0.06, r[1] + 0.03, r[2]], [u + 0.06, y + 0.03, z], [u, y + 0.03, z], [0, 1, 0]); }
}

// ---- The long pink house on the south side ---------------------------------------------------------------------------------------
function longHouse(p, f, drop, ground) {
  for (const [x0, x1, z0, z1, y, top] of PARTS) {
    const ring = rect(x0, x1, z0, z1), e = edges(ring), n = Math.round((x1 - x0) / 4.2), w = (x1 - x0) / n;
    pinkWalls(f, ring, drop, y, { base: halves([x0, x1, z0, z1]) }); f.hip(x0, x1, z0, z1, y + 0.1, top, SHEET, { over: 0.42 });
    for (let i = 0; i <= n; i++) f.block(Math.min(x1 - 0.2, Math.max(x0 + 0.2, x0 + i * w)), z1, 0, 1, 0.38, 0.3, y - 0.45, 0.1, WHITE);
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * w, g = Math.max(0, ground(x, z1 + 0.5)), through = x > GATE[0] - 1 && x < GATE[1] + 1; // the ground rises to the west
      if (through); else if (i % 3 === 1) pair(p, f, x, z1, 1); else shelved(f, x, z1, 1, g + 0.95, 1.7, 2.1);
      if (y > 9) f.window(x, z1, 0, 1, 5.35, 2.9, 2.5, { frame: WHITE, fw: 0.1, out: 0.05, depth: 0.5, bars: [2, 0], thick: 0.04, lit: 0.5 }); // wide dark openings
      else if (y > 7) f.window(x, z1, 0, 1, 5, 1.4, 1.5, white());
      f.window(x, z0, 0, -1, y > 7 ? 5.2 : 1, 1.4, 1.5, white()); if (y > 9 && !through) shelved(f, x, z0, -1, 0.95, 1.7, 2.1);
    }
    if (y > 9) {
      const [a, b, top] = GATE, m = (a + b) / 2; f.block((x0 + x1) / 2, z1, 0, 1, x1 - x0, 4.55, 4.85, 0.16, WHITE);
      f.quad(WHITE, [a, top, z0], [b, top, z0], [b, top, z1], [a, top, z1], [0, -1, 0]); for (const z of [-3.5, -10.5]) f.quad(LIT, [m - 0.2, top - 0.03, z - 0.6], [m + 0.2, top - 0.03, z - 0.6], [m + 0.2, top - 0.03, z + 0.6], [m - 0.2, top - 0.03, z + 0.6], [0, -1, 0]);
      f.block(m, z1, 0, 1, b - a + 0.5, top, top + 0.3, 0.12, WHITE); f.block(m, z0, 0, -1, b - a + 0.5, top, top + 0.3, 0.12, WHITE);
      joints(f.fine, e[2], 0.3, y - 0.5, GROOVE, [...f.holes(e[2]), [Math.abs(m - e[2].a[0]), b - a, 0, top]], 0.6);
    } else joints(f.fine, e[2], 0.3, y - 0.5, GROOVE, f.holes(e[2]), 0.6);
    if (x0 < -39) f.row(e[3], 3, 1.2, 1.3, 1.6, white());
  }
  tower(p, f, TOWERS[0], drop, ground, 9.1, [1, 2], [1]);
  // Canopy of glass along the west half of the front, a small round one in the middle; two long ones of clear sheet over the tables behind.
  canopy(p, f, 6.8, 20.9, 0, 2.8, 3.75, 3.05, 7); canopy(p, f, 20.9, 31.2, -1, 2.8, 3.75, 3.05, 5); canopy(p, f, -39, -6.5, -13.8, -18.5, 3.8, 3.15, 12); canopy(p, f, 7.3, 41.7, -13.8, -18.7, 3.95, 3.3, 12);
  const arc = Array.from({ length: 9 }, (_, i) => { const a = (Math.PI * i) / 8; return [0.4 + Math.cos(a) * 2.8, Math.sin(a) * 1.6]; }); f.walls(arc, 8.5, 8.75, WHITE); lid(f, arc, [0.4, 0.4], 8.75, SHEET); f.quad(WHITE, [-2.4, 8.5, 0], [3.2, 8.5, 0], [2.4, 8.5, 1.1], [-1.6, 8.5, 1.1], [0, -1, 0]);
}

/** Sloping sheet on white posts and rafters. */
function canopy(p, f, x0, x1, z0, z1, y0, y1, n) {
  awning(f, x0, x1, z0, y0, z1, y1, 0.14, CLEAR);
  for (let i = 0; i <= n; i++) { const x = x0 + 0.08 + ((x1 - x0 - 0.16) * i) / n; p.limb([x, y0 - 0.06, z0], [x, y1 - 0.06, z1], 0.05, 0.05, WHITE, 4); if (i % 2 === 0 || i === n) p.box(0.12, y1 + 0.5, 0.12, WHITE, x, (y1 - 0.5) / 2, z1 - Math.sign(z1 - z0) * 0.1); }
  p.box(x1 - x0, 0.14, 0.1, WHITE, (x0 + x1) / 2, y1 - 0.08, z1 - Math.sign(z1 - z0) * 0.06);
}

// ---- The second tower and the hall by the river ----------------------------------------------------------------------------------
function hall(p, f, drop, ground) {
  const ring = HALL, es = edges(ring), y = 3.4;
  pinkWalls(f, ring, drop, y); lid(f, p.grow(ring, 0.42), [-4, -15], (x, z) => (x === -4 && z === -15 ? 6.2 : y + 0.12), SHEET);
  tower(p, f, TOWERS[1], drop, ground, 8.85, [1, 2, 3], [2]);
  for (const e of es) if (e.n[1] <= 0.9) f.row(e, Math.floor(e.len / 4), 0.95, 1.5, 1.6, white());
  // Front: a gate to the hall on the pool side of the long house, a low part with small windows and a passage on the other.
  f.window(7.9, -1.3, 0, 1, 0.05, 3.4, 2.6, { frame: WHITE, fw: 0.2, out: 0.08, depth: 0.5, bars: [3, 0], glass: LIT });
  for (const x of [-7, -9.6, -15.6]) f.window(x, -1.75 + (x + 7) * 0.032, 0, 1, 1, 0.95, 1.1, white()); pair(p, f, -12.6, -1.95, 1);
}

/** Low white kiosk with a hatch, its flat roof inside a white rim. */
function kiosk(f, drop, half, deep, roof) {
  const ring = rect(-half, half, -deep, deep); f.walls(ring, -drop, 2.4, WHITE); f.band(ring, 2.2, 2.55, 0.15, WHITE); lid(f, ring, [0, 0], 2.45, roof);
  f.window(0, deep, 0, 1, 1.05, half * 1.1, 1, { frame: PINK, fw: 0.08, out: 0.04, depth: 0.2, bars: [2, 0], lit: 0.5 }); f.block(0, deep, 0, 1, half * 1.2, 0.9, 1, 0.35, PINK);
  f.window(half, 0, 1, 0, 0.05, 0.9, 2, { frame: PINK, fw: 0.06, out: 0.04, depth: 0.08, glass: GROOVE, bars: [0, 1], door: true });
}
