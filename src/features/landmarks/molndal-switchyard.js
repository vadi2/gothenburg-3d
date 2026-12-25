// The power yard at Flöjelbergsgatan in Mölndal: a transformer in the open and one between high walls of concrete, the lattice gantries with the lines between them,
// breakers and disconnectors in rows of three on gravel, the long low house of the station, and the fence round it all.
// Places are read off the city's aerial photo of 2021, heights off the shadows there (1.3 m east and 0.9 m north for each metre). What the apparatus looks like up close, and
// the walls of the house, are guesses. The lines that leave the yard are not there: nothing in the game would carry them on. docs/reference/molndal-edge.md
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { strip } from './botanical-yard.js';
import { at, edges } from './facade.js';

const ZINC = paint('#a3a8a8', 0), PALE = paint('#b9bdbb', 0), TANK = paint('#8d9896', 0), DARK = paint('#4a4f50', 0), CLAY = paint('#8c8e8c', 0), WIRE = paint('#5a5e5f', 0), CONCRETE = paint('#a8a59c', 'step'), LID = paint('#c4c2ba', 'step');
const BRICK = paint('#a58f68', 'brick'), FOOT = paint('#8a877f', 'step'), FELT = paint('#74777a', 'roofing'), GREEN = paint('#4d5f57', 0), WHITE = paint('#d9dbd7', 0), YELLOW = paint('#d8b52f', 0);
const FROM = [2790, 3890], here = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]), spot = (x, z) => [x - FROM[0], z - FROM[1]];
const S = [0.306, 0.952], E = [0.952, -0.306]; // along the gantries, and across them to the east
const by = ([x, z], s, e) => [x + S[0] * s + E[0] * e, z + S[1] * s + E[1] * e];
const box = (o, s, e, ds = 0, de = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => by(o, ds + (u * s) / 2, de + (v * e) / 2));

const HOUSE = here([[2752.3, 3875.3], [2757.5, 3873.7], [2762, 3888], [2763, 3887.7], [2765.7, 3895.6], [2764.6, 3896], [2769, 3910.6], [2763.6, 3912.3], [2759.1, 3897.4], [2758, 3897.8], [2755.6, 3890], [2756.7, 3889.7]]);
const PIT = here([[2774.1, 3900.3], [2781.1, 3898.1], [2785, 3910.6], [2778, 3912.8]]), WALLS = 4.2; // concrete round the southern transformer
const OPEN = spot(2769.4, 3869.6), SHUT = spot(2779.6, 3905.4);
const GANTRIES = [ // from, to, how high the beam, how high the posts, where these stand (shares of the length)
  { a: spot(2771, 3880), b: spot(2785.3, 3923.2), beam: 14, top: 16, posts: [0, 0.26, 1] },
  { a: spot(2799.2, 3855), b: spot(2816.6, 3913), beam: 12, top: 14.5, posts: [0, 0.21, 0.6, 0.8, 1] },
  { a: spot(2782.2, 3848.2), b: spot(2796, 3844), beam: 9, top: 9.6, posts: [0, 1] },
  { a: spot(2793, 3882.4), b: spot(2801, 3880.3), beam: 9, top: 9.6, posts: [0, 1] },
  { a: spot(2803.3, 3917.3), b: spot(2816.6, 3913), beam: 9, top: 9.6, posts: [0] },
];
const FEET = GANTRIES.map(({ a, b, posts }) => posts.map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]));
const BAYS = [[2784.4, 3866.4], [2790.6, 3877.6], [2793, 3888.4], [2795.6, 3899.8]].map(([x, z]) => spot(x, z)); // the switchgear: three poles a bay, 2.1 m apart
const BARE = [[2800, 3912], [2805.4, 3885]].map(([x, z]) => spot(x, z)); // foundations with nothing on them
const DUCTS = [[[2773.5, 3850], [2794, 3918.5], 0.45, LID], [[2801.2, 3842.4], [2811.2, 3872.8], 0.2, CONCRETE], [[2814, 3875], [2838.6, 3918], 0.2, CONCRETE], [[2786, 3860], [2789.4, 3869], 0.25, LID]].map(([a, b, w, hex]) => [spot(...a), spot(...b), w, hex]);
const BLOCKS = [[[2752, 3861.4], 1.3, 3.6, 1.6, PALE], [[2768.3, 3918.2], 1.4, 3.4, 1.7, WHITE], [[2773, 3889], 1.6, 2.6, 0.7, CONCRETE], [[2789.2, 3934], 1.4, 1.6, 0.35, CONCRETE], [[2806.7, 3928.4], 1.3, 1.4, 0.9, CONCRETE], [[2820.6, 3924.4], 1.4, 1.4, 0.3, CONCRETE],
  [[2832, 3920.8], 1.2, 1.3, 0.8, CONCRETE], [[2828.2, 3909.4], 1, 1.4, 1.2, CONCRETE], [[2817.6, 3875], 0.9, 1.5, 1.1, PALE], [[2807.2, 3840.4], 0.9, 1.3, 1.2, CONCRETE], [[2772.4, 3914.4], 1, 1.2, 1, PALE]].map(([o, s, e, h, hex]) => [box(spot(...o), s, e), h, hex]);
const FENCE = here([[2806.2, 3939.4], [2855, 3926.2], [2804, 3830.6], [2729.2, 3855.2], [2756.6, 3953.8], [2761.8, 3952.3], [2767.2, 3950.7], [2799.4, 3941.4], [2806.2, 3939.4]]), GATES = [5, 7]; // round from the main gate; the pieces that are gates, both shut
const TALL = 2.4;

const soup = new Map(); // colour -> triangles of thin things, handed over at the end of build()
const put = (hex, ...v) => { let l = soup.get(hex); if (!l) soup.set(hex, l = []); for (const [x, y, z] of v) l.push(x, y, z); };
/** A thin bar with n sides and no ends: a third of the triangles of p.limb(). */
function bar(a, b, r, hex, n = 3) {
  const d = [0, 1, 2].map((k) => b[k] - a[k]), l = Math.hypot(...d), [x, y, z] = d.map((v) => v / l), h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] : [1, 0, 0];
  const w = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]], P = (o, i) => { const t = (i / n + 0.125) * 2 * Math.PI, c = Math.cos(t) * r, s = Math.sin(t) * r; return [0, 1, 2].map((k) => o[k] + u[k] * c + w[k] * s); };
  for (let i = 0; i < n; i++) { const [p, q, s, t] = [P(a, i), P(a, i + 1), P(b, i + 1), P(b, i)]; put(hex, p, q, s, p, s, t); }
}
/** A disc of porcelain round x, z: a flat cone above and one below. */
function disc([x, y, z], r, h, hex = CLAY, n = 7) {
  const P = (i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y, z + r * Math.sin((i / n) * 2 * Math.PI)];
  for (let i = 0; i < n; i++) put(hex, P(i + 1), P(i), [x, y + h, z], P(i), P(i + 1), [x, y - h * 0.6, z]);
}

export default [{
  name: 'The power yard in Mölndal', at: [2761, 3892], gone: [[2780, 3905]], origin: FROM, heading: 0, door: [10, 20], fine: true, open: true, tall: 14,
  solids: [HOUSE, PIT, box(OPEN, 9, 5), ...FEET.flat().map((o) => box(o, 0.9, 0.9)), ...BAYS.map((o) => box(o, 5.6, 7.4)), ...BLOCKS.map(([r]) => r)],
  fences: FENCE.slice(1).map((b, i) => strip(FENCE[i], b, 0.06)), build,
}];

function build(p, f) {
  const Y = ([x, z], h) => [x, p.ground(x, z) + h, z], low = (r) => Math.min(...r.map((v) => p.ground(...v))), high = (r) => Math.max(...r.map((v) => p.ground(...v)));
  const wire = (a, b, sag, r = 0.02) => { // hangs in six pieces
    const P = (t) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? 4 * sag * t * (1 - t) : 0));
    for (let i = 0; i < 6; i++) bar(P(i / 6), P((i + 1) / 6), r, WIRE);
  };
  /** Ribbed porcelain, upright from y on. */
  const insulator = (x, y, z, h, r = 0.09) => {
    bar([x, y, z], [x, y + h, z], r, CLAY, 6);
    for (let k = 0, n = Math.round(h / 0.2); k < n; k++) disc([x, y + ((k + 0.4) * h) / n, z], r * 2, 0.1);
  };

  /** Four legs and a plate on a foundation; returns the middle of the plate. */
  const stand = (c, h, w = 0.4) => {
    const y = p.ground(...c);
    p.prism(box(c, w + 0.3, w + 0.3), y - 0.4, y + 0.18, CONCRETE, CONCRETE);
    for (const [x, z] of box(c, w, w)) bar([x, y + 0.1, z], [x, y + h, z], 0.035, ZINC, 4);
    p.prism(box(c, w + 0.1, w + 0.1), y + h, y + h + 0.08, ZINC, ZINC);
    return [c[0], y + h + 0.08, c[1]];
  };

  station(p, f, low(HOUSE), high(HOUSE));

  GANTRIES.forEach((g, i) => {
    const l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]), u = [(g.b[0] - g.a[0]) / l, (g.b[1] - g.a[1]) / l], level = low(FEET[i]);
    for (const o of FEET[i]) mast(p, o, p.ground(...o), level + g.beam, level + g.top, u);
    truss(p, g.a, u, l, level + g.beam);
  });

  // Three lines a bay on strings of glass discs: from the high gantry over the lane to the one in the east, and down to the breakers. The northern bay is fed by its transformer alone
  const [A, B] = GANTRIES, yA = low(FEET[0]) + A.beam, yB = low(FEET[1]) + B.beam, SAG = 0.7, poles = BAYS.map((o) => [-2.1, 0, 2.1].map((d) => Y(by(o, d, 0.6), 4.4)));
  const string = (from, to) => { wire(from, to, 0, 0.012); for (let k = 1; k < 8; k++) disc([0, 1, 2].map((q) => from[q] + ((to[q] - from[q]) * k) / 8), 0.13, 0.07); };
  BAYS.forEach((_, i) => [-2.1, 0, 2.1].forEach((d, k) => {
    const s = 11 * i + d, east = [B.a[0] + S[0] * (s + 13), yB - 0.4, B.a[1] + S[1] * (s + 13)], pole = poles[i][k];
    if (!i) { const end = [0, 1, 2].map((q) => east[q] + (pole[q] - east[q]) * 0.12); string(east, end); wire(end, pole, 0.4); return; }
    const west = [A.a[0] + S[0] * (s + 0.5), yA - 0.4, A.a[1] + S[1] * (s + 0.5)], mix = (t, y) => [west[0] + (east[0] - west[0]) * t, y, west[2] + (east[2] - west[2]) * t];
    const q0 = mix(0.07, west[1] - 0.35), q1 = mix(0.93, east[1] - 0.35), t = 0.5, hang = [0, 1, 2].map((q) => q0[q] + (q1[q] - q0[q]) * t);
    string(west, q0); string(east, q1); wire(q0, q1, SAG);
    hang[1] -= SAG; wire(hang, pole, 0, 0.014);
  }));

  for (const o of BAYS) for (const d of [-2.1, 0, 2.1]) {
    const breaker = stand(by(o, d, 0.6), 2.1), sensor = stand(by(o, d, -1), 2.1, 0.32), blade = [2.5, 3.4].map((e) => stand(by(o, d, e), 2.4, 0.3));
    insulator(breaker[0], breaker[1], breaker[2], 1.1); p.cyl(0.1, 0.1, 0.12, 8, ZINC, breaker[0], breaker[1] + 1.15, breaker[2]); insulator(breaker[0], breaker[1] + 1.2, breaker[2], 0.95, 0.11); p.cyl(0.13, 0.13, 0.12, 8, ZINC, breaker[0], breaker[1] + 2.2, breaker[2]);
    p.prism(box(by(o, d, 0.25), 0.45, 0.4), breaker[1] - 1.5, breaker[1] - 0.6, PALE, PALE); // its drive
    p.cyl(0.2, 0.22, 0.5, 10, TANK, sensor[0], sensor[1] + 0.25, sensor[2]); insulator(sensor[0], sensor[1] + 0.5, sensor[2], 1.2, 0.1); p.cyl(0.18, 0.18, 0.3, 10, TANK, sensor[0], sensor[1] + 1.85, sensor[2]);
    for (const [x, y, z] of blade) insulator(x, y, z, 1.15);
    const tip = blade.map(([x, y, z]) => [x, y + 1.2, z]); p.limb(tip[0], tip[1], 0.03, 0.03, PALE, 5);
    wire([sensor[0], sensor[1] + 2, sensor[2]], [breaker[0], breaker[1] + 2.25, breaker[2]], 0.12, 0.014); wire([breaker[0], breaker[1] + 1.15, breaker[2]], tip[0], 0.1, 0.014);
  }
  for (const o of BARE) for (const d of [-2.1, 0, 2.1]) for (const e of [-1.8, 1.8]) { const r = box(by(o, d, e), 0.6, 0.6); p.prism(r, low(r) - 0.4, high(r) + 0.2, CONCRETE, CONCRETE); }

  for (const [o, bay] of [[OPEN, 0], [SHUT, 3]]) transformer(p, o, p.ground(...o), insulator).forEach((tip, k) => wire(tip, poles[bay][k], 0.1, 0.014));
  const y0 = low(PIT) - 0.5, y1 = high(PIT) + WALLS;
  edges(PIT).forEach((e, i) => { if (i % 2) p.prism(strip(e.a, e.b, 0.2), y0, y1, CONCRETE, CONCRETE); else p.prism(strip(at(e, 0.2), at(e, e.len - 0.2), 0.2), y0, y1 - (i ? 1.6 : 0), CONCRETE, CONCRETE); }); // the southern one is lower
  // Pipes with the cables, on trestles from the house to the low bushings of both; into the pit they go over its wall
  for (const [a, o, h, trestles] of [[spot(2757.6, 3874.4), OPEN, 4.2, [0.3, 0.62, 0.93]], [spot(2767.6, 3908.6), SHUT, 4.7, [0.4]]]) {
    const b = by(o, 1.3, -1.7), floor = p.ground(...o);
    for (const d of [-0.7, 0, 0.7]) { const end = Y(by(b, d, 0), h), [x, z] = by(o, 1.3 + d, -1.1); p.limb(Y(by(a, d, 0), h), end, 0.09, 0.09, PALE, 6); p.limb(end, [x, floor + 3.5, z], 0.05, 0.05, PALE, 5); }
    for (const t of trestles) {
      const c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (const d of [-0.8, 0.8]) bar(Y(by(c, d, 0), -0.3), Y(by(c, d, 0), h - 0.1), 0.06, ZINC, 4);
      bar(Y(by(c, -1, 0), h - 0.14), Y(by(c, 1, 0), h - 0.14), 0.06, ZINC, 4);
    }
  }

  for (const [a, b, w, hex] of DUCTS) { // lids over the cables, following the ground
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6), P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], side = [E[0], 0, E[1]];
    for (let k = 0; k < n; k++) {
      const [q0, q1, q2, q3] = strip(P(k / n), P((k + 0.985) / n), w), h = 0.09 + 0.012 * hash01(k);
      f.quad(hex, Y(q0, h), Y(q1, h), Y(q2, h), Y(q3, h), [0, 1, 0]);
      f.quad(hex, Y(q0, -0.2), Y(q1, -0.2), Y(q1, h), Y(q0, h), side); f.quad(hex, Y(q3, -0.2), Y(q2, -0.2), Y(q2, h), Y(q3, h), side.map((v) => -v));
    }
  }
  BLOCKS.forEach(([r, h, hex], i) => { p.prism(r, low(r) - 0.3, high(r) + h, hex, hex); if (i < 2) p.prism(p.grow(r, 0.08), high(r) + h, high(r) + h + 0.08, hex, hex); });
  fence(p, f, Y);
  for (const [hex, l] of soup) p.tris(l, hex);
  soup.clear();
}

/** The house: one tall storey for the switchgear, hardly a window. */
function station(p, f, lowest, y) {
  const top = y + 6, E = edges(HOUSE);
  p.prism(HOUSE, lowest - 0.6, y + 0.4, FOOT, FOOT); p.prism(HOUSE, y + 0.4, top, BRICK, BRICK); p.prism(p.grow(HOUSE, 0.12), top, top + 0.3, DARK, FELT);
  for (const e of E) {
    if (e.len < 4) continue;
    const n = Math.max(1, Math.floor(e.len / 3.6));
    for (let k = 0; k < n; k++) { const [x, z] = at(e, (e.len * (k + 0.5)) / n); f.window(x, z, ...e.n, y + 4.1, 1.5, 0.8, { frame: DARK, fw: 0.07, bars: [1, 0], lit: 0.05 }); }
  }
  for (const [i, t] of [[1, 5], [5, 4], [5, 12]]) f.block(...at(E[i], t), ...E[i].n, 1.8, y + 0.35, y + 2.75, 0.06, GREEN); // steel doors to the yard
  f.block(...at(E[1], 5), ...E[1].n, 0.03, y + 0.35, y + 2.75, 0.075, DARK);
  for (let k = 0; k < 13; k++) { const t = (k + 0.5) / 13, o = [-34.7 + 10.8 * t + (k % 2 ? 1 : -0.6), -13.5 + 33 * t]; p.cyl(0.4, 0.45, 0.35, 8, WHITE, o[0], top + 0.45, o[1]); } // small round roof lights
}

/** Lattice post of four angles, narrower towards its top. */
function mast(p, o, y, beam, top, u) {
  const v = [-u[1], u[0]], C = (k, h) => { const w = 0.42 - 0.2 * ((h - y) / (top - y)), a = k === 0 || k === 3 ? -w : w, b = k < 2 ? -w : w; return [o[0] + u[0] * a + v[0] * b, h, o[1] + u[1] * a + v[1] * b]; };
  const base = [0, 1, 2, 3].map((k) => { const [x, , z] = C(k, y); return [x, z]; });
  p.prism(p.grow(base, 0.25), y - 0.5, y + 0.25, CONCRETE, CONCRETE);
  const n = Math.round((top - y) / 1.1);
  for (let k = 0; k < 4; k++) {
    bar(C(k, y), C(k, top), 0.05, ZINC, 4);
    for (let i = 0; i < n; i++) { const h = (j) => y + 0.25 + ((top - y - 0.25) * j) / n; bar(C(i % 2 ? k : (k + 1) % 4, h(i)), C(i % 2 ? (k + 1) % 4 : k, h(i + 1)), 0.022, ZINC); }
  }
}

/** Lattice beam of the same angles, level. */
function truss(p, a, u, l, y) {
  const v = [-u[1], u[0]], n = Math.round(l / 1), C = (k, t) => { const b = k < 2 ? -0.4 : 0.4; return [a[0] + u[0] * t + v[0] * b, y + (k === 1 || k === 2 ? 0.4 : -0.4), a[1] + u[1] * t + v[1] * b]; };
  for (let k = 0; k < 4; k++) {
    bar(C(k, 0), C(k, l), 0.045, ZINC, 4);
    for (let i = 0; i < n; i++) bar(C(i % 2 ? k : (k + 1) % 4, (l * i) / n), C(i % 2 ? (k + 1) % 4 : k, (l * (i + 1)) / n), 0.02, ZINC);
  }
}

/** A power transformer: ribbed tank in a bed of stones, radiators on the east side, oil drum above, three high bushings and three low ones. Returns the tips of the high ones. */
function transformer(p, o, y, insulator) {
  const r = (s, e, ds, de) => box(o, s, e, ds, de);
  p.prism(r(8.4, 4.8), y - 0.5, y + 0.2, CONCRETE, DARK);
  p.prism(r(5.2, 2.2, 0, -0.5), y + 0.45, y + 3, TANK, TANK); p.prism(r(5.5, 2.5, 0, -0.5), y + 2.95, y + 3.08, TANK, TANK);
  for (const d of [-2, 2]) p.prism(r(0.4, 2.4, d, -0.5), y + 0.15, y + 0.45, DARK, DARK);
  for (let k = 0; k < 9; k++) p.prism(r(0.08, 0.12, -2.4 + 0.6 * k, -1.66), y + 0.55, y + 2.9, TANK, TANK);
  for (let k = 0; k < 16; k++) p.prism(r(0.09, 1.1, -2.4 + k * 0.32, 1.35), y + 0.7, y + 2.75, TANK, TANK);
  for (const h of [0.9, 2.6]) { const [a, b] = [by(o, -2.5, 0.75), by(o, 2.5, 0.75)]; p.limb([a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.09, 0.09, TANK, 6); }
  const [d0, d1] = [by(o, -3.2, -0.9), by(o, -0.4, -0.9)]; p.limb([d0[0], y + 4.3, d0[1]], [d1[0], y + 4.3, d1[1]], 0.42, 0.42, TANK, 12);
  for (const s of [-2.6, -0.9]) { const [x, z] = by(o, s, -0.9); p.limb([x, y + 3, z], [x, y + 4, z], 0.06, 0.06, TANK, 5); }
  const tips = [-0.9, 0.5, 1.9].map((s) => { const [x, z] = by(o, s, 0.1); p.cyl(0.16, 0.2, 0.3, 8, TANK, x, y + 3.2, z); insulator(x, y + 3.35, z, 1.35, 0.11); p.cyl(0.04, 0.04, 0.3, 5, PALE, x, y + 4.8, z); return [x, y + 4.9, z]; });
  for (const s of [0.6, 1.3, 2]) { const [x, z] = by(o, s, -1.1); insulator(x, y + 3.05, z, 0.5, 0.08); }
  return tips;
}

/** Steel mesh on posts with three barbed wires above, on a low foot of concrete, and two gates of two leaves. */
function fence(p, f, Y) {
  const run = (a, b, step, foot = true) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, out = [-uz, ux];
    for (let k = 0; k <= n; k++) { const c = P(k / n); p.limb(Y(c, -0.4), Y(c, TALL + 0.05), 0.035, 0.035, ZINC, 5); bar(Y(c, TALL), [c[0] + out[0] * 0.3, p.ground(...c) + TALL + 0.4, c[1] + out[1] * 0.3], 0.02, ZINC, 4); }
    for (let k = 0; k < n; k++) {
      const c = P(k / n), d = P((k + 1) / n), r = strip(c, d, 0.1), g = r.map((v) => p.ground(...v));
      if (foot) p.prism(r, Math.min(...g) - 0.3, Math.max(...g) + 0.08, CONCRETE, CONCRETE);
      for (const h of [0.15, 0.7, 1.25, 1.8, TALL - 0.05]) bar(Y(c, h), Y(d, h), 0.01, ZINC);
      for (const t of [0.15, 0.27, 0.39]) bar([c[0] + out[0] * t * 0.75, p.ground(...c) + TALL + t, c[1] + out[1] * t * 0.75], [d[0] + out[0] * t * 0.75, p.ground(...d) + TALL + t, d[1] + out[1] * t * 0.75], 0.008, WIRE);
    }
    for (let k = 1, many = Math.round(l / 0.25); k < many; k++) { const c = P(k / many), y = p.ground(...c); for (const w of [-0.006, 0.006]) { const x = c[0] + ux * w, z = c[1] + uz * w, X = c[0] - ux * w, Z = c[1] - uz * w; f.fine.quad(ZINC, [x, y + 0.12, z], [X, y + 0.12, Z], [X, y + TALL - 0.04, Z], [x, y + TALL - 0.04, z], [out[0] * w, 0, out[1] * w]); } }
    const sign = P(0.5), y = p.ground(...sign);
    if (l > 20) f.block(...sign, ...out, 0.4, y + 1.45, y + 1.8, 0.03, YELLOW);
  };
  FENCE.slice(1).forEach((b, i) => {
    const a = FENCE[i], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!GATES.includes(i)) { run(a, b, 3); return; }
    run(a, mid, 4, false); run(mid, b, 4, false);
    for (const o of [a, b]) p.limb(Y(o, -0.4), Y(o, TALL + 0.3), 0.08, 0.08, ZINC, 6);
  });
}
