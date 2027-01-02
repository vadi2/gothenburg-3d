// Where things lie on Doktor Fries torg, measured in the city's aerial photo of 2025: src/features/doktor-fries-torg.js.
const CORNER = [321.4, 2554.5], V = [0.712, 0.702]; // the eastern corner of the northern row of houses; away from that row, across the square
export const U = [-0.702, 0.712]; // along the row, from the street
export const BASIN = [7, 6.1, 16.6, 17.2]; // m along U and V, with its edge: [u0, v0, u1, v1]. The same in pipeline/doktor_fries_basin.py.

export const at = (u, v) => [CORNER[0] + U[0] * u + V[0] * v, CORNER[1] + U[1] * u + V[1] * v];

/** The basin in water.json. It is drawn with the square, not by water.js and pond-shores.js. */
export const isFriesBasin = (w) => w.n === 'Doktor Fries torg';

/** Whether a path [x, z, x, z, ...] leads over the slabs: roads.js draws none there, it would lie on top of them. */
export const onFriesSlabs = (xz) => {
  for (let i = 0; i < xz.length; i += 2) if (Math.hypot(xz[i] - 307, xz[i + 1] - 2586) < 38) return true;
  return false;
};
