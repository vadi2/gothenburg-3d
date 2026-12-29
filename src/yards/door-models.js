// What stands outside the doors of the post-war blocks, as plain geometry with vertex colours: front towards +z, origin on the ground.
import { model, box, cyl } from '../features/street-models.js';
import { PLACES, APART } from './doors.js';
import { grain, BARE, PAINTED } from '../core/board-look.js';

const DEEP = 0.45; // m into the ground, because yards slope
const ZINC = '#8b9296', PALE = '#a3a9ab', CONCRETE = '#8d8a82', ROOF = '#2f3233';
// Falu red with white corners, brown and grey-green with dark ones.
export const SHEDS = [['#5f3027', '#bdbab0'], ['#4d3d31', '#35302b'], ['#59614f', '#c0bdb2']];

function limb(T, a, b, r, n = 7) {
  const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length();
  return new T.CylinderGeometry(r, r, l, n, 1).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l))).translate(...a);
}

/** A low galvanised stand that holds front wheels, the wall behind it. */
export function stand(T, fine) {
  const parts = [], w = PLACES * APART, n = fine ? 7 : 3;
  for (const z of [0.12, 0.52]) parts.push([box(T, w, 0.035, 0.035, 0, 0.05, z), ZINC]);
  for (let i = 0; i < PLACES; i++) for (const s of [-0.035, 0.035]) {
    const x = (i + 0.5 - PLACES / 2) * APART + s;
    const line = [[x, 0.05, 0.12], [x, 0.36, 0.17], [x, 0.44, 0.28], [x, 0.36, 0.4], [x, 0.05, 0.52]];
    for (let k = 0; k + 1 < line.length; k++) parts.push([limb(T, line[k], line[k + 1], 0.008, n), PALE]);
  }
  return shade(model(T, parts));
}

/** Planks on two frames of steel tube, a bit worn. */
export function bench(T, fine) {
  const parts = [], WOOD = ['#7a6247', '#6f5a43', '#816a4e'], n = fine ? 8 : 4;
  for (let i = 0; i < 4; i++) parts.push([box(T, 1.6, 0.035, 0.095, 0, 0.45, -0.02 + i * 0.11), WOOD[i % 3]]);
  for (let i = 0; i < 2; i++) parts.push([new T.BoxGeometry(1.6, 0.095, 0.03).rotateX(-0.2).translate(0, 0.64 + i * 0.14, -0.12 - i * 0.03), WOOD[(i + 1) % 3]]);
  for (const x of [-0.6, 0.6]) for (const [a, b] of [[[x, -DEEP, 0.3], [x, 0.43, 0.3]], [[x, 0.42, 0.33], [x, 0.42, -0.08]], [[x, -DEEP, -0.05], [x, 0.43, -0.08]], [[x, 0.42, -0.08], [x, 0.84, -0.18]]]) parts.push([limb(T, a, b, 0.02, n), '#4a4f50']);
  return grain(T, shade(model(T, parts)), parts, (colour) => (WOOD.includes(colour) ? BARE : 0));
}

/** A small bin of sheet on a post. */
export function bin(T, fine) {
  const n = fine ? 16 : 8;
  return shade(model(T, [
    [cyl(T, 0.025, 0.025, 1.0 + DEEP, n / 2, 0, (1.0 - DEEP) / 2, -0.16), ZINC],
    [cyl(T, 0.16, 0.135, 0.46, n, 0, 0.7, 0), '#3c4a42'], [cyl(T, 0.168, 0.168, 0.03, n, 0, 0.93, 0), '#2f3a34'],
    [new T.CircleGeometry(0.14, n).rotateX(-Math.PI / 2).translate(0, 0.947, 0), '#121412'],
  ]));
}

/** The frame on which carpets are hung and beaten: two posts, bars at three heights and a shelf of slats. */
export function carpets(T, fine) {
  const parts = [], w = 1.25, n = fine ? 9 : 5;
  for (const s of [-1, 1]) parts.push([cyl(T, 0.035, 0.035, 1.9 + DEEP, n, s * w, (1.9 - DEEP) / 2, 0), ZINC], [limb(T, [s * w, 0.95, -0.42], [s * w, 0.95, 0.42], 0.022, n), ZINC], [limb(T, [s * w, 1.35, 0], [s * w, 0.95, 0.42], 0.014, n), ZINC], [limb(T, [s * w, 1.35, 0], [s * w, 0.95, -0.42], 0.014, n), ZINC]);
  for (const [y, z] of [[1.87, 0], [0.95, -0.42], [0.95, 0.42]]) parts.push([limb(T, [-w - 0.04, y, z], [w + 0.04, y, z], y > 1 ? 0.03 : 0.024, n), PALE]);
  return shade(model(T, parts));
}

const TIMBERS = ['#7f6d54', '#766650', '#8a775c', '#6f6250']; // impregnated pine, gone grey and brown
const plank = (T, w, h, d, x, y, z, turn = 0) => new T.BoxGeometry(w, h, d).rotateX(turn).translate(x, y, z);

/** A table and its two benches in one piece, 1.77 x 1.61 m, 73 cm high: planks on two frames with splayed legs. */
export function picnic(T, fine) {
  const parts = [], many = fine ? 5 : 1, tone = (i) => TIMBERS[(i * 3 + 1) % 4];
  for (let i = 0; i < many; i++) parts.push([plank(T, 1.77, 0.042, 0.76 / many - (fine ? 0.012 : 0), 0, 0.71, ((i + 0.5) / many - 0.5) * 0.76), tone(i)]);
  for (const s of [-1, 1]) for (let i = 0; i < (fine ? 2 : 1); i++) parts.push([plank(T, 1.77, 0.042, fine ? 0.12 : 0.25, 0, 0.43, s * (fine ? 0.615 + i * 0.13 : 0.68)), tone(i + s + 5)]);
  for (const x of [-0.6, 0.6]) {
    for (const s of [-1, 1]) { // from under the top out to the ground below the seat, and on into it
      const a = Math.atan2(0.42, 0.69), l = (0.69 + DEEP) / Math.cos(a), mid = (0.69 - DEEP) / 2;
      parts.push([plank(T, 0.045, l, 0.095, x, mid, s * (0.2 + (0.69 - mid) * Math.tan(a)), -s * a), TIMBERS[3]]);
    }
    parts.push([plank(T, 0.045, 0.095, 1.5, x + 0.045, 0.36, 0), TIMBERS[1]], [plank(T, 0.045, 0.07, 0.7, x + 0.045, 0.652, 0), TIMBERS[1]]);
  }
  return grain(T, shade(model(T, parts)), parts, () => BARE);
}

/** A small round table on a post with three seats round it, each on a post of its own and with a low back. 2.2 m across. */
export function setting(T, fine) {
  const n = fine ? 20 : 8, parts = [[cyl(T, 0.3, 0.3, 0.035, 0, 0.72, 0, n), TIMBERS[1]], [limb(T, [0, -DEEP, 0], [0, 0.71, 0], 0.035, fine ? 10 : 4), '#4a4f50']];
  for (let i = 0; i < 3; i++) {
    const turn = (g) => g.rotateY((i * 2 * Math.PI) / 3);
    parts.push([turn(new T.BoxGeometry(0.44, 0.04, 0.4).translate(0, 0.45, 0.8)), TIMBERS[i]], [turn(new T.BoxGeometry(0.44, 0.2, 0.035).rotateX(0.15).translate(0, 0.72, 1.03)), TIMBERS[i]]);
    parts.push([turn(limb(T, [0, -DEEP, 0.84], [0, 0.44, 0.84], 0.035, fine ? 10 : 4)), '#4a4f50'], [turn(limb(T, [0, 0.43, 0.97], [0, 0.72, 1.05], 0.018, fine ? 7 : 3)), '#4a4f50']);
  }
  return grain(T, shade(model(T, parts)), parts, (colour) => (TIMBERS.includes(colour) ? BARE : 0));
}

/** A ring of concrete with a fire pan in it and a grate on top, black from use. */
export function grill(T, fine) {
  const n = fine ? 28 : 12, parts = [
    [new T.LatheGeometry([[0.36, -DEEP], [0.36, 0.6], [0.35, 0.62], [0.285, 0.62], [0.275, 0.6], [0.275, 0.42]].map(([x, y]) => new T.Vector2(x, y)), n), CONCRETE],
    [new T.CircleGeometry(0.28, n).rotateX(-Math.PI / 2).translate(0, 0.46, 0), '#1b1917'],
  ];
  if (fine) {
    for (let i = -5; i <= 5; i++) { const x = i * 0.05, l = Math.sqrt(0.3 ** 2 - x * x); parts.push([limb(T, [x, 0.63, -l], [x, 0.63, l], 0.004, 5), '#3a3a39']); }
    for (const z of [-0.12, 0.12]) parts.push([limb(T, [-0.27, 0.624, z], [0.27, 0.624, z], 0.005, 5), '#3a3a39']);
    parts.push([limb(T, [0, 0.63, 0.29], [0, 0.65, 0.5], 0.008, 6), '#3a3a39']);
  }
  return shade(model(T, parts));
}

/** Four posts, two beams and rafters over a table, a trellis at the back. 3.3 x 2.7 m, 2.3 m high. */
export function pergola(T, fine) {
  const parts = [], w = 1.5, d = 1.2, h = 2.2, rafters = fine ? 7 : 5;
  for (const x of [-w, w]) for (const z of [-d, d]) {
    parts.push([plank(T, 0.115, h + DEEP, 0.115, x, (h - DEEP) / 2, z), TIMBERS[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)]]);
    if (fine) parts.push([new T.BoxGeometry(0.07, 0.62, 0.07).rotateZ(Math.sign(x) * Math.PI / 4).translate(x - Math.sign(x) * 0.22, h - 0.24, z), TIMBERS[1]]);
  }
  for (const z of [-d, d]) parts.push([plank(T, 2 * w + 0.6, 0.145, 0.07, 0, h + 0.02, z), TIMBERS[2]]);
  for (let i = 0; i < rafters; i++) parts.push([plank(T, 0.045, 0.12, 2 * d + 0.7, (i / (rafters - 1) - 0.5) * (2 * w + 0.2), h + 0.15, 0), TIMBERS[i % 4]]);
  const slats = fine ? 9 : 4;
  for (let i = 0; i < slats; i++) parts.push([plank(T, 2 * w - 0.12, fine ? 0.045 : 0.06, 0.022, 0, 0.35 + (i * 1.5) / (slats - 1), -d), TIMBERS[(i + 1) % 4]]);
  for (const x of fine ? [-1, -0.5, 0, 0.5, 1] : [-0.75, 0, 0.75]) parts.push([plank(T, 0.045, 1.72, 0.022, x, 1.1, -d - 0.024), TIMBERS[3]]);
  return grain(T, shade(model(T, parts)), parts, () => BARE);
}

/** A shed for bins and paper: upright boards with a gap for air under a low roof, a pair of doors and a lamp. 4.1 x 2.9 m. */
export function shed(T, fine, [wall, trim]) {
  const parts = [], w = 3.9, d = 2.7, front = 2.45, back = 2.15, low = 0.12, tone = new T.Color(), painted = new Set([wall, trim]);
  const boards = (len, at, h) => { // upright boards, each a little lighter or darker than the next
    const many = fine ? Math.round(len / 0.145) : Math.round(len / 0.58), b = len / many;
    for (let i = 0; i < many; i++) {
      const u = (i + 0.5) * b - len / 2, v = Math.sin(i * 12.9 + len * 7) * 43758.5, k = 0.86 + 0.26 * (v - Math.floor(v));
      const colour = `#${tone.set(wall).multiplyScalar(k).getHexString()}`;
      painted.add(colour); parts.push([at(u, b - (fine ? 0.012 : 0), h(u)), colour]);
    }
  };
  parts.push([box(T, w - 0.06, front - 0.3, d - 0.06, 0, (front - 0.3) / 2 + low, 0), '#1c1b19']); // the dark behind the gaps
  parts.push([box(T, w + 0.1, low + DEEP, d + 0.1, 0, (low - DEEP) / 2, 0), CONCRETE]);
  const top = 0.3; // m of trellis under the roof
  boards(w, (u, b, h) => box(T, b, h - low, 0.03, u, (h + low) / 2, d / 2), () => front - top);
  boards(w, (u, b, h) => box(T, b, h - low, 0.03, u, (h + low) / 2, -d / 2), () => back - top);
  for (const s of [-1, 1]) boards(d, (u, b, h) => box(T, 0.03, h - low, b, s * w / 2, (h + low) / 2, u), (u) => (front + back) / 2 - top + (u / d) * (front - back));
  for (const y of fine ? [0.06, 0.14, 0.22] : [0.14]) {
    parts.push([box(T, w, fine ? 0.045 : 0.1, 0.025, 0, front - top + y, d / 2), wall], [box(T, w, fine ? 0.045 : 0.1, 0.025, 0, back - top + y, -d / 2), wall]);
    for (const s of [-1, 1]) parts.push([new T.BoxGeometry(0.025, fine ? 0.045 : 0.1, d).rotateX(-Math.atan((front - back) / d)).translate(s * w / 2, (front + back) / 2 - top + y, 0), wall]);
  }
  for (const s of [-1, 1]) parts.push([box(T, 0.12, front - low, 0.05, s * (w / 2 - 0.03), (front + low) / 2, d / 2 + 0.01), trim], [box(T, 0.12, back - low, 0.05, s * (w / 2 - 0.03), (back + low) / 2, -d / 2 - 0.01), trim]);
  // The roof: felt on boards, falling to the back, with a sheet edge.
  const tilt = -Math.atan((front - back) / d), mid = (front + back) / 2 + 0.06;
  parts.push([new T.BoxGeometry(w + 0.5, 0.06, d + 0.6).rotateX(tilt).translate(0, mid, 0), ROOF], [new T.BoxGeometry(w + 0.54, 0.14, 0.03).translate(0, mid + ((d + 0.6) / 2) * ((front - back) / d) - 0.02, (d + 0.6) / 2), trim]);
  // Two doors in frames, hinges, a handle.
  painted.add(`#${tone.set(wall).multiplyScalar(0.8).getHexString()}`);
  for (const s of [-1, 1]) {
    parts.push([box(T, 0.8, 1.92, 0.035, s * 0.42 - 0.6, low + 0.98, d / 2 + 0.03), `#${tone.set(wall).multiplyScalar(0.8).getHexString()}`]);
    if (fine) for (const y of [0.4, 1.7]) parts.push([box(T, 0.7, 0.05, 0.02, s * 0.42 - 0.6, low + y, d / 2 + 0.055), ZINC]);
  }
  for (const x of [-1.46, 0.26]) parts.push([box(T, 0.07, 2.02, 0.05, x, low + 1.0, d / 2 + 0.03), trim]);
  parts.push([box(T, 1.79, 0.07, 0.05, -0.6, low + 2.02 - 0.03, d / 2 + 0.03), trim], [box(T, 0.03, 0.18, 0.05, -0.52, low + 1.02, d / 2 + 0.07), PALE]);
  parts.push([box(T, 0.62, 0.42, 0.012, 1.15, 1.62, d / 2 + 0.025), '#c8c9c4'], [box(T, 0.62, 0.09, 0.004, 1.15, 1.76, d / 2 + 0.034), '#3f6b4c']); // what goes into which bin
  if (fine) for (let i = 0; i < 4; i++) parts.push([box(T, 0.07, 0.07, 0.004, 0.94 + i * 0.14, 1.6, d / 2 + 0.034), ['#3b5f86', '#8a7a3c', '#86543a', '#5c6266'][i]]);
  return grain(T, shade(model(T, parts)), parts, (colour) => (painted.has(colour) ? PAINTED : 0));
}

/** Nine concrete slabs with open joints, 1.05 m square, lying in the slope. */
export function slab(T) {
  const parts = [], TONE = ['#8f8c84', '#87847c', '#969289', '#8a8881', '#918d83'];
  parts.push([box(T, 1.05, 0.05, 1.05, 0, -0.008, 0), '#5d594c']);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) parts.push([box(T, 0.338, 0.05, 0.338, (i - 1) * 0.35, -0.002, (j - 1) * 0.35), TONE[(i * 2 + j * 3 + 1) % 5]]);
  return model(T, parts);
}

/** Darker towards the ground and underneath: rain splashes dirt on everything. */
function shade(geo) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array;
  for (let i = 0; i < p.length; i += 3) {
    const k = (0.66 + 0.34 * Math.min(1, Math.max(0, p[i + 1]) / 0.45)) * (n[i + 1] < -0.5 ? 0.7 : 1);
    c[i] *= k; c[i + 1] *= k; c[i + 2] *= k;
  }
  return geo;
}
