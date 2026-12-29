// The parking deck on Fredrikskulle in Mölndal: one open floor, level with the street at its western corner, where one drives in, and up to 5 m over the ground in the east. A second way in
// leads under it from the north, beside a low flat roof. The outline is the map's (without a jog of 0.9 m in the south); walls, bays and that roof are off the city's aerial photo of 2021. How high the walls are is read off their
// shadows there; the sides, the garage door and which edges have a railing are a guess. The cars: ../deck-cars.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'concrete'), EDGE = paint('#b5b2aa', 'concrete'), FLOOR = paint('#99958c', 'concrete'), LINE = paint('#d6d3c8', 0), IRON = paint('#4a4d4e', 0), FELT = paint('#7d8487', 'roofing'), DOOR = paint('#5d6467', 0);
const AT = [1583, 3267], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]); // AT sees every corner of the deck, for lid()
/** On the edge of the deck, and how far the slope there reaches out; m. */
export const WAY_IN = [[1561, 3264.9], [1564.9, 3259.5]], OUT = 2.5;
const RING = from([...WAY_IN, [1573.2, 3248.1], [1587, 3258.2], [1594.2, 3248.3], [1608.2, 3258.5], [1589.8, 3283.8], [1585.6, 3280.7], [1584.5, 3282.2]]);
const Y = 0.25, SLAB = 0.35, HIGH = 0.95, KERB = 0.2; // m: the floor over the street at the way in; thickness; walls and railings; kerb under a railing
const sides = edges(RING), [gate, west, north, notch, northEast, east, southEast, jog, south] = sides, closed = sides.slice(1), railed = [south, southEast, jog];
const MIDDLE = edges(from([[1579.4, 3270], [1586.8, 3258.6]]))[0], BEHIND = edges(from([[1579.4, 3270], [1594, 3248.9]]))[0]; // the low wall between two rows of bays, and with the edge beyond it, for the second row
const ROOF = from([[1587.6, 3249.9], [1591.4, 3252.2], [1588, 3256.9], [1584.2, 3254.1]]); // beside the lower way in
const thick = ({ a, b, n: [nx, nz] }, w = 0.3) => [a, b, [b[0] - nx * w, b[1] - nz * w], [a[0] - nx * w, a[1] - nz * w]];
// Rows of bays: the edge they stand at, -1 or 1 for the side of it, from where to where along it, how many, and in which ones there is a car.
const DEEP = 4.8, ROWS = [[west, -1, 0.2, 13.4, 5, [0, 1, 2, 4]], [MIDDLE, 1, 0, MIDDLE.len, 5, [0, 1, 2, 3]], [BEHIND, -1, 0, BEHIND.len, 10, [0, 9]], [east, -1, 2.4, 29.9, 11, [5, 6]]];
/** The cars: the middle of the bay in the world and the way it is driven into, for deck-cars.js. */
export const CARS = ROWS.flatMap(([e, side, t0, t1, n, taken]) => taken.map((i) => {
  const [x, z] = at(e, t0 + ((t1 - t0) * (i + 0.5)) / n, side * (0.35 + DEEP / 2));
  return { x: x + AT[0], z: z + AT[1], ax: -side * e.n[0], az: -side * e.n[1] };
}));

export default [{
  name: 'Fredrikskulle, parking deck', at: AT, origin: AT, heading: 0, door: from([[1562.5, 3261.8]])[0], open: true, deck: { ring: RING, y: Y },
  solids: [...closed.map((e) => thick(e)), thick(MIDDLE, 0.2), ROOF], build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  p.bare(...RING);
  lid(f, RING, [0, 0], Y, FLOOR);
  for (const e of closed) {
    wall(f, e, foot, Y - SLAB, WALL);
    for (let t = 5; t < e.len - 2; t += 5) f.block(...at(e, t, 0), ...e.n, 0.35, foot, Y - SLAB, 0.06, EDGE); // where its frames stand
    const high = railed.includes(e) ? KERB : HIGH;
    f.block(...at(e, e.len / 2, -0.3), ...e.n, e.len, Y - SLAB, Y + high, 0.34, EDGE);
    f.block(...at(e, e.len / 2, 0), -e.n[0], -e.n[1], e.len, Y, Y + high, 0.3, EDGE);
    if (!railed.includes(e)) continue;
    const spot = (t, y) => { const [x, z] = at(e, t, -0.15); return [x, Y + y, z]; }, many = Math.max(1, Math.round(e.len / 2.5));
    for (const y of [0.6, HIGH]) p.limb(spot(0, y), spot(e.len, y), 0.03, 0.03, IRON, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, HIGH - KERB, 0.06, IRON, ...spot((e.len * i) / many, (HIGH + KERB) / 2));
  }
  f.block(...at(MIDDLE, MIDDLE.len / 2, -0.2), ...MIDDLE.n, MIDDLE.len, Y, Y + 0.6, 0.2, EDGE);
  f.block(...at(MIDDLE, MIDDLE.len / 2, 0), -MIDDLE.n[0], -MIDDLE.n[1], MIDDLE.len, Y, Y + 0.6, 0.2, EDGE);
  for (const [e, side, t0, t1, n] of ROWS) for (let i = 0; i <= n; i++) f.block(...at(e, t0 + ((t1 - t0) * i) / n, side * (0.35 + DEEP / 2)), e.n[1], -e.n[0], DEEP, Y - 0.02, Y + 0.012, 0.09, LINE);
  // The way in from the street.
  const out = (t) => { const [x, z] = at(gate, t, OUT); return [x, p.ground(x, z) + 0.03, z]; };
  wall(f, gate, foot, Y, WALL);
  f.quad(FLOOR, [gate.a[0], Y, gate.a[1]], [gate.b[0], Y, gate.b[1]], out(gate.len), out(0), [0, 1, 0]);
  // The lower one: a wide door under the deck, and the flat roof beside it.
  const drive = 9.4, low = Math.max(foot, p.ground(...at(north, drive, 1))); // where the drive of the map meets the edge
  f.block(...at(north, drive), ...north.n, 4.4, low, Math.min(low + 2.1, Y - 0.1), 0.08, DOOR);
  for (const e of edges(ROOF)) wall(f, e, foot, Y - 0.6, WALL);
  lid(f, ROOF, [(ROOF[0][0] + ROOF[2][0]) / 2, (ROOF[0][1] + ROOF[2][1]) / 2], Y - 0.6, FELT);
}
