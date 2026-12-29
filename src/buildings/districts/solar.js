// Solar cells on part of a sloping roof, where the city's aerial photo shows them. A look asks for them with `cells`, a list of
// { at: the four corners of the field in metres, [[x, z], …], the first two along its lower edge; rows, cols; fill: how much of a row and a column is cells; col: another colour, for a field of plain sheet or felt }.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { PLAIN, F_RAISED } from '../styles.js';
import { toSegment } from '../shapes.js';

const CELLS = '#27313d', OVER = 0.12; // m above the roof

/** For solarCells(): a roof that rises evenly from every wall, as one that goes round a bend does (not over a yard or under a mansard); `outer`: the walls, `slope`: rise per metre. */
export const fromWalls = (outer, slope) => (x, n) => {
  let near = Infinity;
  for (let i = 0; i < outer.length; i += 2) { const k = (i + 2) % outer.length; near = Math.min(near, toSegment(x, n, outer[i], outer[i + 1], outer[k], outer[k + 1])); }
  return slope * near;
};

/** `roof`: its height above `y` at a point (east, north). */
export function solarCells(t, fields, roof, y, seed, cap) {
  const height = (x, n) => y + OVER + roof(x, n);
  t.setFac(PLAIN, seed, 1, F_RAISED); t.setDepth(0); t.setNormal(0, 1, 0);
  for (const { at: [p, q, r, s], rows, cols, fill, col } of fields) {
    t.setColor(cap.set(col ?? CELLS));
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
