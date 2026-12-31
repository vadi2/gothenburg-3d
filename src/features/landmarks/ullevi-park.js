// The office houses Ullevigatan 17 and 19 (2012): a tower of sixteen floors and a lower house of eight, in square panels of two greys laid as broken uprights, so that the walls look chequered,
// with ribbons of dark windows that shift from floor to floor. The tower's eastern side opens in balconies on every second or third floor, and it wears a flat yellow brim; a thin curved roof lies over the entrance.
// Outline and heights are the city's base map's (34 and 62 m above the sea, the entrance's roof 7.6), the roofs the aerial photo's of 2025, the walls photographs' of the owner (looked at only), from the
// north-east, the north-west and the lower house's terrace. Guesses, as no photo shows them: the western side, the ground floor in the south. The firms' names are left out.
// Local frame: x east, z south, y = 0 at SEA metres above the sea. See docs/reference/centre-from-above.md.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { range } from './boards.js';
import { rect } from './facade.js';
import { onWall, rod, wallOf } from './on-wall.js';

const SEA = 4.1, deep = -1.6, UP = [0, 1, 0], DOWN = [0, -1, 0];
const PALE = paint('#c9c6c2', 'smooth'), GREY = paint('#83878b', 'smooth'), SHEET = paint('#565c60', 'smooth'), JOINT = paint('#5c5f62', 0), DARK = paint('#33383d', 0), ROOF = paint('#555e67', 'smooth'), WHITE = paint('#dfe2e3', 0), YELLOW = paint('#f2b51d', 0), BEAM = paint('#d3950f', 0);
const PLANT = paint('#a3a8ab', 0), PIT = paint('#3a4046', 0), RED = paint('#6b3a35', 0), LID = paint('#c4c8c9', 0), DECK = paint('#8b8178', 0), STEEL = paint('#b9bec1', 0);

const GROUND = 4.35, FLOOR = 3.57, SILL = 1.5, HEAD = 3.35, MODULE = 0.92, LOW = 29.8, HIGH = 57.9; // the windows stand SILL to HEAD over a floor
const OPEN = [3, 5, 7, 9, 12], BACK = 2.4; // floors whose eastern side is a balcony, and how deep
// Corners in metres from the origin (1013, 84.7): the lower house and the tower.
const A = { nw: [-16.5, -41.8], ne: [0, -39.5], sw: [-16.1, 11.4], se: [0, 11.2] }, T = { nw: [0, 0], ne: [32.9, -0.1], se: [35.5, 16.5], sw: [0.1, 16.8] };
const CANOPY = [[0.2, -17.6], [1.4, -17.5], [2.5, -17.1], [3.3, -16.5], [3.8, -15.9], [4.5, -14.9], [5.2, -13.3], [5.5, -11], [5.6, -9.1], [6, -7.6], [6.5, -6.8], [7.2, -6], [7.8, -5.7], [9.2, -5.5], [11.9, -5.4], [16.7, -5.1], [18.7, -5], [19.6, -4.8], [20.5, -4.5], [21.2, -4], [22, -3.5], [22.8, -2.5], [23.2, -1.9], [23.5, -0.9], [23.5, -0.1], [0.4, -0.1]];
const wallTo = (f, a, b, inside, seed) => onWall(f, wallOf(a, b, inside), 0, seed);

/** One floor of a wall as a row of panels: { glass, pale } for each. Groups of windows and the piers between them come in an even mix, and the whole row moves `shift` panels on. */
function row(n, shift, seed) {
  const cells = []; let i = 0, at = -40;
  while (at < shift + n) {
    const h = (k) => hash01(seed * 17.3 + i * 5.7 + k * 41.1), wide = h(1) < 0.18 ? 1 : 3 + Math.floor(h(2) * 5), pier = 1 + Math.floor(h(3) * 2.6), pale = h(4) < 0.72;
    for (const k of range(wide + pier)) if (at + k >= shift && at + k < shift + n) cells.push({ glass: k < wide, pale: k >= wide && pale });
    at += wide + pier; i++;
  }
  return cells;
}
/** Runs of equal cells: [first, end, value]. */
const runs = (cells, of) => cells.reduce((out, c, i) => { const v = of(c, i), last = out.at(-1); if (last && last[2] === v) last[1] = i + 1; else out.push([i, i + 1, v]); return out; }, []);

/** A chequered wall from floor `from` to floor `to`. `open(k)`: how far before its end the windows of floor k stop, at a balcony. */
function chequered(w, from, to, top, seed, step, open = () => 0) {
  const n = Math.max(2, Math.round(w.len / MODULE)), m = w.len / n, rows = range(to - from + 1).map((i) => row(n, Math.round(typeof step === 'function' ? step(from + i) : (from + i) * step) + 60, seed));
  const floor = (k) => GROUND + FLOOR * (k - 1), band = (y0, y1, pale, t0 = 0) => { for (const [a, b, v] of runs(rows[0], (_, i) => pale(i))) w.quad(v ? PALE : GREY, t0 + a * m, b * m, y0, y1); };
  for (const k of range(to - from).map((i) => i + from)) {
    const r = rows[k - from], over = rows[k - from + 1], y = floor(k), end = w.len - open(k), head = y + HEAD, up = k === to - 1 ? top : floor(k + 1) + SILL;
    if (k === from) band(y, y + SILL, (i) => r[i].pale);
    for (const [a, b, v] of runs(r, (c) => (c.glass ? 2 : +c.pale))) {
      const t0 = a * m, t1 = Math.min(end, b * m); if (t1 - t0 < 0.3) { w.quad(GREY, t0, t1, y + SILL, head); continue; }
      if (v < 2) w.quad(v ? PALE : GREY, t0, t1, y + SILL, head); else w.pane(t0, t1, y + SILL, head, { n: Math.max(1, Math.round((t1 - t0) / m)), frame: DARK, depth: 0.05, reveal: DARK, lit: 0.32, blinds: 0.14, bar: 0.09 });
    }
    band(head, up, (i) => r[i].pale || (k < to - 1 && over[i].pale));
    for (const j of [head, (head + up) / 2, up]) f0(w, 0, w.len, j - 0.012, j + 0.012);
    for (const i of range(n - 1)) f0(w, (i + 1) * m - 0.012, (i + 1) * m + 0.012, head, up);
  }
}
const f0 = (w, t0, t1, y0, y1) => w.quad(JOINT, t0, t1, y0, y1, 0.012);

/** The ground floor: shop windows between grey piers under a grey band, the first floor's panels begin over it. */
function street(w, step = 5.5) {
  const n = Math.max(1, Math.round(w.len / step)), s = w.len / n;
  for (const i of range(n)) {
    const a = i * s, l = a + 0.55, r = a + s - 0.55; w.quad(i % 2 ? PALE : GREY, a, l, deep, 3.6); w.quad(i % 2 ? GREY : PALE, r, a + s, deep, 3.6); w.quad(DARK, l, r, deep, 0.2);
    w.pane(l, r, 0.2, 3.6, { n: Math.max(1, Math.round((r - l) / 1.5)), rails: [2.6], frame: DARK, reveal: GREY, depth: 0.25, lit: 0.6, blinds: 0, bar: 0.07 });
  }
  w.quad(GREY, 0, w.len, 3.6, GROUND);
}

/** A floor of the tower that opens to the east: the wall stands back, with a railing at the edge. */
function balcony(f, k, seed) {
  const y0 = GROUND + FLOOR * (k - 1) + (k === 15 ? 0.6 : SILL - 0.4), y1 = k === 15 ? HIGH - 0.35 : GROUND + FLOOR * (k - 1) + HEAD, in0 = [T.ne[0] - BACK, T.ne[1]], in1 = [T.se[0] - BACK, T.se[1]];
  const w = wallTo(f, in0, in1, [10, 8], seed); w.pane(0, w.len, y0, y1, { n: 16, frame: DARK, depth: 0.02, lit: 0.35, blinds: 0.1, bar: 0.08 });
  for (const [y, dir, hex] of [[y0, UP, DECK], [y1, DOWN, SHEET]]) if (k < 15 || dir === UP) f.quad(hex, [in0[0], y, in0[1]], [T.ne[0], y, T.ne[1]], [T.se[0], y, T.se[1]], [in1[0], y, in1[1]], dir);
  if (k < 15) f.quad(GREY, [in1[0], y0, in1[1]], [T.se[0], y0, T.se[1]], [T.se[0], y1, T.se[1]], [in1[0], y1, in1[1]], [0, 0, -1]); // the inner side of the southern wall
  const e = wallTo(f, T.ne, T.se, [10, 8], seed); if (k < 15) f.quad(GREY, e.P(0, y0, -0.12), e.P(e.len, y0, -0.12), e.P(e.len, y0 + 0.4, -0.12), e.P(0, y0 + 0.4, -0.12), e.N.map((v) => -v));
  const rail = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.6), y = y0 + 1.05; rod(f, [a[0], y, a[1]], [b[0], y, b[1]], 0.03, DARK); for (const i of range(n + 1)) { const q = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]; rod(f, [q[0], y0, q[1]], [q[0], y, q[1]], 0.02, DARK); } };
  rail([T.ne[0] - 0.1, T.ne[1] + 0.12], [T.se[0] - 0.1, T.se[1] - 0.12]); rail([in0[0], in0[1] + 0.12], [T.ne[0] - 0.1, T.ne[1] + 0.12]);
}

/** The yellow brim round the tower's roof: beams under a thin skin, seen from below as much as from above. */
function brim(f) {
  const out = 3.5, y = HIGH - 0.15, inner = [T.nw, T.ne, T.se, T.sw], outer = [[T.nw[0] - out, -out], [T.ne[0] + out, -out], [T.se[0] + out, T.se[1] + out], [T.sw[0] - out, T.sw[1] + out]];
  inner.forEach((a, i) => {
    const b = inner[(i + 1) % 4], c = outer[(i + 1) % 4], d = outer[i], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.7), mix = (p, q, k, h) => [p[0] + (q[0] - p[0]) * k, h, p[1] + (q[1] - p[1]) * k];
    f.quad(YELLOW, ...[a, b, c, d].map(([x, z]) => [x, y, z]), DOWN); f.quad(YELLOW, ...[a, b, c, d].map(([x, z]) => [x, y + 0.12, z]), UP);
    const edge = wallOf(d, c, [16, 8]), w = onWall(f, edge, 0, 1); w.box(BEAM, 0, edge.len, y - 0.18, y + 0.2, -0.14, 0.02); f.quad(BEAM, w.P(0, y - 0.18, -0.14), w.P(edge.len, y - 0.18, -0.14), w.P(edge.len, y, -0.14), w.P(0, y, -0.14), w.N.map((v) => -v));
    for (const k of range(n + 1)) rod(f, mix(a, b, k / n, y - 0.08), mix(d, c, k / n, y - 0.08), 0.1, BEAM);
    for (const k of [1 / 3, 2 / 3]) { const q = (p, r) => [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k], [s, t] = [q(a, d), q(b, c)]; rod(f, [s[0], y - 0.05, s[1]], [t[0], y - 0.05, t[1]], 0.06, BEAM); }
    const r = wallOf(a, b, [16, 8]), v = onWall(f, r, 0, 2); v.box(WHITE, 0, r.len, HIGH, HIGH + 0.35, -0.2, 0.05); f.quad(WHITE, v.P(0, HIGH, -0.2), v.P(r.len, HIGH, -0.2), v.P(r.len, HIGH + 0.35, -0.2), v.P(0, HIGH + 0.35, -0.2), v.N.map((q) => -q));
  });
}

function roofs(p, f) {
  const flat = (hex, ring, y) => f.quad(hex, ...ring.map(([x, z]) => [x, y, z]), UP);
  flat(ROOF, [T.nw, T.ne, T.se, T.sw], HIGH); flat(ROOF, [A.nw, A.ne, A.se, A.sw], LOW);
  const box = (x0, x1, z0, z1, h, hex, y) => p.box(x1 - x0, h, z1 - z0, hex, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2);
  box(9.8, 16.2, 7, 14.4, 2.2, PLANT, HIGH); box(16.6, 20.4, 5.6, 9.6, 2.6, PLANT, HIGH); box(20.6, 30, 6.8, 14.2, 1, PLANT, HIGH); box(23.4, 27.6, 9.4, 12.4, 1.5, RED, HIGH); box(17, 20, 10.6, 14, 1.4, STEEL, HIGH);
  rod(f, [13.6, HIGH, 5.4], [13.6, HIGH + 7, 5.4], 0.14, STEEL); for (const k of range(6)) rod(f, [13.2, HIGH + 1.2 + k, 5.4], [14, HIGH + 1.2 + k, 5.4], 0.03, STEEL);
  // The lower house: a long sunk yard of machines, the glazed stair by the terrace, a block of machines against the tower.
  const yard = [-10.4, -4, -32, -13.6]; flat(PIT, rect(...yard), LOW + 0.04); f.band(rect(...yard), LOW, LOW + 0.55, 0.22, WHITE); f.walls(rect(...yard), LOW, LOW + 0.55, WHITE, true);
  for (const [z, h] of [[-29, 1.1], [-24.5, 0.8], [-20, 1.4], [-16, 1.9]]) box(-8.6, -5.6, z - 1.4, z + 1.4, h, PLANT, LOW); box(-9.4, -5.4, -12, -9.4, 0.5, LID, LOW);
  box(-9.2, -0.3, 2.4, 10.8, 2.9, PLANT, LOW); flat(DECK, rect(-3.4, -0.5, -38, -14), LOW + 0.05);
  for (const y of [0.55, 1.1]) rod(f, [-3.5, LOW + y, -38], [-3.5, LOW + y, -14], 0.03, DARK); for (const i of range(25)) rod(f, [-3.5, LOW, -38 + i], [-3.5, LOW + 1.1, -38 + i], 0.02, DARK);
  // Its frame of pale tubes, held out from the edge on three sides.
  const o = 1.1, y = LOW + 0.75, tube = [[A.sw[0] - o, A.sw[1]], [A.nw[0] - o, A.nw[1] - o], [A.ne[0] + o, A.ne[1] - o], [A.ne[0] + o, -0.6]], edge = [A.sw, A.nw, A.ne, [0, -0.6]];
  for (const i of range(3)) { const n = Math.round(Math.hypot(tube[i + 1][0] - tube[i][0], tube[i + 1][1] - tube[i][1]) / 3), at = (q, k) => q[i].map((v, j) => v + (q[i + 1][j] - v) * k), P = ([x, z], h) => [x, h, z]; rod(f, P(tube[i], y), P(tube[i + 1], y), 0.08, WHITE); for (const k of range(n + 1)) rod(f, P(at(edge, k / n), LOW + 0.1), P(at(tube, k / n), y), 0.05, WHITE); }
}

function canopy(f, ground) {
  const y0 = 3.25, y1 = 3.5, c = [1, -1];
  CANOPY.forEach((a, i) => { const b = CANOPY[(i + 1) % CANOPY.length]; f.tri(ROOF, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], UP); f.tri(SHEET, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], DOWN); if (i < CANOPY.length - 2) { const w = onWall(f, wallOf(a, b, c), 0, 1); w.quad(WHITE, 0, w.len, y0, y1 + 0.06, 0.35); } });
  for (const [x, z] of POSTS) rod(f, [x, ground(x, z) - 0.2, z], [x, y0, z], 0.09, STEEL);
}
const POSTS = [[4, -14], [5, -9], [9, -4.6], [15, -4.4], [20.4, -3.4]];

function build(p, f, drop, ground) {
  const inA = [-8, -10], inT = [16, 8];
  for (const [i, [a, b, inside, step]] of [[A.nw, A.ne, inA, -1], [A.nw, A.sw, inA, 1], [A.ne, [0, 0], inA, 1], [A.sw, A.se, inA, 1]].entries()) { const w = wallTo(f, a, b, inside, 1 + i); street(w); chequered(w, 1, 8, LOW + 0.12, 3 + i, step); }
  const zigzag = (k) => 1.5 * Math.abs(((k + 1) % 8) - 4); // the south changes its slant every four floors
  const top = 15, high = GROUND + FLOOR * 14 + 0.6, dark = (w, end) => { // the top floor, in dark sheet under the brim
    const n = Math.round(w.len / 5.5), s = w.len / n; w.grid(SHEET, high, HIGH, range(n).map((i) => [i * s + 0.6, Math.min(end, (i + 1) * s - 0.6)]).filter(([a, b]) => b - a > 1), [[high + 0.85, high + 2.5]], (a, b, y0, y1) => w.pane(a, b, y0, y1, { n: Math.round((b - a) / 0.95), frame: DARK, reveal: SHEET, depth: 0.06, lit: 0.3, blinds: 0.1, bar: 0.09 }), 0, end);
  };
  const open = (k) => (OPEN.includes(k) ? BACK : 0);
  const N = wallTo(f, T.nw, T.ne, inT, 11); street(N); chequered(N, 1, top, high, 12, -1, open); dark(N, N.len - BACK);
  const S = wallTo(f, T.sw, T.se, inT, 13); street(S); chequered(S, 1, top, high, 14, zigzag); dark(S, S.len);
  const E = wallTo(f, T.ne, T.se, inT, 15); street(E); chequered(E, 1, top, high, 16, 1, (k) => (OPEN.includes(k) ? E.len : 0));
  for (const k of [...OPEN, top]) balcony(f, k, 20 + k);
  const W = wallTo(f, T.nw, T.sw, inT, 17); chequered(W, 8, top, high, 18, 1); dark(W, W.len); // over the lower house's roof
  const w = wallTo(f, [0, 11.2], T.sw, inT, 19); street(w); chequered(w, 1, 8, GROUND + FLOOR * 7, 18, 1);
  brim(f); roofs(p, f); canopy(f, ground);
}

export default [{
  name: 'Ullevigatan 17 and 19', at: [1005, 60], covers: [[1031, 95]], origin: [1013, 84.7], heading: 0, sea: SEA, door: [9, -2], open: true,
  solids: [[A.nw, A.ne, [0, 0], T.ne, T.se, T.sw, A.se, A.sw]], fences: POSTS.map(([x, z]) => rect(x - 0.12, x + 0.12, z - 0.12, z + 0.12)),
  roofs: [{ ring: CANOPY, under: 3.25, top: 3.5 }], build,
}];
