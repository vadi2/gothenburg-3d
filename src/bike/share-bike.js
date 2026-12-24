// Close-up models for the bike-share stations (src/features/bike-share.js). Sizes and places match the simple
// shapes used further away, so nothing jumps when they are swapped. Front wheel towards +z, ground at y = 0.
import * as THREE from 'three';
import { Kit, ball, hull, loft, pillow, pipe, slab } from './shapes.js';

const WHITE = '#e4e6e1', GREEN = '#2f7d5b', DEEP = '#1f5c43', BLACK = '#1c1d20', PLASTIC = '#3f4347', STEEL = '#d3d6d9', LAMP = '#f6efd8', RED = '#c4261d';
const R = 0.34; // wheel radius
const REAR = [0, R, -0.52], FRONT = [0, R, 0.52], CRANK = [0, 0.29, -0.07];
const TAU = Math.PI * 2;

/** Curved sheet over a wheel: arc from a to b (0 = forward, a quarter turn = up). */
function mudguard(at, a, b, n = 26, sides = 12) {
  const rings = [], r = R + 0.022;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n, u = new THREE.Vector3(0, Math.sin(t), Math.cos(t));
    rings.push({ c: new THREE.Vector3(...at).addScaledVector(u, r - 0.004), u, v: new THREE.Vector3(1, 0, 0), ru: 0.011, rv: 0.027, n: 2.4 });
  }
  return loft(rings, sides);
}

// How the last people left them: bars turned (radians), saddle up or down (m), what still lies in the basket. The first
// is as straight as the simple shape further away; Standard makes do with the first two.
const LEFT = [[0.05, 0, null], [-0.42, 0.075, null], [0.3, 0.035, 'cup'], [-0.16, 0.11, 'paper']];
export const LEFT_WAYS = LEFT.length;
const HEAD = new THREE.Vector3(0, 0.86, 0.38), STEERING = new THREE.Vector3(0, 0.26, -0.075).normalize();

/** One geometry for the whole bike, about 8,300 triangles. way: one of LEFT_WAYS. */
export function shareBike(way = 0) {
  const [turned, up, inside] = LEFT[way], k = new Kit();
  const swing = new THREE.Matrix4().makeTranslation(HEAD).multiply(new THREE.Matrix4().makeRotationAxis(STEERING, turned)).multiply(new THREE.Matrix4().makeTranslation(HEAD.clone().negate()));
  const steer = { add(name, g, c) { k.add(name, g.applyMatrix4(swing), c); return steer; } }; // all that turns with the bars
  const raise = (g) => g.translate(0, up * 0.952, up * -0.306);                                  // along the seat tube
  wheel(k, REAR); wheel(steer, FRONT);

  // One deep, low main beam from the head to the crank; seat tube, stays.
  const beam = [[0.4, 0.66, 0.034, 0.05], [0.33, 0.56, 0.034, 0.056], [0.2, 0.41, 0.036, 0.058], [0.06, 0.325, 0.036, 0.055], [-0.08, 0.3, 0.034, 0.046], [-0.13, 0.3, 0.02, 0.03]].map(([z, y, w, h], i, all) => {
    const [z0, y0] = all[Math.max(0, i - 1)], [z1, y1] = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(z1 - z0, y1 - y0);
    return { c: new THREE.Vector3(0, y, z), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, -(z1 - z0) / l, (y1 - y0) / l), ru: w, rv: h, n: 3 };
  });
  k.add('paint', loft(beam, 14), WHITE);
  k.add('paint', pipe([[0, 0.31, -0.1], [0, 0.72, -0.235]], 0.026, 12), WHITE);
  k.add('paint', pipe([[0, 0.6, 0.455], [0, 0.86, 0.38]], 0.028, 12), WHITE);
  k.add('chrome', raise(pipe([[0, 0.6, -0.196], [0, 0.93, -0.302]], 0.0155, 10)), STEEL).add('black', pipe([[0, 0.705, -0.23], [0, 0.735, -0.24]], 0.032, 12), BLACK);
  steer.add('black', pipe([[0, 0.85, 0.383], [0, 1.035, 0.335]], 0.017, 10), BLACK);
  for (const s of [1, -1]) {
    k.add('paint', pipe([[s * 0.022, 0.3, -0.1], [s * 0.055, 0.315, -0.26], [s * 0.066, R, REAR[2]]], 0.0125, 7, 6), WHITE);
    k.add('paint', pipe([[s * 0.02, 0.6, -0.195], [s * 0.056, 0.53, -0.34], [s * 0.066, R, REAR[2]]], 0.0105, 7, 6), WHITE);
    steer.add('paint', pipe([[s * 0.05, 0.7, 0.43], [s * 0.06, 0.52, 0.475], [s * 0.056, R, FRONT[2]]], (t) => 0.0165 - 0.005 * t, 9, 6), WHITE);
    for (const at of [REAR, FRONT]) (at === FRONT ? steer : k).add('chrome', new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6).rotateZ(Math.PI / 2).translate(s * 0.074, at[1], at[2]), STEEL);
    skirtGuard(k, s);
    // Bars, grips, levers.
    steer.add('black', pipe([[0, 1.03, 0.335], [s * 0.1, 1.04, 0.35], [s * 0.2, 1.06, 0.31], [s * 0.27, 1.062, 0.2]], 0.0135, 8, 12), BLACK);
    steer.add('rubber', pipe([[s * 0.248, 1.063, 0.24], [s * 0.282, 1.062, 0.13]], 0.0185, 10), PLASTIC);
    steer.add('chrome', pipe([[s * 0.232, 1.045, 0.275], [s * 0.285, 1.028, 0.245], [s * 0.305, 1.026, 0.16]], 0.005, 5, 7), STEEL);
    steer.add('rubber', pipe([[s * 0.215, 1.05, 0.29], [s * 0.14, 1.0, 0.42], [s * 0.04, 0.86, 0.425]], 0.004, 5, 9), BLACK);
    // Cranks and pedals, standing at an angle.
    const [y, z] = [CRANK[1] + s * 0.075, CRANK[2] + s * 0.15];
    k.add('chrome', pipe([[s * 0.07, CRANK[1], CRANK[2]], [s * 0.076, y, z]], 0.0095, 7), STEEL);
    k.add('rubber', pillow(0.046, 0.0125, 0.042, [s * 0.128, y, z], 5, 10), BLACK).add('lens', slab(0.05, 0.012, 0.087, [s * 0.128, y, z]), '#ff8a1c');
  }
  k.add('chrome', new THREE.CylinderGeometry(0.012, 0.012, 0.15, 8).rotateZ(Math.PI / 2).translate(...CRANK), STEEL);
  // Closed chain case, right side.
  k.add('black', hull([[-0.6, 0.006, 0.3, 0.38], [-0.56, 0.012, 0.283, 0.396], [-0.4, 0.013, 0.268, 0.388], [-0.1, 0.013, 0.212, 0.372], [0.0, 0.012, 0.222, 0.36], [0.035, 0.005, 0.265, 0.32]], 14, 12, null, -0.05), PLASTIC);

  // Mudguards, lights, reflector.
  k.add('paint', mudguard(REAR, 0.5, Math.PI * 1.02, 14, 8), GREEN);
  steer.add('paint', mudguard(FRONT, 0.35, Math.PI * 0.98, 14, 8), GREEN);
  k.add('black', pillow(0.034, 0.026, 0.018, [0, 0.735, -0.735], 4, 10), PLASTIC).add('lens', pillow(0.029, 0.021, 0.01, [0, 0.735, -0.748], 4, 10), RED);

  // Front carrier: a dark plastic tub with slots to look through, the lamp built into its nose.
  basket(steer);
  if (inside) CONTENTS[inside](steer);
  steer.add('black', pipe([[0, 0.715, 0.6], [0, 0.735, 0.47], [0, 0.73, 0.42]], 0.016, 8, 5), BLACK);
  steer.add('black', pillow(0.042, 0.026, 0.02, [0, 0.775, 0.69], 4, 12), BLACK).add('lens', pillow(0.034, 0.018, 0.008, [0, 0.775, 0.708], 4, 12), LAMP);
  steer.add('black', pillow(0.045, 0.012, 0.032, [0, 1.056, 0.34], 4, 10), PLASTIC).add('chrome', ball(0.02, [0.12, 1.075, 0.345], [1, 0.7, 1], 10, 6), STEEL);

  // Wide padded saddle and its clamp, number plate on the seat tube.
  k.add('leather', raise(hull([[-0.515, 0.03, 0.945, 0.975], [-0.5, 0.075, 0.93, 0.99], [-0.44, 0.092, 0.925, 0.995], [-0.37, 0.078, 0.925, 0.985], [-0.3, 0.043, 0.93, 0.978], [-0.24, 0.028, 0.932, 0.974], [-0.225, 0.012, 0.94, 0.966]], 14, 14)), BLACK);
  k.add('chrome', raise(slab(0.045, 0.02, 0.11, [0, 0.922, -0.34])), STEEL);
  return k;
}

/**
 * The tub: two skins from the floor to the rim, cut into bars between LOW and HIGH.
 * A wall is a row of [height, half width, half depth]; its corners are rounded (a superellipse).
 */
const LOW = 0.8, HIGH = 0.905, Z = 0.585, ROUND = 4.5;
const OUTER = [[0.725, 0.105, 0.085], [0.74, 0.12, 0.098], [LOW, 0.138, 0.11], [HIGH, 0.1642, 0.1285], [0.945, 0.172, 0.134], [0.962, 0.183, 0.145]];
const INNER = [[0.752, 0.108, 0.086], [LOW, 0.1305, 0.1025], [HIGH, 0.156, 0.1205], [0.95, 0.163, 0.125], [0.962, 0.183, 0.145]];
function basket(k) {
  const n = 56, pos = [], nor = [];
  // Angles that lie evenly along the outline.
  const outline = Array.from({ length: 2001 }, (_, i) => corner((i / 2000) * TAU)), way = [0];
  for (let i = 1; i <= 2000; i++) way.push(way[i - 1] + Math.hypot((outline[i][0] - outline[i - 1][0]) * 0.15, (outline[i][1] - outline[i - 1][1]) * 0.12));
  const at = Array.from({ length: n + 1 }, (_, k) => outline[Math.min(2000, way.findIndex((w) => w >= (k / n) * way[2000] - 1e-9))]);
  const point = ([y, rx, rz], [x, z]) => [x * rx, y, Z + z * rz];
  const out = ([, rx, rz], [x, z], s) => { const a = Math.sign(x) * Math.abs(x) ** (ROUND - 1) / rx, b = Math.sign(z) * Math.abs(z) ** (ROUND - 1) / rz, l = Math.hypot(a, b); return [(s * a) / l, -0.2 * s, (s * b) / l]; };
  const quad = (p, q) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...p[i]); nor.push(...q[i]); } };
  const flat = (...p) => { const [a, b, c] = p.map((v) => new THREE.Vector3(...v)), m = b.sub(a).cross(c.sub(a)).normalize().toArray(); quad(p, [m, m, m, m]); };
  const open = (i) => i % 2 === 0 && Math.abs(at[i][0]) ** ROUND < 0.75 !== Math.abs(at[i][1]) ** ROUND < 0.75; // the corners stay whole
  for (let i = 0; i < n; i++) {
    const a = at[i], b = at[i + 1];
    for (const [wall, s] of [[OUTER, 1], [INNER, -1]]) for (let r = 0; r < wall.length - 1; r++) {
      const lo = wall[r], hi = wall[r + 1];
      if (lo[0] === LOW && open(i)) continue;
      const p = [point(lo, a), point(hi, a), point(hi, b), point(lo, b)], q = [out(lo, a, s), out(hi, a, s), out(hi, b, s), out(lo, b, s)];
      if (s > 0) quad(p, q); else quad(p.reverse(), q.reverse());
    }
    flat(point(OUTER[0], a), point(OUTER[0], b), [0, OUTER[0][0], Z], [0, OUTER[0][0], Z]);
    flat(point(INNER[0], b), point(INNER[0], a), [0, INNER[0][0], Z], [0, INNER[0][0], Z]);
    if (!open(i)) continue;
    const [ol, oh, il, ih] = [OUTER[2], OUTER[3], INNER[1], INNER[2]]; // the four sides of the opening
    flat(point(ol, a), point(ol, b), point(il, b), point(il, a));
    flat(point(oh, b), point(oh, a), point(ih, a), point(ih, b));
    flat(point(ol, a), point(il, a), point(ih, a), point(oh, a));
    flat(point(ol, b), point(oh, b), point(ih, b), point(il, b));
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  k.add('black', g, PLASTIC);
}
/** A point of the rounded outline, both ways from -1 to 1. */
const corner = (a) => [Math.cos(a), Math.sin(a)].map((v) => Math.sign(v) * Math.abs(v) ** (2 / ROUND));

/** Things people leave behind, on the floor of the basket. */
const CONTENTS = {
  cup(k) { // a paper cup on its side, with its lid
    const lie = (g) => g.rotateZ(1.42).rotateY(0.5).translate(0.02, 0.793, Z + 0.01);
    k.add('cloth', lie(new THREE.CylinderGeometry(0.041, 0.03, 0.105, 20)), '#e9e4d8');
    k.add('cloth', lie(new THREE.CylinderGeometry(0.0385, 0.0345, 0.05, 20, 1, true).scale(1.03, 1, 1.03)), '#9a6a43');
    k.add('black', lie(new THREE.CylinderGeometry(0.038, 0.043, 0.012, 20).translate(0, 0.057, 0)), '#26272a');
  },
  paper(k) { // a crumpled bag
    const crumple = (x, y, z) => 0.16 * Math.sin(9 * x + 4 * y) * Math.sin(7 * z - 5 * y) + 0.1 * Math.sin(17 * x - 11 * z + 3 * y);
    k.add('cloth', pillow(0.075, 0.04, 0.06, [-0.02, 0.79, Z], 3, 22, crumple), '#b08a5e');
  },
};

function wheel(k, [, y, z]) {
  const ring = (r, tube, seg, sides, sx = 1) => new THREE.TorusGeometry(r, tube, sides, seg).rotateY(Math.PI / 2).scale(sx, 1, 1).translate(0, y, z);
  k.add('rubber', ring(R - 0.022, 0.022, 30, 6), BLACK).add('chrome', ring(R - 0.05, 0.009, 30, 4, 1.5), STEEL);
  k.add('chrome', new THREE.CylinderGeometry(0.03, 0.03, 0.07, 12).rotateZ(Math.PI / 2).translate(0, y, z), STEEL).add('chrome', new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6).rotateZ(Math.PI / 2).translate(0, y, z), STEEL);
  for (let i = 0; i < 20; i++) {
    const s = i % 2 ? 1 : -1, a = (i / 20) * TAU, h = a + ((i >> 1) % 2 ? 1 : -1) * 0.9;
    k.add('chrome', pipe([[s * 0.03, y + Math.sin(h) * 0.028, z + Math.cos(h) * 0.028], [0, y + Math.sin(a) * (R - 0.055), z + Math.cos(a) * (R - 0.055)]], 0.0016, 3, 1), STEEL);
  }
}

/** Curved panel over the upper rear wheel. */
function skirtGuard(k, s) {
  const p = new THREE.Shape(), [, y, z] = REAR;
  p.absarc(z, y, 0.338, 0.12, 2.75); p.lineTo(z - 0.1, y + 0.05); p.absarc(z, y, 0.085, 2.6, 0.4, true); p.closePath();
  const g = new THREE.ExtrudeGeometry(p, { depth: 0.003, bevelEnabled: false, curveSegments: 14 }).rotateY(-Math.PI / 2); // shape x becomes z
  k.add('paint', g.translate(s * 0.046 + 0.0015, 0, 0), GREEN);
}

/** What a dock post has beyond its plain shape; drawn on top of it. Street side = +z. */
export function dockDetail() {
  const k = new Kit(), top = Math.atan(0.1 / 0.3);
  k.add('black', pillow(0.098, 0.013, 0.17, [0, 0, 0], 6, 14).rotateX(top).translate(0, 0.857, 0), PLASTIC);                    // cap
  k.add('black', slab(0.115, 0.004, 0.12, [0, 0.0145, -0.045]).rotateX(top).translate(0, 0.857, 0), '#0d0f12');                // display
  for (const [w, x, z, c] of [[0.05, -0.02, -0.075, '#7fb7a0'], [0.03, -0.03, -0.055, '#c9d3cf'], [0.07, -0.01, -0.02, '#4d6b60']]) k.add('screen', slab(w, 0.002, 0.009, [x, 0.0172, z]).rotateX(top).translate(0, 0.857, 0), c);
  k.add('screen', new THREE.TorusGeometry(0.03, 0.004, 5, 18).rotateX(Math.PI / 2).translate(0, 0.014, 0.075).rotateX(top).translate(0, 0.857, 0), '#7dff9a');
  for (const s of [1, -1]) {
    for (const z of [-0.09, 0.09]) k.add('black', slab(0.004, 0.62, 0.006, [s * 0.0905, 0.42, z]), DEEP);
    k.add('black', slab(0.004, 0.1, 0.1, [s * 0.0905, 0.62, 0]), WHITE);
    k.add('rubber', slab(0.014, 0.2, 0.1, [0, 0, 0]).rotateY(s * 0.3).translate(s * 0.06, 0.3, 0.19), PLASTIC);              // guides for the wheel
    for (const z of [0.12, -0.12]) k.add('metal', new THREE.CylinderGeometry(0.013, 0.013, 0.016, 6).translate(s * 0.105, 0.03, z), STEEL);
  }
  k.add('metal', slab(0.26, 0.022, 0.36, [0, 0.011, 0]), STEEL);
  k.add('metal', pillow(0.034, 0.03, 0.06, [0, 0.56, 0.195], 4, 12), STEEL).add('black', pillow(0.02, 0.012, 0.012, [0, 0.56, 0.25], 4, 8), BLACK); // lock
  k.add('black', slab(0.07, 0.045, 0.004, [0, 0.72, 0.151]), WHITE);
  return k;
}

/** Information sign: frame and screen on both faces; sign-map.js draws what is on the screens. The post is 0.1 x 2.4 x 0.6 m, faces towards ±x. */
export function signDetail() {
  const k = new Kit();
  for (const s of [1, -1]) {
    k.add('metal', slab(0.112, 2.42, 0.022, [0, 1.21, s * 0.297]), STEEL);
    const on = (h, d, y, z, c, out = 0) => k.add(out ? 'screen' : 'black', slab(0.004, h, d, [s * (0.051 + out), y, z]), c);
    on(0.74, 0.5, 1.02, 0, '#10211a'); on(0.7, 0.46, 1.02, 0, '#e8e4d6', 0.002);
  }
  k.add('metal', slab(0.13, 0.03, 0.63, [0, 2.41, 0]), STEEL).add('metal', slab(0.2, 0.05, 0.7, [0, 0.025, 0]), '#6d7276');
  return k;
}
