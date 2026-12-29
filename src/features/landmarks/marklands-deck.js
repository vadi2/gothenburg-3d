// The parking deck by the western rows of Marklandsgatan in Högsbotorp: one open floor of pale concrete, level with the street at its south-west corner, where one drives in between
// two white walls, and higher over the ground to the north and east, up to 3 m. Outline, floor (28.1 m above the sea; here 0.15 m over the ground at the way in) and the stair in the south-east are the city's survey (Baskarta); the stairs in the
// north-west, the walls, the railing and the bays are off its aerial photo of 2025. The faces towards the slope are a guess. The cars: ../deck-cars.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, lid, wall } from './facade.js';

const WALL = paint('#8d8a82', 'concrete'), EDGE = paint('#b5b2aa', 'concrete'), FLOOR = paint('#a6a295', 'concrete'), WHITE = paint('#dcdad2', 'step'), LINE = paint('#d6d3c8', 0), IRON = paint('#6b4a4a', 0), HOUSE = paint('#4b5257', 'step'), FELT = paint('#3d4448', 'roofing'), DOOR = paint('#8b9296', 0);
const AT = [-2160.2, 4203], from = (list) => list.map(([x, z]) => [x - AT[0], z - AT[1]]);
const RING = from([[-2169, 4171.6], [-2151.5, 4171.5], [-2151.3, 4234.2], [-2169, 4234.2]]);
export const WAY_IN = [[-2169, 4233.8], [-2169, 4227.1]], OUT = 3.6; // on the edge of the deck, and how far the slope there reaches out; m
const Y = 0.15, SLAB = 0.32, KERB = 0.2, HIGH = 1; // m: the floor over the street at the way in; thickness; kerb; walls and railing
const [north, east, south, west] = edges(RING);
const cut = (e, t0, t1) => ({ ...e, a: at(e, t0), b: at(e, t1), len: t1 - t0 }), gate = cut(west, 0.4, 7.1), side = cut(west, 7.1, west.len);
const thick = ({ a, b, n: [nx, nz] }) => [a, b, [b[0] - nx * 0.3, b[1] - nz * 0.3], [a[0] - nx * 0.3, a[1] - nz * 0.3]];
const square = (x0, z0, x1, z1) => from([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const STAIRS = [[square(-2169.1, 4171.5, -2164.2, 4175.9), 2.9], [square(-2169.1, 4175.9, -2164, 4180.4), 2.5], [square(-2157.2, 4227.5, -2151.9, 4234.2), 2.7]]; // each: its outline and height over the deck
const WINGED = [[[-2172.6, 4227], [-2164.2, 4227]], [[-2172.6, 4234.1], [-2169, 4234.1]]].map(from); // the two white walls, from end to end

export default [{
  name: 'Marklandsgatan, parking deck', at: [-2154, 4231], origin: AT, heading: 0, door: from([[-2174, 4230.5]])[0], open: true, deck: { ring: RING, y: Y },
  solids: [...[north, east, south, side].map(thick), ...STAIRS.map(([ring]) => ring), ...WINGED.map(([[x0, z], [x1]]) => [[x0, z - 0.12], [x1, z - 0.12], [x1, z + 0.12], [x0, z + 0.12]])], build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  p.bare(...RING);
  lid(f, RING, [0, 0], Y, FLOOR);
  for (const e of [north, east, south, west]) {
    wall(f, e, foot, Y - SLAB, WALL);
    for (let t = 5; t < e.len - 2; t += 5) f.block(...at(e, t, 0), ...e.n, 0.35, foot, Y - SLAB, 0.06, EDGE); // where its frames stand
  }
  const rim = (e, high, col) => { f.block(...at(e, e.len / 2, -0.3), ...e.n, e.len, Y - SLAB, Y + high, 0.34, col); f.block(...at(e, e.len / 2, 0), -e.n[0], -e.n[1], e.len, Y, Y + high, 0.3, col); };
  rim(south, HIGH, WHITE); rim(north, HIGH, EDGE);
  for (const e of [east, side]) {
    rim(e, KERB, EDGE);
    const spot = (t, y) => { const [x, z] = at(e, t, -0.15); return [x, Y + y, z]; }, many = Math.round(e.len / 2.5);
    for (const y of [0.6, HIGH]) p.limb(spot(0, y), spot(e.len, y), 0.03, 0.03, IRON, 4);
    for (let i = 0; i <= many; i++) p.box(0.06, HIGH - KERB, 0.06, IRON, ...spot((e.len * i) / many, (HIGH + KERB) / 2));
    for (let t = 1; t < e.len - (e === east ? 6.5 : 9); t += 2.5) f.block(...at(e, t, -2.9), e.n[1], -e.n[0], 5, Y - 0.02, Y + 0.012, 0.09, LINE);
  }
  // The way in, and the white walls beside it.
  const out = (t) => { const [x, z] = at(gate, t, OUT); return [x, p.ground(x, z) + 0.03, z]; };
  wall(f, gate, Y - SLAB - 0.1, Y, WALL);
  f.quad(FLOOR, [gate.a[0], Y, gate.a[1]], [gate.b[0], Y, gate.b[1]], out(gate.len), out(0), [0, 1, 0]);
  for (const [[x0, z], [x1]] of WINGED) p.block(x0, x1, foot, Y + HIGH, z - 0.12, z + 0.12, WHITE);
  for (const [ring, high] of STAIRS) {
    const [[x0, z0], , [x1, z1]] = ring, sides = edges(ring), deckward = sides[z0 > 0 ? 0 : 1]; // its door opens on to the deck
    for (const e of sides) wall(f, e, foot, Y + high, HOUSE);
    lid(f, ring, [(x0 + x1) / 2, (z0 + z1) / 2], Y + high, FELT);
    f.block(...at(deckward, deckward.len / 2, 0), ...deckward.n, 1, Y, Y + 2.1, 0.05, DOOR);
  }
}
