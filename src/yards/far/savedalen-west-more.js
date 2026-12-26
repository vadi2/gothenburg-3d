// Western Sävedalen, by hand (T56), beside what ways_to_houses.py writes in savedalen-west.js: the paths to the front doors of the rows, and two more trees that would stand in its houses.
/** Of each row the first and the last front door, how many homes, and how long and in which direction the path to the lane goes: m, x and z; and how much longer the last one is. */
const ROWS_OF_HOMES = [
  [[5754.7, -1633.4], [5772.5, -1633.3], 3, 6, [0, 1], 1.5], [[5782, -1627.5], [5806, -1616.5], 4, 7, [-0.41, 0.91]], [[5733.9, -1595.3], [5733.8, -1586.2], 2, 8, [-1, 0]],
  [[5759.5, -1602.7], [5759.7, -1583.5], 4, 7, [-1, 0]], [[5794.1, -1580.1], [5793.9, -1599.4], 4, 6.5, [1, 0]],
  [[5642.2, -1542.2], [5647.1, -1561.5], 4, 5, [0.97, 0.25]], [[5661.7, -1561.2], [5656.3, -1541.6], 4, 7.8, [-0.96, 0.27]],
];
const HALF = 0.6; // m, half the width
export const PAVED = ROWS_OF_HOMES.flatMap(([[ax, az], [bx, bz], homes, short, [dx, dz], more = 0]) => Array.from({ length: homes }, (_, i) => {
  const x = ax + ((bx - ax) * i) / (homes - 1), z = az + ((bz - az) * i) / (homes - 1), long = short + (more * i) / (homes - 1), at = (along, across) => [x + dx * along - dz * across, z + dz * along + dx * across];
  return ['#a9a59c', [at(0, -HALF), at(long, -HALF), at(long, HALF), at(0, HALF)]];
}));
export const FELLED = [[5516.5, -2590.5], [5529.5, -2244.5]]; // m, x and z as in far-trees.txt
