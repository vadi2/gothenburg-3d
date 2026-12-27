// The two pipes of hot water that go round the site between Rya's tank farm and the motorway, and the field of blue pipes and valves at the farm's eastern end (T61).
// Traced on the city's aerial photo of 2025 (CC0); how high they lie is a guess: docs/reference/rya.md.
import { paint } from '../core/landmark-kit.js';
import { worksBeyond } from '../landmarks/works-beyond.js';

const BLUE = paint('#557f9e', 'smooth'), WHITE = paint('#d5d9d7', 'smooth'), STEEL = paint('#7b8386', 'smooth'), RED = paint('#a8473a', 'smooth');

const hot = (at) => ({ n: 2, apart: 1.2, r: 0.4, straight: true, span: 12, at });
const RACKS = [
  hot([[-4487, 466, 1], [-4489.5, 560, 1], [-4480, 577, 1], [-4414, 581.5, 1], [-4403, 588, 1], [-4400, 725, 1], [-4400, 727, -0.8]]),
  hot([[-4398, 743, -0.8], [-4398, 745, 1], [-4397, 797, 1], [-4418, 797.5, 1], [-4430, 906, 1], [-4458, 907, 1]]),
];
/** Fields of pipes that cross: x0, z0, x1, z1. */
const FIELDS = [[-4556, 590.5, -4541.5, 611.2], [-4578.5, 605.5, -4557.5, 611.2]], LOW = 0.7, HIGH = 1.35; // m: those from north to south, those from east to west above them

export default {
  name: 'rya-rest',
  order: 13, // as rya-harbour.js
  init: (ctx) => worksBeyond(ctx, 'rya-rest', {
    racks: RACKS, at: [-4480, 640],
    stand(solid) { for (const [x0, z0, x1, z1] of FIELDS) solid([x0, z0, x1, z0, x1, z1, x0, z1], HIGH + 0.6); },
    draw(p, to, ground) {
      const pipe = (a, b, y, r, hex) => p.limb(to(a[0], ground(...a) + y, a[1]), to(b[0], ground(...b) + y, b[1]), r, r, hex, 6);
      for (const [x0, z0, x1, z1] of FIELDS) {
        const across = Math.round((x1 - x0) / 1.45), down = Math.round((z1 - z0) / 1.15);
        for (let i = 0; i < across; i++) { const x = x0 + ((i + 0.5) / across) * (x1 - x0); pipe([x, z0], [x, z1], LOW, 0.16, i % 4 === 1 ? WHITE : BLUE); }
        for (let k = 0; k < down; k++) {
          const z = z0 + ((k + 0.5) / down) * (z1 - z0);
          pipe([x0, z], [x1, z], HIGH, 0.14, k % 5 === 2 ? WHITE : BLUE);
          for (let i = 1 + (k % 3); i < across; i += 3) { // valves with a wheel, where a pipe meets the one below it
            const x = x0 + ((i + 0.5) / across) * (x1 - x0), y = ground(x, z);
            p.limb(to(x, y + LOW, z), to(x, y + HIGH + 0.42, z), 0.09, 0.09, STEEL, 5);
            p.limb(to(x, y + HIGH + 0.42, z), to(x, y + HIGH + 0.47, z), 0.24, 0.24, k % 2 ? RED : STEEL, 8);
          }
        }
        for (const x of [x0 + 0.4, (x0 + x1) / 2, x1 - 0.4]) for (let z = z0 + 1; z < z1; z += 4) p.limb(to(x, ground(x, z) - 0.2, z), to(x, ground(x, z) + HIGH - 0.1, z), 0.1, 0.1, STEEL, 5);
      }
    },
  }),
};
