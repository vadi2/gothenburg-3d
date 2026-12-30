// The concrete works in Gullbergsvass, between the motorway and the goods railway: a mixing tower with a lift of buckets up its north-west end, a low hall with three pale blue silos on its roof, and a
// slender lift tower at the other end. Outlines and heights: the city's base map; silos, conveyors and colours: its aerial photo of 2025 (both CC0). What the walls look like, how wide and high the silos
// are, and how the gravel gets from the bins to the lift: assumed.
import { paint } from '../../core/landmark-kit.js';
import { bar, conveyor, trestle } from './concrete-works.js';

const SHEET = paint('#8b959a', 'copper'), PALE = paint('#b9bdbb', 'copper'), DULL = paint('#6f777b', 'copper'), FELT = paint('#5e6366', 'roofing'), DUST = paint('#aaa598', 'roofing'), CAST = paint('#a39f95', 'concrete');
const STEEL = paint('#878e91', 'smooth'), DARK = paint('#3d4144', 'smooth'), BLUE = paint('#8fb0c4', 'smooth'), PANE = paint('#5d6b73', 'pane'), SAND = paint('#c2ae8c', 'roofing');
// Metres above the yard
const HALL = 5.6, TOWER = 15.1, GALLERY = 23.3, LIFT = 28.3, END = 27.8, SILO = 19;
const HOPPER = [10.2, -15.4];

/** A shaft of ribbed sheet with a band of steel every so many metres. */
function shaft(p, x0, x1, y0, top, z0, z1, hex, every = 5.5) {
  p.block(x0, x1, y0, top, z0, z1, hex);
  for (let y = Math.max(0, y0) + every; y < top - 1; y += every) p.block(x0 - 0.07, x1 + 0.07, y, y + 0.18, z0 - 0.07, z1 + 0.07, STEEL);
  p.block(x0 - 0.12, x1 + 0.12, top, top + 0.16, z0 - 0.12, z1 + 0.12, DULL);
}

/** A silo of cement on the roof of the hall, with its filter, a rail round the top and a ladder down to the roof. */
function silo(p, x, z, r) {
  p.cyl(r, r, SILO - HALL - 1.6, 24, BLUE, x, (SILO + HALL + 1.6) / 2, z);
  p.cyl(r, r * 0.55, 1.6, 24, BLUE, x, HALL + 0.8, z);
  p.cyl(r * 0.25, r, 0.5, 24, BLUE, x, SILO + 0.25, z);
  p.box(1, 1.4, 1, PALE, x + 0.4, SILO + 1, z - 0.5);
  for (const y of [HALL + 4.6, HALL + 8.6]) p.cyl(r + 0.05, r + 0.05, 0.14, 24, STEEL, x, y, z);
  const posts = Array.from({ length: 12 }, (_, i) => [x + (r - 0.1) * Math.cos((i * Math.PI) / 6), z + (r - 0.1) * Math.sin((i * Math.PI) / 6)]);
  posts.forEach(([a, b], i) => { const [c, d] = posts[(i + 1) % 12]; p.limb([a, SILO, b], [a, SILO + 1.1, b], 0.03, 0.03, STEEL, 5); p.limb([a, SILO + 1.1, b], [c, SILO + 1.1, d], 0.03, 0.03, STEEL, 5); });
  for (const s of [-0.25, 0.25]) p.limb([x + s, HALL, z + r + 0.2], [x + s, SILO + 1, z + r + 0.2], 0.03, 0.03, DARK, 5);
  for (let y = HALL + 0.5; y < SILO + 1; y += 0.6) p.box(0.5, 0.04, 0.04, DARK, x, y, z + r + 0.2);
}

/** `f`: how far the walls reach below y = 0. */
function works(p, _, f) {
  // The hall, with doors where the lorries back in to be filled
  p.block(9.4, 35.8, -f, HALL - 0.5, 0, 10.5, CAST); p.flatRoof([[9.4, 0], [35.8, 0], [35.8, 10.5], [9.4, 10.5]], HALL - 0.6, HALL); p.block(9.8, 35.4, HALL - 0.6, HALL - 0.35, 0.4, 10.1, DUST);
  for (const x of [14.5, 21, 27.5]) { p.box(4, 4.3, 0.1, DARK, x, 2.15, 10.53); p.box(4.3, 0.2, 0.16, STEEL, x, 4.4, 10.56); for (const s of [-2.35, 2.35]) p.box(0.35, 1.2, 0.35, paint('#c9a126', 'smooth'), x + s, 0.6, 10.9); }
  p.box(1, 2.1, 0.1, STEEL, 33.4, 1.05, 10.53); p.window(31.4, 10.5, 0, 1, 1.2, 1.5, 1.1, false, PANE, 0.05, STEEL);
  // The mixing tower: concrete at the foot, ribbed sheet above
  p.block(0, 9.38, -f, 4.6, 0, 8.4, CAST); shaft(p, 0, 9.38, 4.6, TOWER, 0, 8.4, SHEET, 5);
  p.box(4, 4.1, 0.1, DARK, 4.6, 2.05, 8.44);
  for (const [x, y] of [[2.4, 7.2], [6.8, 7.2], [4.6, 11.8]]) p.window(x, 8.4, 0, 1, y, 1.4, 1.1, false, PANE, 0.05, STEEL);
  for (const [x, z, h] of [[2.6, 2.4, 1.6], [6.4, 5, 1.1]]) p.box(1.8, h, 1.6, PALE, x, TOWER + h / 2, z);
  // Up the north-west end the lift, along the south-west side the gallery from its head, on posts
  shaft(p, -2.1, -0.03, -f, LIFT, 1.1, 7.35, DULL);
  shaft(p, -2, 8.85, TOWER - 1.2, GALLERY, 8.42, 9.5, SHEET, 4);
  for (const x of [-1.8, 3.4, 8.6]) p.limb([x, -0.6, 9.2], [x, TOWER - 1.2, 9.2], 0.14, 0.14, STEEL, 6);
  for (const [a, b] of [[-1.8, 3.4], [3.4, 8.6]]) p.limb([a, 5, 9.2], [b, TOWER - 1.4, 9.2], 0.07, 0.07, STEEL, 5);
  // The silos, the pipes between them, and the lift tower at the south-east end
  for (const x of [15.2, 21.7, 28.2]) silo(p, x, 3.6, 2.75);
  bar(p, [9.3, TOWER - 1, 3.6], [12.5, SILO - 1.6, 3.6], 0.45, 0.45, STEEL); bar(p, [15.2, SILO + 1.9, 3.1], [35.9, SILO + 1.9, 3.1], 0.4, 0.4, STEEL);
  shaft(p, 35.82, 39.4, -f, END, 1.8, 6, SHEET);
  bar(p, [39.2, 5, 5.4], [44.3, 5, 8.8], 0.5, 0.5, STEEL); bar(p, [44.3, 5, 8.8], [51.5, 5, 11.5], 0.5, 0.5, STEEL); p.limb([44.3, -0.6, 8.8], [44.3, 4.8, 8.8], 0.1, 0.1, STEEL, 6); // to the red house by the railway
  // Gravel: from the hopper by the end of the long shed up to the foot of the lift
  const [hx, hz] = HOPPER;
  p.block(hx - 2.4, hx + 2.4, -f, 2.6, hz - 2, hz + 2, DULL); p.block(hx - 2, hx + 2, 2.6, 2.72, hz - 1.6, hz + 1.6, SAND);
  conveyor(p, [hx - 1.6, 2.4, hz + 1.2], [-1, 9.4, 0.4]); trestle(p, 3.2, -6.2, 0.7, 5.8);
  // Bins for sand on the yard side: walls of concrete, open to the south-east
  for (const [a, b] of [[[-9.1, 13.3], [-7.6, 9.6]], [[-7.6, 9.6], [1.1, 13.2]], [[-9.1, 13.3], [-0.1, 15.9]]]) bar(p, [a[0], 1.9, a[1]], [b[0], 1.9, b[1]], 0.35, 5, CAST);
  p.cyl(0.4, 1.9, 1.7, 14, SAND, -5.6, 0.85, 12.6); p.cyl(0.3, 1.7, 1.4, 14, SAND, -2.4, 0.7, 13.3);
}

const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export default [
  { name: 'Gullbergsvass, the concrete works', at: [1160, -1110], origin: [1145.2, -1126.2], heading: -42.5, door: [18, 11], build: works,
    solids: [box(9.4, 35.8, 0, 10.5), box(-2.1, 9.4, 0, 9.5), box(35.8, 39.4, 1.8, 6), box(HOPPER[0] - 2.4, HOPPER[0] + 2.4, HOPPER[1] - 2, HOPPER[1] + 2), box(-9.3, 1.2, 9.6, 16)] },
];
