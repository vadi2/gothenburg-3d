// Stora Tullhuset on Packhusplatsen, customs house and warehouse by Frans Jacob Heilborn, opened in 1866: yellow brick under pale sheet, in parts of one, two and
// three floors round two roofed yards. Plan and eaves from the city's base map, roofs from its aerial photo of 2025; the fronts were measured in the drawings
// of the building as it stands (Chalmers thesis on its reuse, 2026), colours and doors in the photos there. Along x the river front runs from south (-) to north (+), -z is the river.
// Guesses: the walls inside the yards, which only show from the air, the plant on the roof, and every depth, which no front view tells.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, rect, UNLIT } from './facade.js';

const BRICK = paint('#a99b79', 'brick'), HOOD = paint('#998a69', 'brick'), NICHE = paint('#4d4334', 0), BAND = paint('#8c7d74', 'step'), CORNICE = paint('#7f776c', 'step');
const QUOIN = paint('#6e6756', 'step'), JOINT = paint('#4b463b', 0), SHEET = paint('#c6cac9', 'copper'), VENT = paint('#a9adac', 0), GLASS = paint('#4d6f63', 'pane');
const OAK = paint('#8d5729', 'wood'), OAK_BAR = paint('#7c4c25', 0), BROWN = paint('#58443a', 0), WINE = paint('#4a2b2a', 0), GATE = paint('#33393a', 0), IRON = paint('#222526', 0), LAMP = paint('#d8c79f', 'paneLit');

const S = -56, N = 56, RIVER = -22.2, CITY = 22.3; // the outline
const LOW = 5.3, LOW_RIDGE = 8.85, WING = 10.9, HIGH = 14.3; // eaves, and the ridge of the low parts
const MAIN = [-30.4, 26.9, 6.2, CITY], MID = [-11.1, 7.4, RIVER, -7.2], SOUTH_WING = [-29, -11.1, RIVER + 0.2, -8], NORTH_WING = [7.4, 25.3, RIVER + 0.2, -8], SPINE = [-8, 4.2, -7.3, 6.3];

export default [
  { name: 'Stora Tullhuset', at: [-441.5, -48.6], origin: [-441.5, -48.6], heading: 58.1, door: [-1.9, 24.5], fine: true, build },
];

/** Metres along a wall for a position `v` on the site: x on the long sides, z on the short ones. */
const along = (e, v) => Math.abs(v - e.a[Math.abs(e.n[0]) > 0.5 ? 1 : 0]);
const point = (e, t, y, d) => { const [x, z] = at(e, t, d); return [x, y, z]; };
const face = (f, e, hex, t0, t1, y0, y1, d) => f.quad(hex, point(e, t0, y0, d), point(e, t1, y0, d), point(e, t1, y1, d), point(e, t0, y1, d), [e.n[0], 0, e.n[1]]);

/** Brick arch over an opening, radius r to R round (t, y). `left` and `right`: distance to a neighbour's arch, where the two meet. */
function arch(f, e, t, y, r, R, { left = 0, right = 0, key = false, d = 0.07 } = {}) {
  const n = 10, cut = (gap) => (gap && gap / 2 < R ? Math.acos(gap / 2 / R) : 0), q0 = cut(right), q1 = Math.PI - cut(left);
  const P = (q, s, o) => point(e, t + Math.cos(q) * s, y + Math.sin(q) * s, o), ux = (e.b[0] - e.a[0]) / e.len, uz = (e.b[1] - e.a[1]) / e.len;
  for (let i = 0; i < n; i++) {
    const a = q0 + ((q1 - q0) * i) / n, b = q0 + ((q1 - q0) * (i + 1)) / n, m = (a + b) / 2;
    f.fine.quad(HOOD, P(a, r, d), P(b, r, d), P(b, R, d), P(a, R, d), [e.n[0], 0, e.n[1]]);
    f.fine.quad(HOOD, P(a, R, 0), P(b, R, 0), P(b, R, d), P(a, R, d), [Math.cos(m) * ux, Math.sin(m), Math.cos(m) * uz]);
  }
  if (key) f.block(...at(e, t), ...e.n, 0.42, y + r - 0.04, y + R + 0.16, 0.16, CORNICE);
}

/**
 * A row of round-arched openings with their brick arches, at the positions `vs`. Returns what the stone courses must leave free.
 * `o.group`: distance between the lights of a pair or a triple whose arches run into each other.
 */
function arches(f, e, vs, y, w, h, R, o = {}) {
  const { group = 0, key = false, ...win } = o, spring = y + h - w / 2, ts = vs.map((v) => along(e, v)).sort((a, b) => a - b);
  ts.forEach((t, i) => {
    f.window(...at(e, t), ...e.n, y, w, h, { arch: true, frame: BROWN, fw: 0.08, out: 0.03, depth: 0.3, bars: [1, 2], lit: 0.45, ...win });
    arch(f, e, t, spring, w / 2 + 0.05, R, { key, left: group && t - ts[i - 1] < group * 1.2 ? group : 0, right: group && ts[i + 1] - t < group * 1.2 ? group : 0 });
    if (!win.door && y > 0.8) f.block(...at(e, t), ...e.n, w + 0.3, y - 0.16, y, 0.1, BAND);
  });
  return ts.map((t) => ({ t, y0: y - 0.1, spring, half: w / 2 + 0.06, R }));
}
const several = (centres, count, step) => centres.flatMap((c) => Array.from({ length: count }, (_, i) => c + (i - (count - 1) / 2) * step));

/** Courses of purple-brown stone in the brick, 0.17 m high, from t0 to t1, stopping at the openings and their arches. */
function courses(f, e, t0, t1, ys, holes = []) {
  for (const y of ys) {
    const m = y + 0.085, free = holes.filter((o) => m > o.y0 && m < o.spring + o.R).map((o) => { const w = m > o.spring ? Math.sqrt(o.R ** 2 - (m - o.spring) ** 2) : o.half; return [o.t - w, o.t + w]; }).sort((a, b) => a[0] - b[0]);
    let t = t0;
    for (const [a, b] of [...free, [t1, t1]]) { if (Math.min(a, t1) - t > 0.05) face(f.fine, e, BAND, t, Math.min(a, t1), y, y + 0.17, 0.015); t = Math.max(t, b); }
  }
}

/** Corner pier of rough dark stone: a long block, two short ones, and so on. */
function quoin(f, e, t, y0, y1, w = 1.05) {
  const n = Math.round((y1 - y0) / 0.41), h = (y1 - y0) / n;
  f.block(...at(e, t), ...e.n, w, y0, y1, 0.08, JOINT);
  for (let i = 0; i < n; i++) for (const [a, b] of i % 2 ? [[-w / 2, -0.03], [0.03, w / 2]] : [[-w / 2, w / 2]]) f.fine.block(...at(e, t + (a + b) / 2), ...e.n, b - a, y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03, 0.14, QUOIN);
}
const corners = (f, e, y0, y1, w = 1.05) => { quoin(f, e, w / 2, y0, y1, w); quoin(f, e, e.len - w / 2, y0, y1, w); };

/** Eaves with a row of small arches: a brick band that stands forward, dark niches in it, stone above. `walls` = the sides that can be seen. */
function eaves(f, ring, walls, y) {
  f.band(ring, y - 1.2, y - 1.06, 0.28, CORNICE); f.band(ring, y - 1.06, y - 0.36, 0.2, BRICK); f.band(ring, y - 0.36, y, 0.4, CORNICE);
  for (const e of walls) {
    const n = Math.round(e.len / 0.54), d = 0.206;
    for (let i = 0; i < n; i++) {
      const t = (e.len * (i + 0.5)) / n, r = 0.17, s = y - 0.62, line = [0, 1, 2, 3, 4].map((k) => { const q = (k * Math.PI) / 4; return point(e, t + Math.cos(q) * r, s + Math.sin(q) * r, d); });
      const foot = [point(e, t - r, y - 1.04, d), point(e, t + r, y - 1.04, d)], out = [e.n[0], 0, e.n[1]];
      f.fine.quad(NICHE, foot[0], foot[1], line[0], line[4], out);
      for (let k = 1; k < 4; k++) f.fine.tri(NICHE, line[0], line[k], line[k + 1], out);
    }
  }
}

/** Top floor: groups of small lights, each in a sunk field between flat piers, with a zigzag edge of brick above. */
function attic(f, e, centres, count, field) {
  const step = 1.12, y0 = 10, top = HIGH - 1.2, holes = arches(f, e, several(centres, count, step), 10.35, 0.62, 1.9, 0.62, { group: step, bars: [0, 1] }), ts = centres.map((v) => along(e, v));
  for (const t of ts) {
    face(f, e, BRICK, t - field / 2, t + field / 2, top - 0.22, top, 0.08);
    const n = Math.round(field / 0.23), w = field / n;
    for (let i = 0; i < n; i++) { const a = t - field / 2 + i * w; f.fine.tri(BRICK, point(e, a, top - 0.22, 0.08), point(e, a + w, top - 0.22, 0.08), point(e, a + w / 2, top - 0.36, 0.08), [e.n[0], 0, e.n[1]]); }
  }
  const at0 = [0, ...ts.sort((a, b) => a - b).flatMap((t) => [t - field / 2, t + field / 2]), e.len];
  for (let i = 0; i < at0.length; i += 2) if (at0[i + 1] - at0[i] > 0.1) f.block(...at(e, (at0[i] + at0[i + 1]) / 2), ...e.n, at0[i + 1] - at0[i], y0, top, 0.08, BRICK);
  f.block(...at(e, e.len / 2), ...e.n, e.len, 9.62, 9.8, 0.1, BAND); f.block(...at(e, e.len / 2), ...e.n, e.len, 9.02, 9.14, 0.06, BAND);
  return holes;
}

/** Main doorway: two oak leaves in an arch of rough blocks, a step, and lamps on the city side. */
function portal(p, f, e, v, lamps) {
  const t = along(e, v), [x, z] = at(e, t);
  f.window(x, z, ...e.n, 0.55, 1.9, 3.75, { arch: true, glass: OAK, bar: OAK_BAR, frame: OAK_BAR, fw: 0.08, out: 0.03, depth: 0.45, bars: [1, 2], fan: true });
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) f.block(...at(e, t + s * 1.32), ...e.n, i % 2 ? 0.56 : 0.66, 0.3 + i * 0.43, 0.3 + i * 0.43 + 0.4, 0.26, QUOIN);
  const P = (q, r, o) => point(e, t + Math.cos(q) * r, 3.35 + Math.sin(q) * r, o);
  for (let i = 0; i < 11; i++) { // wedge stones round the arch
    const a = (Math.PI * i) / 11 + 0.015, b = (Math.PI * (i + 1)) / 11 - 0.015, R = i === 5 ? 1.95 : i % 2 ? 1.6 : 1.7, m = (a + b) / 2, d = i === 5 ? 0.36 : 0.26, up = [Math.cos(m) * e.n[1] * -1, Math.sin(m), Math.cos(m) * e.n[0]];
    f.quad(QUOIN, P(a, 1.03, d), P(b, 1.03, d), P(b, R, d), P(a, R, d), [e.n[0], 0, e.n[1]]); f.quad(QUOIN, P(a, R, 0), P(b, R, 0), P(b, R, d), P(a, R, d), up); f.quad(QUOIN, P(a, 1.03, 0), P(b, 1.03, 0), P(b, 1.03, d), P(a, 1.03, d), up.map((k) => -k));
  }
  p.steps(...at(e, t, 0.1), ...e.n, 2.6, 0.55, 1);
  if (lamps) for (const s of [-1, 1]) { const [a, c] = at(e, t + s * 2, 0.4); p.limb([...at(e, t + s * 2)].flatMap((k, i) => (i ? [3.1, k] : [k])), [a, 3.1, c], 0.03, 0.03, IRON, 5); p.cyl(0.12, 0.2, 0.38, 8, LAMP, a, 3.36, c); }
}

/** Ventilation housing on a ridge: foot, louvred box and a flat hat. */
function vent(f, x, z, y, w, h) {
  const box = (s) => rect(x - s / 2, x + s / 2, z - s / 2, z + s / 2), hat = box(w + 0.35);
  f.walls(box(w + 0.25), y - 0.8, y + 0.15, SHEET); f.quad(SHEET, ...box(w + 0.25).map(([a, c]) => [a, y + 0.15, c]), [0, 1, 0]);
  f.walls(box(w), y + 0.15, y + h, VENT); f.walls(hat, y + h, y + h + 0.1, SHEET); f.quad(SHEET, ...hat.map(([a, c]) => [a, y + h + 0.1, c]), [0, 1, 0]);
  for (const e of edges(box(w))) for (let k = 0; k < 4; k++) face(f.fine, e, IRON, 0.12, w - 0.12, y + 0.3 + ((h - 0.45) * k) / 4, y + 0.3 + ((h - 0.45) * (k + 0.5)) / 4, 0.01);
}

const LOW_COURSES = [1.2, 2, 2.85, 3.65, 4.4], FLOOR_1 = [1.95, 2.8, 3.6], FLOOR_2 = [5.9, 6.75, 7.6, 8.45];

function build(p, f, drop) {
  const plinth = (ring) => f.band(ring, -drop, 0.45, 0.14, QUOIN);
  high(p, f, drop, plinth); low(p, f, drop, plinth);
}

/** The three-storey range towards the city, the spine behind it, and the middle and wings towards the river. */
function high(p, f, drop, plinth) {
  // Towards the city: thirteen bays.
  { const ring = rect(...MAIN), [yard, north, city, south] = edges(ring), bays = Array.from({ length: 13 }, (_, i) => -27.4 + 4.243 * i), door = (v) => Math.abs(v + 1.94) < 0.1;
    plinth(ring); f.walls(ring, -drop, HIGH, BRICK); eaves(f, ring, [north, city, south, yard], HIGH);
    const top = attic(f, city, bays, 3, 3.7), one = arches(f, city, bays, 5.5, 1.45, 2.9, 1.18), ground = arches(f, city, bays.filter((v) => !door(v)), 1.1, 1.45, 2.7, 1.18);
    f.block(...at(city, city.len / 2), ...city.n, city.len, 4.86, 5.06, 0.14, BAND); f.block(...at(city, city.len / 2), ...city.n, city.len, 5.3, 5.4, 0.08, BAND);
    slots(f, city, 1.1, along(city, -0.4)); slots(f, city, along(city, -3.5), city.len - 1.1);
    courses(f, city, 1.05, city.len - 1.05, [...FLOOR_1, ...FLOOR_2], [...one, ...ground, { t: along(city, -1.94), y0: 0, spring: 3.35, half: 1.7, R: 1.75 }]);
    courses(f, city, 0.4, city.len - 0.4, [11, 11.75], top); portal(p, f, city, -1.94, true); corners(f, city, 0.45, HIGH - 1.2);
    for (const e of [north, south]) { const o = attic(f, e, [18.7, 14.1, 9.5], 2, 4.1); courses(f, e, 1.05, e.len - 1.05, [...FLOOR_2.slice(1), 11, 11.75], o); corners(f, e, LOW - 0.6, HIGH - 1.2); }
    for (const s of [[...bays.slice(0, 5)], [...bays.slice(-4)]]) { attic(f, yard, s, 2, 3.7); arches(f, yard, s, 6.7, 1.3, 2, 1.05); }
    f.hip(...MAIN, HIGH, 17.8, SHEET, { over: 0.55, end: 7.5 });
    for (let i = 0; i < 7; i++) vent(f, -21.3 + 6.4 * i, 14.25, 17.8, i % 4 === 1 ? 1.75 : 1.3, 1.45);
    for (let i = 0; i < 6; i++) skylight(f, -18.1 + 6.4 * i + (i % 2 ? 1 : -1), 13.4, 17.42);
    for (const v of [-16.6, 13]) f.drain(city, along(city, v), -drop, HIGH - 0.4, { out: 0.42 }); }

  // The spine between the yards.
  { const ring = rect(...SPINE), [, north, , south] = edges(ring);
    f.walls(ring, 4, HIGH, BRICK); eaves(f, ring, [north, south], HIGH);
    for (const e of [north, south]) { const v = [4.2, 1.2, -1.8, -4.8]; attic(f, e, v, 2, 2.6); arches(f, e, v, 6.7, 1.3, 2, 1.05); }
    const [x0, x1] = [SPINE[0] - 0.5, SPINE[1] + 0.5], m = -1.9;
    for (const x of [x0, x1]) f.quad(SHEET, [x, HIGH, -8], [x, HIGH, 7], [m, 16.9, 12], [m, 16.9, -14], [Math.sign(x - m), 2, 0]);
    for (const [z, d] of [[-9, 3], [-3.5, 2.2], [1.5, 3.4]]) { const r = rect(m - 1.2, m + 1.2, z - d / 2, z + d / 2); f.walls(r, 16, 18.1, VENT); f.quad(SHEET, ...r.map(([a, c]) => [a, 18.1, c]), [0, 1, 0]); } }

  // Middle of the river front: three floors, with a portal between pairs of windows.
  { const ring = rect(...MID), [river, north, yard, south] = edges(ring);
    plinth(ring); f.walls(ring, -drop, HIGH, BRICK); eaves(f, ring, [river, north, south, yard], HIGH);
    const top = attic(f, river, [3.35, -1.87, -7.1], 3, 4.55), one = arches(f, river, several([3.35, -1.87, -7.1], 2, 2.2), 5.5, 1.45, 2.9, 1.18, { group: 2.2 }), ground = arches(f, river, several([3.35, -7.1], 2, 2.2), 1.1, 1.45, 2.7, 1.18, { group: 2.2 });
    f.block(...at(river, river.len / 2), ...river.n, river.len, 4.86, 5.06, 0.14, BAND);
    slots(f, river, 1.1, along(river, -3.4)); slots(f, river, along(river, -0.4), river.len - 1.1);
    courses(f, river, 1.05, river.len - 1.05, [...FLOOR_1, ...FLOOR_2], [...one, ...ground, { t: along(river, -1.87), y0: 0, spring: 3.35, half: 1.7, R: 1.75 }]);
    courses(f, river, 0.4, river.len - 0.4, [11, 11.75], top); portal(p, f, river, -1.87, false); corners(f, river, 0.45, HIGH - 1.2);
    for (const e of [north, south]) { quoin(f, e, along(e, RIVER + 0.52), WING - 1, HIGH - 1.2); courses(f, e, 1.05, e.len, [11.75, 12.6]); }
    f.hip(...MID, HIGH, 16.9, SHEET, { over: 0.55, end: 5.6 }); for (const x of [0.4, -4.3]) vent(f, x, -14.7, 16.9, 1.3, 1.5); }

  // The two wings beside it: two floors, five bays, the outermost a door.
  for (const [box, s, bays] of [[SOUTH_WING, -1, [-12.6, -16, -19.4, -22.8, -26.2]], [NORTH_WING, 1, [8.85, 12.25, 15.6, 19, 22.35]]]) {
    const ring = rect(...box), all = edges(ring), river = all[0], end = s < 0 ? all[3] : all[1], yard = all[2], outer = s < 0 ? 0.52 : river.len - 0.52;
    plinth(ring); f.walls(ring, -drop, WING, BRICK); eaves(f, ring, [river, end, yard], WING);
    const one = arches(f, river, bays, 5.5, 1.45, 2.9, 1.18), ground = arches(f, river, bays.slice(0, 4), 1.1, 1.45, 2.7, 1.18), door = arches(f, river, bays.slice(4), 0.35, 1.5, 3.45, 1.18, { glass: OAK, bar: OAK_BAR, frame: OAK_BAR, fan: true, door: true });
    f.block(...at(river, river.len / 2), ...river.n, river.len, 4.86, 5.06, 0.12, BAND); f.block(...at(river, river.len / 2), ...river.n, river.len, 9.02, 9.14, 0.06, BAND);
    const t = along(river, bays[4]); slots(f, river, s < 0 ? t + 1 : 0.3, s < 0 ? river.len - 0.3 : t - 1);
    courses(f, river, s < 0 ? 1.05 : 0, s < 0 ? river.len : river.len - 1.05, [...FLOOR_1, ...FLOOR_2], [...one, ...ground, ...door]); quoin(f, river, outer, 0.45, WING - 1.2);
    const side = arches(f, end, [-12.2, -18.4], 5.9, 1.45, 2.5, 1.18); courses(f, end, 1.05, end.len - 1.05, FLOOR_2, side); corners(f, end, 0.45, WING - 1.2); arches(f, yard, bays.slice(0, 4), 6.7, 1.3, 1.9, 1.05);
    // Hipped at the free end; the other end dies into the middle.
    const [x0, x1, z0, z1] = [s < 0 ? box[0] - 0.5 : box[0], s > 0 ? box[1] + 0.5 : box[1], box[2] - 0.5, box[3] + 0.5], zm = (z0 + z1) / 2, tip = s < 0 ? x0 + 6.6 : x1 - 6.6, [o, i] = s < 0 ? [x0, x1] : [x1, x0];
    for (const z of [z0, z1]) f.quad(SHEET, [o, WING, z], [i, WING, z], [i, 13, zm], [tip, 13, zm], [0, 3, Math.sign(z - zm)]);
    f.tri(SHEET, [o, WING, z0], [o, WING, z1], [tip, 13, zm], [s, 3, 0]);
    const c = rect(tip + s * -0.2 - 0.85, tip + s * -0.2 + 0.85, zm - 0.5, zm + 0.5); f.walls(c, 12, 14, BRICK); f.band(c, 13.85, 14, 0.12, CORNICE); f.quad(IRON, ...c.map(([a, b]) => [a, 13.95, b]), [0, 1, 0]);
    f.drain(river, s < 0 ? river.len - 0.25 : 0.25, -drop, WING - 0.4, { out: 0.42 });
  }
}

/** Low row of small sunk stones over the plinth. */
function slots(f, e, t0, t1) {
  const n = Math.max(1, Math.round((t1 - t0) / 0.56));
  face(f, e, NICHE, t0, t1, 0.52, 0.98, 0.012);
  for (let i = 0; i < n; i++) face(f.fine, e, QUOIN, t0 + ((t1 - t0) * (i + 0.06)) / n, t0 + ((t1 - t0) * (i + 0.94)) / n, 0.56, 0.94, 0.03);
}

/** Flat roof window near the ridge of the city range, on the slope towards the city and the one behind it. */
function skylight(f, x, z, y) {
  for (const s of [-1, 1]) { const c = 14.25 + s * (14.25 - z), r = rect(x - 0.95, x + 0.95, c - 0.45, c + 0.45); f.walls(r, y - 0.5, y + 0.3, VENT); f.quad(UNLIT, ...r.map(([a, b]) => [a, y + 0.3, b]), [0, 1, 0]); }
}

/** The parts of one floor at both ends, the gates between them and the river wings, and the roofs over the yards. */
function low(p, f, drop, plinth) {
  const wide = { w: 2.35, h: 2.7, y: 1.55, R: 1.75 }, windows = (e, vs) => arches(f, e, vs, wide.y, wide.w, wide.h, wide.R, { bars: [2, 1], key: true, depth: 0.35, lit: 0.6 });
  const doors = (e, vs) => arches(f, e, vs, 0.12, wide.w, 4.1, wide.R, { glass: OAK, bar: OAK_BAR, frame: OAK_BAR, fan: true, door: true, key: true, depth: 0.45 });
  const pairs = (e, vs) => { arches(f, e, several(vs, 2, 1.5), 1.8, 1, 1.8, 0.66, { bars: [1, 2] }); return vs.map((v) => { const t = along(e, v); arch(f, e, t, 3, 1.5, 1.85, { key: true }); return { t, y0: 1.6, spring: 3, half: 1.32, R: 1.85 }; }); };
  const trim = (e, t0, t1) => { const m = (t0 + t1) / 2; f.block(...at(e, m), ...e.n, t1 - t0, LOW - 0.42, LOW - 0.3, 0.12, CORNICE); f.block(...at(e, m), ...e.n, t1 - t0, LOW - 0.3, LOW, 0.3, CORNICE); };
  const over = 0.45;

  // South end: along the canal, and round the corner to the city range.
  { const ring = [[S, RIVER], [-33.9, RIVER], [-33.9, 6.2], [-30.4, 6.2], [-30.4, CITY], [S, CITY]], [river, east, , , city, canal] = edges(ring);
    plinth(ring); f.walls(ring, -drop, LOW, BRICK); f.walls(rect(-34.4, -30.4, 6.2, 7), LOW, 8.6, BRICK);
    for (const e of [river, city, canal]) trim(e, 0, e.len);
    const holes = [windows(canal, [-19.1, -11.5, -3.8, 3.9, 7.7, 11.6, 15.4, 19.3]), doors(canal, [-15.3, -7.65, 0.05])].flat(); courses(f, canal, 1.05, canal.len - 1.05, LOW_COURSES, holes); corners(f, canal, 0.45, LOW - 0.42);
    courses(f, river, 1.05, river.len - 1.05, LOW_COURSES, pairs(river, [-37.5, -41.4, -45.3, -49.2, -53])); corners(f, river, 0.45, LOW - 0.42);
    courses(f, city, 0, city.len - 1.05, LOW_COURSES, [windows(city, [-53, -49, -45, -33.3]), doors(city, [-41.1, -37.2])].flat()); quoin(f, city, along(city, S + 0.52), 0.45, LOW - 0.42);
    courses(f, east, 0, 14, LOW_COURSES);
    // One ridge along the canal side and one along the city side, hipped at the three corners.
    const y = LOW, r = LOW_RIDGE, x0 = S - over, x1 = -33.9 + over, z0 = RIVER - over, z1 = CITY + over, a = [-45.2, r, -14.5], b = [-45.2, r, 14.3], c = [-30.4, r, 14.3];
    f.tri(SHEET, [x0, y, z0], [x1, y, z0], a, [0, 1, -0.4]); f.quad(SHEET, [x0, y, z0], [x0, y, z1], b, a, [-0.3, 1, 0]); f.quad(SHEET, [x0, y, z1], [-30.4, y, z1], c, b, [0, 1, 0.4]);
    f.quad(SHEET, [x1, y, z0], [x1, y, 6.2], [-45.2, r, 6.2], a, [0.3, 1, 0]); f.tri(SHEET, [x1, y, 6.2], b, [-45.2, r, 6.2], [0.3, 1, 0]); f.quad(SHEET, [x1, y, 6.2], [-30.4, y, 6.2], c, b, [0, 1, -0.4]);
    // The glass house on the slope towards the canal.
    { const g = [-54.1, -47.4, -12.8, 6.8], hi = 8.95, lo = 8.3, side = (z, s) => f.quad(GLASS, [g[0], 5.7, z], [g[1], 7.6, z], [g[1], lo, z], [g[0], hi - 0.2, z], [0, 0, s]);
      const out = { a: [g[0], g[3]], b: [g[0], g[2]], n: [-1, 0], len: g[3] - g[2] }; face(f, out, GLASS, 0, out.len, 5.7, hi - 0.2, 0); side(g[2], -1); side(g[3], 1);
      f.quad(SHEET, [g[0] - 0.3, hi, g[2] - 0.2], [g[0] - 0.3, hi, g[3] + 0.2], [g[1], lo + 0.12, g[3] + 0.2], [g[1], lo + 0.12, g[2] - 0.2], [0, 1, 0]); f.quad(VENT, [g[0] - 0.3, hi - 0.2, g[2] - 0.2], [g[0] - 0.3, hi - 0.2, g[3] + 0.2], [g[0] - 0.3, hi, g[3] + 0.2], [g[0] - 0.3, hi, g[2] - 0.2], [-1, 0, 0]);
      for (let i = 0; i <= 5; i++) f.block(...at(out, (out.len * i) / 5), -1, 0, 0.14, 5.5, hi - 0.2, 0.05, VENT); f.block(...at(out, out.len / 2), -1, 0, out.len, 6, 6.15, 0.05, VENT); }
    for (const [x, z] of [[-38, 14.3], [-45.2, 12.5]]) vent(f, x, z, r, 0.55, 0.6);
    for (const t of [canal.len * 0.36, canal.len * 0.62]) f.drain(canal, t, -drop, LOW - 0.3, { out: 0.32 }); f.drain(city, along(city, -39.15), -drop, LOW - 0.3, { out: 0.32 }); }

  // North end: two gables towards the river, square windows of the 1900s towards the quay's sheds.
  { const ring = [[30.3, RIVER], [N, RIVER], [N, CITY], [26.9, CITY], [26.9, 6.2], [30.3, 6.2]], [river, end, city, , , west] = edges(ring), mid = 43.2;
    plinth(ring); f.walls(ring, -drop, LOW, BRICK); f.walls(rect(26.9, 30.8, 6.2, 7), LOW, 8.6, BRICK); trim(city, 0, city.len); trim(end, 0, end.len);
    const door = doors(river, [37.3]), round = [53, 49.2, 45.5, 41, 33.6]; courses(f, river, 1.05, river.len - 1.05, LOW_COURSES, [...pairs(river, round), ...door]); corners(f, river, 0.45, LOW - 0.42);
    for (const v of round) { const t = along(river, v); for (const [r, hex, d] of [[0.42, BAND, 0.05], [0.27, NICHE, 0.06]]) p.disc(r, hex, ...point(river, t, 3.95, 0), ...river.n, d); }
    f.block(...at(river, river.len / 2), ...river.n, river.len, LOW - 0.12, LOW + 0.06, 0.16, CORNICE);
    for (const [x0, x1] of [[30.3, mid], [mid, N]]) {
      const m = (x0 + x1) / 2, foot = 5.95, top = 8.15, z = RIVER, P = (x, y, o = 0) => [x, y, z - o];
      for (const [q, s] of [[0, -1], [0.35, 1]]) f.quad(BRICK, [x0, LOW, z + q], [x1, LOW, z + q], [x1, foot, z + q], [x0, foot, z + q], [0, 0, s]);
      for (const [q, s] of [[0, -1], [0.35, 1]]) f.quad(BRICK, [x0, foot, z + q], [x1, foot, z + q], [m + 0.95, top, z + q], [m - 0.95, top, z + q], [0, 0, s]);
      for (const k of [-1, 1]) { const a = k < 0 ? x0 : x1, b = m + k * 0.95; f.quad(CORNICE, P(a, foot, 0.12), P(b, top, 0.12), P(b, top - 0.22, 0.12), P(a, foot - 0.22, 0.12), [0, 0, -1]); f.quad(CORNICE, P(a, foot, 0.12), P(b, top, 0.12), P(b, top, -0.4), P(a, foot, -0.4), [k, 3, 0]); f.quad(CORNICE, P(a, foot - 0.22, 0.12), P(b, top - 0.22, 0.12), P(b, top - 0.22), P(a, foot - 0.22), [-k, -3, 0]); }
      { const r = rect(m - 0.95, m + 0.95, z - 0.12, z + 0.45); f.walls(r, top - 0.22, 8.6, CORNICE); f.quad(CORNICE, ...r.map(([a, c]) => [a, 8.6, c]), [0, 1, 0]); }
      p.disc(1.02, CORNICE, m, 6.75, z, 0, -1, 0.07); p.disc(0.78, UNLIT, m, 6.75, z, 0, -1, 0.08);
      for (let i = 0; i < 4; i++) { const q = (i * Math.PI) / 4; p.limb([m - Math.cos(q) * 0.78, 6.75 - Math.sin(q) * 0.78, z - 0.1], [m + Math.cos(q) * 0.78, 6.75 + Math.sin(q) * 0.78, z - 0.1], 0.02, 0.02, BROWN, 4); }
      const e0 = x0 === mid ? x0 : x0 - 0.3, e1 = x1 === mid ? x1 : x1 + 0.45; for (const [x, k] of [[e0, -1], [e1, 1]]) f.quad(SHEET, [x, LOW, z + 0.3], [x, LOW, 12], [m, 7.9, 12], [m, 7.9, z + 0.3], [k, 2, 0]);
    }
    // Towards the quay: piers with rectangular windows in brown-red sashes, a wide glazed gate, a door.
    for (const v of [17.1, 13, 5.7, 1.6, -1.9, -5.7, -9.6, -13.5, -17.3]) f.block(...at(end, along(end, v)), ...end.n, 1, 0.45, LOW - 0.42, 0.12, BRICK);
    for (const v of [19.1, 15.2, 3.8, -3.8, -7.7, -11.6, -15.4, -19.1]) f.window(...at(end, along(end, v)), ...end.n, 1.25, 2.25, 2.95, { frame: WINE, fw: 0.1, out: 0.02, depth: 0.25, bars: [5, 4], sill: 0.1, lit: 0.6 });
    f.window(...at(end, along(end, 9.4)), ...end.n, 0.1, 6, 3.7, { frame: OAK_BAR, fw: 0.1, out: 0.02, depth: 0.3, bars: [11, 4], lit: 1 });
    f.window(...at(end, along(end, -0.1)), ...end.n, 0.1, 2.3, 3.9, { frame: OAK_BAR, fw: 0.1, out: 0.02, depth: 0.3, bars: [2, 5], lit: 1 }); corners(f, end, 0.45, LOW - 0.42);
    courses(f, city, 1.05, city.len, LOW_COURSES, [windows(city, [33.1, 37, 40.9, 45.1, 49, 53]), doors(city, [29.2])].flat()); quoin(f, city, along(city, N - 0.52), 0.45, LOW - 0.42); courses(f, west, 0, west.len, LOW_COURSES);
    const y = LOW, r = LOW_RIDGE, a = [26.9, r, 14.2], b = [48, r, 14.2], z1 = CITY + over, x1 = N + over;
    f.quad(SHEET, [26.9, y, z1], [x1, y, z1], b, a, [0, 1, 0.4]); f.tri(SHEET, [x1, y, z1], [x1, y, 6.1], b, [0.4, 1, 0]); f.quad(SHEET, [26.9, y, 6.1], [x1, y, 6.1], b, a, [0, 1, -0.4]);
    for (const x of [33, 45.2]) vent(f, x, 14.2, r, 0.55, 0.6); f.drain(city, along(city, 35.05), -drop, LOW - 0.3, { out: 0.32 }); for (const v of [11.5, -9.6]) f.drain(end, along(end, v), -drop, LOW - 0.3, { out: 0.32 }); }

  // Gates in the gaps on the river side, and flat roofs behind them.
  for (const [x0, x1] of [[-33.9, -29], [25.3, 30.3]]) {
    const m = (x0 + x1) / 2, z = RIVER + 1.6, w = x1 - x0;
    f.quad(BRICK, [x0, -drop, z], [x1, -drop, z], [x1, LOW + 0.3, z], [x0, LOW + 0.3, z], [0, 0, -1]); f.block(m, z, 0, -1, w, 3.4, LOW - 0.35, 1.2, BAND); f.block(m, z, 0, -1, w, LOW - 0.35, LOW + 0.02, 1.5, CORNICE);
    f.window(m, z, 0, -1, 0.08, 4, 2.75, { glass: GATE, frame: IRON, bar: IRON, fw: 0.12, out: 0.04, depth: 0.12, bars: [1, 9], door: false });
    lid(f, rect(x0, x1, z - 0.2, -8), [m, -14], LOW + 0.3, SHEET);
  }
  // Two hipped roofs over each yard.
  for (const [x0, x1] of [[-33.9, -21.2], [-21.2, -8], [4.2, 17.7], [17.7, 30.3]]) f.hip(x0, x1, -8, 6.2, LOW - 0.1, LOW + 1.4, SHEET, { over: 0, end: 5 });
}
