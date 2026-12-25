// The parking deck at the eastern end of Torpa, on two levels by the slope down to the railway: open, with a low wall of concrete round it.
// Outline and floors off the city's base map (41.2 and 42.4 m above the sea, up to 5 m over the ground in the north); cars, the wall between the levels and
// the ways in off its aerial photo of 2025. The faces towards the slope are a guess. The cars: ../torpa-deck-cars.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'step'), EDGE = paint('#b5b2aa', 'step'), FLOOR = paint('#66655f', 'step');
const THICK = 0.3, HIGH = 1; // m, the wall round it

/** `ring`: clockwise from the north-west, in the world; `gate`: which side is the way in, `shared`: the one that the other level closes; `door`: outside the way in; `y`: the floor over the ground there. */
function level(name, middle, ring, gate, shared, door, y) {
  const local = ([x, z]) => [x - middle[0], z - middle[1]], RING = ring.map(local), walls = edges(RING), closed = walls.filter((e, i) => i !== gate && i !== shared);
  const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * THICK, b[1] - nz * THICK], [a[0] - nx * THICK, a[1] - nz * THICK]];
  return { name, at: middle, origin: middle, heading: 0, door: local(door), open: true, deck: { ring: RING, y }, solids: closed.map(thick), build(p, f, drop) {
    const foot = -drop - 0.5;
    for (const e of walls) wall(f, e, foot, y, WALL);
    p.bare(...RING);
    lid(f, RING, [0, 0], y, FLOOR);
    for (const e of closed) {
      f.block(...at(e, e.len / 2, -THICK), ...e.n, e.len, y - 0.3, y + HIGH, THICK + 0.02, EDGE);
      f.block(...at(e, e.len / 2, 0), -e.n[0], -e.n[1], e.len, y, y + HIGH, THICK, EDGE);
      for (let t = 5; t < e.len - 2; t += 5) f.block(...at(e, t, 0), ...e.n, 0.35, foot, y - 0.3, 0.06, EDGE); // where its frames stand
    }
    const { a, b, n } = walls[gate], out = ([x, z]) => [x + n[0] * 1.5, p.ground(x + n[0] * 1.5, z + n[1] * 1.5) + 0.03, z + n[1] * 1.5];
    f.quad(FLOOR, [a[0], y, a[1]], [b[0], y, b[1]], out(b), out(a), [0, 1, 0]);
  } };
}

export default [
  level('Parking deck in Torpa, lower level', [4555.5, -1859.4], [[4548, -1873.7], [4565.2, -1872.4], [4564.9, -1868.3], [4563, -1845.1], [4559, -1845.4], [4552.5, -1846], [4545.8, -1846.5]], 4, 2, [4555.5, -1844.5], 0.1),
  level('Parking deck in Torpa, upper level', [4583.2, -1852.8], [[4564.9, -1868.3], [4581.7, -1866.9], [4580.8, -1856.3], [4603.4, -1854.5], [4602.1, -1837.3], [4579.4, -1839.1], [4579.8, -1843.8], [4577.5, -1844], [4572.5, -1844.35], [4563, -1845.1]], 7, -1, [4575, -1842.7], 0.2),
];
