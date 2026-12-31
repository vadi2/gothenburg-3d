// Centralstationen, the station house of 1858 towards Drottningtorget: yellow brick with piers and a frieze of small arches, a steep cut-off roof
// of sheet laid on the diagonal over the middle, a clock in a dormer, corner houses with roofs of their own, and glazed verandas between them.
// The eaves are measured, from the city's open base map (Baskarta, less 2.2 m for the sea): middle 10.6 m, corner houses 10.5, wings 8.6, verandas 4.4 to 4.9, the low house to the east and the hall 6.
// Bays, windows and hoods were measured in photographs of the front, ridges and roof lights in air photographs from 2023 and 2025.
// Guesses: the walls towards Nils Ericsonsplatsen, the number of bays in the low house to the east, and how high the hall's roof light stands.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, LIT, rect } from './facade.js';
import { awning, onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { LETTERS } from './station-entrances.js';
import { arch } from './two-bricks.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper');
const WALL = paint('#b49a7c', 'brickLit'), HEAD = paint('#9d8364', 'brickLit'), PLAIN = brick('#b39a7d'), COURSE = brick('#9d8365'), EAST = brick('#b48b69'), PLINTH = paint('#8d8371', 'step');
const ROOF = paint('#777f88', 36), LEAD = sheet('#7d868a'), DARK = sheet('#4d5356'), FELT = paint('#5c6063', 'roofing'), PALE = paint('#7f868a', 'roofing'), GREEN = sheet('#6c9384');
const SASH = flat('#38403f'), STEEL = flat('#2c3032'), IRON = flat('#25282a'), VERANDA = paint('#54423a', 'wood'), CANVAS = flat('#b9ad97'), LINING = flat('#978c76'), BLUE = flat('#2b4666'), STONE = flat('#8b8370');
const NEON = paint('#b9dcec', 138), GLOW = paint('#4f93c4', 170), LINE = paint('#f4efe2', 42); // the name in blue tubes; a line of light under the eaves, also the clock's dial

const MID = 1.75, PITCH = 2.59, EAVE = 10.6, CORNER = 10.5, WING = 8.6, DORMER = 1.6, FRONT = [0, 1];

export default [
  { name: 'Centralstationen', at: [390, -160], origin: [387, -142], heading: 18.2, door: [1.7, 2], hall: true, fine: true, build: station },
];

function station(p, f, drop) {
  const upper = { frame: SASH, fw: 0.06, out: 0.02, depth: 0.28, arch: 0.3, bars: [1, 2], lit: 0.55 }, lower = { ...upper, arch: true, bars: [3, 4], lit: 0.85 };
  hall(p, f, drop, lower);
  east(p, f, drop, lower);

  // The middle: seven bays, the three doors in the middle ones.
  const middle = rect(-7.7, 11.2, -16, 0), [, right, front, left] = edges(middle);
  body(f, middle, drop, EAVE, true);
  const bay = (i) => MID + (i - 3) * PITCH;
  for (let i = 0; i < 7; i++) {
    const x = bay(i);
    f.window(x, 0, ...FRONT, 5.35, 1.25, 2.5, upper); hood(f, x, 0, FRONT, 7.3, 0.95);
    if (i > 1 && i < 5) {
      f.door(x, 0, ...FRONT, 2.75, 1.7, { glass: STEEL, door: true, panes: true, frame: STEEL, fw: 0.05, out: 0.02, depth: 0.45, bars: [1, 1] });
      f.window(x, 0, ...FRONT, 2.9, 1.7, 1.05, { ...lower, arch: 0.85, bars: [1, 0], lit: 1, depth: 0.45 });
      arch(f, front, 11.2 - x, 3.1, 1.75, 0.87, 0.32, HEAD, 0.05);
    } else ground(f, front, 11.2 - x, lower);
  }
  for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) pier(f, front, front.len - (bay(i) - PITCH / 2 + 7.7), -drop, EAVE);
  for (const i of [3, 4]) f.block(bay(i) - PITCH / 2, 0, ...FRONT, 0.52, -drop, 9.05, 0.2, WALL); // these two carry the dormer
  for (const [e, sign] of [[right, 1], [left, -1]]) for (const d of [0.35, 2.9]) pier(f, e, sign > 0 ? e.len - d : d, d < 1 ? -drop : 5, EAVE);
  frieze(f, front, EAVE); frieze(f, right, EAVE); frieze(f, left, EAVE);
  for (const i of [1, 4]) f.drain(front, front.len - (bay(i) + PITCH / 2 + 7.7), -drop, EAVE - 0.3, { out: 0.26 });
  const top = rect(MID - 6.6, MID + 6.6, -13.2, -2.9);
  mainRoof(f, top); rim(f, middle, EAVE - 0.16, EAVE, 0.47, DARK, true);
  f.band(top, 14.12, 14.26, 0.06, LEAD);
  top.forEach((c, i) => { cresting(f, c, top[(i + 1) % 4], 14.24); finial(p, c, 14.2, 1.25); });
  dormer(p, f);
  canopy(p, f, bay);

  // The wings step back behind their verandas; the roof runs from the middle into the corner houses.
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -21.3 : 11, x1 = s < 0 ? -7.5 : 25.25, c = s < 0 ? -13.9 : 17.6, w = rect(x0, x1, -16, -4.1), e = edges(w)[2];
    f.walls(w, 0, WING, PLAIN); wingRoof(p, f, x0 - 0.7, x1 + 0.7, s); // its ends lie inside the roofs beside it
    for (let i = -2; i <= 2; i++) { f.window(c + i * 2.4, -4.1, ...FRONT, 5.4, 1.15, 1.5, upper); hood(f, c + i * 2.4, -4.1, FRONT, 6.6, 0.85); }
    f.block(c, -4.1, ...FRONT, x1 - x0, WING - 0.14, WING, 0.42, DARK); f.band(w, 5.02, 5.14, 0.06, COURSE); toothing(f, e, WING - 0.5);
    veranda(f, s < 0 ? -21.1 : 11.2, s < 0 ? -7.7 : 25.05, s, drop, lower);
    // The corner house: two bays wide, its ridge running back from the square.
    const [a0, a1] = s < 0 ? [-27.4, -21.1] : [25.05, 31.4], h = rect(a0, a1, -16, -1.2), E = edges(h), F = E[2], m = (a0 + a1) / 2;
    body(f, h, drop, CORNER);
    for (const u of [-1.35, 1.35]) { f.window(m + u, -1.2, ...FRONT, 5.35, 1.2, 2.4, upper); hood(f, m + u, -1.2, FRONT, 7.2, 0.9); ground(f, F, F.len / 2 - u, lower); }
    for (const t of [0.3, F.len / 2, F.len - 0.3]) pier(f, F, t, -drop, CORNER);
    const side = E[s < 0 ? 3 : 1], along = (d) => (s < 0 ? d : side.len - d);
    for (const d of [1.7, 4.3]) { const [x, z] = at(side, along(d)); f.window(x, z, ...side.n, 5.35, 1.2, 2.4, upper); hood(f, x, z, side.n, 7.2, 0.9); ground(f, side, along(d), lower); }
    for (const d of [0.3, 3, 5.7]) pier(f, side, along(d), -drop, CORNER);
    for (const q of [F, E[1], E[3]]) frieze(f, q, CORNER);
    f.hip(a0, a1, -16, -1.2, CORNER, 13.9, ROOF, { over: 0.42, end: 2.9 }); f.band(h, CORNER - 0.16, CORNER, 0.45, DARK);
    cresting(f, [m, -4.1], [m, -13.1], 13.86); finial(p, [m, -4.1], 13.8, 1.1); finial(p, [m, -13.1], 13.8, 1.1);
  }
  for (const [x, z] of [[-14.4, -12.8], [18.1, -12.8]]) f.chimney(x, z, 10, 13.2, 0.9, 1.4, COURSE);
}

/** The roof of a wing: pale sheet towards the square, behind its ridge flat and dark, with a few roof windows. */
function wingRoof(p, f, a, b, side) {
  const Y = 11.7, z0 = -16, z1 = -9.2, z2 = -3.7;
  f.quad(ROOF, [a, WING, z2], [b, WING, z2], [b, Y, z1], [a, Y, z1], [0, 1, 1]); f.quad(FELT, ...rect(a, b, z0, z1).map(([x, z]) => [x, Y, z]), [0, 1, 0]);
  f.quad(PLAIN, [a, WING, z0], [b, WING, z0], [b, Y, z0], [a, Y, z0], [0, 0, -1]); f.block((a + b) / 2, z0, 0, -1, b - a, Y - 0.16, Y, 0.2, DARK);
  for (const [x, d] of [[a, -1], [b, 1]]) { f.quad(PLAIN, [x, WING, z0], [x, WING, z1], [x, Y, z1], [x, Y, z0], [d, 0, 0]); f.tri(PLAIN, [x, WING, z1], [x, WING, z2], [x, Y, z1], [d, 0, 0]); }
  for (const k of [-1, 0, 1]) p.box(1.05, 0.24, 1.7, STEEL, (a + b) / 2 + side * 3.4 + k * 1.5, Y + 0.12, -12.4);
}

/** Brick walls on a stone foot, with the two courses between the floors. */
function body(f, ring, drop, eave, gap = false) {
  f.band(ring, -drop, 0.42, 0.1, PLINTH); f.walls(ring, 0.42, eave, WALL);
  f.band(ring, 4.88, 5, 0.07, HEAD); f.band(ring, 4.45, 4.53, 0.05, HEAD); rim(f, ring, eave - 0.24, eave - 0.18, 0.3, LINE, gap);
  const [back] = edges(ring); f.block(...at(back, back.len / 2), ...back.n, back.len + 0.64, eave - 0.25, eave - 0.17, 0.32, HEAD); // behind it is a moulding without lamps
}

/** A band under the eaves; with `gap` it leaves out the width of the clock dormer on the front. */
function rim(f, ring, y0, y1, out, hex, gap) {
  if (!gap) { f.band(ring, y0, y1, out, hex); return; }
  const [back, right, front, left] = edges(ring), z = front.a[1];
  for (const e of [right, left]) f.block(...at(e, e.len / 2), ...e.n, e.len + 2 * out, y0, y1, out, hex);
  f.block(...at(back, back.len / 2), ...back.n, back.len, y0, y1, out, hex);
  for (const [a, b] of [[front.b[0], MID - DORMER], [MID + DORMER, front.a[0]]]) f.block((a + b) / 2, z, ...FRONT, b - a, y0, y1, out, hex);
}

/** The steep roof of the middle, cut off level. In front it is open below the clock dormer, whose brick comes up through the eaves. */
function mainRoof(f, top) {
  const Y = 14.2, T = top.map(([x, z]) => [x, Y, z]), L = rect(-8.15, 11.65, -16.4, 0.45).map(([x, z]) => [x, EAVE, z]), z0 = L[2][2], z1 = T[2][2];
  f.quad(ROOF, L[0], L[1], T[1], T[0], [0, 1, -1]); f.quad(ROOF, L[1], L[2], T[2], T[1], [1, 1, 0]); f.quad(ROOF, L[3], L[0], T[0], T[3], [-1, 1, 0]);
  for (const s of [-1, 1]) { const x = MID + s * DORMER, k = s < 0 ? 3 : 2; f.quad(ROOF, L[k], [x, EAVE, z0], [x, Y, z1], T[k], [0, 1, 1]); }
  const k = 0.3, y = EAVE + (Y - EAVE) * k, z = z0 + (z1 - z0) * k; // over the dormer the slope begins behind the foot of its roof
  f.quad(ROOF, [MID - DORMER, y, z], [MID + DORMER, y, z], [MID + DORMER, Y, z1], [MID - DORMER, Y, z1], [0, 1, 1]);
  f.quad(FELT, ...T, [0, 1, 0]);
}

/** A wide round-headed window of the ground floor with its hood. */
function ground(f, e, t, o) {
  const [x, z] = at(e, t);
  f.window(x, z, ...e.n, 0.95, 1.45, 3.1, o); arch(f, e, t, 3.32, 1.5, 0.75, 0.3, HEAD, 0.05); hood(f, x, z, e.n, 3.15, 1);
}

/** Pier between two bays: it ends in a small gable under the frieze, and a flatter one runs on to the eaves. */
function pier(f, e, t, y0, eave, w = 0.52) {
  const top = eave - 1.95, [x, z] = at(e, t), P = onto(x, z, e.n), h = w / 2 + 0.07, n = [e.n[0], 0, e.n[1]];
  f.block(x, z, ...e.n, w, y0, top, 0.2, WALL); f.block(x, z, ...e.n, w - 0.14, top, eave - 0.3, 0.1, WALL);
  f.tri(HEAD, P(-h, top, 0.24), P(h, top, 0.24), P(0, top + 0.5, 0.24), n);
  for (const s of [-1, 1]) f.quad(HEAD, P(s * h, top, 0), P(s * h, top, 0.24), P(0, top + 0.5, 0.24), P(0, top + 0.5, 0), [e.n[1] * s, 0.7, -e.n[0] * s]);
  f.quad(HEAD, P(-h, top, 0), P(h, top, 0), P(h, top, 0.24), P(-h, top, 0.24), [0, -1, 0]);
}

const toothing = (f, e, y) => { corbels(f.fine, e, y, PLAIN, { pitch: 0.36, w: 0.13, h: 0.3, d: 0.11 }); const m = at(e, e.len / 2); f.block(...m, ...e.n, e.len, y, y + 0.36, 0.11, PLAIN); };
/** Small arches under a course, and an openwork band of upright bricks over it. */
function frieze(f, e, eave) {
  const m = at(e, e.len / 2);
  corbels(f.fine, e, eave - 1.05, WALL, { pitch: 0.36, w: 0.13, h: 0.32, d: 0.12 }); f.block(...m, ...e.n, e.len, eave - 1.05, eave - 0.9, 0.12, HEAD);
  corbels(f.fine, e, eave - 0.45, HEAD, { pitch: 0.24, w: 0.1, h: 0.36, d: 0.13 }); f.block(...m, ...e.n, e.len, eave - 0.45, eave - 0.25, 0.14, WALL);
}

/** Canvas hood: hoops that turn out from the two lower corners, `r` in radius, so that it bulges like a quarter of a ball. */
function hood(f, x, z, n, y, r) {
  const P = onto(x, z, n), HOOPS = 4, STEPS = 10;
  const q = (i, k, inner = 0) => { const a = (Math.PI * i) / STEPS, t = (Math.PI / 2) * (1 - k / HOOPS) * 0.94, l = r - inner; return P(Math.cos(a) * l, y + Math.sin(a) * Math.sin(t) * l, 0.06 + Math.sin(a) * Math.cos(t) * l); };
  for (let k = 0; k < HOOPS; k++) for (let i = 0; i < STEPS; i++) {
    const a = (Math.PI * (i + 0.5)) / STEPS, u = Math.cos(a), v = Math.sin(a) * 0.75, d = [n[1] * u + n[0] * v, v, -n[0] * u + n[1] * v];
    for (const [g, hex, inner, dir] of [[f, CANVAS, 0, d], [f.fine, LINING, 0.03, d.map((c) => -c)]]) { // at the two lower corners all hoops meet
      if (i === 0 || i === STEPS - 1) g.tri(hex, q(i ? STEPS : 0, k, inner), q(i || 1, k, inner), q(i || 1, k + 1, inner), dir);
      else g.quad(hex, q(i, k, inner), q(i + 1, k, inner), q(i + 1, k + 1, inner), q(i, k + 1, inner), dir);
    }
  }
}

/** Iron cresting from a to b: a rail with a row of points, seen from both sides. */
function cresting(f, a, b, y) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 0.3), P = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t], N = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
  for (const d of [N, N.map((v) => -v)]) {
    for (const h of [0.06, 0.26]) f.quad(IRON, P(0, h), P(1, h), P(1, h + 0.05), P(0, h + 0.05), d);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, k = 0.045 / l, w = 0.1 / l; f.fine.quad(IRON, P(t - k * 0.4, 0), P(t + k * 0.4, 0), P(t + k * 0.4, 0.46), P(t - k * 0.4, 0.46), d); f.fine.quad(IRON, P(t - w, 0.38), P(t, 0.31), P(t + w, 0.38), P(t, 0.52), d); }
  }
}
const finial = (p, [x, z], y, h) => { p.limb([x, y, z], [x, y + h, z], 0.045, 0.015, IRON, 5); p.ball(0.075, IRON, x, y + h * 0.62, z); };

/** The clock dormer over the doors: brick up through the eaves, the arms over the clock, a steep stump of a roof with a railing, and the flagpole. */
function dormer(p, f) {
  const N = FRONT, w = rect(MID - DORMER, MID + DORMER, -3, 0.2);
  f.block(MID, 0, ...N, 2 * DORMER, 9.05, 11.5, 0.2, WALL); f.walls(w, EAVE, 11.5, WALL);
  for (const s of [-1, 1]) f.block(MID + s * 1.33, 0.2, ...N, 0.5, 9.05, 11.3, 0.1, WALL);
  corbels(f.fine, { a: [MID + 1.05, 0.2], b: [MID - 1.05, 0.2], len: 2.1, n: N }, 11.3, HEAD, { pitch: 0.3, w: 0.12, h: 0.2, d: 0.1 });
  f.band(w, 11.4, 11.62, 0.4, DARK);
  const foot = rect(MID - 1.75, MID + 1.75, -3.3, 0.35), head = rect(MID - 0.78, MID + 0.78, -2.35, -0.8), Y = 14.5;
  f.slope(foot, head, 11.62, Y, ROOF); f.quad(FELT, ...head.map(([x, z]) => [x, Y, z]), [0, 1, 0]); f.band(head, Y - 0.12, Y + 0.02, 0.07, LEAD);
  head.forEach((c, i) => {
    const d = head[(i + 1) % 4]; finial(p, c, Y, 1.25);
    for (const h of [0.12, 0.42, 0.68]) p.limb([c[0], Y + h, c[1]], [d[0], Y + h, d[1]], 0.02, 0.02, IRON, 4);
    for (let k = 1; k < 7; k++) { const x = c[0] + ((d[0] - c[0]) * k) / 7, z = c[1] + ((d[1] - c[1]) * k) / 7; p.limb([x, Y, z], [x, Y + 0.68, z], 0.012, 0.012, IRON, 4); }
  });
  f.clock(MID, 0.22, ...N, 9.62, 0.53); p.disc(0.51, LINE, MID, 9.62, 0.22, ...N, 0.145); // the dial is lit after dark
  // The arms: a crowned shield between two supporters, as one weathered relief.
  f.block(MID, 0.2, ...N, 0.5, 10.3, 10.78, 0.14, STONE); f.block(MID, 0.2, ...N, 0.4, 10.78, 10.98, 0.18, STONE); f.block(MID, 0.2, ...N, 1.3, 10.22, 10.32, 0.16, STONE);
  for (const s of [-1, 1]) { p.limb([MID + s * 0.52, 10.3, 0.27], [MID + s * 0.36, 10.86, 0.28], 0.12, 0.08, STONE, 6); p.ball(0.1, STONE, MID + s * 0.38, 10.92, 0.29); }
  p.cyl(0.05, 0.08, 7.5, 8, C.white, MID, 17.8, -3.7); p.ball(0.11, C.gold, MID, 21.6, -3.7);
}

/** Flat canopy on iron brackets over the three doors, the station's name standing on its edge, and lanterns underneath. */
function canopy(p, f, bay) {
  const W = 9.4, D = 2.6, Y = 4.02;
  f.block(MID, 0, ...FRONT, W, Y, Y + 0.1, D, LEAD); f.block(MID, D - 0.12, ...FRONT, W + 0.1, Y - 0.04, Y + 0.2, 0.16, LEAD);
  for (const s of [-1, 1]) f.block(MID + s * (W / 2), 0, ...FRONT, 0.1, Y - 0.04, Y + 0.2, D, LEAD);
  for (let i = 2; i < 6; i++) { const x = bay(i) - PITCH / 2; p.limb([x, 3.15, 0.2], [x, Y - 0.02, 1.5], 0.035, 0.035, IRON, 5); p.limb([x, Y - 0.05, 0.2], [x, Y - 0.05, D - 0.1], 0.035, 0.035, IRON, 5); }
  for (const i of [2, 3, 4]) { p.cyl(0.02, 0.02, 0.18, 4, IRON, bay(i), Y - 0.1, 0.9); p.ball(0.13, LIT, bay(i), Y - 0.28, 0.9); }
  for (const x of [MID - 4.4, MID, MID + 4.4]) p.limb([x, Y + 0.2, D - 0.1], [x, Y + 0.34, D - 0.1], 0.025, 0.025, IRON, 4);
  f.block(MID, D - 0.12, ...FRONT, W - 0.2, Y + 0.3, Y + 0.34, 0.05, IRON);
  name(f, MID, Y + 0.36, D - 0.06);
}

/** The station's name in tubes: middle at x, bottom of the letters at y. */
function name(f, x, y, z) {
  const word = 'CENTRALSTATION', pitch = 0.67, w = 0.215, h = 0.2, from = x - (word.length * pitch - (pitch - 2 * w)) / 2, N = [0, 0, 1];
  [...word].forEach((c, i) => { for (const [x0, y0, x1, y1] of LETTERS[c]) {
    const l = Math.hypot((x1 - x0) * w, (y1 - y0) * h), ax = ((x1 - x0) * w) / l, ay = ((y1 - y0) * h) / l;
    const P = (a, b, s, q, r, d) => [from + i * pitch + a * w + (ax * q - ay * s) * r, y + b * h + (ay * q + ax * s) * r, z + d];
    const stroke = (hex, r, d, n) => f.quad(hex, P(x0, y0, -1, -1, r, d), P(x1, y1, -1, 1, r, d), P(x1, y1, 1, 1, r, d), P(x0, y0, 1, -1, r, d), n);
    stroke(NEON, 0.028, 0.02, N); stroke(GLOW, 0.07, 0, N); stroke(GLOW, 0.07, -0.02, [0, 0, -1]);
  } });
}

/** The glazed veranda in front of a wing: brown timber, one wide low arch of small panes to each bay, a lean-to roof of sheet. */
function veranda(f, x0, x1, side, drop, o) {
  const Z = -0.4, ring = rect(x0, x1, -4.1, Z), e = edges(ring)[2], n = 4, w = e.len / n, X = (i) => x0 + w * (i + 0.5);
  f.band(ring, -drop, 0.25, 0.06, PLINTH); f.walls(ring, 0.25, 4.3, VERANDA);
  const door = side > 0 ? 0 : -1; // the restaurant's, next to the middle
  for (let i = 0; i < n; i++) {
    const pane = { ...o, frame: VERANDA, fw: 0.1, out: 0.05, depth: 0.16, arch: 1.15, bars: [6, 4], lit: 1 };
    if (i === door) { f.door(X(i), Z, ...FRONT, 2.4, 1.6, { glass: VERANDA, door: true, panes: true, frame: VERANDA, fw: 0.1, bars: [1, 1] }); for (const s of [-1, 1]) f.window(X(i) + s * 1.25, Z, ...FRONT, 1.05, 0.6, 1.35, { ...pane, arch: false, bars: [1, 2] }); hood(f, X(i), Z, FRONT, 2.6, 1.6); continue; }
    f.window(X(i), Z, ...FRONT, 1.05, w - 0.55, 2.85, pane);
    for (let k = 0; k < 5; k++) f.fine.block(X(i) + (k - 2) * 0.58, Z, ...FRONT, 0.5, 0.36, 0.86, 0.04, VERANDA);
  }
  for (let i = 0; i <= n; i++) f.block(x0 + Math.min(Math.max(w * i, 0.12), e.len - 0.12), Z, ...FRONT, 0.24, 0.25, 4.2, 0.12, VERANDA);
  f.block((x0 + x1) / 2, Z, ...FRONT, e.len, 0.92, 1.02, 0.1, VERANDA); f.block((x0 + x1) / 2, Z, ...FRONT, e.len + 0.1, 4.2, 4.4, 0.3, LEAD);
  f.quad(LEAD, [x0 - 0.02, 4.4, Z + 0.3], [x1 + 0.02, 4.4, Z + 0.3], [x1 + 0.02, 4.95, -4.1], [x0 - 0.02, 4.95, -4.1], [0, 1, 0]);
  if (side < 0) for (const s of [-1, 1]) awning(f, [(x0 + x1) / 2 + s * w, Z + 0.12], FRONT, 2 * w - 0.25, 2.7, 4.1, 1.35, BLUE);
}

/** The low house to the east with its piers and round-headed windows, in a redder brick, under a flat roof. */
function east(p, f, drop, o) {
  const ring = rect(31.2, 66.6, -16.4, -7), [, end, front] = edges(ring), TOP = 6.2, n = 9;
  f.band(ring, -drop, 0.42, 0.08, PLINTH); f.walls(ring, 0.42, TOP, EAST); f.band(ring, TOP - 0.7, TOP - 0.58, 0.1, COURSE); f.band(ring, TOP - 0.12, TOP + 0.06, 0.16, DARK);
  f.quad(FELT, ...ring.map(([x, z]) => [x, TOP - 0.02, z]), [0, 1, 0]);
  for (const [e, k, skip] of [[front, n, 0], [end, 2, 0]]) {
    for (let i = 0; i < k; i++) {
      const t = 0.3 + ((e.len - 0.6) * (i + 0.5)) / k, [x, z] = at(e, t);
      if (e === front && i % 4 === 2) f.door(x, z, ...e.n, 2.5, 1.5, { glass: STEEL, door: true, panes: true, frame: STEEL, fw: 0.05, bars: [1, 1] }), f.window(x, z, ...e.n, 2.65, 1.7, 1.35, { ...o, arch: true, bars: [1, 0] });
      else f.window(x, z, ...e.n, 0.95, 1.7, 3.05, o);
      arch(f, e, t, 3.17, 1.75, 0.87, 0.3, COURSE, 0.05); hood(f, x, z, e.n, 3, 1.1);
    }
    for (let i = 0; i <= k; i++) { const [x, z] = at(e, 0.3 + ((e.len - 0.6) * i) / k); f.block(x, z, ...e.n, 0.6, 0.42, TOP - 0.7, 0.16, EAST); }
    corbels(f.fine, e, TOP - 0.7, EAST, { pitch: 0.4, w: 0.15, h: 0.26, d: 0.1 });
  }
}

/** The old train hall behind, a waiting hall today: low walls, a flat roof of felt in several fields, and on it the long light with glass to the north. */
function hall(p, f, drop, o) {
  const ring = rect(-43.3, 47.6, -45.9, -16.3), link = rect(-31.3, -27.2, -16.5, -7.7), [, right, , left] = edges(ring);
  for (const [r, y] of [[ring, 6], [link, 5.4]]) { f.band(r, -drop, 0.42, 0.08, PLINTH); f.walls(r, 0.42, y, PLAIN); f.band(r, y - 0.55, y - 0.45, 0.08, COURSE); f.band(r, y - 0.14, y + 0.05, 0.2, DARK); }
  f.quad(FELT, ...link.map(([x, z]) => [x, 5.38, z]), [0, 1, 0]);
  // The fields of the roof lie at slightly different heights: mid-grey towards the square, darker behind the light, ribbed sheet in the south-west corner.
  for (const [r, y, hex] of [[rect(-43.3, 47.6, -31, -16.3), 6.02, PALE], [rect(-43.3, 47.6, -45.9, -31), 6.02, FELT], [rect(33.6, 47.2, -31.4, -16.7), 6.4, PALE], [rect(-42.9, -29.4, -27.4, -16.7), 6.3, LEAD], [rect(-12, 33.6, -45.5, -35.6), 6.45, FELT]]) { f.walls(r, 6, y, DARK); f.quad(hex, ...r.map(([x, z]) => [x, y, z]), [0, 1, 0]); }
  for (const [x, z, y] of [[-20, -21.5, 6.02], [-9, -23.6, 6.02], [14, -22.4, 6.02], [24.5, -20.6, 6.02], [29, -20.6, 6.02], [37, -21.6, 6.4], [42, -20.4, 6.4], [-36, -38, 6.02], [-25, -39.5, 6.02], [2, -40, 6.45], [21, -41.5, 6.45]]) p.box(1.1, 0.4, 1.1, STEEL, x, y + 0.2, z);
  const x0 = -29, x1 = 33, z0 = -35, z1 = -27, m = (z0 + z1) / 2, light = rect(x0, x1, z0, z1);
  f.walls(light, 6, 8.6, DARK); f.row(edges(light)[2], 24, 7.5, 2.1, 0.85, { ...o, arch: false, bars: [2, 0], depth: 0.08, lit: 1 });
  f.hip(x0, x1, z0, z1, 8.6, 10.6, DARK, { over: 0.2, end: 0, wall: DARK });
  const pane = (z) => 8.64 + ((z - z0 + 0.2) * 2) / (m - z0 + 0.2), a = z0 + 0.2, b = m - 0.15; // 4 cm over the slope of that roof
  f.quad(C.cabGlass, [x0 + 0.3, pane(a), a], [x1 - 0.3, pane(a), a], [x1 - 0.3, pane(b), b], [x0 + 0.3, pane(b), b], [0, 1, -0.5]);
  for (const [e, n] of [[left, 8], [right, 6], [edges(link)[3], 3]]) f.row(e, n, 1, 1.6, e.len > 12 ? 4.1 : 3.4, { ...o, margin: e.len > 12 ? 1 : 0.6 });
  // Towards Nils Ericsonsplatsen a canopy of green copper runs along the whole end.
  const [x, z] = at(left, left.len / 2); f.block(x, z, ...left.n, left.len - 0.4, 5.15, 5.35, 1.3, GREEN);
}
