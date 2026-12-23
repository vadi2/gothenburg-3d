// Torslanda's cars between the square ones and today's, for body.js: see specs.js for how a car is described, and
// docs/gothenburg-cars.md for the sources. Length, width, height, wheelbase published, the rest by eye.
import { BLINK, COLOR as C } from './body.js';
import { cab } from './cab.js';

/** Lamps in a clear housing round the corner, a small upright grille, and at the back tall lamps up to the roof. */
function rounded({ lampY, lampH, lampIn, lampBack, lenses, blink, grille, grilleH, mesh = false, split, low, clad = 0, moulding, tail, plates: [pf, pr] }) {
  return (k) => {
    const { o, f, r, strip, patch, spec, near, plain, bar } = k, { axles, sill } = spec, arch = spec.arch ?? spec.tyre + 0.05, B = spec.cabin.sides[1];
    const c0 = o.z(axles[0] + arch + clad), c1 = o.z(axles[1] - arch - clad);
    // The lower half of the bumpers and the sills, black.
    strip(0, c0, (s) => k.bottom(s * c0), low, C.BLACK, { n: 24, k: 3, out: 0.012 });
    strip(c1, 1, (s) => k.bottom(c1 + (1 - c1) * s), low, C.BLACK, { n: 24, k: 3, out: 0.012 });
    strip(o.z(axles[0] - arch), o.z(axles[1] + arch), sill, sill + (clad ? 0.1 : 0.05), C.BLACK, { n: 8, k: 2, out: 0.008 });
    if (clad) k.arches(C.BLACK, clad, 0.012); else if (!plain) k.arches(C.PAINT, 0.02, 0.008);
    strip(0, o.front(0.5), low - 0.08, low - 0.015, C.GAP, { n: 6, out: 0.016 });
    if (near) k.round(0.62, low - 0.05, 0.036, C.WHITE, { out: 0.026, dome: 0.1, ring: C.BLACK, w: 0.012 }); // fog lamps
    if (!plain) strip(o.z(r + 0.32), 1, split, split + 0.007, C.GAP, { n: 14, out: 0.003 });
    // Bumper strip and the moulding along the doors.
    if (moulding) {
      for (const [a, b] of [[0, c0], [c1, 1]]) bar(a, b, moulding.y, moulding.y + moulding.h, 0.022, C.BLACK, { n: plain ? 6 : 26 });
      if (!plain) strip(o.z(axles[0] - arch - 0.02), o.z(axles[1] + arch + 0.02), moulding.y, moulding.y + moulding.h, C.BLACK, { n: 8, out: 0.013 });
    }
    // Grille in a bright frame.
    const g1 = lampY + 0.01, g0 = g1 - grilleH, tg = o.front(grille);
    strip(0, tg, g0, g1, C.GAP, { n: 5, k: 2, out: 0.01 });
    if (near) {
      for (let y = g0 + 0.03; y < g1 - 0.02; y += mesh ? 0.034 : 0.028) strip(0, o.front(grille - 0.014), y, y + 0.008, C.HOUSING, { n: 4, out: 0.017 });
      if (mesh) for (let x = 0.02; x < grille - 0.02; x += 0.045) strip(o.front(x), o.front(x + 0.009), g0 + 0.015, g1 - 0.015, C.HOUSING, { n: 1, out: 0.018 });
    }
    if (!plain) {
      for (const y of [g0 - 0.004, g1 - 0.014]) strip(0, tg, y, y + 0.018, C.CHROME, { n: 5, out: 0.024 });
      strip(o.front(grille - 0.018), tg, g0, g1, C.CHROME, { n: 1, k: 2, out: 0.024 });
    }
    // Headlamps.
    const l0 = o.front(lampIn), l1 = o.z(f - lampBack), at = (s) => l0 + (l1 - l0) * s, lo = (s) => lampY - lampH + 0.05 * s * s, hi = (s) => lampY + 0.025 * s;
    strip(l0, l1, lo, hi, near ? C.HOUSING : C.LENS, { n: 12, k: 2, out: 0.008 });
    if (near) for (const [a, b, m] of lenses) strip(at(a), at(b), (q) => lo(a) + m + 0.35 * m * (2 * q - 1) ** 4, (q) => hi(a) - m - 0.35 * m * (2 * q - 1) ** 4, C.LENS, { n: 10, k: 2, out: 0.013 });
    strip(at(blink), at(0.97), (s) => lo(blink + (0.97 - blink) * s) + 0.014, (s) => hi(blink + (0.97 - blink) * s) - 0.014, BLINK, { n: 6, k: 4, out: 0.018 });
    // Rear lamps: on the corner, and on beside the window.
    const r0 = o.z(r + tail.wrap), r1 = o.rear(tail.x), h = tail.y1 - tail.y0;
    strip(r0, r1, tail.y0, tail.y1, C.RED, { n: 12, k: 5, out: 0.014 });
    strip(r0 + (r1 - r0) * 0.45, r1, tail.y0 + h * 0.38, tail.y0 + h * 0.58, BLINK, { n: 4, k: 2, out: 0.022 });
    if (!plain) strip(r0 + (r1 - r0) * 0.45, r1, tail.y0 + h * 0.1, tail.y0 + h * 0.3, C.WHITE, { n: 4, k: 2, out: 0.022 });
    patch(B + 0.24, B + 0.98, 0, tail.up, C.RED, { n: 3, k: 5, out: 0.012 });
    k.plate(1, pf); k.plate(-1, pr);
    if (!plain && spec.frames) for (const p of spec.cabin.panes.slice(1, -1)) k.trim(p, spec.frames);
    if (spec.rails && !plain) {
      const [x, z] = spec.cabin.head[3], z0 = z - 0.25, z1 = spec.cabin.head[B][1] + 0.1, n = near ? 8 : 2, X = x - 0.05;
      const p = (i) => { const q = z0 + (z1 - z0) * (i / n); return [k.roofAt(X, q) + (i === 0 || i === n ? 0 : 0.035), q]; };
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) k.m.bar([s * X, ...p(i)], [s * X, ...p(i + 1)], 0.014, spec.rails, near ? 6 : 3);
    }
  };
}

/** The square estate with its edges rounded off, 1993–1997: 4710 × 1760 × 1415 (1445 with rails), wheelbase 2664. */
const e850 = {
  L: 4.71, W: 1.76, H: 1.43, sill: 0.22, axles: [1.42, -1.244], tyre: 0.31, arch: 0.365, edge: 0.05, chin: 0.22, skirt: 0.27, bonnetGap: 0.06,
  plan: { f: 2.335, r: -2.335, front: { bow: 0.12, w: 0.82, r: 0.14 }, rear: { bow: 0.05, w: 0.84, r: 0.08 }, taper: 3 },
  top: [[-2.335, 0.92], [-1.3, 0.935], [0, 0.92], [0.9, 0.9], [1.6, 0.855], [2.2, 0.765], [2.335, 0.73]],
  section: [[0.22, 0.05], [0.4, 0.012], [0.55, 0], [0.74, 0.006], [0.84, 0.022], [0.94, 0.05]],
  nose: [[0.22, 0.09], [0.34, 0.015], [0.5, 0], [0.58, 0.035], [0.74, 0.06]], rump: [[0.27, 0.07], [0.42, 0.005], [0.52, 0], [0.6, 0.045], [0.9, 0.055]],
  crown: { bonnet: 0.045, boot: 0.005 },
  cabin: {
    ...cab({ foot: [1.14, 0.9, 0.79, -0.3, -1.17, -2.12, -2.22, -2.27], head: [0.24, 0.1, -0.02, -0.34, -1.12, -1.98, -2.07, -2.1], footX: 0.79, headX: 0.63, tail: 0.09 }),
    roof: [[0.24, 1.36], [-0.25, 1.405], [-1, 1.41], [-2.1, 1.38]], brow: 0.045, low: 0.08, high: 0.91,
    panes: [{ from: 0, to: 1.97, n: 8 }, { from: 3.08, to: 3.96 }, { from: 4.05, to: 4.94 }, { from: 5.07, to: 5.92 }, { from: 7.08, to: 9, n: 6 }], dark: [],
  },
  doors: [0.92, -0.32, -1.16], seat: -0.25, eyes: 1.1, rails: C.BLACK, frames: C.BLACK, handles: { look: C.BLACK, y: 0.11 },
  details: rounded({ lampY: 0.725, lampH: 0.135, lampIn: 0.33, lampBack: 0.3, lenses: [[0.04, 0.6, 0.016]], blink: 0.68, grille: 0.27, grilleH: 0.13, split: 0.56, low: 0.33, moulding: { y: 0.475, h: 0.045 },
    tail: { wrap: 0.12, x: 0.68, y0: 0.6, y1: 0.9, up: 0.93 }, plates: [0.41, 0.72] }),
};

/** The first large SUV, 2002–2014: 4807 × 1909 × 1784, wheelbase 2857. Broad shoulders all the way into the rear lamps. */
const oldXc90 = {
  L: 4.8, W: 1.905, H: 1.78, sill: 0.3, axles: [1.47, -1.387], tyre: 0.365, arch: 0.43, edge: 0.09, chin: 0.3, skirt: 0.36, bonnetGap: 0.1,
  plan: { f: 2.4, r: -2.4, front: { bow: 0.2, w: 0.84, r: 0.22 }, rear: { bow: 0.1, w: 0.87, r: 0.16 }, taper: 4 },
  top: [[-2.4, 1.08], [-1.9, 1.13], [-1.2, 1.135], [0, 1.11], [0.9, 1.085], [1.6, 1.03], [2.2, 0.93], [2.4, 0.86]],
  section: [[0.3, 0.05], [0.44, 0.012], [0.6, 0.012], [0.8, 0.01], [0.94, 0], [1.03, 0.015], [1.13, 0.07]],
  nose: [[0.3, 0.13], [0.44, 0.015], [0.6, 0], [0.72, 0.03], [0.9, 0.09]], rump: [[0.3, 0.13], [0.48, 0.01], [0.64, 0], [0.74, 0.04], [1.08, 0.07]],
  crown: { bonnet: 0.075, boot: 0.01 },
  cabin: {
    ...cab({ foot: [1.22, 0.92, 0.8, -0.3, -1.28, -2.08, -2.22, -2.29], head: [0.34, 0.18, 0.05, -0.34, -1.24, -1.9, -2.02, -2.08], footX: 0.8, headX: 0.655, tail: 0.12 }),
    roof: [[0.34, 1.68], [-0.25, 1.74], [-1.1, 1.75], [-2.08, 1.69]], brow: 0.05, low: 0.09, high: 0.92,
    panes: [{ from: 0, to: 1.96, n: 8 }, { from: 3.08, to: 3.96 }, { from: 4.04, to: 4.94 }, { from: 5.06, to: 5.9 }, { from: 7.1, to: 9, n: 6 }], dark: [[3.9, 4.1], [4.9, 5.1]],
  },
  doors: [0.98, -0.32, -1.25], seat: -0.2, eyes: 1.42, rails: C.CHROME,
  details: rounded({ lampY: 0.9, lampH: 0.19, lampIn: 0.42, lampBack: 0.42, lenses: [[0.05, 0.27, 0.036], [0.31, 0.56, 0.03]], blink: 0.8, grille: 0.34, grilleH: 0.22, mesh: true, split: 0.68, low: 0.5, clad: 0.05,
    tail: { wrap: 0.32, x: 0.72, y0: 0.78, y1: 1.06, up: 0.55 }, plates: [0.55, 0.9] }),
};

export const nineties = { e850, oldXc90 };
/** Paint: [colour, how often], by eye. */
export const PAINT = {
  e850: [['#17191b', 3], ['#23395c', 3], ['#7c1a1c', 2], ['#1f4038', 2], ['#8d9296', 2], ['#e4e4e0', 2]],
  oldXc90: [['#17191b', 5], ['#a4a8ab', 4], ['#5d6268', 3], ['#27405e', 2], ['#e9eaea', 2], ['#b3a995', 1], ['#5c1f24', 1]],
};
