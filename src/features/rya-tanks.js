// The tank farm of Rya beyond the western edge of the map: tanks for oil, spheres and lying tanks for gas, the field of pipes between them, the high bridges of blue steel that carry pipes, and the pair of hot water pipes along the road.
// Tanks are surveyed, pipes traced on the city's aerial photo of 2025 (CC0); docs/reference/rya.md. The houses are in src/buildings/districts/rya-tanks.js.
import { paint } from '../core/landmark-kit.js';
import { beam, heightOn, mix, stretches, worksBeyond } from '../landmarks/works-beyond.js';
import { strip } from './savenas-heat.js';

const BLUE = paint('#6d9bb8', 'smooth'), STEEL = paint('#7b8386', 'smooth'), SILVER = paint('#a3aaac', 'smooth'), CONCRETE = paint('#a8a59c', 0);
const WHITE = '#f1f1ef', DULL = '#a9b3b8', GREY = '#8d979d';

/** x, z, radius, height of the wall, m, colour. */
const TANKS = [
  // Four rows between the streets, from the north
  [-4905.1, 485.8, 18.3, 16.5, WHITE], [-4849.6, 488, 18.3, 16.6, WHITE], [-4780.7, 490.4, 15.3, 16.6, WHITE], [-4720.2, 492.7, 15.3, 16.4, WHITE], [-4654, 484.8, 7.9, 12.3, '#dbd2c0'], [-4614.7, 474.7, 15.3, 12.3, WHITE],
  [-4640.5, 513.7, 7.9, 12.3, WHITE], [-4588.1, 512.9, 15.2, 12.3, WHITE],
  [-4907.5, 555.7, 18.3, 18.5, DULL], [-4852.5, 557.8, 18.4, 19.7, GREY], [-4783.7, 560.2, 18.4, 18, '#cbd4d3'], [-4723, 562.7, 18.4, 12.3, WHITE], [-4629.7, 556.2, 18.4, 12.3, '#edede4'], [-4592.7, 569.6, 10.3, 12.5, '#ebece5'], [-4555.1, 558.9, 18.3, 12.4, '#97705b'],
  [-4623.3, 596.4, 10.3, 12.3, WHITE], [-4595.4, 597.4, 10.4, 12.4, WHITE], [-4719.4, 665, 21, 22.1, WHITE],
  // Eight behind a wall of concrete
  [-4753.3, 760.2, 9.8, 21.7, WHITE], [-4727, 761.1, 7.6, 21.2, GREY], [-4691.2, 762.4, 10.3, 20.8, WHITE], [-4663.7, 763.5, 10.2, 20.3, WHITE], [-4754.7, 797.5, 13.4, 22.7, GREY], [-4722.4, 798.7, 13.3, 23.1, GREY], [-4692.5, 799.8, 10.8, 22.2, GREY], [-4665.3, 800.9, 10.6, 22, GREY],
  // Slim ones beside the high plant
  [-4613.2, 779.1, 1.6, 10.6, DULL], [-4613.3, 783.1, 1.7, 14.5, WHITE], [-4613.7, 791.4, 1.7, 14.4, WHITE], [-4613.7, 800.4, 1.7, 6, WHITE], [-4613.9, 805.5, 1.5, 5.8, WHITE], [-4640.6, 815.7, 1.5, 11.6, WHITE],
];
/** Spheres for gas on legs: x, z. */
const SPHERES = [[-4838.1, 728.8], [-4863.6, 771.7], [-4840.1, 773.9], [-4864.6, 796.4]], BALL = { r: 6.3, middle: 9.1 };
const LYING = [
  { from: [-4892.9, 759.6], to: [-4893.2, 767.5], n: 2, half: 10.4, r: 1.6, way: [1, 0.02] },
  { from: [-4893.8, 780.8], to: [-4894, 788.7], n: 2, half: 10.4, r: 1.6, way: [1, 0.05] },
  { from: [-4885.2, 723.1], to: [-4885.2, 723.1], n: 1, half: 4.4, r: 1.3, way: [1, -0.04] },
];
/** Racks up in the air between lattices of blue steel, traced; see works-beyond.js. */
const HIGH = [
  { n: 6, apart: 0.7, span: 22, straight: true, at: [[-5077.5, 692.4, -0.8], [-5076, 692.5, 7], [-4922.5, 700, 7], [-4920.5, 704.4, 7], [-4838, 706.4, 7], [-4836.5, 695.2, 7], [-4767.6, 697.4, 7], [-4769.2, 733, 7], [-4641, 737.8, 7], [-4643, 787.4, 7], [-4615.6, 788.4, 7]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-4767.7, 734, 5], [-4768.4, 777, 5], [-4645, 781.4, 5]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-4955.5, 805.6, -0.8], [-4954, 805.8, 5], [-4920, 810.2, 5], [-4836.5, 819.2, 5], [-4835, 819.4, -0.8]] },
];
/** Pipes near the ground. Those that end at a street dive under it. */
const LOW = [
  { n: 13, apart: 0.9, at: [[-4920, 594.6, 0.8], [-4820, 597.4, 0.8], [-4818, 597.5, -0.8]] },
  { n: 10, apart: 0.9, at: [[-4811.5, 598.6, -0.8], [-4809.5, 598.7, 0.8], [-4693, 600.4, 0.8], [-4691, 600.5, -0.8]] },
  { n: 10, apart: 0.9, at: [[-4681, 602.8, -0.8], [-4679, 603.5, 0.8], [-4646, 615, 0.8], [-4547, 616.6, 0.8]] },
  { n: 4, at: [[-4802.5, 516, 0.8], [-4693.5, 518.6, 0.8], [-4695, 468, 0.8]] }, { n: 4, at: [[-4900, 508.5, 0.8], [-4822.5, 513.6, 0.8]] }, { n: 2, at: [[-4868.5, 508, 0.8], [-4871, 464, 0.8]] },
  { n: 4, at: [[-4673.8, 533, 0.8], [-4673.8, 591, 0.8]] }, { n: 3, at: [[-4697, 534, 0.8], [-4697, 594, 0.8]] }, { n: 2, at: [[-4881.5, 536, 0.8], [-4881.5, 586, 0.8]] },
  { n: 2, at: [[-4545, 524, 0.8], [-4528, 539, 0.8], [-4529.2, 576, 0.8], [-4544, 590, 0.8]] },
  { n: 1, r: 0.2, at: [[-4781.5, 579.5, 0.6], [-4781.5, 593, 0.6]] }, { n: 1, r: 0.2, at: [[-4723, 581.8, 0.6], [-4723, 594.5, 0.6]] }, { n: 1, r: 0.2, at: [[-4611, 607, 0.6], [-4611, 610, 0.6]] },
  { n: 1, r: 0.2, at: [[-4699.6, 673, 0.8], [-4699.6, 731, 0.8]] },
  { n: 2, at: [[-4920, 745.8, 0.8], [-4873.6, 746.5, 0.8], [-4873.6, 740.6, 0.8], [-4840, 740.6, 0.8]] }, { n: 3, at: [[-4830, 713.5, 0.8], [-4830.7, 746, 0.8]] }, { n: 3, at: [[-4830.4, 757, 0.8], [-4837.5, 812, 0.8]] },
  // Hot water along the road, with teeth that let the pipes stretch, then on a bridge over the road to the workshops
  { n: 2, apart: 1.3, r: 0.42, at: [[-4970, 942, -0.8], [-4968, 942.2, 1], [-4926, 944.4, 1], [-4922.4, 940.6, 1], [-4918.6, 946.4, 1], [-4915, 940.8, 1], [-4911, 947, 1], [-4718, 963.6, 1], [-4657, 970.2, 1], [-4653, 966, 1], [-4649, 971.4, 1], [-4645, 967, 1], [-4641, 971.6, 1],
    [-4635, 971.4, 1], [-4541, 978, 1]] },
];
const HOT = { n: 2, apart: 1.3, r: 0.42, span: 30, straight: true, at: [[-4541, 978, 1], [-4536.9, 978.2, 2], [-4508, 979.8, 9], [-4478, 980.2, 10], [-4457, 999, 11], [-4336, 1008.5, 12], [-4297.5, 1024, 9], [-4296, 1024.6, -0.8]] };
/** The wall round the eight tanks, and how high it is, m; a second one parts it in the middle. */
const BUND = [[-4770.8, 743.4], [-4645, 747.6], [-4646.7, 818.7], [-4773.6, 814.3]], PART = [[-4706.3, 745.4], [-4706.3, 816.6]], WALL = 1.8;
const MAST = [-4891.8, 722.8, 30];

export default {
  name: 'rya-tanks',
  order: 13, // as rya-harbour.js
  init(ctx) {
    const walls = [...BUND.map((a, i) => [a, BUND[(i + 1) % 4]]), PART].map(([a, b]) => strip(a, b, 0.2));
    return worksBeyond(ctx, 'rya-tanks', {
      tanks: TANKS, racks: [...HIGH, ...LOW, HOT], lying: LYING,
      stand(solid, circle) {
        for (const wall of walls) solid(wall.flat(), WALL);
        for (const at of SPHERES) for (const [x, z] of legsUnder(at)) solid([...circle(x, z, 0.35, 6)], BALL.middle);
      },
      draw(p, to, ground) {
        for (const wall of walls) {
          const high = wall.map(([x, z]) => ground(x, z));
          p.prism(wall.map(([x, z]) => { const [a, , b] = to(x, 0, z); return [a, b]; }), to(0, Math.min(...high) - 0.5, 0)[1], to(0, Math.max(...high) + WALL, 0)[1], CONCRETE, CONCRETE);
        }
        for (const rack of HIGH) lattice(p, to, ground, rack, BLUE);
        lattice(p, to, ground, HOT, STEEL);
        spheres(p, to, ground);
        const [x, z, high] = MAST;
        p.limb(to(x, ground(x, z) - 0.5, z), to(x, ground(x, z) + high, z), 0.22, 0.1, STEEL, 6);
      },
    });
  },
};

/** Two walls of struts beside a rack of pipes where that is high up, 2.2 m high, in bays of about 5 m, tied over the top. */
function lattice(p, to, ground, rack, hex) {
  const half = (rack.n * rack.apart) / 2 + 0.25, TALL = 2.2;
  for (const way of stretches(rack)) {
    const { a, b, ends } = way;
    if (Math.min(a[2], b[2]) < 4) continue;
    const bays = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5));
    const corner = (q, end, side) => [q[0] + end[0] * side * half, q[1] + end[1] * side * half];
    const spot = (k, side, up) => { const t = k / bays, [x, z] = mix(corner(a, ends[0], side), corner(b, ends[1], side), t); return to(x, heightOn(ground, way, t) + up, z); };
    for (const side of [-1, 1]) {
      for (const up of [-0.1, TALL]) beam(p, spot(0, side, up), spot(bays, side, up), 0.16, 0.16, hex);
      for (let k = 0; k <= bays; k++) { p.limb(spot(k, side, 0), spot(k, side, TALL), 0.06, 0.06, hex, 4); if (k) p.limb(spot(k - 1, side, k % 2 ? 0 : TALL), spot(k, side, k % 2 ? TALL : 0), 0.05, 0.05, hex, 4); }
    }
    for (let k = 0; k <= bays; k++) for (const up of [-0.1, TALL]) p.limb(spot(k, -1, up), spot(k, 1, up), 0.06, 0.06, hex, 4);
  }
}

const legsUnder = ([x, z]) => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * BALL.r * 0.94, z + Math.sin((i * Math.PI) / 4) * BALL.r * 0.94]);

function spheres(p, to, ground) {
  const { r, middle } = BALL;
  for (const [x, z] of SPHERES) {
    const y = ground(x, z) + middle, profile = Array.from({ length: 25 }, (_, i) => { const a = (i / 24 - 0.5) * Math.PI; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r]; });
    p.lathe(profile, 48, SILVER, ...to(x, y, z));
    for (const [lx, lz] of legsUnder([x, z])) p.limb(to(lx, ground(lx, lz) - 0.4, lz), to(lx, y, lz), 0.28, 0.28, SILVER, 8);
    p.cyl(1.5, 1.5, 0.2, 16, STEEL, ...to(x, y + r, z)); // a platform on top, and a stair up to it from the south
    const foot = to(x + 3, ground(x + 3, z + r + 5) + 0.1, z + r + 5), arc = Array.from({ length: 7 }, (_, i) => { const a = i * 0.225, q = r + 0.5; return to(x + Math.cos(a) * q * 0.41, y + Math.sin(a) * q, z + Math.cos(a) * q * 0.912); });
    [foot, ...arc].slice(1).forEach((b, i) => beam(p, i ? arc[i - 1] : foot, b, 0.8, 0.2, STEEL));
  }
}
