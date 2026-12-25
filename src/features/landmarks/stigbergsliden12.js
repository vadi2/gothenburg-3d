// Stigbergsliden 12, 30 flats of 2023 by ABAKO above Sjömanshuset: eight floors in pale yellow-beige brick over a foot of slate that grows as the street falls,
// bays of bronze-coloured sheet on the upper five floors, and under them balconies cut into the house, with the corner on piers.
// The west end and the upper street: a photo on the builder's page (sverigehuset.se, Stigbergsliden 2.0). The lower street and the end over Sjömanshuset: the
// architects' drawing there, places read off its perspective. Outline, eaves and where balconies hang towards the rock: the city's survey and aerial.
// Guesses: the doors, and the windows towards the rock.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at } from './facade.js';
import { balcony, highest } from './kjellmansgatan.js';
import { edge } from './linne-row.js';

const flat = (hex) => paint(hex, 0);
const BRICK = paint('#c9bba5', 'brick'), SOLDIER = flat('#bfae96'), SLATE = flat('#4a4c4e'), BRONZE = flat('#8a7045'), BLACK = flat('#25262a'), ROOF = paint('#55585b', 'roofing'), PLANT = flat('#8d9091'), PALE = flat('#d8cbb4'), CEDAR = paint('#3a2f28', 'wood');

const O = [-1773, 880], L = (x, z) => [x - O[0], z - O[1]];
// The corner at the top of the street, the bend in the front, its lower end, then the back.
const TOP = L(-1787.7, 870.2), BEND = L(-1781, 870.4), LOW = L(-1758.9, 877.3), LOW_BACK = L(-1763.8, 889.6), TOP_BACK = L(-1786.6, 882.5), WEST = L(-1787.3, 877.2);
const SEA = 13, STOREY = 2.88, FLOORS = 8, EAVES = STOREY * FLOORS; // y = 0 is the lowest floor of flats, at the upper corner
const RING = [TOP, BEND, LOW, LOW_BACK, TOP_BACK, WEST]; // 13 m deep, where the map's outline has 9: so it is `solids` too

export default [
  { name: 'Stigbergsliden 12', at: [-1773, 878], origin: O, heading: 0, door: [14.1, -2.7], sea: SEA, fine: true, solids: [RING], tall: 23, build: house },
];

function house(p, f, drop) {
  const wall = (w, y0, y1, hex) => f.quad(hex, [w.a[0], y0, w.a[1]], [w.b[0], y0, w.b[1]], [w.b[0], y1, w.b[1]], [w.a[0], y1, w.a[1]], [w.n[0], 0, w.n[1]]);
  const street = edge(LOW, BEND), corner = edge(BEND, TOP), west = edge(TOP, WEST), west2 = edge(WEST, TOP_BACK), south = edge(TOP_BACK, LOW_BACK), east = edge(LOW_BACK, LOW);
  let count = 0;
  const window = (w, t, floor, wide = 1.3, tall = 1.55, bars = [1, 0], sill = 0.85) => f.window(...at(w, t), ...w.n, floor * STOREY + sill, wide, tall, { frame: BLACK, fw: 0.05, out: 0.02, bars, depth: 0.18, glass: count++ % 4 ? UNLIT : ROOM });
  /** A balcony cut into the house: a deep opening with glazed doors at the back and a front of bronze sheet. */
  const loggia = (w, t, floor, wide, depth = 1.5) => {
    f.window(...at(w, t), ...w.n, floor * STOREY + 0.08, wide, 2.45, { frame: SOLDIER, fw: 0.04, out: 0.02, bars: [Math.max(1, Math.round(wide / 1.2)), 0], bar: BLACK, depth, glass: count++ % 3 ? UNLIT : ROOM });
    f.fine.block(...at(w, t), ...w.n, wide + 0.02, floor * STOREY + 0.02, floor * STOREY + 1.15, 0.05, BRONZE); // `fine`, or the opening would cut a hole in it
  };
  /** A bay of sheet over the upper five floors, wide windows in front and a narrow one in each side. */
  const bay = (w, t, wide, out) => {
    f.block(...at(w, t), ...w.n, wide, 3 * STOREY - 0.25, EAVES - 0.12, out, BRONZE);
    for (let k = 3; k < FLOORS; k++) {
      f.window(...at(w, t, out), ...w.n, k * STOREY + 0.75, wide - 0.5, 1.65, { frame: BLACK, fw: 0.05, out: 0.02, bars: [Math.round(wide / 1.3), 0], glass: count++ % 4 ? UNLIT : ROOM });
      if (out > 0.8) for (const s of [-1, 1]) f.window(...at(w, t + (s * wide) / 2, out / 2), w.n[1] * s, -w.n[0] * s, k * STOREY + 0.75, 0.5, 1.65, { frame: BLACK, fw: 0.05, out: 0.02, bars: [0, 0], glass: UNLIT });
    }
  };

  for (const w of [street, corner, west, west2, south, east]) {
    wall(w, -0.1, EAVES, BRICK); wall(w, -drop, -0.1, w === street || w === corner ? SLATE : BRICK);
    const course = (t0, t1, y) => f.fine.block(...at(w, (t0 + t1) / 2), ...w.n, t1 - t0, y - 0.3, y - 0.08, 0.03, SOLDIER);
    course(0, w.len, 3 * STOREY); if (w === west) { course(0, 3.85, STOREY); course(5.35, w.len, STOREY); } else course(0, w.len, STOREY); // the door to the lane stands in the gap
    f.block(...at(w, w.len / 2), ...w.n, w.len + 0.1, EAVES - 0.12, EAVES + 0.18, 0.1, BLACK);
  }

  // Round the corner at the top of the street: windows above, three floors of balconies behind a pier of brick below.
  for (let k = 3; k < FLOORS; k++) { window(corner, corner.len - 1.9, k); window(corner, corner.len - 4.2, k); window(west, 2.2, k); }
  for (let k = 0; k < 3; k++) { loggia(corner, corner.len - 3.3, k, 4.3); loggia(west, 1.75, k, 1.3, 1); }
  // West end: a flat bay, two windows under it, a narrow window towards the rock, a door to the lane.
  bay(west, 5.35, 2.1, 0.35);
  for (const k of [1, 2]) window(west, 5.4, k, 1.15);
  const lane = p.ground(...at(west, 4.6, 0.6)); f.window(...at(west, 4.6), ...west.n, Math.max(0, lane) + 0.04, 1.3, 2.15, { frame: BLACK, fw: 0.06, out: 0.02, bars: [1, 0], depth: 0.25, glass: UNLIT });
  for (let k = 3; k < FLOORS; k++) window(west2, 4, k, 0.5, 1.55, [0, 0]);

  // Along the street, distances from the bend: a bay with balconies under it, narrow, single and paired windows, and a bay again.
  const down = (d) => street.len - d;
  for (const d of [2.3, 18.1]) bay(street, down(d), 3.4, 1);
  for (let k = 0; k < 3; k++) { for (const d of [1.35, 3.25]) loggia(street, down(d), k, 1.55); for (const d of [15.1, 18.1, 20.9]) loggia(street, down(d), k, d > 20 ? 2 : 2.4); }
  for (let k = 0; k < FLOORS; k++) for (const [d, wide] of [[6, 0.55], [9.8, 1.3]]) window(street, down(d), k, wide, 1.55, [wide > 1 ? 1 : 0, 0]);
  for (let k = 3; k < FLOORS; k++) for (const [d, wide] of [[13, 0.6], [14.2, 0.6], [21.6, 0.95]]) window(street, down(d), k, wide, 1.55, [0, 0]);
  // Two entrances at the height of the pavement: up here through the brick, further down in the slate.
  for (const d of [7.8, 12]) {
    const y = p.ground(...at(street, down(d), 0.8)) + 0.04;
    f.window(...at(street, down(d)), ...street.n, y, 1.2, 2.1, { frame: BRONZE, fw: 0.08, out: 0.03, bars: [1, 1], glass: CEDAR, bar: CEDAR, door: true, depth: 0.5 });
  }

  // Over Sjömanshuset, distances from the street: four windows to a floor, and the balcony of the third floor open round the corner.
  const back = (d) => east.len - d;
  for (let k = 3; k < FLOORS; k++) for (const [d, wide] of [[1.8, 1.4], [5.7, 1.4], [7.9, 1], [12.3, 0.45]]) window(east, back(d), k, wide, 1.55, [wide > 1 ? 1 : 0, 0]);
  loggia(east, back(1.55), 2, 1.3, 1); window(east, back(3.5), 2, 1.3); window(east, back(5.7), 2, 1.3, 0.5, [0, 0], 1.1);

  // Towards the rock: windows from the floor where the ground ends, and four stacks of balconies with doors behind them.
  const stacks = [2.3, 7.4, 15.8, 21.1];
  for (const t of [...stacks, 10.6, 12.8, 18.45]) {
    const hung = stacks.includes(t), g = highest(p, south, t, hung ? 2.4 : 1, 0.8), free = Array.from({ length: FLOORS }, (_, k) => k).filter((k) => k * STOREY + (hung ? 0.08 : 0.85) > g);
    for (const k of free) if (hung) window(south, t, k, 2.4, 2.3, [2, 0], 0.08); else window(south, t, k, 1);
    if (hung) for (const k of free) if (k * STOREY > highest(p, south, t, 4.3, 2) + 1.5) balcony(f, south, t, k * STOREY + 0.06, 4.3, 2, PALE);
  }

  const V = ([x, z]) => [x, EAVES + 0.12, z];
  for (let i = 1; i + 1 < RING.length; i++) f.tri(ROOF, V(RING[0]), V(RING[i]), V(RING[i + 1]), [0, 1, 0]);
  p.box(3.4, 1.7, 2.6, PLANT, -6, EAVES + 0.9, -2); p.box(1.4, 1, 1.4, PLANT, 5, EAVES + 0.6, 3);
}
