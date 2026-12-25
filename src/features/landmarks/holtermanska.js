// The old Holtermanska hospital by Chalmers' tram stop, 1890s, homes for students now: two mirrored pavilions of yellow brick with red bands, pointed
// blind arches and pale mansard roofs, two plainer houses behind them, and a glazed passage on timber posts from one to the next.
// Plans and roof edges are the city's survey, the rest photographs of the south pavilion and the yard. Guesses: the north pavilion's street side (the
// south one's mirrored), and the backs of the two plain houses. See docs/reference/landala.md.
import { ShapeUtils, Vector2 } from 'three';
import { pointInRing } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { LIT, ROOM, UNLIT, at, edges, wall } from './facade.js';

const YELLOW = paint('#b4ab8c', 'brick'), RED = paint('#a04f37', 'brick'), STONE = paint('#857d74', 'rubble'), SHEET = paint('#d6d9d6', 'copper'), SASH = paint('#6f322c', 0), SILL = paint('#5f342d', 0);
const DOOR = paint('#5b2f27', 'wood'), WHITE = paint('#dcdcd6', 0), LID = paint('#8d9498', 'copper'), IRON = paint('#2a2c2e', 0);
const GAP = 1.25; // m between the windows of a group

/** A frame with u along the long front and v along the short one, from the street corner both share; and the site's origin. */
const frame = (K, U, V, O) => (u, v) => [K[0] + U[0] * u + V[0] * v - O[0], K[1] + U[1] * u + V[1] * v - O[1]];
const NORTH = { origin: [315, 1822], P: frame([314.3, 1805.4], [0.547, 0.837], [-0.837, 0.547], [315, 1822]), top: 12.1 };
const SOUTH = { origin: [348, 1872], P: frame([362.8, 1879.6], [-0.546, -0.838], [-0.836, 0.548], [348, 1872]), top: 11.9, steps: true };
const PLAN = [[0, 0], [3.8, 0], [3.8, -0.3], [8.4, -0.3], [8.4, 0], [18, 0], [18, -0.3], [22.6, -0.3], [22.6, 0], [33.4, 0], [33.4, 12.7], [12.9, 12.7], [12.9, 18.9], [8, 18.9], [8, 20.3], [0, 20.3], [0, 13.2], [-0.3, 13.2], [-0.3, 8.7], [0, 8.7]];
const ROOF = [[0, 0], [33.4, 0], [33.4, 12.7], [12.9, 12.7], [12.9, 18.9], [8, 18.9], [8, 20.3], [0, 20.3]];
// Groups of windows on each wall of PLAN: [metres along it, how many].
const GROUPS = { 0: [[1.9, 2]], 2: [[2.3, 2]], 4: [[1.7, 2], [6.5, 3]], 6: [[2.3, 2]], 8: [[3.1, 3], [8.6, 2]], 9: [[2.6, 2]], 10: [[2.4, 2], [7.6, 2], [13, 2], [18, 2]], 11: [[2.8, 2]], 14: [[4.4, 2]], 15: [[4.5, 3, 0.62]], 17: [[2.25, 2, 0.8]], 19: [[4.6, 3, 0.62]] };
const GABLED = [2, 6, 17], ENTRANCE = 12, STAIRS = 17;

const KITCHEN = [308.8, 1862], OFFICE = [280.8, 1836.3], PASSAGE = [325, 1849];
const kitchenPart = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((q) => frame([308.5, 1848.3], [0.5475, 0.8368], [-0.837, 0.5465], KITCHEN)(...q));
const HIGH = kitchenPart(0, 17, 0, 14.4), LOW = kitchenPart(17, 23, 1.6, 14.4);
const local = (O, list) => list.map(([x, z]) => [x - O[0], z - O[1]]);
const CORRIDOR = local(PASSAGE, [[313.3, 1855.7], [326.3, 1847.2], [321.9, 1840.3], [326.3, 1837.4], [329.5, 1842.3], [330.9, 1841.4], [336.2, 1849.6], [334.9, 1850.4], [338.4, 1855.8], [333.9, 1858.7], [329.3, 1851.7], [316.3, 1860.2]]);
const POSTS = edges(CORRIDOR).filter((e) => e.len > 4).flatMap((e) => { const n = Math.round(e.len / 4); return Array.from({ length: n + 1 }, (_, i) => at(e, 0.2 + ((e.len - 0.4) * i) / n, -0.2)); });
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

export default [
  { name: 'Holtermanska, north pavilion', at: [314.9, 1822.8], origin: NORTH.origin, heading: 0, door: NORTH.P(10.4, 20), build: (p, f, drop) => pavilion(p, f, drop, NORTH) },
  { name: 'Holtermanska, south pavilion', at: [348.4, 1871.2], origin: SOUTH.origin, heading: 0, door: SOUTH.P(10.4, 20), build: (p, f, drop) => pavilion(p, f, drop, SOUTH) },
  { name: 'Holtermanska, kitchen house', at: KITCHEN, origin: KITCHEN, heading: 0, door: local(KITCHEN, [[316.6, 1859]])[0], open: true, solids: [HIGH, LOW], build: kitchen },
  { name: 'Holtermanska, office', at: OFFICE, origin: OFFICE, heading: 0, door: local(OFFICE, [[290.4, 1830]])[0], build: office },
  { name: 'Holtermanska, passage', at: [325.9, 1848.8], origin: PASSAGE, heading: 0, door: [0, 0], open: true, solids: POSTS.map((q) => square(q, 0.12)), build: passage },
];

function lid(f, ring, y, hex) {
  const P = (i) => [ring[i][0], y, ring[i][1]];
  for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), [])) f.tri(hex, P(a), P(b), P(c), [0, 1, 0]);
}

/** A pointed arch of red brick on the wall, `w` wide inside, from its springing at `y`. */
function pointed(f, [x, z], n, y, w, band) {
  const N = 5, at3 = (u, v) => [x + n[1] * u + n[0] * 0.05, y + v, z - n[0] * u + n[1] * 0.05];
  const arc = (r) => { const q = Math.acos(w / 2 / r); return Array.from({ length: N + 1 }, (_, i) => [r * Math.cos((q * i) / N) - w / 2, r * Math.sin((q * i) / N)]); };
  const inner = arc(w), outer = arc(w + band);
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) f.quad(RED, at3(s * inner[i][0], inner[i][1]), at3(s * outer[i][0], outer[i][1]), at3(s * outer[i + 1][0], outer[i + 1][1]), at3(s * inner[i + 1][0], inner[i + 1][1]), [n[0], 0, n[1]]);
}

/** A window with a flat arch under red brick, on a red sill. None where the ground covers half of it. */
function opening(p, f, e, t, y, w, h, o = {}) {
  const [x, z] = at(e, t);
  if (p.ground(...at(e, t, 0.4)) > y + h / 2) return;
  f.window(x, z, ...e.n, y, w, h, { frame: SASH, fw: 0.06, out: 0.02, bars: [1, 2], arch: 0.14, lit: 0.4, ...o });
  if (o.head !== false) f.block(x, z, ...e.n, w + 0.36, y + h + 0.05, y + h + 0.25, 0.035, RED);
}

const bandAt = (f, ring, y, h, out = 0.035) => f.band(ring, y, y + h, out, RED);

/** Cornice of red brick on small brackets, along one wall. */
function cornice(f, e, y) {
  const m = at(e, e.len / 2);
  f.block(...m, ...e.n, e.len + 0.3, y - 0.24, y, 0.2, RED); f.block(...m, ...e.n, e.len + 0.1, y - 0.68, y - 0.56, 0.08, RED);
  for (let i = 0, n = Math.round(e.len / 0.36); i < n; i++) f.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, 0.16, y - 0.42, y - 0.24, 0.14, RED);
}

function pavilion(p, f, drop, { P, top: E, steps }) {
  const ring = PLAN.map((q) => P(...q)), walls = edges(ring), roof = ROOF.map((q) => P(...q));
  f.walls(ring, -drop, E, YELLOW);
  f.band(ring, -drop, E - 10.8, 0.1, STONE);
  for (const [y, h] of [[E - 2.2, 0.2], [E - 4.43, 0.2], [E - 5.3, 0.1], [E - 5.62, 0.1], [E - 6.5, 0.15], [E - 8.62, 0.2]]) bandAt(f, ring, y, h);
  walls.forEach((e, i) => {
    if (!GABLED.includes(i)) cornice(f, e, E); else { const m = at(e, e.len / 2); f.block(...m, ...e.n, e.len - 1.6, E - 0.3, E - 0.16, 0.06, RED); f.block(...m, ...e.n, e.len - 1.6, E - 0.68, E - 0.56, 0.06, RED); }
    for (const [t, n, w = 0.9] of GROUPS[i] ?? []) {
      const gap = w === 0.9 ? GAP : w + 0.28, ts = Array.from({ length: n }, (_, k) => t + (k - (n - 1) / 2) * gap), broad = (n - 1) * gap + w;
      const entry = steps && i === STAIRS;
      for (const u of ts) {
        opening(p, f, e, u, E - 4.15, w, 2.1, { head: false }); pointed(f, at(e, u), e.n, E - 2.05, w + 0.04, 0.2);
        if (!entry) opening(p, f, e, u, E - 8.3, w, 2.15);
      }
      if (entry) { const y = E - 8.8; f.window(...at(e, t), ...e.n, y, 1.5, 2.9, { glass: DOOR, frame: RED, fw: 0.2, arch: 0.3, bars: [1, 1], bar: DOOR }); p.steps(...at(e, t, 0.1), ...e.n, 2.6, y, 1); }
      for (const y of entry ? [E - 4.2] : [E - 4.2, E - 8.35]) f.block(...at(e, t), ...e.n, broad + 0.3, y - 0.1, y, 0.14, SILL);
      if (entry || p.ground(...at(e, t, 0.4)) > E - 10.3) continue;
      f.block(...at(e, t), ...e.n, broad + 0.6, E - 10.8, E - 9.75, 0.03, RED);
      for (const u of ts) opening(p, f, e, u, E - 10.68, w, 0.62, { head: false, bars: [1, 0], lit: 0.1 });
    }
    if (GABLED.includes(i)) gable(f, e, E);
  });
  { // the way in from the yard, and the round window of the stairs above it
    const e = walls[ENTRANCE], [x, z] = at(e, e.len / 2), y = E - 5, R = 0.72, q = (r, a, d) => [x + e.n[1] * r * Math.cos(a) + e.n[0] * d, y + r * Math.sin(a), z - e.n[0] * r * Math.cos(a) + e.n[1] * d], N = [e.n[0], 0, e.n[1]];
    f.window(x, z, ...e.n, 0.1, 1.8, 3.1, { glass: DOOR, frame: RED, fw: 0.26, arch: true, bars: [1, 1], bar: DOOR });
    f.block(x, z, ...e.n, 2.9, 3.6, 3.72, 1.1, IRON);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, b = a + Math.PI / 8;
      f.tri(ROOM, [x + e.n[0] * 0.045, y, z + e.n[1] * 0.045], q(R, a, 0.045), q(R, b, 0.045), N); f.quad(RED, q(R, a, 0.06), q(R + 0.24, a, 0.06), q(R + 0.24, b, 0.06), q(R, b, 0.06), N);
    }
    for (const u of [-0.25, 0.25]) { f.block(x + e.n[1] * u + e.n[0] * 0.045, z - e.n[0] * u + e.n[1] * 0.045, ...e.n, 0.05, y - 0.66, y + 0.66, 0.02, SASH); f.block(x + e.n[0] * 0.045, z + e.n[1] * 0.045, ...e.n, 1.32, y + u - 0.025, y + u + 0.025, 0.02, SASH); }
  }
  // The mansard: steep sheet with windows, and a nearly flat roof on top.
  const lip = p.grow(roof, 0.24), low = p.grow(roof, -0.6), high = p.grow(roof, -2.6), K = E + 2.65;
  f.slope(lip, low, E, K, SHEET); f.slope(low, high, K, K + 0.5, SHEET); lid(f, high, K + 0.5, SHEET);
  walls.forEach((e, i) => {
    if (GABLED.includes(i)) return;
    for (const [t, n] of GROUPS[i] ?? []) for (const u of n === 3 ? [t - 0.8, t + 0.8] : [t]) f.dormer(...at(e, u, -0.12), ...e.n, E + 0.55, 1.1, 1.7, 0.75, SHEET, SHEET, { rise: 0, sill: 0.15, trim: 0.3, frame: SHEET, bars: [1, 1], bar: SASH });
  });
  for (const [u, v] of [[6, 8], [14, 6.5], [19.5, 8.5], [27, 6]]) f.chimney(...P(u, v), K + 0.3, K + 1.7, 1.1, 0.9, SHEET);
}

/** The gable over a bay that stands forward: shoulders, a bent slope up to a point, and three pointed windows under a red arch. */
function gable(f, e, E) {
  const [x, z] = at(e, e.len / 2), [a, b] = e.n, h = e.len / 2, G = (u, v, d = 0) => [x + b * u + a * d, E + v, z - a * u + b * d];
  const side = [[h, 0], [h, 0.85], [h - 0.35, 0.95], [h - 0.75, 1.65], [h - 1.25, 2.4], [0.45, 3.05], [0, 3.3]];
  const line = [...side, ...side.slice(0, -1).reverse().map(([u, v]) => [-u, v])];
  for (let i = 1; i + 1 < line.length; i++) if (line[i][1] !== 0) f.tri(YELLOW, G(0, 0), G(...line[i - 1]), G(...line[i]), [a, 0, b]);
  f.tri(YELLOW, G(0, 0), G(...line[line.length - 2]), G(...line[line.length - 1]), [a, 0, b]);
  for (let i = 0; i + 1 < line.length; i++) { // the sheet over it, back into the mansard
    const [p0, p1] = [line[i], line[i + 1]], flank = p0[0] === p1[0], w = flank ? 0 : 0.1, dir = [b * Math.sign(p0[0] + p1[0]), flank ? 0 : 1, -a * Math.sign(p0[0] + p1[0])];
    f.quad(flank ? YELLOW : SHEET, G(...p0, w), G(...p1, w), G(...p1, -2.4), G(...p0, -2.4), dir);
    if (!flank) f.quad(SILL, G(p0[0], p0[1] - 0.13, w), G(p1[0], p1[1] - 0.13, w), G(...p1, w), G(...p0, w), [a, 0, b]);
  }
  pointed(f, [x, z], e.n, E + 0.2, 2.5, 0.24);
  f.window(x, z, a, b, E + 0.25, 0.62, 1.75, { point: true, frame: RED, fw: 0.1, bars: [0, 1], bar: SASH });
  for (const s of [-1, 1]) f.window(x + b * 0.8 * s, z - a * 0.8 * s, a, b, E + 0.25, 0.36, 0.85, { point: true, frame: RED, fw: 0.08, bars: [0, 0], glass: UNLIT });
}

/** A plain house of the same brick: single windows in two storeys over a cellar, `bays` on each wall. `door`: [wall, metres along it], where the cellar has no window. `low`: metres its eaves lie below those of the high part. */
function plain(p, f, drop, ring, E, bays, door, low = 0) {
  f.walls(ring, -drop, E - low, YELLOW); f.band(ring, -drop, E - 8.75, 0.1, STONE);
  for (const [y, h] of [[E - 2.1, 0.16], [E - 3.5, 0.18], [E - 5.6, 0.16], [E - 7, 0.18], [E - 8.75, 0.16]]) if (y + h < E - low - 0.7) bandAt(f, ring, y, h);
  edges(ring).forEach((e, i) => {
    cornice(f, e, E - low);
    for (let k = 0, n = bays[i]; k < n; k++) {
      const t = (e.len * (k + 0.5)) / n;
      for (const [y, h] of [[E - 3.3, 1.75], [E - 6.8, 1.75], [E - 8.55, 1.05]]) if (y + h < E - low - 0.75 && !(y < E - 8 && door?.[0] === i && Math.abs(door[1] - t) < 1.3)) { opening(p, f, e, t, y, 0.95, h); f.block(...at(e, t), ...e.n, 1.2, y - 0.16, y - 0.05, 0.12, SILL); }
    }
  });
  const lip = p.grow(ring, 0.24), top = p.grow(ring, -Math.min(...edges(ring).map((e) => e.len)) * 0.38), y = E - low;
  f.slope(lip, top, y, y + 1.5, SHEET); lid(f, top, y + 1.5, SHEET);
}

function kitchen(p, f, drop) {
  const E = 9.5, way = [0, 9.9], [e] = edges(HIGH);
  plain(p, f, drop, HIGH, E, [6, 0, 5, 4], way);
  plain(p, f, drop, LOW, E, [2, 4, 2, 0], null, 1.8);
  const box = kitchenPart(5, 10, 5.5, 8.5); f.walls(box, E + 1, E + 2.7, SHEET); f.band(box, E + 2.7, E + 2.85, 0.15, LID); lid(f, box, E + 2.84, LID); // a lantern with windows all round
  for (const e of edges(box)) f.row(e, Math.round(e.len / 1), E + 1.75, 0.75, 0.75, { frame: WHITE, fw: 0.05, bars: [0, 0], glass: UNLIT });
  f.window(...at(e, way[1]), ...e.n, 0.05, 1.2, 2.2, { glass: DOOR, frame: RED, fw: 0.16, arch: 0.2, bars: [0, 1], bar: DOOR });
}

function office(p, f, drop) {
  const ring = local(OFFICE, [[293.2, 1836.5], [275.7, 1847.7], [268.3, 1836], [285.8, 1824.9]]), E = 9.7;
  const e = edges(ring)[3], way = [3, e.len / 2];
  plain(p, f, drop, ring, E, [7, 4, 7, 5], way);
  f.window(...at(e, way[1]), ...e.n, 0.05, 1.3, 2.3, { glass: DOOR, frame: RED, fw: 0.16, arch: 0.2, bars: [1, 1], bar: DOOR });
  for (const [x, z] of [[-4, 1.5], [2, -2.2], [5, -4]]) f.chimney(x, z, E + 1.1, E + 2.9, 0.9, 0.9, SHEET);
}

/** One storey up on white posts with struts, glass all along above white boards. People walk through below. */
function passage(p, f) {
  const y0 = 2.55, sill = 3.25, head = 4.75, top = 5.05;
  f.walls(CORRIDOR, y0, sill, WHITE); lid(f, CORRIDOR, top + 0.1, LID); f.band(CORRIDOR, top - 0.2, top + 0.1, 0.35, LID); f.walls(CORRIDOR, head, top, WHITE);
  { const P = (i) => [CORRIDOR[i][0], y0, CORRIDOR[i][1]]; for (const [a, b, c] of ShapeUtils.triangulateShape(CORRIDOR.map((v) => new Vector2(...v)), [])) f.tri(WHITE, P(a), P(b), P(c), [0, -1, 0]); }
  for (const e of edges(CORRIDOR)) {
    wall(f, e, sill, head, LIT);
    for (let i = 0, n = Math.max(1, Math.round(e.len / 1.3)); i <= n; i++) f.block(...at(e, (e.len * i) / n), ...e.n, i % 3 ? 0.05 : 0.14, sill, head, 0.05, WHITE);
    f.block(...at(e, e.len / 2), ...e.n, e.len, sill + 0.45, sill + 0.5, 0.04, WHITE);
  }
  const flat = CORRIDOR.flat();
  for (const [x, z] of POSTS) {
    p.limb([x, p.ground(x, z) - 0.2, z], [x, y0, z], 0.12, 0.12, WHITE, 4);
    for (const [a, b] of [[0.55, 0.84], [-0.55, -0.84]]) if (pointInRing(x + a * 0.8, z + b * 0.8, flat)) p.limb([x, y0 - 0.9, z], [x + a * 0.8, y0, z + b * 0.8], 0.07, 0.07, WHITE, 4);
  }
}
