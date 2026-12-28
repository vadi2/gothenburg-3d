// The dark wall that keeps the noise of the motorway from Tynnered, and the bushes behind it (T70). Its line is that of the city's survey, where it is a fence ("Southern Tynnered, beyond the height grid" in
// plot-edges.json); its height is a guess from its shadow in the city's aerial photo of 2025 (CC0). m, x east and z south.
const TALL = 3, THICK = 0.3, STEP = 6, WALL = '#4a4c4b', CAP = '#8b8f8f'; // m; so long is a piece at most: each stands level on the slope, the next one a little higher
const LINE = [[-4449.2, 5220.2], [-4446.6, 5221.5], [-4423.2, 5252.4], [-4375.4, 5302], [-4334.8, 5353.9], [-4325.6, 5365.8], [-4282.6, 5430.5], [-4257.9, 5464.5]];
const BUSHES = [['#6a6444', '#5f5c3c', '#746a4b'], ['#4f5a34', '#5d683c', '#46502f'], ['#6a6444', '#5d683c', '#746a4b']], ROW = 2.6; // m between two bushes

/** Points along the line, about `step` m apart, with the way it runs there: x, z, turn in degrees, and the length of the piece. */
const along = (step) => LINE.slice(1).flatMap(([u, w], i) => {
  const [x, z] = LINE[i], long = Math.hypot(u - x, w - z), n = Math.ceil(long / step), turn = (Math.atan2(z - w, u - x) * 180) / Math.PI;
  return Array.from({ length: n }, (_, k) => [x + ((u - x) * (k + 0.5)) / n, z + ((w - z) * (k + 0.5)) / n, turn, long / n]);
});
const luck = (n) => { const v = Math.sin(n * 91.7) * 9173.1; return v - Math.floor(v); };

export const BLOCKS = along(STEP).flatMap(([x, z, turn, long]) => [[x, z, long + 0.1, THICK, TALL, turn, WALL], [x, z, long + 0.1, THICK + 0.12, 0.08, turn, CAP, TALL]]);

/** Three rows of bushes on the side of the homes, 8 m deep; further south they stand higher than the wall. */
export const HEAPS = along(ROW).flatMap(([x, z, turn], i) => {
  const a = (turn * Math.PI) / 180, south = z > 5360 ? 1.3 : 1;
  return [1.9, 4.3, 6.7].map((off, row) => {
    const n = 3 * i + row, back = off + 0.8 * (luck(n) - 0.5), r = 1.35 + 0.5 * luck(n + 0.3);
    return [x + back * Math.sin(a), z + back * Math.cos(a), r, r * 0.95, south * (2 + 1.3 * luck(n + 0.6)), 360 * luck(n + 0.8), BUSHES[Math.floor(3 * luck(n + 0.1))]];
  });
});
