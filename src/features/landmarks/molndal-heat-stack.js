// The chimney beside the heating plant on the church hill in Mölndal: the map has its foot, eight-sided and 3.5 m across, and calls it a tower. Brick, height and the ladder are guesses.
// Beyond the city's height grid: `sea` is the ground as the game draws it there. docs/reference/molndal-centre.md
import { paint } from '../../core/landmark-kit.js';

const BRICK = paint('#85503f', 'brick'), RIM = paint('#6c4034', 'brick'), CONCRETE = paint('#a5a29a', 0), IRON = paint('#3a3d3f', 0), SOOT = paint('#1d1d1d', 0);

export default [{ name: 'Chimney of the heating plant in Mölndal', at: [2462.5, 5833.2], origin: [2462.5, 5833.2], heading: 0, sea: 27.6, door: [2, 0], fine: true, build }];

const HIGH = 32, FOOT = 1.7, TOP = 1.15, radius = (y) => FOOT + ((TOP - FOOT) * y) / HIGH;
function build(p) {
  p.cyl(FOOT + 0.1, FOOT + 0.1, 5, 16, CONCRETE, 0, -2, 0); p.cyl(TOP, FOOT, HIGH - 0.5, 16, BRICK, 0, HIGH / 2 + 0.25, 0);
  for (const y of [HIGH - 2.4, HIGH - 0.35]) p.cyl(radius(y) + 0.14, radius(y) + 0.14, 0.5, 16, RIM, 0, y, 0);
  p.cyl(TOP - 0.3, TOP - 0.3, 0.1, 16, SOOT, 0, HIGH - 0.06, 0);
  for (const z of [-0.2, 0.2]) p.limb([FOOT + 0.12, 2.6, z], [TOP + 0.3, HIGH, z], 0.025, 0.025, IRON, 4);
  for (let y = 3; y < HIGH; y += 0.6) p.limb([radius(y) + 0.13, y, -0.2], [radius(y) + 0.13, y, 0.2], 0.014, 0.014, IRON, 4);
}
