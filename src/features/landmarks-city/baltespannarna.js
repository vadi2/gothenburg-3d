// Bältespännarparken by Avenyn: the shallow bowl of dark stone (src/landmarks/fountain-bowl.js) that can be walked and ridden over, with its jets, the bronze wrestlers
// by J. P. Molin (pipeline/statues/wrestlers.mjs) on their plinth, a raised bed on each side of them, and the clipped hedges towards the
// street, each with two long white seats before it and a low bed across the walk. Where everything lies and how wide it is: the city's plan of the park and its aerial photos of 2021 and 2025 (CC0).
// Heights: an aerial photo, by the people in it and by the hedges' shadows. That there are six jets round the tall one, the plants, the shape of the seats, and what the reliefs show on three of the
// four sides are guesses.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, around, hash, thrown } from '../../landmarks/falling-water.js';

const TAU = Math.PI * 2;
/** Local x runs along Avenyn to the south-east, local z out towards it. */
export const PARK = { x: 302.5, z: 458.8, rot: Math.atan2(-0.795, 0.606), solid: 5.4, bowl: 12.4 }; // bowl: how far out it is laid
const BOWL = PARK.bowl;
const STATUE = { x: 0.85, z: 18.35 }, BEDS = [{ x: -8.6, z: 19.4 }, { x: 8.45, z: 19.2 }], BED = 2.35; // half as wide
/** The bowl lies on the setts like a coin, with a rim one can roll over. */
export const LIFT = [[0, 0.035], [1.8, 0.035], [3.6, 0.035], [5.4, 0.035], [7.2, 0.036], [9, 0.045], [10.6, 0.055], [12, 0.07], [BOWL, 0.075]]; // how far out, how high above the setts, m
/** How high the bowl lies above the ground at a place in the world: wheels and feet stand on it. */
export function bowlAt(x, z) {
  const d = Math.max(Math.abs(x - PARK.x), Math.abs(z - PARK.z));
  if (d > BOWL) return 0;
  const r = Math.hypot(x - PARK.x, z - PARK.z), i = LIFT.findIndex(([out]) => out >= r);
  if (i < 1) return i ? 0 : LIFT[0][1];
  const [a, u] = LIFT[i - 1], [b, v] = LIFT[i];
  return u + ((v - u) * (r - a)) / (b - a);
}
const COS = Math.cos(PARK.rot), SIN = Math.sin(PARK.rot);
export const world = (x, z) => [PARK.x + x * COS + z * SIN, PARK.z - x * SIN + z * COS], local = (x, z) => [(x - PARK.x) * COS - (z - PARK.z) * SIN, (x - PARK.x) * SIN + (z - PARK.z) * COS];
// The tall clipped hedges on the edge of the lawns on both sides of the square, their middle lines as x, z from end to end. A few steps out towards the street: two seats each, then a low bed.
const HEDGES = [[249.8, 419.2, 255.2, 424.8], [256.4, 427, 262.3, 434.9], [263.7, 436.6, 269.4, 444.1], [270.9, 446.2, 277.5, 454.5], [299.4, 483.9, 305.9, 491.8], [307.4, 493.5, 313.2, 501]];
const HEDGE = { h: 2, wide: 1.8 }, SEAT = { out: 1.4, gap: 0.7 }, LOW = { out: 3.7, wide: 1 }; // m

const KERB = paint('#9b968c', 'step'), SOIL = paint('#4a3d31', 0), SEATS = paint('#dedfd8', 0);
const BASE = paint('#8b857b', 'step'), BRONZE = paint('#4d5f55', KIND.bronze), RAISED = paint('#5f7468', KIND.bronze), DEEP = paint('#3c4a43', KIND.bronze), GRILLE = paint('#3a3c3c', 0);

const OUT = [SIN, COS]; // towards the street
const pieces = HEDGES.map(([ax, az, bx, bz]) => { const len = Math.hypot(bx - ax, bz - az); return { x: (ax + bx) / 2, z: (az + bz) / 2, dx: (bx - ax) / len, dz: (bz - az) / len, len }; });
/** The middle of each white seat, and how long it is. */
const seats = pieces.flatMap(({ x, z, dx, dz, len }) => [-1, 1].map((k) => { const long = (len - SEAT.gap) / 2, m = k * (long + SEAT.gap) / 2; return { x: x + OUT[0] * SEAT.out + dx * m, z: z + OUT[1] * SEAT.out + dz * m, dx, dz, long }; }));
/** Is this bench of the map one of those? */
export const isParkSeat = (x, z) => seats.some((s) => Math.hypot(s.x - x, s.z - z) < 2.2);
/** Rows for yards.js, which owns the plants. */
export function parkRows(heightAt) {
  const rows = [];
  pieces.forEach(({ x, z, dx, dz, len }, i) => {
    const rot = Math.atan2(dx, dz), at = (out, m) => ({ x: x + OUT[0] * out + dx * m, z: z + OUT[1] * out + dz * m, rot });
    for (const m of [-1, 0, 1]) rows.push({ ...at(0, (m * len) / 3), len: len / 3, kind: 'hedge', luck: 0.1, ...HEDGE });
    for (let k = 0, n = Math.round(len / 1.1); k < n; k++) { // bedded: the earth is buildPark's
      rows.push({ ...at(LOW.out, ((k + 0.5) / n - 0.5) * (len - 0.3)), len: (len - 0.3) / n, kind: 'shrubs', luck: (k * 0.382) % 1, h: 0.46 + 0.06 * Math.sin(k * 5), wide: LOW.wide - 0.1, bedded: 1, tint: i % 2 ? [0.42, 0.46, 0.3] : [0.36, 0.42, 0.24], bloom: [0.8, 0.78, 0.7] });
    }
  });
  for (const b of BEDS) for (const v of [-1.7, -0.85, 0, 0.85, 1.7]) { // low heather and grasses, brown and dull green
    const [x, z] = world(b.x, b.z + v), k = Math.sin(v * 7 + b.x), top = heightAt(...world(b.x, b.z)) + 0.24;
    rows.push({ x, z, rot: Math.atan2(COS, -SIN), len: 2 * BED - 0.5, kind: 'shrubs', luck: 0.4, h: 0.38 + 0.08 * k, wide: 0.9, top, tint: k > 0.2 ? [0.3, 0.22, 0.12] : k > -0.5 ? [0.26, 0.27, 0.11] : [0.34, 0.17, 0.16] });
  }
  return rows;
}
/** Outlines that stop riders and walkers: the jets are one of their own. */
export const parkSolids = () => {
  const quad = (x, z, a, b, dx, dz) => Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([p, q]) => [x + dx * a * p - dz * b * q, z + dz * a * p + dx * b * q]));
  const box = ({ x, z }, a, b) => quad(...world(x, z), a, b, COS, -SIN);
  return [box(STATUE, 1.12, 0.85), ...BEDS.map((b) => box(b, BED, BED)), ...pieces.flatMap(({ x, z, dx, dz, len }) => // the hedge with its seats, and the low bed
    [[0.38, 1.28], [LOW.out, LOW.wide / 2]].map(([out, half]) => quad(x + OUT[0] * out, z + OUT[1] * out, len / 2, half, dx, dz)))];
};
/** Where the bronze stands, local to the site. */
export const wrestlersAt = (heightAt) => ({ k: 1, x: STATUE.x, z: STATUE.z, y: heightAt(...world(STATUE.x, STATUE.z)) - heightAt(PARK.x, PARK.z) + 2.03 });

/** Kerbs where the setts meet the lawns and the gravel, along the outline in OUTLINES of pipeline/small_parks.py. */
const EDGE = [[275.6, 455.9], [313.5, 425.2], [319, 430], [324, 437], [327.5, 444], [330.5, 453], [332.8, 461.6], [298.3, 485.5]];

export function buildPark(THREE, p) {
  p.cyl(0.42, 0.42, 0.05, 20, GRILLE, 0, 0.045, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; p.cyl(0.16, 0.16, 0.05, 12, GRILLE, Math.sin(a) * 0.75, 0.05, Math.cos(a) * 0.75); }
  for (let k = 1; k < EDGE.length; k++) {
    const [x0, z0] = local(...EDGE[k - 1]), [x1, z1] = local(...EDGE[k]), L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.2), turn = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      p.add(new THREE.BoxGeometry(0.28, 0.34, L / n - 0.012), KERB, new THREE.Matrix4().makeRotationY(turn).setPosition(x, p.ground(x, z) - 0.115, z));
    }
  }
  for (const { x, z, dx, dz, long } of seats) { // a white bench with its back to the hedge
    const n = Math.max(2, Math.round(long / 1.9)), y = p.ground(...local(x, z));
    const add = (w, h, d, hex, along, up, out) => p.add(new THREE.BoxGeometry(d, h, w), hex, new THREE.Matrix4().makeRotationY(Math.atan2(dx, dz) - PARK.rot).setPosition(...((q) => [q[0], y + up, q[1]])(local(x + dx * along + OUT[0] * out, z + dz * along + OUT[1] * out))));
    for (const out of [-0.02, 0.1, 0.22]) add(long, 0.04, 0.1, SEATS, 0, 0.45, out);
    for (const up of [0.62, 0.76]) add(long, 0.1, 0.035, SEATS, 0, up, -0.12);
    for (let k = 0; k < n; k++) { const m = (k / (n - 1) - 0.5) * (long - 0.4); add(0.06, 0.63, 0.36, GRILLE, m, 0.12, 0.08); add(0.06, 0.5, 0.05, GRILLE, m, 0.6, -0.15); }
  }
  for (const { x, z, dx, dz, len } of pieces) for (let k = 0, n = Math.round(len / 0.8); k < n; k++) { // the earth of the low beds, a hand high: the paving slopes
    const m = ((k + 0.5) / n - 0.5) * len, [u, v] = [x + OUT[0] * LOW.out + dx * m, z + OUT[1] * LOW.out + dz * m], [a, b] = local(u, v);
    p.add(new THREE.BoxGeometry(LOW.wide, 0.4, len / n), SOIL, new THREE.Matrix4().makeRotationY(Math.atan2(dx, dz) - PARK.rot).setPosition(a, p.ground(a, b) - 0.08, b));
  }
  for (const b of BEDS) { // granite rims round raised soil
    const y = p.ground(b.x, b.z), top = y + 0.3, w = 0.22;
    for (const e of [-1, 1]) { p.block(b.x - BED, b.x + BED, y - 0.4, top, b.z + e * BED - (e > 0 ? w : 0), b.z + e * BED + (e > 0 ? 0 : w), KERB); p.block(b.x + e * BED - (e > 0 ? w : 0), b.x + e * BED + (e > 0 ? 0 : w), y - 0.4, top, b.z - BED + w, b.z + BED - w, KERB); }
    p.block(b.x - BED + w, b.x + BED - w, y - 0.3, top - 0.05, b.z - BED + w, b.z + BED - w, SOIL);
  }

  // The plinth: granite below, bronze above, with a relief in a sunken field on each side between bands of dragon loops
  const { x, z } = STATUE, y = p.ground(x, z), slab = (a, b, y0, y1, hex) => p.block(x - a, x + a, y + y0, y + y1, z - b, z + b, hex);
  slab(1.12, 0.85, -0.5, 0.4, BASE);
  slab(1.05, 0.78, 0.4, 0.62, DEEP); slab(1.02, 0.75, 0.62, 0.67, BRONZE);
  slab(0.9, 0.63, 0.67, 1.66, BRONZE);
  slab(0.95, 0.68, 1.66, 1.71, BRONZE); slab(1.0, 0.73, 1.71, 1.76, DEEP); slab(1.04, 0.77, 1.76, 1.85, RAISED); slab(1.0, 0.73, 1.85, 1.89, BRONZE); slab(0.84, 0.56, 1.89, 2.04, BRONZE);
}

/** What is worked on the sides of the plinth: a mesh of its own, for it is too small to throw a shadow one would see. */
export function buildReliefs(THREE, p) {
  const { x, z } = STATUE, y = p.ground(x, z);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4, long = i % 2 === 0, half = long ? 0.9 : 0.63, deep = long ? 0.63 : 0.9, c = Math.cos(a), s = Math.sin(a);
    const at = (u, h, out) => [x + u * c + (deep + out) * s, y + h, z - u * s + (deep + out) * c];
    const rod = (u0, h0, u1, h1, r, hex = RAISED, out = 0.004, n = 5) => p.limb(at(u0, h0, out), at(u1, h1, out), r, r, hex, n);
    const panel = half - 0.32, lo = 0.8, hi = 1.54;
    p.add(new THREE.PlaneGeometry(2 * panel, hi - lo), DEEP, new THREE.Matrix4().makeRotationY(a).setPosition(...at(0, (lo + hi) / 2, 0.003))); // the sunken field
    for (const [u0, h0, u1, h1] of [[-panel, lo, panel, lo], [-panel, hi, panel, hi], [-panel, lo, -panel, hi], [panel, lo, panel, hi]]) rod(u0, h0, u1, h1, 0.02, BRONZE);
    for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { // loops that pass through each other
      const loop = new THREE.TorusGeometry(0.062, 0.011, 3, 9); loop.scale(0.95, 1.45, 0.6);
      p.add(loop, RAISED, new THREE.Matrix4().makeRotationY(a).setPosition(...at(e * (half - 0.15), 0.85 + k * 0.162, 0.004)));
      rod(e * (half - 0.15) - 0.05, 0.87 + k * 0.15, e * (half - 0.15) + 0.05, 0.94 + k * 0.15, 0.009);
    }
    for (let k = -8; k <= 8; k++) { const u = (k / 8.5) * (half + 0.08); rod(u - 0.03, 1.785, u + 0.03, 1.825, 0.012, DEEP, 0.142, 4); } // the twist along the cornice
    // Figures in low relief. In front they sit at a table and drink; the other three sides are free inventions.
    const man = (u, lean, arm, sit, k = 1) => {
      const hip = [u, lo + 0.3 * k], neck = [u + lean * 0.24, lo + 0.53 * k], foot = lo + 0.03;
      rod(...hip, ...neck, 0.072 * k, RAISED, -0.02, 7); rod(neck[0], neck[1], neck[0] + lean * 0.03, neck[1] + 0.05, 0.02);
      p.add(new THREE.SphereGeometry(0.045 * k, 7, 5), RAISED, new THREE.Matrix4().makeTranslation(...at(neck[0] + lean * 0.05, neck[1] + 0.085 * k, 0.012)));
      rod(neck[0], neck[1] - 0.03, neck[0] + arm[0] * 0.5, neck[1] + arm[1] * 0.5 - 0.05, 0.03); rod(neck[0] + arm[0] * 0.5, neck[1] + arm[1] * 0.5 - 0.05, neck[0] + arm[0], neck[1] + arm[1], 0.024);
      if (sit) { rod(...hip, u + sit * 0.15, lo + 0.27, 0.046); rod(u + sit * 0.15, lo + 0.27, u + sit * 0.13, foot, 0.032); }
      else for (const q of [-1, 1]) { rod(...hip, u + q * 0.06 + 0.02, lo + 0.17 * k, 0.044); rod(u + q * 0.06 + 0.02, lo + 0.17 * k, u + q * 0.09, foot, 0.031); }
    };
    rod(-panel + 0.04, lo + 0.02, panel - 0.04, lo + 0.02, 0.014);
    if (i === 0) {
      man(-0.33, 0.1, [0.2, 0.02], 0); man(-0.12, 0.35, [0.24, 0.03], 1); man(0.34, -0.2, [-0.16, -0.12], 0);
      rod(0.05, lo + 0.31, 0.26, lo + 0.31, 0.014); rod(0.09, lo + 0.3, 0.21, lo + 0.04, 0.01); rod(0.21, lo + 0.3, 0.09, lo + 0.04, 0.01); rod(0.15, lo + 0.33, 0.15, lo + 0.39, 0.016);
    } else if (i === 2) { man(-0.12, 0.6, [0.1, -0.2], 1, 0.9); rod(0.3, lo + 0.05, 0.3, lo + 0.62, 0.02); rod(0.3, lo + 0.62, 0.42, lo + 0.56, 0.012); }
    else { man(-0.1, 0.15, [0.17, i === 1 ? 0.08 : -0.12], 0); man(0.13, -0.15, [-0.1, 0.12], 0); }
  }
}

/** A column 8 m high in the middle and six that lean out, 5.5 m high, landing 4.9 m away. */
export function parkWater() {
  const drops = new Drops(), Y = 0.05;
  for (let i = 0; i < 1700; i++) { // most of it goes up nearly to the top, and falls back in a skirt that widens downwards
    const a = hash(i, 1) * TAU; drops.toss(around(a, 0.12 * hash(i, 2), Y), around(a, 0.25 + 1.05 * hash(i, 6), Y), 8 * (1 - 0.55 * hash(i, 4) ** 1.6), 0.018 + 0.034 * hash(i, 5) ** 2);
  }
  for (let i = 0; i < 500; i++) { const a = hash(i, 7) * TAU; drops.toss(around(a, 0.06, Y), around(a, 0.3 * hash(i, 8), Y), 7.6 - 2.4 * hash(i, 9), 0.05); } // its white core
  drops.splash([0, Y, 0], 120, 1.4, 0.4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 12;
    drops.jet(thrown(around(a, 0.75, 0.1), around(a, 4.75, Y), 5.4), 520, 0.036, 0.045); // solid where it leaves the nozzle, torn to drops on its way
    drops.splash(around(a, 4.85, Y), 70, 0.7, 0.4);
  }
  return drops;
}
