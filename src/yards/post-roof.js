// A flat roof on posts, of BLOCKS (../features/far-yards.js): petrol stations, awnings.
/** Its middle x, z, size, height of its underside, thickness, the angle it is turned by, its colour, posts on either side, and how far they stand in from the edge. */
export const postRoof = (x, z, long, wide, high, thick, turn, colour, n, inset = 1) => {
  const a = (turn * Math.PI) / 180, at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
  const along = Array.from({ length: n }, (_, i) => (i / (n - 1) - 0.5) * (long - 2 * inset)), across = wide / 2 - inset;
  return [[x, z, long, wide, thick, turn, colour, high],
    ...along.flatMap((u) => [-across, across].map((v) => [...at(u, v), 0.2, 0.2, high, turn, '#c9cdcd']))];
};
