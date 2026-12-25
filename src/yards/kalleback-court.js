// The paved court beside the long house in Kallebäck (T54), after the city's aerial photo of 2025. See docs/reference/kalleback-yards.md.
export const TILT = (3.4 * Math.PI) / 180; // as the high slabs of Kallebäck lie, counter-clockwise from east

/** Turns (x, z) in metres from the middle (cx, cz) of something that lies as the slabs do into a place in the world. */
export const slabFrame = ([cx, cz]) => (x, z) => [cx + x * Math.cos(TILT) + z * Math.sin(TILT), cz - x * Math.sin(TILT) + z * Math.cos(TILT)];

/** The corners of [x, z, half wide, half deep]. */
export const corners = ([x, z, a, b]) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];

/** All but `at` in metres from its middle: [x, z, half wide, half deep]. */
export const COURT = {
  at: [2564.8, 2715], half: [13.2, 26.5], lawn: [0.3, 1, 5.9, 6.6],
  bed: [0.6, -15.2, 6.5, 2.4], terrace: [5, 16.2, 8.7, 6.6], // dry grass; grey slabs
  roof: [0.5, -19.6, 6.5, 1.9], planters: [[-10.1, -22.4], [10.8, -22.9]], shrubs: [[4.4, 17, 2.4, 4.3], [-3.4, 16, 1.1, 7.5], [13, 7, 1.2, 6]],
};

/** For BESIDE in features/pitches.js: the paving round the lawn, and on it the bed, the terrace and single darker slabs. They lie on one another, and the later is seen. */
export const COURT_GROUND = [];
{
  const { half: [w, d], lawn: [lx, lz, lw, ld], bed, terrace } = COURT, world = slabFrame(COURT.at);
  const lay = (surface, part) => COURT_GROUND.push([surface, corners(part).map(([u, v]) => world(u, v))]);
  const from = (x0, z0, x1, z1) => [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2];
  for (const part of [from(-w, -d, w, lz - ld), from(-w, lz - ld, lx - lw, lz + ld), from(lx + lw, lz - ld, w, lz + ld), from(-w, lz + ld, w, d)]) lay('court', part);
  for (let x = -6.6; x < w; x += 3.2) for (let z = 1.6 - d; z < d; z += 3.2) if (Math.abs(x - lx) > lw + 0.55 || Math.abs(z - lz) > ld + 0.55) lay('slab', [x, z, 0.55, 0.55]);
  lay('straw', bed);
  lay('slab', terrace);
}
// The gravel yard of the golf course's keepers, by its sheds at 3273, 2210; outline off the aerial photo.
COURT_GROUND.push(['court', [[3295, 2187.2], [3306, 2186.1], [3313.7, 2193.8], [3314.8, 2203.1], [3319.2, 2204.2], [3317, 2208.6], [3307.7, 2218.5], [3297.2, 2228.4], [3294.4, 2235], [3288.4, 2240.5], [3275.8, 2227.8], [3276.8, 2215.8], [3280.7, 2202], [3285.1, 2194.3]]]);
