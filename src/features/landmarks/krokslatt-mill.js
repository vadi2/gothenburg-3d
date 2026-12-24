// What stands up from the old cotton mill Krokslätts Fabriker in Mölndal: the round chimney of yellow brick with the boiler house at its foot, the tower
// of the spinning mill (1907) under its red bell roof, and the small stair tower towards the weaving mill. Drawn after photos on Wikimedia Commons;
// places off the city's aerial photo of 2021. The heights are estimates from two photos (the chimney 42 m, give or take 6). The mill's long houses are
// ordinary ones with looks of their own: src/buildings/districts/molndal.js. See docs/reference/molndal-krokslatt.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const RED = paint('#8f4f3c', 'brick'), YELLOW = paint('#b39a6b', 'brick'), DEEP = paint('#6d3a2d', 'brick'), SHEET = paint('#94503c', 0), FELT = paint('#4c4d4e', 'roofing');
const CREAM = paint('#ddd8ca', 0), DARK = paint('#232323', 0), COPPER = paint('#5d6f66', 0);
const PANES = { frame: CREAM, fw: 0.1, out: 0.02, depth: 0.2, bars: [2, 4], lit: 0.35 };

const BOILER = rect(-11.3, 2.26, -4.25, 2.08), CHIMNEY = 42; // the chimney is the origin
const TOWER = [-40.3, -48.5, 4.75], STAIRS = [29.3, -40.6, 3]; // middle and half the side
const square = ([x, z, h], k = 1) => rect(x - h * k, x + h * k, z - h * k, z + h * k);

export default [
  { name: 'Krokslätt mill, chimney and towers', at: [2491.3, 4114.6], origin: [2496, 4115], heading: 9.8, door: [-8, 2.08], solids: [square(TOWER), square(STAIRS)], build },
];

/** Roof over a square in steps of [how wide, height]: 1 is the wall. */
function bell(p, tower, y, steps, hex) {
  for (let i = 1; i < steps.length; i++) p.walls(square(tower, steps[i - 1][0]), y + steps[i - 1][1], y + steps[i][1], hex, square(tower, steps[i][0]));
}

function build(p, f, drop) {
  const foot = -drop - 2; // the towers stand up to 63 m from the middle, on ground of their own
  f.walls(BOILER, foot, 6.4, RED); f.band(BOILER, 6, 6.4, 0.12, DEEP); p.prism(BOILER, 6.3, 6.4, RED, FELT);
  const [north, , front] = edges(BOILER);
  for (const e of [north, front]) f.row(e, 3, 1.6, 1.5, 2.8, { ...PANES, margin: 1.4, arch: 0.3, skip: (i) => i === (e === front ? 2 : 0) }); // a gap for the door in front, and one opposite it

  p.cyl(1.25, 1.95, CHIMNEY - foot, 24, YELLOW, 0, (CHIMNEY + foot) / 2, 0);
  for (const [y, r, h] of [[CHIMNEY - 0.5, 1.55, 1], [CHIMNEY - 1.3, 1.45, 0.6], [CHIMNEY - 5, 1.45, 0.35]]) p.cyl(r, r - 0.1, h, 24, y > CHIMNEY - 2 ? DEEP : YELLOW, 0, y, 0);
  p.cyl(0.95, 0.95, 0.1, 16, DARK, 0, CHIMNEY + 0.02, 0);

  const ring = square(TOWER), eave = 28;
  f.walls(ring, foot, eave, RED);
  for (const y of [22.6, eave - 0.5]) f.band(ring, y, y + 0.3, 0.12, DEEP);
  for (const e of edges(ring)) {
    for (const y of [5, 9.5, 14, 18.5]) f.row(e, 2, y, 1.4, 2.4, { ...PANES, margin: 1, arch: 0.25 });
    f.row(e, 3, 23.7, 1.3, 2.6, { ...PANES, margin: 1, arch: 0.65 });
  }
  bell(p, TOWER, eave, [[1.12, 0], [0.86, 0.7], [0.62, 1.7], [0.3, 2.7], [0.2, 3]], SHEET);
  p.block(TOWER[0] - 0.9, TOWER[0] + 0.9, eave + 2.9, eave + 4, TOWER[1] - 0.9, TOWER[1] + 0.9, CREAM);
  bell(p, TOWER, eave + 4, [[0.25, 0], [0.12, 0.6], [0.01, 1.6]], COPPER);

  const stair = square(STAIRS), top = 16;
  f.walls(stair, foot, top, RED); f.band(stair, top - 0.4, top, 0.15, DEEP);
  for (const e of edges(stair)) f.row(e, 1, 12.4, 1.2, 2.3, { ...PANES, arch: 0.25 }); // further down it stands in the weaving mill
  bell(p, STAIRS, top, [[1.1, 0], [1, 0.9], [0.8, 2], [0.45, 3], [0.05, 3.6]], SHEET);
}
