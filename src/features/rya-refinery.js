// The refinery of Rya beyond the western edge of the map, x -5400 to -4910: steel frames full of vessels and pipes, long decks of air coolers on legs, columns with platforms round them, chimneys, and the bridges and fields of pipes between them.
// Places are traced on the city's aerial photo of 2025 (CC0), heights come from the shadows there; what stands inside a frame is made up. docs/reference/rya.md. The houses are in src/buildings/districts/rya-refinery.js.
import { paint } from '../core/landmark-kit.js';
import { redLamps } from '../core/red-lamps.js';
import { beam, lattice, worksBeyond } from '../landmarks/works-beyond.js';

const BLUE = paint('#6d9bb8', 'smooth'), STEEL = paint('#7b8386', 'smooth'), RUST = paint('#7a5a48', 'smooth'), SILVER = paint('#a3aaac', 'smooth'), PALE = paint('#dfe0da', 'smooth'), DARK = paint('#4a5054', 'smooth'), GRATE = paint('#63696b', 'smooth'), STACK = paint('#69747a', 'smooth'), SOOT = paint('#1b1c1d', 'smooth'), CONCRETE = paint('#b3ada0', 0);

/** Steel frames, some 4.5 m from floor to floor: x0, z0, x1, z1, height, m, colour. */
const FRAMES = [
  // East of the long street through the works
  [-5096.8, 621, -5081.5, 686, 14, STEEL], [-5062, 661, -5025, 680, 10, STEEL], [-5024, 667, -4997, 684, 18, STEEL], [-5064, 707, -5052.8, 760, 18, BLUE], [-5039.5, 706, -5024.5, 777, 13, BLUE], [-5098, 714, -5089, 754, 16, BLUE], [-5103.5, 766, -5077, 792, 10, BLUE], [-5066, 766, -5042, 793, 12, BLUE],
  [-4938.5, 764, -4926, 797, 9, STEEL], [-4950, 706, -4938.5, 718, 5, STEEL],
  // The middle
  [-5233.5, 613, -5220.5, 668.5, 14, RUST], [-5219, 613, -5206, 668.5, 14, RUST], [-5250, 676, -5206, 684, 22, STEEL], [-5209, 708.5, -5165, 716.5, 12, STEEL], [-5210, 721, -5191.5, 733, 10, RUST], [-5153, 640, -5121.5, 658.5, 12, BLUE], [-5130, 617, -5121.5, 640, 15, BLUE], [-5147, 701, -5140.5, 726, 14, STEEL], [-5147, 736, -5140.5, 756, 14, STEEL],
  [-5119, 700, -5107, 754, 14, STEEL], [-5147, 766, -5113, 786, 10, BLUE], [-5218, 754, -5205, 778.5, 12, STEEL], [-5199, 754, -5182.2, 766, 10, STEEL], [-5180, 753, -5161.5, 777, 16, BLUE], [-5247, 762, -5238, 778.5, 8, STEEL],
  // The western part
  [-5349, 620, -5336, 660, 12, STEEL], [-5355, 661, -5333, 675, 8, STEEL], [-5305, 618.5, -5291.5, 660, 14, STEEL], [-5328, 656, -5317, 677, 10, STEEL], [-5303, 676, -5267, 689, 18, STEEL], [-5270.5, 632, -5256, 668.5, 16, BLUE], [-5335.7, 700, -5323.5, 733, 14, STEEL], [-5335.7, 740, -5324, 768.5, 14, STEEL], [-5278.5, 700, -5251, 728.5, 14, RUST], [-5280, 743, -5262.5, 766, 12, BLUE],
  [-5397, 503, -5385.6, 546, 9, STEEL], [-5298, 802, -5281, 813, 6, STEEL], [-5229, 540, -5219, 580, 14, STEEL], [-5262, 573, -5231, 580, 8, BLUE],
];
/** Long decks of air coolers on legs: x0, z0, x1, z1, height of the top, m, the colour above. */
const DECKS = [
  [-5109, 641.5, -5101, 666.5, 13, '#6e4a42'], [-5088, 714, -5076.5, 733.5, 13, '#7d6a55'], [-5088, 736.5, -5076.5, 753.5, 13, '#8a735c'], [-5051.5, 720, -5040.5, 744, 14, '#8d9293'],
  [-5202.5, 618, -5191.5, 638.5, 13, '#5a5a56'], [-5202.5, 642, -5191.5, 668.5, 13, '#575a5b'], [-5133, 713.5, -5122, 745.5, 14, '#77736c'], [-5255, 631, -5245.5, 665, 14, '#5d534b'], [-5255, 609, -5244.5, 622, 13, '#74644f'], [-5280, 636.5, -5271.5, 665, 12, '#4c4c4b'],
  [-5303.5, 708.5, -5288, 722, 9, '#6b4c43'], [-5304.5, 751.5, -5290.5, 764, 9, '#8b5a40'], [-5356.5, 724, -5346.5, 738, 11, '#6d7276'], [-5357, 746.5, -5346.5, 760, 11, '#625a55'],
];
/** Columns and upright vessels: x, z, radius, height, m. */
const COLUMNS = [
  [-5059, 647, 2.5, 28], [-5059, 656, 2, 22], [-5048.5, 713, 1.8, 30], [-5070, 734, 1.8, 22], [-5035.7, 698.5, 1.2, 16], [-5067.5, 717, 2.2, 26],
  [-5190.5, 743.6, 1.3, 14], [-5192.8, 772, 2.4, 14], [-5137.2, 724, 1.8, 24], [-5137.4, 742.5, 2, 26], [-5137.2, 705, 1.8, 22], [-5242.5, 757.8, 3.6, 6], [-5213.5, 703, 1.5, 20], [-5220, 708, 1, 14], [-5242.2, 661, 1.8, 26],
  [-5339, 678.5, 2.2, 18], [-5319.3, 714.8, 2.2, 22], [-5320.2, 755, 2.4, 26], [-5325, 789.3, 1.8, 12], [-5322, 784.5, 1.1, 10], [-5253, 733.5, 1.6, 20], [-5284, 751, 1.3, 30],
  [-5382, 534.5, 2, 9], [-5382.5, 526, 1.8, 9], [-5381, 505.5, 1.8, 7],
];
/** Chimneys: x, z, radius at the foot, at the top, height, m. */
const CHIMNEYS = [[-5243, 740, 3.6, 2.8, 120], [-5285.7, 725, 1.3, 1.1, 45], [-5287, 767.5, 1.3, 1.1, 45], [-5132, 612, 0.9, 0.8, 38], [-5144.5, 637.8, 0.8, 0.7, 38], [-5103, 633, 0.8, 0.7, 38], [-5020, 651, 0.9, 0.8, 45]];
/** Racks of pipes, see works-beyond.js. */
const HIGH = [
  { n: 6, apart: 0.7, span: 22, straight: true, at: [[-5196, 670, 7], [-5196, 687.7, 7], [-5076, 692.5, 7]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-5118.5, 599.5, 8], [-5118.5, 690, 8]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-5237, 748, 6], [-5165.5, 748.8, 6], [-5165.5, 731, 6], [-5136, 731, 6]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-5126, 760, 6], [-5041, 763, 6]] },
  { n: 6, apart: 0.7, span: 22, straight: true, at: [[-5310.6, 620, 7], [-5310.8, 661, 7], [-5312.5, 794.5, 7]] },
  { n: 5, apart: 0.7, span: 22, straight: true, at: [[-5397, 714.7, -0.8], [-5395, 714.7, 6], [-5351.5, 715.5, 6], [-5351, 684, 6], [-5316, 685, 6]] },
  { n: 4, apart: 0.7, span: 22, straight: true, at: [[-5388.5, 583, 5], [-5389, 547, 5]] }, { n: 3, apart: 0.7, span: 22, straight: true, at: [[-5384, 521.5, 5], [-5342.5, 522.6, 5]] },
  { n: 4, apart: 0.7, span: 22, straight: true, at: [[-5343, 796.8, 5], [-5279.6, 798.5, 5]] },
];
const LOW = [ // the great field goes under the streets, the one beside the fence runs on to the bridge over the track
  { n: 14, apart: 0.9, at: [[-5306, 587, -0.8], [-5308, 586.9, 0.8], [-5388, 584.5, 0.8]] },
  { n: 14, apart: 0.9, at: [[-5296, 587.4, -0.8], [-5294, 587.5, 0.8], [-5200, 589.5, 0.8], [-5198, 589.6, -0.8]] },
  { n: 13, apart: 0.9, at: [[-5184, 590, -0.8], [-5182, 590, 0.8], [-4948, 594.4, 0.8], [-4946, 594.4, -0.8]] },
  { n: 12, apart: 0.9, at: [[-4951, 619, 0.8], [-4951, 672, 0.8]] },
  { n: 9, apart: 0.6, at: [[-4957.3, 675, 0.8], [-4957.3, 811, 0.8]] },
  { n: 3, at: [[-4951, 719, 0.8], [-4951, 744.5, 0.8], [-4922, 745.8, 0.8]] },
  { n: 8, apart: 0.9, at: [[-5386, 600, 0.8], [-5386, 638, 0.8]] }, { n: 8, apart: 0.9, at: [[-5386, 647, 0.8], [-5386, 700, 0.8]] },
  { n: 3, at: [[-5250, 822.5, 0.8], [-5226, 823.5, 0.8], [-5221, 820, 0.8], [-5110, 832, 0.8]] },
];
/** Fat pipes for gas from one frame to the next: the bends, x, z, height, m; radius. */
const DUCTS = [[1.5, STACK, [-5267, 737.8, 9], [-5203.5, 738.6, 9], [-5201, 732.6, 9]], [0.9, RUST, [-5259.7, 768, 5], [-5259.7, 799, 5], [-5277, 800, 5], [-5277, 812, 5]], [0.8, PALE, [-5059, 652, 13], [-5049, 653.5, 13], [-5021, 652.5, 13]], [0.9, PALE, [-5191, 731, 8], [-5178, 720, 11]]];
/** Tanks and drums on the ground: see works-beyond.js. */
const LYING = [{ from: [-5156.5, 717], to: [-5156.5, 717], n: 1, half: 6.5, r: 1.2, way: [0, 1] }];

const LEG = 10; // m: what lies lower has a leg at every bend

const rectOf = ([x0, z0, x1, z1]) => [x0, z0, x1, z0, x1, z1, x0, z1];
/** The posts of a deck. */
const postsOf = ([x0, z0, x1, z1]) => { const n = Math.max(1, Math.round((z1 - z0) / 5)); return Array.from({ length: 2 * (n + 1) }, (_, i) => [i % 2 ? x1 - 0.3 : x0 + 0.3, z0 + ((z1 - z0) * (i >> 1)) / n]); };
/** Numbers that look random and are the same every time. */
const dice = (seed) => () => { seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };

/** Stands in for the part of the model that is not being built. */
const NOTHING = Object.fromEntries(['limb', 'box', 'block', 'cyl', 'lathe', 'add'].map((name) => [name, () => {}]));

export default {
  name: 'rya-refinery',
  order: 13, // as rya-harbour.js
  init(ctx) {
    return worksBeyond(ctx, 'rya-refinery', {
      at: [-5160, 700], racks: [...HIGH, ...LOW], lying: LYING,
      stand(solid, circle) {
        for (const one of FRAMES) solid(rectOf(one), one[4]);
        for (const one of DECKS) for (const [x, z] of postsOf(one)) solid([...circle(x, z, 0.35, 6)], one[4]); // one rides through below
        for (const [, , ...at] of DUCTS) for (const [x, z, y] of at) if (y < LEG) solid([...circle(x, z, 0.35, 6)], y);
        for (const [x, z, r, h] of COLUMNS) solid([...circle(x, z, r + 0.3, 10)], h);
        for (const [x, z, r, , h] of CHIMNEYS) solid([...circle(x, z, r, 12)], h);
      },
      draw(p, to, ground) {
        FRAMES.forEach((one, i) => frame(p, NOTHING, to, ground, one, dice(i * 7919 + 17)));
        for (const one of DECKS) deck(p, to, ground, one);
        COLUMNS.forEach((one, i) => column(p, NOTHING, to, ground, one, i));
        for (const [x, z, r0, r1, h] of CHIMNEYS) {
          const y = ground(x, z);
          p.cyl(r1, r0, h + 1, 20, STACK, ...to(x, y + h / 2 - 0.5, z));
          p.cyl(r1 + 0.12, r1 + 0.12, 1.2, 20, PALE, ...to(x, y + h - 0.4, z)); p.cyl(r1 * 0.86, r1 * 0.86, 0.1, 20, SOOT, ...to(x, y + h + 0.24, z));
          for (let up = 30; up < h - 8; up += 30) p.cyl(r1 + 1.2, r1 + 1.2, 0.15, 16, GRATE, ...to(x, y + up, z));
        }
        for (const rack of HIGH) lattice(p, to, ground, rack, BLUE);
        for (const [r, hex, ...at] of DUCTS) {
          const points = at.map(([x, z, y]) => to(x, ground(x, z) + y, z));
          points.slice(1).forEach((b, i) => { p.limb(points[i], b, r, r, hex, 12); p.ball(r, hex, ...b); });
          for (const [x, z, y] of at) if (y < LEG) p.limb(to(x, ground(x, z) - 0.4, z), to(x, ground(x, z) + y, z), 0.2, 0.2, DARK, 4);
        }
      },
      lights(ground) {
        const white = FRAMES.flatMap(([x0, z0, x1, z1, h]) => {
          const y = ground(x0, z0), floors = Math.max(1, Math.round(h / 4.5)), n = Math.max(1, Math.round((z1 - z0) / 12));
          return Array.from({ length: floors * (n + 1) }, (_, i) => { const k = i % floors, j = Math.floor(i / floors); return [(j + k) % 2 ? x0 : x1, y + (h * k) / floors + 3, z0 + ((z1 - z0) * j) / n]; });
        });
        for (const [x, z, r, h] of COLUMNS) for (let up = 6, k = 0; up < h; up += 6, k++) white.push([x + Math.cos(k * 2.4) * (r + 1.1), ground(x, z) + up + 1.6, z + Math.sin(k * 2.4) * (r + 1.1)]);
        const red = CHIMNEYS.filter(([, , , , h]) => h > 40).flatMap(([x, z, r, , h]) => [h + 0.8, ...(h > 100 ? [h / 2] : [])].flatMap((up) => [-1, 1].map((s) => [x + s * (r + 0.3), ground(x, z) + up, z])));
        const lamps = redLamps(ctx, white, 'rya-refinery-lamps', 'vec3(1.0, 0.98, 0.9)'); // the same round glow, but of a white lamp
        lamps.material.color.set('#fff1cf'); lamps.material.size = 6;
        return [lamps, redLamps(ctx, red, 'rya-refinery-warning')];
      },
      fine(p, to, ground) {
        FRAMES.forEach((one, i) => frame(NOTHING, p, to, ground, one, dice(i * 7919 + 17)));
        COLUMNS.forEach((one, i) => column(NOTHING, p, to, ground, one, i));
      },
    });
  },
};

/** Floors on posts on a slab of concrete, and on them drums, coolers, upright vessels; `fine` gets the pipes from one to the other, the railings and stairs, which nobody sees from far away. */
function frame(p, fine, to, ground, [x0, z0, x1, z1, h, hex], roll) {
  const [w, l] = [x1 - x0, z1 - z0], nx = Math.max(1, Math.round(w / 6)), nz = Math.max(1, Math.round(l / 6)), floors = Math.max(1, Math.round(h / 4.5)), under = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4].map((j) => ground(x0 + (w * i) / 4, z0 + (l * j) / 4))), y = Math.max(...under) + 0.12;
  { const [a, low, c] = to(x0 - 1, Math.min(...under) - 0.5, z0 - 1), [b, up, d] = to(x1 + 1, y, z1 + 1); p.block(a, b, low, up, c, d, CONCRETE); }
  const X = (i) => x0 + (w * i) / nx, Z = (j) => z0 + (l * j) / nz, Y = (k) => y + (h * k) / floors, rod = (a, b, r, c = hex, n = 4) => p.limb(to(...a), to(...b), r, r, c, n), pipe = (a, b, r, c = hex, n = 5) => fine.limb(to(...a), to(...b), r, r, c, n);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) rod([X(i), y - 0.5, Z(j)], [X(i), Y(floors), Z(j)], 0.17);
  for (let k = 1; k <= floors; k++) {
    for (let j = 0; j <= nz; j++) rod([x0, Y(k), Z(j)], [x1, Y(k), Z(j)], 0.15);
    for (let i = 0; i <= nx; i++) rod([X(i), Y(k), z0], [X(i), Y(k), z1], 0.15);
    for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) pipe([a[0], Y(k) + 1.1, a[1]], [b[0], Y(k) + 1.1, b[1]], 0.05, hex, 3);
  }
  for (let j = 0; j < nz; j += 2) for (const x of [x0, x1]) pipe([x, y, Z(j)], [x, Y(1), Z(j + 1)], 0.1, hex, 4);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [ax, az, bx, bz] = [X(i), Z(j), X(i + 1), Z(j + 1)], [mx, mz] = [(ax + bx) / 2, (az + bz) / 2];
    for (let k = 0; k <= floors; k++) {
      if (k && roll() > 0.72) continue; // no floor here, so nothing stands on it
      if (k) { const [a, , c] = to(ax, 0, az), [b, up, d] = to(bx, Y(k), bz); p.block(a, b, up, up + 0.12, c, d, GRATE); }
      const what = roll(), floor = Y(k) + (k ? 0.12 : 0), free = h / floors - 0.6, [c1, c2] = roll() < 0.6 ? [SILVER, PALE] : hex === RUST ? [RUST, SILVER] : [STEEL, SILVER];
      if (what < 0.3) { // a drum or a pair of coolers along the frame
        const pair = what < 0.15, r = pair ? 0.45 : 0.6 + roll() * 0.5, half = Math.min(bz - az, 6) * 0.42;
        for (const s of pair ? [-0.75, 0.75] : [0]) { rod([mx + s, floor + r + 0.35, mz - half], [mx + s, floor + r + 0.35, mz + half], r, c1, 8); for (const e of [-0.6, 0.6]) { const [a, b, c] = to(mx + s, floor + 0.2 + r / 2, mz + e * half); fine.box(r * 1.4, 0.4 + r, 0.3, DARK, a, b, c); } }
      } else if (what < 0.46) { const r = 0.5 + roll() * 0.6, tall = k === floors ? 2 + roll() * 3 : free; rod([mx, floor, mz], [mx, floor + tall, mz], r, c2, 8); p.limb(to(mx, floor + tall, mz), to(mx, floor + tall + r * 0.5, mz), r, r * 0.45, c2, 8); }
      else if (what < 0.56) { const [a, b, c] = to(mx, floor + 0.7, mz); p.box((bx - ax) * 0.5, 1.4, (bz - az) * 0.4, c1, a, b, c); }
      if (k < floors && roll() < 0.6) { const [vx, vz] = [ax + roll() * (bx - ax), az + roll() * (bz - az)]; pipe([vx, floor, vz], [vx, Y(k + 1), vz], 0.09 + roll() * 0.13, c1); } // from floor to floor
    }
  }
  for (let k = 1; k <= floors; k++) { // pipes that hang under every floor, all along and across
    for (let i = 0; i < nx * 2; i++) if (roll() < 0.7) { const x = x0 + (w * (i + 0.2 + roll() * 0.6)) / nx / 2; pipe([x, Y(k) - 0.35, z0 - 0.4], [x, Y(k) - 0.35, z1 + 0.4], 0.09 + roll() * 0.13, roll() < 0.5 ? SILVER : PALE); }
    for (let j = 0; j < nz; j++) if (roll() < 0.5) { const z = z0 + (l * (j + 0.2 + roll() * 0.6)) / nz; pipe([x0 - 0.4, Y(k) - 0.65, z], [x1 + 0.4, Y(k) - 0.65, z], 0.09 + roll() * 0.1, STEEL); }
  }
  const turn = roll() < 0.5 ? x0 - 0.7 : x1 + 0.7; // a ladder stair outside, from floor to floor
  for (let k = 0; k < floors; k++) { const [a, b] = k % 2 ? [z0 + 5.5, z0 + 0.5] : [z0 + 0.5, z0 + 5.5]; beam(fine, to(turn, Y(k), a), to(turn, Y(k + 1), b), 0.8, 0.15, GRATE); }
}

/** A deck of coolers with fans under it. */
function deck(p, to, ground, one) {
  const [x0, z0, x1, z1, h, top] = one;
  const y = Math.min(ground(x0, z0), ground(x1, z1)), n = Math.max(1, Math.round((z1 - z0) / 5)), [ax, , az] = to(x0, 0, z0), [bx, up, bz] = to(x1, y + h, z1), roof = paint(top, 'smooth');
  p.block(ax, bx, up - 1.5, up, az, bz, STEEL); p.block(ax + 0.3, bx - 0.3, up, up + 0.12, az + 0.3, bz - 0.3, roof);
  for (let j = 0; j <= n; j++) {
    const z = az + ((bz - az) * j) / n;
    p.block(ax - 0.1, bx + 0.1, up, up + 0.3, Math.min(z, bz - 0.25), Math.min(z, bz - 0.25) + 0.25, STEEL);
    if (j) for (const s of [0.27, 0.73]) p.cyl(1.9, 1.7, 1, 14, DARK, ax + (bx - ax) * s, up - 2, z - (bz - az) / n / 2);
  }
  for (const [x, z] of postsOf(one)) p.limb(to(x, y - 0.5, z), to(x, y + h - 1.4, z), 0.18, 0.18, STEEL, 4);
  for (const x of [ax - 0.6, bx + 0.6]) { p.block(x - 0.5, x + 0.5, up - 1.6, up - 1.45, az, bz, GRATE); p.limb([x, up - 0.4, az], [x, up - 0.4, bz], 0.05, 0.05, STEEL, 3); }
  for (const x of [x0 + 2.5, (x0 + x1) / 2, x1 - 2.5]) p.limb(to(x, y + 4.5, z0), to(x, y + 4.5, z1), 0.22, 0.22, x === x0 + 2.5 ? SILVER : PALE, 6);
}

/** A column with a round head, platforms up its side and a pipe down from the top. */
function column(p, fine, to, ground, [x, z, r, h], i) {
  const y = ground(x, z), skin = i % 3 ? SILVER : PALE, turn = i * 2.1, out = (a, q, up) => to(x + Math.cos(a) * q, y + up, z + Math.sin(a) * q);
  p.cyl(r, r, h - r * 0.6 + 0.5, 20, skin, ...to(x, y + (h - r * 0.6 - 0.5) / 2, z));
  p.lathe(Array.from({ length: 6 }, (_, k) => { const a = (k / 5) * (Math.PI / 2); return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r * 0.6]; }), 20, skin, ...to(x, y + h - r * 0.6, z));
  for (let up = 6, k = 0; up < h; up += 6, k++) {
    p.cyl(r + 1.1, r + 1.1, 0.12, 16, GRATE, ...to(x, y + up, z));
    for (let j = 0; j < 12; j++) fine.limb(out((j * Math.PI) / 6, r + 1.05, up + 1.1), out(((j + 1) * Math.PI) / 6, r + 1.05, up + 1.1), 0.04, 0.04, STEEL, 3);
    for (let j = 0; j < 12; j += 2) fine.limb(out((j * Math.PI) / 6, r + 1.05, up), out((j * Math.PI) / 6, r + 1.05, up + 1.1), 0.04, 0.04, STEEL, 3);
  }
  p.limb(out(turn, r + 0.5, 0), out(turn, r + 0.5, h - 0.6), 0.28, 0.28, SILVER, 8); p.limb(out(turn, r + 0.5, h - 0.6), out(turn, 0, h - 0.3), 0.28, 0.28, SILVER, 8);
  for (const s of [-0.2, 0.2]) fine.limb(out(turn + 2 + s / r, r + 0.35, 0), out(turn + 2 + s / r, r + 0.35, h), 0.05, 0.05, DARK, 3);
}
