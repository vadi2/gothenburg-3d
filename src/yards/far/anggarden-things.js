// What stands in two corners of Änggården (T61): the frames and the fence of the kitchen garden at (-1190, 3385), and the bank of earth between the two fields of the old range at (-1370, 3952).
// Traced on the city's aerial photo of 2025 (CC0); how high things are is a guess. What grows in the garden is in anggarden.js, its ground in anggarden-yards.js. Format as in ../far.js.
const TURN = 4, BOARDS = '#7b6a55', FRAME = '#4c6780', PANES = '#7f97a6', RAIL = '#6f6353';
/** Boards under old windows: lights of about 1.1 m side by side, each by itself, so that the row follows the ground. */
const frame = (x, z, long, wide) => {
  const n = Math.round(long / 1.1), each = long / n, tilt = Math.tan((TURN * Math.PI) / 180);
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * each).flatMap((on) => [[each, wide, 0.36, BOARDS], [each - 0.04, wide - 0.04, 0.4, FRAME], [each - 0.16, wide - 0.16, 0.42, PANES]].map(([l, w, tall, colour]) => [x + on, z - on * tilt, l, w, tall, TURN, colour]));
};
/** A low fence: posts and two rails. */
const fence = ([x0, z0], [x1, z1]) => {
  const long = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(long / 2.4), turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, at = (i) => [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
  return Array.from({ length: n }, (_, i) => [[...at(i), 0.09, 0.09, 1, turn, RAIL], ...[0.42, 0.86].map((lift) => [...at(i + 0.5), long / n, 0.04, 0.09, turn, RAIL, lift])]).flat();
};
const ROUND = [[-1193.2, 3379.5], [-1178.2, 3377.6], [-1177.2, 3384.5], [-1177.6, 3390.3], [-1184, 3391.8], [-1201.2, 3392.8], [-1202, 3380.3], [-1194.6, 3379.6]]; // open where the path from the north comes in

export const BLOCKS = [
  ...[3387.3, 3389.1, 3390.9].flatMap((z) => frame(-1198.7, z, 3.4, 1.4)), ...frame(-1190.4, 3380.9, 5.4, 0.9),
  ...ROUND.slice(1).flatMap((p, i) => fence(ROUND[i], p)),
  [-1193.4, 3377.4, 1.3, 2.6, 1.6, 4, '#aba69f'], [-1189.4, 3378.3, 1.5, 0.7, 0.8, 2, '#3b3f3a'], [-1191.6, 3377.4, 0.6, 2.6, 0.5, 8, '#a58562'], // a store for tools, a box and planks before it
];
export const HEAPS = [[-1368.8, 3951.7, 18, 4, 1.7, 13, '#5d5743']];
