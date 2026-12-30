// The west shore of the basin in Frihamnen, by the sauna and the harbour pool: loose stones down to the water and a field of them behind, two slopes of
// broken slabs above the northern deck, and further south a wild bank with high grass, willows and birches. All outlines are read off the city's aerial
// photo of 2025 (0.05 m a pixel), the look off photos (docs/reference/frihamnen-shore.md). The size of the stones and the height of the slopes are guesses.
// No three.js or ctx here.
import { distSqToSegment, pointInRing } from '../core/geo.js';
import { roadWidth } from '../core/road-width.js';
import { BEACH_FIELDS } from './sannegarden-beach.js';

/** From [east, north]. */
const rows = (...p) => p.map(([a, b]) => [[a[0], -a[1]], [b[0], -b[1]]]);
/**
 * Where stones lie on land: pairs of points [at the water or below, at the grass or above], one pair after the other along the shore.
 * pale: against those at Lindholmen; gap: m between two stones; size: half the length of the smallest, and how much longer the largest is; high: m the middle rises; bare: the ground under them is laid elsewhere.
 */
const SHINGLE = { gap: 0.8, size: [0.13, 0.22], high: 0, pale: 1.35 }, BROKEN = { gap: 0.62, size: [0.22, 0.4], high: 0.55, pale: 0.95 };
export const FIELDS = [
  { ...SHINGLE, rows: rows([[-617.6, 1020.4], [-621.5, 1021.5]], [[-617.5, 1012], [-626, 1014]], [[-617.4, 1004.5], [-631, 1006]], [[-620.8, 995], [-635.5, 997]], [[-624.5, 984.8], [-638.5, 988]], [[-627.3, 976.9], [-640, 980]], [[-630, 974.4], [-640.5, 975]]) }, // south of the bridges
  { ...SHINGLE, rows: rows([[-611.6, 1028.2], [-615.2, 1031.8]], [[-609.3, 1030.4], [-614.6, 1035.6]], [[-607.4, 1035.6], [-611.5, 1039.5]], [[-602.8, 1039.7], [-607.3, 1042.5]], [[-597.2, 1047.4], [-602, 1047.5]], [[-594.9, 1049.6], [-599, 1051]], [[-591.8, 1053.5], [-597.8, 1054.5]], [[-594.1, 1060.4], [-598, 1060.4]], [[-597.2, 1065.4], [-599.4, 1065.6]]) }, // between the bridges and the steps
  { ...SHINGLE, rows: rows([[-594.1, 1078.2], [-598.5, 1080]], [[-593.5, 1081.2], [-597, 1083.5]], [[-591.6, 1087], [-594.9, 1086.8]], [[-592.7, 1090.8], [-594.4, 1090.8]], [[-587.9, 1094.8], [-593.6, 1094.5]], [[-587.2, 1097.6], [-592.8, 1097.6]], [[-589.9, 1100], [-592.5, 1099.8]]) }, // by the bridge to the sauna
  { ...SHINGLE, rows: rows([[-584.5, 1106.9], [-585.2, 1108.4]], [[-582.3, 1106.9], [-582.5, 1111.2]], [[-580.8, 1103.2], [-579.5, 1110.7]], [[-578.3, 1101.7], [-577.2, 1109.3]], [[-573.7, 1102.1], [-573.5, 1107.9]], [[-568.6, 1105.8], [-568.5, 1106.2]]) }, // the innermost corner
  { ...BROKEN, rows: rows([[-570, 1110.7], [-570, 1118]], [[-548, 1104.6], [-547, 1111.4]], [[-527.4, 1099], [-524, 1105]]) }, // above the northern deck
  { ...BROKEN, rows: rows([[-512.5, 1094.6], [-512.5, 1101.2]], [[-498, 1093], [-498, 1096.6]], [[-489, 1092.2], [-489, 1093.8]]) },
  ...BEACH_FIELDS, // not in Frihamnen, but drawn alike
];
/** The northern deck, its jetty and the way up between the slopes: pale concrete, pairs of points as above. */
const DECK = [
  rows([[-567.9, 1105.9], [-566.6, 1110.2]], [[-529, 1093.4], [-527.4, 1098.4]], [[-517.3, 1089.6], [-515.7, 1094.6]], [[-485.1, 1079.1], [-483.8, 1083.4]]),
  rows([[-531, 1090.1], [-529, 1093.4]], [[-520, 1084.6], [-517.3, 1089.6]]),
  rows([[-526.6, 1098.2], [-523.4, 1106.2]], [[-515.7, 1094.6], [-513.2, 1102.6]]),
];
/** High grass that nobody mows: from the bridges along the water to the end of the houses, and the slope by the pool. x, z. */
export const WILD = [
  [-622, -1023, -636, -1021, -641, -1017, -648, -993, -657, -975, -668, -940, -690, -870, -706, -820, -720, -780, -727, -738, -719.5, -740, -700.1, -799.4, -677.7, -873.4, -650.4, -955.8, -643.8, -956.6, -638, -973, -640, -980, -638.5, -988, -635.5, -997, -631, -1006, -626, -1014],
  [-612, -1040, -607, -1042.5, -602, -1048, -599, -1051, -598, -1055, -598, -1061, -600, -1065, -605, -1064, -607, -1056, -612, -1047],
];
/** Bushes among the trees on the bank, x, z, for yards/thicket.js. The trees themselves: SAPLINGS in pipeline/build_trees.py. */
export const BUSHES = [
  [-645, -993, -650, -990, -657, -984, -661, -968, -670, -936, -665, -934, -653, -957, -645, -972, -642, -984],
  [-665, -930, -672, -928, -686, -886, -699, -846, -706, -820, -716, -789, -724, -752, -721, -745, -703, -797, -695, -828, -681, -872],
];

const near = (x, z) => x > -730 && x < -470 && z < -730 && z > -1125;
/** What the shore is here (the middle of a piece of it): 'stones', 'wild' (grass and earth), or null where a wall or a deck stands. */
export function frihamnenShore(x, z) {
  if (!near(x, z) || x > -567.9) return null;
  const n = -z;
  if (n < 974) return x < -636.9 && x > -725 && n > 733 ? 'wild' : null;
  if (n > 1107) return null;
  const bridgeHead = x < -616.5 && n > 1020.7, steps = n > 1065.7 && n < 1077.7, platform = n > 1101 && x < -584.9;
  return bridgeHead || steps || platform ? null : 'stones';
}
/** The northern side: a deck of pale concrete (the middle of a piece of shore). */
export const frihamnenDeck = (x, z) => x > -567.9 && x < -476 && z < -1078 && z > -1107;
/** m from high grass, or 0 in it. */
export function toWild(x, z) {
  if (x > -590 || x < -740 || z < -1080 || z > -725) return Infinity;
  let best = Infinity;
  for (const r of WILD) {
    if (pointInRing(x, z, r)) return 0;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) best = Math.min(best, distSqToSegment(x, z, r[j], r[j + 1], r[i], r[i + 1]));
  }
  return Math.sqrt(best);
}
/** Nobody moors by the stones or the bank. */
export const wildShore = (x, z) => near(x, z) && z > -1102 && x < -592 && (z > -1015 || x < -606);

const byStones = (x, z) => (near(x, z) && z <= -950) || (x > -2380 && x < -2280 && z > 200 && z < 440); // where a path may begin that passes them, here or by the beach
/** The function m to the edge of the nearest path or street by the stones (below 0 on it), from the segments of the roads layer. */
export function toPaths(segments) {
  const lines = segments.filter((s) => s.t === 'road').flatMap((s) => s.p.flatMap((v, i) => (i % 2 || i + 3 >= s.p.length || !byStones(v / 10, -s.p[i + 1] / 10) ? [] : [[roadWidth(s) / 2, v / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10]])));
  return (x, z) => { let d = Infinity; for (const [half, ax, az, bx, bz] of lines) d = Math.min(d, Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz)) - half); return d; };
}

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const PIECE = 1.6, UP = 0.045, LAID = 0.115; // m: pieces small enough to follow the ground; the stones' ground above it, and the deck, which hides the paths (PATH_Y in features/roads.js)

/** The northern deck. */
export function drawShoreDeck(structure, ground) {
  for (const r of DECK) for (let i = 0; i + 1 < r.length; i++) {
    const [[a, c], [b, d]] = [r[i], r[i + 1]], n = Math.ceil(far(a, b) / 4), at = (s, t) => { const [x, z] = mix(mix(a, b, s), mix(c, d, s), t); return [x, ground(x, z) + LAID, z]; };
    for (let j = 0; j < n; j++) structure.quad(...at(j / n, 0), ...at((j + 1) / n, 0), ...at((j + 1) / n, 1), ...at(j / n, 1), 'slab');
  }
}
/** The fields of stones: their ground, and the stones as drawStones() of slipway.js lists them. off(x, z): m to the nearest path. */
export function drawFields(structure, stones, ground, off) {
  for (const { rows: r, gap, size: [least, more], high, pale, bare } of FIELDS) for (let i = 0; i + 1 < r.length; i++) {
    const [[a, c], [b, d]] = [r[i], r[i + 1]], l = Math.max(far(a, b), far(c, d)), w = Math.max(far(a, c), far(b, d));
    const at = (s, t) => { const [x, z] = mix(mix(a, b, s), mix(c, d, s), t); return [x, ground(x, z) + UP + rise(t) * high, z]; };
    const n = Math.ceil(l / PIECE), m = Math.ceil(w / PIECE);
    if (!bare) for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) structure.quad(...at(j / n, k / m), ...at((j + 1) / n, k / m), ...at((j + 1) / n, (k + 1) / m), ...at(j / n, (k + 1) / m), 'shingle');
    const along = Math.max(1, Math.round((far(a, b) + far(c, d)) / 2 / gap)), across = Math.max(1, Math.round((far(a, c) + far(b, d)) / 2 / gap));
    for (let j = 0; j < along; j++) for (let k = 0; k < across; k++) {
      const h = (q) => hash(a[0] + j, a[1] + k * 7, q), t = (k + 0.1 + 0.8 * h(2)) / across, [x, y, z] = at((j + 0.1 + 0.8 * h(1)) / along, t);
      const s = least + more * h(4) ** (high ? 1 : 2);
      if (h(3) < 0.1 || off(x, z) < s) continue;
      stones.push([x, y + s * (high ? 0.2 : 0.1), z, s, h(5), pale]);
    }
  }
}
/** How high a slope is, from 0 at its foot to its flat top and down to the path behind. */
const rise = (t) => Math.min(1, t * 1.8, (1 - t) * 3.5);

const FLOORS = [...DECK.map((r) => [r, LAID, 0]), ...FIELDS.map((f) => [f.rows, UP, f.high])].flatMap(([r, up, high]) => r.slice(1).map(([b, d], i) => ({ ring: [...r[i][0], ...b, ...d, ...r[i][1]], up, high })));
const off = (x, z, ax, az, bx, bz) => Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / Math.hypot(bx - ax, bz - az); // m from the line through a and b
const topOf = ({ ring: r, up, high }, x, z) => { const low = off(x, z, r[0], r[1], r[2], r[3]), back = off(x, z, r[6], r[7], r[4], r[5]); return up + (high && rise(low / (low + back)) * high); };
/** How far the deck, the stones' ground or a slope of slabs lies above the ground of the map at x, z, or 0. */
export const shoreFloor = (x, z) => (near(x, z) ? FLOORS.reduce((top, f) => (pointInRing(x, z, f.ring) ? Math.max(top, topOf(f, x, z)) : top), 0) : 0);

/** The slopes of slabs, which stop a bike but not the camera, each a list of pieces from the middle of one pair to the next, x0, z0, x1, z1 and half their width; their ends are round. */
export const HEAPS = FIELDS.filter((f) => f.high).map(({ rows: r }) => r.slice(1).map((q, i) => {
  const [a, b] = [r[i], q].map(([c, d]) => mix(c, d, 0.5)), wide = Math.min(far(...r[i]), far(...q)) * 0.42, end = wide / far(a, b);
  return [...mix(a, b, i ? 0 : end), ...mix(a, b, i + 2 < r.length ? 1 : 1 - end), wide];
}));
