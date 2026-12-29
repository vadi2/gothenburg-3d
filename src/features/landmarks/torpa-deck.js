// The parking deck at the eastern end of Torpa, on two levels by the slope down to the railway: open, with a low wall of concrete round it.
// Outline off the city's base map, which has the floors 1.2 m apart; here each lies 0.4 m over the ground at its way in, 0.8 m apart
// and up to 4.6 m over the ground in the north-west. The wall between the levels and the ways in off its aerial photo of 2025. The faces towards the slope are a guess. The cars: ../deck-cars.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'concrete'), EDGE = paint('#b5b2aa', 'concrete'), FLOOR = paint('#66655f', 'concrete');
const THICK = 0.3, HIGH = 1; // m, the wall round it
const Y = 0.4; // m, the floor over the ground at its way in, or the slope comes up through it

/** `ring`: clockwise from the north-west, in the world; `gate`: which side is the way in, `shared`: the one that the other level closes; `door`: outside the way in; `eye`: a place on the floor that sees all its corners. */
function level(name, middle, ring, gate, shared, door, eye) {
  const local = ([x, z]) => [x - middle[0], z - middle[1]], RING = ring.map(local), walls = edges(RING), closed = walls.filter((e, i) => i !== gate && i !== shared);
  const thick = (e) => [e.a, e.b, at(e, e.len, -THICK), at(e, 0, -THICK)];
  return { name, at: middle, origin: middle, heading: 0, door: local(door), open: true, deck: { ring: RING, y: Y }, solids: closed.map(thick), build(p, f, drop) {
    const foot = -drop - 0.5;
    for (const e of walls) wall(f, e, foot, Y, WALL);
    p.bare(...RING);
    lid(f, RING, local(eye), Y, FLOOR);
    for (const e of closed) {
      f.block(...at(e, e.len / 2, -THICK), ...e.n, e.len, Y - 0.3, Y + HIGH, THICK + 0.02, EDGE);
      f.block(...at(e, e.len / 2, 0), -e.n[0], -e.n[1], e.len, Y, Y + HIGH, THICK, EDGE);
      for (let t = 5; t < e.len - 2; t += 5) f.block(...at(e, t, 0), ...e.n, 0.35, foot, Y - 0.3, 0.06, EDGE); // where its frames stand
    }
    const way = walls[gate], { a, b } = way, out = (t) => { const [x, z] = at(way, t, 1.5); return [x, p.ground(x, z) + 0.03, z]; };
    f.quad(FLOOR, [a[0], Y, a[1]], [b[0], Y, b[1]], out(way.len), out(0), [0, 1, 0]);
  } };
}

export default [
  level('Parking deck in Torpa, lower level', [4555.5, -1859.4], [[4548, -1873.7], [4565.2, -1872.4], [4564.9, -1868.3], [4563, -1845.1], [4559, -1845.4], [4552.5, -1846], [4545.8, -1846.5]], 4, 2, [4555.5, -1844.5], [4555.5, -1859.4]),
  level('Parking deck in Torpa, upper level', [4583.2, -1852.8], [[4564.9, -1868.3], [4581.7, -1866.9], [4580.8, -1856.3], [4603.4, -1854.5], [4602.1, -1837.3], [4579.4, -1839.1], [4579.8, -1843.8], [4577.5, -1844], [4572.5, -1844.35], [4563, -1845.1]], 7, -1, [4575, -1842.7], [4580.3, -1850]),
];
