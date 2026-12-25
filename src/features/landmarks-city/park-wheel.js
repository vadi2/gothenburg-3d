// The big white wheel on the hill in the amusement park: 60 m high, 42 closed cabins between two flat rims, eight legs. Its place, the way it faces, its
// feet and the white sail beside it are read off the city's aerial photos of 2015 to 2025 (all agree on the feet), rims, spokes and cabins off a photo.
// Guesses: the deck and its railing. No logos.
import { C, paint } from '../../core/landmark-kit.js';
import { addWaiting } from './wheel-people.js';

const WHEEL = { x: 1368.9, z: 1245, rot: Math.PI / 4, r: 27, hub: 31, cabins: 42, spin: 0.035 }; // rad/s
const RIM = 1.25, AXLE = 2.75; // m from the middle to a rim and to the legs' heads
const FEET = [12.1, 9.3, 1.9]; // m along the wheel, across it to the outer feet and to the inner ones
const SWEEP = [[-22, -3], [22, -3], [22, 3], [-22, 3]]; // where the cabins pass lower than a tree is high
// The sail over the queue: its tips [along, across, height], and its peak.
const TIPS = [[3.2, 2.6, 4], [3.6, 10.1, 3], [-5.6, 11, 3], [-7.9, 6.7, 3], [-4.6, 2.3, 4]], PEAK = [-1.6, 4.7, 6.6];

const flat = (hex) => paint(hex, 0);
const LEG = flat('#e6e8e6'), CANVAS = flat('#eceae4'), SHELL = flat('#e9ebea'), SHADE = flat('#b9bdbd'), PANE = paint('#1d242b', 'pane'), AMBER = paint('#c98d3c', 'glass'), PLINTH = C.graniteDark;

function buildBase(p, drop, { lantern, face, lights }) {
  const [along, out, near] = FEET, { hub } = WHEEL;
  p.block(-9, 9, -drop, 0.9, -4, 4, PLINTH); // boarding deck
  p.block(-9, 9, 0.9, 1, -4, 4, paint('#857a6c', 'wood')); // grey from the weather
  for (const s of [-1, 1]) {
    p.steps(-6.5, s * 4, 0, s, 3, 1, 0.4);
    for (const e of [-1, 1]) for (const [z, wide, high] of [[out, 0.46, 0.4], [near, 0.36, 0.3]]) {
      const y = p.ground(e * along, s * z) + 0.35;
      p.box(1.9, 1.6, 1.9, PLINTH, e * along, y - 0.8, s * z);
      p.cyl(0.7, 0.75, 0.16, 12, C.steel, e * along, y + 0.08, s * z); // bolted shoe
      p.limb([e * along, y, s * z], [e * 0.5, hub, s * AXLE], wide, high, LEG, 12);
    }
    p.limb([0, hub, s * (AXLE - 0.5)], [0, hub, s * (AXLE + 0.45)], 0.95, 0.95, LEG, 16);
    for (const [a, b] of [[-9, -8.1], [-4.9, 9]]) { // railing, open at the steps
      for (const y of [1.5, 2]) p.limb([a, y, s * 3.9], [b, y, s * 3.9], 0.04, 0.04, C.steel, 5);
      for (let i = 0, n = Math.max(1, Math.round((b - a) / 2)); i <= n; i++) p.limb([a + ((b - a) * i) / n, 0.9, s * 3.9], [a + ((b - a) * i) / n, 2, s * 3.9], 0.04, 0.04, C.steel, 5);
    }
    for (const x of [-3.6, 6.4]) { // lamp posts along the railing
      p.cyl(0.05, 0.07, 2.8, 8, C.dark, x, 2.4, s * 3.9); p.box(0.3, 0.12, 0.3, C.dark, x, 1.06, s * 3.9);
      lantern(face(p, x, s * 3.9, 0, -s), 0, 4.02, 0); lights.push(['Park wheel', x, 4.02, s * 3.9, 0, -s]);
    }
  }
  buildSail(p);
}

/** Cloth stretched between its tips and a pole in the middle: edges curve inwards, and it rises ever steeper to the peak. */
function buildSail(p) {
  const [px, pz, top] = PEAK, S = 7, T = 7, out = [];
  TIPS.forEach((a, i) => {
    const b = TIPS[(i + 1) % TIPS.length];
    const at = (s, t) => {
      const sag = 0.22 * 4 * s * (1 - s), x = a[0] + (b[0] - a[0]) * s, z = a[1] + (b[1] - a[1]) * s, y = a[2] + (b[2] - a[2]) * s, u = sag + (1 - sag) * t;
      return [x + (px - x) * u, y + (top - y) * (0.35 * u + 0.65 * u ** 3), z + (pz - z) * u];
    };
    for (let j = 0; j < S; j++) for (let k = 0; k < T; k++) {
      const q = [at(j / S, k / T), at((j + 1) / S, k / T), at((j + 1) / S, (k + 1) / T), at(j / S, (k + 1) / T)];
      out.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]);
    }
    const foot = p.ground(a[0], a[1]);
    p.limb([a[0], foot - 0.3, a[1]], [a[0], a[2], a[1]], 0.07, 0.06, C.steel, 8);
  });
  p.tris(out, CANVAS);
  p.tris(out.flatMap((_, i) => (i % 9 ? [] : [...out.slice(i, i + 3), ...out.slice(i + 6, i + 9), ...out.slice(i + 3, i + 6)])).map((v, i) => (i % 3 === 1 ? v - 0.02 : v)), CANVAS); // its underside
  p.limb([px, p.ground(px, pz) - 0.3, pz], [px, top + 0.25, pz], 0.1, 0.08, C.steel, 8);
}

/** Rims, lattice spokes and pairs of cables, y = 0 at the axle. */
function buildRotor(THREE, p) {
  const { r, cabins } = WHEEL, hoop = (rr, w, d, z) => p.add(new THREE.LatheGeometry([[rr - w, -d], [rr + w, -d], [rr + w, d], [rr - w, d], [rr - w, -d]].map((v) => new THREE.Vector2(...v)), cabins * 2), C.rim, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0, z), true);
  for (const s of [-1, 1]) hoop(r, 0.26, 0.1, s * RIM);
  p.limb([0, 0, -AXLE], [0, 0, AXLE], 0.7, 0.7, LEG, 16);
  for (const s of [-1, 1]) p.limb([0, 0, s * 1.55], [0, 0, s * 1.85], 1.7, 1.7, LEG, 21);
  for (let i = 0; i < cabins; i++) {
    const a = (i / cabins) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), on = (d, z) => [c * d, q * d, z], half = (d) => 1.7 + (RIM - 1.7) * (d / r);
    p.limb(on(r, -RIM), on(r, RIM), 0.07, 0.07, C.spoke, 5); // the pin a cabin hangs on
    if (i % 2) { for (const s of [-1, 1]) for (const o of [-0.012, 0.012]) p.limb([Math.cos(a + o * 14) * 1.5, Math.sin(a + o * 14) * 1.5, s * 1.7], [Math.cos(a + o) * r, Math.sin(a + o) * r, s * RIM], 0.025, 0.025, C.spoke, 3); continue; }
    for (const s of [-1, 1]) p.limb(on(1.5, s * 1.7), on(r, s * RIM), 0.09, 0.09, C.spoke, 5);
    const STEPS = 13;
    for (let k = 0; k < STEPS; k++) { const d = (v) => 2 + ((r - 2.4) * v) / STEPS, s = k % 2 ? 1 : -1; p.limb(on(d(k), s * half(d(k))), on(d(k + 1), -s * half(d(k + 1))), 0.045, 0.045, C.spoke, 4); }
  }
}

/** A closed cabin like a barrel on its side, y = 0 at its pin: dark glass all round between white ribs, a white tub below, a white frame with the cooler on top. */
function buildCabin(p) {
  const Y = [-2.6, -2.45, -2.05, -1.55, -1.05, -0.62, -0.5], X = [0.62, 0.82, 1.04, 1.12, 1.04, 0.86, 0.74], D = 0.96;
  const ring = (d, k = 1) => [...X.map((x, i) => [x * k, Y[i]]), ...X.map((x, i) => [-x * k, Y[i]]).reverse()];
  const skin = (z0, z1, from, to, hex, k = 1) => { // the curved sides, between two of the heights above
    const t = [];
    for (let i = from; i < to; i++) for (const s of [-1, 1]) {
      const a = [s * X[i] * k, Y[i]], b = [s * X[i + 1] * k, Y[i + 1]], q = [[...a, s * z1], [...a, s * z0], [...b, s * z0], [...b, s * z1]];
      t.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
    }
    p.tris(t, hex);
  };
  const RIB = 0.72;
  skin(-RIB, RIB, 1, 5, PANE, 0.97); skin(-D, D, 0, 1, SHELL); skin(-D, D, 5, 6, SHELL);
  for (const [a, b] of [[-D, -RIB], [RIB, D]]) skin(a, b, 1, 5, SHELL);
  skin(-0.03, 0.03, 1, 5, SHELL, 0.985);
  for (const s of [-1, 1]) { // the flat ends: a white hoop, glass in it, two uprights, the sill
    const outer = ring(D), inner = X.map((x, i) => [x - 0.13, Math.min(-0.66, Math.max(-2.12, Y[i]))]), hole = [...inner, ...inner.map(([x, y]) => [-x, y]).reverse()], t = [], g = [], put = (list, [x, y], z) => list.push(x, y, s * z);
    outer.forEach((a, i) => {
      const k = (i + 1) % outer.length, tri = (list, u, v, w, z) => { put(list, u, z); put(list, s > 0 ? v : w, z); put(list, s > 0 ? w : v, z); };
      tri(t, a, outer[k], hole[k], D); tri(t, a, hole[k], hole[i], D);
      if (i && k) tri(g, hole[0], hole[i], hole[k], D - 0.03);
    });
    p.tris(t, SHELL); p.tris(g, PANE);
    for (const x of [-0.32, 0.32]) p.box(0.07, 1.46, 0.05, SHADE, x, -1.38, s * (D - 0.02));
  }
  p.block(-0.62, 0.62, -2.62, -2.58, -D, D, SHADE); p.block(-0.74, 0.74, -0.52, -0.46, -D, D, SHELL);
  p.block(-0.45, 0.45, -0.46, -0.2, -0.5, 0.5, SHADE); // the cooler
  for (const z of [-0.8, 0.8]) for (const x of [-0.62, 0.62]) p.limb([x, -0.46, z], [0, 0, z], 0.06, 0.06, SHELL, 5);
  p.box(0.5, 0.05, 0.05, AMBER, 0, -0.43, 0.55); p.box(0.5, 0.05, 0.05, AMBER, 0, -0.43, -0.55);
}

/** `sites`: what createSites() returned; `tools`: the lanterns of landmarks-city.js. */
export function addParkWheel(ctx, { kit, mat, site, solid }, tools) {
  const { THREE } = ctx, { x, z, rot, r, hub, cabins, spin } = WHEEL, cos = Math.cos(rot), sin = Math.sin(rot);
  const world = ([a, b]) => [x + a * cos + b * sin, z - a * sin + b * cos], deck = [[-9, -4], [9, -4], [9, 4], [-9, 4]].flatMap(world);
  ctx.addCollider(Float64Array.from(deck), 'landmark');
  for (const a of [-1, 1]) for (const b of [-1, 1]) { solid(...world([a * FEET[0], b * FEET[1]]), 1.1, 8); solid(...world([a * FEET[0], b * FEET[2]]), 1.1, 8); }
  for (const [a, b] of [...TIPS, PEAK]) if (Math.abs(b) > 4.2) solid(...world([a, b]), 0.12, 6);
  const swept = { r: [SWEEP.map(world).flatMap(([e, s]) => [e * 10, -s * 10])], h: 300, c: null };
  (ctx.modelled ??= []).push({ ...swept, open: 1 }); (ctx.treeWalls ??= []).push(swept); // no tree where the cabins pass
  const base = site('Park wheel', x, z, rot, deck, (p, drop) => buildBase(p, drop, tools), (mean, max) => max);

  const parts = kit.parts(), cab = kit.parts();
  buildRotor(THREE, parts); buildCabin(cab);
  const rotor = new THREE.Mesh(parts.merge(), mat), hung = new THREE.InstancedMesh(cab.merge(), mat, cabins);
  hung.frustumCulled = false;
  for (const m of [rotor, hung]) { m.position.set(0, hub, 0); m.castShadow = true; base.add(m); }
  const m = new THREE.Matrix4();
  let angle = 0;
  const turn = (dt) => {
    angle = (angle + dt * spin) % (Math.PI * 2);
    rotor.rotation.z = angle;
    for (let i = 0; i < cabins; i++) { const a = angle + (i / cabins) * Math.PI * 2; hung.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0)); }
    hung.instanceMatrix.needsUpdate = true;
  };
  turn(0);
  ctx.onUpdate(turn);
  addWaiting(ctx, base);
}
