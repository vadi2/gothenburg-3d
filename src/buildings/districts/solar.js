// Solar cells on part of a sloping roof, where the city's aerial photo shows them. A look asks for them with `cells`, a list of
// { at: the four corners of the field in metres, [[x, z], …], the first two along its lower edge; rows, cols; fill: how much of a row and a column is cells }.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { orientedBox } from '../shapes.js';
import { towardsR } from '../gables.js';
import { PLAIN, F_RAISED } from '../styles.js';

const CELLS = '#27313d', OVER = 0.12, PANEL = [1.05, 1.7]; // m above the roof; m, width and height of one panel
export const NEW = 128; // a seed with which the shader does not wear their colour

/** The fields of `text`, `u0:u1,v0:v1` with a space between, in metres from the middle of a house as in gables.js: panels side by side with a thin line round each. */
export function panelFields(text, outer) {
  const box = orientedBox(outer), [ax, ay] = towardsR(box);
  const at = (u, v) => [box.cx + ax * u - ay * v, -(box.cy + ay * u + ax * v)];
  return text.split(' ').map((field) => {
    const [[u0, u1], [v0, v1]] = field.split(',').map((side) => side.split(':').map(Number)), count = (size, one) => Math.max(1, Math.round(size / one));
    return { at: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], rows: count(v1 - v0, PANEL[1]), cols: count(u1 - u0, PANEL[0]), fill: [0.97, 0.95] };
  });
}

/** `up(east, north)`: height of the roof over `y`. */
export function solarCells(t, fields, up, y, seed, cap) {
  const height = (x, n) => y + OVER + up(x, n);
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
