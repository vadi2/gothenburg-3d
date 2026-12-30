// The east shore of Sannegårdshamnen's outer basin, south of the bridge: a small beach of shingle with sand behind it, then loose stones as far as the deck in the south. Read off the city's aerial photos of
// 2023 and 2025 (CC0; docs/reference/backa-teater-lattice-shore.md). The kinds of shore are in far-shores.js; here: what lies on land beside it. The size of the stones and the look of the play tower under its blue roof are guesses.
// No three.js or ctx here.

/** The water's edge from the quay by the bridge to the deck, x, z: the map's own line. */
const EDGE = [[-2343.5, 254.1], [-2339.2, 259.4], [-2335.4, 279], [-2331.4, 289.6], [-2319.3, 321.6], [-2320.3, 329.9], [-2319.8, 338.5], [-2320.9, 343.9], [-2319.8, 348.9], [-2319.2, 354.9], [-2321.1, 357.1], [-2323.5, 364], [-2323.7, 375.5], [-2325, 383], [-2323.4, 393.1], [-2321.4, 398.6], [-2321.5, 416.1], [-2322.1, 422.3], [-2323.7, 428.2]];
const BEACH_ENDS = 3; // the corner of EDGE where the larger stones begin
const strip = (from, to, wide) => EDGE.slice(from, to + 1).map(([x, z]) => [[x + 0.2, z], [x + wide, z]]);
const SHINGLE_WIDE = 6.5; // m

/** Stones on land, as FIELDS in frihamnen-shore.js has them: small ones on the shingle, larger ones above those in the water. */
export const BEACH_FIELDS = [
  { bare: true, gap: 0.55, size: [0.05, 0.14], high: 0, pale: 1.35, rows: strip(0, BEACH_ENDS, SHINGLE_WIDE) },
  { gap: 0.62, size: [0.2, 0.28], high: 0, pale: 1.1, rows: strip(BEACH_ENDS, EDGE.length - 1, 1.9) },
];
const BEACH = EDGE.slice(0, BEACH_ENDS + 1);
/** The gravel these small stones lie on, x, z; it goes on for a bit under the sand. */
export const BEACH_GRAVEL = [...BEACH, ...BEACH.map(([x, z], i) => [x + SHINGLE_WIDE + (i ? 0.9 : 0), z]).reverse()];
/** The sand behind the shingle, up to the birches, x, z. */
export const BEACH_SAND = [[-2334.5, 256.8], [-2331.5, 257.3], [-2328.1, 259.4], [-2324.4, 263.1], [-2320.4, 265.6], [-2316.1, 266.9], [-2314.1, 270.9], [-2314.3, 277.6], [-2315.1, 283.5], [-2316.3, 288.5], [-2318.0, 292.0], [-2320.0, 294.0], [-2321.8, 294.0], [-2323.6, 292.0], [-2325.4, 288.0], [-2327.5, 282.0], [-2329.5, 274.5], [-2331.4, 265.5], [-2333.3, 259.9], [-2335.1, 257.7]];
/** Nobody moors here. */
export const byBeach = (x, z) => x > -2346 && x < -2312 && z > 255 && z < 430;
const northward = (points) => points.flatMap(([x, z]) => [x, -z]);
/** The same edge for STRETCHES in far-shores.js, x and north: the beach, then the stones and the last corners by the deck. */
export const BEACH_STRETCHES = [
  ['shingle', ...northward(BEACH)],
  ['stones', ...northward(EDGE.slice(BEACH_ENDS)), -2323.1, -429.5, -2320.4, -430.5],
];
