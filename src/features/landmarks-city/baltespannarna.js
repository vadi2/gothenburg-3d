// Bältespännarparken by Avenyn: the shallow bowl of pale stone that can be walked and ridden over, with its jets, the bronze wrestlers
// by J. P. Molin (pipeline/statues/wrestlers.mjs) on their plinth, a raised bed on each side of them, and the clipped hedges towards the
// street. Where everything lies and how wide it is: the city's plan of the park. Heights: an aerial photo, by the people in it. That
// there are six jets round the tall one, the plants, and what the reliefs show on three of the four sides are guesses.
import { KIND, paint } from '../../core/landmark-kit.js';

const TAU = Math.PI * 2;
/** Local x runs along Avenyn to the south-east, local z out towards it. */
export const PARK = { x: 302.5, z: 458.8, rot: Math.atan2(-0.795, 0.606), solid: 5.4, bowl: 12.4 }; // bowl: how far out it is laid
const BOWL = PARK.bowl, WET = 7.2;
const STATUE = { x: 0.85, z: 18.35 }, BEDS = [{ x: -8.6, z: 19.4 }, { x: 8.45, z: 19.2 }], BED = 2.35; // half as wide
const LIFT = [[0, 0.035], [1.8, 0.035], [3.6, 0.035], [5.4, 0.035], [WET, 0.036], [9, 0.045], [10.6, 0.055], [12, 0.07], [BOWL, 0.075]]; // how far out, how high above the setts, m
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
const world = (x, z) => [PARK.x + x * COS + z * SIN, PARK.z - x * SIN + z * COS], local = (x, z) => [(x - PARK.x) * COS - (z - PARK.z) * SIN, (x - PARK.x) * SIN + (z - PARK.z) * COS];
// Along the edge of the lawns on both sides of the square, as x, z: where the hedge begins, where it ends, in how many pieces
const HEDGES = [[253.0, 422.8, 274.3, 450.8, 4], [303.2, 488.2, 310.6, 498.0, 2]], GAP = 1.3, HEDGE = { h: 0.95, wide: 1.25 }, FLOWERS = 1.25; // m further out

const PALE = paint('#b9b4ab', 'step'), RIM = paint('#a5a097', 'step'), DAMP = paint('#a3acad', KIND.water + 32), KERB = paint('#9b968c', 'step'), SOIL = paint('#4a3d31', 0);
const BASE = paint('#8b857b', 'step'), BRONZE = paint('#4d5f55', KIND.bronze), RAISED = paint('#5f7468', KIND.bronze), DEEP = paint('#3c4a43', KIND.bronze), GRILLE = paint('#3a3c3c', 0);
const JET = paint('#e4eef2', KIND.spray), FALL = paint('#dfe9ed', KIND.spray + 64), WHITE = paint('#d3dde1', 0);

const pieces = HEDGES.flatMap(([ax, az, bx, bz, n]) => {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, len = (L - GAP * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => { const m = len / 2 + i * (len + GAP); return { x: ax + dx * m, z: az + dz * m, dx, dz, len }; });
});
/** Rows for yards.js, which owns the plants. benches: x, y pairs of the map in decimetres; no flowers grow through them. */
export function parkRows(heightAt, benches = []) {
  const rows = [], out = [SIN, COS];
  pieces.forEach(({ x, z, dx, dz, len }, i) => {
    const rot = Math.atan2(dx, dz), one = len / 3, at = (o, m) => ({ x: x + out[0] * o + dx * m, z: z + out[1] * o + dz * m, rot });
    for (const m of [-one, 0, one]) rows.push({ ...at(-0.45, m), len: one, kind: 'hedge', luck: 0.1, ...HEDGE });
    for (let k = 0, n = Math.round(len / 1.3); k < n; k++) {
      const row = at(FLOWERS - 0.3, ((k + 0.5) / n - 0.5) * len);
      if (benches.some((v, q) => q % 2 === 0 && Math.hypot(v / 10 - row.x, -benches[q + 1] / 10 - row.z) < 1.9)) continue;
      rows.push({ ...row, len: len / n, kind: 'shrubs', luck: 0.3, h: 0.42, wide: 0.62, tint: i % 2 ? [0.42, 0.46, 0.3] : [0.36, 0.42, 0.24], bloom: [0.8, 0.78, 0.7] });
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
  return [box(STATUE, 1.12, 0.85), ...BEDS.map((b) => box(b, BED, BED)), ...pieces.map(({ x, z, dx, dz, len }) => quad(x - SIN * 0.1, z - COS * 0.1, len / 2, 1, dx, dz))];
};
/** Where the bronze stands, local to the site. */
export const wrestlersAt = (heightAt) => ({ k: 1, x: STATUE.x, z: STATUE.z, y: heightAt(...world(STATUE.x, STATUE.z)) - heightAt(PARK.x, PARK.z) + 2.03 });

export function buildPark(THREE, p) {
  // The bowl lies on the setts like a coin: rings that follow the ground, a rim one can roll over
  const N = 72, ring = (r, lift) => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, p.ground(x, z) + lift, z]; });
  const band = (r0, y0, r1, y1, hex) => {
    const A = ring(r0, y0), B = ring(r1, y1), t = [];
    for (let i = 0; i < N; i++) { if (r0 > 0) t.push(...A[i], ...B[i], ...A[i + 1]); t.push(...A[i + 1], ...B[i], ...B[i + 1]); }
    p.tris(t, hex);
  };
  for (let i = 1; i < LIFT.length; i++) { const [a, u] = LIFT[i - 1], [b, v] = LIFT[i]; band(a, u, b, v, b <= WET ? DAMP : b <= 12 ? PALE : RIM); }
  band(BOWL, LIFT.at(-1)[1], BOWL + 0.03, -0.1, RIM);
  p.cyl(0.42, 0.42, 0.05, 20, GRILLE, 0, 0.045, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; p.cyl(0.16, 0.16, 0.05, 12, GRILLE, Math.sin(a) * 0.75, 0.05, Math.cos(a) * 0.75); }
  // Kerbs where the setts meet the lawns
  for (const [ax, az, bx, bz] of [[275.6, 456.1, 298, 438.4], [298, 438.4, 332.8, 461.6], [332.8, 461.6, 298.3, 485.5]]) {
    const [x0, z0] = local(ax, az), [x1, z1] = local(bx, bz), L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.2), turn = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      p.add(new THREE.BoxGeometry(0.28, 0.34, L / n - 0.012), KERB, new THREE.Matrix4().makeRotationY(turn).setPosition(x, p.ground(x, z) - 0.115, z));
    }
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

/** A column 8 m high in the middle and six that lean out, 5.5 m high, landing 4.9 m away, where the shader of the water has its rings. */
export function buildParkJets(THREE, p) {
  const hash = (a, b) => Math.abs(Math.sin(a * 12.99 + b * 78.23) * 437.58) % 1, Y = 0.05;
  const at = (a, r, y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
  // Water thrown up from a: comes down at b, `high` above the ground at its top, and spreads from r0 to r1 on its way.
  const throwing = (a, b, high, r0, r1, n, sides, hex, rough = 0, seed = 0, until = 1) => {
    const curve = new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).setY(2 * high), b);
    const g = new THREE.TubeGeometry(until < 1 ? new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => curve.getPoint((i / 8) * until))) : curve, n, 1, sides), q = g.attributes.position, c = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      c.set(0, 0, 0); for (let j = 0; j < sides; j++) c.add(w.fromBufferAttribute(q, i * (sides + 1) + j)); c.divideScalar(sides);
      const t = i / n, r = r0 + (r1 - r0) * t ** 1.4;
      for (let j = 0; j <= sides; j++) { const v = i * (sides + 1) + j; w.fromBufferAttribute(q, v).sub(c).multiplyScalar(r * (1 + rough * (hash(i + seed, j % sides) - 0.5))).add(c); q.setXYZ(v, w.x, Math.max(w.y, Y), w.z); }
    }
    g.computeVertexNormals(); p.add(g, hex);
  };
  // The tall one: a white core in shells of drops that fall back round it
  const core = (wide, high, hex, rough, sides, seed) => {
    const rows = 22, g = new THREE.LatheGeometry(Array.from({ length: rows + 1 }, (_, k) => { const u = k / rows; return new THREE.Vector2(0.05 + wide * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)) ** 0.7 * (0.45 + 0.75 * u) * (1 - u ** 7), Y + u * high); }), sides), q = g.attributes.position;
    for (let v = 0; v < q.count; v++) { const row = v % (rows + 1), side = Math.floor(v / (rows + 1)) % sides, k = 1 + rough * (hash(side + seed, row + seed) - 0.5); q.setXYZ(v, q.getX(v) * k, q.getY(v) + (row && row < rows ? rough * 0.35 * (hash(row, side + seed) - 0.5) : 0), q.getZ(v) * k); }
    g.computeVertexNormals(); p.add(g, hex);
  };
  core(0.12, 6.2, WHITE, 0.9, 8, 1); core(0.3, 7.6, FALL, 0.8, 12, 3);
  for (let i = 0; i < 44; i++) { // most of it goes up nearly to the top, and falls back in a skirt that widens downwards
    const a = (i / 44) * TAU * 5, top = 8.2 * (1 - 0.55 * hash(i, 4) ** 1.6), r = 0.3 + 0.95 * hash(i, 6);
    throwing(at(a, 0.05 + 0.1 * hash(i, 2), Y), at(a, r, Y), top, 0.034, 0.028, 10, 3, i % 3 ? FALL : JET);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 12, from = at(a, 0.75, 0.1), side = (d, r) => at(a + d / r, r, Y);
    throwing(from, at(a, 4.75, Y), 5.4, 0.04, 0.07, 9, 5, WHITE, 0.7, i, 0.3); // solid where it leaves the nozzle, torn to strands and drops on its way
    for (let k = 0; k < 18; k++) {
      const spread = Math.sqrt(k / 18), r = 4.75 + spread * 1.5 * (hash(i, k + 1) - 0.55), high = 5.6 - 1.3 * spread * hash(k + 5, i);
      throwing(from.clone().add(at(k * 2.4, 0.03, 0)), side((hash(k, i + 3) - 0.5) * 1.7 * spread, r), high, 0.026, 0.028 + 0.024 * hash(k, i), 8, 3, k % 3 ? FALL : JET);
    }
    for (let k = 0; k < 7; k++) { const b = (k / 7) * TAU, c = at(a, 4.85, Y), r = 0.3 + 0.35 * hash(k, i); throwing(c.clone().add(at(b, 0.1, 0)), c.clone().add(at(b, r, 0)), 0.18 + 0.25 * hash(i, k + 7), 0.024, 0.036, 3, 3, FALL); } // splash
  }
  for (let k = 0; k < 14; k++) { const b = (k / 14) * TAU; throwing(at(b, 0.3, Y), at(b, 0.8 + 0.6 * hash(k, 8), Y), 0.25 + 0.3 * hash(k, 9), 0.02, 0.03, 3, 3, FALL); }
}
