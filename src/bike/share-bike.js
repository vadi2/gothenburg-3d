// Close-up models for the bike-share stations (src/features/bike-share.js). Sizes and places match the simple
// shapes used further away, so nothing jumps when they are swapped. Front wheel towards +z, ground at y = 0.
import * as THREE from 'three';
import { R, mudguard } from './city-bike.js';
import { Kit, ball, hull, loft, pillow, pipe, slab } from './shapes.js';

const WHITE = '#e4e6e1', GREEN = '#2f7d5b', DEEP = '#1f5c43', BLACK = '#1c1d20', PLASTIC = '#3f4347', STEEL = '#d3d6d9', LAMP = '#f6efd8', RED = '#c4261d';
const REAR = [0, R, -0.52], FRONT = [0, R, 0.52], CRANK = [0, 0.29, -0.07];
const TAU = Math.PI * 2;

/** One geometry for the whole bike, about 7,500 triangles. */
export function shareBike() {
  const k = new Kit();
  for (const at of [REAR, FRONT]) wheel(k, at);

  // One deep, low main beam from the head to the crank; seat tube, stays.
  const beam = [[0.4, 0.66, 0.034, 0.05], [0.33, 0.56, 0.034, 0.056], [0.2, 0.41, 0.036, 0.058], [0.06, 0.325, 0.036, 0.055], [-0.08, 0.3, 0.034, 0.046], [-0.13, 0.3, 0.02, 0.03]].map(([z, y, w, h], i, all) => {
    const [z0, y0] = all[Math.max(0, i - 1)], [z1, y1] = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(z1 - z0, y1 - y0);
    return { c: new THREE.Vector3(0, y, z), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, -(z1 - z0) / l, (y1 - y0) / l), ru: w, rv: h, n: 3 };
  });
  k.add('paint', loft(beam, 14), WHITE);
  k.add('paint', pipe([[0, 0.31, -0.1], [0, 0.72, -0.235]], 0.026, 12), WHITE);
  k.add('paint', pipe([[0, 0.6, 0.455], [0, 0.86, 0.38]], 0.028, 12), WHITE);
  k.add('chrome', pipe([[0, 0.7, -0.228], [0, 0.93, -0.302]], 0.0155, 10), STEEL).add('black', pipe([[0, 0.705, -0.23], [0, 0.735, -0.24]], 0.032, 12), BLACK);
  for (const s of [1, -1]) {
    k.add('paint', pipe([[s * 0.022, 0.3, -0.1], [s * 0.055, 0.315, -0.26], [s * 0.066, R, REAR[2]]], 0.0125, 7, 6), WHITE);
    k.add('paint', pipe([[s * 0.02, 0.6, -0.195], [s * 0.056, 0.53, -0.34], [s * 0.066, R, REAR[2]]], 0.0105, 7, 6), WHITE);
    k.add('paint', pipe([[s * 0.05, 0.7, 0.43], [s * 0.06, 0.52, 0.475], [s * 0.056, R, FRONT[2]]], (t) => 0.0165 - 0.005 * t, 9, 6), WHITE);
    for (const at of [REAR, FRONT]) k.add('chrome', new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6).rotateZ(Math.PI / 2).translate(s * 0.074, at[1], at[2]), STEEL);
    skirtGuard(k, s);
    // Bars, grips, levers.
    k.add('black', pipe([[0, 1.03, 0.335], [s * 0.1, 1.04, 0.35], [s * 0.2, 1.06, 0.31], [s * 0.27, 1.062, 0.2]], 0.0135, 8, 12), BLACK);
    k.add('rubber', pipe([[s * 0.248, 1.063, 0.24], [s * 0.282, 1.062, 0.13]], 0.0185, 10), PLASTIC);
    k.add('chrome', pipe([[s * 0.232, 1.045, 0.275], [s * 0.285, 1.028, 0.245], [s * 0.305, 1.026, 0.16]], 0.005, 5, 7), STEEL);
    k.add('rubber', pipe([[s * 0.215, 1.05, 0.29], [s * 0.14, 1.0, 0.42], [s * 0.04, 0.86, 0.425]], 0.004, 5, 9), BLACK);
    // Cranks and pedals, standing at an angle.
    const [y, z] = [CRANK[1] + s * 0.075, CRANK[2] + s * 0.15];
    k.add('chrome', pipe([[s * 0.07, CRANK[1], CRANK[2]], [s * 0.076, y, z]], 0.0095, 7), STEEL);
    k.add('rubber', pillow(0.046, 0.0125, 0.042, [s * 0.128, y, z], 5, 10), BLACK).add('lens', slab(0.05, 0.012, 0.087, [s * 0.128, y, z]), '#ff8a1c');
  }
  k.add('chrome', new THREE.CylinderGeometry(0.012, 0.012, 0.15, 8).rotateZ(Math.PI / 2).translate(...CRANK), STEEL);
  // Closed chain case, right side.
  k.add('black', hull([[-0.6, 0.006, 0.3, 0.38], [-0.56, 0.012, 0.283, 0.396], [-0.4, 0.013, 0.268, 0.388], [-0.1, 0.013, 0.212, 0.372], [0.0, 0.012, 0.222, 0.36], [0.035, 0.005, 0.265, 0.32]], 14, 12, null, -0.05), PLASTIC);

  // Mudguards, lights, reflector.
  k.add('paint', mudguard(REAR, 0.5, Math.PI * 1.02, 14, 8), GREEN).add('paint', mudguard(FRONT, 0.35, Math.PI * 0.98, 14, 8), GREEN);
  k.add('black', pillow(0.034, 0.026, 0.018, [0, 0.735, -0.735], 4, 10), PLASTIC).add('lens', pillow(0.029, 0.021, 0.01, [0, 0.735, -0.748], 4, 10), RED);

  // Front carrier: a dark plastic tub with slots, the lamp built into its nose.
  k.add('black', tub([[0.725, 0.105, 0.085], [0.74, 0.12, 0.098], [0.86, 0.156, 0.122], [0.945, 0.172, 0.134], [0.962, 0.183, 0.145], [0.95, 0.163, 0.125], [0.86, 0.144, 0.11], [0.752, 0.108, 0.086]], 0.585), PLASTIC);
  for (let i = -3; i <= 3; i++) for (const s of [1, -1]) k.add('black', slab(0.016, 0.1, 0.004, [0, 0, 0]).rotateX(s * 0.2).translate(i * 0.036, 0.855, 0.585 + s * 0.1215), '#17181a');
  k.add('black', pipe([[0, 0.715, 0.6], [0, 0.735, 0.47], [0, 0.73, 0.42]], 0.016, 8, 5), BLACK);
  k.add('black', pillow(0.042, 0.026, 0.02, [0, 0.775, 0.69], 4, 12), BLACK).add('lens', pillow(0.034, 0.018, 0.008, [0, 0.775, 0.708], 4, 12), LAMP);
  k.add('black', pillow(0.045, 0.012, 0.032, [0, 1.056, 0.34], 4, 10), PLASTIC).add('chrome', ball(0.02, [0.12, 1.075, 0.345], [1, 0.7, 1], 10, 6), STEEL);

  // Wide padded saddle and its clamp, number plate on the seat tube.
  k.add('leather', hull([[-0.515, 0.03, 0.945, 0.975], [-0.5, 0.075, 0.93, 0.99], [-0.44, 0.092, 0.925, 0.995], [-0.37, 0.078, 0.925, 0.985], [-0.3, 0.043, 0.93, 0.978], [-0.24, 0.028, 0.932, 0.974], [-0.225, 0.012, 0.94, 0.966]], 14, 14), BLACK);
  k.add('chrome', slab(0.045, 0.02, 0.11, [0, 0.922, -0.34]), STEEL);
  return k;
}

/** Open tub: rows of [height, half width, half depth] up the outside and down the inside. */
function tub(rows, z) {
  return loft(rows.map(([y, rx, rz]) => ({ c: new THREE.Vector3(0, y, z), u: new THREE.Vector3(0, 0, 1), v: new THREE.Vector3(1, 0, 0), ru: rz, rv: rx, n: 4.5 })), 24);
}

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

/** Information sign: frame, map and screen on both faces. The post is 0.1 x 2.4 x 0.6 m, faces towards ±x. */
export function signDetail() {
  const k = new Kit();
  for (const s of [1, -1]) {
    k.add('metal', slab(0.112, 2.42, 0.022, [0, 1.21, s * 0.297]), STEEL);
    const on = (h, d, y, z, c, out = 0) => k.add(out ? 'screen' : 'black', slab(0.004, h, d, [s * (0.051 + out), y, z]), c);
    on(0.74, 0.5, 1.02, 0, '#10211a'); on(0.7, 0.46, 1.02, 0, '#e8e4d6', 0.002);
    // An invented city map: river, parks, streets.
    on(0.09, 0.46, 1.22, 0, '#9cc3d8', 0.004); on(0.13, 0.12, 0.9, 0.12, '#b5cf9f', 0.004); on(0.1, 0.09, 1.08, -0.14, '#b5cf9f', 0.004);
    for (const z of [-0.17, -0.07, 0.02, 0.15]) on(0.46, 0.007, 0.92, z, '#ffffff', 0.005);
    for (const y of [0.76, 0.87, 0.99, 1.13]) on(0.007, 0.44, y, 0, '#ffffff', 0.005);
    on(0.02, 0.02, 0.96, 0.05, RED, 0.007);
    for (const [y, d] of [[2.12, 0.36], [2.05, 0.24]]) on(0.03, d, y, -(0.38 - d) / 2 * s, WHITE);
  }
  k.add('metal', slab(0.13, 0.03, 0.63, [0, 2.41, 0]), STEEL).add('metal', slab(0.2, 0.05, 0.7, [0, 0.025, 0]), '#6d7276');
  return k;
}
