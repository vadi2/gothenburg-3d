// The cars nobody looks twice at, for src/features/cars/body.js: a small hatchback, a crossover and a panel van of the
// 2020s. No real makes: sizes and proportions are what is usual in their class, the rest is invented.
// How a car is described: see features/cars/body.js.
import { BLINK, COLOR as C, curve } from '../features/cars/body.js';
import { cab } from '../features/cars/cab.js';
import { VAN } from '../features/cars/liveries.js';
import { PART as P } from './models.js';

/**
 * Lamps, grille and trim. lamp: { y: upper edge, h, in: metres from the middle where it starts, back: how far round the
 * corner, rise }, band: height of the dark strip between them, mouth: { w, y0, y1 } of the opening in the bumper,
 * clad: width of the unpainted arches, rear: { y, h, in, wrap, bar: a line of light across }.
 */
function everyday(look) {
  const outside = trims(look);
  return (k) => { outside(k); if (k.near) lining(k); };
}

/** Closes the cabin below the windows: a shelf from the foot of the panes to the dashboard, the doors and the tailgate, then down to the floor. Without it you look past the seats at the road. */
function lining({ m, spec, foot, K, r }) {
  const belt = curve(spec.cabin.belt ?? spec.top), floor = spec.sill + 0.15, n = 28;
  const front = Math.min(foot(0)[1] - 0.3, spec.seat + 1.06), back = Math.max(foot(K)[1], r + 0.08) + 0.12;
  const edge = (i) => foot((i / n) * K), inner = (i) => { const [x, z] = edge(i); return [Math.max(0, x - 0.05), belt(z) - 0.022, Math.min(front, Math.max(back, z))]; };
  m.grid(n, 1, (i, j) => { const [x, z] = edge(i); return j ? inner(i) : [x, belt(z) - 0.022, z]; }, C.DASH, { mirror: true });
  m.grid(n, 1, (i, j) => { const [x, y, z] = inner(i); return [x, j ? floor : y, z]; }, C.DASH, { mirror: true });
  m.grid(8, 1, (i, j) => { const [x, z] = foot((i / 8) * spec.cabin.sides[0]); return [x, belt(z) - (j ? 0.022 : 0.06), z + (j ? 0 : 0.32)]; }, C.UNDER, { mirror: true }); // where the wipers live: the bonnet ends a little above the foot of the windscreen
  m.grid(n, 1, (i, j) => { const [x, , z] = inner(i); return [j ? 0 : x, floor, z]; }, C.DASH, { mirror: true });
}

function trims({ lamp, band = 0, mouth, low, clad = 0, rear, plate, tall = false }) {
  return (k) => {
    const { o, f, r, strip, spec, near, plain } = k, { sill, axles } = spec, arch = spec.arch ?? spec.tyre + 0.05, edge = clad || 0.01;
    // Unpainted plastic along the bottom.
    const t0 = o.z(axles[0] + arch + edge), t1 = o.z(axles[1] - arch - edge);
    strip(0, t0, (t) => k.bottom(t * t0), low, C.BLACK, { n: 24, k: 3, out: 0.012 });
    strip(o.z(axles[0] - arch), o.z(axles[1] + arch), sill, sill + 0.06 + clad, C.BLACK, { n: 8, k: 2, out: 0.01 });
    strip(t1, 1, (t) => k.bottom(t1 + (1 - t1) * t), low + 0.1, C.BLACK, { n: 24, k: 3, out: 0.012 });
    if (clad) k.arches(C.BLACK, clad, 0.012);
    // The opening in the bumper narrows towards its ends; bars across it, beside the number plate, and a dark pocket at each corner.
    const h = mouth.y1 - mouth.y0, pinch = (s) => 0.32 * h * Math.max(0, (s - 0.75) / 0.25), end = o.front(mouth.w);
    strip(0, end, (s) => mouth.y0 + pinch(s), (s) => mouth.y1 - pinch(s), C.GAP, { n: 12, k: 2, out: 0.012 });
    if (near) for (let y = mouth.y0 + 0.035; y < mouth.y1 - 0.02; y += 0.036) strip(Math.abs(y - plate[0]) < 0.08 ? o.front(0.27) : 0, o.front(mouth.w * 0.88), y, y + 0.011, C.HOUSING, { n: 8, out: 0.02 });
    if (!plain) strip(o.front(mouth.w + 0.06), o.z(f - spec.plan.front.bow - 0.07), (s) => mouth.y0 + 0.05 * s, (s) => mouth.y0 + h * (0.62 + 0.3 * s), C.GLOSS, { n: 8, k: 2, out: 0.01 });
    // Lamps, tapering towards the middle, with a hook of light in them.
    const l0 = o.front(lamp.in), l1 = o.z(f - lamp.back), at = (s) => l0 + (l1 - l0) * s, up = (s) => (lamp.rise ?? 0.04) * s, thick = (s) => lamp.h * Math.min(1, 0.62 + 0.75 * s) * (s > 0.8 ? 1 - 1.6 * (s - 0.8) : 1);
    if (band) strip(0, l0, lamp.y - band, lamp.y - 0.006, C.GLOSS, { n: 8, k: 2, out: 0.009 });
    strip(l0, l1, (s) => lamp.y + up(s) - thick(s), (s) => lamp.y + up(s), C.HOUSING, { n: 14, k: 3, out: 0.009 });
    strip(at(0.05), at(0.8), (s) => lamp.y + up(0.05 + 0.75 * s) - 0.032, (s) => lamp.y + up(0.05 + 0.75 * s) - 0.01, C.LENS, { n: 10, out: 0.016 });
    if (near) for (const [a, b] of [[0.2, 0.33], [0.42, 0.55]]) strip(at(a), at(b), lamp.y + up(a) - lamp.h * 0.76, lamp.y + up(a) - lamp.h * 0.38, C.LENS, { n: 3, k: 2, out: 0.014 });
    strip(at(0.84), at(0.96), lamp.y + up(0.9) - lamp.h * 0.5, lamp.y + up(0.9) - lamp.h * 0.2, BLINK, { n: 3, out: 0.016 });
    // Rear lamps round the corner.
    const a = o.z(r + rear.wrap), b = o.rear(rear.in);
    strip(a, b, (s) => rear.y - rear.h * (tall ? 1 : 0.7 + 0.3 * s), rear.y, C.REFLECTOR, { n: 12, k: 2, out: 0.011 });
    strip(a + (b - a) * 0.08, b - (b - a) * 0.05, rear.y - (tall ? rear.h * 0.45 : 0.045), rear.y - 0.012, C.RED, { n: 10, out: 0.016 });
    strip(a + (b - a) * 0.5, b - (b - a) * 0.08, rear.y - rear.h * 0.72, rear.y - rear.h * 0.5, BLINK, { n: 3, out: 0.016 });
    if (rear.bar && !plain) { strip(b, 1, rear.y - 0.055, rear.y, C.GLOSS, { n: 8, out: 0.01 }); strip(b, 1, rear.y - 0.034, rear.y - 0.018, C.RED, { n: 8, out: 0.015 }); }
    if (!plain) {
      strip(o.z(r + 0.32), 1, low + 0.16, low + 0.167, C.GAP, { n: 14, out: 0.003 }); // where the bumper ends
      strip(o.rear(0.68), o.rear(0.5), low + 0.02, low + 0.055, C.REFLECTOR, { n: 3, out: 0.016 });
      k.plate(1, plate[0]); k.plate(-1, plate[1]);
    }
  };
}

const PANES = [{ from: 0, to: 1.96, n: 8 }, { from: 3.1, to: 3.96 }, { from: 4.04, to: 4.94 }, { from: 7.1, to: 9, n: 6 }];

/** Short and rather tall, five doors. */
const hatch = {
  L: 4.06, W: 1.77, H: 1.49, sill: 0.2, axles: [1.24, -1.32], tyre: 0.325, arch: 0.38, edge: 0.06, chin: 0.21, skirt: 0.27,
  plan: { f: 2.03, r: -2.03, front: { bow: 0.2, w: 0.8, r: 0.24 }, rear: { bow: 0.13, w: 0.8, r: 0.2 }, taper: 4 },
  top: [[-2.03, 0.98], [-1.7, 1.04], [-1.2, 1.03], [0, 0.965], [0.85, 0.94], [1.45, 0.9], [1.9, 0.81], [2.03, 0.75]],
  section: [[0.2, 0.05], [0.33, 0.02], [0.46, 0.024], [0.62, 0.004], [0.72, 0], [0.8, 0.014], [0.92, 0.028], [1.04, 0.05]],
  nose: [[0.2, 0.09], [0.33, 0.01], [0.5, 0], [0.64, 0.02], [0.8, 0.07]], rump: [[0.2, 0.09], [0.4, 0.01], [0.6, 0], [0.82, 0.04], [1.0, 0.06]],
  crown: { bonnet: 0.055, boot: 0.01 },
  cabin: {
    ...cab({ foot: [1.32, 0.93, 0.81, -0.28, -1.14, -1.73, -1.86, -1.94], head: [0.2, 0.06, -0.08, -0.36, -1.08, -1.54, -1.67, -1.75], footX: 0.77, headX: 0.6, tail: 0.12 }),
    roof: [[0.2, 1.435], [-0.3, 1.488], [-0.9, 1.485], [-1.75, 1.425]], brow: 0.045, low: 0.09, high: 0.93, panes: PANES, dark: [[3.9, 4.1], [4.9, 5.2]],
  },
  doors: [0.9, -0.3, -1.12], seat: -0.22, eyes: 1.2,
  details: everyday({ lamp: { y: 0.77, h: 0.13, in: 0.42, back: 0.5, rise: 0.06 }, band: 0.05, mouth: { w: 0.5, y0: 0.32, y1: 0.55 }, low: 0.29, rear: { y: 0.95, h: 0.17, in: 0.42, wrap: 0.32 }, plate: [0.44, 0.72] }),
};

/** Half way to an SUV: high waist, black arches, short ends. */
const crossover = {
  L: 4.42, W: 1.84, H: 1.625, sill: 0.25, axles: [1.36, -1.32], tyre: 0.352, arch: 0.41, edge: 0.06, chin: 0.25, skirt: 0.33,
  plan: { f: 2.21, r: -2.21, front: { bow: 0.17, w: 0.85, r: 0.2 }, rear: { bow: 0.13, w: 0.83, r: 0.19 }, taper: 4 },
  top: [[-2.21, 1.05], [-1.8, 1.115], [-1.25, 1.1], [0, 1.045], [0.9, 1.02], [1.55, 0.99], [2.08, 0.9], [2.21, 0.84]],
  section: [[0.25, 0.05], [0.38, 0.018], [0.52, 0.026], [0.7, 0.004], [0.8, 0], [0.89, 0.016], [1.0, 0.03], [1.12, 0.05]],
  nose: [[0.25, 0.11], [0.4, 0.01], [0.58, 0], [0.74, 0.012], [0.9, 0.06]], rump: [[0.25, 0.11], [0.48, 0.01], [0.68, 0], [0.92, 0.045], [1.08, 0.07]],
  crown: { bonnet: 0.06, boot: 0.01 },
  cabin: {
    ...cab({ foot: [1.2, 0.86, 0.74, -0.32, -1.22, -1.87, -2.0, -2.1], head: [0.2, 0.06, -0.08, -0.4, -1.15, -1.63, -1.76, -1.85], footX: 0.795, headX: 0.605, tail: 0.13 }),
    roof: [[0.2, 1.555], [-0.3, 1.605], [-0.95, 1.605], [-1.85, 1.535]], brow: 0.045, low: 0.09, high: 0.93, dark: [[3.9, 4.1], [4.9, 5.1]],
    panes: [...PANES.slice(0, 3), { from: 5.06, to: 5.72 }, PANES[3]],
  },
  doors: [0.88, -0.34, -1.22], seat: -0.25, eyes: 1.33,
  details: everyday({ lamp: { y: 0.875, h: 0.1, in: 0.46, back: 0.44, rise: 0.035 }, band: 0.06, mouth: { w: 0.56, y0: 0.39, y1: 0.66 }, low: 0.35, clad: 0.055, rear: { y: 1.02, h: 0.12, in: 0.46, wrap: 0.36, bar: true }, plate: [0.5, 0.78] }),
};

/** A tradesman's van: a short bonnet, two seats, a closed body with a sliding door and two doors at the back. */
const van = {
  L: 5.1, W: 1.95, H: 1.97, sill: 0.24, axles: [1.62, -1.62], tyre: 0.345, arch: 0.4, edge: 0.05, chin: 0.24, skirt: 0.32,
  plan: { f: 2.55, r: -2.55, front: { bow: 0.2, w: 0.88, r: 0.24 }, rear: { bow: 0.03, w: 0.925, r: 0.07 }, taper: 7 },
  top: [[-2.55, 1.14], [-1, 1.14], [0.9, 1.12], [1.6, 1.09], [2.15, 1.02], [2.45, 0.92], [2.55, 0.87]],
  section: [[0.24, 0.045], [0.38, 0.012], [0.56, 0.014], [0.66, 0], [0.86, 0], [0.96, 0.012], [1.14, 0.02]],
  nose: [[0.24, 0.1], [0.4, 0.01], [0.6, 0], [0.78, 0.025], [0.95, 0.09]], rump: [[0.24, 0.05], [0.42, 0], [0.7, 0.004], [1.14, 0.01]],
  crown: { bonnet: 0.05, boot: 0.0 },
  cabin: {
    ...cab({ foot: [2.02, 1.66, 1.52, 0.52, -0.95, -2.44, -2.49, -2.51], head: [1.02, 0.86, 0.72, 0.36, -0.95, -2.38, -2.42, -2.44], footX: 0.935, headX: 0.83, tail: 0.05 }),
    roof: [[1.02, 1.88], [0.4, 1.955], [-0.5, 1.97], [-2.44, 1.935]], brow: 0.06, low: 0.06, high: 0.9, bulge: 0.02, panes: [PANES[0], { from: 3.1, to: 3.94 }], dark: [],
  },
  doors: [1.62, 0.5, -0.98], seat: 0.62, eyes: 1.52, bulkhead: 0.16, mirror: { look: C.BLACK, size: [0.12, 0.13] }, handles: { look: C.BLACK, y: 0.17 },
  details(k) {
    lampsOfVan(k);
    const { m, near, plain, patch, spec, o, strip } = k, c = spec.cabin, B = c.sides[1];
    patch(4.05, 4.95, 0.08, 0.84, [0xffffff, P.SIGNED, VAN], { n: 6, k: 3, out: near ? 0.003 : 0.014 }); // the firm's name, on the sliding door
    if (plain) return;
    // The rail of the sliding door, and the gaps of that door and of the pair at the back.
    strip(o.z(-0.98), o.z(-2.3), 1.0, 1.022, C.BLACK, { n: 4, out: 0.006 });
    if (!near) return;
    for (const t of [4, 5 - 0.01]) patch(t - 0.004, t + 0.004, 0, 0.93, C.GAP, { n: 1, k: 6, out: 0.004 });
    patch(4, 4.99, 0.93, 0.936, C.GAP, { n: 6, k: 1, out: 0.004 });
    patch(k.K - 0.012, k.K, 0, 0.95, C.GAP, { n: 1, k: 6, out: 0.004 });
    strip(o.rear(0.005), 1, 0.45, 1.09, C.GAP, { n: 1, k: 3, out: 0.004 });
    patch(B + 1.05, B + 1.09, 0, 0.95, C.GAP, { n: 1, k: 6, out: 0.004 });
    m.box(0, 1.1, spec.bulkhead, 1.62, 1.44, 0.03, C.LINER, { top: 0.9 });
  },
};
const lampsOfVan = everyday({ lamp: { y: 0.95, h: 0.17, in: 0.5, back: 0.5, rise: 0.06 }, mouth: { w: 0.6, y0: 0.4, y1: 0.68 }, low: 0.42, rear: { y: 1.12, h: 0.42, in: 0.8, wrap: 0.13 }, plate: [0.52, 0.62], tall: true });

export const EVERYDAY = { hatch, crossover, van };
/** [colour, how often]: nearly everything that stands along the streets here is black, grey or white, see docs/reference/cars-and-traffic.md. */
const USUAL = [['#e9eaea', 5], ['#15171a', 7], ['#53585e', 5], ['#a4a8ab', 3], ['#23374f', 2], ['#7c1d20', 1], ['#7f8d92', 1], ['#c3b8a4', 1]];
export const EVERYDAY_PAINT = { hatch: USUAL, crossover: USUAL, van: [['#e9eaea', 9], ['#a4a8ab', 2], ['#15171a', 1], ['#53585e', 1], ['#23374f', 1]] };
