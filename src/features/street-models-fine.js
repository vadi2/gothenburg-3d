// Street furniture as it looks from a few steps away. street-details.js uses these near the camera and the simple
// models further off, so both have the same size and place. Fronts face +z, origin on the ground.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { model, box, cyl } from './street-models.js';

const GALVANISED = '#9aa1a6', GREY = '#5d6368', DARK = '#2b3033', BLACK = '#17191b', PAPER = '#e9e9e2', INK = '#3a3f44';

/** A round pole on a base plate with four bolts, closed by a cap. */
export function pole(T, r0, r1, h, colour) {
  const parts = [[cyl(T, r0, r1, h, 12, 0, h / 2, 0), colour], [cyl(T, r0 * 1.12, r0 * 1.12, 0.03, 12, 0, h, 0), DARK], [cyl(T, r1 * 1.45, r1 * 1.6, 0.05, 12, 0, 0.025, 0), DARK]];
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) parts.push([cyl(T, 0.012, 0.012, 0.03, 6, x * r1 * 1.05, 0.06, z * r1 * 1.05), GALVANISED]);
  return parts;
}

/** A plate with round corners, r in m, standing up and facing +z; `z` is its back. */
export function plate(T, w, h, d, r, x, y, z, bevel = 0) {
  const s = new T.Shape(), a = w / 2 - bevel, b = h / 2 - bevel;
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  return new T.ExtrudeGeometry(s, { depth: d - 2 * bevel, curveSegments: 3, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(x, y, z + bevel);
}

/** A bent tube through points. */
export const tube = (T, points, r, segments, sides = 7) =>
  new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.35), segments, r, sides);

/** Street dirt: darker towards the ground, and paler on top where the sun has bleached the paint. */
export function weathered(geo, height) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array;
  for (let i = 0; i < p.length; i += 3) {
    const k = (0.62 + 0.38 * Math.min(1, p[i + 1] / 0.35)) * (0.95 + 0.07 * Math.min(1, p[i + 1] / height)) * (n[i + 1] < -0.5 ? 0.7 : 1);
    c[i] *= k; c[i + 1] *= k; c[i + 2] *= k;
  }
  return geo;
}

export const binFine = (T) => {
  const parts = [
    [cyl(T, 0.225, 0.2, 0.74, 20, 0, 0.49, 0), '#2f4a3a'], [cyl(T, 0.2, 0.24, 0.06, 20, 0, 0.1, 0), '#1d2a23'], [cyl(T, 0.16, 0.19, 0.07, 12, 0, 0.035, 0), DARK],
    [new T.TorusGeometry(0.228, 0.016, 5, 20).rotateX(Math.PI / 2).translate(0, 0.86, 0), '#1d2a23'],
    [new T.CylinderGeometry(0.2, 0.2, 0.05, 20, 1, true).translate(0, 0.875, 0), '#d9dcd6'], // the bag, folded over the rim
    [new T.CircleGeometry(0.2, 20).rotateX(-Math.PI / 2).translate(0, 0.84, 0), '#0c0e0d'],
    [new T.SphereGeometry(0.27, 20, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.38, 1).translate(0, 1.06, 0), '#24382d'],
    [cyl(T, 0.275, 0.275, 0.03, 20, 0, 1.055, 0), '#1d2a23'],
    [plate(T, 0.15, 0.15, 0.012, 0.02, 0, 0.6, 0.212), '#c9cdc4'], [box(T, 0.09, 0.012, 0.004, 0, 0.625, 0.225), INK], [box(T, 0.06, 0.012, 0.004, 0, 0.59, 0.225), INK],
  ];
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * Math.PI * 2; parts.push([new T.BoxGeometry(0.03, 0.66, 0.014).rotateX(-0.03).translate(0, 0.49, 0.216).rotateY(a), '#38574a']); }
  for (let i = 0; i < 3; i++) { const a = ((i + 0.5) / 3) * Math.PI * 2; parts.push([box(T, 0.03, 0.2, 0.02, Math.sin(a) * 0.215, 0.95, Math.cos(a) * 0.215), '#1d2a23']); }
  return weathered(model(T, parts), 1.1);
};

export const postBoxFine = (T) => weathered(model(T, [
  [box(T, 0.07, 0.86, 0.07, 0, 0.43, -0.02), GREY], [box(T, 0.22, 0.02, 0.22, 0, 0.01, -0.02), DARK], [box(T, 0.3, 0.02, 0.24, 0, 0.85, 0), DARK],
  [plate(T, 0.48, 0.62, 0.36, 0.035, 0, 1.17, -0.18, 0.012), '#efb51a'],
  [plate(T, 0.53, 0.05, 0.42, 0.015, 0, 1.495, -0.2, 0.008), '#d9a011'],
  [new T.BoxGeometry(0.38, 0.1, 0.012).rotateX(-0.42).translate(0, 1.4, 0.205), '#f6c640'], // the flap, over a dark slot
  [box(T, 0.38, 0.075, 0.012, 0, 1.36, 0.178), '#120f08'],
  [plate(T, 0.4, 0.3, 0.008, 0.02, 0, 1.12, 0.178), '#e2a714'], // door
  [plate(T, 0.2, 0.13, 0.006, 0.008, -0.06, 1.16, 0.186), PAPER], [box(T, 0.14, 0.012, 0.003, -0.07, 1.195, 0.193), INK], [box(T, 0.15, 0.008, 0.003, -0.06, 1.17, 0.193), '#8b9196'],
  [box(T, 0.15, 0.008, 0.003, -0.06, 1.15, 0.193), '#8b9196'], [box(T, 0.1, 0.008, 0.003, -0.085, 1.13, 0.193), '#8b9196'],
  [new T.CylinderGeometry(0.014, 0.014, 0.01, 10).rotateX(Math.PI / 2).translate(0.14, 1.12, 0.19), GALVANISED],
]), 1.5);

export const bollardFine = (T) => {
  const profile = [[0.15, 0], [0.15, 0.03], [0.115, 0.06], [0.1, 0.14], [0.1, 0.2], [0.086, 0.23], [0.078, 0.7], [0.092, 0.72], [0.092, 0.76], [0.076, 0.78], [0.076, 0.86], [0.095, 0.88], [0.097, 0.91], [0.07, 0.945], [0.035, 0.962], [0, 0.966]];
  return weathered(model(T, [
    [new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 16), DARK],
    [new T.CylinderGeometry(0.0795, 0.0795, 0.065, 16, 1, true).translate(0, 0.82, 0), '#dcdcd4'],
  ]), 1);
};

/** One hoop of a bike rack. */
export const rackFine = (T) => weathered(model(T, [
  [tube(T, [[0, 0, -0.35], [0, 0.55, -0.35], [0, 0.76, -0.29], [0, 0.82, -0.12], [0, 0.82, 0.12], [0, 0.76, 0.29], [0, 0.55, 0.35], [0, 0, 0.35]], 0.024, 22), GALVANISED],
  ...[-0.35, 0.35].map((z) => [cyl(T, 0.055, 0.06, 0.015, 10, 0, 0.0075, z), GREY]),
]), 0.8);

/** White parts take the colour of the instance. */
export const bikeFine = (T) => parkedBike(T, false);
/** Step-through frame, wire basket and the front wheel turned aside. */
export const lowBikeFine = (T) => parkedBike(T, true);

function parkedBike(T, low) {
  const bar = (z0, y0, z1, y1, r = 0.017) => new T.CylinderGeometry(r, r, Math.hypot(z1 - z0, y1 - y0), 6).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(0, (y0 + y1) / 2, (z0 + z1) / 2);
  const across = (r, w, y, z, n = 12) => new T.CylinderGeometry(r, r, w, n).rotateZ(Math.PI / 2).translate(0, y, z);
  const ring = (r, t, z, sides, segments, arc = Math.PI * 2, from = 0) => new T.TorusGeometry(r, t, sides, segments, arc).rotateZ(from).rotateY(-Math.PI / 2).translate(0, 0.35, z);
  const parts = [], front = []; // front: all that turns with the handlebar
  for (const z of [-0.52, 0.52]) {
    const to = z > 0 ? front : parts;
    to.push([ring(0.335, 0.019, z, 5, 24), '#161616'], [ring(0.31, 0.009, z, 3, 24), '#a4a9ad'], [across(0.025, 0.09, 0.35, z, 8), '#a4a9ad']);
    for (let i = 0; i < 9; i++) to.push([new T.BoxGeometry(0.003, 0.62, 0.003).rotateX((i / 9) * Math.PI).translate(0, 0.35, z), '#8d9296']);
    to.push([ring(0.365, 0.014, z, 3, 12, 2.3, z < 0 ? 0.55 : 0.75), low ? '#a4a9ad' : '#26282a']); // mudguard
  }
  if (low) parts.push([tube(T, [[0, 0.32, -0.05], [0, 0.36, 0.12], [0, 0.5, 0.26], [0, 0.74, 0.39]], 0.021, 10, 6), '#ffffff'], [tube(T, [[0, 0.52, -0.11], [0, 0.5, 0.06], [0, 0.6, 0.24], [0, 0.82, 0.37]], 0.015, 10, 6), '#ffffff']);
  else parts.push([bar(-0.05, 0.32, 0.38, 0.78, 0.02), '#ffffff'], [bar(-0.18, 0.76, 0.38, 0.84), '#ffffff']);
  parts.push(
    [bar(-0.05, 0.32, -0.2, 0.86), '#ffffff'], [bar(-0.52, 0.35, -0.05, 0.32, 0.011), '#ffffff'], [bar(-0.52, 0.35, -0.17, 0.74, 0.01), '#ffffff'], [bar(-0.2, 0.86, -0.215, 0.92, 0.012), '#a4a9ad'],
    [new T.SphereGeometry(0.1, 8, 5).scale(low ? 1.1 : 0.85, 0.32, 1.45).translate(0, 0.94, -0.24), low ? '#4a2f20' : '#1d1a18'],
    [across(0.085, 0.012, 0.32, -0.05, 14), '#5b6064'], [box(T, 0.02, 0.045, 0.46, 0.035, 0.36, -0.28), '#26282a'], // chain ring and guard
    [box(T, 0.012, 0.17, 0.02, 0.06, 0.24, -0.05), '#5b6064'], [box(T, 0.012, 0.17, 0.02, -0.06, 0.4, -0.05), '#5b6064'], [box(T, 0.08, 0.02, 0.05, 0.1, 0.16, -0.05), '#161616'], [box(T, 0.08, 0.02, 0.05, -0.1, 0.48, -0.05), '#161616'],
    [box(T, 0.13, 0.012, 0.34, 0, 0.76, -0.52), '#26282a'], [bar(-0.6, 0.76, -0.53, 0.36, 0.006), '#26282a'], // carrier
    [box(T, 0.05, 0.035, 0.02, 0, 0.72, -0.7), '#a8201c'],
  );
  front.push(
    [bar(0.52, 0.35, 0.36, 0.9, 0.014), '#ffffff'], [bar(0.36, 0.9, 0.345, 1.0, 0.012), '#a4a9ad'], [across(0.025, 0.05, 0.86, 0.43, 8), '#d8dbdd'],
    [tube(T, [[-0.29, 0.99, 0.16], [-0.27, 1.03, 0.26], [-0.1, 1.02, 0.35], [0.1, 1.02, 0.35], [0.27, 1.03, 0.26], [0.29, 0.99, 0.16]], 0.011, 14, 5), '#a4a9ad'],
  );
  for (const x of [-1, 1]) front.push([new T.CylinderGeometry(0.017, 0.017, 0.11, 7).rotateX(1.2).translate(x * 0.292, 0.985, 0.15), '#1d1a18']);
  if (low) {
    const wire = (y, k) => [[-k, k], [k, k], [k, -k], [-k, -k]].forEach(([x, z], i, all) => { // one loop of the basket
      const [x1, z1] = all[(i + 1) % 4], w = 0.17, d = 0.13;
      front.push([new T.BoxGeometry(Math.abs(x1 - x) * w + 0.006, 0.006, Math.abs(z1 - z) * d + 0.006).translate(((x + x1) / 2) * w, y, 0.55 + ((z + z1) / 2) * d), '#33373a']);
    });
    for (const [y, k] of [[0.76, 0.8], [0.82, 0.86], [0.88, 0.92], [0.94, 0.96], [1.0, 1]]) wire(y, k);
    for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * 0.31; for (const s of [-1, 1]) front.push([box(T, 0.004, 0.25, 0.004, u, 0.88, 0.55 + s * 0.118), '#33373a'], [box(T, 0.004, 0.25, 0.004, s * 0.154, 0.88, 0.55 + u * 0.78), '#33373a']); }
    front.push([box(T, 0.28, 0.005, 0.21, 0, 0.757, 0.55), '#33373a']);
    for (const [g] of front) g.translate(0, 0, -0.4).rotateY(0.42).translate(0, 0, 0.4);
  }
  return model(T, [...parts, ...front]);
}

export const crossingSignFine = (T) => {
  const tri = (r, z, c) => [new T.CircleGeometry(r, 3).rotateZ(Math.PI / 2).translate(0, 2.4, z), c];
  const limb = (x, y, h, turn, w = 0.022) => [new T.BoxGeometry(w, h, 0.002).rotateZ(turn).translate(x, y, 0.0475), '#141414'];
  return weathered(model(T, [
    ...pole(T, 0.03, 0.03, 2.8, GALVANISED),
    [plate(T, 0.62, 0.62, 0.018, 0.045, 0, 2.45, 0.022), '#eef0ee'], [plate(T, 0.585, 0.585, 0.003, 0.035, 0, 2.45, 0.04), '#1f56a8'],
    [box(T, 0.1, 0.03, 0.05, 0, 2.62, 0.005), GREY], [box(T, 0.1, 0.03, 0.05, 0, 2.28, 0.005), GREY],
    tri(0.25, 0.0445, '#f4f4f0'),
    [new T.CircleGeometry(0.024, 10).translate(0.004, 2.512, 0.0475), '#141414'],
    limb(0, 2.43, 0.1, 0.08, 0.042), limb(0.032, 2.44, 0.085, 0.6, 0.016), limb(-0.034, 2.44, 0.085, -0.6, 0.016), limb(0.026, 2.345, 0.11, 0.42), limb(-0.026, 2.345, 0.11, -0.42),
    ...[-0.11, -0.037, 0.037, 0.11].map((x) => [box(T, 0.036, 0.014, 0.002, x, 2.292, 0.0475), '#141414']),
  ]), 2.7);
};

export const signalFine = (T) => {
  const parts = [
    ...pole(T, 0.052, 0.062, 3.42, GREY),
    [plate(T, 0.46, 1.1, 0.012, 0.09, 0, 2.83, 0.055), BLACK], // backboard
    [plate(T, 0.32, 0.96, 0.1, 0.06, 0, 2.83, 0.06, 0.012), '#1c1f21'],
    [box(T, 0.06, 0.05, 0.1, 0, 3.2, 0.03), GREY], [box(T, 0.06, 0.05, 0.1, 0, 2.46, 0.03), GREY],
    [cyl(T, 0.085, 0.085, 0.5, 12, 0, 0.75, 0), '#4d5358'], // fuse box around the foot
    [plate(T, 0.115, 0.2, 0.09, 0.02, 0, 1.12, 0.05, 0.008), '#e3b41f'], [new T.CylinderGeometry(0.026, 0.028, 0.02, 12).rotateX(Math.PI / 2).translate(0, 1.09, 0.148), '#c9cdd0'],
    [box(T, 0.07, 0.05, 0.004, 0, 1.17, 0.142), '#1f56a8'], [box(T, 0.1, 0.02, 0.1, 0, 1.235, 0.095), DARK],
  ];
  for (const y of [2.55, 2.83, 3.11]) {
    parts.push([new T.CircleGeometry(0.1, 18).translate(0, y, 0.163), '#262b2e'], [new T.TorusGeometry(0.108, 0.009, 4, 18).translate(0, y, 0.162), '#0d0e0f']);
    // Visor: a tube cut open at the bottom, seen from both sides.
    for (const r of [0.114, 0.109]) {
      const g = new T.CylinderGeometry(r, r, 0.19, 14, 1, true, Math.PI * 0.72, Math.PI * 1.56).rotateX(Math.PI / 2).rotateZ(Math.PI);
      if (r < 0.112) { g.index.array.reverse(); for (let i = 0; i < g.attributes.normal.array.length; i++) g.attributes.normal.array[i] *= -1; }
      parts.push([g.translate(0, y, 0.255), r < 0.112 ? '#0b0c0d' : '#17191b']);
    }
  }
  return weathered(model(T, parts), 3.3);
};

/** Rows of text and numbers on a timetable, w x h m around x, y, in front of z. */
function timetable(T, w, h, x, y, z, side = 1) {
  const parts = [[box(T, w, h, 0.004, x, y, z), '#f1f1ea'], [box(T, w, h * 0.12, 0.004, x, y + h * 0.44, z + side * 0.002), '#2a66a5']], rows = Math.round(h / 0.055);
  for (let i = 1; i < rows - 1; i++) {
    const v = y + h * 0.36 - (i - 1) * 0.05;
    if (v < y - h * 0.45) break;
    parts.push([box(T, w * 0.12, 0.022, 0.004, x - side * w * 0.38, v, z + side * 0.002), ['#c8452f', '#3b7d4f', '#d99a1c', '#4a6fa8'][i % 4]]);
    parts.push([box(T, w * (0.45 + 0.2 * ((i * 7) % 3)) * 0.7, 0.01, 0.004, x + side * w * 0.05, v, z + side * 0.002), '#6f757a']);
  }
  return parts;
}

export const stopPoleFine = (T) => {
  // The signs hang on both sides of the pole, so that it never crosses the picture.
  const parts = [...pole(T, 0.034, 0.036, 2.85, GALVANISED)];
  for (const y of [1.3, 1.7, 2.42, 2.68]) parts.push([box(T, 0.1, 0.03, 0.08, 0, y, 0), GREY]); // clamps
  for (const s of [1, -1]) {
    const z = (d, depth) => (s > 0 ? d : -d - depth);
    parts.push([plate(T, 0.52, 0.52, 0.008, 0.05, 0, 2.55, z(0.038, 0.008)), '#e8ebea'], [plate(T, 0.42, 0.62, 0.02, 0.02, 0, 1.5, z(0.038, 0.02), 0.005), GREY], ...timetable(T, 0.34, 0.52, 0, 1.5, s * 0.06, s));
    // A bus from the front, the same on both sides.
    const p = (w, h, r, x, y, k, c) => parts.push([plate(T, w, h, 0.002, r, x, y, z(0.046 + 0.002 * k, 0.002)), c]);
    p(0.49, 0.49, 0.04, 0, 2.55, 0, '#2a66a5'); p(0.25, 0.27, 0.035, 0, 2.565, 1, '#f4f4f0'); p(0.2, 0.11, 0.015, 0, 2.6, 2, '#2a66a5'); p(0.12, 0.022, 0.006, 0, 2.68, 2, '#2a66a5');
    for (const x of [-0.08, 0.08]) { p(0.035, 0.03, 0.012, x, 2.475, 2, '#2a66a5'); p(0.045, 0.05, 0.01, x, 2.415, 1, '#f4f4f0'); }
  }
  return weathered(model(T, parts), 2.8);
};

export const shelterFine = (T) => {
  const FRAME = '#3a4045', parts = [
    [box(T, 4.1, 0.05, 1.72, 0, 2.52, 0), '#4d5459'], [box(T, 4, 0.03, 1.6, 0, 2.41, 0), '#cfd2cf'], // roof and pale ceiling
    [box(T, 4.1, 0.13, 0.05, 0, 2.46, 0.84), FRAME], [box(T, 4.1, 0.13, 0.05, 0, 2.46, -0.84), FRAME], [box(T, 0.05, 0.13, 1.7, -2.03, 2.46, 0), FRAME], [box(T, 0.05, 0.13, 1.7, 2.03, 2.46, 0), FRAME],
    [box(T, 2.6, 0.02, 0.09, 0, 2.385, 0.1), '#f6f2e4'], [box(T, 1.5, 0.1, 0.006, -0.9, 2.46, 0.868), '#2a66a5'], [box(T, 0.6, 0.035, 0.004, -1.2, 2.46, 0.872), '#f4f4f0'],
  ];
  for (const x of [-1.9, 1.9]) for (const z of [-0.7, 0.7]) parts.push([box(T, 0.07, 2.4, 0.07, x, 1.2, z), FRAME], [box(T, 0.16, 0.02, 0.16, x, 0.01, z), DARK]);
  for (const x of [-0.64, 0.64]) parts.push([box(T, 0.045, 2.1, 0.045, x, 1.35, -0.7), FRAME]);
  for (const y of [0.3, 2.2]) {
    parts.push([box(T, 3.8, 0.045, 0.045, 0, y, -0.7), FRAME]);
    for (const x of [-1.9, 1.9]) parts.push([box(T, 0.045, 0.045, 1.4, x, y, 0), FRAME]);
  }
  // Bench: four slats on steel brackets, with an arm rest.
  for (let i = 0; i < 4; i++) parts.push([plate(T, 2.4, 0.032, 0.088, 0.008, -0.5, 0.5, -0.65 + i * 0.1), ['#8a6a45', '#94724b', '#80613e', '#8f6d47'][i]]);
  for (const x of [-1.5, 0.5]) parts.push([box(T, 0.05, 0.05, 0.4, x, 0.455, -0.45), FRAME], [box(T, 0.05, 0.46, 0.05, x, 0.23, -0.45), FRAME], [box(T, 0.14, 0.015, 0.2, x, 0.008, -0.45), DARK]);
  parts.push([tube(T, [[-0.5, 0.5, -0.62], [-0.5, 0.72, -0.6], [-0.5, 0.74, -0.45], [-0.5, 0.72, -0.3], [-0.5, 0.5, -0.28]], 0.014, 12, 6), GALVANISED]);
  parts.push([plate(T, 0.78, 1.0, 0.05, 0.02, 1.27, 1.45, -0.69, 0.006), GREY], ...timetable(T, 0.68, 0.9, 1.27, 1.45, -0.637));
  // Dots on the glass, so that nobody walks into it.
  for (const y of [1.0, 1.55]) {
    for (let i = 0; i < 24; i++) { const x = -1.76 + i * 0.12; if (x < 0.8) parts.push([box(T, 0.055, 0.03, 0.026, x, y, -0.7), '#e6ecec']); }
    for (const x of [-1.9, 1.9]) for (let i = 0; i < 10; i++) parts.push([box(T, 0.026, 0.03, 0.055, x, y, -0.54 + i * 0.12), '#e6ecec']);
  }
  return weathered(model(T, parts), 2.5);
};

/** What the tube in the shelter's ceiling lights up at night, to be added to the picture: black adds nothing. */
export const shelterLight = (T) => {
  const at = [], col = [];
  /** A sheet from corner o along u and v, n x m; light(x, y, z) is its brightness. */
  const sheet = (o, u, v, n, m, light) => {
    const p = (i, j) => o.map((c, k) => c + (u[k] * i) / n + (v[k] * j) / m);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const q = p(i + a, j + b), l = light(...q);
      at.push(...q); col.push(l, l * 0.93, l * 0.78);
    }
  };
  const near = (x, z, r) => Math.max(0, 1 - Math.hypot(Math.max(0, Math.abs(x) - 1.2), z - 0.1) / r);
  sheet([-1.3, 2.373, 0.055], [2.6, 0, 0], [0, 0, 0.09], 1, 1, () => 1); // the tube
  sheet([-1.95, 2.39, -0.8], [3.9, 0, 0], [0, 0, 1.6], 10, 6, (x, y, z) => 0.05 + 0.2 * near(x, z, 0.9) ** 2);
  sheet([0.93, 1.0, -0.625], [0.68, 0, 0], [0, 0.9, 0], 1, 3, (x, y) => 0.1 + 0.07 * (y - 1)); // timetable
  sheet([-1.7, 0.52, -0.25], [2.28, 0, 0], [0, 0, -0.34], 1, 1, () => 0.05); // bench
  sheet([-3.2, 0.27, 2.1], [6.4, 0, 0], [0, 0, -4.2], 16, 12, (x, y, z) => 0.1 * near(x, z, 2) ** 2); // ground
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return g;
};

/** Both sides of the poster in the light box at the end of the CAD shelter: a winter night over the archipelago, invented. `out` m in front of the sheet, `glow` times as bright. */
export const shelterPoster = (T, out = 0, glow = 1) => {
  const parts = [], W = 1.1, H = 1.7, MID = 1.27;
  const flat = (geo, z, colour) => { for (const s of [1, -1]) parts.push([geo.clone().translate(0, MID, 0.054 + out + z * 0.0012).rotateY((s * Math.PI) / 2).translate(1.9, 0, 0), colour]); };
  const block = (w, h, x, y, z, colour) => flat(new T.PlaneGeometry(w, h).translate(x, y, 0), z, colour);
  const shape = (points, z, colour) => flat(new T.ShapeGeometry(new T.Shape(points.map((p) => new T.Vector2(...p)))), z, colour);
  block(W, H, 0, 0, 0, '#3f6f96');
  block(W, 0.36, 0, -0.03, 1, '#6f9bb8'); block(W, 0.16, 0, -0.13, 2, '#b9c7c4');
  flat(new T.CircleGeometry(0.17, 28).translate(0.2, 0.36, 0), 2, '#f2e7c6');
  shape([[-W / 2, -0.21], [W / 2, -0.21], [W / 2, 0.03], [0.32, 0.1], [0.08, 0.02], [-0.16, 0.13], [-0.4, 0.05], [-W / 2, 0.1]], 3, '#2c4a5e'); // rocks
  block(W, 0.3, 0, -0.36, 3, '#35607c'); // water
  for (const [w, y] of [[0.3, -0.25], [0.22, -0.31], [0.13, -0.37]]) block(w, 0.012, 0.2, y, 4, '#d8cda9'); // the moon in it
  block(0.2, 0.11, -0.22, -0.13, 4, '#b23c2c'); shape([[-0.35, -0.075], [-0.09, -0.075], [-0.22, 0.015]], 4, '#20262b'); block(0.035, 0.045, -0.25, -0.125, 5, '#ffd98a'); block(0.035, 0.045, -0.18, -0.125, 5, '#ffd98a'); // a boathouse
  block(W, 0.34, 0, -0.68, 4, '#ece6d6');
  block(0.72, 0.075, -0.13, -0.6, 5, '#1d3a57'); block(0.5, 0.03, -0.24, -0.69, 5, '#9c3327'); block(0.62, 0.016, -0.18, -0.75, 5, '#6b737a'); block(0.44, 0.016, -0.27, -0.785, 5, '#6b737a');
  const all = model(T, parts);
  all.attributes.color.array.forEach((v, k, a) => { a[k] = v * glow; });
  return all;
};
/** What is printed in the CAD shelter: the timetable and the poster. */
export const shelterPrint = (T) => mergeGeometries([model(T, timetable(T, 0.68, 0.9, 1.27, 1.45, -0.637)), shelterPoster(T)]);
