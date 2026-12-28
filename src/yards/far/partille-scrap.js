// The yard of old cars and machines at (6195, -2997) in the west of Partille (T66), on the city's aerial photo of 2021 (CC0; that of 2025 ends north of it): crammed with cars, vans, lorry bodies, machines and heaps of parts round a house with a court.
// The photo shows where they are packed, how they are turned there and what is mostly rust or mostly pale; which thing stands where is made up, always the same. Format: ../far.js. docs/reference/savenas-utby.md
import { hash01 } from '../../core/geo.js';

const RUSTY = ['#573628', '#4b382c', '#64442f', '#443a33', '#77706a'], PAINTED = ['#dcdcd4', '#b7bcbc', '#8f9498', '#4f6350', '#2a4f7c', '#7d3a33', '#c9b48a', '#5f666b'];
// Where they are packed: middle, half its length and width, the way the rows run and how the things stand to them (degrees), of a hundred cars, vans; the rest are parts. Rusty or painted.
const PLACES = [
  [6176, -3027, 9.5, 9, -8, 80, 25, 35, 0], [6197, -3027.6, 11, 7.6, 8, 45, 35, 30, 0], [6217, -3027.4, 8, 6.4, -10, 15, 25, 25, 0], [6195, -3014.7, 17, 2.6, 8, 85, 55, 25, 0], // north of the house
  [6200.6, -2991, 7.4, 4, 8, 20, 25, 30, 0], [6188.6, -2985.6, 3, 7, 8, 80, 35, 25, 0], [6202, -2982.6, 5.4, 4, 8, 5, 30, 30, 0], // in its court
  [6180, -2966, 8, 6.4, 8, 85, 10, 15, 1], [6194.6, -2965, 3, 8, 8, 85, 10, 20, 1], [6209.6, -2966, 8, 6.4, 8, 80, 10, 15, 1], [6225.8, -2968, 4.6, 6, 8, 85, 5, 15, 1], // along the street: rust
  [6225.6, -2994, 3, 12, 8, 80, 25, 30, 1], // east of it
  [6219, -3015.6, 6, 2.6, 8, 85, 40, 30, 0], // and by its north-eastern corner
];
const GLASS = '#1f2528';
const LONG = 5.2, WIDE = 2.9; // m: the room for one
const KERBS = [], BLOCKS = [], SCRAP = [];
PLACES.forEach(([px, pz, long, wide, turn, off, cars, vans, rusty], p) => {
  const across = off > 40, a = (turn * Math.PI) / 180, [du, dv] = across ? [WIDE, LONG] : [LONG, WIDE], nu = Math.max(1, Math.round((2 * long) / du)), nv = Math.max(1, Math.round((2 * wide) / dv));
  for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) {
    const seed = p * 1000 + i * 40 + k, luck = (n) => hash01(seed * 7.13 + n * 31.7), u = ((i + 0.5) / nu - 0.5) * 2 * long + (luck(1) - 0.5) * 0.4, v = ((k + 0.5) / nv - 0.5) * 2 * wide + (luck(2) - 0.5) * 0.4;
    const x = px + u * Math.cos(a) + v * Math.sin(a), z = pz - u * Math.sin(a) + v * Math.cos(a), way = turn + off + (luck(3) - 0.5) * 16, b = (way * Math.PI) / 180, at = (d) => [x + d * Math.cos(b), z - d * Math.sin(b)];
    const paint = (n) => { const list = rusty || luck(n + 1) < 0.35 ? RUSTY : PAINTED; return list[Math.floor(luck(n) * list.length)]; }, what = luck(4) * 100;
    if (what < cars) KERBS.push([x, z, ...at(1), 1, 100]);
    else if (what < cars + vans) { // a van or the body of a lorry with its cab
      const cab = luck(5) < 0.5 ? 1 : -1, body = paint(6);
      BLOCKS.push([...at(-0.7 * cab), 3.1, 1.95, 1.1 + 0.9 * luck(7), way, body, 0.45], [...at(1.65 * cab), 1.4, 1.85, 1.4, way, luck(8) < 0.6 ? body : paint(9), 0.45], [...at(1.7 * cab), 1.36, 1.89, 0.5, way, GLASS, 1.15], [...at(0), 4.2, 1.5, 0.5, way, '#26292b', 0]);
    } else SCRAP.push([x, z, 2.3, 1.3, 0.7 + 0.8 * luck(11), way, [paint(12), paint(14), '#3a3633', paint(16)]]);
  }
});
// a long pale trailer and lorries west of the house, a shed with a red roof against its north wall, and a pale one across its court
BLOCKS.push([6160, -3006.4, 2.5, 12, 2.7, -4, '#d9cf9f'], [6156.6, -3023.6, 5, 9, 2.8, -4, '#6b4538'], [6155.6, -3034.6, 5, 6, 1.6, -6, '#8fa3b5'], [6182.8, -3008, 16.6, 4.6, 2.8, 8, '#7d4133'], [6203.6, -2977.6, 12, 2.6, 2.6, 5, '#d3d1ca']);
export { BLOCKS, SCRAP, KERBS };
