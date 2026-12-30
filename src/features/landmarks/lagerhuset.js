// Lagerhuset, the old bonded warehouse at Heurlins Plats (1917-1920, Karl Samuelsson; the two upper floors rebuilt in 2002, new entrances in 2012).
// The city's property company names the years, the architect and the three storeys. Sizes are read off its two photographs, one straight at the south-east
// gable and one of the whole house from the south, and off the city's air photo; the map gives the outline and the eave.
// Guesses: the wall to the water (the rhythm of the front, windows only) and the north-west gable (the other one without its portal and its name).
import { paint } from '../../core/landmark-kit.js';
import { DOWN, UP, board, field, ledge, range } from './boards.js';
import { LIT, UNLIT, edges, rect } from './facade.js';
import { capitals } from './stroke-letters.js';
import { shrub } from './planters.js';

const plaster = (h) => paint(h, 'ochre'), flat = (h) => paint(h, 0), wood = (h) => paint(h, 'wood');
const WALL = plaster('#dcc79a'), MOULD = plaster('#e2d0a8'), STONE = paint('#a8a196', 'step'), CAST = paint('#b9b5aa', 'smooth'), SHEET = paint('#8c4d45', 'copper'), GREY = flat('#6c6e74');
const TILE = paint('#ad6240', 'tile'), SASH = flat('#6b2a26'), OCHRE = wood('#b58a45'), DARK = wood('#4d2a24'), INK = flat('#9b8e9b'), GREEN = flat('#47705c'), PALE = flat('#dcd9cc'), BOARDS = wood('#8f8b82'), BENCH = wood('#6d5138'), STEEL = flat('#8d9294'), SOIL = flat('#5c6b3c');

const L = 68, W = 21.15, MID = W / 2; // z = 0 is the front to Heurlins Plats, z = -W the water; heights are metres over the sea less two
const COURSE = 4.67, HEAD = 11.9, CORNICE = 12.12, EAVE = 12.86, KINK = 16.5, RIDGE = 19.65, IN = 4.9; // the roof bends IN metres from the wall
const AXES = range(13).map((k) => 7.57 + 4.413 * k), TERRACE = 1.25, TOWER = AXES[9];
/** Height of the roof `d` metres in from either long wall. */
const roofAt = (d) => (d < IN ? EAVE + ((KINK - EAVE) * d) / IN : KINK + ((RIDGE - KINK) * (d - IN)) / (MID - IN));

export default [{
  name: 'Lagerhuset', at: [-783, 562.5], origin: [-812.3, 542.4], heading: -51.75, sea: 2, door: [AXES[10], 4.6], fine: true, build,
  solids: [rect(0.6, 54, 0, 4.4), rect(54, 65.5, 0, 2.3), rect(L, L + 1.1, -MID + 0.95, -MID + 2.3), rect(L, L + 1.1, -MID - 2.3, -MID - 0.95)],
}];

function build(p, f, drop, ground) {
  const front = board([0, 0], [1, 0], [0, 1]), water = board([L, -W], [-1, 0], [0, -1]), gable = board([L, 0], [0, -1], [1, 0]), north = board([0, -W], [0, 1], [-1, 0]), all = rect(0, L, -W, 0);
  long(f, front, drop, true); long(f, water, drop, false);
  short(f, gable, drop, true); short(f, north, drop, false);
  f.band(all, -drop, 0.35, 0.05, STONE); f.band(all, COURSE, COURSE + 0.3, 0.14, MOULD); f.band(all, COURSE + 0.3, COURSE + 0.38, 0.2, GREY);
  f.band(all, CORNICE, 12.45, 0.14, MOULD); f.band(all, 12.45, EAVE - 0.08, 0.3, MOULD); f.band(all, EAVE - 0.08, EAVE, 0.34, GREY);
  for (const x of [17.7, 48.8]) f.drain(edges(all)[2], L - x, TERRACE, EAVE - 0.4, { out: 0.32 });
  roof(p, f); tower(p, f); portal(p, f, gable, ground); terrace(p, f, drop, ground);
}

/** A wall with sunk panels [from, to] between flat lesenes, up to the frieze under the cornice. */
function panelled(f, P, len, y0, panels) {
  let t = 0;
  for (const [a, b] of [...panels, [len, len]]) {
    field(f, P, WALL, t, a, y0, HEAD); t = b;
    if (a === b) break;
    field(f, P, WALL, a, b, y0, HEAD, -SUNK); f.quad(WALL, P(a, HEAD, 0), P(b, HEAD, 0), P(b, HEAD, -SUNK), P(a, HEAD, -SUNK), DOWN);
    for (const [q, s] of [[a, 1], [b, -1]]) f.quad(WALL, P(q, y0, 0), P(q, HEAD, 0), P(q, HEAD, -SUNK), P(q, y0, -SUNK), P.u.map((v) => v * s));
  }
  field(f, P, WALL, 0, len, HEAD, CORNICE);
}
const SUNK = 0.1;

/** A window with thin red sashes; `cross` = [fields across, fields up], each with a St Andrew's cross of bars. */
function sash(f, P, t, y, w, h, d, { cross, ...o } = {}) {
  const [x, , z] = P(t, 0, d), arch = o.arch === true ? w / 2 : o.arch ?? 0, depth = 0.16;
  f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, depth, bars: cross ? [cross[0] - 1, cross[1] - 1 + (arch ? 1 : 0)] : [2, 2], lit: 0.4, ...o });
  if (!cross) return;
  const [n, m] = cross, a = w / n, b = (h - arch) / m;
  for (const i of range(n)) for (const j of range(m)) for (const s of [1, -1]) {
    const c = t - w / 2 + (i + 0.5) * a, v = y + (j + 0.5) * b, r = 0.018 / Math.hypot(a, b), q = (g, k) => P(c + (g * s * a) / 2 - k * b * r, v + (g * b) / 2 + k * s * a * r, d - depth + 0.045);
    f.fine.quad(SASH, q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), P.n);
  }
}
/** An oval window with one cross of bars, flat on the wall. */
function oval(f, P, t, y, a, b) {
  const n = 16, q = (i, k, d) => P(t + Math.cos((i / n) * Math.PI * 2) * (a + k), y + Math.sin((i / n) * Math.PI * 2) * (b + k), d);
  for (const i of range(n)) { f.tri(UNLIT, P(t, y, 0.012), q(i, 0, 0.012), q(i + 1, 0, 0.012), P.n); f.quad(SASH, q(i, -0.02, 0.05), q(i + 1, -0.02, 0.05), q(i + 1, 0.09, 0.05), q(i, 0.09, 0.05), P.n); f.quad(SASH, q(i, 0.09, 0), q(i + 1, 0.09, 0), q(i + 1, 0.09, 0.05), q(i, 0.09, 0.05), [q(i + 0.5, 1, 0)[0] - P(t, y, 0)[0], q(i + 0.5, 1, 0)[1] - y, q(i + 0.5, 1, 0)[2] - P(t, y, 0)[2]]); }
  for (const i of [2, 6]) { const u = 0.03; f.quad(SASH, q(i - 0.12, 0, 0.035), q(i + 0.12, 0, 0.035), q(i + 7.88, 0, 0.035), q(i + 8.12, 0, 0.035), P.n); field(f, P, SASH, i === 2 ? t - u : t - a, i === 2 ? t + u : t + a, i === 2 ? y - b : y - u, i === 2 ? y + b : y + u, 0.032); }
}
/** Two or three narrow windows over one sill on brackets. */
function group(f, P, t, n, y, d, gap = 1.21, w = 0.74) {
  for (const i of range(n)) sash(f, P, t + (i - (n - 1) / 2) * gap, y, w, 1.55, d, { cross: [1, 2] });
  const h = ((n - 1) * gap + w) / 2 + 0.18;
  ledge(f, P, MOULD, t - h, t + h, y - 0.2, y - 0.06, d + 0.16, d); for (const s of [-1, 1]) ledge(f, P, MOULD, t + s * (h - 0.2) - 0.14, t + s * (h - 0.2) + 0.14, y - 0.32, y - 0.2, d + 0.1, d);
}

function long(f, P, drop, street) {
  panelled(f, P, L, -drop, AXES.map((x) => [x - 1.67, x + 1.67]).map(([a, b]) => (street ? [a, b] : [L - b, L - a])).sort((a, b) => a[0] - b[0]));
  AXES.forEach((x, k) => {
    const t = street ? x : L - x, D = -SUNK;
    group(f, P, t, 2, 9.5, D);
    if (k > 2 && k < 10) for (const s of [-0.6, 0.6]) sash(f, P, t + s, 5.7, 0.8, 2.05, D, { cross: [1, 2], arch: true }); else sash(f, P, t, 5.78, 1.3, 1.86, D, { cross: [2, 2] });
    if (street && (k === 2 || k === 10)) { // the two ways in, one with a surround of stone
      const [dx, , dz] = P(t, 0, D);
      f.window(dx, dz, P.n[0], P.n[2], TERRACE + 0.02, 2.2, 2.75, { frame: k === 2 ? STONE : SASH, fw: k === 2 ? 0.24 : 0.08, out: k === 2 ? 0.16 : 0.03, depth: 0.3, arch: 0.95, glass: DARK, bar: DARK, door: true, panes: true, bars: [1, 2] });
    } else if (street && k > 3 && k < 8) sash(f, P, t, TERRACE + 0.1, 2.2, 2.65, D, { arch: 0.95, bars: [3, 3], lit: 0.75, shop: false }); // down to the terrace
    else sash(f, P, t, 1.9, k === 12 ? 1.4 : 2.2, 2.05, D, { arch: k === 12 ? 0.65 : 0.95, bars: k === 12 ? [2, 2] : [3, 2] });
  });
  if (street) for (const [word, y] of [['LAGER', 8.45], ['HUSET', 7.4]]) capitals(f, (u, v, d) => P(64.75 + u, y + v, d), word, 0.142, 0.012, INK, 1.8);
}

function short(f, P, drop, portal) {
  const M = MID, D = -SUNK, FIVE = [-8.4, -4.2, 0, 4.2, 8.4];
  panelled(f, P, W, -drop, [-4.2, 0, 4.2].map((c) => [M + c - 1.52, M + c + 1.52]));
  for (const c of [-8.4, 8.4]) oval(f, P, M + c, 10.3, 0.72, 0.85);
  for (const c of [-4.2, 0, 4.2]) group(f, P, M + c, c ? 2 : 3, 9.5, D, 1.15);
  for (const c of FIVE) {
    const d = Math.abs(c) > 5 ? 0 : D;
    sash(f, P, M + c, 5.78, 1.3, 1.86, d, { cross: [2, 2] });
    if (c || !portal) sash(f, P, M + c, 1.75, 1.9, 2, d, { arch: 0.75, bars: [3, 2] });
  }
  // The gable over the cornice, its name and the moulding that follows the roof.
  f.quad(WALL, P(0, EAVE), P(W, EAVE), P(W - IN, KINK), P(IN, KINK), P.n); f.tri(WALL, P(IN, KINK), P(W - IN, KINK), P(M, RIDGE), P.n);
  for (const c of [-4.2, 0, 4.2]) sash(f, P, M + c, 12.95, 1.3, 1.82, 0, { cross: [2, 2] });
  sash(f, P, M, 16.6, 2, 1, 0, { arch: true, bars: [3, 1] });
  if (portal) capitals(f, (u, v, d) => P(M + u, 15.28 + v, d), 'LAGERHUSET', 0.1333, 0.012, INK, 1.8);
  const LINE = [[-0.45, roofAt(-0.45)], [IN, KINK], [M, RIDGE], [W - IN, KINK], [W + 0.45, roofAt(-0.45)]];
  const rake = (lo, hi, out, hex) => LINE.slice(1).forEach(([t1, y1], i) => {
    const [t0, y0] = LINE[i];
    f.quad(hex, P(t0, y0 + lo, out), P(t1, y1 + lo, out), P(t1, y1 + hi, out), P(t0, y0 + hi, out), P.n);
    f.quad(hex, P(t0, y0 + lo, 0), P(t1, y1 + lo, 0), P(t1, y1 + lo, out), P(t0, y0 + lo, out), DOWN); f.quad(hex, P(t0, y0 + hi, -0.3), P(t1, y1 + hi, -0.3), P(t1, y1 + hi, out), P(t0, y0 + hi, out), UP);
  });
  rake(-0.42, -0.18, 0.1, MOULD); rake(-0.18, 0.16, 0.2, SHEET);
  // A pier on the point of the gable, under a red cap with a ball.
  ledge(f, P, WALL, M - 0.36, M + 0.36, 18.2, 20.65, 0.34, -0.45); f.back(...onPlane(P(M, 0, -0.45)), P.n[0], P.n[2], 0.72, 19.4, 20.65, WALL);
  for (const [y, r, o] of [[18.05, 0.32, 0.26], [17.9, 0.26, 0.16]]) ledge(f, P, MOULD, M - r, M + r, y, y + 0.17, o);
  for (const [y, h, r] of [[20.5, 0.16, 0.46], [20.66, 0.2, 0.4], [20.86, 0.16, 0.5]]) { const [x, , z] = P(M, 0, -0.05); p0(f, x, z, r, y, h, SHEET); }
  const [x, , z] = P(M, 0, -0.05); f.walls(hexagon(x, z, 0.03), 21, 22.2, SHEET); for (const [y, r, q] of [[21.02, 0.08, 0.17], [21.16, 0.17, 0.17], [21.3, 0.17, 0.06]]) f.slope(hexagon(x, z, r), hexagon(x, z, q), y, y + 0.14, SHEET);
}
const onPlane = ([x, , z]) => [x, z], ngon = (n, x, z, r, turn = 0) => range(n).map((i) => { const a = ((i + turn) / n) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), hexagon = (x, z, r) => ngon(6, x, z, r);
const p0 = (f, x, z, r, y, h, hex) => { const q = rect(x - r, x + r, z - r, z + r); f.walls(q, y, y + h, hex); f.quad(hex, ...q.map(([a, c]) => [a, y + h, c]), UP); f.quad(hex, ...q.map(([a, c]) => [a, y, c]), DOWN); };

function roof(p, f) {
  const at = (s, x, y, d) => [x, y, s > 0 ? -d : d - W], lift = 0.06; // s = 1 the side to the street, -1 to the water
  for (const s of [1, -1]) {
    const N = [0, 0, s], up = [0, 1, s * 0.6], slope = (hex, x0, x1, d0, d1, o) => f.quad(hex, at(s, x0, roofAt(d0) + o, d0), at(s, x1, roofAt(d0) + o, d0), at(s, x1, roofAt(d1) + o, d1), at(s, x0, roofAt(d1) + o, d1), up);
    slope(TILE, -0.1, L + 0.1, -0.45, IN, lift); slope(TILE, -0.1, L + 0.1, IN, MID, lift);
    const y = roofAt(-0.45); f.quad(SHEET, at(s, -0.1, y - 0.12, -0.45), at(s, L + 0.1, y - 0.12, -0.45), at(s, L + 0.1, y + 0.08, -0.45), at(s, -0.1, y + 0.08, -0.45), N); f.quad(SHEET, at(s, -0.1, y - 0.12, -0.45), at(s, L + 0.1, y - 0.12, -0.45), at(s, L + 0.1, y - 0.12, 0), at(s, -0.1, y - 0.12, 0), DOWN);
    const light = (x, d, w = 0.85) => { slope(STEEL, x - w / 2, x + w / 2, d, d + 1.25, lift + 0.07); slope(Math.round(x * 7) % 3 ? UNLIT : LIT, x - w / 2 + 0.07, x + w / 2 - 0.07, d + 0.07, d + 1.18, lift + 0.085); for (const q of [-1, 1]) f.quad(STEEL, at(s, x + (q * w) / 2, roofAt(d), d), at(s, x + (q * w) / 2, roofAt(d) + 0.13, d), at(s, x + (q * w) / 2, roofAt(d + 1.25) + 0.13, d + 1.25), at(s, x + (q * w) / 2, roofAt(d + 1.25), d + 1.25), [q, 0, 0]); f.quad(STEEL, at(s, x - w / 2, roofAt(d), d), at(s, x + w / 2, roofAt(d), d), at(s, x + w / 2, roofAt(d) + 0.13, d), at(s, x - w / 2, roofAt(d) + 0.13, d), N); };
    /** A dormer under a curved sheet that runs level back into the roof; its face stands `d` metres in. */
    const dormer = (x, w, d, spring, rise, back) => {
      const n = 8, y0 = roofAt(d), arc = (i, o = 0) => { const a = (Math.PI * i) / n; return [x - Math.cos(a) * (w / 2 + o), spring + Math.sin(a) * (rise + o)]; }, C = (i, q, o) => at(s, ...arc(i, o), q);
      f.quad(SHEET, at(s, x - w / 2, y0, d), at(s, x + w / 2, y0, d), at(s, x + w / 2, spring, d), at(s, x - w / 2, spring, d), N);
      for (const i of range(n)) { const m = (Math.PI * (i + 0.5)) / n; f.tri(SHEET, at(s, x, spring, d), C(i, d), C(i + 1, d), N); f.quad(SHEET, C(i, d - 0.14, 0.07), C(i + 1, d - 0.14, 0.07), C(i + 1, back, 0.07), C(i, back, 0.07), [-Math.cos(m) * rise, Math.sin(m) * (w / 2), 0]); f.quad(SHEET, C(i, d - 0.14, 0.07), C(i + 1, d - 0.14, 0.07), C(i + 1, d - 0.14, -0.05), C(i, d - 0.14, -0.05), N); f.quad(SHEET, C(i, d - 0.14, -0.05), C(i + 1, d - 0.14, -0.05), C(i + 1, d, -0.05), C(i, d, -0.05), [Math.cos(m), -Math.sin(m), 0]); }
      for (const q of [-1, 1]) f.quad(SHEET, at(s, x + (q * w) / 2, y0 - 0.1, d), at(s, x + (q * w) / 2, spring + 0.05, d), at(s, x + (q * w) / 2, spring + 0.05, back), at(s, x + (q * w) / 2, y0 - 0.1, back), [q, 0, 0]);
      return board(onPlane(at(s, x, 0, d)), [s, 0], [0, s]);
    };
    const low = (k) => (s > 0 ? k > 0 && k % 2 === 0 : k % 2 === 1), high = (k) => (s > 0 ? k % 2 === 1 && k !== 9 : k > 0 && k % 2 === 0);
    AXES.forEach((x, k) => {
      if (low(k)) sash(f, dormer(x, 1.7, 0.8, 15.85, 0.85, 5.9), 0, 13.75, 1, 2.45, 0, { arch: true, cross: [1, 2] });
      if (high(k)) { const P = dormer(x, 2, IN, 17.75, 0.35, 8.2); for (const q of [-0.44, 0.44]) sash(f, P, q, 16.75, 0.74, 0.98, 0, { bars: [0, 0] }); }
      if (!low(k) && (s < 0 || k)) for (const q of [-0.5, 0.5]) light(x + q, 1.1);
      if (low(k) && !(s > 0 && (k === 8 || k === 10))) for (const q of [-0.5, 0.5]) light(x + q, 6.3);
    });
    if (s > 0) { const P = dormer(AXES[0], 1.15, 0.7, 15.6, 0.58, 3); sash(f, P, 0, 13.7, 0.74, 2.1, 0, { arch: true, cross: [1, 2] }); }
  }
  // The sheet-clad box at the north-west end, the ridge and the chimneys.
  p.prism(rect(5.2, 10, -8.6, -1.7), 13.8, 17.75, SHEET, SHEET); f.band(rect(5.2, 10, -8.6, -1.7), 17.6, 17.85, 0.14, SHEET); p.prism(rect(5.06, 10.14, -8.74, -1.56), 17.85, 17.89, paint('#ad8577', 'copper'));
  p.block(0.3, L - 0.3, RIDGE - 0.02, RIDGE + 0.16, -MID - 0.2, -MID + 0.2, STEEL);
  for (const x of [15.6, 27.8, 39.8, 51.8]) { const q = rect(x - 0.65, x + 0.65, -MID - 1.35, -MID - 0.35); p.prism(q, RIDGE - 0.9, RIDGE + 1.35, SHEET); f.band(q, RIDGE + 1.15, RIDGE + 1.4, 0.12, SHEET); }
  for (const x of [12, 24, 57.5]) p.cyl(0.13, 0.13, 0.9, 8, SHEET, x, roofAt(8.6) + 0.4, -8.6);
}

/** The eight-sided stair tower: plastered, under a flared sheet roof with an open lantern. */
function tower(p, f) {
  const x = TOWER, z = -5.8, R = 2.42 / Math.cos(Math.PI / 8), oct = (r) => ngon(8, x, z, r, 0.5), TOP = 21.2;
  f.walls(oct(R), 13.5, TOP - 0.3, WALL); f.band(oct(R), TOP - 0.3, TOP - 0.06, 0.12, MOULD); f.band(oct(R), TOP - 0.06, TOP + 0.05, 0.3, SHEET);
  [[2.92, TOP + 0.05], [2.3, 21.55], [1.75, 21.95], [1.45, 22.35], [1.45, 22.5]].forEach(([r, y], i, a) => { if (i) f.slope(oct(a[i - 1][0]), oct(r), a[i - 1][1], y, SHEET); });
  p.prism(oct(1.5), 22.45, 22.55, SHEET);
  for (const [cx, cz] of oct(1.22)) { p.lathe([[0.1, 0], [0.17, 0.3], [0.08, 0.62], [0.15, 0.95], [0.1, 1.3]], 6, GREY, cx, 22.5, cz); }
  p.prism(oct(1.4), 23.75, 23.85, SHEET); [[1.72, 23.85], [1.15, 24.12], [0.5, 24.42], [0.1, 24.5]].forEach(([r, y], i, a) => { if (i) f.slope(oct(a[i - 1][0]), oct(r), a[i - 1][1], y, SHEET); }); lidDown(f, oct(1.72), 23.85);
  p.ball(0.14, SHEET, x, 24.6, z);
  oval(f, board([x, z + 2.42], [1, 0], [0, 1]), 0, 19.5, 0.4, 0.68);
}
const lidDown = (f, ring, y) => ring.slice(1, -1).forEach((a, i) => f.tri(SHEET, [ring[0][0], y, ring[0][1]], [a[0], y, a[1]], [ring[i + 2][0], y, ring[i + 2][1]], DOWN));

/** The way in through the south-east gable: two pairs of columns, a plaque with the old name between two shells, a low pediment. */
function portal(p, f, P, ground) {
  const M = MID, foot = Math.max(...[-1.8, 0, 1.8].map((c) => { const [x, , z] = P(M + c, 0, 0.7); return ground(x, z); })), D = -SUNK, [dx, , dz] = P(M, 0, D);
  f.window(dx, dz, 1, 0, foot + 0.08, 1.75, 2.85, { frame: STONE, fw: 0.14, out: 0.05, depth: 0.3, glass: OCHRE, bar: OCHRE, door: true, panes: false, bars: [1, 2] });
  ledge(f, P, STONE, M - 2.4, M + 2.4, foot - 0.5, foot + 0.06, 1.1);
  for (const c of [-1.98, -1.25, 1.25, 1.98]) {
    const [x, , z] = P(M + c, 0, 0.66); p.cyl(0.21, 0.24, 3.42, 12, STONE, x, foot + 1.77, z); p0(f, x, z, 0.29, foot + 0.05, 0.16, STONE); p0(f, x, z, 0.29, 3.5, 0.12, STONE); p.cyl(0.29, 0.21, 0.14, 12, STONE, x, 3.43, z);
  }
  ledge(f, P, MOULD, M - 2.28, M + 2.28, 3.62, 4.38, 0.95); ledge(f, P, MOULD, M - 2.46, M + 2.46, 4.38, 4.55, 1.12); for (const i of range(9)) ledge(f, P, MOULD, M - 2.2 + i * 0.52, M - 1.96 + i * 0.52, 4.27, 4.38, 1.04, 0.95);
  const lip = [[M - 2.5, 4.55], [M, 5], [M + 2.5, 4.55]]; f.tri(MOULD, ...lip.map(([t, y]) => P(t, y, 1.02)), P.n);
  for (const i of [0, 1]) { const [a, b] = [lip[i], lip[i + 1]], q = (d, o) => [P(a[0], a[1] + o, d), P(b[0], b[1] + o, d)]; f.quad(GREY, ...q(0, 0.1), ...q(1.2, 0.1).reverse(), UP); f.quad(MOULD, ...q(1.2, -0.03), ...q(1.2, 0.1).reverse(), P.n); f.quad(MOULD, ...q(0.95, -0.03), ...q(1.2, -0.03).reverse(), DOWN); }
  ledge(f, P, MOULD, M - 2.2, M + 2.2, 4.8, 5.35, 0.5); ledge(f, P, GREY, M - 2.28, M + 2.28, 5.35, 5.42, 0.58);
  ledge(f, P, GREEN, M - 0.95, M + 0.95, 3.76, 4.2, 1, 0.95); capitals(f.fine, (u, v, d) => P(M + u, 3.89 + v, 1 + d), 'GÖTEBORGS LAGERHUS', 0.0172 * 1.02, 0.008, PALE, 1);
  for (const s of [-1.63, 1.63]) for (const i of range(5)) { const a = Math.PI * (0.02 + i * 0.192), b = a + Math.PI * 0.192, m = (a + b) / 2, q = (g, r, d) => P(M + s + Math.cos(g) * r, 3.86 + Math.sin(g) * r, d); f.fine.tri(CAST, q(0, 0, 0.96), q(a, 0.24, 0.965), q(m, 0.27, 1.02), P.n); f.fine.tri(CAST, q(0, 0, 0.96), q(m, 0.27, 1.02), q(b, 0.24, 0.965), P.n); }
}

/** The raised terrace along the front: planters and steps at both ways in, benches between slanting piers, a rail over them, a ramp at the end. */
function terrace(p, f, drop, ground) {
  const T = TERRACE, Z = 3, OUT = 4.3, STEPS = [[14.2, 18.4], [49.7, 53.6]], TUBS = [[8.4, 13.9], [41.6, 48.2]];
  p.prism(rect(0.6, 54, 0.02, Z), -drop, T, CAST, BOARDS);
  for (const [a, b] of STEPS) { const g = Math.min(ground(a, OUT), ground(b, OUT)), n = 5, h = (T - g) / (n + 1); for (const i of range(n)) p.block(a, b, -drop, T - (i + 1) * h, Z + i * 0.28, Z + (i + 1) * 0.28, CAST); for (const x of [a - 0.3, b]) slant(f, x, x + 0.3, Z, OUT + 0.1, T + 0.12, g + 0.25, -drop, CAST); }
  for (const [a, b] of TUBS) { p.prism(rect(a, b, 2, OUT - 0.1), -drop, T + 0.4, CAST, SOIL); for (const [x, k] of [[a + 1.6, 0], [a + 4.1, 1]]) { p.limb([x, T + 0.35, 3.1], [x + 0.1, T + 1.6, 3.1], 0.05, 0.035, BENCH, 5); shrub(f, [x + 0.1, T + 1, 3.1], 1.7 - k * 0.2, 1.1 - k * 0.15, 2, a + k); } f.band(rect(a + 0.12, b - 0.12, 2.12, OUT - 0.22), T + 0.38, T + 0.44, 0.12, CAST); }
  const bay = (x0, x1, n) => {
    const step = (x1 - x0) / n;
    for (const i of range(n + 1)) { const x = x0 + i * step, g = ground(x, OUT); slant(f, x - 0.3, x + 0.3, Z, OUT, T + 0.1, g + 0.42, -drop, CAST); }
    for (const i of range(n)) { // seat and back of boards
      const a = x0 + i * step + 0.34, b = x0 + (i + 1) * step - 0.34, g = Math.max(ground(a, 3.5), ground(b, 3.5)) + 0.45;
      p.block(a, b, g - 0.07, g, Z + 0.12, Z + 0.62, BENCH); for (const k of range(2)) p.block(a, b, g + 0.16 + k * 0.17, g + 0.28 + k * 0.17, Z + 0.02, Z + 0.07, BENCH); p.block(a, b, -drop, g - 0.07, Z, Z + 0.3, CAST);
    }
  };
  bay(19.4, 41, 7); bay(1.4, 7.9, 2);
  const rail = (a, ya, b, yb, z) => { const n = Math.max(1, Math.round((b - a) / 1.6)), q = (x) => ya + ((yb - ya) * (x - a)) / (b - a); for (const i of range(n + 1)) { const x = a + ((b - a) * i) / n; f.fine.block(x, z, 0, 1, 0.05, q(x), q(x) + 1, 0.05, STEEL); f.fine.back(x, z, 0, 1, 0.05, q(x), q(x) + 1, STEEL); } for (const h of [0.3, 0.62, 1]) for (const [d, s] of [[0.045, 1], [0, -1]]) f.fine.quad(STEEL, [a, q(a) + h - 0.03, z + d], [b, q(b) + h - 0.03, z + d], [b, q(b) + h + 0.02, z + d], [a, q(a) + h + 0.02, z + d], [0, 0, s]); };
  rail(18.8, T, 41.5, T, Z - 0.1); rail(0.8, T, 8.3, T, Z - 0.1);
  const g = ground(65, 1.4) + 0.04, A = 54, B = 65; // the ramp
  f.quad(CAST, [A, T, 0.1], [B, g, 0.1], [B, g, 2.1], [A, T, 2.1], UP); f.quad(CAST, [A, -drop, 2.2], [B, -drop, 2.2], [B, g + 0.2, 2.2], [A, T + 0.2, 2.2], [0, 0, 1]); f.quad(CAST, [A, T + 0.2, 2.1], [B, g + 0.2, 2.1], [B, g + 0.2, 2.2], [A, T + 0.2, 2.2], UP);
  rail(A, T + 0.2, B, g + 0.2, 2.12); f.quad(CAST, [A, -drop, 2.1], [A, T, 2.1], [A, T, Z], [A, -drop, Z], [1, 0, 0]);
}
/** A concrete fin that slants down from the terrace to the pavement. */
function slant(f, x0, x1, z0, z1, y0, y1, low, hex) {
  f.quad(hex, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0.5]); f.quad(hex, [x0, low, z1], [x1, low, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(hex, [x, low, z0], [x, y0, z0], [x, y1, z1], [x, low, z1], [s, 0, 0]);
}
