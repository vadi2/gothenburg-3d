// The strips just beyond the edge of the map that have the real houses, streets, lawns and trees, those of STRIPS in
// pipeline/beyond_edge.py less what lies within the city. Elsewhere out there outskirts.js draws all but the lawns and pitches of the first 150 m
// and the trees of the first 200 m and by real houses (up to 1 km beyond the map), which it sows and trees.js plants.

/** x0, z0, x1, z1, m. The west one begins a whole number of 2 m from the edge of the map: so the raster of trees.js keeps its squares in the city. */
export const REAL = [[3759, -1910, 4640, 200], [-4181, 3034, -1600, 4480]];

export const inReal = (x, z) => REAL.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

/** The map with those strips, from `extent_m` of meta.json: west, south, east, north, m. */
export const withStrips = (extent) =>
  REAL.reduce(([w, s, e, n], [x0, z0, x1, z1]) => [Math.min(w, x0), Math.min(s, -z1), Math.max(e, x1), Math.max(n, -z0)], extent);
