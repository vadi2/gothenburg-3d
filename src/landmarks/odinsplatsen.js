// Odinsplatsen, a roundabout until 2015: a shallow sunk round of pink gravel with a pool one may play in, benches along the granite that
// holds the lawns back, three steps up to a café, and a wall with beds round it all. Places and widths are read off the city's aerial photos
// of 2023 and 2025; heights, jets, slats and the two huts off photos of the opening by the contractor and the architects. How deep
// it lies, the café's walls and the backs of the huts are guesses. The ground, the lawns and the beds are in the map (pipeline/odinsplatsen.py).
import { KIND, paint } from '../core/landmark-kit.js';
import { Drops, around, hash, thrown } from './falling-water.js';

const RAD = Math.PI / 180;
/** The middle of the pool. Angles go clockwise from north, in degrees; heights are above the lawns. */
export const SQUARE = { x: 1070, z: -269.15 };
export const DEEP = 0.36, FLOOR = 15.15;                    // m, how far the round lies below the lawns, and its radius
const WATER = -DEEP + 0.2, POOL = 8.85, RIM = 0.55, SLABS = 11; // m: the water, its radius, the width of the rim, how far the slabs round it go
export const SOLID = POOL + RIM;
const WALL = [15, 15.45], TOP = 0.12;                       // m from the middle, and above the lawn
export const STEPS = { from: -33, to: 27.5, at: [14.9, 15.6, 16.3], out: 17.05 }; // at: where one steps up
/** Houses of the map that are built here instead. */
export const CAFE = [1066, -296], HUTS = [[1058, -250.5, 3.1, true], [1065.5, -249.2, 2.6, false]]; // x, z, m high, a green roof
const BESIDE = [STEPS.from - 0.8, STEPS.to + 0.8];           // the two short walls beside them
/** Where paths come down into the round: the angle, half the width in m. */
const MOUTHS = [{ a: -73.5, half: 1.2 }, { a: -119, half: 1.85 }, { a: -176, half: 2.55 }, { a: 59, half: 1.2 }];
const RAMP = 3, SIDE = 0.5;                                 // m, how long a path slopes, and how soon its sides do
export const WALLS = [[-69, -33], [-111.5, -78], [-165.5, -126.5], [63.5, 173.5], [27.5, 54]];
const NO_SEAT = [[104.5, 109], [137, 141.5]];               // the long wall has three benches
/** The wall towards the streets, and the beds inside it. */
export const OUTER = { r: 32.2, wide: 0.42, h: 0.62, walls: [[-77, -23.5], [-116, -84.5], [-175, -121.5], [128, 174], [64.5, 123.5], [6, 17.5], [24.5, 56.5]] };
/** The two paths of pale slabs: from, to, half the width, m from the middle of the pool. */
const SPOKES = [[13.1, -7.9, 27.6, -16.6, 0.95], [-13.4, 7.55, -28.2, 14.9, 1.05]];

const GRANITE = paint('#a29e97', 'step'), CUT = paint('#8c8d8c', KIND.granite + 64), PALE = paint('#b7b2a8', 'paving'), TREAD = paint('#b3aea4', 'step');
const POOL_FLOOR = paint('#59636a', KIND.water + 32), GRATE = paint('#d9d8d2', 'smooth'), STEEL = paint('#6b6f70', 'smooth'), SLAT = paint('#8d7a62', 'smooth');
const DARK = paint('#33302e', 'smooth'), GLASS = paint('#2f3a40', 'pane'), ROOF = paint('#565c62', KIND.copper), CLAD = paint('#4d4239', 'battens'), SEDUM = paint('#5f6438', 0), PLINTH = paint('#6f6a63', 'step');
const RED = paint('#b5372f', 0), CLOTH = paint('#d8c9ac', 0), TABLE = paint('#5b4a3b', 0);

/** Local x, z of a point `r` m out at angle `a`. */
const polar = (a, r) => [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r];
const inWorld = ([x, z]) => [SQUARE.x + x, SQUARE.z + z];
const between = (v, a, b) => v >= a && v <= b;

/** How high the round lies at a place of the world, above the lawns; null outside it. */
export function roundAt(wx, wz) {
  const x = wx - SQUARE.x, z = wz - SQUARE.z, r = Math.hypot(x, z);
  if (r > STEPS.out) return null;
  const a = Math.atan2(x, -z) / RAD;
  if (r > STEPS.at[0] && between(a, STEPS.from, STEPS.to)) return -DEEP + (DEEP * STEPS.at.filter((s) => r > s).length) / STEPS.at.length;
  if (r > FLOOR) return null;
  return -DEEP * (1 - ramp(r, a));
}
function ramp(r, a) {
  const up = Math.min(1, Math.max(0, (r - (WALL[0] - RAMP)) / RAMP));
  if (!up) return 0;
  let most = 0;
  for (const m of MOUTHS) {
    const off = Math.abs(((a - m.a + 540) % 360) - 180) * RAD * r;
    most = Math.max(most, Math.min(1, Math.max(0, (m.half + SIDE - off) / SIDE)));
  }
  return up * most;
}

const SIDES = 48;
/** The round as convex pieces of four corners, for terrain-trenches.js: the smooth ground lies across it like a lid. */
export function holes() {
  const world = (...corners) => corners.flatMap(inWorld), out = [], one = 180 / SIDES;
  for (let i = 0; i < SIDES; i++) out.push(world(polar(i * one, WALL[0] + 0.1), polar((i + 1) * one, WALL[0] + 0.1), polar(-(i + 1) * one, WALL[0] + 0.1), polar(-i * one, WALL[0] + 0.1)));
  for (let a = STEPS.from, n = 10, w = (STEPS.to - STEPS.from) / n, i = 0; i < n; i++, a += w) out.push(world(polar(a, 14.5), polar(a + w, 14.5), polar(a + w, STEPS.out - 0.05), polar(a, STEPS.out - 0.05)));
  return out;
}

/** The gravel of the round as corners x, y, z of triangles, local to the pool. */
export function gravel() {
  const out = [], N = 360, rings = [SLABS, 12, 12.6, 13.2, 13.8, 14.4, FLOOR];
  const at = (a, r) => { const [x, z] = polar(a, r); return [x, -DEEP * (1 - ramp(r, a)) + (r === FLOOR ? 0.03 : 0), z]; };
  for (let i = 0; i < N; i++) for (let k = 1; k < rings.length; k++) {
    const a = (i * 360) / N, b = ((i + 1) * 360) / N, A = at(a, rings[k - 1]), B = at(b, rings[k - 1]), C = at(b, rings[k]), D = at(a, rings[k]);
    out.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  return out;
}

/** Outlines of the walls, in pieces: with the pool and the tables they are what stops riders and walkers. */
export function solids() {
  const out = [], pieces = (from, to, r0, r1) => {
    const n = Math.max(1, Math.round((to - from) / 6)), w = (to - from) / n;
    for (let i = 0; i < n; i++) { const a = from + i * w; out.push(Float64Array.from([polar(a, r0), polar(a + w, r0), polar(a + w, r1), polar(a, r1)].flatMap(inWorld))); }
  };
  for (const [a, b] of WALLS) pieces(a, b, WALL[0] - 0.05, WALL[1] + 0.1);
  for (const [a, b] of OUTER.walls) pieces(a, b, OUTER.r - OUTER.wide, OUTER.r);
  for (const a of BESIDE) pieces(a - 0.85, a + 0.85, 14.6, STEPS.out + 0.25);
  return out;
}

export function buildSquare(THREE, p) {
  // Faces turned towards `face`, whichever way round their corners are given
  const quad = (hex, face, A, B, C, D) => {
    const u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    p.tris(n[0] * face[0] + n[1] * face[1] + n[2] * face[2] > 0 ? [...A, ...B, ...C, ...A, ...C, ...D] : [...A, ...C, ...B, ...A, ...D, ...C], hex);
  };
  const at = (a, r, y) => { const [x, z] = polar(a, r); return [x, y, z]; }, UP = [0, 1, 0];
  /** A piece of ring from angle a to b. y0, y1: its foot and top. step: degrees between two corners. */
  const arc = (hex, a, b, r0, r1, y0, y1, { step = 2.5, gap = 0, ground = false } = {}) => {
    const n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const c = a + i * w + gap / 2, d = a + (i + 1) * w - gap / 2, mid = polar((c + d) / 2, 1), out = [mid[0], 0, mid[1]], within = [-mid[0], 0, -mid[1]];
      const [f, g] = ground ? [c, d].map((q) => p.ground(...polar(q, r0))) : [0, 0];
      quad(hex, UP, at(c, r0, y1 + f), at(d, r0, y1 + g), at(d, r1, y1 + g), at(c, r1, y1 + f));
      if (y0 >= y1) continue;
      quad(hex, within, at(c, r0, y0 + f), at(d, r0, y0 + g), at(d, r0, y1 + g), at(c, r0, y1 + f));
      quad(hex, out, at(c, r1, y0 + f), at(d, r1, y0 + g), at(d, r1, y1 + g), at(c, r1, y1 + f));
      const [ex, ez] = polar((c + d) / 2 + 90, 1);
      if (gap || i === 0) quad(hex, [-ex, 0, -ez], at(c, r0, y0 + f), at(c, r1, y0 + f), at(c, r1, y1 + f), at(c, r0, y1 + f));
      if (gap || i === n - 1) quad(hex, [ex, 0, ez], at(d, r0, y0 + g), at(d, r1, y0 + g), at(d, r1, y1 + g), at(d, r0, y1 + g));
    }
  };

  // No grass on any of it
  for (let i = 0; i < 12; i++) p.bare(polar(i * 15, STEPS.out), polar((i + 1) * 15, STEPS.out), polar(i * 15 + 195, STEPS.out), polar(i * 15 + 180, STEPS.out));

  // The pool: a rim of cut stone in pieces, water a hand deep, and the white grating that divides it
  const rim = -DEEP + 0.42;
  arc(CUT, 0, 360, POOL, POOL + RIM, -DEEP - 0.1, rim, { step: 3.75 });
  for (let a = 0; a < 360; a += 15) p.add(new THREE.BoxGeometry(0.012, 0.012, RIM + 0.02), DARK, new THREE.Matrix4().makeRotationY(-a * RAD).setPosition(...at(a, POOL + RIM / 2, rim - 0.003))); // joints
  p.cyl(POOL + 0.02, POOL + 0.02, 0.04, 72, POOL_FLOOR, 0, WATER - 0.02, 0);
  arc(PALE, 0, 360, POOL + RIM - 0.02, SLABS, 0, -DEEP + 0.012, { step: 3.75 }); // slabs
  for (const [ax, az, bx, bz] of [[-8.75, 1.05, -JET.r - 0.25, JET.z + 0.1], [JET.r + 0.25, JET.z - 0.05, 8.8, 0.3]]) {
    const L = Math.hypot(bx - ax, bz - az), turn = new THREE.Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax));
    p.add(new THREE.BoxGeometry(L, 0.03, 0.26), GRATE, turn.clone().setPosition((ax + bx) / 2, WATER + 0.008, (az + bz) / 2));
    for (let d = 0.5; d < L; d += 0.5) p.add(new THREE.BoxGeometry(0.012, 0.012, 0.26), STEEL, turn.clone().setPosition(ax + ((bx - ax) * d) / L, WATER + 0.021, az + ((bz - az) * d) / L));
  }
  p.cyl(JET.r + 0.2, JET.r + 0.2, 0.02, 24, CUT, 0, WATER + 0.004, JET.z);
  for (const [x, z] of [...NOZZLES, [0, JET.z]]) p.cyl(0.03, 0.045, 0.1, 6, STEEL, x, WATER + 0.05, z);

  // Three steps to the café between two short walls
  STEPS.at.forEach((r, i) => arc(TREAD, STEPS.from, STEPS.to, r, STEPS.at[i + 1] ?? STEPS.out, -DEEP - 0.1, -DEEP + (DEEP * (i + 1)) / STEPS.at.length + (i === 2 ? 0.045 : 0)));
  for (const a of BESIDE) arc(GRANITE, a - 0.85, a + 0.85, 14.6, STEPS.out + 0.25, -DEEP - 0.2, TOP + 0.02, { step: 1.7 });

  // Walls that hold the lawns back, setts behind them, and benches of slats on top that look at the water
  for (const [a, b] of WALLS) {
    arc(GRANITE, a, b, WALL[0], WALL[1], -DEEP - 0.3, TOP);
    arc(CUT, a, b, WALL[1], WALL[1] + 0.32, -0.2, 0.05, { ground: true, step: 1.25, gap: 0.06 });
    const seats = [[a + 2, b - 2]];
    for (const [c, d] of NO_SEAT) if (c > a && d < b) { const last = seats.pop(); seats.push([last[0], c], [d, last[1]]); }
    for (const [c, d] of seats) {
      const wide = { step: 6, gap: 0.12 };
      for (let k = 0; k < 4; k++) arc(SLAT, c, d, WALL[0] - 0.04 + k * 0.115, WALL[0] + 0.055 + k * 0.115, TOP + 0.05, TOP + 0.09, wide);
      for (let k = 0; k < 3; k++) arc(SLAT, c, d, WALL[1] + 0.02 + k * 0.035, WALL[1] + 0.055 + k * 0.035, TOP + 0.2 + k * 0.125, TOP + 0.3 + k * 0.125, wide);
      const n = Math.round((d - c) / 6);
      for (let i = 0; i <= n; i++) { // steel under the seat and up behind the back
        const q = Math.min(d - 0.4, Math.max(c + 0.4, c + ((d - c) * i) / n));
        p.add(new THREE.BoxGeometry(0.05, 0.05, 0.46), STEEL, new THREE.Matrix4().makeRotationY(-q * RAD).setPosition(...at(q, WALL[0] + 0.2, TOP + 0.025)));
        p.limb(at(q, WALL[1] + 0.03, TOP), at(q, WALL[1] + 0.15, TOP + 0.55), 0.022, 0.022, STEEL, 5);
      }
    }
  }

  // The wall towards the streets follows the ground
  for (const [a, b] of OUTER.walls) arc(GRANITE, a, b, OUTER.r - OUTER.wide, OUTER.r, -0.5, OUTER.h, { ground: true, step: 2 });

  // Two paths of pale slabs
  for (const [ax, az, bx, bz, half] of SPOKES) {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.round(L);
    const corner = (i, s) => { const x = ax + (ux * L * i) / n - uz * half * s, z = az + (uz * L * i) / n + ux * half * s; return [x, p.ground(x, z) + 0.05, z]; };
    for (let i = 0; i < n; i++) quad(PALE, UP, corner(i, -1), corner(i + 1, -1), corner(i + 1, 1), corner(i, 1));
  }
}

/** Where the water is thrown up. The tall jet stands in the middle of the ring. */
const JET = { z: 0.3, r: 1.15 };
const NOZZLES = Array.from({ length: 8 }, (_, i) => { const [x, z] = polar(i * 45 + 20, i % 2 ? JET.r : JET.r * 0.5); return [x, z + JET.z]; });
const BUBBLES = [[-3.4, 3.6, 0.35], [-2.2, 4.9, 0.6], [-0.6, 5.8, 0.3], [1.2, 5.9, 0.45], [2.9, 5.1, 0.7], [4.2, 3.7, 0.35]]; // x, z, m high
const SPOUTS = [102, -58]; // degrees: where the rim throws water inwards
export function squareWater() {
  const drops = new Drops(), up = ([x, z], high, n, wide, fray) => drops.jet({ ...thrown([x, WATER, z], [x + 0.05, WATER, z], high), floor: WATER }, n, wide, fray);
  up([0, JET.z], 2.3, 320, 0.02, 0.05);
  NOZZLES.forEach((at, i) => { up(at, i % 2 ? 1.45 : 1.95, 150, 0.017, 0.045); drops.splash([at[0], WATER, at[1]], 26, 0.4, 0.2); });
  for (const [x, z, h] of BUBBLES) for (let k = 0; k < 5; k++) up([x + 0.16 * Math.sin(k * 1.26), z + 0.16 * Math.cos(k * 1.26)], h * (0.75 + 0.5 * hash(k, x + 9)), 16, 0.013, 0.09);
  for (const a of SPOUTS) for (let k = -7; k <= 7; k++) {
    const q = a + k * 1.25, from = around(Math.PI - q * RAD, POOL - 0.02, WATER + 0.14), to = around(Math.PI - q * RAD, POOL - 1.9 - 0.3 * hash(k, a), WATER);
    drops.jet(thrown(from, to, 0.22), 26, 0.012, 0.03);
    drops.splash(to, 8, 0.25, 0.12);
  }
  return drops;
}

/** The café in the outline of the map, `ring` as local corners: dark frames and glass from the floor to the eaves, and a low roof whose sides meet in one point. */
export function buildCafe(THREE, p, ring, drop) {
  const eaves = 2.9, peak = [0.2, 4.35, -1.2], n = ring.length, turn = ring.reduce((s, [x, z], i) => { const [u, v] = ring[(i + 1) % n]; return s + x * v - u * z; }, 0) > 0 ? 1 : -1;
  p.prism(ring, -drop, 0.1, PLINTH, PLINTH);
  p.prism(ring, 0.1, 0.32, DARK, DARK);
  p.prism(ring, 0.32, eaves, GLASS, DARK);
  const sides = ring.map(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % n], L = Math.hypot(bx - ax, bz - az); return { ax, az, L, ux: (bx - ax) / L, uz: (bz - az) / L, ox: (turn * (bz - az)) / L, oz: (-turn * (bx - ax)) / L }; });
  const front = sides.reduce((s, t) => (t.az + (t.uz * t.L) / 2 > s.az + (s.uz * s.L) / 2 ? t : s)); // looks at the pool
  for (const side of sides) {
    const { ax, az, L, ux, uz, ox, oz } = side, m = Math.max(1, Math.round(L / 1.15)), basis = new THREE.Matrix4().makeRotationY(-Math.atan2(uz, ux));
    const bar = (w, h, d, along, y) => p.add(new THREE.BoxGeometry(w, h, d), DARK, basis.clone().setPosition(ax + ux * along + ox * 0.03, y, az + uz * along + oz * 0.03));
    for (let i = 0; i <= m; i++) bar(0.09, eaves - 0.3, 0.1, (L * i) / m, (eaves + 0.3) / 2);
    bar(L, 0.08, 0.1, L / 2, 2.2); bar(L, 0.36, 0.14, L / 2, eaves - 0.18); bar(L, 0.1, 0.12, L / 2, 0.36);
    if (side !== front) continue;
    const w = L / m, mid = w * (Math.floor(m / 2) + 0.5); // a glass door with a dark foot, in the bay in the middle
    for (const s of [-1, 1]) bar(0.13, 2.1, 0.16, mid + s * (w / 2 - 0.1), 1.15);
    bar(w, 0.24, 0.16, mid, 0.22);
    p.add(new THREE.BoxGeometry(0.035, 0.7, 0.05), STEEL, basis.clone().setPosition(ax + ux * (mid + w / 2 - 0.24) + ox * 0.14, 1.15, az + uz * (mid + w / 2 - 0.24) + oz * 0.14));
  }
  const eave = p.grow(ring, 0.55);
  p.prism(eave, eaves, eaves + 0.2, DARK, DARK);
  const roof = [];
  eave.forEach(([ax, az], i) => { const [bx, bz] = eave[(i + 1) % n], A = [ax, eaves + 0.2, az], B = [bx, eaves + 0.2, bz]; roof.push(...(turn > 0 ? [...B, ...A] : [...A, ...B]), ...peak); });
  p.tris(roof, ROOF);
  p.cyl(0.22, 0.22, 0.7, 10, STEEL, peak[0] + 0.9, peak[1] - 0.1, peak[2] - 0.8);
}

/** Parasols, tables and chairs in front of the café: x, z from the pool, and the colour of the cloth. */
const TABLES = [[-7.4, -19.6, CLOTH], [-3, -19.15, RED], [0.6, -19.6, RED], [6.2, -20.6, RED], [7.4, -23.6, CLOTH]];
export const TABLE_ROOM = 0.95; // m round a table with its chairs that nobody walks through
export const tablesInWorld = () => TABLES.map(inWorld);
export function buildTables(p) {
  for (const [x, z, cloth] of TABLES) {
    const y = p.ground(x, z), ring = (r) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8 + 1 / 16) * 360, [u, v] = polar(a, r); return [x + u, z + v]; });
    p.cyl(0.024, 0.024, 2.5, 6, STEEL, x, y + 1.25, z); p.cyl(0.26, 0.28, 0.07, 10, STEEL, x, y + 0.075, z);
    p.walls(ring(1.35), y + 2.12, y + 2.5, cloth, ring(0.04)); p.walls(ring(1.35), y + 2.0, y + 2.12, cloth);
    p.cyl(0.4, 0.4, 0.03, 14, TABLE, x, y + 0.74, z);
    for (let k = 0; k < 3; k++) {
      const a = k * 120 + x * 40, [u, v] = polar(a, 0.75), [bu, bv] = polar(a, 0.95);
      p.cyl(0.21, 0.21, 0.035, 8, TABLE, x + u, y + 0.46, z + v);
      for (let q = 0; q < 4; q++) { const [du, dv] = polar(a + 45 + q * 90, 0.18); p.limb([x + u + du, y + 0.04, z + v + dv], [x + u + du * 0.8, y + 0.45, z + v + dv * 0.8], 0.012, 0.012, STEEL, 4); }
      const [ou, ov] = polar(a + 90, 0.17);
      for (const h of [0.62, 0.76]) p.limb([x + bu - ou, y + h, z + bv - ov], [x + bu + ou, y + h, z + bv + ov], 0.02, 0.02, TABLE, 5);
      for (const s of [-1, 1]) p.limb([x + bu + ou * s, y + 0.44, z + bv + ov * s], [x + bu + ou * s, y + 0.8, z + bv + ov * s], 0.012, 0.012, STEEL, 4);
    }
  }
}

/** One of the two huts: upright ribs of dark wood on a plinth, a door, and a flat roof that juts out, one of them green. ring: local corners, h: m. */
export function buildHut(THREE, p, ring, h, drop, green) {
  const at = (k) => ring.map(([x, z]) => { const l = Math.hypot(x, z); return [x * (1 + k / l), z * (1 + k / l)]; });
  p.prism(ring, -drop, 0.25, PLINTH, PLINTH);
  p.prism(ring, 0.25, h, CLAD, CLAD);
  p.prism(at(0.45), h, h + 0.24, DARK, DARK);
  p.prism(at(0.36), h + 0.24, h + 0.3, green ? SEDUM : ROOF, green ? SEDUM : ROOF);
  // The door is in the side that looks at the pool
  const sides = ring.map((a, i) => { const b = ring[(i + 1) % ring.length]; return { mx: (a[0] + b[0]) / 2, mz: (a[1] + b[1]) / 2, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }), front = sides.reduce((s, t) => (t.mz < s.mz ? t : s));
  const l = Math.hypot(front.mx, front.mz), door = (w, high, out, hex, y) => p.add(new THREE.BoxGeometry(w, high, 0.06), hex, new THREE.Matrix4().makeRotationY(-front.a).setPosition(front.mx * (1 + out / l), y, front.mz * (1 + out / l)));
  door(1.12, 2.2, 0.03, STEEL, 1.1); door(0.96, 2.08, 0.05, DARK, 1.06); door(0.04, 0.2, 0.1, GRATE, 1.05);
}
