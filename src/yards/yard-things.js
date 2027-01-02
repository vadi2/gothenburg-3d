// Small things of wood and sheet iron for a yard, as BLOCKS of src/yards/far.js: boards along a line, a table with benches, a bench, something round such as a bin. Places and sizes in m, turn in degrees as in BLOCKS.

/** Boards on edge along these points. */
export const boards = (colour, tall, thick, line) => line.slice(1).map(([x, z], i) => {
  const [u, w] = line[i];
  return [(x + u) / 2, (z + w) / 2, Math.hypot(x - u, z - w), thick, tall, (Math.atan2(w - z, x - u) * 180) / Math.PI, colour];
});
/** From metres along and across a thing that stands at x, z, turned like a block, to its place. */
export const turned = (x, z, turn) => {
  const a = (turn * Math.PI) / 180;
  return (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
};
/** A table with its two benches, turned like a block. */
export const table = (x, z, turn, colour) => {
  const at = turned(x, z, turn);
  return [
    [x, z, 1.8, 0.75, 0.05, turn, colour, 0.7],
    ...[-0.65, 0.65].map((v) => [...at(0, v), 1.8, 0.28, 0.05, turn, colour, 0.42]),
    ...[-0.6, 0.6].flatMap((u) => [
      [...at(u, 0), 0.09, 0.6, 0.7, turn, colour], [...at(u, 0), 0.07, 1.4, 0.06, turn, colour, 0.36],
      ...[-0.6, 0.6].map((v) => [...at(u, v), 0.07, 0.07, 0.42, turn, colour]),
    ]),
  ];
};
/** A bench with a back; its legs are always grey. */
export const bench = (x, z, turn, colour) => {
  const at = turned(x, z, turn);
  return [
    [x, z, 1.7, 0.42, 0.06, turn, colour, 0.42], [...at(0, -0.24), 1.7, 0.05, 0.4, turn, colour, 0.5],
    ...[-0.7, 0.7].map((u) => [...at(u, 0), 0.07, 0.4, 0.42, turn, '#4a4c4c']),
  ];
};
/** Something round and upright, `r` m from the middle to its corners: eight sides, of four blocks through one another. */
export const round = (x, z, r, tall, colour) => [0, 45, 90, 135].map((turn) => [x, z, 2 * r * Math.cos(Math.PI / 8), 2 * r * Math.sin(Math.PI / 8), tall, turn, colour]);
