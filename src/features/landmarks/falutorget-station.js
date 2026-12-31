// The gas station at Falutorget in Gullbergsvass: three narrow dispensers under roofs of their own, two pale pads beside them, the board with the prices, and the walled yard with the two long containers
// and the machines that fill them. Where the map draws one roof over all of it there is none.
// Places, sizes and colours are read off the city's aerial photo of 2025, heights off the shadows there and off the city's base map (the substation and the shelter beside it).
// Guesses: everything one sees from the side: walls, doors, dispensers, and what the machines are. There is no name and no brand.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';
import { sign } from './vanortsgatan-station.js';

const WHITE = paint('#dfe1df', 0), PAD = paint('#8f8e85', 'concrete'), KERB = paint('#a19f98', 0), WALL = paint('#c4c2b8', 'concrete'), FLOOR = paint('#77777a', 'concrete'), LID = paint('#c9cbc1', 0), SEAM = paint('#a3a69e', 0);
const STEEL = paint('#8d9292', 0), DARK = paint('#2b2e30', 0), GREEN = paint('#a9b5a8', 0), HATCH = paint('#4b5250', 0), GATE = paint('#6d7376', 0);

const ORIGIN = [881.7, 1085], TURN = 30.3, C = Math.cos((TURN * Math.PI) / 180), S = Math.sin((TURN * Math.PI) / 180);
/** From metres east and north to the model's own: x along the south-eastern wall of the yard, z out from it. */
const here = ([east, north]) => { const e = east - ORIGIN[0], n = north - ORIGIN[1]; return [e * C + n * S, e * S - n * C]; };
const box = ([x, z], long, wide) => rect(x - long / 2, x + long / 2, z - wide / 2, z + wide / 2);

const DISPENSERS = [[851.7, 1138], [858.9, 1127.2], [865.4, 1118]].map(here), ROOF = 3.2;
const PADS = [[853, 1136], [860.3, 1123]].map(here);
const BOARD = here([848.4, 1116.6]);
const YARD = rect(0, 9.4, -15.8, 0), BACK = rect(4.6, 9.4, -21.8, -15.8), HIGH = 3.4, THICK = 0.25;
const TANKS = [rect(0.75, 3.65, -14.4, -3.2), rect(5.4, 8.3, -14.4, -2.4)], CONTAINER = 2.9;
const PLANT = rect(10.2, 13.6, -8.6, 0.6), PLANT_HIGH = 2.8;
const SHELTER = [[883.8, 1117.4], [885.6, 1123.7], [889.4, 1122.6], [887.6, 1116.3]].map(here), SUBSTATION = [[896.8, 1106.1], [891.9, 1112.7], [894.3, 1114.5], [899.2, 1107.8]].map(here);
const POSTS = SHELTER.map((o, i) => o.map((v, k) => v + (SHELTER[(i + 2) % 4][k] - v) * 0.06)); // a little in from the corners of its roof

export default [{
  name: 'Gas station at Falutorget', at: [866.8, -1119.7], origin: [ORIGIN[0], -ORIGIN[1]], heading: TURN, door: DISPENSERS[1], fine: true, open: true,
  solids: [...DISPENSERS.map((o) => box(o, 5, 1.1)), box(BOARD, 0.6, 2.2), YARD, BACK, PLANT, ...POSTS.map((o) => box(o, 0.2, 0.2)), SUBSTATION], build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.4;
  for (const o of PADS) f.quad(PAD, ...box(o, 7.4, 6.4).map(([x, z]) => [x, p.ground(x, z) + 0.05, z]).reverse(), [0, 1, 0]);
  DISPENSERS.forEach((o) => dispenser(p, f, o));
  sign(p, f, BOARD, 7.5, 3.6, 1.5);

  // The yard: walls all round, a wall between the two containers, and a gate to each half in the north.
  for (const ring of [YARD, BACK]) f.quad(FLOOR, ...ring.map(([x, z]) => [x, p.ground(x, z) + 0.06, z]).reverse(), [0, 1, 0]);
  const wall = (x0, x1, z0, z1, high = HIGH) => p.block(x0, x1, foot, high, z0, z1, WALL);
  wall(0, 9.4, -THICK, 0); wall(0, THICK, -15.8, 0); wall(4.45, 4.45 + THICK, -21.8, 0, 3.1); wall(9.4 - THICK, 9.4, -21.8, 0);
  p.block(0.1, 4.5, p.ground(2, -16) + 0.1, 2.4, -15.85, -15.78, GATE); p.block(4.7, 9.2, p.ground(7, -22) + 0.1, 2.4, -21.85, -21.78, GATE);
  for (const [x, z] of [[2.3, -15.85], [6.95, -21.85]]) f.block(x, z, 0, -1, 0.05, 0.2, 2.4, 0.03, DARK);
  for (const [[x0, z0], , [x1, z1]] of TANKS) {
    const y = p.ground((x0 + x1) / 2, (z0 + z1) / 2);
    p.block(x0, x1, y - 0.2, y + CONTAINER, z0, z1, LID);
    for (let z = z0 + 1.4; z < z1 - 0.4; z += 1.4) p.block(x0 - 0.02, x1 + 0.02, y + CONTAINER - 0.02, y + CONTAINER + 0.04, z - 0.04, z + 0.04, SEAM);
  }
  for (const [x, z, long, wide, high, hex] of [[2.1, -15.1, 2.2, 0.8, 1.9, STEEL], [6, -17.6, 1.6, 2.4, 2.2, STEEL], [8, -18.4, 1.3, 3.8, 2.5, WHITE], [6, -20.3, 1.6, 1.5, 1.7, GREEN]]) {
    const y = p.ground(x, z); p.block(x - long / 2, x + long / 2, y - 0.1, y + high, z - wide / 2, z + wide / 2, hex);
  }
  for (const x of [5.6, 6, 6.4]) p.limb([x, 1.4, -18.7], [x, 2.6, -14], 0.05, 0.05, STEEL, 6); // pipes to the container

  { // the white house for the pumps, with three fans on its roof
    const [[x0, z0], , [x1, z1]] = PLANT; p.block(x0, x1, foot, PLANT_HIGH, z0, z1, WHITE);
    for (const z of [-7, -4.6, -2.2]) { p.cyl(0.42, 0.42, 0.22, 12, STEEL, x0 + 1.7, PLANT_HIGH + 0.11, z); p.cyl(0.32, 0.32, 0.04, 12, DARK, x0 + 1.7, PLANT_HIGH + 0.23, z); }
    for (const z of [-6.4, -2]) f.block(x1, z, 1, 0, 1, p.ground(x1, z) + 0.05, 2.15, 0.04, STEEL);
  }
  p.prism(SUBSTATION, foot, 3.1, GREEN, GREEN);
  { // four dark hatches along its roof
    const [a, b, c] = SUBSTATION, mid = [(a[0] + b[0]) / 2 + (c[0] - b[0]) / 2, (a[1] + b[1]) / 2 + (c[1] - b[1]) / 2], long = [b[0] - a[0], b[1] - a[1]];
    for (const t of [-0.36, -0.12, 0.12, 0.36]) p.block(mid[0] + long[0] * t - 0.65, mid[0] + long[0] * t + 0.65, 3.05, 3.16, mid[1] + long[1] * t - 0.5, mid[1] + long[1] * t + 0.5, HATCH);
    const e = edges(SUBSTATION)[0]; for (const t of [2.2, 6]) f.block(...at(e, t), ...e.n, 1.1, 0.1, 2.2, 0.04, HATCH);
  }
  p.prism(SHELTER, 2.35, 2.5, WHITE, WHITE);
  for (const [x, z] of POSTS) p.block(x - 0.05, x + 0.05, p.ground(x, z) - 0.3, 2.4, z - 0.05, z + 0.05, STEEL);
}

/** A dispenser on its island, with a post at each end that carries its narrow roof. */
function dispenser(p, f, [x, z]) {
  const y = p.ground(x, z);
  p.prism(box([x, z], 5.8, 1.5), y - 0.3, y + 0.16, KERB, KERB);
  p.block(x - 2.9, x + 2.9, y + ROOF - 0.35, y + ROOF, z - 0.8, z + 0.8, WHITE);
  for (const s of [-1, 1]) p.block(x + s * 2.3 - 0.15, x + s * 2.3 + 0.15, y, y + ROOF - 0.3, z - 0.3, z + 0.3, STEEL);
  p.block(x - 1.1, x + 1.1, y + 0.1, y + 2.1, z - 0.35, z + 0.35, WHITE);
  for (const s of [-1, 1]) for (const u of [-0.55, 0.55]) {
    f.block(x + u, z + s * 0.35, 0, s, 0.7, y + 1.15, y + 1.85, 0.02, DARK);
    p.limb([x + u * 1.7, y + 1.7, z + s * 0.4], [x + u * 1.7, y + 0.6, z + s * 0.45], 0.03, 0.03, DARK, 5);
  }
}
