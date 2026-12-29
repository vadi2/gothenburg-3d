// Parked two-wheelers with an engine, of no maker: a roadster with a round lamp, a tourer with fairing and cases, a scooter, and a
// motorcycle under its cover. Front towards +z, ground at y = 0, upright: whoever places them leans them on their stand.
// Each comes as two kits, the painted parts (white, times the colour of the bike) and all the rest. fine = false: about a seventh of the triangles, for further away.
import * as THREE from 'three';
import { Kit, ball, hull, loft, pillow, pipe, slab } from '../bike/shapes.js';

const WHITE = '#ffffff', BLACK = '#17181a', DARK = '#2a2c2f', GREY = '#6d7174', ALLOY = '#b4b8bb', CHROME = '#d9dcde', LAMP = '#c9cdcc', RED = '#a3150f', AMBER = '#e07a12', GLASS = '#4a5459', PLATE = '#eceae0', COVER = '#ffffff';
const TAU = Math.PI * 2, X = new THREE.Vector3(1, 0, 0);
export const KINDS = ['roadster', 'tourer', 'scooter', 'covered'];
/** Half width and half length, m. */
export const HALF = { wide: 0.36, long: 1 };

export function motorcycle(kind, fine) {
  const paint = new Kit(), rest = new Kit();
  MODELS[kind](paint, rest, fine);
  return { paint, rest };
}

const round = (r, w, y, z, sides, x = 0) => new THREE.CylinderGeometry(r, r, w, sides).rotateZ(Math.PI / 2).translate(x, y, z);

function wheel(k, r, tyre, z, fine, spokes = 5) {
  const ring = (at, tube, seg, sides, sx = 1) => new THREE.TorusGeometry(at, tube, sides, seg).rotateY(Math.PI / 2).scale(sx, 1, 1).translate(0, r, z);
  k.add('rubber', ring(r - tyre, tyre, fine ? 28 : 12, fine ? 8 : 4), BLACK);
  if (!fine) { k.add('anodised', round(r - tyre * 1.7, 0.03, r, z, 8), DARK); return; }
  k.add('anodised', ring(r - tyre * 1.9, 0.014, 28, 6, 2.4), DARK).add('anodised', round(0.045, 0.13, r, z, 12), DARK).add('metal', round(0.013, 0.24, r, z, 8), ALLOY);
  for (let i = 0; i < spokes; i++) k.add('anodised', slab(0.026, r - tyre * 2 - 0.03, 0.036, [0, (r - tyre * 2) / 2 + 0.015, 0]).rotateX((i / spokes) * TAU).translate(0, r, z), DARK);
}
const disc = (k, r, y, z, x) => k.add('metal', new THREE.RingGeometry(r * 0.62, r, 24).rotateY(Math.PI / 2).translate(x, y, z), ALLOY).add('metal', new THREE.RingGeometry(r * 0.62, r, 24).rotateY(-Math.PI / 2).translate(x - 0.004, y, z), ALLOY);

/** Curved sheet over a wheel, from angle a to b (0 = forward, a quarter turn = up). */
function guard(r, y, z, a, b, half, fine) {
  const rings = [], n = fine ? 12 : 4;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n, u = new THREE.Vector3(0, Math.sin(t), Math.cos(t));
    rings.push({ c: new THREE.Vector3(0, y, z).addScaledVector(u, r), u, v: X, ru: 0.012, rv: half, n: 2.6 });
  }
  return loft(rings, fine ? 10 : 6);
}

/** Lamps, plate and mirrors, the same on all: at = [y, z] of the tail, bar = [y, z] of the handlebar, wide = half its width. */
function trimmings(k, [ty, tz], [by, bz], wide, fine) {
  k.add('lens', pillow(0.06, 0.028, 0.02, [0, ty, tz], 4, fine ? 12 : 6), RED);
  k.add('anodised', slab(0.17, 0.13, 0.006, [0, ty - 0.17, tz - 0.035]), PLATE);
  for (const s of [1, -1]) {
    k.add('rubber', pipe([[s * (wide - 0.13), by, bz - 0.02], [s * wide, by - 0.01, bz - 0.07]], 0.018, fine ? 8 : 4), BLACK);
    k.add('black', pipe([[s * (wide - 0.17), by + 0.02, bz], [s * (wide - 0.09), by + 0.2, bz + 0.03]], 0.006, fine ? 5 : 3), BLACK);
    k.add('black', pillow(0.062, 0.036, 0.016, [s * (wide - 0.05), by + 0.215, bz + 0.03], 3, fine ? 12 : 6), BLACK);
    if (!fine) continue;
    k.add('metal', pillow(0.054, 0.029, 0.003, [s * (wide - 0.05), by + 0.215, bz + 0.013], 3, 10), CHROME);
    k.add('metal', pipe([[s * (wide - 0.16), by + 0.005, bz + 0.03], [s * (wide - 0.01), by, bz + 0.0]], 0.006, 5), ALLOY); // lever
    k.add('lens', pillow(0.03, 0.017, 0.017, [s * 0.14, ty - 0.02, tz + 0.03], 3, 8), AMBER);
    k.add('black', pipe([[s * 0.05, ty - 0.02, tz + 0.04], [s * 0.12, ty - 0.02, tz + 0.03]], 0.007, 4), BLACK);
  }
}

/** What a roadster and a tourer share: wheels, fork, frame, engine, exhaust. */
function machine(k, fine, engine) {
  const R = 0.31, rear = -0.7, front = 0.74, sides = fine ? 10 : 4;
  wheel(k, R, 0.062, front, fine); wheel(k, R, 0.075, rear, fine);
  for (const s of [1, -1]) {
    k.add('metal', pipe([[s * 0.1, 0.62, 0.62], [s * 0.1, 0.96, 0.49]], 0.021, sides), CHROME).add('anodised', pipe([[s * 0.1, R - 0.02, front], [s * 0.1, 0.64, 0.612]], 0.029, sides), GREY);
    k.add('black', pipe([[s * 0.11, 0.42, -0.24], [s * 0.115, R, rear - 0.05]], 0.028, fine ? 8 : 4), BLACK);                 // swing arm
    k.add('black', pipe([[s * 0.05, 0.82, 0.42], [s * 0.15, 0.62, 0.1], [s * 0.13, 0.42, -0.24]], 0.022, fine ? 7 : 4, fine ? 8 : 2), BLACK);
    k.add('black', pipe([[s * 0.13, 0.42, -0.24], [s * 0.1, 0.72, -0.62]], 0.016, fine ? 6 : 3), BLACK);
  }
  k.add('anodised', pillow(0.15, 0.15, 0.23, [0, 0.37, 0], 4, fine ? 18 : 8), engine);
  for (let i = 0, n = fine ? 7 : 1; i < n; i++) k.add('anodised', slab(0.3, fine ? 0.014 : 0.2, 0.2, [0, fine ? 0.5 + i * 0.03 : 0.59, 0.12 + (fine ? i * 0.008 : 0.02)]), i % 2 ? DARK : ALLOY); // cooling fins
  if (fine) {
    k.add('anodised', slab(0.27, 0.2, 0.17, [0, 0.59, 0.14]), DARK);
    for (const s of [1, -1]) k.add('metal', round(0.095, 0.03, 0.37, s > 0 ? 0.03 : -0.05, 20, s * 0.155), engine).add('anodised', round(0.06, 0.012, 0.37, s > 0 ? 0.03 : -0.05, 16, s * 0.174), engine);
    for (const s of [1, -1]) disc(k, 0.15, R, front, s * 0.07);
    disc(k, 0.11, R, rear, -0.07);
    k.add('black', slab(0.3, 0.24, 0.03, [0, 0.55, 0.33]).rotateX(-0.12), BLACK);                                              // radiator
    k.add('black', pipe([[0.06, R, rear], [0.075, 0.37, -0.06]], 0.008, 5).translate(0.03, 0.05, 0), DARK).add('black', pipe([[0.06, R, rear], [0.075, 0.37, -0.06]], 0.008, 5).translate(0.03, -0.06, 0), DARK); // chain
    for (const s of [1, -1]) k.add('rubber', pipe([[s * 0.15, 0.36, -0.2], [s * 0.27, 0.36, -0.2]], 0.014, 7), BLACK);            // foot pegs
    k.add('anodised', pipe([[0.12, 0.27, -0.12], [0.27, 0.02, -0.06]], 0.013, 6), DARK).add('anodised', slab(0.06, 0.012, 0.09, [0.28, 0.012, -0.06]), DARK); // side stand, on the left
  }
  for (const s of fine ? [0.07, -0.07] : [0]) k.add('chrome', pipe([[-0.17, 0.25, -0.36], [-0.13, 0.2, -0.12], [s - 0.03, 0.24, 0.22], [s, 0.42, 0.36], [s, 0.6, 0.24]], 0.021, fine ? 8 : 4, fine ? 16 : 4), CHROME);
  k.add('chrome', pipe([[-0.17, 0.25, -0.34], [-0.18, 0.29, -0.5], [-0.2, 0.39, -0.96]], (t) => 0.034 + 0.02 * Math.min(1, t * 4), fine ? 14 : 6, fine ? 8 : 2), CHROME);
}

const bars = (k, y, z, wide, fine) => k.add('black', pipe([[-wide, y - 0.01, z - 0.07], [-wide * 0.55, y, z], [-0.08, y - 0.05, z + 0.02], [0.08, y - 0.05, z + 0.02], [wide * 0.55, y, z], [wide, y - 0.01, z - 0.07]], 0.0125, fine ? 8 : 3, fine ? 20 : 5), DARK);
const tank = (fine, top = 0.99) => hull([[-0.12, 0.09, 0.76, 0.86, 2.6], [-0.04, 0.12, 0.735, 0.92, 2.6], [0.1, 0.155, 0.71, top - 0.01, 2.5], [0.25, 0.16, 0.71, top, 2.5], [0.36, 0.125, 0.735, top - 0.03, 2.4], [0.43, 0.05, 0.79, 0.9, 2.2]], fine ? 20 : 8, fine ? 16 : 4);
const saddle = (fine) => hull([[-0.78, 0.07, 0.83, 0.9, 3], [-0.7, 0.12, 0.81, 0.915, 3], [-0.48, 0.14, 0.785, 0.9, 3], [-0.3, 0.145, 0.76, 0.855, 3], [-0.12, 0.1, 0.755, 0.85, 3], [-0.06, 0.05, 0.77, 0.84, 3]], fine ? 16 : 8, fine ? 14 : 4);
const tail = (fine) => hull([[-0.86, 0.06, 0.78, 0.84, 3], [-0.78, 0.105, 0.74, 0.845, 3], [-0.5, 0.13, 0.68, 0.81, 3], [-0.25, 0.135, 0.58, 0.775, 3], [-0.14, 0.09, 0.6, 0.76, 3]], fine ? 16 : 6, fine ? 12 : 3);

const MODELS = {
  roadster(paint, k, fine) {
    machine(k, fine, GREY);
    paint.add('paint', tank(fine), WHITE).add('paint', tail(fine), WHITE).add('paint', guard(0.335, 0.31, 0.74, 0.55, 2.7, 0.062, fine), WHITE);
    if (fine) k.add('metal', round(0.035, 0.012, 0, 0, 14).rotateZ(Math.PI / 2).translate(0, 0.99, 0.2), CHROME);
    k.add('leather', saddle(fine), BLACK).add('black', guard(0.35, 0.31, -0.7, 1.5, 2.75, 0.075, fine), BLACK);
    k.add('black', ball(0.088, [0, 0.9, 0.57], [1, 1, 0.9], fine ? 20 : 8, fine ? 12 : 5), BLACK).add('chrome', round(0.094, 0.035, 0, 0, fine ? 24 : 8).rotateY(Math.PI / 2).translate(0, 0.9, 0.635), CHROME)
      .add('lens', ball(0.08, [0, 0.9, 0.65], [1, 1, 0.22], fine ? 20 : 8, fine ? 8 : 4), LAMP);
    if (fine) for (const s of [1, -1]) k.add('black', round(0.042, 0.05, 0, 0, 14).rotateY(Math.PI / 2).rotateX(-0.6).translate(s * 0.05, 1.03, 0.53), BLACK).add('lens', pillow(0.028, 0.017, 0.017, [s * 0.18, 0.88, 0.58], 3, 8), AMBER);
    bars(k, 1.06, 0.47, 0.37, fine);
    trimmings(k, [0.8, -0.875], [1.06, 0.47], 0.37, fine);
  },
  tourer(paint, k, fine) {
    machine(k, fine, DARK);
    const s1 = fine ? 20 : 8;
    paint.add('paint', tank(fine, 1.03), WHITE).add('paint', tail(fine), WHITE).add('paint', guard(0.335, 0.31, 0.74, 0.3, 2.5, 0.07, fine), WHITE);
    paint.add('paint', hull([[0.2, 0.17, 0.5, 0.74, 3.2], [0.34, 0.215, 0.56, 0.97, 3.2], [0.48, 0.21, 0.66, 1.04, 3], [0.62, 0.17, 0.74, 1.01, 2.8], [0.74, 0.115, 0.79, 0.94, 2.6], [0.83, 0.05, 0.82, 0.88, 2.4]], s1, fine ? 14 : 4), WHITE); // fairing
    k.add('black', pillow(0.075, 0.03, 0.05, [0, 0.79, 0.8], 3, fine ? 12 : 6), BLACK); // beak
    for (const s of [1, -1]) k.add('lens', pillow(0.052, 0.022, 0.03, [0, 0, 0], 3, fine ? 12 : 6).rotateZ(s * 0.35).rotateY(s * 0.45).translate(s * 0.066, 0.9, 0.735), LAMP);
    k.add('lens', loft([[0.98, 0.64, 0.13], [1.08, 0.565, 0.135], [1.18, 0.48, 0.115], [1.24, 0.42, 0.07]].map(([y, z, w]) => ({ c: new THREE.Vector3(0, y, z), u: X, v: new THREE.Vector3(0, 0.6, 0.8), ru: w, rv: 0.009, n: 2.5 })), fine ? 14 : 6), GLASS); // screen
    k.add('leather', saddle(fine), BLACK).add('black', guard(0.35, 0.31, -0.7, 1.5, 2.75, 0.075, fine), BLACK);
    k.add('black', pillow(0.2, 0.155, 0.19, [0, 1.07, -0.86], 5, fine ? 20 : 8), DARK).add('black', slab(0.26, 0.02, 0.36, [0, 0.905, -0.82]), BLACK);
    for (const s of [1, -1]) k.add('black', pillow(0.095, 0.17, 0.24, [s * 0.255, 0.68, -0.72], 5, fine ? 18 : 8), DARK);
    if (fine) k.add('lens', slab(0.16, 0.03, 0.01, [0, 1.05, -1.045]), RED).add('anodised', slab(0.38, 0.012, 0.37, [0, 1.1, -0.86]), GREY);
    bars(k, 1.08, 0.42, 0.38, fine);
    trimmings(k, [0.8, -0.875], [1.08, 0.42], 0.38, fine);
  },
  scooter(paint, k, fine) {
    const R = 0.225, rear = -0.62, front = 0.62, s1 = fine ? 18 : 8;
    wheel(k, R, 0.055, front, fine, 3); wheel(k, R, 0.055, rear, fine, 3);
    paint.add('paint', hull([[-0.84, 0.05, 0.6, 0.72, 2.6], [-0.76, 0.13, 0.52, 0.76, 2.6], [-0.55, 0.19, 0.42, 0.77, 2.6], [-0.32, 0.195, 0.34, 0.755, 2.7], [-0.14, 0.16, 0.3, 0.73, 3], [-0.08, 0.13, 0.3, 0.7, 3]], s1, fine ? 14 : 4), WHITE);
    // The shield before the knees, from the floor up to the steering head, and the front mudguard.
    paint.add('paint', loft([[0.24, 0.34, 0.15], [0.32, 0.42, 0.2], [0.5, 0.44, 0.215], [0.7, 0.4, 0.205], [0.86, 0.35, 0.15], [0.93, 0.33, 0.09]].map(([y, z, w]) => ({ c: new THREE.Vector3(0, y, z), u: X, v: new THREE.Vector3(0, 0, 1), ru: w, rv: 0.045, n: 2.8 })), s1), WHITE);
    paint.add('paint', guard(R + 0.022, R, front, 0.35, 2.6, 0.062, fine), WHITE).add('paint', pillow(0.12, 0.075, 0.09, [0, 0.98, 0.35], 3, fine ? 16 : 8), WHITE);
    k.add('black', slab(0.3, 0.05, 0.52, [0, 0.27, 0.14]), DARK).add('leather', hull([[-0.8, 0.09, 0.77, 0.83, 3], [-0.68, 0.14, 0.755, 0.865, 3], [-0.44, 0.15, 0.745, 0.84, 3], [-0.2, 0.13, 0.73, 0.81, 3], [-0.08, 0.06, 0.73, 0.78, 3]], fine ? 14 : 6, fine ? 12 : 4), BLACK);
    k.add('anodised', pipe([[0, R, front], [0, 0.42, 0.5], [0, 0.92, 0.35]], 0.024, fine ? 8 : 4, fine ? 8 : 2), GREY).add('anodised', pillow(0.07, 0.09, 0.27, [0.12, 0.27, -0.45], 4, fine ? 12 : 6), GREY);
    k.add('black', pipe([[-0.14, 0.25, -0.35], [-0.155, 0.29, -0.8]], 0.052, fine ? 12 : 6), DARK);
    k.add('lens', pillow(0.075, 0.05, 0.03, [0, 0.985, 0.425], 2.6, fine ? 16 : 8), LAMP);
    if (fine) {
      for (const s of [1, -1]) k.add('lens', pillow(0.045, 0.02, 0.012, [s * 0.13, 0.72, 0.445], 3, 8), AMBER).add('metal', pipe([[s * 0.1, 0.8, -0.72], [s * 0.1, 0.86, -0.92], [0, 0.865, -0.95]], 0.01, 6, 8), CHROME);
      k.add('metal', pipe([[-0.09, 0.19, -0.2], [-0.13, 0.012, -0.24]], 0.012, 6), DARK).add('metal', pipe([[0.09, 0.19, -0.2], [0.13, 0.012, -0.24]], 0.012, 6), DARK); // centre stand
      disc(k, 0.095, R, front, -0.06);
    }
    bars(k, 1.03, 0.33, 0.33, fine);
    trimmings(k, [0.67, -0.835], [1.03, 0.33], 0.33, fine);
  },
  /** Under a tarpaulin: one sees the shape of a bike, folds, and the feet of the tyres. */
  covered(paint, k, fine) {
    k.add('rubber', new THREE.TorusGeometry(0.25, 0.062, fine ? 6 : 4, fine ? 20 : 10).rotateY(Math.PI / 2).translate(0, 0.31, 0.74), BLACK).add('rubber', new THREE.TorusGeometry(0.25, 0.07, fine ? 6 : 4, fine ? 20 : 10).rotateY(Math.PI / 2).translate(0, 0.31, -0.7), BLACK);
    const fold = fine ? (a, t) => 0.012 * Math.sin(a * 9 + t * 5) * (0.4 + 0.6 * Math.max(0, -Math.sin(a))) + 0.008 * Math.sin(a * 4 - t * 23) : null;
    paint.add('cloth', hull([[-1.06, 0.04, 0.3, 0.62, 2.4], [-1.0, 0.13, 0.17, 0.82, 2.6], [-0.8, 0.2, 0.13, 0.93, 2.6], [-0.4, 0.24, 0.14, 0.91, 2.7], [-0.05, 0.25, 0.14, 0.95, 2.5], [0.25, 0.28, 0.14, 1.04, 2.2], [0.44, 0.34, 0.15, 1.15, 1.8], [0.66, 0.22, 0.14, 1.03, 2.2], [0.9, 0.13, 0.17, 0.76, 2.4], [1.06, 0.05, 0.28, 0.52, 2.4]], fine ? 36 : 10, fine ? 30 : 8, fold), COVER);
  },
};
