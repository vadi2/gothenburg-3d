// The cars of the fifties and sixties, for body.js: see specs.js for how a car is described.
import { BLINK, COLOR as C } from './body.js';
import { cab } from './cab.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** A rounded opening: its lower and upper edge along the way from its start (0) to its end (1). from = false: only the outer end is round. */
const pill = (y0, y1, from = true, k = 0.16) => {
  if (k < 0.05) return [() => y0, () => y1];
  const h = (y1 - y0) / 2, e = (s) => { const u = Math.min(1, Math.min(from ? s / k : 1, (1 - s) / k)); return h * (1 - Math.sqrt(Math.max(0, 1 - (1 - u) ** 2)) * 0.98) * 0.85; };
  return [(s) => y0 + e(s), (s) => y1 - e(s)];
};

/** Chrome bumper, thin and round, with a pair of upright horns. ends: how far it reaches round the corners. */
function bumper(k, s, { y, h = 0.085, reach = 0.085, wrap = 0.3, horn = 0.42, hornH = 0.19 }) {
  const { o, f, r, bar, plain, near, wall, m } = k, [t0, t1] = s > 0 ? [0, o.z(f - wrap)] : [o.z(r + wrap), 1];
  bar(t0, t1, y - h / 2, y + h / 2, reach, C.CHROME, { n: 28, back: reach - 0.05, round: 0.42 });
  if (plain || !horn) return;
  const z = wall(s > 0 ? o.front(horn) : o.rear(horn), y)[2] + s * (reach + 0.01);
  for (const q of [-1, 1]) near ? m.blob(q * horn, y + 0.02, z, 0.034, hornH / 2, 0.045, C.CHROME, 12) : m.box(q * horn, y + 0.02, z, 0.06, hornH, 0.06, C.CHROME);
}

/** An opening with bright bars across, in a bright frame. x0 = 0: across the middle. */
function grille(k, { x0 = 0, x1, y0, y1, bars = 7, posts = 0, round = 0.16, frame = 0.014 }) {
  const { o, strip, near, plain } = k, a = x0 ? o.front(x0) : 0, b = o.front(x1), [lo, hi] = pill(y0, y1, x0 > 0, round), n = 16;
  strip(a, b, lo, hi, C.GAP, { n, k: 5, out: 0.008 });
  if (plain) return;
  strip(a, b, (s) => lo(s) - frame, (s) => lo(s) + 0.004, C.CHROME, { n, out: 0.018 });
  strip(a, b, (s) => hi(s) - 0.004, (s) => hi(s) + frame, C.CHROME, { n, out: 0.018 });
  strip(o.front(x1 - 0.012), o.front(x1 + 0.004), lo(1) - frame, hi(1) + frame, C.CHROME, { n: 1, out: 0.018 });
  if (x0) strip(o.front(x0 - 0.004), o.front(x0 + 0.012), lo(0) - frame, hi(0) + frame, C.CHROME, { n: 1, out: 0.018 });
  if (!near) { strip(a, b, (y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02, C.HOUSING, { out: 0.012 }); return; }
  for (let i = 1; i < bars; i++) { const y = y0 + (y1 - y0) * i / bars; strip(a, b, (s) => Math.max(lo(s), Math.min(hi(s), y)) - 0.0045, (s) => Math.max(lo(s), Math.min(hi(s), y)) + 0.0045, C.CHROME, { n, out: 0.015 }); }
  for (let i = 1; i < posts; i++) { const x = x0 + (x1 - x0) * i / posts, s = i / posts; strip(o.front(x - 0.003), o.front(x + 0.003), lo(s), hi(s), C.CHROME, { n: 1, k: 4, out: 0.012 }); }
}

/** Everything the old ones share: round lamps in chrome rings, chrome bumpers, bright frames, a line along the side. */
function chrome({ lamp: [lx, ly, lr], lampOut = 0.03, grilles, blink, side = [], front, rear, tail, plates: [pf, pr], fog }) {
  return (k) => {
    const { o, f, strip, near, plain, spec, round, wall } = k, { axles } = spec, arch = spec.arch ?? spec.tyre + 0.05;
    for (const g of grilles) grille(k, g);
    round(lx, ly, lr, C.LENS, { out: lampOut, dome: lr * 2.4 * 0.35, ring: C.CHROME, w: 0.014, pod: lampOut > 0.025 ? 0.045 : 0 });
    const [bx, by, br] = blink;
    if (near) round(bx, by, br, (i, j, s) => BLINK(i, j, s), { out: 0.012, ring: C.CHROME, w: 0.007 });
    else strip(o.front(bx - br), o.front(bx + br), by - br, by + br, BLINK, { n: 1, out: 0.014 });
    if (fog && !plain) round(fog[0], fog[1], fog[2], C.WHITE, { out: 0.02, ring: C.CHROME, w: 0.01 });
    bumper(k, 1, front); bumper(k, -1, rear);
    tail(k);
    if (!plain) {
      for (const [z0, z1, y0, y1 = y0] of side) strip(o.z(z0), o.z(z1), (s) => y0 + (y1 - y0) * s, (s) => y0 + (y1 - y0) * s + 0.018, C.CHROME, { n: 14, out: 0.012 });
      for (const p of spec.cabin.panes) k.trim(p, C.CHROME, 0.016, 0.008);
      k.arches(C.PAINT, 0.022, 0.01);
      strip(o.z(axles[0] - arch), o.z(axles[1] + arch), spec.sill, spec.sill + 0.025, C.CHROME, { n: 6, out: 0.004 });
    }
    k.plate(1, pf, wall(0, pf)[2] + (front.reach ?? 0.085) + 0.004); k.plate(-1, pr);
  };
}

/** The four-door saloon of 1956–1970: 4450 × 1620 × 1505, wheelbase 2600. */
const amazon = {
  L: 4.45, W: 1.62, H: 1.505, sill: 0.27, axles: [1.42, -1.18], tyre: 0.325, arch: 0.38, edge: 0.075, wheel: 'steel', track: 0.075, chin: 0.33, skirt: 0.38, bonnetGap: 0.3,
  plan: { f: 2.165, r: -2.165, front: { bow: 0.1, w: 0.74, r: 0.2 }, rear: { bow: 0.12, w: 0.67, r: 0.17 }, taper: 4 },
  top: [[-2.14, 0.83], [-1.9, 0.9], [-1.3, 0.965], [-0.4, 0.985], [0.5, 0.975], [1.1, 0.94], [1.7, 0.89], [2.0, 0.85], [2.14, 0.8]],
  section: [[0.27, 0.07], [0.4, 0.025], [0.58, 0], [0.72, 0.004], [0.8, 0.02], [0.98, 0.075]],
  nose: [[0.33, 0.1], [0.5, 0.025], [0.65, 0], [0.8, 0.02]], rump: [[0.38, 0.09], [0.55, 0.02], [0.7, 0], [0.85, 0.05]],
  // The bonnet is higher than the wings, with a crease down the middle; the boot is round.
  crown: { bonnet: (z, x, e) => 0.075 * smooth(0, 0.5, e) + 0.022 * Math.exp(-((x / 0.09) ** 2)) * smooth(0, 0.3, e), boot: (z, x, e) => 0.075 * smooth(0, 0.6, e) },
  cabin: {
    ...cab({ foot: [0.85, 0.6, 0.5, -0.32, -1.02, -1.36, -1.48, -1.62], head: [0.34, 0.2, 0.1, -0.32, -0.92, -1.06, -1.15, -1.22], footX: 0.7, headX: 0.565, glass: 0.08, tail: 0.1 }),
    roof: [[0.34, 1.42], [-0.1, 1.49], [-0.5, 1.505], [-0.9, 1.485], [-1.22, 1.42]], brow: 0.055, low: 0.1, high: 0.88, bulge: 0.03, crown: 0.045,
    panes: [{ from: 0, to: 1.95, n: 8 }, { from: 3.1, to: 3.95 }, { from: 4.06, to: 4.9 }, { from: 5.12, to: 5.7 }, { from: 7.15, to: 9, n: 6 }], dark: [],
  },
  doors: [0.56, -0.32, -1.02], seat: -0.28, eyes: 1.14, parcel: -1.35, mirror: { look: C.CHROME, size: [0.07, 0.05], at: 3.2 }, handles: { look: C.CHROME, y: 0.13, l: 0.15 },
  details: chrome({
    lamp: [0.605, 0.72, 0.088], lampOut: 0.045, blink: [0.62, 0.555, 0.032],
    grilles: [{ x0: 0.055, x1: 0.47, y0: 0.535, y1: 0.705, bars: 6, posts: 5, round: 0.22 }],
    side: [[1.85, -2.0, 0.785, 0.76]], front: { y: 0.44, wrap: 0.42 }, rear: { y: 0.47, wrap: 0.42 }, plates: [0.45, 0.62],
    tail: ({ o, r, strip }) => { strip(o.z(r + 0.2), o.rear(0.55), 0.63, 0.7, BLINK, { n: 5, out: 0.02 }); strip(o.z(r + 0.2), o.rear(0.55), 0.7, 0.81, C.RED, { n: 5, k: 2, out: 0.026 }); },
  }),
};
const longDoor = (s, cut, out) => ({ ...s, cabin: { ...s.cabin, panes: out }, doors: cut });
/** With two doors, the most common one. */
const amazon2 = longDoor(amazon, [0.56, -0.56], [amazon.cabin.panes[0], { from: 3.1, to: 4.22 }, { from: 4.4, to: 5.6 }, amazon.cabin.panes[4]]);
/** Its estate, 1962–1969: 4490 × 1620 × 1540. */
const amazonEstate = {
  ...amazon, H: 1.535, parcel: undefined, top: [[-2.14, 0.9], [-1.9, 0.945], [-1.3, 0.97], ...amazon.top.slice(3)],
  rump: [[0.38, 0.09], [0.55, 0.02], [0.7, 0], [0.92, 0.03]], plan: { ...amazon.plan, rear: { bow: 0.07, w: 0.7, r: 0.14 } },
  crown: { ...amazon.crown, boot: 0.005 },
  cabin: {
    ...amazon.cabin, ...cab({ foot: [0.85, 0.6, 0.5, -0.32, -1.02, -1.9, -1.99, -2.05], head: [0.34, 0.2, 0.1, -0.32, -0.98, -1.76, -1.85, -1.89], footX: 0.7, headX: 0.575, glass: 0.08, tail: 0.08 }),
    roof: [[0.34, 1.42], [-0.1, 1.495], [-0.7, 1.525], [-1.4, 1.525], [-1.89, 1.48]],
    panes: [...amazon.cabin.panes.slice(0, 2), { from: 4.06, to: 4.92 }, { from: 5.08, to: 5.92 }, { from: 7.1, to: 9, n: 6 }],
  },
};

/** Two doors, a round back, wings of their own: 1958–1965, 4450 × 1590 × 1560, wheelbase 2600. */
const pv = {
  L: 4.45, W: 1.59, H: 1.56, sill: 0.29, axles: [1.42, -1.18], tyre: 0.335, arch: 0.385, edge: 0.13, wheel: 'steel', track: 0.075, chin: 0.36, skirt: 0.4, bonnetGap: 0.4,
  plan: { f: 2.2, r: -2.19, front: { bow: 0.14, w: 0.71, r: 0.24 }, rear: { bow: 0.2, w: 0.64, r: 0.26 }, taper: 4 },
  top: [[-2.13, 0.74], [-1.95, 0.83], [-1.5, 0.95], [-0.9, 1.0], [0.4, 1.0], [0.8, 0.965], [1.3, 0.9], [1.75, 0.86], [2.0, 0.81], [2.14, 0.74]],
  section: [[0.29, 0.05], [0.45, 0.012], [0.6, 0], [0.75, 0.018], [0.88, 0.06], [1, 0.09]],
  nose: [[0.36, 0.1], [0.52, 0.02], [0.66, 0], [0.8, 0.05]], rump: [[0.4, 0.12], [0.55, 0.03], [0.68, 0], [0.8, 0.05]],
  // The doors lie further in than the wings.
  relief: (z, y) => 0.075 * smooth(0.72, 0.42, z) * smooth(-0.7, -0.52, z) * (0.35 + 0.65 * smooth(0.3, 0.45, y)) + (z < -0.6 ? 0.075 * smooth(0.8, 0.93, y) * smooth(-1.9, -1.5, z) : 0),
  stops: [0.76, 0.68, 0.6, 0.52, 0.44, -0.5, -0.56, -0.62, -0.68, -0.74],
  // A narrow, high bonnet between the wings.
  crown: { bonnet: (z, x, e) => (0.035 + 0.095 * smooth(0.75, 1.3, z)) * smooth(0.66, 0.2, x + 0.06 * (z - 0.8)) * smooth(0, 0.6, e), boot: (z, x, e) => 0.03 * smooth(0, 0.6, e) },
  cabin: {
    ...cab({ foot: [0.74, 0.5, 0.4, -0.55, -1.2, -1.62, -1.78, -1.92], head: [0.28, 0.13, 0.03, -0.5, -0.86, -0.98, -1.06, -1.12], footX: 0.655, headX: 0.53, glass: 0.08, tail: 0.14 }),
    roof: [[0.28, 1.45], [-0.1, 1.535], [-0.4, 1.56], [-0.75, 1.53], [-1.12, 1.41]], brow: 0.075, low: (t) => 0.12 + 0.34 * smooth(6.6, 7.4, t), high: 0.86, bulge: (t) => 0.045 + 0.1 * smooth(5.2, 7, t), crown: 0.06,
    panes: [{ from: 0, to: 1.93, n: 8 }, { from: 3.12, to: 3.93 }, { from: 4.12, to: 4.9 }, { from: 7.3, to: 9, n: 6 }], dark: [],
  },
  doors: [0.44, -0.52], seat: -0.25, eyes: 1.18, mirror: { look: C.CHROME, size: [0.065, 0.05], at: 3.2 }, handles: { look: C.CHROME, y: 0.13, l: 0.13 },
  details: chrome({
    lamp: [0.565, 0.685, 0.088], lampOut: 0.04, blink: [0.63, 0.53, 0.034],
    grilles: [{ x1: 0.33, y0: 0.5, y1: 0.73, bars: 9, posts: 9, round: 0.12, frame: 0.024 }],
    side: [[0.42, -1.5, 0.86, 0.86]], front: { y: 0.42, wrap: 0.4, horn: 0.33, hornH: 0.22 }, rear: { y: 0.45, wrap: 0.42, horn: 0.33, hornH: 0.2 }, plates: [0.43, 0.6],
    tail: ({ o, r, strip }) => { strip(o.z(r + 0.27), o.rear(0.56), 0.56, 0.62, BLINK, { n: 5, out: 0.024 }); strip(o.z(r + 0.27), o.rear(0.56), 0.62, 0.7, C.RED, { n: 5, k: 2, out: 0.03 }); },
  }),
};

/** The coupé, built here from 1963: 4350 × 1700 × 1285, wheelbase 2450. */
const p1800 = {
  L: 4.35, W: 1.7, H: 1.285, sill: 0.23, axles: [1.36, -1.09], tyre: 0.315, arch: 0.36, edge: 0.07, wheel: 'steel', track: 0.1, chin: 0.3, skirt: 0.36, bonnetGap: 0.35,
  plan: { f: 2.15, r: -2.16, front: { bow: 0.16, w: 0.75, r: 0.2 }, rear: { bow: 0.05, w: 0.66, r: 0.1 }, taper: 4 },
  top: [[-2.1, 0.85], [-1.9, 0.87], [-1.3, 0.865], [-0.4, 0.855], [0.5, 0.865], [1.2, 0.86], [1.7, 0.82], [1.95, 0.785], [2.1, 0.75]],
  section: [[0.23, 0.08], [0.4, 0.03], [0.58, 0], [0.7, 0.006], [0.87, 0.06]],
  nose: [[0.3, 0.16], [0.45, 0.06], [0.62, 0], [0.76, 0.03]], rump: [[0.36, 0.14], [0.55, 0.05], [0.72, 0.01], [0.87, 0]],
  // Between the fins the boot lies lower.
  crown: { bonnet: (z, x, e) => 0.05 * smooth(0, 0.5, e), boot: (z, x, e) => -0.075 * smooth(-1.6, -1.95, z) * smooth(0.02, 0.22, e) + 0.02 * smooth(0.2, 0.7, e) },
  cabin: {
    ...cab({ foot: [0.62, 0.32, 0.2, -0.62, -0.98, -1.2, -1.34, -1.46], head: [0.06, -0.1, -0.2, -0.6, -0.78, -0.86, -0.94, -1.0], footX: 0.7, headX: 0.52, glass: 0.09, tail: 0.13 }),
    roof: [[0.06, 1.215], [-0.25, 1.27], [-0.5, 1.285], [-0.8, 1.26], [-1.0, 1.21]], brow: 0.05, low: 0.1, high: 0.88, bulge: 0.035, crown: 0.04,
    panes: [{ from: 0, to: 1.95, n: 8 }, { from: 3.12, to: 3.93 }, { from: 4.12, to: 4.85 }, { from: 7.15, to: 9, n: 6 }], dark: [],
  },
  doors: [0.3, -0.66], seat: -0.42, eyes: 0.98, parcel: -1.2, mirror: { look: C.CHROME, size: [0.065, 0.045], at: 3.2 }, handles: { look: C.CHROME, y: 0.1, l: 0.13 },
  details: chrome({
    lamp: [0.635, 0.665, 0.088], lampOut: 0.04, blink: [0.6, 0.475, 0.034],
    grilles: [{ x1: 0.4, y0: 0.485, y1: 0.655, bars: 6, posts: 10, round: 0.3, frame: 0.024 }],
    side: [[1.75, -0.35, 0.7, 0.68], [-0.35, -0.72, 0.68, 0.78]], front: { y: 0.4, wrap: 0.36, h: 0.06, horn: 0.36, hornH: 0.2 }, rear: { y: 0.45, wrap: 0.4, h: 0.06, horn: 0 }, plates: [0.36, 0.56],
    tail: ({ o, r, strip }) => { strip(o.z(r + 0.09), o.rear(0.5), 0.69, 0.79, C.RED, { n: 5, k: 2, out: 0.03 }); strip(o.z(r + 0.09), o.rear(0.5), 0.64, 0.69, BLINK, { n: 4, out: 0.03 }); },
  }),
};

/** The square one before the square ones: 1966–1974, 4640 × 1730 × 1440, wheelbase 2600. */
const s144 = (s240) => ({
  ...s240, L: 4.64, W: 1.73, H: 1.44, axles: [1.42, -1.18], track: 0.06,
  plan: { ...s240.plan, f: 2.225, r: -2.235, front: { bow: 0.05, w: 0.81, r: 0.09 }, rear: { bow: 0.05, w: 0.8, r: 0.1 } },
  top: [[-2.25, 0.9], [-1.9, 0.93], [-1.2, 0.945], [0, 0.94], [0.9, 0.925], [1.6, 0.89], [2.24, 0.82]],
  mirror: { look: C.CHROME, size: [0.07, 0.05] }, handles: { look: C.CHROME, y: 0.12 },
  details: chrome({
    lamp: [0.615, 0.7, 0.088], lampOut: 0.02, blink: [0.7, 0.545, 0.03],
    grilles: [{ x1: 0.48, y0: 0.615, y1: 0.775, bars: 8, round: 0.03 }],
    side: [[2.1, -2.1, 0.745, 0.745]], front: { y: 0.46, h: 0.1, wrap: 0.5, reach: 0.075, horn: 0.4, hornH: 0.17 }, rear: { y: 0.48, h: 0.1, wrap: 0.5, reach: 0.075, horn: 0.4, hornH: 0.17 }, plates: [0.45, 0.66],
    tail: ({ o, r, strip }) => { strip(o.z(r + 0.07), o.rear(0.62), 0.58, 0.66, BLINK, { n: 4, out: 0.014 }); strip(o.z(r + 0.07), o.rear(0.62), 0.66, 0.82, C.RED, { n: 4, k: 2, out: 0.016 }); },
  }),
});

const FIFTIES = [['#1c2a3f', 3], ['#17191b', 3], ['#8c2320', 2], ['#5f7f86', 2], ['#d8d3c2', 3], ['#6e8a72', 1], ['#8a9299', 2]];
const SIXTIES = [['#e4e1d6', 3], ['#23395c', 2], ['#8f1f1d', 2], ['#4c6b4b', 1], ['#c7a24a', 1], ['#7f9db0', 1]];
export const classics = (s240) => ({ amazon, amazon2, amazonEstate, pv, p1800, s144: s144(s240) });
export const PAINT = { amazon: FIFTIES, amazon2: FIFTIES, amazonEstate: FIFTIES, pv: FIFTIES, p1800: [['#a3161a', 4], ['#e6e3d8', 3], ['#5d646a', 1], ['#1c2a3f', 1]], s144: SIXTIES };
