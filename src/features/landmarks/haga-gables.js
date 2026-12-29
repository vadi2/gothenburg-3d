// The office block of 1992 between Södra Allégatan, Skolgatan, Haga Östergata and Östra Skansgatan: two brick buildings with a row of small
// gables, a glass lantern on the northern one, and between them two open parking decks, a middle wing and two stair towers.
// Year and addresses: the owner's page. The fronts to Södra Allégatan and Östra Skansgatan, all roofs, colours and heights are read off the
// owner's photograph from the air, its camera worked out from the corners of the map outline (a passer-by comes out 1.8 m tall); the plan of
// roofs, decks and towers off the city's aerial. Guesses: Skolgatan repeats Östra Skansgatan without the garage door, and of Haga Östergata only
// the places of the gables and of the glazed middle are known. The name on the front is left out.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { onto } from './corner-turrets.js';
import { at, LIT, threshold, UNLIT } from './facade.js';
import { edge } from './linne-row.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const RED = brick('#bf7a64'), BROWN = brick('#8a7a72'), VERD = sheet('#9cc4b2'), PIER = flat('#86b59d'), SLATE = sheet('#56626b'), BLUE = flat('#5a9fb0'), ART = flat('#4f9cc0');
const YELLOW = flat('#e2bd2c'), DARK = flat('#22272a'), GLASS = flat('#8fb8ac'), PALE = flat('#b4d6c9'), DECK = flat('#a9a196'), IRON = flat('#4a5650'), LINE = flat('#d9d5cc');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const O = [-523, 874], L = (x, z) => [x - O[0], z - O[1]];
// Corners of the map outline, against the clock from the north-east.
const NE = L(-493.4, 845.3), NW = L(-548.2, 841.2), WN = L(-550.7, 843.1), WE = L(-551.5, 856.5), D0 = L(-550.3, 856.7), D1 = L(-552.9, 891), SW0 = L(-554, 891), SW1 = L(-554.6, 899.8);
const S0 = L(-552.6, 902.1), S1 = L(-543.3, 902.7), S2 = L(-543.1, 900.6), S3 = L(-507.3, 903.3), S4 = L(-507.6, 905.3), S5 = L(-498.2, 906.3), SE1 = L(-496.1, 904.5), SE0 = L(-495.7, 894.7), F1 = L(-496.8, 894.6), F0 = L(-494.8, 866.5), EE = L(-494.2, 866.4), EN = L(-491.7, 847);
const NORTH = edge(NE, NW), NWC = edge(NW, WN), WEST = edge(WN, WE), WDECK = edge(D0, D1), WSOUTH = edge(SW0, SW1), SWC = edge(SW1, S0), SBAYW = edge(S0, S1), SMID = edge(S2, S3), SBAYE = edge(S4, S5), SEC = edge(S5, SE1), ESOUTH = edge(SE1, SE0), EDECK = edge(F1, F0), EAST = edge(EE, EN), NEC = edge(EN, NE);

const GF = 4.45, SILLS = [5.4, 8.6], VALLEY = 11.7, EAVE = 14.7, BACK = 1.8, HALF = 3.4, BAY = (NORTH.len - 2 * HALF) / 8, UPPER = 10, LOWER = 8.6, RIM = 11.3;

export default [
  { name: 'Södra Allégatan, office block of 1992 with the row of gables', at: [-540, 848], origin: O, heading: 0, door: at(NORTH, HALF + 5.5 * BAY, 0.5), build: block },
];

function block(p, f, drop) {
  const V = ([x, z], y) => [x, y, z];
  /** Point `t` along wall e, `y` up, `d` out of it. */
  const on = (e) => onto(...at(e, 0), e.n), N = (e, s = 1) => [e.n[0] * s, 0, e.n[1] * s], along = (e, s) => [e.n[1] * s, 0, -e.n[0] * s];
  const put = (e, t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex);
  const wall = (e, t0, t1, y0, y1, hex, d = 0) => { const P = on(e); f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N(e)); };
  /** Free-standing piece of wall, 0.4 m thick, with a metal cap. */
  const slab = (e, t0, t1, y0, y1, hex = RED, back = VERD) => {
    const P = on(e), D = -0.4;
    wall(e, t0, t1, y0, y1, hex); f.quad(back, P(t0, y0, D), P(t1, y0, D), P(t1, y1, D), P(t0, y1, D), N(e, -1));
    for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(hex, P(t, y0, 0), P(t, y0, D), P(t, y1, D), P(t, y1, 0), along(e, s));
    const a = t0 - 0.05, b = t1 + 0.05, u = 0.07, v = D - 0.07, y = y1 + 0.16;
    f.quad(VERD, P(a, y, u), P(b, y, u), P(b, y, v), P(a, y, v), UP); f.quad(VERD, P(a, y1, u), P(b, y1, u), P(b, y, u), P(a, y, u), N(e)); f.quad(VERD, P(a, y1, v), P(b, y1, v), P(b, y, v), P(a, y, v), N(e, -1));
    f.quad(VERD, P(a, y1, u), P(b, y1, u), P(b, y1, v), P(a, y1, v), DOWN); f.quad(hex, P(t0, y0, 0), P(t1, y0, 0), P(t1, y0, D), P(t0, y0, D), DOWN);
    for (const [t, s] of [[a, -1], [b, 1]]) f.quad(VERD, P(t, y1, u), P(t, y1, v), P(t, y, v), P(t, y, u), along(e, s));
  };
  /** Upright box on four corners with a lid. */
  const box = (r, y0, y1, hex, top = hex) => { f.walls(r, y0, y1, hex); f.quad(top, ...r.map(([x, z]) => [x, y1, z]), UP); };
  const post = (e, t, d, w, y0, y1, hex, top) => box([[t - w / 2, d + w / 2], [t + w / 2, d + w / 2], [t + w / 2, d - w / 2], [t - w / 2, d - w / 2]].map(([a, b]) => at(e, a, b)), y0, y1, hex, top);

  // Windows: slim single ones, or three lights between posts of brick.
  const slim = (e, t, y) => { f.window(...at(e, t), ...e.n, y, 0.95, 1.85, { frame: DARK, fw: 0.05, out: 0.01, bars: [0, 0], lit: 0.45, depth: 0.22 }); put(e, t, 1, y - 0.16, y - 0.05, 0.05, BLUE); };
  const triple = (e, t, y, h, post3, w = 1.5) => { f.window(...at(e, t), ...e.n, y, w, h, { frame: post3, fw: 0.04, out: 0.01, bars: [2, 0], bar: post3, thick: 0.09, lit: 0.45, depth: 0.16 }); put(e, t, w - 0.05, y + h - 0.5, y + h - 0.38, 0, post3); put(e, t, w, y - 0.16, y - 0.05, 0.05, BLUE); };
  const upper = (e, c, mull) => { for (const y of SILLS) for (const s of [-1.35, 1.35]) if (mull) triple(e, c + s, y, 1.85, RED); else slim(e, c + s, y); };
  const lower = (e, c, spots, art = true) => {
    for (const s of spots) {
      triple(e, c + s, 2.2, 2, BROWN);
      if (p.ground(...at(e, c + s, 0.3)) < 0.2) f.window(...at(e, c + s), ...e.n, 0.3, 1.3, 0.75, { frame: BROWN, fw: 0.04, out: 0.01, bars: [2, 0], bar: BROWN, thick: 0.08, arch: 0.18, lit: 0.1, depth: 0.12 });
    }
    if (art) put(e, c, 0.45, 2.45, 3.95, 0.05, ART);
  };
  /** Verdigris pier on the ground floor, the pipe above it in a dark groove, and the hopper in the valley between two gables. */
  const pier = (e, t, pipe = true) => {
    const shaft = [[0.72, -drop, 4, 0.3], [0.86, 4, 4.2, 0.36], [1, 4.2, GF + 0.1, 0.42]];
    for (const [w, y0, y1, d] of shaft) put(e, t, w, y0, y1, d, PIER);
    if (!pipe) { for (const [w, y0, y1, d] of shaft) f.block(...at(e, t), -e.n[0], -e.n[1], w, y0, y1, d, PIER); return; } // on a corner it is seen from behind as well
    put(e, t, 0.34, GF + 0.1, VALLEY - 0.6, 0.012, BROWN); put(e, t, 0.11, GF + 0.1, VALLEY - 0.6, 0.14, PIER); put(e, t, 0.62, VALLEY - 0.75, VALLEY - 0.6, 0.45, DARK); put(e, t, 0.46, VALLEY - 0.6, VALLEY + 0.25, 0.3, VERD);
  };
  /** The two slanting panes under a gable; `sides` = which of them. */
  const panes = (e, c, y, sides) => {
    const P = on(e);
    for (const s of sides) {
      const q = (k, d) => [[0.28 + k, 0.3 + k], [2.1 - 2.2 * k, 0.3 + k], [2.1 - 2.2 * k, 0.42], [0.28 + k, 1.98 - 2 * k]].map(([u, v]) => P(c + s * u, y + v, d)), glass = hash01(c * 31 + e.len * 7 + s) < 0.45 ? LIT : UNLIT;
      f.quad(DARK, ...q(0, 0.015), N(e)); f.quad(glass, ...q(0.09, 0.03), N(e)); put(e, c + s * 1.19, 1.86, y + 0.17, y + 0.29, 0.06, BLUE);
    }
  };
  /** A sloping rim on the edge of a gable. */
  const rim = (e, t0, y0, t1, y1) => {
    const P = on(e), s = Math.sign(t1 - t0), w = 0.2, up = [-along(e, s)[0] * (y1 - y0), Math.abs(t1 - t0), -along(e, s)[2] * (y1 - y0)];
    f.quad(VERD, P(t0, y0 - w, 0.1), P(t1, y1 - w, 0.1), P(t1, y1 + 0.06, 0.1), P(t0, y0 + 0.06, 0.1), N(e)); f.quad(VERD, P(t0, y0 + 0.06, 0.1), P(t1, y1 + 0.06, 0.1), P(t1, y1 + 0.06, -0.3), P(t0, y0 + 0.06, -0.3), up); f.quad(VERD, P(t0, y0 - w, 0.1), P(t1, y1 - w, 0.1), P(t1, y1 - w, 0), P(t0, y0 - w, 0), up.map((v) => -v));
    f.quad(VERD, P(t0, y0 - 0.3, -0.3), P(t1, y1 - 0.3, -0.3), P(t1, y1 + 0.06, -0.3), P(t0, y0 + 0.06, -0.3), N(e, -1));
  };
  const cap = (e, c, y, hex) => { slab(e, c - 0.5, c + 0.5, y - 0.3, y + 0.95, hex); put(e, c, 0.42, y + 0.25, y + 0.78, 0.03, YELLOW); };
  /** One gable, `h` half its width, from height y; its little saddle dies into the steep roof behind. */
  const gable = (e, c, h, y, hex = RED, rise = 2.4) => {
    const P = on(e); f.quad(hex, P(c - h, y), P(c + h, y), P(c + 0.5, y + rise), P(c - 0.5, y + rise), N(e)); panes(e, c, y, [-1, 1]); cap(e, c, y + rise, hex);
    for (const s of [-1, 1]) { rim(e, c + s * h, y, c + s * 0.5, y + rise); f.tri(VERD, P(c + s * h, y, 0), P(c + s * 0.5, y + rise, 0), P(c, y + rise, -1.4), [e.n[1] * s * 0.8, 1, -e.n[0] * s * 0.8]); }
  };
  /** A bay under half a gable: it rises from the valley at `t0` to a raised end of wall at `t1`. */
  const half = (e, t0, t1, end, top) => {
    const P = on(e), s = Math.sign(t1 - t0), q = t1 - s * end; f.tri(RED, P(t0, VALLEY), P(q, VALLEY), P(q, 13.8), N(e)); slab(e, Math.min(q, t1), Math.max(q, t1), VALLEY, top); rim(e, t0, VALLEY, q, 13.8);
    f.tri(VERD, P(t0, VALLEY, 0), P(q, 13.8, 0), P(q, 13.8, -1.26), [-along(e, s)[0], 1, -along(e, s)[2]]);
    const u = Math.abs(q - t0); if (u > 1.6) { const A = (k, d) => [[0.75 + 1.6 * k, 0.3 + k], [u - 0.12 - k, 0.3 + k], [u - 0.12 - k, 0.3 + (u - 0.9) * 0.85 - k]].map(([a, b]) => P(t0 + s * a, VALLEY + b, d)); f.tri(DARK, ...A(0, 0.015), N(e)); f.tri(UNLIT, ...A(0.09, 0.03), N(e)); }
  };

  /** Cut corner between two fronts: coloured window under a stepped parapet, a balcony round the corner and a round one below it. */
  const corner = (a, e, b) => {
    const c = e.len / 2, P = on(e), low = -Math.min(0.75, c * 0.5);
    slab(e, 0, c + low, VALLEY, 15.1); slab(e, c - low, e.len, VALLEY, 15.1); slab(e, c + low, c - low, VALLEY, 16.3);
    f.window(...at(e, c), ...e.n, 11.98, 1.25, 1.65, { frame: DARK, fw: 0.08, out: 0.03, bars: [0, 0], lit: 0.6, depth: 0.12 }); for (const [s, hex] of [[-1, flat('#3f9a6e')], [1, flat('#c9b63a')]]) put(e, c + s * 0.83, 0.26, 12, 13.6, 0.04, hex);
    const r = 0.6; f.quad(YELLOW, P(c - r, 15.05, 0.03), P(c, 15.05 - r, 0.03), P(c + r, 15.05, 0.03), P(c, 15.05 + r, 0.03), N(e));
    for (const y of [4.65, 7.75]) f.window(...at(e, c), ...e.n, y, 1.7, 2.45, { frame: RED, fw: 0.04, out: 0.01, bars: [2, 0], bar: RED, thick: 0.09, lit: 0.45, depth: 0.16 });
    triple(e, c, 2.2, 2, BROWN); pier(e, 0.02, false); pier(e, e.len - 0.02, false);
    // The big balcony, a wall of brick with a blue coping, 1 m out on all three sides.
    const m = (x, u, v, d) => { const k = d / (1 + u.n[0] * v.n[0] + u.n[1] * v.n[1]); return [x[0] + (u.n[0] + v.n[0]) * k, x[1] + (u.n[1] + v.n[1]) * k]; }, S = 2.3;
    const line = (d, i = 0) => [at(a, a.len - S + i, 0), at(a, a.len - S + i, d), m(e.a, a, e, d), m(e.b, e, b, d), at(b, S - i, d), at(b, S - i, 0)], out = line(1), inn = line(0.82, 0.18);
    for (let i = 0; i < 5; i++) {
      const [q, w, x, y] = [out[i], out[i + 1], inn[i + 1], inn[i]], n = edge(q, w).n;
      f.quad(RED, V(q, 7.3), V(w, 7.3), V(w, 8.5), V(q, 8.5), [n[0], 0, n[1]]); f.quad(RED, V(y, 7.6), V(x, 7.6), V(x, 8.5), V(y, 8.5), [-n[0], 0, -n[1]]); f.quad(BLUE, V(q, 8.62), V(w, 8.62), V(x, 8.62), V(y, 8.62), UP);
      f.quad(BLUE, V(q, 8.5), V(w, 8.5), V(w, 8.62), V(q, 8.62), [n[0], 0, n[1]]); f.quad(BLUE, V(y, 8.5), V(x, 8.5), V(x, 8.62), V(y, 8.62), [-n[0], 0, -n[1]]);
    }
    for (const [y, dir, hex] of [[7.6, UP, DECK], [7.3, DOWN, PIER]]) for (const [i, j, k, l] of [[0, 1, 2, -1], [-1, 2, 3, -2], [-2, 3, 4, 5]]) { const g = (o) => V(o === -1 ? e.a : o === -2 ? e.b : out[o], y); f.quad(hex, g(i), g(j), g(k), g(l), dir); }
    const R = 1.02, arc = Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * -R, Math.sin((i / 8) * Math.PI) * R]);
    for (let i = 0; i < 8; i++) {
      const [q, w] = [arc[i], arc[i + 1]], u = [e.n[1] * (q[0] + w[0]) + e.n[0] * (q[1] + w[1]), 0, -e.n[0] * (q[0] + w[0]) + e.n[1] * (q[1] + w[1])], B = ([x, d], y, k = 1) => P(c + x * k, y, d * k);
      f.quad(RED, B(q, 4.35), B(w, 4.35), B(w, 5.35), B(q, 5.35), u); f.quad(RED, B(q, 4.6, 0.85), B(w, 4.6, 0.85), B(w, 5.47, 0.85), B(q, 5.47, 0.85), u.map((v) => -v)); f.quad(BLUE, B(q, 5.35), B(w, 5.35), B(w, 5.47), B(q, 5.47), u); f.quad(BLUE, B(q, 5.47), B(w, 5.47), B(w, 5.47, 0.85), B(q, 5.47, 0.85), UP);
      f.tri(DECK, P(c, 4.6, 0), B(q, 4.6), B(w, 4.6), UP); f.tri(PIER, P(c, 4.35, 0), B(q, 4.35), B(w, 4.35), DOWN);
    }
  };
  /** The bay beside a cut corner, from the pier at t0 to the corner at t1. */
  const beside = (e, t0, t1) => { const c = t0 + (t1 - t0) * 0.42, w = Math.min(1.5, Math.abs(t1 - t0) * 0.44); half(e, t0, t1, 0.9, 15.1); for (const y of SILLS) triple(e, c, y, 1.85, RED, w); lower(e, c, [0], false); };
  const base = (e) => { wall(e, 0, e.len, -drop, GF, BROWN); wall(e, 0, e.len, GF, VALLEY, RED); };

  // Fronts. Distances run from left to right as seen from the street.
  for (const e of [NORTH, NWC, WEST, WSOUTH, SWC, SBAYW, SMID, SBAYE, SEC, ESOUTH, EAST, NEC, edge(WE, D0), edge(D1, SW0), edge(S1, S2), edge(S3, S4), edge(SE0, F1), edge(F0, EE)]) base(e);
  const full = (e, c, kind) => { gable(e, c, BAY / 2, VALLEY); upper(e, c, kind === 'triple' || kind === 'door'); if (kind !== 'door') lower(e, c, [-1.45, 1.45]); };
  for (let k = 0; k <= 8; k++) pier(NORTH, HALF + k * BAY, k !== 5);
  for (let k = 0; k < 8; k++) full(NORTH, HALF + (k + 0.5) * BAY, k === 5 ? 'door' : k === 4 ? 'triple' : 'slim');
  beside(NORTH, HALF, 0); beside(NORTH, NORTH.len - HALF, NORTH.len);
  { // entrance: a dark porch with glazed doors, blue tiles between the windows above
    const c = HALF + 5.5 * BAY; put(NORTH, c, BAY - 0.72, 3.5, GF, 0.02, RED); wall(NORTH, c - BAY / 2 + 0.36, c + BAY / 2 - 0.36, -drop, 3.5, DARK, 0.02);
    f.window(...at(NORTH, c, 0.02), ...NORTH.n, 0.05, 3, 2.7, { frame: IRON, fw: 0.08, out: 0.04, bars: [3, 1], glass: DARK, bar: IRON, door: true, panes: true, depth: 0 });
    const P = on(NORTH); for (const [y0, y1] of [[5.2, 7.5], [8.9, 11]]) put(NORTH, c, 0.42, y0, y1, 0.05, ART); f.quad(ART, P(c - 0.5, 8.2, 0.05), P(c, 7.65, 0.05), P(c + 0.5, 8.2, 0.05), P(c, 8.75, 0.05), N(NORTH));
  }
  const side = (e, kinds) => kinds.forEach(([t0, t1]) => { pier(e, Math.min(Math.max(t0, 0.36), e.len - 0.36)); if (t1 !== undefined) full(e, (t0 + t1) / 2, 'slim'); });
  side(WEST, [[HALF, HALF + BAY], [HALF + BAY]]); beside(WEST, HALF, 0); half(WEST, HALF + BAY, WEST.len, 1, 15); put(WEST, WEST.len - 0.5, 0.42, 14.3, 14.83, 0.03, YELLOW);
  { const e = EAST.len; side(EAST, [[e - HALF - BAY, e - HALF], [e - HALF]]); beside(EAST, e - HALF, e); }
  side(WSOUTH, [[0, BAY], [BAY]]); beside(WSOUTH, BAY, WSOUTH.len);
  side(ESOUTH, [[HALF, HALF + BAY], [HALF + BAY]]); beside(ESOUTH, HALF, 0);
  side(SBAYW, [[HALF - 0.1, HALF + BAY - 0.1], [SBAYW.len]]); beside(SBAYW, HALF - 0.1, 0);
  side(SBAYE, [[0, BAY], [BAY]]); beside(SBAYE, BAY, SBAYE.len);
  for (const [a, e, b] of [[NORTH, NWC, WEST], [WSOUTH, SWC, SBAYW], [SBAYE, SEC, ESOUTH], [EAST, NEC, NORTH]]) corner(a, e, b);
  { // Haga Östergata between the end bays: a single gable, and a glazed bay over the doors
    const M = SMID.len, w = M / 6; full(SMID, 1.5 * w, 'slim'); for (let k = 1; k < 6; k++) pier(SMID, k * w);
    for (const k of [0, 2, 4, 5]) { upper(SMID, (k + 0.5) * w, false); lower(SMID, (k + 0.5) * w, [-1.45, 1.45]); }
    const c = 3.5 * w; f.window(...at(SMID, c), ...SMID.n, threshold(p, ...at(SMID, c), ...SMID.n, 2.6), 2.6, 2.5, { frame: IRON, fw: 0.08, out: 0.04, bars: [3, 1], glass: DARK, bar: IRON, door: true, panes: true });
    const r = [at(SMID, c - 2.4), at(SMID, c - 1.9, 1), at(SMID, c + 1.9, 1), at(SMID, c + 2.4)]; f.walls(r, 5, 14.4, PIER); f.quad(PIER, ...r.map((v) => V(v, 5)), DOWN);
    for (const y of [5.7, 8.9, 12.1]) f.window(...at(SMID, c, 1), ...SMID.n, y, 3.3, 2, { frame: IRON, fw: 0.05, out: 0.02, bars: [3, 1], bar: PIER, lit: 0.5, depth: 0.12 });
    f.quad(VERD, ...r.map((v) => V(v, 14.4)), UP); f.quad(SLATE, ...[at(SMID, c - 2.4), at(SMID, c + 2.4), at(SMID, c + 2.4, -2.4), at(SMID, c - 2.4, -2.4)].map(([x, z], i) => [x, i < 2 ? 14.4 : 14.9, z]), UP);
    for (const s of [-2.4, 2.4]) { const P = on(SMID); f.tri(SLATE, P(c + s, VALLEY, 0), P(c + s, 14.4, 0), P(c + s, EAVE, -BACK), along(SMID, s)); }
  }

  // Roofs. A steep slope behind the gables, then a gentle one: up to the lantern in the north, to the wall above the decks in the south.
  const mitre = (u, v, d) => { const k = d / (1 + u.n[0] * v.n[0] + u.n[1] * v.n[1]); return [v.a[0] - (u.n[0] + v.n[0]) * k, v.a[1] - (u.n[1] + v.n[1]) * k]; };
  const skirt = (e, a, b, y1 = EAVE) => f.quad(SLATE, V(e.a, VALLEY), V(e.b, VALLEY), V(b, y1), V(a, y1), [e.n[0] * 2, 1, e.n[1] * 2]);
  const T = NORTH.len, lan = (t, d) => at(NORTH, T - t, -d), HIGH = 16.2; // distances from the west here
  {
    const a0 = mitre(NORTH, NWC, BACK), a1 = mitre(NWC, WEST, BACK), b1 = mitre(EAST, NEC, BACK), b0 = mitre(NEC, NORTH, BACK), wS = at(WEST, WEST.len, -BACK), eS = at(EAST, 0, -BACK), yard = at(EAST, 0.15, -5.7), [A, B, C, D] = [lan(8.4, 10), lan(46.4, 10), lan(46.4, 17), lan(8.4, 17)], eT = C.map((v, i) => v + (eS[i] - v) * 0.496);
    skirt(NORTH, b0, a0); skirt(NWC, a0, a1); skirt(WEST, a1, wS); skirt(EAST, eS, b1); skirt(NEC, b1, b0);
    f.quad(SLATE, V(b0, EAVE), V(a0, EAVE), V(A, HIGH), V(B, HIGH), UP); f.tri(SLATE, V(a0, EAVE), V(a1, EAVE), V(A, HIGH), UP); f.quad(SLATE, V(a1, EAVE), V(wS, EAVE), V(D, HIGH), V(A, HIGH), UP); f.quad(SLATE, V(b1, EAVE), V(B, HIGH), V(C, HIGH), V(eS, EAVE), UP); f.tri(SLATE, V(b0, EAVE), V(b1, EAVE), V(B, HIGH), UP);
    f.quad(SLATE, V(A, HIGH), V(B, HIGH), V(C, HIGH), V(D, HIGH), UP); f.tri(SLATE, V(C, HIGH), V(eT, HIGH + (EAVE - HIGH) * 0.496), V(yard, 15.6), UP); // up to the stair tower
    // its walls towards the decks, with a pale coping on the slope, and the low roof below the lantern
    for (const [q, w, y0, y1] of [[WE, wS, VALLEY, EAVE], [wS, D, EAVE, HIGH], [C, yard, HIGH, 15.6]]) { f.quad(RED, V(q, LOWER), V(w, LOWER), V(w, y1), V(q, y0), [0, 0, 1]); const g = ([x, z], d) => [x, z + d]; f.quad(VERD, V(g(q, 0.05), y0 - 0.1), V(g(w, 0.05), y1 - 0.1), V(g(w, 0.05), y1 + 0.15), V(g(q, 0.05), y0 + 0.15), [0, 0, 1]); f.quad(VERD, V(g(q, 0.05), y0 + 0.15), V(g(w, 0.05), y1 + 0.15), V(g(w, -0.4), y1 + 0.15), V(g(q, -0.4), y0 + 0.15), UP); }
    const S = edge(D, C), P = on(S); wall(S, 0, S.len, 12, HIGH, SLATE); f.quad(SLATE, P(0, 13, 0), P(S.len, 13, 0), P(S.len, 12.5, 2.3), P(0, 12.5, 2.3), UP); wall(S, 0, S.len, LOWER, 12.5, RED, 2.3); for (const [t, s] of [[0, -1], [S.len, 1]]) f.quad(RED, P(t, LOWER, 0), P(t, LOWER, 2.3), P(t, 12.5, 2.3), P(t, 13, 0), along(S, s));

    // The lantern: glass walls and a glass saddle between four verdigris piers.
    const G0 = 16.45, G1 = 19, RIDGE = 20.9, r0 = lan(8.4, 13.5), r1 = lan(46.4, 13.5), ring = [A, D, C, B];
    f.walls(ring, HIGH, G0, SLATE); f.walls(ring, G0, G1, GLASS); f.band(ring, G1, G1 + 0.14, 0.12, VERD); f.band(ring, 17.65, 17.72, 0.03, VERD);
    for (const [q, w, s] of [[A, B, 1], [D, C, -1]]) {
      const dir = [NORTH.n[0] * s, 1.8, NORTH.n[1] * s], Y0 = G1 + 0.14; f.quad(PALE, V(q, Y0), V(w, Y0), V(r1, RIDGE), V(r0, RIDGE), dir);
      const K = 28, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), Q = (k, m) => mix(mix(V(q, Y0), V(w, Y0), k), mix(V(r0, RIDGE), V(r1, RIDGE), k), m).map((v, i) => (i === 1 ? v + 0.05 : v));
      for (let i = 0; i <= K; i++) { const k = Math.min(0.998, i / K); f.quad(VERD, Q(k, 0), Q(k + 0.002, 0), Q(k + 0.002, 1), Q(k, 1), dir); const e = edge(q, w), [x, z] = at(e, Math.min(e.len - 0.05, Math.max(0.05, e.len * k))); f.block(x, z, NORTH.n[0] * s, NORTH.n[1] * s, 0.07, G0, G1, 0.05, VERD); }
      f.quad(VERD, Q(0, 0.5), Q(1, 0.5), Q(1, 0.53), Q(0, 0.53), dir); f.quad(VERD, Q(0, 0.97), Q(1, 0.97), Q(1, 1), Q(0, 1), dir);
    }
    for (const [q, w, r, s] of [[A, D, r0, -1], [B, C, r1, 1]]) f.tri(GLASS, V(q, G1 + 0.14), V(w, G1 + 0.14), V(r, RIDGE), along(NORTH, -s));
    for (const [t, d] of [[8, 9.8], [46.8, 9.8], [46.8, 17.2], [8, 17.2]]) { post(NORTH, T - t, -d, 1, 15, 19.6, VERD); post(NORTH, T - t, -d, 1.2, 19.6, 19.8, VERD); const [x, z] = lan(t, d); p.ball(0.42, VERD, x, 20.2, z); }

    // The house on the roof behind a gable of brown brick, and the brick ventilation tower.
    const c = T - HALF - 3 * BAY, q = (t, d) => at(NORTH, t, -d), front = [q(c - 3.2, 0.35), q(c + 3.2, 0.35), q(c + 3.2, 4.6), q(c - 3.2, 4.6)];
    wall(NORTH, c - 2.4, c + 2.4, VALLEY, 14.02, BROWN, -0.06); { const e = edge(q(0, 0.06), q(T, 0.06)); gable(e, c, 2.4, 14, BROWN, 3.4); }
    f.walls(front, 12, 16.8, SLATE); f.quad(SLATE, ...front.map((v, i) => V(v, i < 2 ? 16.8 : 17.7)), UP); for (const s of [-3.2, 3.2]) f.tri(SLATE, V(q(c + s, 0.35), 16.8), V(q(c + s, 4.6), 16.8), V(q(c + s, 4.6), 17.7), along(NORTH, s)); f.quad(SLATE, V(front[2], 16.8), V(front[3], 16.8), V(front[3], 17.7), V(front[2], 17.7), N(NORTH, -1));
    const oct = [q(c - 4.4, 4.2), q(c + 4.4, 4.2), q(c + 6.4, 6), q(c + 6.4, 9.6), q(c - 6.4, 9.6), q(c - 6.4, 6)], in2 = [q(c - 3.2, 6), q(c + 3.2, 6), q(c + 4.6, 7.2), q(c + 4.6, 9.2), q(c - 4.6, 9.2), q(c - 4.6, 7.2)]; f.walls(oct, 14.5, 16.7, SLATE); f.slope(oct, in2, 16.7, 18, SLATE); p.prism(in2, 17.9, 18, SLATE, SLATE);
    post(NORTH, c, -8, 2.5, 16, 18.8, SLATE); post(NORTH, c, -8, 1.9, 18.8, 21.8, RED); post(NORTH, c, -8, 2.1, 21.8, 21.95, VERD);
    for (const [dx, dz, n] of [[0, 0.95, NORTH.n], [0, -0.95, NORTH.n.map((v) => -v)], [0.95, 0, [NORTH.n[1], -NORTH.n[0]]], [-0.95, 0, [-NORTH.n[1], NORTH.n[0]]]]) {
      const [x, z] = at(NORTH, c + dx, -8 + dz), Q = onto(x, z, n), dir = [n[0], 0, n[1]]; f.quad(DARK, Q(-0.7, 19.5, 0.02), Q(0.7, 19.5, 0.02), Q(0.7, 21.4, 0.02), Q(-0.7, 21.4, 0.02), dir);
      for (const s of [-1, 1]) f.quad(RED, Q(-0.7 * s, 19.5, 0.07), Q(-0.42 * s, 19.5, 0.07), Q(0.7 * s, 21.4, 0.07), Q(0.42 * s, 21.4, 0.07), dir);
    }
  }
  const BACKW = edge(SE0, SW0), top = (t) => { const s = Math.min(t, BACKW.len - t); return s < 2 ? VALLEY + (s / 2) * (EAVE - VALLEY) : Math.min(HIGH, EAVE + ((s - 2) / 7) * (HIGH - EAVE)); };
  {
    const P = on(BACKW), M = BACKW.len, ks = [0, 2, 9, M - 9, M - 2, M];
    for (let i = 0; i < 5; i++) { const [a, b] = [ks[i], ks[i + 1]]; f.quad(RED, P(a, LOWER - 1), P(b, LOWER - 1), P(b, top(b)), P(a, top(a)), N(BACKW)); f.quad(VERD, P(a, top(a) - 0.1, 0.05), P(b, top(b) - 0.1, 0.05), P(b, top(b) + 0.15, 0.05), P(a, top(a) + 0.15, 0.05), N(BACKW)); f.quad(VERD, P(a, top(a) + 0.15, 0.05), P(b, top(b) + 0.15, 0.05), P(b, top(b) + 0.15, -0.4), P(a, top(a) + 0.15, -0.4), UP); f.quad(VERD, P(a, top(a) - 0.1, -0.4), P(b, top(b) - 0.1, -0.4), P(b, top(b) + 0.15, -0.4), P(a, top(a) + 0.15, -0.4), N(BACKW, -1)); }
    const w0 = at(BACKW, M - 1.9), w1 = mitre(WSOUTH, SWC, BACK), w2 = mitre(SWC, SBAYW, BACK), w3 = at(SBAYW, SBAYW.len, -BACK), e0 = at(BACKW, 1.9), e1 = mitre(SEC, ESOUTH, BACK), e2 = mitre(SBAYE, SEC, BACK), e3 = at(SBAYE, 0, -BACK), m0 = at(SMID, 0, -BACK), m1 = at(SMID, SMID.len, -BACK), h0 = at(BACKW, M - 9), h1 = at(BACKW, 9);
    skirt(WSOUTH, w0, w1); skirt(SWC, w1, w2); skirt(SBAYW, w2, w3); skirt(SMID, m0, m1); skirt(SBAYE, e3, e2); skirt(SEC, e2, e1); skirt(ESOUTH, e1, e0);
    const roof = (...q) => f.quad(SLATE, ...q, UP), M0 = edge(m0, m1), lw = at(M0, -7.2), le = at(M0, SMID.len + 7.2);
    roof(V(m0, EAVE), V(m1, EAVE), V(h1, HIGH), V(h0, HIGH));
    for (const [s0, l, a, b, c, h, m] of [[w0, lw, w1, w2, w3, h0, m0], [e0, le, e1, e2, e3, h1, m1]]) { f.tri(SLATE, V(m, EAVE), V(l, EAVE), V(h, HIGH), UP); f.tri(SLATE, V(l, EAVE), V(s0, EAVE), V(h, HIGH), UP); f.quad(SLATE, V(l, EAVE), V(m, EAVE), V(c, EAVE), V(b, EAVE), UP); f.tri(SLATE, V(l, EAVE), V(b, EAVE), V(a, EAVE), UP); f.tri(SLATE, V(l, EAVE), V(a, EAVE), V(s0, EAVE), UP); }
    // sides of the end bays above the lower eaves between them
    for (const [q, c, m, r, s] of [[S1, w3, m0, S2, 1], [S4, e3, m1, S3, -1]]) f.quad(SLATE, V(q, VALLEY), V(c, EAVE), V(m, EAVE), V(r, VALLEY), along(SMID, s));
    // two low rooms on posts over the edge of the decks
    for (const [t0, t1] of [[M - 24.8, M - 10.6], [9, 17.4]]) {
      const r = [at(BACKW, t0, 0), at(BACKW, t1, 0), at(BACKW, t1, 2.6), at(BACKW, t0, 2.6)], y = [14.9, 14.9, 13.8, 13.8]; f.walls(r, 11.1, 13.8, RED); f.quad(PIER, ...r.map((v) => V(v, 11.1)), DOWN); f.quad(SLATE, ...r.map((v, i) => V(v, y[i])), UP);
      for (const [a, b, s] of [[r[0], r[3], -1], [r[1], r[2], 1]]) f.tri(RED, V(a, 13.8), V(b, 13.8), V(a, 14.9), along(BACKW, s)); for (const t of [t0 + 0.3, (t0 + t1) / 2, t1 - 0.3]) post(BACKW, t, 2.35, 0.16, LOWER, 11.1, PIER);
    }
  }

  // The middle wing with its low saddle, and the decks on two levels beside it.
  const m = [L(-529, 860.5), L(-531, 892.6), L(-519.9, 893.4), L(-518, 861.3)], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], MW = edge(m[0], m[1]), ME = edge(m[2], m[3]), rN = mid(m[0], m[3]), rS = mid(m[1], m[2]);
  for (const [e, a, b] of [[MW, rN, rS], [ME, rS, rN]]) {
    wall(e, 0, e.len, LOWER - 1, 15, RED); f.quad(SLATE, V(e.a, 15), V(e.b, 15), V(b, 16.4), V(a, 16.4), [e.n[0] * 0.3, 1, e.n[1] * 0.3]); put(e, e.len / 2, e.len, 14.8, 14.99, 0.18, VERD);
    for (const t of [6, 13, 20, 27]) f.window(...at(e, t), ...e.n, 11.6, 0.8, 1.1, { frame: DARK, fw: 0.05, out: 0.01, bars: [0, 0], depth: 0.2 });
    for (const t of [9.5, 12, 18.5, 20.5]) post(e, t, -2.6, 1.1, 15.3, 16.5, SLATE, LINE);
  }
  f.tri(RED, V(m[0], 15), V(m[3], 15), V(rN, 16.4), [0, 0, -1]); f.tri(RED, V(m[1], 15), V(m[2], 15), V(rS, 16.4), [0, 0, 1]);
  const STEP = 0.5; // the decks change level half way between the two houses
  for (const [out, inner, flip] of [[WDECK, MW, false], [EDECK, ME, true]]) {
    // e = the street wall; k runs from north to south along it, the deck begins under the northern house
    const n = (e, k) => at(e, flip ? e.len * (1 - k) : e.len * k, -0.34), q0 = n(out, -0.18), q1 = n(out, STEP), q2 = n(out, 1), i0 = n(inner, -0.18), i1 = n(inner, STEP), i2 = n(inner, 1), y0 = UPPER;
    f.quad(DECK, V(q0, y0), V(q1, y0), V(i1, y0), V(i0, y0), UP); f.quad(DECK, V(q1, LOWER), V(q2, LOWER), V(i2, LOWER), V(i1, LOWER), UP); f.quad(DECK, V(q1, LOWER), V(i1, LOWER), V(i1, y0), V(q1, y0), [0, 0, 1]);
    const e = flip ? edge(i1, q1) : edge(q1, i1), g = 0.28 * e.len, w = 5.6, P = on(e); // railing along the step, with a ramp down through it
    for (const [a, b] of [[0.4, g], [g + w, e.len - 0.1]]) { for (const y of [0.5, 1]) p.limb(P(a, y0 + y), P(b, y0 + y), 0.025, 0.025, IRON, 4); for (let t = a; t <= b; t += 1.6) p.limb(P(t, y0), P(t, y0 + 1), 0.025, 0.025, IRON, 4); }
    const s = P(0, 0, 1)[2] > P(0, 0, 0)[2] ? 1 : -1, R = [[g, y0 + 0.01, 0], [g + w, y0 + 0.01, 0], [g + w, LOWER + 0.01, 8 * s], [g, LOWER + 0.01, 8 * s]]; f.quad(DECK, ...R.map((v) => P(...v)), UP);
    for (const [t, u] of [[g, -1], [g + w, 1]]) f.tri(RED, P(t, LOWER, 0), P(t, y0, 0), P(t, LOWER, 8 * s), along(e, u));
    for (const [k0, k1, y] of [[0.1, STEP - 0.03, y0], [STEP + 0.35, 0.93, LOWER]]) { // painted bays along the street
      const K = Math.round(((k1 - k0) * out.len) / 2.5); for (let i = 0; i <= K; i++) { const t = (k0 + ((k1 - k0) * i) / K) * out.len, tt = flip ? out.len - t : t, A = (a, d) => V(at(out, a, d), y + 0.02); f.quad(LINE, A(tt, -0.6), A(tt + 0.1, -0.6), A(tt + 0.1, -5.2), A(tt, -5.2), UP); }
    }
    // Street wall: buttresses with a yellow disc, small square windows, a rail between the heads.
    const E = out.len, fins = [0, 1, 2, 3, 4].map((i) => (flip ? E - 3 - i * 5.8 : 3 + i * 5.9)), D = on(out);
    wall(out, 0, E, -drop, 2.2, BROWN); wall(out, 0, E, 2.2, RIM, RED); f.quad(RED, D(0, LOWER, -0.35), D(E, LOWER, -0.35), D(E, RIM, -0.35), D(0, RIM, -0.35), N(out, -1)); for (const [a, b] of flip ? [[0, E]] : [[0, E - 6.1], [E - 0.3, E]]) { f.quad(VERD, D(a, RIM, 0.06), D(b, RIM, 0.06), D(b, RIM, -0.4), D(a, RIM, -0.4), UP); put(out, (a + b) / 2, b - a, RIM - 0.2, RIM, 0.06, VERD); } // the stair tower stands in the gap
    for (const t of fins) { put(out, t, 0.85, -drop, 2.2, 0.2, BROWN); put(out, t, 0.85, 2.2, RIM, 0.2, RED); post(out, t, -0.07, 0.85, RIM - 0.2, 12.2, RED); post(out, t, -0.07, 0.98, 12.2, 12.35, VERD); const [x, z] = at(out, t); p.disc(0.27, YELLOW, x, 11.75, z, ...out.n, 0.4); }
    const heads = [...fins].sort((a, b) => a - b); heads.forEach((t, i) => { const u = heads[i + 1]; if (!u) return; const l = u - t - 0.85, y = (k) => 12.05 - Math.pow(2 * k - 1, 2) * 0.45, c = (k) => t + 0.42 + l * k, B = 6; for (let j = 0; j < B; j++) for (const s of [1, -1]) f.quad(IRON, D(c(j / B), y(j / B) - 0.05, -0.17), D(c((j + 1) / B), y((j + 1) / B) - 0.05, -0.17), D(c((j + 1) / B), y((j + 1) / B), -0.17), D(c(j / B), y(j / B), -0.17), N(out, s)); for (let j = 1; j < 9; j++) for (const s of [1, -1]) f.quad(IRON, D(c(j / 9) - 0.015, RIM, -0.17), D(c(j / 9) + 0.015, RIM, -0.17), D(c(j / 9) + 0.015, y(j / 9), -0.17), D(c(j / 9) - 0.015, y(j / 9), -0.17), N(out, s)); });
    const sq = (t, y) => f.window(...at(out, t), ...out.n, y, 0.5, 0.85, { frame: RED, fw: 0.03, out: 0.005, bars: [0, 0], glass: DARK, depth: 0.25 });
    heads.forEach((t, i) => { const u = heads[i + 1], c = u ? (t + u) / 2 : t + 2.6, k = (flip ? E - c : c) / E < 0.42 ? 0 : 1.4; if (c < E - 1) for (const y of k ? [9.4 - k, 6.6 - k] : [9.4, 6.6, 3.8]) sq(c, y); });
    if (!flip) { const c = 23.9; put(out, c, 4, -drop, 0, 0.02, BROWN); f.window(...at(out, c), ...out.n, 0.0, 3.6, 2.9, { frame: BROWN, fw: 0.2, out: 0.03, arch: 0.7, bars: [5, 3], glass: DARK, bar: IRON, depth: 0.32 }); }
  }

  // Two stair towers of the same shape: at Östra Skansgatan by the southern house, at Skolgatan by the northern one.
  const tower = (e, c, foot) => {
    const H = 2.9, h = 1.3, Q = (u, v) => at(e, c + u, v - H), sq = (r) => [[-r, r], [r, r], [r, -r], [-r, -r]].map(([u, v]) => Q(u, v)), SILL = 14.5, TOP = 17;
    f.walls(sq(H), -drop, foot, BROWN); f.walls(sq(H), foot, SILL, RED); f.walls(sq(h), SILL, 21, RED); f.band(sq(h), 21, 21.15, 0.16, VERD); f.slope(sq(h + 0.16), sq(0.75), 21.15, 21.9, VERD); f.slope(sq(0.75), sq(0.04), 21.9, 23, VERD);
    for (const [ux, uz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { // each side: a slope of dark sheet between two corner piers, and a yellow disc above
      const dir = [e.n[1] * ux + e.n[0] * uz, 0, -e.n[0] * ux + e.n[1] * uz], W = (u, v) => Q(ux * v + uz * u, uz * v - ux * u); f.quad(SLATE, V(W(-1.2, H), SILL), V(W(1.2, H), SILL), V(W(1.2, h), 16.7), V(W(-1.2, h), 16.7), [dir[0], 0.7, dir[2]]);
      const [x, z] = W(0, h); p.disc(0.68, VERD, x, 19.9, z, dir[0], dir[2], 0.04); p.disc(0.6, YELLOW, x, 19.9, z, dir[0], dir[2], 0.07); f.window(x, z, dir[0], dir[2], 17.6, 0.4, 0.5, { frame: RED, fw: 0.03, out: 0.005, bars: [0, 0], glass: DARK, depth: 0.15 });
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const R = (u, v, y) => V(Q(a * u, b * v), y), out = (u, v, y = 0) => [(e.n[1] * a * u + e.n[0] * b * v), y, (-e.n[0] * a * u + e.n[1] * b * v)], g = 1.2;
      f.quad(RED, R(g, H, SILL), R(H, H, SILL), R(H, H, TOP), R(g, H, TOP), out(0, 1)); f.quad(RED, R(H, g, SILL), R(H, H, SILL), R(H, H, TOP), R(H, g, TOP), out(1, 0));
      f.quad(RED, R(g, H, SILL), R(g, h, SILL), R(g, h, TOP), R(g, H, TOP), out(-1, 0)); f.quad(RED, R(H, g, SILL), R(h, g, SILL), R(h, g, TOP), R(H, g, TOP), out(0, -1));
      f.tri(VERD, R(g, H, TOP), R(H, H, TOP), R(h, h, 18.9), out(0, 1, 1)); f.tri(VERD, R(H, H, TOP), R(H, g, TOP), R(h, h, 18.9), out(1, 0, 1)); f.tri(VERD, R(g, H, TOP), R(g, h, TOP), R(h, h, 18.9), out(-1, 0)); f.tri(VERD, R(H, g, TOP), R(h, g, TOP), R(h, h, 18.9), out(0, -1));
    }
    put(e, c, 0.3, 13.2, 13.5, 0.01, DARK);
  };
  tower(WDECK, WDECK.len - 3.2, 2.2); tower(EAST, 2.88, GF); // the brown foot as high as that of the wall it stands in
}
