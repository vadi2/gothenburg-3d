/**
 * The two rows of points of a cabin. foot, head: z of [front glass at the centre, at its edge, first point of the side,
 * ...pillars, last point of the side, rear glass at its edge, at the centre]; footX, headX: half the width at the side.
 */
export function cab({ foot, head, footX, headX, glass = 0.07, tail = glass }) {
  const row = (z, a) => {
    const n = z.length, g = a - glass, h = a - tail, b = z.slice(3, n - 3);
    return [[0, z[0]], [g * 0.55, z[0] + (z[1] - z[0]) * 0.3], [g, z[1]], [a - 0.012, z[2]], ...b.map((q) => [a, q]), [a - 0.02, z[n - 3]], [h, z[n - 2]], [h * 0.55, z[n - 1] + (z[n - 2] - z[n - 1]) * 0.3], [0, z[n - 1]]];
  };
  const f = row(foot, footX), K = f.length - 1;
  return { foot: f, head: row(head, headX), sides: [3, K - 3], glass: 1.9 };
}
