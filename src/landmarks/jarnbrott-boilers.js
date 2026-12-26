// The boiler house of Järnbrott at Televisionsgatan 4, 1951: a low hall of concrete and render, its tall round tank with a chimney of red brick at the side, two pale pipes over the roof, a wing to the west. Sizes and places are read off the
// city's aerial photo of 2025, the height of the tank off its shadow there, that of the hall off the city's survey. The survey's own outline of it is broken. Guesses: windows and doors. docs/reference/jarnbrott.md
import { paint } from '../core/landmark-kit.js';
import { at, edges, lid, rect } from '../features/landmarks/facade.js';

const RENDER = paint('#cfc9bb', 0), CONCRETE = paint('#a8a69d', 0), FELT = paint('#5d6a66', 0), TANK = paint('#8fa5a1', 'copper'), DRUM = paint('#9ba9a5', 'smooth'), BRICK = paint('#96503f', 0), PIPE = paint('#dcdcd8', 'smooth'), FRAME = paint('#5e6461', 0), SOOT = paint('#2c2c2c', 0), WOOD = paint('#6e5a48', 0);
const HALL = rect(0, 23.3, -33, 0), WING = rect(-11.4, -2.2, -13, 4.6), LINK = rect(-2.2, 0, -12, 1.2), PORCH = rect(14, 18.4, 0, 5.4), HIGH = 7.6, LOW = 4.4; // x to the east, z to the south
const PANE = { frame: FRAME, bar: FRAME, bars: [2, 1], lit: 0.3 }, DOOR = { frame: FRAME, glass: WOOD, bar: FRAME, bars: [1, 0], door: true, fw: 0.12, depth: 0.1, lit: 0 };

/** As in tratten.js. */
export default { name: 'jarnbrott-boilers', house: [-2364.4, 5314.9], at: [-2371.5, 5325.9], turn: -4.4, solids: [HALL, WING, LINK, PORCH], high: 8, build };

function build(p, f, ground) {
  const foot = -4;
  // base: the floor above 0, for the parts that stand higher on the slope
  const box = (ring, top, holes, base = 0) => {
    f.walls(ring, foot, base + 0.5, CONCRETE);
    f.walls(ring, base + 0.5, base + top, RENDER);
    edges(ring).forEach((e, i) => { for (const [t, w, y, h, look] of holes[i] ?? []) f.window(...at(e, t), ...e.n, base + y, w, h, look); });
    f.band(ring, base + top, base + top + 0.3, 0.12, FRAME); lid(f, ring, [(ring[0][0] + ring[1][0]) / 2, (ring[0][1] + ring[2][1]) / 2], base + top + 0.12, FELT);
  };
  const row = (from, to, step, w, y, h) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => [from + i * step, w, y, h, PANE]);
  box(HALL, HIGH, [row(4, 20, 4, 1.8, 4.2, 1.8), row(3, 31, 4, 2.2, 3.2, 2.8), row(3, 20, 4, 1.8, 4.2, 1.8), row(3, 18, 4, 2.2, 3.2, 2.8)]);
  const upper = Math.max(...WING.map((q) => ground(...q))), porch = Math.max(ground(PORCH[2][0], PORCH[2][1]), ground(PORCH[3][0], PORCH[3][1]));
  box(WING, LOW, [[], [], row(1.8, 8, 2.4, 1.4, 1.5, 1.3), row(2, 16, 2.8, 1.4, 1.5, 1.3)], upper);
  box(LINK, LOW - 0.6, [], upper); box(PORCH, 3, [[], [], [[2.2, 1.8, 0.1, 2.2, DOOR]]], porch);
  // The tank stands in the hall, at its western side
  const [x, z] = [7.2, -18.5];
  p.cyl(5.7, 5.7, 10.6, 32, DRUM, x, HIGH + 5, z); p.cyl(5.95, 5.95, 0.35, 32, FRAME, x, HIGH + 9.9, z); p.lathe([[5.9, 0], [0.01, 1.1]], 32, TANK, x, HIGH + 10.3, z); p.cyl(0.35, 0.35, 0.5, 8, FRAME, x, HIGH + 11.5, z);
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; p.box(0.1, 9.6, 0.1, FRAME, x + Math.cos(a) * 5.74, HIGH + 4.9, z + Math.sin(a) * 5.74); }
  p.cyl(1.35, 1.5, 19.5, 16, BRICK, x - 1.6, 10, z - 5.2); p.cyl(1.5, 1.5, 0.3, 16, FRAME, x - 1.6, 19.8, z - 5.2); p.cyl(0.95, 0.95, 0.06, 12, SOOT, x - 1.6, 19.98, z - 5.2);
  // Two pipes from the tank round its southern side and out over the northern wall
  const y = 1.5;
  for (const d of [0, 1]) {
    const px = x + 7.1 + d, pz = z + 7 + d;
    p.limb([x + d, HIGH + y, z + 5], [x + d, HIGH + y, pz], 0.36, 0.36, PIPE, 10); p.limb([x + d, HIGH + y, pz], [px, HIGH + y, pz], 0.36, 0.36, PIPE, 10); p.limb([px, HIGH + y, pz], [px, HIGH + y, -33.6], 0.36, 0.36, PIPE, 10); p.limb([px, HIGH + y, -33.6], [px, foot, -33.6], 0.36, 0.36, PIPE, 10);
    for (let k = 0; k < 5; k++) p.box(0.12, y, 0.12, FRAME, px, HIGH + y / 2, -30 + k * 5);
  }
}
