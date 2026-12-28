// The dark wall that keeps the noise of the motorway from Tynnered, and the bushes behind it (T70). Its line is that of the city's survey, which calls it a fence (LEFT_OUT in
// pipeline/plot_edges.py keeps that one out); its height is a guess from its shadow in the city's aerial photo of 2025 (CC0). m, x east and z south.
const TALL = 3, THICK = 0.3, STEP = 6, WALL = '#4a4c4b', CAP = '#8b8f8f'; // m; so long is a piece at most: each stands level on the slope, the next one a little higher or lower
const LINE = [[-4449.2, 5220.2], [-4446.6, 5221.5], [-4423.2, 5252.4], [-4375.4, 5302], [-4334.8, 5353.9], [-4325.6, 5365.8], [-4282.6, 5430.5], [-4257.9, 5464.5]];
const ROW = 2.6; // m between two bushes

/** Points along the line, about `step` m apart, with the way it runs there: x, z, turn in degrees, and the length of the piece. */
const along = (step) => LINE.slice(1).flatMap(([u, w], i) => {
  const [x, z] = LINE[i], long = Math.hypot(u - x, w - z), n = Math.ceil(long / step), turn = (Math.atan2(z - w, u - x) * 180) / Math.PI;
  return Array.from({ length: n }, (_, k) => [x + ((u - x) * (k + 0.5)) / n, z + ((w - z) * (k + 0.5)) / n, turn, long / n]);
});
const luck = (n) => { const v = Math.sin(n * 91.7) * 9173.1; return v - Math.floor(v); };

export const BLOCKS = along(STEP).flatMap(([x, z, turn, long]) => [[x, z, long + 0.1, THICK, TALL, turn, WALL], [x, z, long + 0.1, THICK + 0.12, 0.08, turn, CAP, TALL]]);

/** Three rows of bushes on the side of the homes, 8 m deep. */
export const BUSHES = along(ROW).flatMap(([x, z, turn], i) => {
  const a = (turn * Math.PI) / 180;
  return [2.1, 4.4, 6.7].map((off, row) => {
    const n = 3 * i + row, back = off + 0.8 * (luck(n) - 0.5), side = 0.9 * (luck(n + 0.3) - 0.5);
    return [x + back * Math.sin(a) + side * Math.cos(a), z + back * Math.cos(a) - side * Math.sin(a), 2.4 + 1.1 * luck(n + 0.6)];
  });
});
