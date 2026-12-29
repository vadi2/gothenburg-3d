// The parking deck of the hospital in Högsbotorp (57-19): one open floor of asphalt, level with the street at its north-western corner, where one drives in, and higher over the
// slope to the south and east. Outline and the height of its rim are the city's survey (Baskarta), like the two stair houses, the shed and the canopy; the bays, the fence and
// their roofs are off its aerial photo of 2025. The walls of the stair houses and the faces towards the slope are a guess. The cars: ../deck-cars.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'concrete'), EDGE = paint('#b5b2aa', 'concrete'), FLOOR = paint('#858486', 0), LINE = paint('#d6d3c8', 0), IRON = paint('#3b4144', 0), BRICK = paint('#bd9581', 'brick'), RED = paint('#a8674e', 'tile'), DOOR = paint('#59636a', 0);
const AT = [-2194.4, 4403], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]), square = (x0, z0, x1, z1) => from([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const RING = square(-2215.5, 4380.1, -2173.3, 4426);
export const WAY_IN = [[-2215.5, 4389.4], [-2215.5, 4383.4]], OUT = 3.5; // on the edge of the deck, and how far out the ramp reaches; m
const Y = 0.45, SLAB = 0.32, KERB = 0.25, HIGH = 1.1; // m: the floor over the street, or the slope comes up through it; its thickness; kerb; fence
const [north, east, south, west] = edges(RING);
const cut = (e, t0, t1) => ({ ...e, a: at(e, t0), b: at(e, t1), len: t1 - t0 });
const gate = cut(west, 36.6, 42.6), low = cut(west, 0, 36.6), high = cut(west, 42.6, west.len), eastern = [cut(east, 0, 12.1), cut(east, 19.6, east.len)]; // the stair house stands in the gap
const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * 0.3, b[1] - nz * 0.3], [a[0] - nx * 0.3, a[1] - nz * 0.3]];
const ISLAND = square(-2191.45, 4388.2, -2191.15, 4413.8); // a kerb with a fence between two rows of bays
const HOUSES = [ // each: outline, eaves over the deck, which side its door is on, and where on it if not in the middle, m
  [square(-2208.4, 4406.2, -2202.3, 4412.3), 2.5, 2], [square(-2173.3, 4392.2, -2167.1, 4399.7), 2.6, 3, 6.3], [square(-2215.1, 4380.4, -2208.2, 4382.9), 2.2, 2]];
// Rows of bays, each `BAY` wide. DOWN: from x0 to x1, the z of the first line, how many bays to the south. ACROSS: from z0 to z1, the x of the first line, how many bays to the east.
const BAY = 2.5, DOWN = [[-2208, -2203, 4388.6, 7], [-2196.6, -2191.6, 4389, 10], [-2191, -2186, 4389, 10], [-2178.8, -2173.8, 4380.6, 4], [-2178.8, -2173.8, 4395.6, 7]], ACROSS = [[4418.7, 4424, -2215, 16]];

export default [{
  name: 'Hospital in Högsbotorp, parking deck', at: [-2191.2, 4403.1], origin: AT, heading: 0, door: from([[-2219, 4386.4]])[0], open: true, deck: { ring: RING, y: Y },
  solids: [...[north, ...eastern, south, low, high].map(thick), ISLAND, ...HOUSES.map(([ring]) => ring)], build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  p.bare(...RING);
  lid(f, RING, [0, 0], Y, FLOOR);
  for (const e of [north, east, south, west]) {
    wall(f, e, foot, Y, WALL);
    for (let t = 5; t < e.len - 2; t += 5) if (e !== west || t < 34) f.block(...at(e, t), ...e.n, 0.35, foot, Y - SLAB, 0.06, EDGE);
  }
  const fence = (e) => {
    const spot = (t, y) => { const [x, z] = at(e, t, -0.15); return [x, Y + y, z]; }, many = Math.max(1, Math.round(e.len / 2.5));
    for (const y of [0.45, 0.78, HIGH]) p.limb(spot(0, y), spot(e.len, y), 0.025, 0.025, IRON, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, HIGH - KERB, 0.06, IRON, ...spot((e.len * i) / many, (HIGH + KERB) / 2));
  };
  for (const e of [north, ...eastern, south, low, high]) {
    f.block(...at(e, e.len / 2, -0.3), ...e.n, e.len, Y - SLAB, Y + KERB, 0.34, EDGE); f.block(...at(e, e.len / 2), -e.n[0], -e.n[1], e.len, Y, Y + KERB, 0.3, EDGE);
    fence(e);
  }
  f.walls(ISLAND, Y, Y + KERB, EDGE); lid(f, ISLAND, [(ISLAND[0][0] + ISLAND[1][0]) / 2, 0], Y + KERB, EDGE); fence(edges(ISLAND)[1]);
  const out = (t) => { const [x, z] = at(gate, t, OUT); return [x, p.ground(x, z) + 0.03, z]; };
  f.quad(FLOOR, [gate.a[0], Y, gate.a[1]], [gate.b[0], Y, gate.b[1]], out(gate.len), out(0), [0, 1, 0]);
  const line = (x0, z0, x1, z1) => { const [[a, b], [c, d]] = from([[x0, z0], [x1, z1]]); p.block(a - 0.045, c + 0.045, Y - 0.02, Y + 0.012, b - 0.045, d + 0.045, LINE); };
  for (const [x0, x1, z, n] of DOWN) for (let i = 0; i <= n; i++) line(x0, z + i * BAY, x1, z + i * BAY);
  for (const [z0, z1, x, n] of ACROSS) for (let i = 0; i <= n; i++) line(x + i * BAY, z0, x + i * BAY, z1);
  for (const [ring, eaves, side, t] of HOUSES) house(f, ring, foot, Y + eaves, edges(ring)[side], t);
  const [[cx, cz]] = from([[-2170.4, 4389]]); // the low canopy north of the eastern stair house; the lower door it belongs to is not drawn, and the ground leaves only 1.2 to 1.9 m under it
  p.box(5.8, 0.18, 6.3, IRON, cx, Y - 0.7, cz); for (const [a, b] of [[-2.6, -2.9], [2.6, -2.9], [2.6, 2.9]]) p.box(0.14, Y - 0.7 - foot, 0.14, IRON, cx + a, (Y - 0.7 + foot) / 2, cz + b);
}

/** A small house of brick under a low red roof, whose ridge runs along its longer side. */
function house(f, ring, foot, eaves, front, t = front.len / 2) {
  const [[x0, z0], , [x1, z1]] = ring;
  f.walls(ring, foot, eaves, BRICK);
  f.hip(x0, x1, z0, z1, eaves, eaves + Math.min(x1 - x0, z1 - z0) * 0.12, RED, { over: 0.25, end: 0, wall: BRICK });
  f.block(...at(front, t), ...front.n, 1.1, Y, Y + 2.05, 0.05, DOOR);
}
