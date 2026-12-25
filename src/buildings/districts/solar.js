// Solar cells on part of a sloping roof, where the city's aerial photo shows them. A look asks for them with `cells`, a list of
// { at: the four corners of the field in metres, [[x, z], …], the first two along its lower edge; rows, cols; fill: how much of a row and a column is cells }.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { PLAIN, F_RAISED } from '../styles.js';
import { toSegment } from '../shapes.js';

const CELLS = '#27313d', OVER = 0.12; // m above the roof

/**
 * The slope over the wall nearest to the lower edge of a field, for a roof that goes round a bend: { outer: the walls, x, y, …; slope: rise per metre }.
 * [a, c, d] as in roof.planes.
 */
function slopeOver({ outer, slope }, [p, q]) {
  const x = (p[0] + q[0]) / 2, n = -(p[1] + q[1]) / 2;
  let best = null, least = Infinity;
  for (let i = 0; i < outer.length; i += 2) {
    const k = (i + 2) % outer.length, wall = [outer[i], outer[i + 1], outer[k], outer[k + 1]], off = toSegment(x, n, ...wall);
    if (off < least) { least = off; best = wall; }
  }
  const [ax, ay, bx, by] = best, long = Math.hypot(bx - ax, by - ay), nx = (ay - by) / long, ny = (bx - ax) / long, side = Math.sign((x - ax) * nx + (n - ay) * ny) * slope;
  return [nx * side, ny * side, -(ax * nx + ay * ny) * side];
}

/** `planes`: the slopes of the roof as [a, c, d], each height = a * east + c * north + d over `y`; or a roof round a bend, see slopeOver. */
export function solarCells(t, fields, planes, y, seed, cap) {
  t.setColor(cap.set(CELLS)); t.setFac(PLAIN, seed, 1, F_RAISED); t.setDepth(0); t.setNormal(0, 1, 0);
  for (const { at: [p, q, r, s], rows, cols, fill } of fields) {
    const slopes = planes.outer ? [slopeOver(planes, [p, q])] : planes, height = (x, n) => y + OVER + Math.min(...slopes.map(([a, c, d]) => a * x + c * n + d));
    const corner = (u, v) => {
      const [x, z] = [0, 1].map((k) => (p[k] * (1 - u) + q[k] * u) * (1 - v) + (s[k] * (1 - u) + r[k] * u) * v);
      t.vert(x, height(x, -z), z, 1, 1, 2, 9);
    };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u0 = i / cols, u1 = (i + fill[1]) / cols, v0 = j / rows, v1 = (j + fill[0]) / rows;
      corner(u0, v0); corner(u1, v0); corner(u1, v1); corner(u0, v1); t.quad();
    }
  }
}
