// The old printing works on Grafiska vägen: the porch on a pillar of brick at its way in, red awnings on the ground floor north of it, and the dark roof over the way into the shop south of it. The house itself is in
// ../../buildings/districts/molndalsvagen.js. After two photos in the city museum's book (docs/reference/molndalsvagen.md says which); where each awning hangs is a guess.
import { paint } from '../../core/landmark-kit.js';
import { ROOM } from './facade.js';

const BRICK = paint('#96543f', 'brick'), COPPER = paint('#86b7a2', 0), CEILING = paint('#d3d2cb', 0), STONE = paint('#b9b2a0', 'granite'), STEP = paint('#a7a49c', 'step'), AWNING = paint('#a32a26', 0), DARK = paint('#26282a', 0), FRAME = paint('#c9ccca', 0);
// The front runs from AT along ALONG; OUT points to the river. Metres, x east and z south.
const AT = [2220.65, 3063.2], ALONG = [0.3593, 0.9332], OUT = [-0.9332, 0.3593];
const spot = (u, v) => [ALONG[0] * u + OUT[0] * v, ALONG[1] * u + OUT[1] * v];
const PORCH = { from: 15.7, to: 22.7, deep: 3.6, under: 2.5, top: 3.35, pillar: 0.9 };

export default [{ name: 'Printing works, porch', at: [2226, 3081], origin: AT, heading: 0, open: true, solids: [[[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => spot(PORCH.from + a * PORCH.pillar, PORCH.deep - b * PORCH.pillar))], build }];

function build(p, f, drop) {
  const block = (hex, u0, u1, v0, v1, y0, y1) => f.block(...spot((u0 + u1) / 2, v0), ...OUT, u1 - u0, y0, y1, v1 - v0, hex); // from v0 outwards
  const { from, to, deep, under, top, pillar } = PORCH;
  block(STEP, from, to, 0.02, deep, -drop - 0.4, 0.1);
  block(BRICK, from, from + pillar, deep - pillar, deep, 0.1, under);
  block(BRICK, from, to, 0.02, deep, under + 0.12, top);
  block(COPPER, from - 0.04, to, 0.02, deep + 0.04, under, under + 0.12);
  block(CEILING, from + 0.3, to, 0.02, deep - 0.3, under - 0.01, under + 0.02);
  block(COPPER, from - 0.05, to, 0.02, deep + 0.05, top, top + 0.12);
  // The way in: glass in a pale frame, and slabs with reliefs of printed sheets on the wall to the south
  block(FRAME, from + 0.3, to - 0.4, 0.02, 0.08, 0.1, under - 0.05);
  for (let i = 0; i < 4; i++) block(ROOM, from + 0.4 + i * 1.6, from + 1.9 + i * 1.6, 0.08, 0.1, 0.2, under - 0.2);
  block(STONE, to - 0.08, to, 0.3, deep - 0.4, 0.1, under - 0.02);
  // Awnings, one for four windows each
  for (let u = -29; u < 4; u += 6.5) {
    const [a, b, c, d] = [[u, 0.06], [u + 6.2, 0.06], [u + 6.2, 0.95], [u, 0.95]].map(([s, v]) => { const [x, z] = spot(s, v); return [x, v < 0.5 ? 3.4 : 2.9, z]; });
    f.quad(AWNING, a, b, c, d, [OUT[0] * 0.45, 0.9, OUT[1] * 0.45]);
    f.quad(AWNING, a, b, c, d, [-OUT[0] * 0.45, -0.9, -OUT[1] * 0.45]);
    const down = ([x, h, z]) => [x, h - 0.2, z];
    for (const s of [1, -1]) f.quad(AWNING, d, c, down(c), down(d), [OUT[0] * s, 0, OUT[1] * s]);
  }
  block(DARK, 31, 37, deep + 0.02, deep + 1.1, 2.55, 2.95);
}
