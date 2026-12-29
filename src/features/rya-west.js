// The western part of the refinery of Rya, x -5760 to -5398: great tanks whose roofs float on the oil, smaller ones, the basins that clean the water, one more plant, and the pipes between them.
// Places are traced on the city's aerial photo of 2025 (CC0), heights of tanks are the map's, those of the floating roofs come from shadows, the rest is a guess and what stands inside a frame made up: docs/reference/rya.md. The houses are in src/buildings/districts/rya-west.js, the lanes in src/yards/far/rya-west.js.
import { paint } from '../core/landmark-kit.js';
import { NOTHING, column, deck, dice, frame, postsOf, rectOf } from '../landmarks/plants.js';
import { beam, lattice, worksBeyond } from '../landmarks/works-beyond.js';

const BLUE = paint('#6d9bb8', 'smooth'), STEEL = paint('#7b8386', 'smooth'), GRATE = paint('#63696b', 'smooth'), SHELL = paint('#e6e8e3', 'smooth'), INSIDE = paint('#8f9a9f', 'smooth'), CREAM = paint('#ddd9c8', 'smooth'), OCHRE = paint('#b5793a', 'smooth'), CONCRETE = paint('#b3ada0', 0);
const POND = paint('#33443a', 'smooth'), MURK = paint('#6b5f36', 'smooth'), CLAY = paint('#9c6b4b', 'smooth');
const WHITE = '#f1f1ef', RUSTY = '#97623f', DULL = '#a9b3b8';

/** x, z, radius, height of the wall, m, colour. */
const TANKS = [
  [-5458.4, 412, 22.9, 16.8, '#93a0a8'], [-5650.6, 601.8, 23, 16.8, RUSTY],
  [-5497.8, 492.2, 10.4, 12.5, WHITE], [-5445.2, 496, 15.4, 14.3, WHITE], [-5499.2, 533.5, 10.3, 12.5, WHITE], [-5457.8, 534.5, 10.3, 12.5, WHITE],
  [-5557.2, 605.4, 9.2, 12, WHITE], [-5518, 607, 9.2, 12, WHITE], [-5481.4, 596.3, 5.9, 10.3, DULL], [-5460.4, 597.3, 5.8, 10.3, RUSTY], [-5440, 596.3, 6.6, 11.3, WHITE], [-5473.2, 616.1, 6.6, 11.3, WHITE], [-5441, 617.7, 6.3, 11.3, RUSTY], [-5503.8, 652.2, 3.7, 7, WHITE],
];
/** Tanks without a lid: the roof floats on the oil. x, z, radius, height of the wall, and of the roof now, m, its colour. */
const FLOATING = [[-5721.3, 411.6, 23.6, 16.8, 9, OCHRE], [-5575, 408.6, 23.6, 16.8, 9, CREAM], [-5636, 497.8, 23.4, 16.8, 9, CREAM], [-5721.8, 545.5, 23.4, 16.8, 8, CREAM], [-5559.7, 539.3, 23.5, 16.8, 9, CREAM]];
/** Basins: x0, z0, x1, z1, how many chambers along x and z, what is in them. */
const BASINS = [[-5530, 733, -5520, 743.5, 5, 3, POND], [-5520, 733, -5510, 760, 2, 4, MURK], [-5530, 744.5, -5520, 760, 2, 2, MURK], [-5500, 733.5, -5478.5, 761, 4, 4, POND], [-5643.5, 787.5, -5609, 799, 6, 2, CLAY], [-5594.5, 789, -5573.5, 800, 4, 2, POND]], RIM = 1.3;
/** Round basins with a bridge that turns: x, z, radius. */
const ROUND = [[-5558.5, 741.7, 4], [-5559, 756.4, 4]];
/** Slabs of concrete beside the basins: x0, z0, x1, z1. */
const SLABS = [[-5477.6, 734, -5467.5, 762], [-5532, 711.5, -5507, 726]];
const FRAMES = [
  [-5444.5, 761, -5428.5, 779, 10, STEEL], [-5426.5, 762, -5418.8, 777, 8, STEEL], [-5407.5, 762, -5397, 777, 14, BLUE], [-5407.5, 737, -5397, 754, 18, STEEL], [-5435, 740, -5410, 753, 12, STEEL], [-5446, 745, -5436.5, 758, 9, STEEL],
  [-5623.5, 706, -5615.5, 717, 9, BLUE], [-5559.8, 781, -5553.6, 804, 9, BLUE],
];
const DECKS = [[-5417.4, 762, -5410.4, 775, 10, '#57504a']];
const COLUMNS = [[-5519, 718, 1.6, 6], [-5449.5, 752, 1.4, 16]];
/** Racks of pipes, see works-beyond.js. */
const HIGH = [
  // Two pale pipes, 0.7 m thick, from the filters in the west to the refinery
  { n: 2, apart: 1.2, r: 0.35, span: 20, straight: true, at: [[-5627, 703.3, 6], [-5565.3, 705, 6], [-5564.8, 720.5, 6], [-5558.8, 720.5, 6], [-5558.3, 709.2, 6], [-5446.6, 712.8, 6], [-5445.8, 724.8, 6], [-5439, 724.8, 6], [-5438.2, 713.2, 6], [-5400, 714.6, 6]] },
  { n: 5, apart: 0.7, span: 20, straight: true, at: [[-5432, 757.6, 6], [-5357, 758.6, 6]] },
];
const LOW = [
  // Over the hill from the north-west to the great field, under the lanes
  { n: 5, apart: 0.8, at: [[-5788, 453.5, 0.8], [-5761, 465, 0.8], [-5759.5, 465.7, -0.8]] }, { n: 5, apart: 0.8, at: [[-5745, 471.2, -0.8], [-5744, 471.5, 0.8], [-5710, 482, 0.8], [-5697.4, 497, 0.8], [-5696, 498.6, -0.8]] }, { n: 4, apart: 0.8, at: [[-5696.5, 437, 0.8], [-5709, 480, 0.8]] },
  { n: 5, apart: 0.8, at: [[-5675.4, 526.2, -0.8], [-5674, 528, 0.8], [-5661, 545, 0.8], [-5633, 552, 0.8], [-5587.5, 585, 0.8], [-5536, 587.6, 0.8], [-5509, 580.3, 0.8], [-5424, 582.2, 0.8], [-5388, 584.5, 0.8]] },
  { n: 2, at: [[-5650.6, 552, 0.8], [-5650.6, 577, 0.8]] },
  // Along the two streets
  { n: 9, apart: 0.9, at: [[-5613, 628, 0.8], [-5515, 630, 0.8], [-5392, 632.5, 0.8]] }, { n: 8, apart: 0.9, at: [[-5587, 689.5, 0.8], [-5520, 691, 0.8], [-5392, 695, 0.8]] },
  // To the tanks
  { n: 3, at: [[-5514, 478.3, 0.8], [-5486, 478.3, 0.8], [-5487.6, 564, 0.8], [-5487.6, 565.5, -0.8]] }, { n: 3, at: [[-5442, 513.5, 0.8], [-5432.8, 516, 0.8], [-5433.8, 558.5, 0.8], [-5471, 558.5, 0.8]] },
  { n: 3, at: [[-5530, 421.5, 0.8], [-5524.5, 424, 0.8], [-5525.5, 452, 0.8], [-5520.5, 463, 0.8]] }, { n: 2, at: [[-5521, 450, 0.8], [-5507.5, 430.5, 0.8], [-5487, 422, 0.8]] },
  { n: 1, r: 0.2, at: [[-5558, 616, 0.6], [-5558, 623, 0.6]] }, { n: 1, r: 0.2, at: [[-5519, 617.5, 0.6], [-5519, 624.5, 0.6]] }, { n: 1, r: 0.2, at: [[-5498.5, 660, 0.8], [-5498.5, 686, 0.8]] },
];
const LYING = [{ from: [-5528, 719], to: [-5525.4, 719], n: 2, half: 4, r: 0.9, way: [0, 1] }];

export default {
  name: 'rya-west',
  order: 13, // as rya-harbour.js
  init(ctx) {
    return worksBeyond(ctx, 'rya-west', {
      tanks: TANKS, racks: [...HIGH, ...LOW], lying: LYING,
      stand(solid, circle) {
        for (const [x, z, r, h] of FLOATING) solid([...circle(x, z, r, 24)], h);
        for (const [x, z, r] of ROUND) solid([...circle(x, z, r + 0.3, 12)], RIM);
        for (const one of BASINS) solid(rectOf(one), RIM);
        for (const one of FRAMES) solid(rectOf(one), one[4]);
        for (const one of DECKS) for (const [x, z] of postsOf(one)) solid([...circle(x, z, 0.35, 6)], one[4]);
        for (const [x, z, r, h] of COLUMNS) solid([...circle(x, z, r + 0.3, 10)], h);
      },
      draw(p, to, ground) {
        for (const one of FLOATING) floating(p, NOTHING, to, ground, one);
        for (const one of BASINS) basin(p, to, ground, one);
        for (const [x, z, r] of ROUND) {
          const y = ground(x, z);
          p.lathe([[r + 0.3, -0.6], [r + 0.3, RIM], [r, RIM], [r, RIM - 0.5]], 28, CONCRETE, ...to(x, y, z)); p.cyl(r, r, 0.1, 28, POND, ...to(x, y + RIM - 0.45, z));
          beam(p, to(x - r, y + RIM + 0.1, z), to(x + r, y + RIM + 0.1, z), 0.9, 0.15, GRATE); p.cyl(0.5, 0.5, 1.4, 10, STEEL, ...to(x, y + RIM + 0.4, z));
        }
        for (const [x0, z0, x1, z1] of SLABS) { const ys = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((c) => ground(...c)), [a, low, c] = to(x0, Math.min(...ys) - 0.4, z0), [b, up, d] = to(x1, Math.max(...ys) + 0.15, z1); p.block(a, b, low, up, c, d, CONCRETE); }
        FRAMES.forEach((one, i) => frame(p, NOTHING, to, ground, one, dice(i * 7919 + 4001)));
        for (const one of DECKS) deck(p, to, ground, one);
        COLUMNS.forEach((one, i) => column(p, NOTHING, to, ground, one, i));
        for (const rack of HIGH) lattice(p, to, ground, rack, BLUE);
      },
      fine(p, to, ground) {
        for (const one of FLOATING) floating(NOTHING, p, to, ground, one);
        FRAMES.forEach((one, i) => frame(NOTHING, p, to, ground, one, dice(i * 7919 + 4001)));
        COLUMNS.forEach((one, i) => column(NOTHING, p, to, ground, one, i));
      },
    });
  },
};

/** An open wall with a gangway round its edge, the roof some way down inside, a ladder down to it and a stair up the outside. */
function floating(p, fine, to, ground, [x, z, r, h, level, hex]) {
  const y = Math.min(...Array.from({ length: 12 }, (_, i) => ground(x + r * Math.cos(i * Math.PI / 6), z + r * Math.sin(i * Math.PI / 6)))), at = (a, q, up) => to(x + Math.cos(a) * q, y + up, z + Math.sin(a) * q), N = 48, turn = (i) => (i / N) * 2 * Math.PI;
  p.lathe([[r, -0.5], [r, h], [r - 0.3, h]], 64, SHELL, ...to(x, y, z)); p.lathe([[r - 0.3, h], [r - 0.3, level]], 64, INSIDE, ...to(x, y, z));
  p.lathe([[r - 0.3, level], [r - 2.6, level + 0.7], [r - 2.9, level], [0.01, level]], 64, hex, ...to(x, y, z)); // a float round the edge
  p.lathe([[r, h - 1.25], [r + 1, h - 1.2], [r + 1, h - 1.1], [r, h - 1.05]], 64, GRATE, ...to(x, y, z));
  beam(p, at(0.4, r - 0.5, h), at(0.4, r * 0.25, level + 0.4), 0.9, 0.2, STEEL);
  for (let i = 0; i < N; i++) {
    fine.limb(at(turn(i), r + 0.95, h), at(turn(i + 1), r + 0.95, h), 0.04, 0.04, STEEL, 3); fine.limb(at(turn(i), r + 0.95, h - 1.1), at(turn(i), r + 0.95, h), 0.04, 0.04, STEEL, 3);
  }
  const from = 2.2, steps = 14, long = (h - 1.2) / 0.84 / r; // as steep as the stairs of the other tanks
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i, i + 1].map((k) => [from + (long * k) / steps, ((h - 1.2) * k) / steps]);
    beam(fine, at(a[0], r + 0.5, a[1]), at(b[0], r + 0.5, b[1]), 0.8, 0.15, GRATE); fine.limb(at(a[0], r + 0.9, a[1] + 1.1), at(b[0], r + 0.9, b[1] + 1.1), 0.04, 0.04, STEEL, 3);
  }
}

/** Walls of concrete, and between them chambers with what is being cleaned. */
function basin(p, to, ground, [x0, z0, x1, z1, nx, nz, hex]) {
  const ys = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((c) => ground(...c)), [a, low, c] = to(x0, Math.min(...ys) - 0.5, z0), [b, top, d] = to(x1, Math.max(...ys) + RIM, z1);
  p.block(a, b, low, top - 0.45, c, d, hex);
  for (let i = 0; i <= nx; i++) { const x = a + ((b - a) * i) / nx, w = i % nx ? 0.25 : 0.4; p.block(x - w, x + w, i % nx ? top - 0.6 : low, top, c - 0.4, d + 0.4, CONCRETE); }
  for (let i = 0; i <= nz; i++) { const z = c + ((d - c) * i) / nz, w = i % nz ? 0.25 : 0.4; p.block(a - 0.4, b + 0.4, i % nz ? top - 0.6 : low, top - 0.01, z - w, z + w, CONCRETE); }
}
