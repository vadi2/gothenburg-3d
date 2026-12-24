// Solar cells lying on a roof, seen on the city's aerial photo. A look asks for them with `solar`, a list of
// { at: the four corners of the field in metres, [[x, z], …], the first two along its lower edge; rows, cols; fill: how much of a row and a column is cells }.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { PLAIN, F_RAISED } from '../styles.js';

const CELLS = '#27313d', OVER = 0.12; // m above the roof

/** `planes`: the slopes of the roof as [a, c, d], each height = a * east + c * north + d over `y`; without them it is flat. */
export function solarCells(t, fields, planes, y, seed, cap) {
  const height = (x, n) => y + OVER + (planes ? Math.min(...planes.map(([a, c, d]) => a * x + c * n + d)) : 0);
  t.setColor(cap.set(CELLS)); t.setFac(PLAIN, seed, 1, F_RAISED); t.setDepth(0); t.setNormal(0, 1, 0);
  for (const { at: [p, q, r, s], rows, cols, fill } of fields) {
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
