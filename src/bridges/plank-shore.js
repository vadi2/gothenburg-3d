// The north end of Lindholmen's dock: decks of pale planks, two broad steps of the same planks down to the water, a small basin and a field
// of pale concrete. All outlines are read off the city's aerial photo of 2025 (0.05 m a pixel); until 2023 this was a bank of stones and reeds.
// That there are two steps is from a photo (docs/reference/hisingen-compared.md); how high they are is a guess. In reality the steps lie inside
// the map's shore, here outside it, 2.2 m further out. No three.js here.
import { distSqToSegment, pointInRing } from '../core/geo.js';

const TOP = 0.05, TREADS = 2, DEEP = 1.1, RISE = 0.45, BAND = 2, PIECE = 4; // m; planks lie TOP above the ground, in pieces small enough to follow it

/** Outlines [east, north], what lies there and which way its boards run, [east, north]. */
export const DECKS = [
  { ring: [[-1518.1, 55.6], [-1517.3, 47.65], [-1488.9, 59.9], [-1486.9, 59.2], [-1490, 76.2], [-1496.4, 69.8], [-1503.6, 62.7]], along: [0.92, 0.39] },
  { ring: [[-1490, 76.2], [-1486.9, 59.2], [-1485.1, 47.8], [-1477.1, 56.3], [-1482.4, 84.3]], along: [-0.18, 0.98] },
  { ring: [[-1485.1, 47.8], [-1462, 45.4], [-1462.5, 54.7], [-1477.1, 56.3]], along: [0.995, -0.1] },
  { ring: [[-1462, 45.4], [-1446.9, 43.8], [-1449.7, 52.9], [-1455, 62.5], [-1462.4, 59.2], [-1462.5, 54.7]], along: [0.91, 0.41] },
  { ring: [[-1455, 62.5], [-1449.7, 52.9], [-1461.5, 90.6], [-1465.3, 87.7]], along: [-0.35, 0.94] },
  { ring: [[-1465.3, 87.7], [-1461.5, 90.6], [-1465, 91.3], [-1471.4, 88.8], [-1470.5, 85.5]], along: [0.91, 0.41] },
  { ring: [[-1477.1, 56.3], [-1462.5, 54.7], [-1462.8, 66.4], [-1470.5, 85.5], [-1471.4, 88.8], [-1482.4, 84.3]], along: [-0.18, 0.98], kind: 'concrete' },
];
/** The shore with the steps, and the basin, whose sides go straight down: x, z. */
const line = (...p) => p.map(([e, n]) => [e, -n]);
const SHORE = line([-1517.3, 47.7], [-1488.9, 59.9], [-1486.9, 59.2], [-1485.1, 47.8], [-1446.9, 43.8]);
const BASIN = line([-1465.3, 87.7], [-1455, 62.5], [-1462.4, 59.2], [-1462.8, 66.4], [-1470.5, 85.5], [-1465.3, 87.7]);
const ENDS = [SHORE[0], SHORE.at(-1)];
const on = (points, x, z, d = 0.5) => points.some(([ax, az], i) => i && distSqToSegment(x, z, ...points[i - 1], ax, az) < d * d);

/** How many steps go down from this spot of the shore, or null where no planks reach the water. */
export const planksAt = (x, z) => (x < -1518 || x > -1446 || z > -43 || z < -89 ? null : on(SHORE, x, z) ? TREADS : on(BASIN, x, z) ? 0 : null);

const RINGS = DECKS.map(({ ring }) => ring.flatMap(([e, n]) => [e, -n]));
/** Is this spot on the decks, or less than `room` from the shore with the steps? Nobody moors there, and no invented beds stand there. */
export const byPlanks = (x, z, room = 0) => x > -1530 && x < -1435 && z > -100 && z < -30 && (RINGS.some((r) => pointInRing(x, z, r)) || on(SHORE, x, z, room));

/**
 * One piece of shore from a to b ([x, z]). p, q: away from the water at both ends, as long as a mitre asks for. ground(x, z): its height.
 * foot: how deep the front goes. coping: [how far the quay's coping beside it reaches out over the water, how far in, its height], to close its end.
 */
export function drawPlankEdge(structure, a, b, p, q, ground, foot, treads, coping) {
  const [ya, yb] = [[a, p], [b, q]].map(([c, v]) => ground(c[0] + v[0] * 0.3, c[1] + v[1] * 0.3) + TOP);
  const A = (o, y) => [a[0] - p[0] * o, y, a[1] - p[1] * o], B = (o, y) => [b[0] - q[0] * o, y, b[1] - q[1] * o];
  const quad = (...c) => structure.quad(...c.flat(), 'plank');
  for (let k = 0; k <= treads; k++) {
    const o = k * DEEP, low = k * RISE, last = k === treads;
    if (k) { quad(A(o, ya - low), B(o, yb - low), B(o - DEEP, yb - low), A(o - DEEP, ya - low)); structure.across(a[1] - b[1], b[0] - a[0]); } // boards along the shore
    quad(A(o, last ? foot : ya - low - RISE), B(o, last ? foot : yb - low - RISE), B(o, yb - low), A(o, ya - low));
  }
  // Where the planks end, the steps show their side and the stones of the quay theirs.
  for (const [c, P, y] of [[a, A, ya], [b, B, yb]]) if (ENDS.some(([x, z]) => Math.hypot(x - c[0], z - c[1]) < 0.3)) {
    for (let k = 1; k <= treads; k++) quad(P((k - 1) * DEEP, foot), P(k * DEEP, foot), P(k * DEEP, y - k * RISE), P((k - 1) * DEEP, y - k * RISE));
    if (coping) structure.quad(...P(coping[0], y - TOP), ...P(-coping[1], y - TOP), ...P(-coping[1], coping[2]), ...P(coping[0], coping[2]), 'granite');
  }
}

/** The decks, in bands along their boards. */
export function drawPlankDecks(structure, ground) {
  for (const { ring, along, kind = 'plank' } of DECKS) {
    const l = Math.hypot(...along), [c, s] = [along[0] / l, along[1] / l];
    const flat = ring.map(([e, n]) => [e * c + n * s, n * c - e * s]);
    const corner = (u, v) => { const x = u * c - v * s, z = -(u * s + v * c); return [x, ground(x, z) + TOP, z]; };
    const vs = flat.map((p) => p[1]), lo = Math.min(...vs), hi = Math.max(...vs);
    for (let v = lo + BAND; v < hi; v += BAND) vs.push(v);
    vs.sort((a, b) => a - b);
    for (let i = 1; i < vs.length; i++) {
      const [v0, v1] = [vs[i - 1], vs[i]], mid = (v0 + v1) / 2;
      if (v1 - v0 < 1e-6) continue;
      const cuts = [];
      flat.forEach(([u, v], j) => {
        const [uu, vv] = flat[(j + 1) % flat.length];
        if (v > mid !== vv > mid) cuts.push([v0, mid, v1].map((h) => u + ((uu - u) * (h - v)) / (vv - v)));
      });
      cuts.sort((a, b) => a[1] - b[1]);
      for (let j = 1; j < cuts.length; j += 2) {
        const [from, to] = [cuts[j - 1], cuts[j]], n = Math.max(1, Math.ceil((to[1] - from[1]) / PIECE)), at = (h, t) => from[h] + (to[h] - from[h]) * t;
        for (let k = 0; k < n; k++) {
          structure.quad(...corner(at(0, k / n), v0), ...corner(at(0, (k + 1) / n), v0), ...corner(at(2, (k + 1) / n), v1), ...corner(at(2, k / n), v1), kind);
          structure.across(s, c);
        }
      }
    }
  }
}
