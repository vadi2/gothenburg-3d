// The parking deck on Glasmästaregatan behind the angled house of Krokslätt: open, 66 m long, a storey above the street and level with the wood behind it.
// Outline and top off the city's base map, the rows, railings and lamps off its aerial photo of 2025; the wall to the street is a guess.
// The cars on it are those of traffic/parked.js, which finds the lanes on the map; features/deck-ramps.js raises the ground at the way in.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'step'), EDGE = paint('#a5a29a', 'step'), FLOOR = paint('#8a8780', 'step'), IRON = paint('#4a4d4e', 0), LAMP = paint('#8b9293', 0);
const AT = [1508.7, 2889.2], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
// The west side is cut at the way in, by the north-west corner.
const RING = from([[1480.1, 2866.8], [1544.3, 2882.6], [1537.2, 2911.6], [1473, 2895.8], [1478.1, 2874.8]]), WAY_IN = 4, Y = 1.4, RAMP = 7; // Y: just clear of the game's hill, which is higher in the north than the real one; RAMP: as in deck-ramps.js, m
const ROWS = [[[1510.2, 2882.5], [1505.6, 2901.8]], [[1525.6, 2886.5], [1521, 2905.6]]].map(from); // railings between two rows of cars
const LAMPS = from([[1494.2, 2871.3], [1510.4, 2875.4], [1526.3, 2879.3], [1477, 2881.5], [1508.6, 2889], [1524, 2893]]);
const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * 0.35, b[1] - nz * 0.35], [a[0] - nx * 0.35, a[1] - nz * 0.35]];
const sides = edges(RING).filter((e, i) => i !== WAY_IN), rows = ROWS.map((r) => edges(r)[0]);

export default [{ name: 'Krokslätt, parking deck', at: [1509, 2889], origin: AT, heading: 0, door: [-32, -21], open: true, deck: { ring: RING, y: Y }, solids: [...sides, ...rows].map(thick), build }];

function build(p, f, drop) {
  for (const e of edges(RING)) wall(f, e, -drop - 0.5, Y, WALL);
  p.bare(...RING);
  lid(f, RING, [0, 0], Y, FLOOR);
  const { a, b, n } = edges(RING)[WAY_IN], out = ([x, z]) => [x + n[0] * RAMP, p.ground(x + n[0] * RAMP, z + n[1] * RAMP) + 0.05, z + n[1] * RAMP];
  f.quad(FLOOR, [a[0], Y, a[1]], [b[0], Y, b[1]], out(b), out(a), [0, 1, 0]);
  for (const [v, s] of [[a, 1], [b, -1]]) { const o = out(v), foot = -drop - 0.5; f.quad(WALL, [v[0], foot, v[1]], [o[0], foot, o[2]], o, [v[0], Y, v[1]], [-n[1] * s, 0, n[0] * s]); }
  const rail = (e, foot) => {
    const at = (t, d) => [e.a[0] + (e.b[0] - e.a[0]) * t - e.n[0] * d, e.a[1] + (e.b[1] - e.a[1]) * t - e.n[1] * d], many = Math.round(e.len / 2.5);
    for (const y of [0.55, 1.05]) p.limb([at(0, 0.15)[0], Y + y, at(0, 0.15)[1]], [at(1, 0.15)[0], Y + y, at(1, 0.15)[1]], 0.03, 0.03, IRON, 4);
    for (let i = 0; i <= many; i++) { const [x, z] = at(i / many, 0.15); p.box(0.06, 1.05 - foot, 0.06, IRON, x, Y + (1.05 + foot) / 2, z); }
  };
  for (const e of sides) {
    f.block((e.a[0] + e.b[0]) / 2 - e.n[0] * 0.3, (e.a[1] + e.b[1]) / 2 - e.n[1] * 0.3, ...e.n, e.len, Y - 0.35, Y + 0.3, 0.36, EDGE);
    f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, -e.n[0], -e.n[1], e.len, Y, Y + 0.3, 0.3, EDGE);
    rail(e, 0.3);
    for (let t = 8; t < e.len - 3; t += 8) { const s = t / e.len; f.block(e.a[0] + (e.b[0] - e.a[0]) * s, e.a[1] + (e.b[1] - e.a[1]) * s, ...e.n, 0.35, -drop - 0.5, Y - 0.35, 0.05, EDGE); } // where the frames of the deck stand
  }
  for (const e of rows) rail(e, 0);
  for (const [x, z] of LAMPS) { p.cyl(0.05, 0.07, 5, 8, LAMP, x, Y + 2.5, z); p.box(0.5, 0.1, 0.25, LAMP, x, Y + 5, z); }
}
