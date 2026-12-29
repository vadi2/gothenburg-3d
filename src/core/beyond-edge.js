// The strips just beyond the edge of the map that have the real houses, streets, lawns and trees, those of STRIPS in
// pipeline/beyond_edge.py less what lies within the city. Elsewhere out there outskirts.js draws all but the lawns and pitches of the first 150 m
// and the trees of the first 200 m and near real houses (more by its GARDENS), which it sows and trees.js plants.

import { Grid } from './spatial.js';

/** x0, z0, x1, z1, m. The west one begins a whole number of 2 m from the edge of the map: so the raster of trees.js keeps its squares in the city. */
export const REAL = [[3759, -1910, 4640, 200], [-4181, 3034, -1600, 4480]];

/** Of the strips below the one with its highway as well, the E6 in Mölndal. */
export const E6 = [500, 4141, 3380, 5110];

/** Further strips where only the streets are the real ones, see pipeline/beyond_edge_streets.py: outskirts.js draws none there, but still sows the trees. */
export const STREETS = [[3380, 4141, 4640, 4782], [-4330, 3034, -4180, 4700], [-4180, 4480, -4000, 4700], [-4000, 4480, -1480, 4860], [4640, -1808, 4800, -1500],
  [-4500, -3200, -3973, 700], [-3973, -3200, -2600, -2538], [-2600, -2712, -1330, -2538], [-860, -2712, 1700, -2538], E6, [-1480, 4480, -950, 5110],
  [0, -3130, 1000, -2712], [0, -3450, 1003, -3130], [-1920, -3004, -1335, -2712], [-1335, -3004, -1000, -2642], [-2000, -3450, -1000, -3004], [-3250, -3565, -2000, -3200],
  [-5000, 4350, -4330, 5150], [-4330, 4700, -4000, 5150]];

/** Is x, z in the area [x0, z0, x1, z1]? */
export const inside = ([x0, z0, x1, z1], x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
/** (x, z) => is that in one of these areas? For a long list that is asked about often. The list may still grow. */
export function inAny(areas) {
  let grid, count = -1;
  return (x, z) => {
    if (count !== areas.length) { grid = new Grid(200); count = areas.length; for (const area of areas) grid.insert(area, ...area); }
    return grid.at(x, z).some((area) => inside(area, x, z));
  };
}
export const inReal = (x, z) => REAL.some((area) => inside(area, x, z));

/** x0, z0, x1, z1, m: here roads.json has the real streets. The last has no real trees and lawns yet. */
const REAL_STREETS = [...REAL, [-4180, 2785, -3970, 3034]];
export const inE6 = (x, z) => inside(E6, x, z);
export const inRealStreets = inAny([...REAL_STREETS, ...STREETS]);

/** The map with those strips, from `extent_m` of meta.json: west, south, east, north, m. */
export const withStrips = (extent) =>
  REAL.reduce(([w, s, e, n], [x0, z0, x1, z1]) => [Math.min(w, x0), Math.min(s, -z1), Math.max(e, x1), Math.max(n, -z0)], extent);
