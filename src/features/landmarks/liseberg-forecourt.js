// The forecourt of the park hotel on Södra Vägen: beds of shrubs, small conifers and boulders, two terraces under awnings, two round planters with a
// young tree, benches, and a row of black bollards along the cycle path. Outlines of the beds and places of the awnings, planters and benches from
// the city's aerial photo of 2025, what they look like from a photo of 2023 (looked at only). The rims of the raised beds stand
// where the city has surveyed walls; the railings round the terraces are surveyed too (public/data/plot-edges.json). Guesses: how high the rims are, which plant stands where, the tables, all of the northern terrace, which
// lies in the shade there. Used by liseberg-hotel.js, in its frame: metres from (1604, 1716), x east, z south; O is that point.
import { paint } from '../../core/landmark-kit.js';
import { hash01, pointInRing, triangulateRings } from '../../core/geo.js';
import { edges, inset } from './facade.js';
import { body, leaves, shrub } from './planters.js';

const O = [1604, 1716], local = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const EARTH = paint('#5d5347', 0), RIM = paint('#b1afa9', 0), JOINT = paint('#8b8983', 0), BLACK = paint('#1f2224', 0), CREAM = paint('#d8d2c2', 0), OAK = paint('#6d4634', 'wood'), THUJA = ['#35482b', '#465b34', '#2c3d26'].map((c) => paint(c, 0)), BOULDERS = ['#93897f', '#a8a49c', '#a3968a'].map((c) => paint(c, 0));

/** [outline, how high the earth stands over the paving, m] */
const BEDS = [
  // Raised, in rims of granite: by the cycle path, and the round one before the southern arm.
  [[[1537.5, 1713.9], [1540.8, 1717.8], [1544, 1720.1], [1544.2, 1721.2], [1543.5, 1722.3], [1540.5, 1722.4], [1538, 1723.4], [1536.1, 1722.7], [1532.9, 1717.3], [1532.9, 1716.1], [1533.5, 1715]], 0.36],
  [[[1538.5, 1727], [1538.7, 1726.1], [1540.7, 1724.9], [1544.1, 1726], [1544.6, 1727.3], [1542.9, 1731.3], [1542.1, 1731.7], [1541.2, 1731.3]], 0.5],
  [[[1547.3, 1741.1], [1547.3, 1740.5], [1547.9, 1740], [1550.8, 1740.1], [1551.3, 1740.5], [1553.4, 1746.4], [1553.1, 1747.3], [1552.1, 1747.8], [1551.2, 1747.4]], 0.3],
  [[[1558.1, 1758.4], [1558.4, 1757.4], [1559.5, 1757.2], [1563.7, 1762.3], [1563.9, 1763], [1563.1, 1764.4], [1562.4, 1764.6], [1561.8, 1764.3]], 0.45],
  [Array.from({ length: 14 }, (_, i) => [1568.15 + 3.1 * Math.cos(i * 0.4488), 1765.7 + 3.1 * Math.sin(i * 0.4488)]), 0.3],
  // Level with the paving, outside the terraces: the western arm's, before its end, the southern arm's, and the northern terrace's.
  [[[1560.6, 1705.2], [1562.2, 1706.8], [1560.2, 1712.7], [1557.6, 1712.4]], 0.1],
  [[[1556.2, 1716.3], [1559.1, 1716.2], [1557, 1722.9], [1556.8, 1723.8], [1556.2, 1726.3], [1557.2, 1728.1], [1565.7, 1731.1], [1566.4, 1731.6], [1556.9, 1732.2], [1553.3, 1728.2], [1553.6, 1724], [1555.2, 1723.8], [1556.2, 1721.7]], 0.1],
  [[[1569.8, 1744.6], [1570.9, 1745.1], [1566.5, 1750.7], [1566.2, 1752.9], [1566.7, 1753.9], [1574.8, 1759.9], [1573.1, 1760.6], [1571.4, 1758.3], [1566.5, 1756.3], [1563.2, 1752.9], [1563.5, 1750.1], [1565.5, 1748.5], [1565.5, 1747]], 0.1],
  [[[1577.8, 1762.1], [1584.2, 1766.7], [1582.6, 1768], [1577, 1763.7]], 0.1],
  [[[1563.6, 1702.2], [1574.6, 1689.9], [1583.3, 1683.1], [1586.1, 1677.6], [1590.8, 1672.6], [1590.8, 1676], [1587.8, 1679.2], [1584.8, 1684.9], [1575.9, 1691.7], [1566, 1703.2]], 0.1],
].map(([ring, up]) => [local(ring), up]);
const CUBES = local([[1572.2, 1769.6], [1575.2, 1768.6], [1578.3, 1767.3]]); // planters of 1.3 m
const ROUND = local([[1553.2, 1696.8], [1547, 1708.6]]), ROUND_R = 1.7;
const TREES = local([[1553.2, 1696.8], [1565.6, 1751.6], [1568.8, 1746.8], [1568.2, 1766]]); // the last three are in the city's register too, but trees.js grows none of those inside something solid; the second round planter has its tree from there
/** Rows of awnings along a wall: where it begins, the way it runs, how far off the middle of an awning stands, and where along it. */
const ROWS = [
  { from: [1563, 1725.4], to: [1568.9, 1707.5], off: 4.3, at: [0.4, 3.4, 6.4, 9.4, 12.4] },
  { from: [1575.1, 1702.4], to: [1585.2, 1695], off: 3.3, at: [1.7, 4.7, 7.7, 10.7] },
].map(({ from, to, off, at }) => { const [a, b] = local([from, to]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [u[1], -u[0]]; return { u, n, at: at.map((t) => [a[0] + u[0] * t + n[0] * off, a[1] + u[1] * t + n[1] * off]) }; });
const HALF = 1.42, HIGH = 2.65; // m, of an awning
/** Benches: the middle, and the way one looks. */
const BENCHES = [[1547.5, 1681, 0.35, 0.94], [1544, 1687, 0.5, 0.87], [1557, 1690, -0.94, -0.35], [1549, 1702, -0.94, -0.35], [1542.5, 1711.5, -0.4, -0.92]].map(([x, z, a, b]) => [x - O[0], z - O[1], a, b]);
/** Bollards, 1.6 m apart along each of these lines: between the beds, at the edge of the cycle path. */
const LINES = [[[1528.6, 1708.6], [1532.4, 1714.2]], [[1542.9, 1732.8], [1547, 1739.4]], [[1553.8, 1749.2], [1558, 1756]]].map(local);
const BOLLARDS = LINES.flatMap(([a, b]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6); return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); });

/** Cuts a triangle until no side is longer than `most`, so that it follows the ground. */
function cut(t, most, out) {
  let k = 0, long = 0; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > long) [k, long] = [i, d]; }
  if (long <= most) { out.push(t); return; }
  const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; cut([a, m, c], most, out); cut([m, b, c], most, out);
}
function boulder(f, o, w, hex) {
  body(f, o, w * 1.1, (h) => w * Math.sqrt(1 - h * h * 0.8), [0, 0.35, 0.75, 1], hex);
  const y = o[1] + w * 1.04, r = w * 0.42; f.fine.quad(hex, [o[0] - r, y, o[2] - r], [o[0] + r, y, o[2] - r], [o[0] + r, y, o[2] + r], [o[0] - r, y, o[2] + r], [0, 1, 0]);
}
function conifer(f, o, tall, seed) { const at = (h) => tall * 0.27 * Math.min(1, (h + 0.08) * 6) * (1 - h) ** 0.7; body(f, o, tall, at, [0, 0.15, 0.6, 1], THUJA[2]); leaves(f, 420, o, tall, at, 0.13, THUJA, seed); }

/** Rim of granite blocks along a ring, 0.3 m thick, `high` over the ground outside. */
function raised(f, ground, ring, high) {
  const inner = inset(ring, () => 0.3), P = ([x, z], [a, b], y) => [x, ground(a, b) + y, z];
  edges(ring).forEach((e, i) => {
    const j = (i + 1) % ring.length, [a, b, c, d] = [ring[i], ring[j], inner[j], inner[i]], N = [e.n[0], 0, e.n[1]];
    f.quad(RIM, P(a, a, -0.3), P(b, b, -0.3), P(b, b, high), P(a, a, high), N); f.quad(RIM, P(d, a, high), P(c, b, high), P(b, b, high), P(a, a, high), [0, 1, 0]); f.quad(RIM, P(d, a, high - 0.2), P(c, b, high - 0.2), P(c, b, high), P(d, a, high), [-N[0], 0, -N[2]]);
    for (let k = 0, n = Math.ceil(e.len / 1.3); k < n; k++) { const at = (d) => { const s = (k * e.len) / n + d; return [a[0] + ((b[0] - a[0]) * s) / e.len + N[0] * 0.004, a[1] + ((b[1] - a[1]) * s) / e.len + N[2] * 0.004]; }, u = at(0), v = at(0.015); f.fine.quad(JOINT, P(u, u, -0.1), P(v, v, -0.1), P(v, v, high), P(u, u, high), N); }
  });
}

/** Earth with a kerb round it, and what grows there: about one plant or stone per square metre, none at the edge. */
function bed(f, ground, [ring, up], seed) {
  const flat = Float64Array.from(ring.flat()), P = ([x, z], d) => [x, ground(x, z) + d, z], t = triangulateRings([ring.flatMap(([x, z]) => [x * 10, -z * 10])], 0), parts = [];
  for (let i = 0; i < t.length; i += 9) cut([[t[i], t[i + 2]], [t[i + 3], t[i + 5]], [t[i + 6], t[i + 8]]], 1.6, parts);
  for (const [a, b, c] of parts) f.tri(EARTH, P(a, up), P(b, up), P(c, up), [0, 1, 0]);
  if (up > 0.2) raised(f, ground, ring, up + 0.13);
  else for (const { a, b, len, n } of edges(ring)) { // a kerb, level with the earth
    const parts = Math.ceil(len / 1.6), at = (k) => [a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts]; for (let k = 0; k < parts; k++) f.quad(RIM, P(at(k), -0.1), P(at(k + 1), -0.1), P(at(k + 1), up), P(at(k), up), [n[0], 0, n[1]]);
  }
  const xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), S = 1.05, m = up > 0.2 ? 0.6 : 0.32;
  for (let i = 0; x0 + i * S < Math.max(...xs) + S; i++) for (let k = 0; z0 + k * S < Math.max(...zs) + S; k++) {
    const r = (q) => hash01(seed + i * 7.3 + k * 31.9 + q * 3.7), x = x0 + (i + 0.15 + 0.7 * r(1)) * S, z = z0 + (k + 0.15 + 0.7 * r(2)) * S;
    if (![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => pointInRing(x + a, z + b, flat))) continue;
    const o = P([x, z], up - 0.03), what = r(3), key = seed + i * 13 + k * 57;
    if (what < 0.36) boulder(f, o, 0.2 + 0.26 * r(4), BOULDERS[Math.floor(r(5) * 3)]); else if (what < 0.44) conifer(f, o, 1.2 + 0.8 * r(4), key); else shrub(f, o, 0.35 + 0.6 * r(4), 0.3 + 0.2 * r(6), Math.floor(r(5) * 4), key);
  }
}
/** A frame of dark steel on four posts with a cream cloth over it; under it two tables with chairs. */
function awning(p, f, ground, [x, z], { u, n }) {
  const at = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b], y = ground(x, z), P = (a, b, v) => { const [q, r] = at(a, b); return [q, y + v, r]; }, C = [[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]];
  C.forEach(([a, b], i) => { const [c, d] = C[(i + 1) % 4], [q, r] = at(a, b); p.limb([q, ground(q, r) - 0.1, r], P(a, b, HIGH), 0.05, 0.05, BLACK, 4); p.limb(P(a, b, HIGH), P(c, d, HIGH), 0.06, 0.06, BLACK, 4); });
  for (let k = 0; k < 4; k++) { // the cloth hangs a little between its bars
    const a = -HALF + (k * HALF) / 2, m = a + HALF / 4, c = a + HALF / 2; for (const [s, e, h, v] of [[a, m, HIGH + 0.08, HIGH + 0.01], [m, c, HIGH + 0.01, HIGH + 0.08]]) for (const [d, ny] of [[0, 1], [-0.012, -1]]) f.quad(CREAM, P(s, -HALF, h + d), P(e, -HALF, v + d), P(e, HALF, v + d), P(s, HALF, h + d), [0, ny, 0]);
  }
  for (const s of [-0.72, 0.72]) for (const b of [-0.6, 0.75]) {
    const [q, r] = at(s, b), h = ground(q, r); p.box(0.66, 0.04, 0.66, OAK, q, h + 0.73, r); p.box(0.07, 0.72, 0.07, BLACK, q, h + 0.36, r); p.box(0.42, 0.03, 0.42, BLACK, q, h + 0.02, r);
    if (s > 0 === b > 0) for (const e of [-1, 1]) { const [cx, cz] = at(s, b + e * 0.62), g = ground(cx, cz), bx = cx + n[0] * e * 0.2, bz = cz + n[1] * e * 0.2; p.box(0.42, 0.05, 0.42, BLACK, cx, g + 0.45, cz); p.box(0.3, 0.44, 0.3, BLACK, cx, g + 0.22, cz); p.limb([bx - u[0] * 0.2, g + 0.72, bz - u[1] * 0.2], [bx + u[0] * 0.2, g + 0.72, bz + u[1] * 0.2], 0.17, 0.17, BLACK, 4); }
  }
}
function bench(p, ground, [x, z, a, b]) {
  const g = ground(x, z), at = (s, d) => [x + b * s + a * d, z - a * s + b * d], bar = (d, y, r) => { const [q, w] = at(-0.95, d), [e, t] = at(0.95, d); p.limb([q, g + y, w], [e, g + y, t], r, r, BLACK, 4); };
  for (const d of [-0.18, -0.04, 0.1, 0.24]) bar(d, 0.45, 0.055); for (const y of [0.62, 0.78]) bar(-0.27, y, 0.055);
  for (const s of [-0.75, 0.75]) { const [q, w] = at(s, 0.18), [e, t] = at(s, -0.2), [c, v] = at(s, -0.3); p.limb([q, g, w], [q, g + 0.42, w], 0.035, 0.035, BLACK, 4); p.limb([e, g, t], [c, g + 0.86, v], 0.035, 0.035, BLACK, 4); }
}

export function forecourt(p, f, ground) {
  BEDS.forEach((b, i) => bed(f, ground, b, 11 + i * 50));
  CUBES.forEach(([x, z], i) => { const h = ground(x, z) + 0.6, q = square([x, z], 0.65); raised(f, ground, q, 0.72); f.quad(EARTH, ...q.map(([a, b]) => [a, h, b]), [0, 1, 0]); shrub(f, [x, h - 0.02, z], 0.7, 0.42, 3, 900 + i * 13); });
  ROUND.forEach((c, i) => {
    const y = ground(...c) + 0.33, q = round(c, ROUND_R); raised(f, ground, q, 0.45); for (const { a, b } of edges(q)) f.tri(EARTH, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y + 0.08, c[1]], [0, 1, 0]);
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; shrub(f, [c[0] + Math.cos(a) * 0.95, y, c[1] + Math.sin(a) * 0.95], 0.35, 0.28, (k + i) % 4, 700 + k * 13 + i * 90); }
  });
  for (const row of ROWS) for (const c of row.at) awning(p, f, ground, c, row);
  for (const b of BENCHES) bench(p, ground, b);
  for (const [x, z] of BOLLARDS) { const y = ground(x, z); p.limb([x, y - 0.1, z], [x, y + 0.95, z], 0.13, 0.13, BLACK, 12); f.quad(BLACK, [x - 0.09, y + 0.955, z - 0.09], [x + 0.09, y + 0.955, z - 0.09], [x + 0.09, y + 0.955, z + 0.09], [x - 0.09, y + 0.955, z + 0.09], [0, 1, 0]); }
}
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], round = ([x, z], r) => Array.from({ length: 16 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), z + r * Math.sin((i * Math.PI) / 8)]);
/** What a bike cannot ride through: the beds, planters, bollards and benches, and the tables under each awning. Of the round planters only the rim: trees.js wants 1.4 m free round a stem. */
export const SOLIDS = [...BEDS.map(([ring]) => ring), ...CUBES.map((c) => square(c, 0.65)), ...ROUND.flatMap((c) => { const o = round(c, ROUND_R), i = round(c, ROUND_R - 0.25); return o.map((v, k) => [v, o[(k + 1) % 16], i[(k + 1) % 16], i[k]]); }), ...BOLLARDS.map((c) => square(c, 0.12)),
  ...BENCHES.map(([x, z, a, b]) => [[-0.95, -0.3], [0.95, -0.3], [0.95, 0.3], [-0.95, 0.3]].map(([s, d]) => [x + b * s + a * d, z - a * s + b * d])),
  ...ROWS.flatMap(({ u, n, at }) => at.map(([x, z]) => [[-1.1, -1], [1.1, -1], [1.1, 1.15], [-1.1, 1.15]].map(([a, b]) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b])))];
export const YOUNG = TREES.map(([x, z]) => [x, z, 0.35]);
