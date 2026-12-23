// Cars designed in Gothenburg but built elsewhere, for body.js: see specs.js for how a car is described, and
// docs/gothenburg-cars.md for the sources. Length, width, height, wheelbase published, the rest by eye.
import { BLINK, COLOR as C } from './body.js';
import { cab } from './cab.js';

/** Electric ones: no grille, a dark panel or none between slim lamps, a glass roof, and at the back a line of light. */
function electric({ lampY, lampH = 0.07, lampIn, lampBack, rise = 0.03, blades = false, panel = null, bar = null, posts = null, low = 0.3, clad = false, plateRear }) {
  return (k) => {
    const { o, f, r, strip, patch, spec, near, plain } = k, { sill, axles } = spec, arch = spec.arch ?? spec.tyre + 0.05, B = spec.cabin.sides[1], edge = clad ? 0.04 : 0.01;
    // Black below, all the way round.
    const t0 = o.z(axles[0] + arch + edge), t1 = o.z(axles[1] - arch - edge);
    strip(0, t0, (t) => k.bottom(t * t0), low, C.BLACK, { n: 24, k: 3, out: 0.012 });
    strip(o.z(axles[0] - arch), o.z(axles[1] + arch), sill, sill + (clad ? 0.11 : 0.06), C.BLACK, { n: 8, k: 2, out: 0.01 });
    strip(t1, 1, (t) => k.bottom(t1 + (1 - t1) * t), low + 0.12, C.BLACK, { n: 24, k: 3, out: 0.012 });
    if (clad) k.arches(C.BLACK, 0.035, 0.012);
    strip(0, o.front(0.52), low + 0.02, low + 0.12, C.GLOSS, { n: 6, out: 0.014 });
    if (panel) strip(0, o.front(panel.w), panel.y0, panel.y1, C.GLOSS, { n: 8, k: 2, out: 0.008 });
    // Lamps: a dark housing round the corner with the bar of light in it, or two blades above each other.
    const l0 = o.front(lampIn), l1 = o.z(f - lampBack), at = (s) => l0 + (l1 - l0) * s, up = (s) => rise * s;
    strip(l0, l1, (s) => lampY - lampH + up(s), (s) => lampY + up(s), C.HOUSING, { n: 14, k: 2, out: 0.008 });
    if (blades) {
      strip(at(0.04), at(0.9), (s) => lampY - lampH * 0.42 + up(s), (s) => lampY - lampH * 0.1 + up(s), C.LENS, { n: 10, out: 0.014 });
      strip(at(0.0), at(0.55), (s) => lampY - lampH * 1.75 - 0.03 * s, (s) => lampY - lampH * 1.42 - 0.01 * s, C.LENS, { n: 8, out: 0.012 });
    } else {
      strip(at(0.06), at(0.72), (s) => lampY - lampH * 0.62 + up(s * 0.7), (s) => lampY - lampH * 0.36 + up(s * 0.7), C.LENS, { n: 8, out: 0.014 });
      if (near) strip(at(0.3), at(0.42), lampY - lampH * 0.95 + up(0.35), lampY - lampH * 0.05 + up(0.35), C.LENS, { n: 2, out: 0.013 });
    }
    strip(at(0.78), at(0.95), lampY - lampH * 0.6 + up(0.8), lampY - lampH * 0.25 + up(0.9), BLINK, { n: 3, out: 0.015 });
    // Rear: a line of light across, its ends turned down, or a post of light beside the window and a lamp at the corner.
    if (bar) {
      const a = o.z(r + bar.wrap), end = o.rear(bar.x);
      strip(a, 1, bar.y - 0.045, bar.y + 0.012, C.GLOSS, { n: 18, out: 0.008 });
      strip(a, 1, bar.y - 0.028, bar.y - 0.002, C.RED, { n: 18, out: 0.014 });
      strip(a, end, bar.y - bar.drop, bar.y - 0.02, C.RED, { n: 6, k: 2, out: 0.013 });
      strip(a + (end - a) * 0.3, a + (end - a) * 0.85, bar.y - bar.drop + 0.012, bar.y - bar.drop * 0.62, BLINK, { n: 3, out: 0.018 });
    }
    if (posts) {
      const a = o.z(r + 0.2), b = o.rear(posts.x);
      strip(a, b, posts.y - posts.h, posts.y, C.RED, { n: 8, k: 2, out: 0.012 });
      strip(a + (b - a) * 0.45, b, posts.y - posts.h * 0.62, posts.y - posts.h * 0.34, BLINK, { n: 3, out: 0.018 });
      patch(B + 0.28, B + 0.95, 0.35, 0.93, C.RED, { n: 3, k: 5, out: 0.012 });
    }
    if (!plain) { k.plate(1, low + 0.17); k.plate(-1, plateRear); }
  };
}

const ELECTRIC = { electric: true, roofGlass: true, rails: undefined };

export const designed = ({ xc60, v60, modern }) => {
  /** The boxy small SUV, the one there are most of: 2017 on, 4440 × 1873 × 1652, wheelbase 2702. */
  const xc40 = {
    ...xc60, L: 4.44, W: 1.87, H: 1.65, sill: 0.27, axles: [1.35, -1.352], tyre: 0.36, arch: 0.425, edge: 0.05,
    plan: { f: 2.22, r: -2.22, front: { bow: 0.13, w: 0.87, r: 0.17 }, rear: { bow: 0.09, w: 0.86, r: 0.14 }, taper: 5 },
    top: [[-2.22, 1.12], [-1.8, 1.17], [-1.25, 1.15], [-0.9, 1.095], [0, 1.08], [0.85, 1.07], [1.5, 1.04], [2.1, 0.95], [2.22, 0.9]],
    cabin: {
      ...cab({ foot: [1.08, 0.8, 0.68, -0.32, -1.2, -1.86, -1.98, -2.06], head: [0.26, 0.12, -0.02, -0.38, -1.14, -1.6, -1.72, -1.79], footX: 0.8, headX: 0.63, tail: 0.13 }),
      roof: [[0.26, 1.59], [-0.25, 1.64], [-1, 1.64], [-1.79, 1.575]], brow: 0.05, low: 0.08, high: 0.93,
      panes: [{ from: 0, to: 1.96, n: 8 }, { from: 3.1, to: 3.96 }, { from: 4.04, to: 4.94 }, { from: 7.1, to: 9, n: 6 }], dark: v60.cabin.dark,
    },
    doors: [0.86, -0.34, -1.2], seat: -0.25, eyes: 1.36, rails: C.BLACK,
    details: modern({ lampY: 0.93, lampH: 0.16, grille: 0.42, grilleLow: 0.17, lampIn: 0.47, lampBack: 0.4, rearY: 1.12, rearH: 0.15, rearIn: 0.66, up: 0.93, clad: 0.075, plateRear: 0.9, chrome: false }),
  };

  /** The smallest electric one: 2023 on, 4233 × 1836 × 1550, wheelbase 2650. */
  const ex30 = {
    ...xc60, ...ELECTRIC, L: 4.235, W: 1.835, H: 1.55, sill: 0.25, axles: [1.3, -1.35], tyre: 0.35, arch: 0.41, edge: 0.055, chin: 0.24, skirt: 0.32,
    plan: { f: 2.117, r: -2.117, front: { bow: 0.12, w: 0.86, r: 0.19 }, rear: { bow: 0.1, w: 0.85, r: 0.16 }, taper: 5 },
    top: [[-2.117, 1.03], [-1.7, 1.08], [-1.2, 1.07], [0, 1.03], [0.85, 1.01], [1.5, 0.975], [2.0, 0.89], [2.117, 0.84]],
    section: [[0.25, 0.05], [0.38, 0.018], [0.52, 0.022], [0.72, 0], [0.88, 0.012], [1.0, 0.03], [1.1, 0.05]],
    nose: [[0.25, 0.1], [0.4, 0.01], [0.6, 0], [0.75, 0.012], [0.9, 0.05]], rump: [[0.27, 0.1], [0.45, 0.005], [0.65, 0], [0.9, 0.04], [1.08, 0.06]],
    cabin: {
      ...cab({ foot: [1.18, 0.84, 0.72, -0.28, -1.14, -1.74, -1.86, -1.95], head: [0.24, 0.1, -0.04, -0.36, -1.1, -1.5, -1.62, -1.7], footX: 0.79, headX: 0.61, tail: 0.13 }),
      roof: [[0.24, 1.49], [-0.25, 1.54], [-0.9, 1.54], [-1.7, 1.475]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
    },
    doors: [0.88, -0.3, -1.16], seat: -0.22, eyes: 1.27, handles: { y: 0.13 },
    details: electric({ lampY: 0.83, lampH: 0.13, lampIn: 0.5, lampBack: 0.38, posts: { x: 0.6, y: 0.86, h: 0.16 }, low: 0.33, clad: true, plateRear: 0.76 }),
  };

  /** The five-door hatchback of 2012–2019: 4369 × 1802 × 1445, wheelbase 2647. */
  const v40 = {
    ...v60, L: 4.37, W: 1.8, H: 1.44, axles: [1.27, -1.377], tyre: 0.32,
    plan: { f: 2.185, r: -2.185, front: { bow: 0.2, w: 0.81, r: 0.22 }, rear: { bow: 0.14, w: 0.8, r: 0.19 }, taper: 4 },
    top: [[-2.185, 0.97], [-1.8, 1.02], [-1.2, 1.0], [0, 0.945], [0.85, 0.92], [1.5, 0.87], [2.03, 0.78], [2.185, 0.73]],
    cabin: {
      ...cab({ foot: [1.18, 0.84, 0.72, -0.32, -1.2, -1.76, -1.9, -2.0], head: [0.12, -0.02, -0.16, -0.42, -1.12, -1.42, -1.54, -1.62], footX: 0.78, headX: 0.59, tail: 0.13 }),
      roof: [[0.12, 1.395], [-0.35, 1.435], [-0.9, 1.425], [-1.62, 1.345]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
    },
    doors: [0.88, -0.34, -1.22], seat: -0.26, eyes: 1.12,
    details: modern({ lampY: 0.75, lampH: 0.16, lampIn: 0.48, lampBack: 0.52, grille: 0.4, grilleLow: 0.13, rearY: 0.97, rearH: 0.18, rearIn: 0.62, up: 0.6, plateRear: 0.72 }),
  };

  /** The high saloon with a hatch: 2020 on, 4606 × 1859 × 1479, wheelbase 2735. */
  const liftback = {
    ...v60, ...ELECTRIC, L: 4.605, W: 1.86, H: 1.475, sill: 0.2, axles: [1.41, -1.325], tyre: 0.345, chin: 0.21, skirt: 0.27, edge: 0.05,
    plan: { f: 2.302, r: -2.302, front: { bow: 0.13, w: 0.87, r: 0.17 }, rear: { bow: 0.1, w: 0.86, r: 0.14 }, taper: 5 },
    top: [[-2.302, 1.03], [-2.05, 1.065], [-1.35, 1.045], [0, 0.99], [0.9, 0.965], [1.6, 0.93], [2.15, 0.845], [2.302, 0.8]],
    section: [[0.2, 0.05], [0.33, 0.02], [0.5, 0.02], [0.68, 0], [0.82, 0.012], [0.95, 0.03], [1.06, 0.05]],
    nose: [[0.2, 0.09], [0.34, 0.01], [0.55, 0], [0.7, 0.012], [0.82, 0.04]], rump: [[0.25, 0.1], [0.45, 0.01], [0.7, 0], [0.95, 0.02], [1.05, 0.05]],
    crown: { bonnet: 0.05, boot: 0.015 },
    cabin: {
      ...cab({ foot: [1.14, 0.84, 0.72, -0.32, -1.2, -1.72, -1.88, -2.04], head: [0.16, 0.02, -0.12, -0.42, -1.0, -1.16, -1.22, -1.28], footX: 0.8, headX: 0.6, tail: 0.12 }),
      roof: [[0.16, 1.425], [-0.3, 1.47], [-0.8, 1.455], [-1.28, 1.39]], brow: 0.04, low: 0.09, high: 0.93,
      panes: [{ from: 0, to: 1.96, n: 8 }, { from: 3.1, to: 3.96 }, { from: 4.04, to: 4.94 }, { from: 5.06, to: 5.7 }, { from: 7.1, to: 9, n: 6 }], dark: v60.cabin.dark,
    },
    doors: [0.9, -0.34, -1.2], seat: -0.25, eyes: 1.18,
    details: electric({ lampY: 0.79, lampH: 0.12, lampIn: 0.5, lampBack: 0.42, panel: { w: 0.47, y0: 0.68, y1: 0.79 }, bar: { y: 0.98, x: 0.68, wrap: 0.3, drop: 0.16 }, low: 0.29, plateRear: 0.62 }),
  };

  /** The large low SUV: 2024 on, 4900 × 1968 × 1614, wheelbase 2985. */
  const suv = {
    ...xc60, ...ELECTRIC, L: 4.9, W: 1.965, H: 1.615, sill: 0.25, axles: [1.58, -1.405], tyre: 0.385, arch: 0.445, chin: 0.24, skirt: 0.33,
    plan: { f: 2.45, r: -2.45, front: { bow: 0.15, w: 0.9, r: 0.2 }, rear: { bow: 0.12, w: 0.88, r: 0.17 }, taper: 5 },
    top: [[-2.45, 1.08], [-2.0, 1.13], [-1.35, 1.12], [0, 1.06], [0.95, 1.035], [1.7, 0.99], [2.3, 0.89], [2.45, 0.83]],
    nose: [[0.25, 0.1], [0.4, 0.01], [0.6, 0], [0.75, 0.02], [0.9, 0.08]],
    cabin: {
      ...cab({ foot: [1.32, 0.94, 0.8, -0.34, -1.4, -2.02, -2.16, -2.28], head: [0.26, 0.1, -0.05, -0.42, -1.3, -1.68, -1.8, -1.9], footX: 0.85, headX: 0.63, tail: 0.14 }),
      roof: [[0.26, 1.555], [-0.3, 1.61], [-1, 1.595], [-1.9, 1.5]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
    },
    doors: [1.0, -0.36, -1.4], seat: -0.25, eyes: 1.33, handles: { y: 0.15 },
    details: electric({ lampY: 0.86, lampH: 0.08, lampIn: 0.5, lampBack: 0.42, blades: true, panel: { w: 0.42, y0: 0.72, y1: 0.86 }, bar: { y: 1.03, x: 0.74, wrap: 0.28, drop: 0.13 }, low: 0.34, plateRear: 0.66 }),
  };

  /** The coupé among the SUVs, without a rear window: 2023 on, 4840 × 1994 × 1534, wheelbase 2999. */
  const coupe = {
    ...suv, L: 4.84, W: 1.99, H: 1.535, sill: 0.22, axles: [1.54, -1.459], tyre: 0.38, arch: 0.44, skirt: 0.31,
    plan: { f: 2.42, r: -2.42, front: { bow: 0.16, w: 0.9, r: 0.21 }, rear: { bow: 0.12, w: 0.87, r: 0.18 }, taper: 5 },
    top: [[-2.42, 1.03], [-2.15, 1.07], [-1.45, 1.075], [0, 1.01], [0.95, 0.98], [1.7, 0.93], [2.26, 0.83], [2.42, 0.77]],
    section: [[0.22, 0.05], [0.36, 0.015], [0.5, 0.02], [0.7, 0], [0.86, 0.015], [1.0, 0.035], [1.1, 0.055]],
    cabin: {
      ...cab({ foot: [1.36, 0.96, 0.82, -0.3, -1.36, -1.96, -2.12, -2.24], head: [0.2, 0.04, -0.12, -0.44, -1.22, -1.52, -1.62, -1.7], footX: 0.85, headX: 0.62, tail: 0.14 }),
      roof: [[0.2, 1.48], [-0.35, 1.53], [-1, 1.51], [-1.7, 1.38]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes.slice(0, 4), dark: v60.cabin.dark,
    },
    doors: [1.02, -0.32, -1.36], seat: -0.22, eyes: 1.24,
    details: electric({ lampY: 0.8, lampH: 0.075, lampIn: 0.5, lampBack: 0.46, blades: true, bar: { y: 0.98, x: 0.76, wrap: 0.32, drop: 0.09 }, low: 0.31, plateRear: 0.6 }),
  };
  return { xc40, ex30, v40, liftback, suv, coupe };
};
