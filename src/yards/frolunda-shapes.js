// Shapes that the yards of Frölunda in src/yards/far/ share (T57). A file there may export nothing but its lists.
const BAY = 2.5; // m

/** A line of ROWS in far.js: bays side by side from the middle of the first to about that of the last one, square to that line; `taken`: how many of a hundred. */
export const bays = (x0, z0, x1, z1, taken) => {
  const n = Math.max(2, Math.floor(Math.hypot(x1 - x0, z1 - z0) / BAY + 0.01) + 1), turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI + 90;
  return [x0, z0, x1, z1, n, Math.round(turn * 10) / 10, taken];
};

/** The outline of a rectangle from its north-western corner to its south-eastern one. */
export const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
