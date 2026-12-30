// The east shore of Sannegårdshamnen's outer basin, south of the bridge: a small beach, then loose stones as far as the deck in the south. Read off the city's aerial photos of
// 2023 and 2025 (CC0; docs/reference/backa-teater-lattice-shore.md). The kinds of shore are in far-shores.js; here: what lies on land beside it. The size of the stones is a guess.
// No three.js or ctx here.

/** The water's edge from the quay by the bridge to the deck, x, z: the map's own line. */
const EDGE = [[-2343.5, 254.1], [-2339.2, 259.4], [-2335.4, 279], [-2331.4, 289.6], [-2319.3, 321.6], [-2320.3, 329.9], [-2319.8, 338.5], [-2320.9, 343.9], [-2319.8, 348.9], [-2319.2, 354.9], [-2321.1, 357.1], [-2323.5, 364], [-2323.7, 375.5], [-2325, 383], [-2323.4, 393.1], [-2321.4, 398.6], [-2321.5, 416.1], [-2322.1, 422.3], [-2323.7, 428.2]];
const SAND_ENDS = 3; // the corner of EDGE where the stones begin
const strip = (from, to, wide) => EDGE.slice(from, to + 1).map(([x, z]) => [[x + 0.2, z], [x + wide, z]]);

/** Stones on land, as FIELDS in frihamnen-shore.js has them: small ones on the sand, larger ones above those in the water. */
export const BEACH_FIELDS = [
  { gap: 0.95, size: [0.07, 0.17], high: 0, pale: 1.35, rows: strip(1, SAND_ENDS, 3.6) },
  { gap: 0.62, size: [0.2, 0.28], high: 0, pale: 1.1, rows: strip(SAND_ENDS, EDGE.length - 1, 1.9) },
];
/** The sand behind the water's edge, up to the birches, x, z. */
export const BEACH_SAND = [[-2341.8, 255], [-2336, 256.2], [-2330, 257.5], [-2322.5, 265], [-2314, 267.5], [-2314.4, 281], [-2317, 291], [-2321, 295], [-2329.6, 293], [-2331.4, 289.6], [-2335.4, 279], [-2339.2, 259.4]];
/** Nobody moors here. */
export const byBeach = (x, z) => x > -2346 && x < -2312 && z > 255 && z < 430;
