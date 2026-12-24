// What lies on the two cycle paths of Hisingsbron: red asphalt and a stop line before the span that goes up, and the low kerb towards
// the road. Measured in the city's aerial photo of 2025 (docs/reference/bike-paths.md).
import { dividedPath } from '../core/road-width.js';

/** [x, z] of the stop line, where riders wait, and of the far end of the red field behind it, towards the span. */
const STOPS = [
  [71.4, -813.9, 68.5, -818.2], [32.5, -877.9, 35.4, -873.5],  // west side, from the south and from the north
  [99.4, -832.6, 96, -837.6], [58.6, -891.9, 60, -889.8],      // east side
];
// Where the west side is wider, on the outside, for benches: [x, z, m] from north to south.
const BAYS = [
  [[-20.5, -955.1, 0], [-18.5, -952.2, 2.2], [29.5, -881.4, 2.2], [31.5, -878.5, 0]],
  [[73.7, -816, 0], [76.2, -812.2, 2.8], [91.2, -788, 2.1], [109.7, -757.1, 0]],
];
const LINE = 0.3, KERB = 0.28, HIGH = 0.12; // m
const EDGE = 0.15;                          // m between the red and the edge of the path

/** The sample of deck d nearest to a place, in metres along it, if the place is on it. */
function along(d, x, z) {
  let best = null, bd = (d.hw + 0.5) ** 2;
  for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i], ux = b.x - a.x, uz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz || 1)));
    const e = (a.x + ux * t - x) ** 2 + (a.z + uz * t - z) ** 2;
    if (e < bd) { bd = e; best = a.s + (b.s - a.s) * t; }
  }
  return best;
}

/** The deck from s to e metres along it, sample by sample. */
function* parts(d, s, e) {
  const mix = (a, b, m) => { const t = (m - a.s) / (b.s - a.s), at = (k) => a[k] + (b[k] - a[k]) * t; return { x: at('x'), y: at('y'), z: at('z'), nx: at('nx'), nz: at('nz'), tilt: at('tilt') }; };
  for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i], from = Math.max(s, a.s), to = Math.min(e, b.s);
    if (to - from > 0.01) yield [mix(a, b, from), mix(a, b, to)];
  }
}

/**
 * Makes room for the bays: `drawn`, as bridges/tapers.js gives it, are the samples for everything that is drawn at an offset from them,
 * moved and stretched so that only the outer edge lies further out. The pieces say so to deckAt.
 */
export function widenBikeDeck(d) {
  const path = dividedPath(d.s);
  if (!path) return;
  const out = Math.sign(path.walk.off), bays = BAYS.map((bay) => bay.map(([x, z, m]) => [along(d, x, z), m]).sort((p, q) => p[0] - q[0])).filter((bay) => bay.every(([s]) => s !== null));
  if (!bays.length) return;
  const wider = (s) => {
    for (const bay of bays) for (let i = 1; i < bay.length; i++) {
      const [a, m] = bay[i - 1], [b, n] = bay[i];
      if (s >= a && s <= b) return m + ((n - m) * (s - a)) / (b - a || 1);
    }
    return 0;
  };
  const by = d.pts.map((p) => wider(p.s));
  d.drawn = d.pts.map((p, i) => {
    const mid = (out * by[i]) / 2, k = 1 + by[i] / 2 / d.hw;
    return by[i] ? { ...p, x: p.x + p.nx * mid, z: p.z + p.nz * mid, y: p.y + mid * (p.tilt || 0), nx: p.nx * k, nz: p.nz * k, tilt: (p.tilt || 0) * k } : p;
  });
  for (let i = 1; i < by.length; i++) {
    const q = d.pts[i - 1].piece;
    if (q && by[i - 1] + by[i]) q[out > 0 ? 'inL' : 'inR'] = -(by[i - 1] + by[i]) / 2;
  }
}

/** beside(x, z, y): is there a street's deck at this height? */
export function drawBikeDeck(d, surface, lines, structure, beside) {
  const path = dividedPath(d.s);
  if (!path) return;
  const w = d.hw - EDGE;
  for (const [x0, z0, x1, z1] of STOPS) {
    const stop = along(d, x0, z0), end = along(d, x1, z1);
    if (stop === null || end === null) continue;
    for (const [a, b] of parts(d, Math.min(stop, end), Math.max(stop, end))) surface.strip(a, b, w, -w, 0.012, 'red');
    for (const [a, b] of parts(d, stop - LINE / 2, stop + LINE / 2)) lines.strip(a, b, w, -w, 0.03, 'line');
  }
  // The kerb stands on the side away from the walkers, as long as the road runs next to it.
  const side = -Math.sign(path.walk.off), out = side * (d.hw + 0.02), into = out - side * KERB;
  for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i];
    if (!a.piece || ![a, b].every((p) => beside(p.x + p.nx * side * (d.hw + 1.2), p.z + p.nz * side * (d.hw + 1.2), p.y))) continue;
    structure.wall(a, b, out, -0.05, HIGH, 'concrete');
    structure.wall(a, b, into, -0.05, HIGH, 'concrete');
    structure.strip(a, b, Math.max(out, into), Math.min(out, into), HIGH, 'concrete');
  }
}
