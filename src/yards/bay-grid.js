// Car parks whose every bay shows from the air (T73): the lines round the bays of ROWS as LINES of far/<place>.js, 12 cm wide. The lines that features/far-yards.js paints itself are as thin as real ones and break up seen from above.
import { way } from './far-yards-plan.js';

const DEEP = 2.5; // m: half a bay

/** The lines between all bays of `rows` (as ROWS in far-yards-plan.js) and along both ends of them. */
export const bayGrid = (rows, colour = '#b9bab8') => rows.flatMap(([x0, z0, x1, z1, n, turn]) => {
  const a = (turn * Math.PI) / 180, [ax, az] = [Math.cos(a) * DEEP, -Math.sin(a) * DEEP], [px, pz] = [(x1 - x0) / (n - 1), (z1 - z0) / (n - 1)];
  const at = (k, side) => [x0 + px * (k - 0.5) + ax * side, z0 + pz * (k - 0.5) + az * side];
  const between = Array.from({ length: n + 1 }, (_, k) => [at(k, -1), at(k, 1)]);
  return [...between, [at(0, -1), at(n, -1)], [at(0, 1), at(n, 1)]].map((line) => [colour, way(0.12, line)]);
});
