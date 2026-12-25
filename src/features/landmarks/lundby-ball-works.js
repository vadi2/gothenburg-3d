// The ball-bearing works at Lundby, about 1915: four floors of brick with wide windows in every bay under a copper mansard, a middle part with an arched gateway,
// and a wing turned to the road with a corner tower, which has lost its spire. The first Volvo cars were made here. As it stands today: the upper half of the old
// openings is bricked up, and long sunshades hang over the rows of windows.
// Plan from the city's base map; cornice, mansard and tower measured off shadows on the aerial photos of 2021 and 2025 and off an old photo; the south side, the wing and
// the tower read off that photo and one of 2016 (docs/reference/lundby-works.md). The north side
// follows a drawn view of the 1930s, with today's windows in it. Guesses: what became of its goods doors, the wing's east side, the lift's walls, and the west end's floors.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, UNLIT } from './facade.js';
import { onWall, rod } from './on-wall.js';

const BRICK = paint('#a1563a', 'brick'), INFILL = paint('#ad4c2e', 'brick'), EDGE = paint('#85472f', 'brick'), TAN = paint('#ab8b66', 'ochre'), FOOT = paint('#8f8a81', 'step');
const COPPER = paint('#a3c8ae', 'copper'), FELT = paint('#5d646b', 'roofing'), SHADE = paint('#b3b6b9', 0), WHITE = paint('#dddeda', 0), GLASS = paint('#31404a', 0), PIPE = paint('#6f4a3a', 0), DOOR = paint('#4d5a4e', 'wood');

// Local frame: x along the south front from its west corner, z south; y = 0 is the ground at the gateway, the rest heights over that.
const CORNICE = 17.3, SKIRT = 17.9, SHOULDER = 22, RIDGE = 23.4, INSET = 1.7, TOWER = 23.4, STRING = [5.5, 13.95], BEND = [97.4, 0], FELT_FROM = 79; // green sheet west of this, black felt east of it
const RING = [[0, 0], [FELT_FROM, 0], BEND, [115.3, -2.7], [111.9, -19], [96.6, -16.2], [91.9, -15], [83.9, -15], [83.9, -16.5], [FELT_FROM, -16.5], [0, -16.5]];
const MIDDLE = [[64.3, 0.4], [74.7, 0.4], [74.7, -17], [64.3, -17]], CORNER = [[108.1, -1], [115.4, -2.2], [114.1, -9.5], [106.8, -8.3]];
const LIFT = [[61, -16.4], [64.2, -16.4], [64.2, -20.5], [61, -20.5]], STAIRS = [[90.2, -9.8], [97.8, -9.8], [97.8, -15.8], [90.2, -15.8]];
/** The point of the ridge that each corner of RING slopes up to. */
const TOPS = [8.2, FELT_FROM, 96, 0, 0, 96, 91.9, 83.9, 83.9, FELT_FROM, 8.2].map((x) => (x ? [x, -8.25] : [104.5, -10.2]));

/** The four rows of windows today, [sill, top]; the lowest row differs from bay to bay. */
const ROWS = [[6, 7.45], [10, 11.5], [14.15, 15.7]], LOW = [2.1, 3.6], TALL = [1.3, 4.4];
const NARROW = [0.7, 1.5, 0.7];
/** The fourteen bays west of the gateway on the north side: plain ones, two with a pair of narrow windows, and one with a goods door on every floor. */
const NORTH = (i) => (i === 4 || i === 5 ? 'pair' : i === 6 ? 'doors' : 'wide');

/** The wall from a to b, west to east on the south side and on round the house, so that it faces outwards. */
export const side = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, n: [-(b[1] - a[1]) / len, (b[0] - a[0]) / len] }; };
export const round = (ring) => ring.map((a, i) => side(a, ring[(i + 1) % ring.length]));

function build(p, f, drop) {
  const make = (e, seed) => onWall(f, e, 0, 4100 + seed), foot = -drop - 0.5, N = round(RING), M = round(MIDDLE), T = round(CORNER);
  const south = make(side(RING[0], BEND), 1), north = make(side(RING[8], RING[10]), 2), wing = make(side(BEND, CORNER[0]), 3);
  bays(south, foot, 0, 64.3, 14, (i) => (i < 11 ? TALL : LOW)); bays(south, foot, 74.7, 97.4, 5, (i) => (i < 3 ? LOW : TALL));
  bays(north, foot, 0, 9.2, 2, () => LOW); bays(north, foot, 19.6, 83.9, 14, () => LOW, NORTH);
  for (const t of [5, 9]) for (const w of [south, north]) f.drain(w === south ? side(RING[0], BEND) : side(RING[8], RING[10]), w === south ? t * 4.593 : 83.9 - t * 4.593, foot, CORNICE - 0.4, { out: 0.2, hex: PIPE });
  shades(f, south, 0.3, 64); shades(f, south, 75, 97.1);
  middle(f, make(M[0], 4), foot, true); middle(f, make(M[2], 5), foot, false);
  for (const e of [M[1], M[3]]) plain(f, e, foot, CORNICE);
  wingFront(f, wing, foot); corner(p, f, T, foot, make);
  // Plain walls with a few windows: the wing's end and back, and the west end.
  quiet(make(side([113.6, -9.4], RING[4]), 6), foot, [[2.4, 1.1], [5, 1.1], [7.6, 1.1]]);
  quiet(make(N[4], 7), foot, [[4.4, 2.9], [11.4, 2.9]]); quiet(make(N[5], 11), foot, [[2.4, 0.8]]); plain(f, N[7], foot, CORNICE); quiet(make(N[6], 8), foot, [[1.5, 0.8], [4, 0.8], [6.5, 0.8]]);
  quiet(make(N[10], 9), foot, [[4.6, 2.9], [11.9, 2.9]]);
  roofs(p, f, N, M);
  // The lift's tower and the stairs that rise out of the roof.
  f.walls(LIFT, foot, SHOULDER - 0.3, COPPER); f.band(LIFT, SHOULDER - 0.4, SHOULDER - 0.1, 0.15, COPPER); lid(f, LIFT, [62.6, -18.5], SHOULDER - 0.1, COPPER);
  p.box(3.3, 0.2, 3, WHITE, 62.6, 2.35, -22);
  f.walls(STAIRS, SKIRT, 24.2, BRICK); const lip = p.grow(STAIRS, 0.35); f.band(STAIRS, 24.1, 24.3, 0.35, COPPER); lid(f, lip, [94, -12.8], (x, z) => (x === 94 && z === -12.8 ? 25.6 : 24.3), COPPER);
  for (const e of round(STAIRS)) make(e, 10).quad(UNLIT, 1.6, e.len - 1.6, 22.9, 23.8, 0.03);
  p.box(8, 0.16, 2, FELT, 91.8, 2.85, -16); p.box(0.14, 2.8, 0.14, PIPE, 88, 1.4, -16.9); p.box(0.14, 2.8, 0.14, PIPE, 95.6, 1.4, -16.9);
}

export function plain(f, e, y0, y1, hex = BRICK) { f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]); }

/** Wall between t0 and t1 in `bands` of one colour each, [[y0, y1, hex]], with columns of holes: { t, w, holes: [[sill, top]] }. */
export function pierced(w, t0, t1, bands, columns, pane) {
  for (const [y0, y1, hex] of bands) {
    let t = t0;
    for (const c of columns) {
      const l = c.t - c.w / 2, r = c.t + c.w / 2;
      let y = y0;
      w.quad(hex, t, l, y0, y1);
      for (const [a, b] of c.holes) if (b > y0 && a < y1) { w.quad(hex, l, r, y, a); y = Math.max(y, b); }
      w.quad(hex, l, r, y, y1); t = r;
    }
    w.quad(hex, t, t1, y0, y1);
  }
  for (const c of columns) for (const [a, b] of c.holes) w.pane(c.t - c.w / 2, c.t + c.w / 2, a, b, { frame: WHITE, reveal: EDGE, depth: 0.24, bar: 0.08, lit: 0.35, blinds: 0.45, ...pane, ...c.pane });
}

/** What is left of an old opening over today's window: redder brick, and the pale lintel. */
function patched(w, t, wide, [, top], lintel) { w.quad(INFILL, t - wide / 2, t + wide / 2, top + 0.1, lintel, 0.012); w.quad(TAN, t - wide / 2 - 0.12, t + wide / 2 + 0.12, lintel, lintel + 0.24, 0.02); }

/** `n` equal bays between t0 and t1: a wide window on each floor between brick piers, on the ground floor as `low` says. */
function bays(w, foot, t0, t1, n, low, kind = () => 'wide') {
  const s = (t1 - t0) / n, columns = Array.from({ length: n }, (_, i) => {
    const t = t0 + s * (i + 0.5), holes = [low(i), ...ROWS];
    if (kind(i) === 'doors') return [];
    return kind(i) === 'pair' ? [t - 0.95, t + 0.95].map((at) => ({ t: at, w: 1.05, holes, pane: { widths: [1] } })) : [{ t, w: 2.85, holes, pane: { widths: NARROW } }];
  });
  pierced(w, t0, t1, [[foot, 0.6, FOOT], [0.6, CORNICE, BRICK]], columns.flat());
  for (const { t, w: wide, holes: [first] } of columns.flat()) { patched(w, t, wide, first, 4.55); patched(w, t, wide, ROWS[0], 9); patched(w, t, wide, ROWS[1], 13.3); }
  for (const [i, c] of columns.entries()) if (!c.length) for (const y of [0.6, STRING[0] + 0.3, 9.5, STRING[1] + 0.3]) goods(w, t0 + s * (i + 0.5), y);
  for (let i = 0; i <= n; i++) { const a = Math.max(t0, t0 + s * i - 0.55), b = Math.min(t1, t0 + s * i + 0.55); w.box(BRICK, a, b, 0.6, STRING[0], 0, 0.14); w.box(BRICK, a, b, STRING[0] + 0.3, STRING[1], 0, 0.14); }
  for (const y of STRING) { w.box(BRICK, t0, t1, y, y + 0.3, 0, 0.2); w.box(EDGE, t0, t1, y - 0.12, y, 0, 0.1); }
}

/** A pair of boarded goods doors under a pale lintel. */
function goods(w, t, y) {
  w.quad(EDGE, t - 1.3, t + 1.3, y, y + 2.7, 0.03); w.box(TAN, t - 1.45, t + 1.45, y + 2.7, y + 2.94, 0, 0.08);
  for (const [a, b] of [[t - 1.2, t - 0.03], [t + 0.03, t + 1.2]]) w.box(DOOR, a, b, y, y + 2.6, 0.03, 0.09);
}

/** Long light gratings over the three upper rows of windows, held by rods from the wall. */
function shades(f, w, t0, t1) {
  for (const [, top] of ROWS) {
    const y = top + 0.3; w.box(SHADE, t0, t1, y, y + 0.07, 0.14, 1.05);
    for (let k = 0, n = Math.max(1, Math.round((t1 - t0) / 4.6)); k <= n; k++) { const t = t0 + 0.1 + ((t1 - t0 - 0.2) * k) / n; rod(f.fine, w.P(t, y + 1, 0.14), w.P(t, y + 0.06, 1), 0.02, SHADE); }
  }
}

/** The middle part: plaster round an arched gateway, over it one window of three parts on each floor. */
function middle(f, w, foot, shaded) {
  const m = w.len / 2, sides = [m - 2.75, m, m + 2.75];
  pierced(w, 0, w.len, [[foot, 5.7, TAN], [5.7, CORNICE, BRICK]], sides.map((t, i) => ({ t, w: i === 1 ? 2.9 : 0.95, holes: ROWS, pane: { widths: i === 1 ? NARROW : [1] } })));
  for (const [i, t] of sides.entries()) for (const [row, lintel] of [[0, 9], [1, 13.3]]) patched(w, t, i === 1 ? 2.9 : 0.95, ROWS[row], lintel);
  for (const [a, b] of [[0, 0.9], [w.len - 0.9, w.len]]) w.box(BRICK, a, b, 5.7, CORNICE - 0.4, 0, 0.12);
  const [x, , z] = w.P(m, 0, 0), n = [w.N[0], w.N[2]];
  f.window(x, z, ...n, 0.02, 4.8, 4.5, { arch: 2.7, glass: GLASS, frame: EDGE, fw: 0.12, out: 0.03, depth: 0.5, bars: [3, 3], lit: 0 });
  if (shaded) shades(f, w, 0.4, w.len - 0.4);
}

/** The first two bays round the bend: a patch of plaster with odd windows. */
function wingFront(f, w, foot) {
  const [a, b] = [0.28 * w.len, 0.73 * w.len], wide = 3.1, four = [0.16, 0.38, 0.62, 0.84].map((k) => k * w.len);
  pierced(w, 0, w.len, [[foot, 0.6, FOOT], [0.6, 4.75, BRICK]], [{ t: a, w: 2.9, holes: [[0.9, 4.6]] }, { t: b, w: wide, holes: [[1.7, 3.3]] }], { widths: NARROW });
  const patch = (y0, y1, columns) => { pierced(w, 1, w.len, [[y0, y1, TAN]], columns); w.quad(BRICK, 0, 1, y0, y1); };
  patch(4.75, 8.6, four.map((t) => ({ t, w: 1.5, holes: [[6, 7.55]], pane: { widths: [1] } })));
  patch(8.6, 13.1, [a, b].map((t) => ({ t, w: wide, holes: [[10, 11.6]], pane: { widths: NARROW } })));
  pierced(w, 0, w.len, [[13.1, CORNICE, BRICK]], [a, b].map((t) => ({ t, w: wide, holes: [[14.1, 15.7]], pane: { widths: NARROW } })));
  for (const t of four) w.quad(INFILL, t - 0.75, t + 0.75, 7.95, 8.5, 0.012); for (const t of [a, b]) w.quad(INFILL, t - wide / 2, t + wide / 2, 12, 12.7, 0.012);
  shades(f, w, 0.8, w.len - 0.2);
}

/** The corner tower: narrow windows, and over the cornice a room of its own under a low copper roof. */
function corner(p, f, [front, east, north, west], foot, make) {
  for (const [i, e] of [front, east].entries()) {
    const w = make(e, 20 + i), L = e.len;
    pierced(w, 0, L, [[foot, 0.6, FOOT], [0.6, 13.5, BRICK]], [0.32, 0.66].map((k) => ({ t: k * L, w: 1.05, holes: [[4.8, 6.7], [9.7, 12.9]], pane: { widths: [1], rails: [11.8] } })));
    pierced(w, 0, L, [[13.5, CORNICE, BRICK]], [0.22, 0.46, 0.7].map((k) => ({ t: k * L, w: 0.8, holes: [[14.2, 16.5]], pane: { widths: [1] } })));
  }
  for (const [i, e] of [front, east, north, west].entries()) {
    const w = make(e, 24 + i), m = e.len / 2;
    if (i < 2) pierced(w, 0, e.len, [[CORNICE, TOWER, BRICK]], [{ t: m, w: 3.3, holes: [[18.7, 20.6]], pane: { widths: [0.8, 1.7, 0.8] } }]); else plain(f, e, CORNICE, TOWER);
    for (const [a, b] of [[0, 0.7], [e.len - 0.7, e.len]]) w.box(BRICK, a, b, SKIRT, TOWER - 0.7, 0, 0.14);
    w.box(EDGE, 0, e.len, TOWER - 0.7, TOWER - 0.35, 0, 0.14);
  }
  const w = make(front, 28), m = front.len / 2; w.box(SHADE, m - 2.1, m + 2.1, 20.95, 21.02, 0, 1);
  const lip = p.grow(CORNER, 0.5), c = [111.1, -5.25];
  f.band(CORNER, CORNICE, SKIRT, 0.4, COPPER); f.band(CORNER, TOWER - 0.35, TOWER, 0.5, COPPER); lid(f, lip, c, (x, z) => (x === c[0] && z === c[1] ? TOWER + 1.2 : TOWER), COPPER);
}

/** Outer walls of which little is known: the same rows of windows, [distance, width] each. */
function quiet(w, foot, columns) {
  pierced(w, 0, w.len, [[foot, 0.6, FOOT], [0.6, CORNICE, BRICK]], columns.map(([t, wide]) => ({ t, w: wide, holes: [LOW, ...ROWS], pane: { widths: wide > 2 ? NARROW : [1] } })));
  for (const [t, wide] of columns) { patched(w, t, wide, ROWS[0], 9); patched(w, t, wide, ROWS[1], 13.3); }
  for (const y of STRING) w.box(BRICK, 0, w.len, y, y + 0.3, 0, 0.14);
}

/** Copper mansard with an upright window over every bay, and a low roof on top of it. */
function roofs(p, f, N, M) {
  const dormers = (e, places, wide, shaded = false) => {
    const w = onWall(f, e, 0, 4300 + Math.round(e.len * 7)), back = (y) => 0.35 - ((y - SKIRT) * (INSET + 0.35)) / (SHOULDER - SKIRT), d = -0.12, y0 = 18.35, y1 = 20.3, top = 20.5;
    for (const t of places) {
      const l = t - wide / 2, r = t + wide / 2;
      w.quad(COPPER, l - 0.15, l, y0, top, d); w.quad(COPPER, r, r + 0.15, y0, top, d); w.quad(COPPER, l, r, y1, top, d); w.pane(l, r, y0, y1, { d, depth: 0.05, frame: WHITE, bar: 0.08, widths: wide > 2 ? NARROW : [1, 1], lit: 0.35, blinds: 0.3 });
      for (const [q, s] of [[l - 0.15, -1], [r + 0.15, 1]]) f.tri(COPPER, w.P(q, y0, d), w.P(q, top, d), w.P(q, top, back(top)), w.A.map((v) => v * s));
      f.quad(COPPER, w.P(l - 0.15, top, d), w.P(r + 0.15, top, d), w.P(r + 0.15, top + 0.25, back(top + 0.25)), w.P(l - 0.15, top + 0.25, back(top + 0.25)), [0, 1, 0]);
    }
    if (shaded) w.box(SHADE, places[0] - wide / 2 - 0.4, places[places.length - 1] + wide / 2 + 0.4, 20.62, 20.69, -0.4, 1);
  };
  const row = (t0, t1, n) => Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * (i + 0.5)) / n);
  const front = side(RING[0], BEND), rear = side(RING[8], RING[10]);
  dormers(front, row(0, 64.3, 14), 2.6, true); dormers(front, row(74.7, 97.4, 5), 2.6, true); dormers(N[2], [3, 7.9], 3, true); dormers(M[0], [5.2], 2.6, true);
  dormers(rear, row(19.6, 83.9, 14).slice(0, -1), 2.6); dormers(rear, [2.6, 6.6], 2.6); dormers(M[2], [5.2], 2.6); dormers(N[4], [4.4, 11.4], 2.6); dormers(N[10], [4.6, 11.9], 2.6); dormers(N[3], [9.7, 13], 1.7);

  for (const [ring, rise] of [[RING, 0], [MIDDLE, 0.12]]) {
    const lip = p.grow(ring, 0.35), high = p.grow(ring, -INSET), y = SHOULDER + rise;
    f.band(ring, CORNICE - 0.4, CORNICE, 0.2, EDGE); f.band(ring, CORNICE, SKIRT, 0.35, COPPER); f.slope(lip, high, SKIRT, y, COPPER);
    f.band(high, y - 0.12, y + 0.06, 0.14, COPPER);
    if (ring === MIDDLE) lid(f, high, [69.5, -8.3], (x, z) => (x === 69.5 && z === -8.3 ? RIDGE + 1 : y), COPPER);
    else edges(high).forEach(({ a, b }, i) => { const j = (i + 1) % TOPS.length; f.quad(i > 0 && i < 9 ? FELT : COPPER, [a[0], y, a[1]], [b[0], y, b[1]], [TOPS[j][0], RIDGE, TOPS[j][1]], [TOPS[i][0], RIDGE, TOPS[i][1]], [0, 1, 0]); });
  }
  for (const [x, z] of [[14, -10.5], [84.5, -6.9], [88, -11.5]]) { p.box(0.7, 1.4, 0.7, EDGE, x, RIDGE - 0.1, z); p.box(0.85, 0.12, 0.85, FOOT, x, RIDGE + 0.65, z); }
}

export default [{ name: 'Lundby, ball-bearing works', at: [-2690, -745], origin: [-2718, -739.4], heading: 0, door: [69.5, 2.5], open: true, solids: [RING, MIDDLE, CORNER, LIFT], fine: true, build }];
