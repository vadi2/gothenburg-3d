// Geometry of the player's city bike, in metres: forward +z, up +y, left +x, ground at y = 0.
// Each function returns a Kit; rider.js turns them into meshes and moves them.
import * as THREE from 'three';
import { hash01 } from '../core/geo.js';
import { Kit, ball, hull, loft, pillow, pipe, slab } from './shapes.js';

export const R = 0.34;                                 // wheel radius
export const REAR = [0, R, -0.52], FRONT = [0, R, 0.55], CRANK = [0, 0.3, -0.06];
export const ARM = 0.17;                               // crank length
export const GRIP = [0.275, 1.1, 0.135];               // middle of the left grip
export const HEADLAMP = [0, 0.735, 0.66], TAILLAMP = [0, 0.71, -0.768];

const RED = '#a81f1a', CREAM = '#e9dfc6', BLACK = '#17181a', STEEL = '#d3d6d9', TAN = '#5d3822', WICKER = '#957553';
const TAU = Math.PI * 2;

export function wheel() {
  const k = new Kit();
  const ring = (r, tube, seg = 48, sides = 8, sx = 1) => new THREE.TorusGeometry(r, tube, sides, seg).rotateY(Math.PI / 2).scale(sx, 1, 1);
  k.add('rubber', ring(R - 0.0195, 0.0195), BLACK);
  for (const s of [1, -1]) k.add('rubber', ring(R - 0.027, 0.0022, 56, 5).translate(s * 0.0178, 0, 0), CREAM); // reflective sidewall
  k.add('chrome', ring(R - 0.044, 0.009, 56, 8, 1.35), STEEL);
  const barrel = (x0, x1, r, seg = 16) => new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), seg).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, 0, 0);
  k.add('chrome', barrel(-0.036, 0.036, 0.013), STEEL).add('chrome', barrel(-0.06, 0.06, 0.0055, 8), STEEL);
  for (const s of [1, -1]) k.add('chrome', barrel(s * 0.03, s * 0.033, 0.026, 18), STEEL).add('chrome', barrel(s * 0.052, s * 0.06, 0.0095, 6), STEEL);
  const n = 32;
  for (let i = 0; i < n; i++) { // three-cross lacing
    const s = i % 2 ? 1 : -1, a = (i / n) * TAU, h = a + ((i >> 1) % 2 ? 1 : -1) * 1.15;
    k.add('chrome', pipe([[s * 0.031, Math.sin(h) * 0.023, Math.cos(h) * 0.023], [0, Math.sin(a) * (R - 0.05), Math.cos(a) * (R - 0.05)]], 0.00125, 3, 1), STEEL);
  }
  // Spoke reflector: amber prisms in a black frame.
  k.add('black', pillow(0.0045, 0.019, 0.038, [0, 0.17, 0], 5, 12), BLACK).add('lens', pillow(0.0052, 0.0155, 0.0345, [0, 0.17, 0], 7, 10), '#b9560f');
  for (const s of [1, -1]) for (let i = 0; i < 24; i++) {
    const prism = new THREE.ConeGeometry(0.0052, 0.0022, 4, 1, true).toNonIndexed().rotateY(Math.PI / 4).rotateZ(-s * Math.PI / 2).translate(s * 0.0062, 0.17 + (((i % 3) - 1) * 0.0082), (Math.floor(i / 3) - 3.5) * 0.0082);
    prism.computeVertexNormals();
    k.add('lens', prism, i % 2 ? '#f08a24' : '#dc7418');
  }
  return k;
}

/** Curved sheet over a wheel: arc from a to b (0 = forward, a quarter turn = up). */
export function mudguard(at, a, b, n = 26, sides = 12) {
  const rings = [], r = R + 0.022;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n, u = new THREE.Vector3(0, Math.sin(t), Math.cos(t));
    rings.push({ c: new THREE.Vector3(...at).addScaledVector(u, r - 0.004), u, v: new THREE.Vector3(1, 0, 0), ru: 0.011, rv: 0.027, n: 2.4 });
  }
  return loft(rings, sides);
}
const around = (at, r, t) => [0, at[1] + Math.sin(t) * r, at[2] + Math.cos(t) * r];

export function frame() {
  const k = new Kit(), t = (pts, r, sides = 10, steps) => k.add('paint', pipe(pts, r, sides, steps), RED);
  const seat = [0, 0.84, -0.262], low = [0, 0.655, 0.449], top = [0, 0.86, 0.382];
  t([CRANK, seat], 0.0165);
  t([[0, 0.31, -0.03], [0, 0.36, 0.16], [0, 0.5, 0.33], low], 0.0185, 14, 18);             // swan-neck step-through
  t([[0, 0.5, -0.128], [0, 0.53, 0.1], [0, 0.64, 0.29], [0, 0.79, 0.402]], 0.0145, 14, 18);
  t([[0, 0.63, 0.457], top], 0.022, 18);
  for (const [y, z] of [[0.632, 0.456], [0.858, 0.383]]) k.add('chrome', pipe([[0, y - 0.007, z + 0.0023], [0, y + 0.007, z - 0.0023]], 0.0255, 18, 1), STEEL);
  for (const [a, b, r] of [[[0, 0.79, -0.24], [0, 0.846, -0.264], 0.0205], [[0, 0.475, -0.12], [0, 0.525, -0.138], 0.0195]]) t([a, b], r, 14, 1); // lugs
  k.add('paint', new THREE.CylinderGeometry(0.027, 0.027, 0.075, 18).rotateZ(Math.PI / 2).translate(...CRANK), RED);
  k.add('chrome', new THREE.TorusGeometry(0.02, 0.005, 6, 16).rotateX(Math.PI / 2).translate(0, 0.838, -0.262), STEEL);
  k.add('chrome', pipe([[0, 0.82, -0.255], [0, 0.915, -0.286]], 0.0128, 14), STEEL);
  for (const s of [1, -1]) {
    t([[s * 0.02, 0.3, -0.09], [s * 0.045, 0.315, -0.24], [s * 0.062, R - 0.004, REAR[2]]], 0.0095, 10, 8);
    t([[s * 0.014, 0.8, -0.252], [s * 0.05, 0.68, -0.33], [s * 0.062, R + 0.006, REAR[2]]], 0.0075, 10, 8);
    k.add('paint', pillow(0.0035, 0.024, 0.02, [s * 0.062, R, REAR[2]], 4, 10), RED);
    k.add('chrome', new THREE.CylinderGeometry(0.0095, 0.0095, 0.01, 6).rotateZ(Math.PI / 2).translate(s * 0.07, R, REAR[2]), STEEL);
    // Rack legs and side rails.
    k.add('black', pipe([[s * 0.068, 0.772, -0.42], [s * 0.066, 0.56, -0.47], [s * 0.066, R + 0.02, REAR[2]]], 0.0048, 7, 8), BLACK);
    k.add('black', pipe([[s * 0.066, 0.775, -0.735], [s * 0.066, R + 0.02, REAR[2]]], 0.0048, 7, 1), BLACK);
    k.add('chrome', pipe([[s * 0.03, ...around(REAR, R + 0.018, 2.5).slice(1)], [s * 0.063, R, REAR[2]]], 0.0018, 5, 1), STEEL);
  }
  k.add('black', pipe([[0.045, 0.785, -0.36], [0.072, 0.785, -0.42], [0.072, 0.785, -0.7], [0.05, 0.785, -0.762], [-0.05, 0.785, -0.762], [-0.072, 0.785, -0.7], [-0.072, 0.785, -0.42], [-0.045, 0.785, -0.36]], 0.0055, 8, 40, true), BLACK);
  for (const x of [-0.034, 0, 0.034]) k.add('black', pipe([[x, 0.787, -0.355], [x, 0.787, -0.762]], 0.004, 7), BLACK);
  k.add('chrome', pipe([[0.045, 0.8, -0.72], [0.04, 0.802, -0.5], [0, 0.803, -0.45], [-0.04, 0.802, -0.5], [-0.045, 0.8, -0.72]], 0.0026, 6, 24), STEEL); // spring clip
  k.add('black', pipe([[0, 0.785, -0.36], [0, 0.78, -0.262]], 0.005, 7), BLACK);
  // Mudguard with a flap, tail light and reflector.
  k.add('paint', mudguard(REAR, 0.42, Math.PI * 0.99), RED);
  k.add('rubber', pillow(0.026, 0.05, 0.004, [0, 0.3, -0.885], 4, 10), BLACK);
  k.add('black', pillow(0.036, 0.024, 0.014, [0, 0.71, -0.752], 4, 14), BLACK).add('lens', pillow(0.032, 0.02, 0.007, [0, 0.71, -0.7635], 4, 14), '#d4140c');
  k.add('black', pillow(0.02, 0.02, 0.005, [0, 0.56, -0.812], 3, 12), BLACK).add('lens', pillow(0.017, 0.017, 0.004, [0, 0.56, -0.8155], 3, 12), '#c81810');
  // Chain case on the right.
  const c = new THREE.Shape(), rf = 0.1, rb = 0.052, z0 = CRANK[2], y0 = CRANK[1], z1 = REAR[2], y1 = R;
  c.absarc(z0, y0, rf, -1.5, 1.66); c.absarc(z1, y1, rb, 1.66, TAU - 1.5); c.closePath();
  k.add('gloss', new THREE.ExtrudeGeometry(c, { depth: 0.014, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 18 }).rotateY(-Math.PI / 2).translate(-0.043, 0, 0), BLACK);
  // Side stand, folded up.
  k.add('chrome', pipe([[0.05, 0.315, -0.4], [0.075, 0.3, -0.44], [0.078, 0.255, -0.66]], (u) => 0.007 - 0.001 * u, 8, 10), STEEL).add('rubber', ball(0.011, [0.078, 0.252, -0.67], [1, 1, 1.4], 8, 6), BLACK);
  // Rear brake cable along the frame.
  k.add('rubber', pipe([[0.012, 0.8, 0.42], [0.024, 0.62, 0.29], [0.024, 0.51, 0.1], [0.022, 0.5, -0.12], [0.035, 0.42, -0.35], [0.05, 0.36, -0.47]], 0.0026, 4, 22), BLACK);
  saddle(k);
  return k;
}

function saddle(k) {
  const paint = (x, y) => { const w = 0.75 + 0.25 * Math.min(1, Math.max(0, (y - 0.925) / 0.03)); return [0.11 * w, 0.04 * w, 0.016 * w]; };
  k.add('leather', hull([[-0.425, 0.012, 0.945, 0.957], [-0.415, 0.062, 0.922, 0.968], [-0.37, 0.092, 0.916, 0.972], [-0.31, 0.083, 0.918, 0.963], [-0.25, 0.046, 0.922, 0.956], [-0.19, 0.026, 0.922, 0.955], [-0.145, 0.019, 0.922, 0.952], [-0.13, 0.006, 0.93, 0.943]], 20, 22), paint);
  for (const s of [1, -1]) {
    const coil = [];
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU * 4; coil.push([s * 0.052 + Math.cos(a) * 0.013, 0.876 + (i / 40) * 0.045, -0.375 + Math.sin(a) * 0.013]); }
    k.add('chrome', pipe(coil, 0.0026, 4, 48), STEEL);
    k.add('chrome', pipe([[s * 0.052, 0.876, -0.375], [s * 0.03, 0.884, -0.3], [s * 0.012, 0.915, -0.19], [0, 0.93, -0.15]], 0.0035, 6, 16), STEEL);
    k.add('chrome', ball(0.005, [s * 0.05, 0.964, -0.4], [1, 0.6, 1], 8, 5), '#c99a55');
  }
  k.add('black', slab(0.05, 0.022, 0.03, [0, 0.892, -0.285]), BLACK);
}

/** Everything that turns with the bars, in the bike's upright space. */
export function steering() {
  const k = new Kit();
  k.add('chrome', pipe([[0, 0.84, 0.389], [0, 1.06, 0.317]], 0.0115, 14), STEEL).add('chrome', pillow(0.02, 0.018, 0.022, [0, 1.06, 0.32], 4, 14), STEEL);
  k.add('paint', pillow(0.075, 0.016, 0.02, [0, 0.615, 0.463], 3, 16), RED);
  for (const s of [1, -1]) {
    k.add('paint', pipe([[s * 0.06, 0.62, 0.462], [s * 0.058, 0.47, 0.508], [s * 0.052, R, FRONT[2]]], (t) => 0.0125 - 0.004 * t, 12, 10), RED);
    k.add('chrome', new THREE.CylinderGeometry(0.009, 0.009, 0.01, 6).rotateZ(Math.PI / 2).translate(s * 0.062, R, FRONT[2]), STEEL);
    k.add('chrome', pipe([[s * 0.03, ...around(FRONT, R + 0.018, 2.75).slice(1)], [s * 0.056, R, FRONT[2]]], 0.0018, 5, 1), STEEL);
    // Swept bars, leather grips, brake levers.
    k.add('chrome', pipe([[0, 1.062, 0.322], [s * 0.09, 1.07, 0.345], [s * 0.2, 1.1, 0.315], [s * 0.262, 1.102, 0.22], [s * GRIP[0], GRIP[1], 0.08]], 0.011, 12, 26), STEEL);
    const [gx, gy, gz] = GRIP;
    k.add('leather', pipe([[s * (gx - 0.008), gy + 0.001, gz + 0.062], [s * gx, gy, gz], [s * (gx + 0.003), gy - 0.001, gz - 0.06]], (t) => 0.0165 + 0.0012 * Math.sin(t * Math.PI * 9), 10, 28), TAN);
    k.add('chrome', ball(0.0165, [s * (gx + 0.003), gy - 0.001, gz - 0.061], [1, 1, 0.35], 12, 6), STEEL);
    k.add('black', pillow(0.013, 0.012, 0.016, [s * 0.255, 1.094, 0.232], 3, 10), BLACK);
    k.add('chrome', pipe([[s * 0.268, 1.082, 0.24], [s * 0.3, 1.07, 0.2], [s * 0.306, 1.062, 0.1]], (t) => 0.0055 - 0.0015 * t, 7, 12), STEEL);
    k.add('rubber', pipe(s > 0 ? [[0.25, 1.09, 0.25], [0.17, 1.1, 0.42], [0.06, 0.98, 0.45], [0.014, 0.82, 0.42]] : [[-0.25, 1.09, 0.25], [-0.17, 1.1, 0.42], [-0.07, 0.96, 0.45], [-0.045, 0.76, 0.44], [-0.05, 0.6, 0.485]], 0.0026, 4, 20), BLACK);
  }
  k.add('chrome', ball(0.024, [0.13, 1.112, 0.335], [1, 0.72, 1], 16, 9), STEEL).add('black', slab(0.02, 0.014, 0.02, [0.13, 1.092, 0.338]), BLACK); // bell
  k.add('paint', mudguard(FRONT, 0.55, Math.PI * 1.06), RED).add('rubber', pillow(0.026, 0.045, 0.004, [0, 0.225, 0.202], 4, 10), BLACK);
  // Headlamp.
  const lamp = new THREE.LatheGeometry([[0, -0.05], [0.016, -0.047], [0.028, -0.03], [0.036, -0.008], [0.038, 0.012], [0.035, 0.014]].map((p) => new THREE.Vector2(...p)), 22).rotateX(Math.PI / 2);
  k.add('chrome', lamp.translate(HEADLAMP[0], HEADLAMP[1], HEADLAMP[2] - 0.016), STEEL);
  k.add('lens', ball(0.035, HEADLAMP, [1, 1, 0.3], 18, 9), '#fbf3dc').add('chrome', pipe([[0, 0.735, 0.62], [0, 0.72, 0.5], [0, 0.7, 0.44]], 0.006, 7, 8), STEEL);
  basket(k);
  return k;
}

/** Woven willow basket on a carrier: upright stakes with bands passing in front of and behind them. */
function basket(k) {
  const cy = 0.785, h = 0.2, cz = 0.62, stakes = 34, rows = 25;
  // Rounded rectangle, wider at the top. s 0..1 around, y 0..1 up.
  const at = (s, y, out = 0) => {
    const a = s * TAU, c = Math.cos(a), d = Math.sin(a), e = 0.5, w = 0.152 + 0.028 * y + out, l = 0.102 + 0.022 * y + out;
    return [Math.sign(c) * Math.abs(c) ** e * w, cy + y * h, cz + Math.sign(d) * Math.abs(d) ** e * l];
  };
  // Even spacing along the outline.
  const even = [], fine = 400;
  let total = 0, prev = at(0, 0.5);
  const acc = [0];
  for (let i = 1; i <= fine; i++) { const p = at(i / fine, 0.5); total += Math.hypot(p[0] - prev[0], p[2] - prev[2]); acc.push(total); prev = p; }
  for (let i = 0, j = 0; i < stakes * 2; i++) { while (acc[j + 1] < (i / (stakes * 2)) * total) j++; even.push((j + ((i / (stakes * 2)) * total - acc[j]) / (acc[j + 1] - acc[j] || 1)) / fine); }
  // Every rod its own brown, some grey, darker towards the floor where dirt stays and light does not come.
  const c = new THREE.Color(WICKER), rod = (n) => {
    const own = 0.78 + 0.44 * hash01(`rod ${n}`), grey = 0.45 * hash01(`grey ${n}`) ** 2, g = (c.r + c.g + c.b) / 3;
    return (x, y, z) => {
      const w = own * (0.6 + 0.4 * Math.min(1, (y - cy) / h + 0.15)) * (1 + 0.13 * Math.sin(x * 97 + n * 5) * Math.sin(z * 83 + n * 3));
      return [c.r, c.g, c.b].map((v) => (v + (g - v) * grey) * w);
    };
  };
  for (let i = 0; i < stakes; i++) k.add('wicker', pipe([at(even[2 * i], 0), at(even[2 * i], 1)], 0.0034, 4, 1), rod(i));
  for (let r = 0; r < rows; r++) {
    const y = 0.035 + (r / (rows - 1)) * 0.92;
    k.add('wicker', pipe(even.map((s, i) => at(s, y, i % 2 ? 0 : ((i / 2 + r) % 2 ? 0.0042 : -0.0042))), 0.0036, 5, stakes * 2, true), rod(100 + r));
  }
  // Foot and rim: three rods twisted into a rope.
  for (const [y, thick, wide] of [[0, 0.0032, 0.0034], [1, 0.0042, 0.0046]]) for (let n = 0; n < 3; n++) {
    const turn = (i) => (i / even.length) * TAU * 17 + (n / 3) * TAU;
    k.add('wicker', pipe(even.map((s, i) => { const p = at(s, y, wide * Math.cos(turn(i))); p[1] += wide * Math.sin(turn(i)); return p; }), thick, 5, stakes * 4, true), rod(200 + n + 3 * y));
  }
  const shade = rod(300);
  for (let i = -4; i <= 4; i++) k.add('wicker', slab(0.03, 0.006, 0.208 * (1 - ((Math.abs(i) * 0.033 + 0.013) / 0.152) ** 4) ** 0.25, [i * 0.033, cy + 0.002, cz]), shade); // floor, cut to the outline
  for (const s of [1, -1]) {
    k.add('leather', slab(0.02, 0.09, 0.005, [s * 0.07, cy + 0.165, cz - 0.132]), TAN).add('chrome', slab(0.024, 0.014, 0.004, [s * 0.07, cy + 0.15, cz - 0.1355]), STEEL);
    k.add('black', pipe([[s * 0.09, cy - 0.006, cz + 0.08], [s * 0.09, cy - 0.006, cz - 0.09], [s * 0.05, cy - 0.02, cz - 0.16]], 0.0045, 6, 10), BLACK);
    k.add('black', pipe([[s * 0.09, cy - 0.006, cz + 0.05], [s * 0.066, 0.55, 0.57], [s * 0.056, R + 0.02, FRONT[2]]], 0.004, 6, 10), BLACK);
  }
}

/** Left crank forward at rotation 0, origin at the axle. */
export function crankset() {
  const k = new Kit();
  k.add('chrome', new THREE.CylinderGeometry(0.0085, 0.0085, 0.155, 12).rotateZ(Math.PI / 2), STEEL);
  for (const s of [1, -1]) {
    const x = s * 0.071;
    k.add('chrome', hull([[-0.02, 0.004, -0.009, 0.009], [-0.012, 0.0075, -0.017, 0.017], [0.02, 0.0075, -0.015, 0.015], [0.09, 0.0062, -0.0115, 0.0115], [0.155, 0.0062, -0.0115, 0.0115], [ARM + 0.012, 0.0055, -0.011, 0.011], [ARM + 0.019, 0.003, -0.005, 0.005]], 12, 22, null, x).rotateX(s > 0 ? 0 : Math.PI), STEEL);
    k.add('chrome', new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 10).rotateZ(Math.PI / 2).translate(s * 0.08, 0, 0), STEEL);
  }
  return k;
}

/** Origin at the pedal axle, s = 1 left, -1 right. */
export function pedal(s) {
  const k = new Kit();
  k.add('chrome', new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8).rotateZ(Math.PI / 2).translate(s * 0.055, 0, 0), STEEL);
  for (const z of [1, -1]) {
    k.add('rubber', pillow(0.042, 0.011, 0.014, [s * 0.063, 0, z * 0.027], 5, 14), BLACK);
    k.add('lens', slab(0.05, 0.012, 0.004, [s * 0.063, 0, z * 0.0415]), '#ff8a1c');
  }
  for (const e of [0.018, 0.108]) k.add('black', pillow(0.005, 0.009, 0.036, [s * e, 0, 0], 4, 10), BLACK);
  return k;
}
