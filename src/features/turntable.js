// The turntable in front of the railway's roundhouse in Sävenäs (T10): a round pit with a bridge that carries one track across it, and turns.
// Middle, size and walkways are read off the city's aerial photo of 2025 (docs/reference/trams-and-tracks.md); how deep the
// pit is, off the shadow of its wall, and the city's survey of the ground says the same. The girders under the bridge, the railings and what the hut looks like are guesses.
import { flatToXZArray } from '../core/geo.js';
import { createSites, paint } from '../core/landmark-kit.js';

const X = 3086.1, Z = -2022.6, TURN = (8 * Math.PI) / 180; // the bridge points this far north of east: about 11 degrees on the photo, but so it meets a track of the map at either end
const R = 9.9, RIM = 0.75, DEEP = 1.5, TOP = 0.12, BANK = 2.6; // m: the pit, the concrete round it, the floor below the yard, the concrete above it, the bank beside it
const SIDES = 48, ENDS = 40;           // of the ring; m from the middle in which tracks end at the pit or at a gate, not at a buffer stop
const LONG = 9.42;                     // m from the middle to an end of the bridge: the track from the west ends there
const RAIL = 0.27, GAUGE = 0.72;       // m above the ground; middle of the bridge to the middle of a rail: as railway tracks have them (core/rail-look.js)
// Where the wall of the roundhouse stands before each track that ends there: two points of it, x and z, as far apart as the gate is wide.
// The other gates, without a track, are doors of the house itself (buildings/districts/entrances.js).
const GATES = [
  [3055.96, -2006.97, 3057.5, -2003.82], [3057.83, -2003.15, 3060, -2000.42], [3060.65, -1999.65, 3062.9, -1996.98], [3063.29, -1996.52, 3066.06, -1994.39],
  [3067.17, -1993.54, 3069.48, -1991.78], [3069.64, -1991.65, 3072.16, -1990.24], [3118.07, -2007.64, 3119.42, -2010.85], [3119.76, -2012.62, 3120.41, -2016.06],
  [3120.65, -2017.33, 3120.85, -2020.82], [3120.49, -2025.68, 3119.64, -2029.07], [3119.51, -2029.45, 3118.39, -2032.76],
];
const HIGH = 4.3; // m

const CONCRETE = paint('#a9a498', 'concrete'), WALL = paint('#8d887d', 'step'), RUST = paint('#5a4638', 0), SHINE = paint('#a5a19b', 0);
const STEEL = paint('#565b5c', 0), PLATE = paint('#7f8789', 0), PALE = paint('#b4aa9a', 0), TIMBER = paint('#5d4c3e', 'wood'), HUT = paint('#7c8482', 0), PANE = paint('#36444f', 'pane'), ZINC = paint('#a3a8a6', 0), LEAF = paint('#737a7c', 0), JOINT = paint('#565c5e', 0), FRAME = paint('#3f4648', 0);

export default {
  name: 'turntable',
  order: 9.5, // before bridges and streets; terrain-trenches.js opens the ground, buffer-stops.js asks for the ends of the tracks
  async init(ctx) {
    if (!ctx.terrain) return;
    (ctx.trackEnds ??= []).push({ x: X, z: Z, r: ENDS });
    const { segments } = await ctx.load('roads'), tracks = tracksToPit(segments);
    const { site, solid, circle, noGrass } = await createSites(ctx, 'turntable', { flood: 0.3 });
    (ctx.groundHoles ??= []).push(...strips(R + RIM - 0.05).map((q) => q.flatMap(([x, z]) => [X + x, Z + z])));
    const model = site('The turntable in Sävenäs', X, Z, TURN, circle(X, Z, R + RIM, 32), (p) => build(p, tracks));
    const level = model.position.y, bank = bankOf(ctx.heightAt.bind(ctx), level);
    const earth = new ctx.THREE.Mesh(floor(ctx.THREE, bank, level), ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ color: '#85776a' }), 'gravel'));
    earth.name = 'turntable-earth';
    earth.receiveShadow = true;
    ctx.scene.add(earth);
    model.userData.maxDist = earth.userData.maxDist = 1500;
    solid(X, Z, R + 0.2, 24);
    const reach = R + RIM + BANK, box = { minx: X - reach, minz: Z - reach, maxx: X + reach, maxz: Z + reach };
    let raised = false; // from the first frame on, when everything on the ground has been laid on the ground of the map
    ctx.onUpdate(() => { if (!raised) { raised = true; ctx.raiseGround((x, z, h) => onBank(bank, level, x, z, h), box); } });
    noGrass();
  },
};

/** A disc round the middle in strips of four corners. */
const strips = (r) => Array.from({ length: SIDES / 2 }, (_, i) => [[i, 1], [i + 1, 1], [i + 1, -1], [i, -1]].map(([k, side]) => { const a = (k / SIDES) * 2 * Math.PI; return [Math.cos(a) * r, side * Math.sin(a) * r]; }));

/** The tracks of the map that end at the pit: [x, z of the end, x, z of the point before it]. */
function tracksToPit(segments) {
  const out = [];
  for (const s of segments) {
    if (s.t !== 'rail' || s.tu) continue;
    const p = flatToXZArray(s.p), n = p.length;
    for (const end of [[p[0], p[1], p[2], p[3]], [p[n - 2], p[n - 1], p[n - 4], p[n - 3]]]) if (Math.hypot(end[0] - X, end[1] - Z) < R + 2) out.push(end);
  }
  return out;
}

/** From the world to the model's own metres. */
const local = (x, z) => [(x - X) * Math.cos(TURN) - (z - Z) * Math.sin(TURN), (x - X) * Math.sin(TURN) + (z - Z) * Math.cos(TURN)];

const at = (r, i) => { const a = (i / SIDES) * 2 * Math.PI; return [X + Math.cos(a) * r, Z + Math.sin(a) * r]; };

/** Where the ground beside the pit lies lower than the concrete, a bank leads up to it: how high its foot is at each corner, or NaN where there is none. */
function bankOf(heightAt, level) {
  const low = Array.from({ length: SIDES }, (_, i) => level + TOP - Math.min(...[0, 1, 2].map((k) => heightAt(...at(R + RIM + (BANK * k) / 2, i)))) > 0.2);
  return low.map((here, i) => (here || low[(i + 1) % SIDES] || low[(i + SIDES - 1) % SIDES] ? heightAt(...at(R + RIM + BANK, i)) - 0.02 : NaN));
}

/** The height of the bank and of the concrete above it at (x, z), or h where the ground is higher. */
function onBank(bank, level, x, z, h) {
  const r = Math.hypot(x - X, z - Z), out = Math.max(0, (r - R - RIM) / BANK);
  if (r < R || out > 1) return h;
  const turn = ((Math.atan2(z - Z, x - X) / (2 * Math.PI) + 1) % 1) * SIDES, i = Math.floor(turn) % SIDES, foot = bank[i] + (bank[(i + 1) % SIDES] - bank[i]) * (turn - Math.floor(turn));
  const y = level + TOP - 0.03 + (foot - level - TOP + 0.03) * out;
  return y > h ? y : h; // also where foot is NaN
}

/** The bottom of the pit, which falls a little towards the drain in the middle, and the bank. */
function floor(THREE, bank, level) {
  const pos = [];
  const foot = (i) => { const [x, z] = at(R + RIM + BANK, i); return [x, bank[i % SIDES], z]; };
  const rim = (i) => { const [x, z] = at(R + RIM - 0.05, i); return [x, level + TOP - 0.03, z]; };
  for (let i = 0; i < SIDES; i++) {
    const [ax, az] = at(R, i), [bx, bz] = at(R, i + 1);
    pos.push(X, level - DEEP - 0.12, Z, bx, level - DEEP, bz, ax, level - DEEP, az);
    if (bank[i] + bank[(i + 1) % SIDES]) pos.push(...rim(i), ...rim(i + 1), ...foot(i + 1), ...rim(i), ...foot(i + 1), ...foot(i));
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function build(p, tracks) {
  const ring = (r, y, i) => { const a = (i / SIDES) * 2 * Math.PI; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  /** A band round the middle, from radius a at height ya to radius b at height yb; level ones face up if a is the outer one, upright ones face the middle if ya is the upper one. */
  const band = (hex, a, ya, b, yb) => {
    const out = [];
    for (let i = 0; i < SIDES; i++) { const A = ring(a, ya, i), B = ring(a, ya, i + 1), C = ring(b, yb, i + 1), D = ring(b, yb, i); out.push(...A, ...C, ...B, ...A, ...D, ...C); }
    p.tris(out, hex);
  };
  // The concrete round the pit is level towards it, and rises to the ground outside where that is higher.
  const outer = Array.from({ length: SIDES }, (_, i) => { const [x, , z] = ring(R + RIM, 0, i); return [x, Math.max(TOP, p.ground(x, z) + 0.04), z, p.ground(x, z) - 0.3]; });
  for (let i = 0; i < SIDES; i++) {
    const [a, b] = [outer[i], outer[(i + 1) % SIDES]], [A, B] = [a.slice(0, 3), b.slice(0, 3)], [C, D] = [ring(R, TOP, i + 1), ring(R, TOP, i)], [E, F] = [[a[0], a[3], a[2]], [b[0], b[3], b[2]]];
    p.tris([...A, ...C, ...B, ...A, ...D, ...C, ...E, ...A, ...B, ...E, ...B, ...F], CONCRETE);
  }
  band(WALL, R, TOP, R, -DEEP);
  band(CONCRETE, R - 0.35, -DEEP + 0.12, R - 1.15, -DEEP + 0.12); // the ledge under the ring of rail on which the ends of the bridge run
  band(CONCRETE, R - 1.15, -DEEP + 0.12, R - 1.15, -DEEP - 0.1);
  band(RUST, R - 0.7, -DEEP + 0.12, R - 0.7, -DEEP + 0.26);
  band(SHINE, R - 0.7, -DEEP + 0.26, R - 0.77, -DEEP + 0.26);
  band(RUST, R - 0.77, -DEEP + 0.26, R - 0.77, -DEEP + 0.12);

  for (const q of strips(R + RIM)) p.bare(...q); // no grass

  // The map ends the tracks a little before the pit: their rails go on over the concrete, to the bridge or to the wall.
  for (const [ax, az, bx, bz] of tracks) {
    const a = local(ax, az), b = local(bx, bz), l = Math.hypot(a[0] - b[0], a[1] - b[1]), u = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], y = p.ground(...a) + RAIL;
    for (const s of [-GAUGE, GAUGE]) {
      const from = [a[0] - u[1] * s, a[1] + u[0] * s], stop = Math.abs(from[1]) < 2.3 ? LONG + 0.04 : R;
      let d = 0;
      while (d < 2 && (stop === R ? Math.hypot(from[0] + u[0] * d, from[1] + u[1] * d) : Math.abs(from[0] + u[0] * d)) > stop) d += 0.02;
      const bar = (w) => [[0, -w], [d, -w], [d, w], [0, w]].map(([q, o]) => [from[0] + u[0] * q - u[1] * o, from[1] + u[1] * q + u[0] * o]);
      if (d) { p.prism(bar(0.03), 0, y - 0.012, RUST, RUST); p.prism(bar(0.034), y - 0.012, y, SHINE, SHINE); }
    }
  }

  // The bridge: two girders, deeper in the middle, on a pivot, with the track between two walkways.
  const L = LONG, box = p.block;
  for (const s of [-1, 1]) box(Math.min(s * (L + 0.03), s * R), Math.max(s * (L + 0.03), s * R), -DEEP, TOP - 0.02, -2.3, 2.3, CONCRETE); // where the tracks end, the wall stands closer
  p.cyl(0.8, 1, 0.4, 20, CONCRETE, 0, -DEEP + 0.08, 0);
  p.cyl(0.45, 0.5, 0.35, 16, STEEL, 0, -DEEP + 0.42, 0);
  for (const z of [-0.95, 0.95]) {
    const side = [[-L, 0], [L, 0], [L, -0.55], [3.6, -0.95], [-3.6, -0.95], [-L, -0.55]];
    for (const s of [-1, 1]) for (let i = 1; i < side.length - 1; i++) {
      const t = [side[0], side[i], side[i + 1]].map(([x, y]) => [x, y, z + s * 0.02]);
      p.tris((s > 0 ? [t[0], t[2], t[1]] : t).flat(), STEEL);
    }
    box(-L, L, -0.03, 0.02, z - 0.16, z + 0.16, STEEL);
    box(-3.6, 3.6, -0.97, -0.93, z - 0.16, z + 0.16, STEEL);
    for (const s of [-1, 1]) p.limb([s * 3.6, -0.95, z], [s * L, -0.55, z], 0.05, 0.05, STEEL, 4);
    for (let x = -9; x <= 9; x += 1.5) box(x - 0.02, x + 0.02, Math.abs(x) > 5 ? -0.6 : -0.93, 0, z - 0.12, z + 0.12, STEEL);
  }
  for (let x = -9; x <= 9; x += 3) box(x - 0.08, x + 0.08, -0.5, -0.2, -3.5, 2.2, STEEL); // they carry the walkways too
  for (const s of [-1, 1]) for (const z of [-0.95, 0.95]) p.limb([s * (R - 0.74), -DEEP + 0.6, z - 0.08], [s * (R - 0.74), -DEEP + 0.6, z + 0.08], 0.34, 0.34, RUST, 16); // wheels
  for (let x = -L + 0.2; x < L; x += 0.62) box(x - 0.12, x + 0.12, 0.02, 0.1, -1.25, 1.25, TIMBER);
  for (const z of [-GAUGE, GAUGE]) {
    box(-L, L, 0.1, RAIL - 0.012, z - 0.03, z + 0.03, RUST);
    box(-L, L, RAIL - 0.012, RAIL, z - 0.034, z + 0.034, SHINE);
  }
  // Walkways: wide and of grey sheet in the north, narrow and pale in the south, with a landing at its western end.
  for (let x = -L; x < 4.6; x += 1.42) box(x + 0.015, Math.min(x + 1.405, 4.6), 0.06, 0.16, -3.5, -1.35, PLATE);
  box(4.6, L * 0.92, 0.04, 0.14, -3.5, -1.35, PALE);
  box(-L * 0.97, L * 0.97, 0.06, 0.16, 1.35, 2.3, PALE);
  box(-L * 0.9, -4.6, 0.06, 0.16, 2.3, 3.9, PALE);
  for (const x of [-8.4, -5]) p.limb([x, -0.5, 1], [x, 0.05, 3.7], 0.06, 0.06, STEEL, 4);
  const rail = (line, step = 1.6) => line.slice(1).forEach((b, k) => {
    const a = line[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), P = (i, h) => [a[0] + ((b[0] - a[0]) * i) / n, 0.16 + h, a[1] + ((b[1] - a[1]) * i) / n];
    for (let i = k ? 1 : 0; i <= n; i++) p.limb(P(i, 0), P(i, 1.05), 0.025, 0.025, ZINC, 5);
    for (const h of [0.55, 1.05]) p.limb(P(0, h), P(n, h), 0.022, 0.022, ZINC, 5);
  });
  rail([[-L * 0.92, -3.42], [L * 0.9, -3.42]]);
  rail([[L * 0.95, 2.24], [-4.6, 2.24], [-4.6, 3.84], [-L * 0.88, 3.84]]);

  // The hut of whoever turns it, and the motor on the landing.
  box(5.2, 7, 0.14, 2.35, -3.3, -1.75, HUT);
  box(5.05, 7.15, 2.35, 2.45, -3.45, -1.6, STEEL);
  for (const [x0, x1, z0, z1] of [[5.4, 6.8, -1.76, -1.735], [5.4, 6.8, -3.315, -3.29], [5.185, 5.21, -3.1, -1.95], [6.99, 7.015, -3.1, -1.95]]) box(x0, x1, 1.2, 2.1, z0, z1, PANE);
  box(-8, -6.8, 0.16, 0.85, 2.7, 3.5, STEEL);

  for (const g of GATES) gate(p, g);
}

/** A gate of two leaves of sheet in a frame of steel, flat before the wall, which may bend behind it. */
function gate(p, [ax, az, bx, bz]) {
  const a = local(ax, az), b = local(bx, bz), w = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n = -u[1] * m[0] + u[0] * m[1] < 0 ? [-u[1], u[0]] : [u[1], -u[0]]; // towards the turntable
  const y = Math.min(p.ground(...a), p.ground(...b)), half = w / 2;
  const slab = (s0, s1, y0, y1, out, hex) => p.prism([[s0, -0.1], [s1, -0.1], [s1, out], [s0, out]].map(([s, o]) => [m[0] + u[0] * s + n[0] * o, m[1] + u[1] * s + n[1] * o]), y + y0, y + y1, hex, hex);
  slab(-half + 0.1, half - 0.1, 0, HIGH - 0.1, 0.05, JOINT); // what shows between the leaves, not the wall
  for (const s of [-1, 1]) {
    const [from, to] = s < 0 ? [-half + 0.14, -0.015] : [0.015, half - 0.14];
    slab(...(s < 0 ? [-half, from] : [to, half]), -0.2, HIGH, 0.16, FRAME);
    slab(from, to, 0.04, HIGH - 0.16, 0.08, LEAF);
    for (const h of [1.1, 2.15, 3.2]) slab(from, to, h, h + 0.05, 0.1, JOINT);
  }
  slab(-half - 0.05, half + 0.05, HIGH - 0.16, HIGH + 0.06, 0.2, FRAME);
}
