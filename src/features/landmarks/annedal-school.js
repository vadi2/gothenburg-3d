// Annedalsskolan, 1883 and 1899: a school of three floors like an H, red brick between upright strips of yellow-grey brick on a foot of rough stone,
// with a gable at each end of its two wings and a slanting bay with a door in each inner corner; and the smaller school house east of its yard.
// Off the city's base map (CC0): the plan and the heights of eaves, bays, gables and roofs. Off its aerial (CC0): the roofs, chimneys and vents.
// Off a photo of 2011 (docs/reference/annedal-crossing.md): the south half of the side to the yard with its gable and one of the bays.
// Guesses: the other three gables (as the one seen), the long outer sides of the wings, the west side, the shelter's walls, and the fronts of the smaller house.
import { paint } from '../../core/landmark-kit.js';
import { at, lid, rect } from './facade.js';
import { edge, plate } from './linne-row.js';
import { spread } from './haga-corners.js';
import { arch, base, field, on, teeth } from './two-bricks.js';

const brick = (h) => paint(h, 'brick'), flat = (h) => paint(h, 0);
const RED = brick('#a27268'), YELLOW = brick('#b1a285'), FOOT = paint('#6b625c', 'granite'), NICHE = brick('#9c6655'), CORNICE = flat('#6f5f50'), SASH = flat('#e9e7e1'), SILL = flat('#8c8379');
const SHEET = paint('#96564a', 'copper'), RIM = flat('#86493f'), VENT = flat('#4c4442'), DOOR = flat('#dedbd3'), SHELTER = paint('#8f9ba6', 'copper');
const UP = [0, 1, 0], SEA = 2; // y is the game's own height: metres above the sea, less 2
// Heights: top of the foot, the two cornices, eaves (lower on the west side), shoulders and top of the gables, ridge.
const Y = { foot: 23.1, first: 28.7, second: 33.2, eave: 36.3, west: 34.5, shoulder: 36.8, ridge: 38.6, top: 39.7 };
const BODY = { x0: -15.2, x1: 14.8, front: 7.37, back: -9.35 };
const WINGS = [{ x0: -25.4, x1: -15.2, side: -1 }, { x0: 14.8, x1: 24.8, side: 1 }], Z0 = -13.6, Z1 = 11.75; // both wings reach from Z0 to Z1
const OUT = 0.12; // how far the foot stands out: the same all round, or it gapes at the corners
const BAY = 33.35; // top of the bays
const LOW = [[-363.7, 1487.4], [-365.1, 1493.3], [-360.1, 1492.2], [-358.2, 1491.1], [-360, 1486.6]]; // the shelter west of the school, on the map

const AT = [-351.5, 1498.4], HEADING = 59.56, turn = (HEADING * Math.PI) / 180;
const local = ([x, z]) => { const a = x - AT[0], b = z - AT[1]; return [a * Math.cos(turn) - b * Math.sin(turn), a * Math.sin(turn) + b * Math.cos(turn)]; };
const shelter = LOW.map(local);

export default [
  { name: 'Annedalsskolan', at: AT, origin: AT, heading: HEADING, sea: SEA, gates: false, fine: true, solids: [rect(BODY.x0, BODY.x1, BODY.back, BODY.front), ...WINGS.map((w) => rect(w.x0, w.x1, Z0, Z1)), shelter], build: school },
  { name: 'Annedalsskolan, the house east of the yard', at: [-310.5, 1500.2], origin: [-310.5, 1500.2], heading: -31, sea: SEA, gates: false, fine: true, build: small },
];

function school(p, f) {
  const g = f.fine ?? f, low = Math.min(...[-25, 0, 25].flatMap((x) => [-13, 11].map((z) => p.ground(x, z)))) - 1, all = { p, f, g, low, foot: Y.foot, first: Y.first, second: Y.second };
  // The body, to the yard and to the west, with the bays in its corners.
  for (const s of [1, -1]) {
    const z = s > 0 ? BODY.front : BODY.back, e = s > 0 ? edge([BODY.x0, z], [BODY.x1, z]) : edge([BODY.x1, z], [BODY.x0, z]);
    const top = s > 0 ? Y.eave : Y.west;
    side(all, e, 3.35, e.len - 3.35, 4, top, s > 0);
    for (const t of [1.6, e.len - 1.6]) {
      if (s > 0) opening(all, e, t, Y.second + 0.45, 1.1, 1.75, { bars: [1, 2] }); // over each bay a small door on to its roof
      f.drain(e, t < 9 ? 3.2 : e.len - 3.2, BAY + 0.1, top, { out: 0.16 });
    }
  }
  for (const sx of [-1, 1]) for (const sz of [1, -1]) bay(all, sx, sz);
  for (const w of WINGS) {
    // A wall along z: on the wings' east sides it runs from the front to the back, on the west sides the other way.
    const along = (x, a, b, sx) => (sx > 0 ? edge([x, b], [x, a]) : edge([x, a], [x, b])), near = w.side < 0 ? w.x1 : w.x0;
    const out = along(w.side < 0 ? w.x0 : w.x1, Z0, Z1, w.side), inn = [along(near, BODY.front, Z1, -w.side), along(near, Z0, BODY.back, -w.side)];
    side(all, out, 1.8, out.len - 1.8, 4, Y.eave, false);
    for (const e of inn) { // the short walls beside the bays
      field(f, e, RED, 0, e.len, Y.foot, Y.eave); base(f, e, FOOT, low, Y.foot, OUT); cornices(all, e, Y.eave);
      opening(all, e, e.len / 2, Y.second + 0.75, 0.8, 1.4, { bars: [1, 1] });
    }
    { const e = along(near, BODY.back, -5.5, -w.side); field(f, e, RED, 0, e.len, Y.west - 0.2, Y.eave); } // above the body's lower eaves on the west side
    for (const z of [Z1, Z0]) gable(all, z > 0 ? edge([w.x0, z], [w.x1, z]) : edge([w.x1, z], [w.x0, z]), w.side * Math.sign(z));
    wingRoof(f, w);
  }
  // The body's roof runs on into the roofs of the wings.
  const x0 = -20.2, x1 = 19.8, zr = -0.7, fr = BODY.front + 0.45, bk = BODY.back - 0.45, r = Y.ridge;
  f.quad(SHEET, [x0, Y.eave, fr], [x1, Y.eave, fr], [x1, r, zr], [x0, r, zr], UP); f.quad(SHEET, [x0, Y.west, bk], [x1, Y.west, bk], [x1, r, zr], [x0, r, zr], UP);
  for (const [z, y] of [[fr, Y.eave], [bk, Y.west]]) { const n = Math.sign(z), a = BODY.x0, b = BODY.x1, w = z - n * 0.5; f.quad(RIM, [a, y - 0.2, z], [b, y - 0.2, z], [b, y + 0.02, z], [a, y + 0.02, z], [0, 0, n]); f.quad(RIM, [a, y - 0.2, z], [b, y - 0.2, z], [b, y - 0.2, w], [a, y - 0.2, w], [0, -1, 0]); }
  for (const x of [-7.5, 7]) f.chimney(x, -2.4, 36.5, 40.2, 1.5, 0.9, RED);
  for (const x of spread(-14, 14, 6)) { p.cyl(0.32, 0.32, 1, 10, VENT, x, r + 0.35, zr); p.cyl(0.4, 0.46, 0.14, 10, VENT, x, r + 0.9, zr); }
  // The shelter by the west side.
  const y = 26.8, floor = Math.min(...shelter.map((v) => p.ground(...v))) - 0.4;
  p.prism(shelter, floor, y - 0.3, RED, RED); p.prism(p.grow(shelter, 0.35), y - 0.3, y, SHELTER, SHELTER);
}

/** A window or door in white, with a flat (or, with `round`, a half round) arch of yellow brick. */
function opening({ f, g }, e, t, y, w, h, { round = false, sill = true, ...o } = {}) {
  const rise = round ? w / 2 : 0.2;
  f.window(...at(e, t), ...e.n, y, w, h, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, bars: [1, 2], arch: round || rise, lit: 0.35, depth: 0.2, ...o });
  arch(round ? f : g, e, t, y + h - rise, w + 0.08, rise + 0.02, round ? 0.42 : 0.3, YELLOW, 0.04);
  if (sill) g.block(...at(e, t), ...e.n, w + 0.24, y - 0.16, y - 0.02, 0.12, SILL);
}

/** The mouldings between the floors, and the frieze under the eaves. */
function cornices({ f, g, foot, first, second }, e, top) {
  const mid = at(e, e.len / 2);
  for (const y of [first, second]) { f.block(...mid, ...e.n, e.len, y - 0.1, y + 0.1, 0.16, CORNICE); teeth(g, e, YELLOW, 0, e.len, y - 0.28, y - 0.1, 0.09); }
  f.block(...mid, ...e.n, e.len, top - 0.22, top, 0.26, RED);
  if (top - second > 2) { teeth(g, e, YELLOW, 0, e.len, top - 0.46, top - 0.22, 0.16); f.block(...mid, ...e.n, e.len, top - 0.6, top - 0.46, 0.07, YELLOW); } // no room for it on the west side
  f.block(...mid, ...e.n, e.len, foot - 0.18, foot, 0.14, SILL);
}

/** An upright strip: solid with toothed edges on the ground floor, above it two bands with a line of red between them. */
function strip({ f, g, foot, first, second }, e, t, w, top) {
  f.block(...at(e, t), ...e.n, w, foot, first - 0.1, 0.07, YELLOW);
  for (let y = foot + 0.1, i = 0; y < first - 0.6; y += 0.4, i++) if (i % 2) g.block(...at(e, t), ...e.n, w + 0.36, y, y + 0.4, 0.06, YELLOW);
  for (const [a, b] of [[first + 0.1, second - 0.1], [second + 0.1, top - 0.5]]) {
    for (const s of [-1, 1]) f.block(...at(e, t + s * (w / 4 + 0.07)), ...e.n, w / 2 - 0.14, a, b, 0.07, YELLOW);
    g.block(...at(e, t), ...e.n, 0.3, b - 0.55, b, 0.06, YELLOW); g.block(...at(e, t), ...e.n, 0.3, a, a + 0.3, 0.06, YELLOW);
  }
}

/** A long side: `n` bays between t0 and t1, each with one large round-arched window and two pairs above it. */
function side(all, e, t0, t1, n, top, clock) {
  const { p, f, g, low, foot, first, second } = all, s = (t1 - t0) / n;
  // Strips at the ends and between, the large window, a window of a pair and its distance from the middle: less in narrow bays.
  const [END, MID, BIG, W, U] = s > 5.35 ? [1.1, 1.6, 2.1, 1.3, 0.9] : s > 4.5 ? [0.8, 1.2, 2.1, 1.2, 0.75] : [0.8, 1.2, 1.6, 1, 0.7];
  base(f, e, FOOT, low, foot, OUT); field(f, e, RED, 0, e.len, foot, top); cornices(all, e, top);
  for (let k = 0; k <= n; k++) { const end = k === 0 || k === n, w = end ? END : MID; strip(all, e, t0 + s * k + (k === 0 ? END / 2 : k === n ? -END / 2 : 0), w, top); }
  if (clock) { const P = on(e), c = t0 + s, y = first - 1.05; for (const [r, d, hex] of [[0.4, 0.13, CORNICE], [0.33, 0.14, SASH]]) for (let i = 0; i < 16; i++) { const q = (k) => P(c + Math.cos((k * Math.PI) / 8) * r, y + Math.sin((k * Math.PI) / 8) * r, d); f.tri(hex, P(c, y, d), q(i), q(i + 1), [e.n[0], 0, e.n[1]]); } g.block(...at(e, c), ...e.n, 0.04, y, y + 0.24, 0.16, VENT); }
  for (let k = 0; k < n; k++) {
    const c = t0 + s * (k + 0.5), high = top - second > 2.9;
    opening(all, e, c, foot + 0.65, BIG, 3.3, { round: true, bars: [2, 2] });
    for (const u of [-U, U]) { opening(all, e, c + u, first + 0.55, W, 2.4); opening(all, e, c + u, second + (high ? 0.3 : 0.2), W, high ? 2.3 : 0.62, { bars: [1, high ? 2 : 0] }); }
    const y = foot - 1.25; if (y > p.ground(...at(e, c, 0.4)) + 0.15) for (const u of [-0.8, 0.8]) f.window(...at(e, c + u, OUT), ...e.n, y, 1, 0.75, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, bars: [1, 0], lit: 0.2, depth: 0.12 });
  }
}

/** The slanting bay in an inner corner: door with stone steps below, a window above it, a flat roof. */
function bay(all, sx, sz) {
  const { p, f, g, low } = all, X = (v) => (sx < 0 ? v : -v - 0.4), W = sz > 0 ? BODY.front : BODY.back, Z = (v) => W + sz * (v - 7.37), top = BAY;
  const pts = [[-15.2, 10.4], [-14.3, 10.4], [-11.9, 8.12], [-11.9, 7.37]].map(([x, z]) => [X(x), Z(z)]); if (sx * sz > 0) pts.reverse(); // left to right as seen from outside
  const back = [X(-15.2), W];
  for (let i = 0; i < 3; i++) { const e = edge(pts[i], pts[i + 1]); base(f, e, FOOT, low, Y.foot, OUT); field(f, e, RED, 0, e.len, Y.foot, top); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, top - 0.2, top + 0.15, 0.2, CORNICE); teeth(g, e, YELLOW, 0, e.len, top - 0.45, top - 0.2, 0.12); f.block(...at(e, e.len / 2), ...e.n, e.len, Y.first - 0.1, Y.first + 0.1, 0.16, CORNICE); }
  f.tri(SHEET, [back[0], top + 0.1, back[1]], [pts[1][0], top + 0.1, pts[1][1]], [pts[2][0], top + 0.1, pts[2][1]], UP);
  for (const [a, b] of [[0, 1], [2, 3]]) f.tri(SHEET, [back[0], top + 0.1, back[1]], [pts[a][0], top + 0.1, pts[a][1]], [pts[b][0], top + 0.1, pts[b][1]], UP);
  const e = edge(pts[1], pts[2]), c = e.len / 2, y = Y.foot + 0.1;
  for (const s of [0.3, e.len - 0.3]) f.block(...at(e, s), ...e.n, 0.6, Y.foot, top - 0.45, 0.06, YELLOW);
  f.window(...at(e, c), ...e.n, y, 1.6, 3.3, { frame: SASH, glass: DOOR, bar: DOOR, fw: 0.08, out: 0.03, bars: [1, 1], arch: true, door: true, panes: true, depth: 0.25 });
  arch(f, e, c, y + 2.5, 1.76, 0.88, 0.4, YELLOW, 0.05); opening(all, e, c, Y.first + 0.6, 1.4, 2.5);
  p.steps(...at(e, c, 0.05), ...e.n, 2.6, y, 1.3);
}

/** The end of a wing: yellow piers at the corners, a row of round ornaments, blind panels, and a low gable with a square top. `m` = 1 or -1: which half has the window. */
function gable(all, e, m) {
  const { f, g, low, p } = all, L = e.len, P = on(e), N = [e.n[0], 0, e.n[1]], mid = L / 2, T = (t) => (m < 0 ? t : L - t);
  base(f, e, FOOT, low, Y.foot, OUT); field(f, e, RED, 0, L, Y.foot, Y.shoulder); cornices(all, e, Y.second + 3.6);
  for (const t of [1, L - 1]) strip(all, e, t, 2, Y.shoulder);
  for (const u of [-1.6, 1.6]) { const y = Y.foot - 1.25; if (y > p.ground(...at(e, mid + u, 0.4)) + 0.15) f.window(...at(e, mid + u, OUT), ...e.n, y, 1, 0.75, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, bars: [1, 0], lit: 0.2, depth: 0.12 }); }
  // Ground floor: five round ornaments in a band of yellow.
  f.block(...at(e, mid), ...e.n, L - 4, Y.first - 1.7, Y.first - 0.3, 0.05, YELLOW);
  for (const t of spread(2, L - 2, 5)) { g.block(...at(e, t), ...e.n, 0.86, Y.first - 1.43, Y.first - 0.57, 0.07, RED); plate(g, P, N, t, Y.first - 1, 0.3, 0.3, 0.1, YELLOW); plate(g, P, N, t, Y.first - 1, 0.2, 0.2, 0.11, RED); }
  // First floor: three blind panels, the middle one the widest.
  for (const [t, w] of [[mid - 2.2, 1.3], [mid, 2.5], [mid + 2.2, 1.3]]) {
    const a = Y.first + 0.55, b = Y.second - 0.65, l = 0.09;
    for (const y of [a, b]) g.block(...at(e, t), ...e.n, w, y - l / 2, y + l / 2, 0.05, YELLOW);
    for (const s of [-1, 1]) g.block(...at(e, t + s * (w / 2)), ...e.n, l, a, b, 0.05, YELLOW);
  }
  // Second floor: one broad window on one side, two narrow blind niches on the other.
  opening(all, e, T(mid + 1.3), Y.second + 0.35, 1.75, 2.1, { bars: [2, 2] });
  for (const u of [-1.05, -2.05]) { field(g, e, NICHE, T(mid + u) - 0.27, T(mid + u) + 0.27, Y.second + 0.3, Y.second + 2.3, 0.015); arch(g, e, T(mid + u), Y.second + 2.3, 0.54, 0.12, 0.2, YELLOW, 0.05); }
  // The gable itself: a wall that stands above the roof, with stepped courses along its edge.
  const line = [[0, Y.shoulder], [1.7, Y.shoulder], [mid - 0.95, Y.ridge + 0.1], [mid - 0.95, Y.top], [mid + 0.95, Y.top], [mid + 0.95, Y.ridge + 0.1], [L - 1.7, Y.shoulder], [L, Y.shoulder]], D = 0.45;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, y0] = line[i], [b, y1] = line[i + 1], under = Y.second + 2.6;
    if (b > a) { f.quad(RED, P(a, Y.shoulder, 0), P(b, Y.shoulder, 0), P(b, y1, 0), P(a, y0, 0), N); f.quad(RED, P(a, under, -D), P(b, under, -D), P(b, y1, -D), P(a, y0, -D), [-N[0], 0, -N[2]]); f.quad(RIM, P(a, y0 + 0.08, 0.3), P(b, y1 + 0.08, 0.3), P(b, y1 + 0.08, -D - 0.1), P(a, y0 + 0.08, -D - 0.1), UP); f.quad(RIM, P(a, y0 - 0.1, 0.3), P(b, y1 - 0.1, 0.3), P(b, y1 + 0.08, 0.3), P(a, y0 + 0.08, 0.3), N); f.quad(RIM, P(a, y0 - 0.1, 0.3), P(b, y1 - 0.1, 0.3), P(b, y1 - 0.1, 0), P(a, y0 - 0.1, 0), [0, -1, 0]); }
    else { const s = i < 3 ? -1 : 1; f.quad(RED, P(a, Math.min(y0, y1), 0), P(a, Math.max(y0, y1), 0), P(a, Math.max(y0, y1), -D), P(a, Math.min(y0, y1), -D), [s * e.n[1], 0, -s * e.n[0]]); }
  }
  const n = 7; // the courses climb in steps
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = 0.95 + ((mid - 1.7 - 0.95) * (i + 0.5)) / n, y = Y.ridge + 0.1 - ((Y.ridge + 0.1 - Y.shoulder) * (i + 0.5)) / n; f.block(...at(e, mid + s * u), ...e.n, (mid - 2.65) / n + 0.02, y - 0.75, y - 0.2, 0.07, YELLOW); g.block(...at(e, mid + s * u), ...e.n, 0.2, y - 0.42, y - 0.2, 0.18, RED); }
  f.block(...at(e, mid), ...e.n, 1.9, Y.ridge + 0.05, Y.top - 0.1, 0.05, YELLOW); f.block(...at(e, mid), ...e.n, 1.3, Y.ridge + 0.2, Y.top - 0.22, 0.07, RED); plate(f, P, N, mid, (Y.ridge + Y.top) / 2 + 0.05, 0.34, 0.34, 0.1, YELLOW); plate(f, P, N, mid, (Y.ridge + Y.top) / 2 + 0.05, 0.2, 0.2, 0.12, RED);
  for (const t of [0.85, L - 0.85]) { // small gabled caps on the piers
    const w = 0.95, y = Y.shoulder + 0.08, a = t - 0.85, b = t + 0.85, under = Y.eave - 0.4;
    f.quad(RED, P(a, under, -1.2), P(b, under, -1.2), P(b, y, -1.2), P(a, y, -1.2), [-N[0], 0, -N[2]]); // the pier behind the wall, down into the roof
    for (const [u, k] of [[a, -1], [b, 1]]) f.quad(RED, P(u, under, 0), P(u, under, -1.2), P(u, y, -1.2), P(u, y, 0), [k * N[2], 0, -k * N[0]]);
    for (const [d, dir] of [[0.32, N], [-1.2, [-N[0], 0, -N[2]]]]) f.tri(RED, P(t - w, y, d), P(t + w, y, d), P(t, y + 0.75, d), dir);
    for (const k of [-1, 1]) f.quad(SHEET, P(t + k * (w + 0.1), y - 0.03, 0.4), P(t, y + 0.8, 0.4), P(t, y + 0.8, -1.25), P(t + k * (w + 0.1), y - 0.03, -1.25), UP);
  }
}
function wingRoof(f, w) {
  const c = (w.x0 + w.x1) / 2, z0 = Z0 + 0.4, z1 = Z1 - 0.4, over = 0.4, h = (w.x1 - w.x0) / 2, y = Y.eave - (over * (Y.ridge - Y.eave)) / h;
  for (const s of [-1, 1]) {
    const x = c + s * (h + over);
    f.quad(SHEET, [x, y, z0], [x, y, z1], [c, Y.ridge, z1], [c, Y.ridge, z0], UP);
    f.quad(RIM, [x, y - 0.2, z0], [x, y - 0.2, z1], [x, y + 0.02, z1], [x, y + 0.02, z0], [s, 0, 0]); f.quad(RIM, [x, y - 0.2, z0], [x, y - 0.2, z1], [x - s * over, y - 0.2, z1], [x - s * over, y - 0.2, z0], [0, -1, 0]);
  }
}

/** The house east of the yard: the same brick, three floors, hipped roofs over a long part and a wing at its south-east end. */
function small(p, f) {
  const g = f.fine ?? f, t = (-31 * Math.PI) / 180, to = ([x, z]) => { const a = x + 310.5, b = z - 1500.2; return [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]; };
  const ring = [[-325.4, 1497.1], [-308, 1507.8], [-309, 1509.9], [-301.3, 1514.3], [-295.9, 1504.5], [-295.7, 1502.3], [-296.6, 1499.6], [-318.9, 1486.2]].map(to);
  const low = Math.min(...ring.map((v) => p.ground(...v))) - 1, all = { p, f, g, low, foot: 22.35, first: 27, second: 30.9 }, top = 34.7;
  ring.forEach((a, i) => {
    const e = edge(a, ring[(i + 1) % ring.length]);
    if (e.len > 8) { side(all, e, 0.3, e.len - 0.3, Math.round(e.len / 5.6), top, false); return; }
    base(f, e, FOOT, low, all.foot, OUT); field(f, e, RED, 0, e.len, all.foot, top); cornices(all, e, top);
  });
  // The corner at the east is cut off: neither roof may reach over it, and a flat piece closes what they leave open.
  lid(f, ring, [0, 0], top + 0.03, SHEET);
  f.hip(-14.8, 13, -8.1, 5.6, top, top + 2.9, SHEET, { over: 0 }); f.hip(5.9, 15.4, -5.4, 7.8, top - 0.02, top + 2.6, SHEET, { over: 0 });
  for (const x of [-9.5, -4.5, 1.5, 5]) f.chimney(x, -3, top + 1.2, top + 4.6, x < -3 ? 1.6 : 1, 0.9, RED);
}
