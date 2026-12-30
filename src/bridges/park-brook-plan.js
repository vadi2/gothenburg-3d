// The brook across the big lawn in Slottsskogen: how wide it is, where its sills and slabs lie. Its middle is the map's (water.json); the rest is read off the city's aerial photo of 2025,
// in metres along it from the small pond: docs/reference/slottsskogen-parts.md. Heights, and what the edges look like at eye height, are a guess. No three.js or ctx here: the workers for the ground run this too.

const START = '-11894,-22381'; // dm, how the line begins in water.json
export const isBrook = (w) => !!w.l && `${w.l[0]},${w.l[1]}` === START;

// [along, m to its western edge, m to its eastern edge]. Down to CHANNEL a brook between banks of earth, below that a channel between edges of steel, which narrows before the spiral.
const WIDE = [[0, 1.2, 1.3], [5, 1, 1.2], [15, 0.7, 1.4], [20, 1, 1], [25, 1, 1.2], [35, 0.9, 1.2], [40, 0.8, 0.8], [50, 1.1, 1], [55, 0.8, 2.2], [58, 0.8, 3], [63, 1, 3.7], [66, 1, 0.9], [72, 1.1, 0.9], [79.5, 1.1, 1.3],
  [85, 1.6, 1.8], [90, 1.9, 1.7], [95, 1.9, 2.4], [101, 1.5, 1.5], [110, 1, 1], [120, 0.9, 1], [125, 1.6, 1.6], [130, 1.4, 2.3], [134.7, 1.1, 1.3], [140, 1, 1.2], [147, 0.6, 1.5], [155, 1.1, 1.2], [164.5, 1, 1.2], [170, 1, 1.4], [175, 1, 2.2],
  [182, 0.6, 1.8], [186, 0.5, 0.7], [189, 0.5, 0.5], [392, 0.5, 0.5], [400, 0.25, 0.25], [423, 0.25, 0.25], [427, 0.42, 0.42]];
export const CHANNEL = 186, GRAVEL = 398, SPIRAL = 413;
// Most of the sills are in the city's survey too, as low walls across the brook; yards/surveyed-edges.js leaves out every wall in this box (x and z, m).
export const SILLS = [0.6, 21, 24, 27, 30, 33, 37, 40, 44, 47, 50, 66, 72, 80, 87.5, 101, 104, 107, 115, 135, 144, 155, 164, 182.5];
export const SILL_WALLS = [-1186, 2246, -1158, 2388];
// Where one walks over it: [along, m along it, m across it, a path leads over it]
export const SLABS = [[13.5, 2.6, 3.6, 1], [109.9, 3, 3.4, 1], [199.9, 1.5, 1.9], [254.8, 1.5, 1.9], [303.8, 1.4, 1.9], [364.3, 2.4, 2, 1]];
const LONE = new Set(['-11664,-24134', '-11601,-24666', '-11643,-25116']); // how the footways begin (roads.json, dm) that are nothing but such a slab, without a path to it
/** Is the way s of the map only a slab over the brook? roads.js draws no path there. */
export const isSlab = (s) => LONE.has(`${s.p[0]},${s.p[1]}`);

const STEP = 1; // m between points along it
const between = (rows, s, k) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < s) i++; const [a, b] = [rows[i - 1], rows[i]], t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };

/** Points along the brook w: { s, x, z, nx, nz, west, east }, with (nx, nz) to its western side. The map's corners are rounded, those of the spiral only a little. */
export function alongBrook(w) {
  const p = [], out = [];
  for (let i = 0; i < w.l.length; i += 2) p.push([w.l[i] / 10, -w.l[i + 1] / 10]);
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const long = cum.at(-1), rows = p.map(([x, z], i) => [cum[i], x, z]), at = (s) => [between(rows, s, 1), between(rows, s, 2)];
  for (let s = 0; s < long; s += s < SPIRAL ? STEP : 0.4) {
    const r = Math.min(s, long - s, Math.max(0.5, Math.min(2, SPIRAL - s))), q = [-1, -0.5, 0, 0.5, 1].map((k) => at(s + k * r));
    out.push({ s, x: q.reduce((sum, c) => sum + c[0], 0) / 5, z: q.reduce((sum, c) => sum + c[1], 0) / 5, west: between(WIDE, s, 1), east: between(WIDE, s, 2) });
  }
  out.forEach((o, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
    o.nx = -(b.z - a.z) / l; o.nz = (b.x - a.x) / l;
  });
  return out;
}

/** Outline [x, z, ...] of the piece `points` of the brook, `more` m wider on each side. */
export const outline = (points, more = 0) => [...points.flatMap(({ x, z, nx, nz, west }) => [x + nx * (west + more), z + nz * (west + more)]), ...points.toReversed().flatMap(({ x, z, nx, nz, east }) => [x - nx * (east + more), z - nz * (east + more)])];

/** Where the ground is cut open for it: core/low-water.js. */
export function brookHoles(water) {
  return water.filter(isBrook).map((w) => [Float64Array.from(outline(alongBrook(w)))]);
}
