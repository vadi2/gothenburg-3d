// Grönsakstorget: the café pavilion by the tram stop, with its glass veranda behind a hedge, and what stands out on the square: orange and white
// parasols, evergreens in round tubs, raised beds, a low wooden deck and an orange sail. Where, and what of it is a guess: landmarks/gronsakstorget.js.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { ALONG, BEDS, DECK, HEADING, HEDGE, MASTS, ORANGE, ORIGIN, SAIL, TUB, TUBS, WHITE, local } from '../../landmarks/gronsakstorget.js';
import { edges, rect } from './facade.js';
import { flatRoof, onWall, rod } from './on-wall.js';
import { leaves } from './planters.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0], DOWN = [0, -1, 0];
const TRIM = flat('#e6e5df'), FRAME = flat('#2c3032'), PANEL = flat('#3b4043'), GLASS = paint('#8fa39d', 'enamel'), PLINTH = paint('#8f8d88', 'step'), TILE = paint('#b06a45', 'step');
const CLOTHS = { orange: ['#dd8452', '#e79c70'], white: ['#eceae2', '#d9d6cb'], cream: ['#e3d9bd', '#d5caab'] };
for (const k in CLOTHS) CLOTHS[k] = CLOTHS[k].map(flat);
const POLE = flat('#c9c6bc'), PLATE = flat('#6f7274'), POT = flat('#2b2d2e'), RIM = flat('#3a3d3e'), SOIL = flat('#3d342b'), KERB = paint('#7d6a58', 'wood'), BOARD = paint('#7a5a42', 'wood');
const LEAVES = [['#35482b', '#4a6035', '#3f5530'], ['#55673a', '#6b7d45', '#5f7240'], ['#5a4634', '#77583f', '#664b38'], ['#466038', '#5f7a44', '#526c3d']].map((l) => l.map(flat));

const X0 = -4.4, X1 = 5.7, HOUSE = rect(X0, X1, -3.3, -0.4), VERANDA = rect(X0, X1, -0.4, 2.2), HIGH = 3.1, EAVE = 2.55; // on the photo it is 1 to 2 m longer at both ends, and the hedge too: there our map has footways
const HEDGES = [[[-5.4, 3.6], [-1.8, 3.8]], [[1.3, 3.7], [4.5, 3.5]]];
/** What a hedge from a to b covers. */
const strip = (a, b, half = 0.34) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (-(b[1] - a[1]) / l) * half, d = ((b[0] - a[0]) / l) * half; return [[a[0] - c, a[1] - d], [b[0] - c, b[1] - d], [b[0] + c, b[1] + d], [a[0] + c, a[1] + d]]; };
const around = ([x, z], r) => rect(x - r, x + r, z - r, z + r);

/** A cloth with `n` sides on a pole, `r` from the pole to a corner; `turn` = of its first corner. */
function parasol(p, f, [x, z], n, r, turn, [top, under], rim = 2.2) {
  const g = p.ground(x, z), rise = r * 0.34, at = (k, s, y) => [x + Math.cos(turn + (k * 2 * Math.PI) / n) * r * s, g + y, z + Math.sin(turn + (k * 2 * Math.PI) / n) * r * s], tip = [x, g + rim + rise, z];
  for (let k = 0; k < n; k++) {
    const m = turn + ((k + 0.5) * 2 * Math.PI) / n, out = [Math.cos(m), 0, Math.sin(m)];
    f.tri(top, at(k, 1, rim), at(k + 1, 1, rim), tip, [out[0] * 0.4, 1, out[2] * 0.4]);
    f.tri(under, at(k, 0.99, rim - 0.02), at(k + 1, 0.99, rim - 0.02), [x, tip[1] - 0.02, z], [-out[0] * 0.4, -1, -out[2] * 0.4]);
    f.quad(top, at(k, 1, rim - 0.13), at(k + 1, 1, rim - 0.13), at(k + 1, 1, rim), at(k, 1, rim), out);
    f.quad(under, at(k, 0.985, rim - 0.13), at(k + 1, 0.985, rim - 0.13), at(k + 1, 0.985, rim), at(k, 0.985, rim), out.map((v) => -v));
    rod(f.fine, at(k, 0.96, rim - 0.03), [x, tip[1] - 0.05, z], 0.01, POLE);
  }
  rod(f, [x, g - 0.05, z], tip, 0.024, POLE); p.cyl(0.24, 0.24, 0.08, 12, PLATE, x, g + 0.04, z);
}

/** Dense small evergreen, `w` = its radius: a round dark core, which is all one sees of it from afar, and small leaves on it. `slim` = it narrows to a point. */
function evergreen(p, f, [x, y, z], tall, w, kind, seed, slim = false) {
  const at = slim ? (h) => w * Math.min(1, 0.72 + h * 1.6) * (1 - h) ** 0.6 : (h) => w * Math.sqrt(Math.max(0, 1 - (h * 1.35 - 0.35) ** 2)), rows = [0, 0.2, 0.45, 0.7, 0.88, 1];
  p.lathe(rows.map((h) => [Math.max(0.004, at(h) * 0.9), h * tall * 0.97]), 9, LEAVES[kind][0], x, y, z);
  leaves(f, Math.round((f.lush ? 900 : 330) * w * (w + tall)), [x, y, z], tall, at, f.lush ? 0.065 : 0.09, LEAVES[kind], seed);
}

/** Bushes at random within a ring, no two closer than `apart`. */
function bushes(p, f, ring, y, apart, seed) {
  const xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]), [x0, z0] = [Math.min(...xs), Math.min(...zs)], [w, d] = [Math.max(...xs) - x0, Math.max(...zs) - z0], stood = [];
  const depth = (x, z) => Math.min(...edges(ring).map(({ a, n }) => (a[0] - x) * n[0] + (a[1] - z) * n[1])); // m inside a convex ring
  for (let i = 0; i < 160; i++) {
    const x = x0 + hash01(seed + i * 3.7) * w, z = z0 + hash01(seed + i * 9.1) * d;
    if (depth(x, z) < 0.38 || stood.some(([a, b]) => Math.hypot(a - x, b - z) < apart)) continue;
    stood.push([x, z]);
    evergreen(p, f, [x, y, z], 0.45 + 0.7 * hash01(seed + i * 5.3), 0.36 + 0.16 * hash01(seed + i * 2.9), Math.floor(hash01(seed + i * 1.3) * 4), seed + i * 17);
  }
}

/** Clipped hedge in a wooden trough from a to b. */
function hedge(p, f, a, b, seed, high = 0.75) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = Math.round(len / 0.62);
  for (let i = 0; i < n; i++) {
    const at = (t, s) => [a[0] + u[0] * t - u[1] * s, a[1] + u[1] * t + u[0] * s], [t0, t1] = [(i * len) / n, ((i + 1) * len) / n], mid = at((t0 + t1) / 2, 0), g = p.ground(...mid);
    p.prism([at(t0, -0.34), at(t1, -0.34), at(t1, 0.34), at(t0, 0.34)], g - 0.3, g + 0.4, KERB, SOIL);
    evergreen(p, f, [mid[0], g + 0.38, mid[1]], high * (0.9 + 0.25 * hash01(seed + i)), 0.4, 3, seed + i * 13);
  }
}

function pavilion(p, f, drop) {
  p.prism(HOUSE, -drop, 0.06, PLINTH, PLINTH); p.prism(VERANDA, -drop, 0.06, PLINTH, PLINTH);
  for (const [i, e] of edges(HOUSE).entries()) {
    const w = onWall(f, e, 0, 11 + i), n = Math.max(2, Math.round(e.len / 1.5)), step = e.len / n;
    if (Math.abs(e.n[1] - 1) < 0.01) { w.quad(PANEL, 0, e.len, EAVE, HIGH); continue; } // the veranda stands before this one
    w.quad(PANEL, 0, e.len, 0.06, 0.45); w.quad(PANEL, 0, e.len, 2.7, HIGH);
    for (let k = 0; k < n; k++) w.pane(k * step, (k + 1) * step, 0.45, 2.7, { depth: 0.08, n: 1, frame: FRAME, shop: true, bar: 0.08 });
  }
  flatRoof(p, f, HOUSE, HIGH, { up: 0.12, coping: TRIM, edge: 0.18, busy: 0 });
  p.prism(rect(X0 - 0.15, X1 + 0.15, -0.55, -0.3), HIGH - 0.1, HIGH + 0.32, TRIM, TRIM);
  // The veranda: white frame, glass all round, a glass roof that falls towards the hedge
  const [x0, x1, z0, z1] = [X0, X1, -0.4, 2.2], roof = (x, t, o = 0) => [x, HIGH - 0.05 + (EAVE - HIGH + 0.05) * t + o, z0 + (z1 - z0 + 0.12) * t], bays = 8, wide = (x1 - x0) / bays;
  for (const e of edges(VERANDA)) {
    if (e.n[1] < -0.9) continue;
    const w = onWall(f, e, 0, 31 + e.len), n = Math.max(2, Math.round(e.len / wide)), step = e.len / n;
    for (let k = 0; k < n; k++) { const door = n > 4 && k === 4; if (!door) w.quad(TRIM, k * step, (k + 1) * step, 0.06, 0.5); w.pane(k * step, (k + 1) * step, door ? 0.08 : 0.5, EAVE - 0.12, { depth: 0.05, n: door ? 2 : 1, rails: [2.05], frame: TRIM, shop: true, bar: 0.09 }); }
    w.box(TRIM, 0, e.len, EAVE - 0.14, EAVE, 0, 0.06);
    if (Math.abs(e.n[0]) > 0.9) { const x = e.a[0]; f.tri(GLASS, [x, EAVE, z0], [x, EAVE, z1], [x, HIGH - 0.05, z0], [e.n[0], 0, 0]); }
  }
  f.quad(GLASS, roof(x0, 0), roof(x1, 0), roof(x1, 1), roof(x0, 1), [0, 1, 0.2]); f.quad(TRIM, roof(x0, 0, -0.05), roof(x1, 0, -0.05), roof(x1, 1, -0.05), roof(x0, 1, -0.05), DOWN);
  for (let k = 0; k <= bays; k++) rod(f, roof(x0 + k * wide, 0, 0.02), roof(x0 + k * wide, 1, 0.02), 0.035, TRIM);
  p.block(x0 - 0.05, x1 + 0.05, EAVE - 0.06, EAVE + 0.06, z1 + 0.04, z1 + 0.16, TRIM);
  for (const x of [-2, 3.4]) { p.block(x - 0.45, x + 0.45, HIGH, HIGH + 0.5, -2.6, -1.8, PLATE); p.cyl(0.16, 0.16, 0.3, 10, PANEL, x, HIGH + 0.6, -2.2); }
  const y = p.ground(-4.8, 0); // the bit of red tiles before the end of the veranda
  p.block(X0 - 0.8, X0, y - 0.4, y + 0.05, -1, 1.2, TILE);
}

/** The orange cloth: from every stretch of the rim up to the nearest mast. */
function sail(p, f) {
  const rim = SAIL.map(local), masts = MASTS.map(local), [top, under] = CLOTHS.orange;
  const height = (v, h) => p.ground(...v) + h, tops = masts.map((v) => [v[0], height(v, 3.05), v[1]]), low = rim.map((v, i) => [v[0], height(v, i % 2 ? 2.55 : 2.25), v[1]]);
  const near = (v) => (Math.hypot(v[0] - masts[0][0], v[1] - masts[0][1]) < Math.hypot(v[0] - masts[1][0], v[1] - masts[1][1]) ? 0 : 1), both = (a, b, c) => { f.tri(top, a, b, c, UP); f.tri(under, ...[a, b, c].map(([x, y, z]) => [x, y - 0.02, z]), DOWN); };
  low.forEach((a, i) => {
    const b = low[(i + 1) % low.length], m = near(rim[i]), n = near(rim[(i + 1) % rim.length]);
    both(a, b, tops[m]);
    if (m !== n) both(b, tops[m], tops[n]);
    if (i % 2 === 0) rod(f, [a[0], a[1] - 2.35, a[2]], a, 0.03, POLE);
  });
  for (const m of MASTS) parasol(p, f, local(m), 10, 1.15, 0, CLOTHS.cream, 3.05);
}

export default [{
  name: 'Grönsakstorget, café square', at: ORIGIN, origin: ORIGIN, heading: HEADING, door: [0, 2.2], fine: true, gates: false,
  open: true, solids: [rect(X0, X1, -3.3, 2.2), ...TUBS.map((t) => around(local(t), TUB)), ...BEDS.map((r) => r.map(local)), DECK.map(local), ...[...MASTS, ...SAIL.filter((_, i) => i % 2 === 0)].map((v) => around(local(v), 0.06)),
    ...[...HEDGES, HEDGE.map(local)].map(([a, b]) => strip(a, b))],
  build(p, f, drop, ground, quality) {
    f.lush = quality === 'cinematic';
    pavilion(p, f, drop);
    HEDGES.forEach(([a, b], i) => hedge(p, f, a, b, 100 + i * 40));
    hedge(p, f, ...HEDGE.map(local), 300, 0.9);
    const turn = Math.PI / 4 - ALONG + (HEADING * Math.PI) / 180; // edges along the rows
    ORANGE.forEach((v) => parasol(p, f, local(v), 4, 1.42, turn, CLOTHS.orange));
    WHITE.forEach((v, i) => parasol(p, f, local(v), 8, 1.25, i, CLOTHS.white, 2.3));
    for (const [i, t] of TUBS.entries()) {
      const [x, z] = local(t), g = p.ground(x, z);
      p.cyl(TUB, TUB * 0.78, 0.66, 14, POT, x, g + 0.28, z); p.cyl(TUB + 0.03, TUB + 0.03, 0.05, 14, RIM, x, g + 0.6, z); p.cyl(TUB - 0.04, TUB - 0.04, 0.02, 14, SOIL, x, g + 0.63, z);
      evergreen(p, f, [x, g + 0.6, z], 1.15 + 0.35 * hash01(i * 3.3), 0.46, i % 4 === 3 ? 3 : 0, i * 41, true);
    }
    BEDS.forEach((bed, i) => {
      const ring = bed.map(local), heights = ring.map((v) => p.ground(...v)), y = Math.max(...heights) + 0.38;
      p.prism(ring, Math.min(...heights) - 0.2, y, KERB, SOIL);
      bushes(p, f, ring, y - 0.03, 0.6, 500 + i * 100);
    });
    const deck = DECK.map(local), feet = deck.map((v) => p.ground(...v)), y = Math.max(...feet) + 0.28;
    p.prism(deck, Math.min(...feet) - 0.2, y, BOARD, BOARD);
    for (const bench of [[[-75.9, 521], [-73, 520.6]], [[-75.4, 523.4], [-73, 523.1]]]) {
      const [a, b] = bench.map(local), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / len, (b[0] - a[0]) / len, len, y, y + 0.44, 0.42, KERB);
    }
    sail(p, f);
  },
}];
