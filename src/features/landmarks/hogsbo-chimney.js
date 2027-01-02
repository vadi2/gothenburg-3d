// The chimney beside the hall north of the recycling yard in Högsbo, which no map has: the city's aerial photo of 2025 (CC0) shows its foot on a slab of concrete, a shadow of 45 m, and pale orange walls with rings near the top.
// Beyond the city's height grid: `sea` is the ground as the game draws it there, plus the 2 m between the sea and the game's zero. Its height is worked out from the shadow, its material a guess. docs/reference/hogsbo-works.md
import { paint } from '../../core/landmark-kit.js';

const BRICK = paint('#b98452', 'brick'), RING = paint('#8c5c38', 'brick'), CONCRETE = paint('#b9b3a4', 0), IRON = paint('#3a3d3f', 0), SOOT = paint('#1d1d1d', 0);

export default [{ name: 'Chimney in Högsbo', at: [-1195.7, 5575.5], origin: [-1195.7, 5575.5], heading: 0, sea: 29.5, door: [2, 0], fine: true, build }];

const HIGH = 41, FOOT = 1.5, TOP = 1.1, SIDES = 24, radius = (y) => FOOT + ((TOP - FOOT) * y) / HIGH;
/** Flat sides: on a round one the pattern has no upright joints, and every course is a stripe. */
const round = (r) => Array.from({ length: SIDES }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / SIDES), r * Math.sin((i * 2 * Math.PI) / SIDES)]);
function build(p) {
  p.box(8, 2.3, 7, CONCRETE, 0.5, -0.95, 0.8);
  p.walls(round(FOOT), 0.2, HIGH, BRICK, round(TOP));
  for (let y = HIGH - 14; y < HIGH; y += 2.6) p.cyl(radius(y) + 0.1, radius(y) + 0.1, 0.35, 16, RING, 0, y, 0);
  p.cyl(TOP - 0.25, TOP - 0.25, 0.1, 16, SOOT, 0, HIGH, 0);
  for (const z of [-0.2, 0.2]) p.limb([FOOT + 0.12, 2.6, z], [TOP + 0.24, HIGH, z], 0.025, 0.025, IRON, 4);
  for (let y = 3; y < HIGH; y += 0.6) p.limb([radius(y) + 0.13, y, -0.2], [radius(y) + 0.13, y, 0.2], 0.014, 0.014, IRON, 4);
}
