// Cars built in Gothenburg, for body.js. Which were built here, when, and the sources: docs/gothenburg-cars.md.
// Length, width, height, wheelbase and wheel size are the published ones; the rest was read off photographs.
// By the project's rules there are no badges, no names and no slanted bar across the grille.
import { BLINK, COLOR as C, pressed } from './body.js';
import { cab } from './cab.js';
import { classics, PAINT } from './classics.js';
import { designed } from './designed.js';
import { lorry, tractor } from './lorry.js';
import { nineties, PAINT as NINETIES } from './nineties.js';
import { taxi } from './taxi.js';
import { tourer } from './tourer.js';
import { trailer, trailerAlone } from './trailer.js';

const PLATE_Y = 0.46;

/** The front and rear most modern ones share: slim lamps with a bar of light, an upright grille, lamps up the rear pillars. */
function modern({ grille = 0.42, lampY, lampH = 0.15, lampIn = 0.5, lampBack = 0.46, grilleLow = 0.2, rearIn = 0.42, rearY, rearH = 0.13, up = 0.75, clad = 0, plateRear = 0.78, chrome = true }) {
  return (k) => {
    const { o, f, r, patch, spec, near, plain, K } = k, strip = (t0, t1, lo, hi, look, { out = 0.006, ...more } = {}) => k.strip(t0, t1, lo, hi, look, { ...more, out: near ? out : out + 0.012 }), // further out from afar, or the coarse wall comes through
      { sill, axles } = spec, arch = spec.arch ?? spec.tyre + 0.05, B = spec.cabin.sides[1];
    // Black below, all the way round between the wheels.
    const low = sill + 0.07 + clad, dark = clad ? C.BLACK : C.GAP;
    strip(0, o.z(axles[0] + arch + clad), sill, low + 0.02, C.BLACK, { n: 24, k: 3, out: 0.012 });
    strip(o.z(axles[0] - arch), o.z(axles[1] + arch), sill, low - (clad ? 0 : 0.03), dark, { n: 28, k: 4, out: near ? 0.009 : 0.02 });
    strip(o.z(axles[1] - arch - clad), 1, sill, low + 0.08, C.BLACK, { n: 24, k: 3, out: 0.012 });
    if (clad) k.arches(C.BLACK, clad * 0.75, 0.012);
    // Air intake in the bumper, with a darker opening at each side.
    strip(0, o.front(0.5), low + 0.035, low + 0.16, C.NET, { n: 6, out: 0.014 });
    strip(o.front(0.62), o.front(spec.plan.front.w - 0.02), (s) => low + 0.04 + 0.03 * s, (s) => low + 0.09 + 0.11 * s, C.NET, { n: 5, out: 0.014 });
    // Grille: upright bars in a thin frame, its lower corners cut round.
    const g1 = lampY - 0.005, g0 = lampY - lampH - grilleLow + 0.1, tg = o.front(grille), round = 0.075, bends = near ? 6 : 1;
    const foot = (s) => { const u = Math.max(0, s * grille - grille + round) / round; return g0 + round * (1 - Math.sqrt(Math.max(0, 1 - u * u))); }; // its lower edge, s = 0..1 from the middle
    const inner = [0, ...Array.from({ length: bends + 1 }, (_, i) => grille - round * (1 - i / bends))]; // finer in the corner
    for (let i = 0; i < inner.length - 1; i++) {
      const [x0, x1] = [inner[i], inner[i + 1]], low1 = (s) => foot((x0 + (x1 - x0) * s) / grille), t0 = o.front(x0), t1 = o.front(x1), n = i ? 1 : 6;
      strip(t0, t1, low1, g1, C.GAP, { n, k: 2, out: 0.01 });
      if (!plain && chrome) strip(t0, t1, (s) => low1(s) - 0.005, (s) => low1(s) + 0.007, C.CHROME, { n, out: 0.022 });
    }
    if (near) for (let x = 0.03; x < grille - 0.02; x += 0.044) strip(o.front(x), o.front(x + 0.009), foot((x + 0.009) / grille) + 0.012, g1 - 0.012, C.GLOSS, { n: 1, k: 2, out: 0.02 });
    if (!plain && chrome) {
      strip(0, tg, g1 - 0.008, g1 + 0.004, C.CHROME, { n: 6, out: 0.022 });
      strip(o.front(grille - 0.01), tg, g0 + round, g1, C.CHROME, { n: 1, k: 2, out: 0.022 });
    }
    // Headlamps, wrapping round the corner; in them two lenses and a bar of light.
    const l0 = o.front(lampIn), l1 = o.z(f - lampBack), at = (s) => l0 + (l1 - l0) * s, rise = 0.045;
    strip(l0, l1, (s) => lampY - lampH + rise * s + 0.03 * s * s + lampH * (0.32 * Math.max(0, s - 0.62) / 0.38 + 0.3 * Math.max(0, 1 - s / 0.09) ** 2), (s) => lampY + rise * s - 0.02 * Math.max(0, (s - 0.86) / 0.14) ** 2, C.HOUSING, { n: near ? 24 : 14, k: 3, out: 0.008 });
    strip(at(0.05), at(0.7), (s) => lampY - lampH * 0.6 + rise * s * 0.7, (s) => lampY - lampH * 0.4 + rise * s * 0.7, C.LENS, { n: 8, out: 0.014 });
    if (near) for (const [a, b] of [[0.12, 0.28], [0.42, 0.58]]) strip(at(a), at(b), lampY - lampH * 0.88 + rise * a, lampY - lampH * 0.62 + rise * a, C.LENS, { n: 2, out: 0.012 });
    strip(at(0.76), at(0.94), lampY - lampH * 0.42 + rise * 0.7, lampY - lampH * 0.34 + rise * 0.8, BLINK, { n: 3, out: 0.014 });
    // Rear lamps: on the wall, and up beside the rear window.
    const r0 = o.z(r + 0.34), r1 = o.rear(rearIn);
    strip(r0, r1, (s) => rearY - rearH * (1 - 0.25 * s), rearY, C.RED, { n: 12, k: 2, out: 0.012 });
    strip(r0 + (r1 - r0) * 0.5, r0 + (r1 - r0) * 0.8, rearY - rearH * 0.62, rearY - rearH * 0.36, BLINK, { n: 3, out: 0.018 });
    if (up) patch(B + 0.28, B + 0.98, 0, up, C.RED, { n: 3, k: 5, out: 0.012 });
    if (!plain) {
      strip(o.z(r + 0.3), 1, 0.5, 0.506, C.GAP, { n: 14, out: 0.003 });
      strip(o.rear(0.62), o.rear(0.42), low + 0.02, low + 0.06, C.CHROME, { n: 2, out: 0.012 });
      k.plate(1, PLATE_Y - 0.06, null, near ? 0.008 : 0.024); k.plate(-1, plateRear);
    }
    if (spec.rails && !plain) {
      const [x, z] = spec.cabin.head[3], z0 = z - 0.28, z1 = spec.cabin.head[B][1] + 0.12, n = near ? 8 : 2, X = x - 0.045;
      const at = (i) => { const q = z0 + (z1 - z0) * (i / n); return [X, k.roofAt(X, q) + (i === 0 || i === n ? 0 : 0.028), q]; };
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) k.m.bar([s * at(i)[0], ...at(i).slice(1)], [s * at(i + 1)[0], ...at(i + 1).slice(1)], 0.013, spec.rails, near ? 6 : 3);
    }
    // Black seals round the glass; below it, clear of the shoulder, a thin bright line.
    if (near) for (const p of spec.cabin.panes.slice(1, -1)) {
      const low = spec.cabin.low ?? 0.08, bright = chrome ? 0.018 : 0;
      k.trim(p, C.BLACK, 0.014, 0.005);
      patch(p.from - 0.03, p.to + 0.03, low + bright, low + bright + 0.028, C.BLACK, { n: 8, k: 1, out: 0.007 });
      if (chrome) patch(p.from - 0.03, p.to + 0.03, low - 0.012, low + bright, C.CHROME, { n: 8, k: 1, out: 0.009 });
    }
  };
}

/** The estate that is everywhere in the city: 2018 on, 4761 × 1850 × 1427 (1433), wheelbase 2872. */
const v60 = {
  L: 4.76, W: 1.85, H: 1.43, sill: 0.19, axles: [1.51, -1.362], tyre: 0.335, edge: 0.06, chin: 0.21, skirt: 0.25,
  plan: { f: 2.38, r: -2.38, front: { bow: 0.17, w: 0.84, r: 0.2 }, rear: { bow: 0.12, w: 0.84, r: 0.16 }, taper: 4 },
  top: [[-2.38, 0.93], [-2.0, 0.985], [-1.36, 0.985], [0, 0.955], [0.9, 0.93], [1.6, 0.89], [2.2, 0.81], [2.38, 0.765]],
  section: [[0.19, 0.06], [0.3, 0.02], [0.45, 0.018], [0.62, 0.0], [0.75, 0.012], [0.86, 0.022], [1, 0.05]],
  nose: [[0.19, 0.1], [0.32, 0.01], [0.5, 0.0], [0.62, 0.03], [0.76, 0.07]], rump: [[0.19, 0.1], [0.4, 0.01], [0.6, 0], [0.8, 0.05], [0.95, 0.06]],
  crown: { bonnet: 0.055, boot: 0.01 },
  cabin: {
    ...cab({ foot: [1.18, 0.86, 0.74, -0.32, -1.36, -2.06, -2.2, -2.3], head: [0.16, 0.02, -0.12, -0.42, -1.3, -1.72, -1.84, -1.92], footX: 0.8, headX: 0.6, tail: 0.1 }),
    roof: [[0.16, 1.385], [-0.3, 1.43], [-0.9, 1.425], [-1.92, 1.36]], brow: 0.04, low: 0.09, high: 0.93,
    panes: [{ from: 0, to: 1.96, n: 8 }, { from: 3.1, to: 3.96 }, { from: 4.04, to: 4.94 }, { from: 5.06, to: 5.86 }, { from: 7.1, to: 9, n: 6 }], dark: [[3.9, 4.1], [4.9, 5.1]],
  },
  doors: [0.92, -0.33, -1.3], seat: -0.25, eyes: 1.12,
  details: modern({ lampY: 0.75, lampH: 0.15, grille: 0.46, grilleLow: 0.16, rearY: 0.92, rearH: 0.13, rearIn: 0.5, plateRear: 0.76 }),
};

/** The large estate: 2016–2025, 4936 × 1890 × 1475, wheelbase 2941. */
const v90 = {
  ...v60, L: 4.94, W: 1.89, H: 1.475, axles: [1.59, -1.351], tyre: 0.345,
  plan: { f: 2.47, r: -2.47, front: { bow: 0.16, w: 0.86, r: 0.19 }, rear: { bow: 0.13, w: 0.85, r: 0.17 }, taper: 4 },
  top: [[-2.47, 0.96], [-2.1, 1.0], [-1.35, 1.0], [0, 0.975], [0.95, 0.95], [1.7, 0.91], [2.3, 0.83], [2.47, 0.785]],
  cabin: {
    ...cab({ foot: [1.18, 0.86, 0.74, -0.36, -1.42, -2.12, -2.28, -2.38], head: [0.14, 0, -0.14, -0.46, -1.36, -1.72, -1.8, -1.86], footX: 0.82, headX: 0.62, tail: 0.1 }),
    roof: [[0.14, 1.42], [-0.35, 1.475], [-1, 1.468], [-1.86, 1.41]], brow: 0.04, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
  },
  doors: [0.94, -0.37, -1.36], seat: -0.28, eyes: 1.15, rails: C.CHROME,
  details: modern({ lampY: 0.77, lampH: 0.145, grille: 0.48, grilleLow: 0.17, rearY: 0.95, rearH: 0.13, rearIn: 0.55, plateRear: 0.78 }),
};

/** The upright family estate of 2007–2016: 4823 × 1861 × 1547 with rails, wheelbase 2816. */
const v70 = {
  ...v60, L: 4.82, W: 1.86, H: 1.52, axles: [1.47, -1.346], tyre: 0.33,
  plan: { f: 2.41, r: -2.41, front: { bow: 0.26, w: 0.8, r: 0.24 }, rear: { bow: 0.1, w: 0.86, r: 0.14 }, taper: 3 },
  top: [[-2.41, 0.98], [-1.9, 1.01], [0, 0.98], [0.9, 0.95], [1.6, 0.87], [2.2, 0.76], [2.41, 0.7]],
  section: [[0.19, 0.06], [0.32, 0.02], [0.5, 0.004], [0.66, 0], [0.8, 0.02], [0.9, 0.05], [1.02, 0.03]],
  cabin: {
    ...cab({ foot: [1.22, 0.88, 0.76, -0.3, -1.3, -2.14, -2.28, -2.34], head: [0.2, 0.05, -0.09, -0.4, -1.28, -1.98, -2.08, -2.12], footX: 0.8, headX: 0.63, tail: 0.13 }),
    roof: [[0.2, 1.46], [-0.4, 1.51], [-1.2, 1.51], [-2.12, 1.465]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
  },
  doors: [0.92, -0.31, -1.26], seat: -0.22, eyes: 1.18, rails: C.BLACK,
  details: modern({ lampY: 0.75, lampH: 0.17, lampIn: 0.46, lampBack: 0.5, grille: 0.36, grilleLow: 0.12, rearY: 0.98, rearH: 0.2, rearIn: 0.72, up: 0.93, plateRear: 0.74 }),
};

/** The mid-size SUV, second generation: 2017 on, 4688 × 1902 × 1658, wheelbase 2865. The first was built elsewhere. */
const xc60 = {
  L: 4.69, W: 1.9, H: 1.655, sill: 0.27, axles: [1.47, -1.395], tyre: 0.365, arch: 0.43, edge: 0.065, chin: 0.27, skirt: 0.34,
  plan: { f: 2.345, r: -2.345, front: { bow: 0.16, w: 0.87, r: 0.2 }, rear: { bow: 0.12, w: 0.86, r: 0.17 }, taper: 4 },
  top: [[-2.345, 1.06], [-1.9, 1.115], [-1.35, 1.12], [0, 1.085], [0.9, 1.06], [1.6, 1.02], [2.2, 0.92], [2.345, 0.86]],
  section: [[0.27, 0.05], [0.4, 0.015], [0.55, 0.012], [0.75, 0], [0.9, 0.015], [1.02, 0.03], [1.12, 0.05]],
  nose: [[0.27, 0.12], [0.42, 0.01], [0.6, 0], [0.76, 0.02], [0.92, 0.07]], rump: [[0.27, 0.12], [0.5, 0.01], [0.7, 0], [0.95, 0.05], [1.1, 0.08]],
  crown: { bonnet: 0.06, boot: 0.01 },
  cabin: {
    ...cab({ foot: [1.14, 0.84, 0.72, -0.34, -1.32, -1.94, -2.06, -2.16], head: [0.2, 0.06, -0.08, -0.4, -1.26, -1.62, -1.75, -1.84], footX: 0.82, headX: 0.62, tail: 0.13 }),
    roof: [[0.2, 1.585], [-0.3, 1.64], [-0.9, 1.645], [-1.84, 1.565]], brow: 0.045, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
  },
  doors: [0.9, -0.35, -1.27], seat: -0.25, eyes: 1.36, rails: C.CHROME,
  details: modern({ lampY: 0.9, lampH: 0.155, grille: 0.47, grilleLow: 0.2, rearY: 1.06, rearH: 0.13, rearIn: 0.52, up: 0.93, clad: 0.07, plateRear: 0.86 }),
};

/** The large SUV, second generation: 2014 on, 4950 × 1923 × 1776, wheelbase 2984. */
const xc90 = {
  ...xc60, L: 4.95, W: 1.92, H: 1.775, sill: 0.28, axles: [1.6, -1.384], tyre: 0.38, arch: 0.445,
  plan: { f: 2.475, r: -2.475, front: { bow: 0.14, w: 0.885, r: 0.19 }, rear: { bow: 0.1, w: 0.88, r: 0.16 }, taper: 5 },
  top: [[-2.475, 1.1], [-2, 1.14], [-1.35, 1.135], [0, 1.115], [0.95, 1.1], [1.7, 1.07], [2.32, 0.98], [2.475, 0.92]],
  cabin: {
    ...cab({ foot: [1.2, 0.9, 0.78, -0.32, -1.36, -2.12, -2.25, -2.33], head: [0.32, 0.17, 0.03, -0.38, -1.34, -1.94, -2.05, -2.12], footX: 0.84, headX: 0.66, tail: 0.13 }),
    roof: [[0.32, 1.7], [-0.25, 1.755], [-1.1, 1.76], [-2.12, 1.69]], brow: 0.05, low: 0.09, high: 0.93, panes: v60.cabin.panes, dark: v60.cabin.dark,
  },
  doors: [0.98, -0.33, -1.3], seat: -0.22, eyes: 1.45,
  details: modern({ lampY: 0.96, lampH: 0.16, grille: 0.49, grilleLow: 0.22, rearY: 1.1, rearH: 0.16, rearIn: 0.7, up: 0.95, clad: 0.075, plateRear: 0.9 }),
};

// ---------------------------------------------------------------------------------------------------------------- 1974–1993

/** Lamps, grille and bumpers of the square ones. */
function square({ lampY, lampH, lampIn, lampOut, grille, bumper: [b0, b1], reach, back, rear: [y0, y1], rearIn, moulding, slats = 'across' }) {
  return (k) => {
    const { o, f, r, strip, near, plain, spec, bar } = k, { axles } = spec, arch = spec.arch ?? spec.tyre + 0.05;
    // Front: a black panel with the lamps and the grille in it.
    const lo = lampY - lampH;
    strip(0, o.front(lampIn - 0.02), lo, lampY, C.GAP, { n: 6, k: 2, out: 0.004 });
    if (near) {
      if (slats === 'across') for (let y = lo + 0.03; y < lampY - 0.02; y += 0.026) strip(0, o.front(grille - 0.01), y, y + 0.009, C.HOUSING, { n: 5, out: 0.013 });
      else for (let x = 0.02; x < grille - 0.01; x += 0.034) strip(o.front(x), o.front(x + 0.012), lo + 0.02, lampY - 0.02, C.CHROME, { n: 1, out: 0.013 });
    }
    if (!plain) {
      for (const y of [lo, lampY - 0.016]) strip(0, o.front(grille), y, y + 0.018, C.CHROME, { n: 5, out: 0.02 });
      strip(o.front(grille - 0.018), o.front(grille), lo, lampY, C.CHROME, { n: 1, k: 2, out: 0.02 });
      strip(o.front(lampIn - 0.012), o.front(lampOut + 0.012), lo - 0.008, lampY + 0.008, C.CHROME, { n: 3, out: 0.006 });
    }
    strip(o.front(lampIn), o.front(lampOut), lo + 0.006, lampY - 0.006, C.LENS, { n: 5, k: 2, out: 0.014 });
    strip(o.front(lampOut + 0.02), o.z(f - back), lo, lampY - 0.004, BLINK, { n: 6, k: 2, out: 0.012 });
    // Rear: tall lamps at the corners, red outside, with white and amber.
    const r0 = o.z(r + 0.1), r1 = o.rear(rearIn), mid = (y0 + y1) / 2;
    strip(r0, r1, y0, y1, C.RED, { n: 8, k: 2, out: 0.012 });
    strip(o.rear(rearIn + 0.13), r1, y0 + 0.01, mid - 0.01, C.WHITE, { n: 2, out: 0.017 });
    strip(o.rear(rearIn + 0.13), r1, mid, y1 - 0.02, BLINK, { n: 2, out: 0.017 });
    // Bumpers: black, with a bright line along the middle.
    const c0 = o.z(axles[0] + arch + 0.02), c1 = o.z(axles[1] - arch - 0.02), h = b1 - b0;
    for (const [a, b] of [[0, c0], [c1, 1]]) {
      bar(a, b, b0, b1, reach, C.BLACK, { n: 26 });
      if (!plain) bar(a, b, b0 + h * 0.68, b0 + h * 0.8, reach + 0.006, C.CHROME, { n: 26, back: reach - 0.01, round: 0 });
    }
    for (const [a, b] of [[0, c0], [c1, 1]]) strip(a, b, (q) => k.bottom(a + (b - a) * q), b0 + 0.02, C.BLACK, { n: 20, k: 2, out: 0.02 });
    if (moulding && !plain) for (const [a, b] of [[axles[0] - arch - 0.02, axles[1] + arch + 0.02], ...(moulding.all ? [[f - 0.3, axles[0] + arch + 0.02], [axles[1] - arch - 0.02, r + 0.12]] : [])])
      strip(o.z(a), o.z(b), moulding.y, moulding.y + moulding.h, C.BLACK, { n: 8, out: 0.013 });
    k.plate(1, (b0 + b1) / 2, f + reach - 0.004); k.plate(-1, (y0 + y1) / 2);
    if (!plain) { k.arches(C.PAINT, 0.022, 0.008); for (const p of spec.cabin.panes) k.trim(p, spec.frames ?? C.BLACK); }
  };
}

/** The saloon that ran for nineteen years, here as in the eighties: 4790 × 1710 × 1430, wheelbase 2650. */
const s240 = {
  L: 4.79, W: 1.71, H: 1.43, sill: 0.25, axles: [1.45, -1.2], tyre: 0.315, arch: 0.375, edge: 0.035, wheel: 'steel', chin: 0.27, skirt: 0.33, bonnetGap: 0.05,
  plan: { f: 2.3, r: -2.3, front: { bow: 0.05, w: 0.82, r: 0.07 }, rear: { bow: 0.05, w: 0.81, r: 0.08 }, taper: 3 },
  top: [[-2.3, 0.9], [-2.0, 0.925], [-1.2, 0.94], [0, 0.935], [0.9, 0.93], [1.6, 0.905], [2.3, 0.84]],
  section: [[0.25, 0.05], [0.4, 0.015], [0.55, 0.0], [0.72, 0.004], [0.78, 0.014], [0.95, 0.05]],
  nose: [[0.27, 0.06], [0.5, 0], [0.85, 0.02]], rump: [[0.33, 0.05], [0.55, 0], [0.92, 0.03]],
  crown: { bonnet: 0.045, boot: 0.035 },
  cabin: {
    ...cab({ foot: [1.0, 0.89, 0.82, -0.3, -1.1, -1.52, -1.62, -1.7], head: [0.27, 0.19, 0.13, -0.32, -0.95, -1.14, -1.23, -1.28], footX: 0.765, headX: 0.62, glass: 0.05, tail: 0.07 }),
    roof: [[0.27, 1.39], [-0.2, 1.43], [-0.8, 1.428], [-1.28, 1.385]], brow: 0.04, low: 0.08, high: 0.9, bulge: 0.018,
    panes: [{ from: 0, to: 1.97, n: 8 }, { from: 3.06, to: 3.96 }, { from: 4.05, to: 4.94 }, { from: 5.12, to: 5.8 }, { from: 7.1, to: 9, n: 6 }], dark: [],
  },
  doors: [0.86, -0.3, -1.08], seat: -0.25, eyes: 1.12, parcel: -1.45, mirror: { look: C.BLACK, size: [0.1, 0.058] }, handles: { look: C.BLACK, y: 0.11 },
  details: square({ lampY: 0.79, lampH: 0.17, lampIn: 0.42, lampOut: 0.68, grille: 0.36, bumper: [0.41, 0.56], reach: 0.09, back: 0.14, rear: [0.6, 0.83], rearIn: 0.46, moulding: { y: 0.56, h: 0.035 } }),
};

const estateOf = (s) => ({
  ...s, parcel: undefined, top: s.top.map(([z, y]) => [z, z < -1.5 ? 0.94 : y]), crown: { bonnet: 0.045, boot: 0.005 },
});
/** Its estate, as long as the saloon and 1460 high. */
const e240 = {
  ...estateOf(s240), H: 1.455,
  cabin: {
    ...s240.cabin, ...cab({ foot: [1.0, 0.89, 0.82, -0.3, -1.1, -2.1, -2.2, -2.24], head: [0.27, 0.19, 0.13, -0.32, -1.06, -1.86, -1.95, -1.98], footX: 0.765, headX: 0.62, glass: 0.05, tail: 0.07 }),
    roof: [[0.27, 1.39], [-0.2, 1.435], [-1, 1.45], [-1.98, 1.42]], panes: [...s240.cabin.panes.slice(0, 2), { from: 4.05, to: 4.93 }, { from: 5.07, to: 5.93 }, { from: 7.05, to: 9, n: 6 }],
  },
  details: square({ lampY: 0.79, lampH: 0.17, lampIn: 0.42, lampOut: 0.68, grille: 0.36, bumper: [0.41, 0.56], reach: 0.09, back: 0.14, rear: [0.6, 0.86], rearIn: 0.66, moulding: { y: 0.56, h: 0.035 } }),
};

/** The square estate of 1985–1992: 4790 × 1760 × 1435, wheelbase 2770. */
const e740 = {
  ...e240, L: 4.79, W: 1.76, H: 1.435, axles: [1.51, -1.26], tyre: 0.315, wheel: undefined, chin: 0.24,
  plan: { f: 2.31, r: -2.31, front: { bow: 0.07, w: 0.835, r: 0.06 }, rear: { bow: 0.04, w: 0.84, r: 0.06 }, taper: 3 },
  top: [[-2.31, 0.93], [-1.2, 0.93], [0, 0.915], [0.9, 0.9], [1.6, 0.87], [2.31, 0.79]],
  section: [[0.25, 0.05], [0.4, 0.012], [0.55, 0], [0.75, 0.008], [0.93, 0.045]],
  cabin: {
    ...e240.cabin, ...cab({ foot: [1.05, 0.9, 0.78, -0.32, -1.16, -2.14, -2.23, -2.26], head: [0.22, 0.1, -0.02, -0.34, -1.1, -2.0, -2.08, -2.1], footX: 0.79, headX: 0.64 }),
    roof: [[0.22, 1.375], [-0.2, 1.42], [-1, 1.43], [-2.1, 1.405]], brow: 0.045,
  },
  doors: [0.92, -0.32, -1.14], seat: -0.25, eyes: 1.12,
  details: square({ lampY: 0.75, lampH: 0.16, lampIn: 0.34, lampOut: 0.68, grille: 0.29, bumper: [0.36, 0.55], reach: 0.085, back: 0.16, rear: [0.58, 0.9], rearIn: 0.68, moulding: { y: 0.53, h: 0.05, all: true }, slats: 'up' }),
};

/** Paint: [colour, how often]. Period colours for the older ones, by eye from photographs. */
const TODAY = [['#e9eaea', 5], ['#17191b', 5], ['#5d6268', 4], ['#a4a8ab', 3], ['#27405e', 2], ['#3f4a47', 1], ['#c9c1b2', 1], ['#6b1d22', 1]];
const EIGHTIES = [['#d9d4c4', 3], ['#8f1f1d', 3], ['#23395c', 3], ['#e4e4e0', 3], ['#8d9296', 2], ['#234236', 2], ['#17191b', 1], ['#c08a2e', 1], ['#9a8a6a', 1]];

export const CARS = { v60, v90, v70, xc60, xc90, s240, e240, e740, ...classics(s240), ...designed({ xc60, v60, modern }), ...nineties, taxi: taxi(v90), lorry, tractor, trailer, trailerAlone, tourer };
// What is pressed into their sides. The estate of 2007 has the broadest shoulders, the electric ones are smooth.
for (const [name, how] of Object.entries({ v60: {}, v90: {}, taxi: {}, xc60: {}, xc90: {}, xc40: { shoulder: 0.028, door: 0.036, rise: 0.09 }, v70: { shoulder: 0.045, line: 0.13, under: 0.016, door: 0.016 },
  v40: { rise: 0.12 }, ex30: { door: 0.022 }, liftback: { shoulder: 0.03, door: 0.034 }, suv: { shoulder: 0.026 }, coupe: { shoulder: 0.026 },
  oldXc90: { shoulder: 0.05, line: 0.14, under: 0.016, door: 0.014 } })) CARS[name].press = pressed(CARS[name], how);
for (const name of ['s240', 'e240', 'e740', 'e850', ...Object.keys(classics(s240))]) CARS[name].oldPlate = true; // from before the blue field
/** The electric ones, mostly in the quiet greys their maker sells them in. */
const ELECTRIC = [['#e6e7e5', 5], ['#15171a', 5], ['#8c9093', 4], ['#4b5054', 3], ['#2b3a4c', 2], ['#b9b3a6', 1]];
const LORRIES = [['#e4e6e6', 5], ['#8e1b1f', 2], ['#1f3f6e', 2], ['#2c3034', 2], ['#2d5a45', 1], ['#c9a227', 1]], TRAILERS = [['#e2e3e1', 6], ['#d3a62c', 3], ['#cfc6b2', 2], ['#2b6fae', 1], ['#8f9598', 1]];
export const PAINTS = { v60: TODAY, xc40: TODAY, v40: TODAY, liftback: ELECTRIC, suv: ELECTRIC, coupe: ELECTRIC,
  ex30: [['#e9eaea', 4], ['#17191b', 3], ['#a9b7bd', 3], ['#5d6268', 2], ['#c9c1b2', 2], ['#c9b23a', 1]],
  v90: TODAY, v70: TODAY, xc60: TODAY, xc90: TODAY, s240: EIGHTIES, e240: EIGHTIES, e740: EIGHTIES, ...PAINT, ...NINETIES,
  lorry: LORRIES, tractor: LORRIES, trailer: TRAILERS, trailerAlone: TRAILERS, taxi: [['#15171a', 4], ['#e9eaea', 3], ['#53585e', 2], ['#a4a8ab', 1]], tourer: [['#16213f', 1]] };
