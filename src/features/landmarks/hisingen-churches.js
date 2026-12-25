// Three small churches on Hisingen: Biskopsgårdens kyrka (1961: a white concrete tent and two tall concrete fins with bells between them),
// Länsmansgårdens kyrka (1972, an activity house since 2025: a black board tent with a row of roof windows, a low black house, a concrete bell tower)
// and Toleredskyrkan (1961: white render under a steep slate roof, a white tower with a slate spire).
// Outlines and eaves from the city's base map, roofs from its aerial photos of 2021 and 2025, fronts read off the parish's own photos; docs/reference/hisingen-churches.md says from
// where, and how the heights the map lacks were found. Guesses: the walls no photo shows, which are Biskopsgården's north, west and south, Länsmansgården's south and west, and Tolered's parish hall.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { strip } from './botanical-yard.js';
import { at, edges, joints, LIT, rect, UNLIT, wall } from './facade.js';
import { foot } from './harlanda-prison.js';
import { mid } from './on-wall.js';

const flat = (hex) => paint(hex, 0);
const WHITE = flat('#d9d8d2'), CONCRETE = flat('#cfcec6'), PATINA = paint('#9dbfaf', 'copper'), VERDIGRIS = flat('#7fa293'), FASCIA = flat('#56655f'), YELLOW = paint('#c9b78f', 'brick'), POST = flat('#2c2a28'), FOOT = flat('#a9a7a0');
const SHEET = flat('#72787c'), STEEL = flat('#8b8d8c'), BELL = paint('#5e7d6e', 'bronze'), BOARD = flat('#c9cbc6'), LATTICE = flat('#1f1e1d'), MOSAIC = ['#4c5054', '#64696a', '#3f6f72', '#7f8587', '#3d4f6e'].map(flat);
const BLACK = flat('#41464a'), GAP = flat('#272a2d'), RIBBED = flat('#53575c'), RIB = flat('#3f4246'), RENDER = flat('#8d8f90'), DOOR_RED = flat('#a2452f'), RAW = flat('#878075'), PALE_SHEET = flat('#7a838a'), CLADDING = flat('#676c71');
const [GREYS, SANDS] = [['#7b7a79', '#747679', '#82807d'], ['#908677', '#8b847c', '#83776d']].map((tones) => tones.map((hex) => paint(hex, 'paving'))), PALE_FLAGS = paint('#8d887f', 'paving');
const WHITE_RENDER = paint('#dcdad2', 'ochre'), SLATE = paint('#504d4b', 'slate'), WOOD = flat('#6e4a3c'), BRICK = paint('#4a3a35', 'brick'), GLASS_BLOCK = paint('#5d6c70', 'pane');

const BISKOP = [-4490, -497], biskop = (ring) => ring.map(([x, z]) => [x - BISKOP[0], z - BISKOP[1]]);
// The low house: the edge of its roof, anticlockwise from the north-east. Corners 14 and 15 are the foot of the tent's narrow end.
const EAVES = biskop([[-4476.5, -513], [-4497.1, -519.1], [-4499.7, -513.7], [-4504.6, -503.2], [-4508.2, -504.9], [-4512.8, -495.1], [-4509.3, -493.4], [-4510.2, -491.6], [-4508.4, -490.7], [-4509.1, -489.2], [-4501.2, -485.4], [-4500.5, -487], [-4488.1, -481.1], [-4486.5, -484.6], [-4483.9, -486.3], [-4483.1, -488], [-4482.8, -493.1]]);
const [TENT_S, FRONT_S, FRONT_N] = EAVES.slice(13, 16), TENT_N = biskop([[-4482.9, -491.5]])[0];
// What stops the bike: the walls, 0.55 m within the edge of the roof, but the foot of the tent where it comes down to the ground.
const WALLS = EAVES.flatMap((v, i, ring) => {
  if (i >= 13 && i <= 15) return i === 15 ? [v, TENT_N] : [v];
  const [a, b] = [edges(ring).at(i - 1).n, edges(ring)[i].n], d = 0.55 / (1 + a[0] * b[0] + a[1] * b[1]); return [[v[0] - d * (a[0] + b[0]), v[1] - d * (a[1] + b[1])]];
});
// Each fin: the foot of its upright edge, and of its sloping one.
const FINS = [biskop([[-4482.6, -487.55], [-4478.1, -487.5]]), biskop([[-4482.7, -485.75], [-4480.4, -482.8]])], FIN = { top: 18.5, wide: 0.42, thick: 0.46 };
const ATRIUM = biskop([[-4489.5, -504], [-4484, -502.6], [-4485.4, -497.7], [-4491, -500]]), PORCH = biskop([[-4489.7, -515.2], [-4485.2, -514], [-4486.3, -509], [-4490.9, -510.4]]);

const TENT = { x: 5.42, half: 5.42, z0: -21.35, z1: 0, eave: 1.6, top: 10.5 }; // Länsmansgården, from its north gable (z1) to the south
const LOW = [[-18.3, 1.43], [-11.8, 1.43], [-5.25, 1.43], [-5.25, -1.6], [0, -1.6], [0, -19.66], [-6.9, -19.66], [-6.9, -25.83], [-11.8, -25.83], [-18.3, -25.83]], COURT = rect(-3.7, 0, -16.5, -4.75);
const lowRoof = (x) => 3 + 0.45 * Math.max(0, 1 - Math.abs(x + 11.8) / 6.5);
const SLABS = [{ ring: [[2.3, 8.35], [0.96, 8.46], [1.05, 9.5], [2.33, 9.45]], top: 8.3, end: 0 }, { ring: [[1.93, 9.88], [0.7, 9.98], [0.76, 11.02], [2.06, 10.91]], top: 9.3, end: 2 }];

const NAVE = { x: 0, half: 5.85, z0: -24.5, z1: -0.75, eave: 4, top: 10.6 }; // Tolered, z1 = the gable with the cross
const ANNEXE = [[5.85, -21.04], [13.6, -20.92], [13.6, -12.85], [5.85, -14.6]], TOWER = { x: 9.62, z: -3.64, r: 1.75, eave: 13.7, top: 23.2 }, PIER = 0.32, SHAFT = rect(TOWER.x - TOWER.r, TOWER.x + TOWER.r, TOWER.z - TOWER.r, TOWER.z + TOWER.r);
const HALL = [[-29, 1.95], [-29.2, -25.8], [-6.33, -25.86], [-6.28, -20.9], [-5.85, -14.7], [-19.27, -11.27], [-19.27, -4.19], [-15.73, -4.19], [-15.6, 1.95]];

export default [
  { name: 'Biskopsgårdens kyrka', at: [-4495, -497], origin: BISKOP, heading: 0, door: [10, 6], fine: true, open: true, unplanted: true, tall: 11, build: biskopsgarden, solids: [WALLS, ...FINS.map(([a, b]) => strip(a, b, FIN.thick / 2))] },
  { name: 'Länsmansgårdens kyrka', at: [-4412, -2870], gone: [[-4394, -2870]], origin: [-4402.5, -2881.8], heading: 170.85, door: [3, 3], fine: true, open: true, unplanted: true, tall: 10, build: lansmansgarden, solids: [rect(0, 10.84, TENT.z0, 0), LOW, ...SLABS.map((s) => s.ring)] },
  { name: 'Toleredskyrkan', at: [-2838, -2702], origin: [-2829.3, -2678.8], heading: -47.26, door: [8, 2], fine: true, open: true, unplanted: true, tall: 11, build: tolered, solids: [rect(-5.85, 5.85, NAVE.z0, NAVE.z1), ANNEXE, ...[TOWER.z - TOWER.r, TOWER.z + TOWER.r - PIER].map((z) => rect(TOWER.x - TOWER.r, TOWER.x + TOWER.r, z, z + PIER)), HALL] },
];

/** Roof over any ring, with holes; `y` = height at (x, z), level or one slope. */
function cover(f, ring, y, hex, holes = []) {
  const all = [ring, ...holes], v = all.flat(), P = (i) => [v[i][0], y(...v[i]), v[i][1]], V = (r) => r.map((q) => new Vector2(...q));
  for (const [a, b, c] of ShapeUtils.triangulateShape(V(ring), holes.map(V))) f.tri(hex, P(a), P(b), P(c), [0, 1, 0]);
}

/** A steep roof along z over { x: ridge, half, z0, z1, eave, top }: skin, underside, eaves and verge boards. `peak` = how far the ridge stands out over the gables, `verge` the same at the eaves. */
function tent(f, r, { over, verge, peak, skin, board }) {
  const k = (r.top - r.eave) / r.half, h = r.half + over, T = 0.16, P = (s, u, z, d) => [r.x + s * u, r.top - k * u + d, z];
  for (const s of [-1, 1]) {
    const n = [s * k, 1, 0], ends = [[r.z0 - peak, r.z0 - verge, -1], [r.z1 + peak, r.z1 + verge, 1]], [[a, b], [c, d]] = ends;
    f.quad(skin, P(s, 0, a, T), P(s, h, b, T), P(s, h, d, T), P(s, 0, c, T), n); f.quad(board, P(s, 0, a, 0), P(s, h, b, 0), P(s, h, d, 0), P(s, 0, c, 0), [-s * k, -1, 0]);
    f.quad(board, P(s, h, b, -0.14), P(s, h, d, -0.14), P(s, h, d, T + 0.02), P(s, h, b, T + 0.02), [s, 0, 0]);
    for (const [top, foot, q] of ends) for (const [d0, w] of [[0.02, 1], [-0.05, -1]]) f.quad(board, P(s, 0, top + q * d0, -0.24), P(s, h, foot + q * d0, -0.24), P(s, h, foot + q * d0, T + 0.05), P(s, 0, top + q * d0, T + 0.05), [0, 0, q * w]);
  }
  /** Point on slope `s`, `u` metres out from the ridge, `d` above the skin. */
  return (s, u, z, d = 0) => { const l = Math.hypot(1, k); return [r.x + s * (u + (d * k) / l), r.top - k * u + T + d / l, z]; };
}
/** Gable wall from `y0` up to the roof. */
function gable(f, r, z, s, y0, hex) { const [a, b, y] = [r.x - r.half, r.x + r.half, r.eave]; f.quad(hex, [a, y0, z], [b, y0, z], [b, y, z], [a, y, z], [0, 0, s]); f.tri(hex, [a, y, z], [b, y, z], [r.x, r.top, z], [0, 0, s]); }

// ---- Biskopsgården

const roofAt = (x, z) => 2.95 - ((z - 13) * 0.75) / 33; // the copper roof rises a little to the north, with the ground

function biskopsgarden(p, f, drop, ground) {
  const y0 = foot(EAVES, ground), body = p.grow(EAVES, -0.55), es = edges(body), out = edges(EAVES);
  const top = (x, z) => roofAt(x, z) - 0.12;
  // Yellow brick on a white foot, a dark board under the eaves, black posts; the copper roof stands out 0.55 m.
  const side = (e, o, hex) => {
    wall(f, e, y0, top, hex);
    const N = [e.n[0], 0, e.n[1]], Q = (v, d) => [v[0], roofAt(...v) + d, v[1]];
    f.quad(VERDIGRIS, Q(o.a, -0.14), Q(o.b, -0.14), Q(o.b, 0.03), Q(o.a, 0.03), N); f.quad(FASCIA, Q(e.a, -0.14), Q(e.b, -0.14), Q(o.b, -0.14), Q(o.a, -0.14), [0, -1, 0]);
    const lift = (q) => ({ ...e, a: at(e, 0, q), b: at(e, e.len, q) });
    wall(f, lift(0.05), (x, z) => roofAt(x, z) - 0.5, (x, z) => roofAt(x, z) - 0.14, FASCIA); wall(f, lift(0.04), y0, (x, z) => ground(x, z) + 0.22, FOOT);
  };
  es.forEach((e, i) => { if (i < 13 || i > 15) side(e, out[i], i === 0 ? BOARD : YELLOW); }); // the north wall, by the street, in white boards (a guess)
  // From the tent's edge to the corner, and the step back from the brick below the tent to this wall.
  const e = es[15], t = (TENT_N[0] - e.a[0]) * (e.b[0] - e.a[0]) / e.len + (TENT_N[1] - e.a[1]) * (e.b[1] - e.a[1]) / e.len, a = at(e, t);
  side({ ...e, a, len: e.len - t }, { a: TENT_N, b: EAVES[16] }, YELLOW); f.quad(YELLOW, [a[0], y0, a[1]], [TENT_N[0], y0, TENT_N[1]], [TENT_N[0], 2.6, TENT_N[1]], [a[0], 2.6, a[1]], [0, 0, -1]);
  cover(f, EAVES, (x, z) => roofAt(x, z) + 0.03, PATINA);
  biskopWindows(f, es, ground); atrium(p, f); concreteTent(p, f, ground); fins(p, f, ground);
}

/** Black wooden grating before a window. */
function lattice(f, e, t, y, w, h) {
  f.window(...at(e, t), ...e.n, y, w, h, { frame: LATTICE, fw: 0.06, out: 0.03, depth: 0.1, bars: [0, 0], lit: 0.5 });
  const nu = Math.round(w / 0.26), nv = Math.round(h / 0.26);
  for (let i = 0; i <= nu; i++) f.fine.block(...at(e, t - w / 2 + (w * i) / nu, 0.08), ...e.n, 0.07, y - 0.1, y + h + 0.1, 0.05, LATTICE);
  for (let i = 0; i <= nv; i++) f.fine.block(...at(e, t, 0.13), ...e.n, w + 0.2, y + (h * i) / nv - 0.035, y + (h * i) / nv + 0.035, 0.05, LATTICE);
}

function biskopWindows(f, es, ground) {
  const g = (e, t) => ground(...at(e, t, 0.3)), glass = (e, t, y, w, h, o) => f.window(...at(e, t), ...e.n, y, w, h, { frame: POST, fw: 0.07, out: 0.04, depth: 0.12, bars: [0, 0], ...o });
  // East, along the lawn, from the tower to the north: as in the photo.
  const east = es[16], sill = g(east, east.len / 2); // distances from the corner by the tower
  lattice(f, east, 2.0, sill + 0.35, 1.5, 2.1);
  for (const t of [5.3, 6.8, 8.4]) { glass(east, t, sill + 1.55, 0.95, 0.8); f.block(...at(east, t), ...east.n, 1.05, sill + 1.45, sill + 1.53, 0.09, VERDIGRIS); }
  for (const t of [4.2, 13.1]) { f.block(...at(east, t), ...east.n, 0.16, sill - 0.6, roofAt(...at(east, t)) - 0.2, 0.1, POST); f.drain(east, t + 0.2, sill - 0.5, roofAt(...at(east, t)) - 0.25, { out: 0.06, hex: POST }); }
  lattice(f, east, 15, sill + 1.1, 1.5, 1.3);
  const north = es[0]; // The way in from the street, a guess but for the roof: glass doors under coloured glass, below the white raised part of the roof.
  const door = 11.5, y = g(north, door) + 0.05; f.window(...at(north, door), ...north.n, y, 2.8, 2.15, { frame: POST, fw: 0.1, out: 0.05, depth: 0.25, bars: [3, 0], lit: 1 });
  for (let i = 0; i < 14; i++) f.block(...at(north, door - 1.3 + i * 0.2), ...north.n, 0.18, y + 2.28, y + 2.6, 0.05, MOSAIC[(i * 3) % 5]);
  for (const t of [3, 6.5, 16.5, 19.5]) lattice(f, north, t, g(north, t) + 0.9, 1.5, 1.4);
  for (const [i, ts] of [[1, [3]], [2, [2.5, 5.8, 9]], [4, [3, 7.3]], [9, [6.5]], [11, [2.6, 6.8, 11]]]) for (const t of ts) lattice(f, es[i], t, g(es[i], t) + 0.95, 1.5, 1.25);
  glass(es[9], 2.8, g(es[9], 2.8) + 0.05, 1.8, 2.05, { bars: [1, 0], lit: 1 }); // a second way in, by the car park: a guess
}

/** The raised roof light over the inner yard, a low glass pyramid on a copper drum, and the white raised part over the way in. */
function atrium(p, f) {
  const c = mid(ATRIUM), base = roofAt(...c), rim = base + 1.05, top = [c[0], base + 1.95, c[1]];
  f.walls(ATRIUM, base - 0.3, rim, PATINA); f.band(ATRIUM, rim - 0.28, rim, 0.12, PATINA);
  const inner = p.grow(ATRIUM, -0.3); cover(f, p.grow(ATRIUM, 0.12), () => rim, PATINA, [inner]);
  inner.forEach((a, i) => { const b = inner[(i + 1) % 4], e = { x: (a[0] + b[0]) / 2 - c[0], z: (a[1] + b[1]) / 2 - c[1] }; f.tri(i % 2 ? LIT : UNLIT, [a[0], rim - 0.02, a[1]], [b[0], rim - 0.02, b[1]], top, [e.x, 3, e.z]); for (let k = 0; k < 5; k++) { const t = k / 5; p.limb([a[0] + (b[0] - a[0]) * t, rim, a[1] + (b[1] - a[1]) * t], top, 0.035, 0.03, VERDIGRIS, 4); } });
  p.cyl(0.1, 0.32, 0.3, 8, VERDIGRIS, c[0], top[1] + 0.05, c[1]);
  const up = (x, z) => roofAt(x, z) + (z < -15 ? 1.05 : 0.1);
  edges(PORCH).forEach((e) => wall(f, e, (x, z) => roofAt(x, z) - 0.1, up, WHITE)); cover(f, PORCH, up, WHITE);
}

// The tent's roof: level and 6.5 m up along its west end, down to a fold across the middle, then up to the narrow end by the fins.
const RIM = [[-4503.4, 6.5, -499.1], [-4505.7, 6.5, -494.3], [-4495, 4.1, -496.6], [-4498.2, 4.4, -489.9], [-4483.1, 10.2, -488], [-4483.9, 10.2, -486.3]].map(([x, y, z]) => [x - BISKOP[0], y, z - BISKOP[1]]);

function concreteTent(p, f, ground) {
  const [A, B, C, D, E, F] = RIM, low = ([x, , z]) => [x, roofAt(x, z) - 0.05, z], gf = ground(...FRONT_S) - 0.4;
  f.quad(SHEET, A, B, D, C, [0, 1, 0]); f.quad(SHEET, C, D, F, E, [0, 1, 0]);
  for (const [a, b] of [[A, B], [B, D], [D, F], [F, E], [E, C], [C, A]]) p.limb(a, b, 0.13, 0.13, WHITE, 6);
  // White concrete down to the copper roof; beside the narrow end the sides slope out to where the low walls begin, and come down to a point on the ground.
  f.quad(CONCRETE, low(A), low(B), B, A, [-1, 0, -0.4]); f.quad(CONCRETE, low(A), low(C), C, A, [0.4, 0, -1]); f.quad(CONCRETE, low(B), low(D), D, B, [-0.4, 0, 1]);
  for (const [mid, end, base, top, s] of [[D, TENT_S, FRONT_S, F, 1], [C, TENT_N, FRONT_N, E, -1]]) {
    const wing = [end[0], roofAt(...end) - 0.35, end[1]], n = [s * 0.4, 0.3, s];
    f.tri(CONCRETE, low(mid), wing, mid, n); f.tri(CONCRETE, mid, wing, top, n); f.tri(CONCRETE, wing, [base[0], gf, base[1]], top, s > 0 ? [0.55, 0, 0.83] : [1, 0, 0.1]);
  }
  // Yellow brick under the slanting edge, set back a little.
  for (const [a, b, n] of [[TENT_S, FRONT_S, [0.55, 0.83]], [FRONT_N, TENT_N, [1, 0.06]]]) { const q = (v) => [v[0] - n[0] * 0.18, v[1] - n[1] * 0.18], [c, d] = [q(a), q(b)]; f.quad(YELLOW, [c[0], gf, c[1]], [d[0], gf, d[1]], [d[0], 2.6, d[1]], [c[0], 2.6, c[1]], [n[0], 0, n[1]]); }
  // The narrow end: one tall window with leaded mosaic between white edges.
  const e = edges(EAVES)[14], y = ground(...at(e, e.len / 2, 0.5)), w = 1.3, h = 8.5;
  wall(f, e, gf, E[1], CONCRETE); f.window(...at(e, e.len / 2), ...e.n, y + 0.6, w, h, { frame: WHITE, fw: 0.08, out: 0.04, depth: 0.3, bars: [0, 6], lit: 1 });
  for (let i = 0; i < 6; i++) for (let k = 0; k < 34; k++) { const q = (i * 7 + k * 5 + ((i * k) % 4)) % 11; if (q < 7) f.fine.block(...at(e, e.len / 2 - w / 2 + 0.13 + i * 0.208, -0.22), ...e.n, 0.16, y + 0.68 + k * 0.248, y + 0.68 + k * 0.248 + 0.12 + (q % 3) * 0.04, 0.04, MOSAIC[q % 5]); }
}

/** Two thin concrete sails, the frame with three bells between them, and the rod with the weathercock on cross bars at the top. */
function fins(p, f, ground) {
  for (const [a, b] of FINS) {
    const g = Math.min(ground(...a), ground(...b)) - 0.5, l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1], d[0]], q = FIN.thick / 2;
    const P = (u, y, s) => [a[0] + d[0] * u + n[0] * q * s, y, a[1] + d[1] * u + n[1] * q * s], shape = [[0, g], [l, g], [FIN.wide, FIN.top], [0, FIN.top]];
    for (const s of [-1, 1]) f.quad(CONCRETE, ...shape.map(([u, y]) => P(u, y, s)), [n[0] * s, 0, n[1] * s]);
    shape.forEach(([u, y], i) => { const [u1, y1] = shape[(i + 1) % 4], m = [y1 - y, -(u1 - u)]; if (i) f.quad(CONCRETE, P(u, y, -1), P(u, y, 1), P(u1, y1, 1), P(u1, y1, -1), i === 3 ? [-d[0], 0, -d[1]] : [d[0] * m[0], i === 2 ? 1 : m[1], d[1] * m[0]]); });
  }
  const [gap, z] = mid([FINS[0][0], FINS[1][0]]), x = gap + 0.35, half = 0.68;
  for (const y of [3.3, 5.2, 8.4]) { p.block(x - 0.45, x + 0.45, y, y + 0.12, z - half, z + half, STEEL); p.limb([x + 0.3, y - 0.6, z], [x + 0.3, y, z + half], 0.03, 0.03, STEEL, 4); }
  p.block(x - 0.08, x + 0.08, 3.3, 8.4, z - 0.08, z + 0.08, STEEL);
  for (const [y, r] of [[3.75, 0.36], [5.7, 0.44], [7.35, 0.3]]) { p.lathe([[r, 0], [r * 0.86, r * 0.25], [r * 0.62, r * 0.9], [r * 0.5, r * 1.3], [0, r * 1.5]], 12, BELL, x + 0.42, y, z); p.block(x, x + 0.5, y + r * 1.5, y + r * 1.5 + 0.1, z - 0.35, z + 0.35, STEEL); }
  for (const y of [15.6, 17, 17.7]) { p.limb([gap, y, z - 0.95], [gap, y, z + 0.95], 0.03, 0.03, STEEL, 4); p.cyl(0.01, 0.13, 0.35, 4, BOARD, gap, y - 0.15, z); }
  p.limb([gap, 14.9, z], [gap, 20.3, z], 0.035, 0.025, STEEL, 5); p.cyl(0.01, 0.28, 0.55, 4, VERDIGRIS, gap, 20.9, z); p.cyl(0.28, 0.02, 0.45, 4, VERDIGRIS, gap, 20.4, z);
}

// ---- Länsmansgården

function lansmansgarden(p, f, drop, ground) {
  const r = TENT, a = r.x - r.half, b = r.x + r.half, house = rect(a, b, r.z0, r.z1), y0 = Math.min(foot(house, ground), foot(LOW, ground)), low = (x) => r.top - ((r.top - r.eave) * Math.abs(x - r.x)) / r.half;
  f.band(rect(a - 0.12, b + 0.12, r.z0 - 0.1, r.z1 + 0.1), y0, r.eave - 0.12, 0.1, RENDER);
  const slope = tent(f, r, { over: 0.25, verge: 0.3, peak: 0.45, skin: RIBBED, board: WHITE });
  for (const [z, s] of [[r.z0, -1], [r.z1, 1]]) {
    gable(f, r, z, s, r.eave - 0.2, BLACK); f.block(r.x, z, 0, s, 2 * r.half + 0.3, r.eave - 0.14, r.eave + 0.08, 0.28, WHITE);
    const e = edges(house)[s > 0 ? 2 : 0]; if (s < 0) for (const x of [-0.8, 0, 0.8]) f.window(r.x + x, z, 0, s, 2.4, 0.6, 5.4 - Math.abs(x) * 1.5, { frame: WHITE, fw: 0.06, out: 0.04, depth: 0.1, bars: [0, 3], lit: 0.6 });
    joints(f.fine, e, r.eave + 0.08, (x) => low(x) - 0.1, GAP, f.holes(e), 0.24);
  }
  // Ribs down the sheet; on the side towards the low house a white band with eleven roof windows. A white cap on the ridge.
  for (const s of [-1, 1]) for (let z = r.z0 - 0.1; z < r.z1 + 0.2; z += 0.31) {
    const band = s < 0 && z > -20.6 && z < -1, runs = band ? [[0.35, 0.8], [1.62, r.half + 0.2]] : [[0.35, r.half + 0.2]];
    for (const [u, v] of runs) { const Q = (h, dz, d) => slope(s, h, z + dz, d); f.fine.quad(RIB, Q(u, 0, 0.012), Q(v, 0, 0.012), Q(v, 0.1, 0.012), Q(u, 0.1, 0.012), [s, 0.6, 0]); f.fine.quad(RIBBED, Q(u, 0.1, 0.05), Q(v, 0.1, 0.05), Q(v, 0.2, 0.05), Q(u, 0.2, 0.05), [s, 0.6, 0]); }
  }
  const patch = (hex, s, u, v, z, w, d) => f.quad(hex, slope(s, u, z, d), slope(s, v, z, d), slope(s, v, z + w, d), slope(s, u, z + w, d), [s, 0.6, 0]);
  for (const s of [-1, 1]) { patch(WHITE, s, 0, 0.35, r.z0 - 0.4, r.z1 - r.z0 + 0.8, 0.06); for (let z = -20.6; z < 0; z += 1.45) p.limb(slope(s, 0.3, z, 0.05), slope(s, 0.3, z, 0.3), 0.02, 0.02, STEEL, 4); }
  patch(WHITE, -1, 0.8, 1.62, -20.4, 19.2, 0.07); for (let i = 0; i < 11; i++) patch(i % 3 === 1 ? LIT : UNLIT, -1, 0.95, 1.5, -20.05 + i * 1.74, 1.05, 0.1);
  lowHouse(p, f, y0, ground); bellTower(p, f, ground); square(p, f, ground);
}

function lowHouse(p, f, y0, ground) {
  const es = edges(LOW), out = p.grow(LOW, 0.22), white = { frame: WHITE, fw: 0.09, out: 0.05, depth: 0.1, bars: [1, 0], lit: 0.5 };
  es.forEach((e, i) => {
    if (i !== 4) wall(f, e, y0, lowRoof, BLACK);
    else for (const [a, b] of [[-1.6, -4.75], [-16.5, -19.66]]) wall(f, { ...e, a: [0, a], b: [0, b] }, 1.4, lowRoof, BLACK); // above the church's eaves, on both sides of the yard
    const [a, b] = [out[i], out[(i + 1) % out.length]], P = ([x, z], d) => [x, lowRoof(x) + d, z];
    if (i === 4 || i === 3) return;
    f.quad(WHITE, P(a, -0.36), P(b, -0.36), P(b, 0.1), P(a, 0.1), [e.n[0], 0, e.n[1]]); f.quad(WHITE, P(e.a, -0.36), P(e.b, -0.36), P(b, -0.36), P(a, -0.36), [0, -1, 0]);
  });
  for (const [x0, x1, z0, z1] of [[-18.52, -11.8, -26.05, 1.65], [-11.8, -6.68, -26.05, 1.65], [-6.68, -5.25, -19.88, 1.65], [-5.25, -3.7, -19.88, -1.6], [-3.7, 0, -19.88, -16.5], [-3.7, 0, -4.75, -1.6]]) { const P = (x, z) => [x, lowRoof(x) + 0.09, z]; f.quad(PALE_SHEET, P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1), [0, 1, 0]); }
  // The inner yard is glazed on three sides; the fourth is the church.
  for (const e of edges(COURT)) if (e.n[0] < 0.5) { const n = [-e.n[0], -e.n[1]]; f.quad(UNLIT, [e.a[0], 0.2, e.a[1]], [e.b[0], 0.2, e.b[1]], [e.b[0], lowRoof(-3) + 0.09, e.b[1]], [e.a[0], lowRoof(-3) + 0.09, e.a[1]], [n[0], 0, n[1]]); }
  // Towards the square: a tall white window, two notice boards, a grille; then the red doors in a recess under a white canopy.
  const [, , , doors] = es, sill = ground(-2.65, -1) + 0.06;
  f.window(-14.6, 1.43, 0, 1, 0.3, 1.9, 2.05, white); f.block(-11, 1.43, 0, 1, 2.1, 0.75, 1.95, 0.08, GAP); f.block(-11, 1.43, 0, 1, 1.9, 0.85, 1.85, 0.1, BOARD); f.block(-6.2, 1.43, 0, 1, 1.25, 0.9, 1.9, 0.08, GAP); f.block(-6.2, 1.43, 0, 1, 1.1, 0.98, 1.82, 0.1, BOARD);
  f.block(-8.4, 1.43, 0, 1, 1.1, 1.75, 2.45, 0.06, STEEL); for (let y = 1.8; y < 2.45; y += 0.09) f.fine.block(-8.4, 1.43, 0, 1, 1, y, y + 0.03, 0.08, GAP);
  for (const x of [-3.35, -1.95]) { f.window(x, doors.a[1], 0, 1, sill, 1.3, 2.1, { frame: DOOR_RED, fw: 0.06, out: 0.05, depth: 0.06, glass: DOOR_RED, door: true }); for (const u of [-0.32, 0.32]) for (const y of [sill + 0.4, sill + 1, sill + 1.6]) f.block(x + u, doors.a[1], 0, 1, 0.34, y, y + 0.4, 0.08, LIT); }
  f.window(-4.65, doors.a[1], 0, 1, 0.35, 0.8, 1.85, { ...white, frame: DOOR_RED, bars: [0, 1], lit: 1 });
  p.block(-5.24, -0.9, 2.45, 2.62, -1.6, 1.95, WHITE); f.band(rect(-5.24, -0.9, -1.6, 1.95), 2.6, 2.84, 0.06, WHITE); p.block(-5.24, -0.9, 2.6, 2.8, -1.6, 1.95, PALE_SHEET);
  for (const [x, z] of [[-1, 1.85], [-5.1, 1.85], [-1, -1.3]]) p.block(x - 0.05, x + 0.05, -0.4, 2.5, z - 0.05, z + 0.05, WHITE);
  // East: white windows in a row, white awnings over those to the south, and a glass door. South in the same way, a guess; the walls towards west have none.
  const east = es[9]; for (const [i, z] of [-1.2, -4.4, -7.6, -10.8, -14, -17.2, -20.4, -23.6].entries()) { const t = Math.abs(z - east.a[1]); f.window(...at(east, t), ...east.n, i === 4 ? ground(-18.8, z) + 0.05 : 0.85, i === 4 ? 1 : 1.5, i === 4 ? 2.05 : 1.3, white); if (i > 4 || i === 3) f.quad(WHITE, [-18.32, 2.5, z - 1.1], [-18.32, 2.5, z + 1.1], [-19.3, 2.05, z + 1.1], [-19.3, 2.05, z - 1.1], [-0.4, 1, 0]); }
  for (const x of [-16, -12.8, -9.4]) f.window(x, -25.83, 0, -1, 0.85, 1.5, 1.3, white); f.window(-3.4, -19.66, 0, -1, 0.85, 1.5, 1.3, white);
  for (const e of es) if (e !== es[4]) joints(f.fine, e, y0, (x) => lowRoof(x) - 0.36, GAP, f.holes(e), 0.24);
}

/** Two slabs of raw concrete with steel landings between them, their outer ends clad in dark ribs higher up. The bells are gone. */
function bellTower(p, f, ground) {
  for (const { ring, top, end } of SLABS) {
    const y0 = foot(ring, ground), e = edges(ring)[end]; f.walls(ring, y0, top, RAW); cover(f, ring, () => top, RAW);
    for (let i = 0; i < 9; i++) f.block(...at(e, e.len * ((i + 0.5) / 9)), ...e.n, 0.08, 4.4, top - 0.12, 0.24, CLADDING); f.block(...at(e, e.len / 2), ...e.n, e.len, 4.45, top - 0.16, 0.12, GAP);
  }
  for (const y of [2.6, 4.9, 6.9]) p.block(0.95, 2.1, y, y + 0.09, 9.45, 9.95, STEEL);
}

/** The square before the church: slabs in rows of triangles, grey ones pointing away from the house and sand-coloured ones towards it, and a plain strip along the shops across it. It follows the ground. */
function square(p, f, ground) {
  const [a0, a1, c0, c1] = [-20, 10.84, 1.45, 20.6], n = 16, m = 8, P = (i, j) => { const a = a0 + ((a1 - a0) * Math.min(n, Math.max(0, i))) / n, c = c0 + ((c1 - c0) * j) / m; return [a, ground(a, c) + 0.05, c]; };
  for (let j = 0; j < m; j++) for (let i = -1; i < n; i++) {
    const away = (i + j) % 2, [base, tip] = away ? [j, j + 1] : [j + 1, j], tones = away ? GREYS : SANDS;
    f.tri(j < 6 ? tones[(i * 5 + j * 7 + 5) % 3] : PALE_FLAGS, P(i, base), P(i + 2, base), P(i + 1, tip), [0, 1, 0]);
  }
  const step = (x0, x1, z0, z1) => { const Q = (x, z) => [x, ground(x, z) + 0.05, z]; f.quad(PALE_FLAGS, Q(x0, z0), Q(x1, z0), Q(x1, z1), Q(x0, z1), [0, 1, 0]); };
  step(-5.25, 0, -1.6, c0); step(0, a1, 0.1, c0);
  p.bare([a0, c0], [a1, c0], [a1, c1], [a0, c1]); p.bare([-5.25, -1.6], [a1, -1.6], [a1, c0], [-5.25, c0]);
}

// ---- Tolered

function tolered(p, f, drop, ground) {
  const r = NAVE, house = rect(-r.half, r.half, r.z0, r.z1), y0 = Math.min(foot(house, ground), foot(HALL, ground)), [, right, , left] = edges(house);
  for (const e of [left, right]) wall(f, e, y0, r.eave, WHITE_RENDER);
  for (const [z, s] of [[r.z0, -1], [r.z1, 1]]) gable(f, r, z, s, y0, WHITE_RENDER);
  tent(f, r, { over: 0.4, verge: 0.25, peak: 1, skin: SLATE, board: VERDIGRIS });
  p.limb([0, r.top + 0.17, r.z0 - 1], [0, r.top + 0.17, r.z1 + 1], 0.1, 0.1, VERDIGRIS, 6);
  // Tall windows of glass set in concrete between white piers.
  const blocks = (e, z) => f.window(...at(e, Math.abs(z - e.a[1])), ...e.n, 0.55, 1.5, 3.05, { frame: WHITE, fw: 0.05, out: 0.02, depth: 0.22, bars: [6, 13], glass: Math.round(z) % 2 ? GLASS_BLOCK : LIT });
  for (const z of [-2.6, -5.9, -9.2, -12.5, -22.7]) blocks(right, z); for (const z of [-2.6, -5.9, -9.2]) blocks(left, z);
  for (const e of [left, right]) f.drains(e, 0.3, y0, r.eave - 0.2, { out: 0.06, hex: POST });
  f.block(-2, r.z1, 0, 1, 0.22, 0.75, 3.9, 0.12, WOOD); f.block(-2, r.z1, 0, 1, 1.55, 2.85, 3.07, 0.14, WOOD);
  annexe(p, f, ground); shaft(p, f, ground); parishHall(p, f, y0);
}

/** The flat part with the way in, white render under a dark edge. The name and the crest on its wall are left out. */
function annexe(p, f, ground) {
  const y0 = foot(ANNEXE, ground), es = edges(ANNEXE); es.forEach((e, i) => { if (i !== 3) wall(f, e, y0, 3.45, WHITE); });
  p.prism(p.grow(ANNEXE, 0.12), 3.35, 3.6, FASCIA, PALE_SHEET);
  const e = es[0], door = e.len - 1.6; f.window(...at(e, door), ...e.n, ground(...at(e, door, 0.5)) + 0.05, 1.9, 2.4, { frame: POST, fw: 0.08, out: 0.04, depth: 0.3, bars: [1, 0], lit: 1 });
  f.window(...at(es[2], 4), ...es[2].n, 1, 1.6, 1.3, { frame: POST, fw: 0.07, out: 0.04, depth: 0.12, bars: [1, 0] });
}

/** The tower: two solid walls, and between them boarded fronts with an opening at the foot, a tall one above it and the bells' at the top. */
function shaft(p, f, ground) {
  const { x, z, r, eave, top } = TOWER, y0 = foot(SHAFT, ground), t = PIER, u = r - 0.16;
  for (const q of [z - r, z + r - t]) p.block(x - r, x + r, y0, eave, q, q + t, WHITE_RENDER);
  for (const [a, b] of [[3, 5.2], [9.9, 11.9]]) { p.block(x - u, x + u, a, b, z - r + t, z + r - t, WHITE); for (const s of [-1, 1]) joints(f.fine, { a: [x + s * u, z - r + t], b: [x + s * u, z + r - t], n: [s, 0], len: 2 * (r - t) }, a, b, STEEL, [], 0.16); }
  for (const s of [-1, 1]) f.window(x + s * u, z, s, 0, 11.95, 2 * (r - t) - 0.1, 1.6, { frame: POST, fw: 0.05, out: 0.02, depth: 0.1, glass: GAP, bars: [0, 4] });
  p.block(x - u + 0.12, x + u - 0.12, 11.9, eave, z - r + t, z + r - t, GAP);
  const R = r + 0.55, lip = rect(x - R, x + R, z - R, z + R); f.quad(VERDIGRIS, ...lip.map(([a, b]) => [a, eave - 0.1, b]), [0, -1, 0]); f.walls(lip, eave - 0.1, eave + 0.05, VERDIGRIS);
  lip.forEach((a, i) => { const b = lip[(i + 1) % 4], n = [(a[0] + b[0]) / 2 - x, 0.5, (a[1] + b[1]) / 2 - z]; f.tri(SLATE, [a[0], eave + 0.05, a[1]], [b[0], eave + 0.05, b[1]], [x, top, z], n); });
  // The weathercock: body, tail and comb.
  p.limb([x, top - 0.2, z], [x, top + 0.45, z], 0.05, 0.04, VERDIGRIS, 5); p.block(x - 0.04, x + 0.04, top + 0.4, top + 0.8, z - 0.35, z + 0.25, BELL); p.block(x - 0.04, x + 0.04, top + 0.6, top + 1.2, z + 0.15, z + 0.4, BELL); p.block(x - 0.04, x + 0.04, top + 0.7, top + 1.1, z - 0.45, z - 0.2, BELL);
}

/** The parish hall of 1979 round its yard, dark brick under a flat roof of grey sheet, with a white canopy along the yard. */
function parishHall(p, f, y0) {
  const es = edges(HALL), H = 3.55; for (const e of es) wall(f, e, y0, H - 0.3, BRICK);
  p.prism(p.grow(HALL, 0.25), H - 0.35, H, WHITE, PALE_SHEET);
  const pane = { frame: WHITE, fw: 0.08, out: 0.04, depth: 0.12, bars: [1, 0] };
  es.forEach((e, i) => { // the yard's own sides, 4 to 6, are glazed
    if (i === 2 || i === 3) return; // close against the church
    const yard = i >= 4 && i <= 6, step = yard ? 2.2 : 3.4, n = Math.floor((e.len - 1) / step);
    f.row(e, n, yard ? 0.3 : 0.95, yard ? 1.7 : 1.5, yard ? 2.1 : 1.3, pane);
  });
  const [a, b] = [es[4], es[5]], deep = 1.5; for (const e of [a, b]) { const ring = [at(e, 0), at(e, e.len), at(e, e.len, deep), at(e, 0, deep)]; p.prism(ring, 2.55, 2.72, WHITE, WHITE); for (let t = 1.5; t < e.len; t += 3) { const [x, z] = at(e, t, deep - 0.15); p.block(x - 0.05, x + 0.05, y0, 2.55, z - 0.05, z + 0.05, WHITE); } }
}
