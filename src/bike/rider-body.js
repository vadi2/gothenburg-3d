// Geometry of the rider. The clothed body is one skin over the bones below; the head and hands are rigid.
// Rest pose: standing, arms and legs straight down, origin between the hips. Metres, forward +z, left +x.
import * as THREE from 'three';
import { Kit, ball, hull, loft, pillow, pipe, rowAt, stack } from './shapes.js';

export const THIGH = 0.44, SHIN = 0.43, UPPER = 0.28, FORE = 0.27;
export const HIP = 0.09, SHOULDER = [0.178, 0.455, 0], WAIST = 0.2, NECK = 0.545;
/** Rest position of each bone; the limbs follow for the left side, then the right. */
export const BONES = [[0, 0, 0], [0, WAIST, 0], ...[1, -1].flatMap((s) => [
  [s * SHOULDER[0], SHOULDER[1], 0], [s * SHOULDER[0], SHOULDER[1] - UPPER, 0],
  [s * HIP, 0, 0], [s * HIP, -THIGH, 0], [s * HIP, -THIGH - SHIN, 0]])];
export const PELVIS = 0, CHEST = 1, limbBone = (s, k) => 2 + (s > 0 ? 0 : 5) + k; // k: upper arm, forearm, thigh, shin, foot

const COAT = '#bd8a2e', LINING = '#765420', JEANS = '#27364f', SKIN = '#d59f7e', HAIR = '#38261a', HELMET = '#dfe2e0', PACK = '#21484f', STRAP = '#15282c', REFLEX = '#dfe6ea', SHOE = '#e6e2d8', SOLE = '#b98f5e', DARK = '#1b1b1e';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bell = (x, at, w) => Math.exp(-(((x - at) / w) ** 2));
const wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c) => new THREE.Color(c).toArray();
/** Cloth: a little uneven, so that large areas are not one flat colour. */
const cloth = (color, amount = 0.07) => { const c = rgb(color); return (x, y, z) => { const w = 1 + amount * (Math.sin(x * 47 + y * 31) * Math.sin(z * 53 - y * 23) + Math.sin(y * 90 + x * 25 + z * 37) * 0.5); return [c[0] * w, c[1] * w, c[2] * w]; }; };

// --- Coat: [height, half width, half depth, forward, roundness] ----------------------------------------------
const TORSO = [[-0.15, 0.19, 0.16, -0.021, 2.3], [-0.06, 0.188, 0.16, -0.021, 2.3], [0.07, 0.172, 0.123, 0.003, 2.3], [0.19, 0.163, 0.118, 0.006, 2.35], [0.32, 0.178, 0.124, 0.004, 2.4], [0.42, 0.184, 0.114, -0.006, 2.4], [0.475, 0.163, 0.098, -0.012, 2.2], [0.515, 0.1, 0.078, -0.01, 2], [0.545, 0.068, 0.066, -0.004, 2]];
/** Folds: loose cloth gathers at the waist and falls in soft pleats to the hem; pulls towards the armpits. */
function creases(a, y) {
  const w = wrap(a), waist = bell(y, 0.05, 0.075), hem = smooth(0.02, -0.15, y);
  const back = smooth(1.5, 2.3, Math.abs(w));
  return waist * 0.0075 * Math.sin(y * 105 + Math.sin(w * 2 + 0.6) * 2.4) * (0.6 + 0.4 * Math.cos(w * 3 + 1))
    + back * bell(y, 0.2, 0.13) * 0.006 * Math.sin(y * 62 + Math.abs(Math.PI - Math.abs(w)) * 5 + Math.sin(w * 5) * 0.8) // the back pulls towards the arms
    + hem * (0.0075 + 0.0045 * back) * Math.sin(w * 7 + Math.sin(w * 2) * 1.3) + back * smooth(0.1, -0.02, y) * 0.004 * Math.sin(w * 11 + y * 14)
    + bell(y, 0.33, 0.07) * 0.004 * Math.sin(y * 85 - Math.abs(w) * 7) * bell(Math.abs(w), 1.2, 0.5);
}
/** The coat has been out in all weathers: bleached on the shoulders, dull and a little grubby at the hem and in large soft patches. */
const faded = (paint) => { const sun = rgb('#cfae72'), dirt = rgb('#7f6231'); return (x, y, z) => {
  const patch = 0.5 + 0.5 * Math.sin(x * 13 + y * 9 + 1) * Math.sin(z * 11 - y * 17);
  return mix(mix(paint(x, y, z), sun, 0.3 * smooth(0.3, 0.5, y) * (0.6 + 0.4 * patch)), dirt, 0.3 * smooth(0, -0.15, y) * patch + 0.1 * (1 - patch));
}; };
/** Paint for creased cloth: darker down in the folds. crease(x, y, z) gives their height in metres. */
const creased = (color, crease, amount) => { const c = cloth(color, amount); return (x, y, z) => { const w = Math.min(1.12, Math.max(0.6, 1 + 26 * crease(x, y, z))); return c(x, y, z).map((v) => v * w); }; };
function onCoat(a, y, out = 0) {
  const [, rx, rz, z, n] = rowAt(TORSO, y, 5), e = 2 / n, c = Math.cos(a), s = Math.sin(a), b = creases(a, y) + out;
  return [Math.sign(s) * Math.abs(s) ** e * rx + s * b, y, z + Math.sign(c) * Math.abs(c) ** e * rz + c * b];
}
/** Coat: bends with the back; in front the skirt lies on the thighs and follows them. */
const spine = (x, y, z) => {
  const w = smooth(0.06, 0.32, y), lap = 0.92 * smooth(0.05, -0.09, y) * smooth(-0.1, 0.03, z), left = smooth(-0.05, 0.05, x);
  return [[PELVIS, (1 - w) * (1 - lap)], [CHEST, w * (1 - lap)], [limbBone(1, 2), lap * left], [limbBone(-1, 2), lap * (1 - left)]];
};
const chest = () => [[CHEST, 1]];

/** Surface through at(u, v), closed around u; a last row in one point becomes a smooth pole. */
function sheet(at, nu, nv) {
  const pos = [], idx = [], row = nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...at((i % nu) / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * row + i, b = a + row; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, p = new THREE.Vector3(), q = new THREE.Vector3(), join = (list) => { p.set(0, 0, 0); for (const i of list) p.add(q.fromBufferAttribute(n, i)); p.normalize(); for (const i of list) n.setXYZ(i, p.x, p.y, p.z); };
  for (let j = 0; j <= nv; j++) join([j * row, j * row + nu]);
  const top = nv * row, pole = Array.from({ length: row }, (_, i) => top + i);
  if (Math.hypot(pos[3 * top] - pos[3 * (top + (nu >> 1))], pos[3 * top + 2] - pos[3 * (top + (nu >> 1)) + 2]) < 1e-5) join(pole);
  return g;
}

/** Flat strap along points; across: direction of its width, or one per point. */
function strap(points, half, thick, across = [1, 0, 0], steps = points.length * 4) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), rings = [], w = new THREE.Vector3(), many = Array.isArray(across[0]);
  for (let i = 0; i <= steps; i++) {
    if (many) { const f = curve.getUtoTmapping(i / steps) * (across.length - 1), j = Math.min(across.length - 2, Math.floor(f)); w.fromArray(across[j]).lerp(new THREE.Vector3(...across[j + 1]), f - j); } else w.fromArray(across);
    const t = curve.getTangentAt(i / steps), u = w.clone().addScaledVector(t, -t.dot(w)).normalize();
    rings.push({ c: curve.getPointAt(i / steps), u, v: new THREE.Vector3().crossVectors(t, u), ru: half, rv: thick, n: 4 });
  }
  return loft(rings, 10);
}

export function body() {
  const k = new Kit(), span = TORSO[TORSO.length - 1][0] - TORSO[0][0], yAt = (t) => TORSO[0][0] + t * span;
  k.add('cloth', stack(TORSO, 40, 36, (a, t) => creases(a, yAt(t))), faded(creased(COAT, (x, y, z) => creases(Math.atan2(x, z), y))), spine);
  const hoop = (y0, y1, out, sides = 40) => stack([y0, y0 + 0.002, (y0 + y1) / 2, y1 - 0.002, y1].map((y, i) => { const [, rx, rz, z, n] = rowAt(TORSO, y, 5), o = i % 4 ? out : -0.004; return [y, rx + o, rz + o, z, n]; }), sides, 0, (a, t) => creases(a, y0 + t * (y1 - y0)));
  k.add('reflex', hoop(0.205, 0.24, 0.0022), REFLEX, spine);
  k.add('cloth', hoop(-0.152, -0.128, 0.0035), faded(cloth(COAT)), spine);
  // Zip under a storm flap, pockets.
  const front = [];
  for (let i = 0; i <= 14; i++) front.push(onCoat(0.03, -0.14 + i * 0.047, 0.002));
  k.add('cloth', strap(front, 0.017, 0.0035, [1, 0, 0], 40), faded(cloth(COAT, 0.1)), spine);
  for (const y of [-0.09, 0.02, 0.13, 0.28, 0.4]) k.add('metal', ball(0.006, onCoat(0.03, y, 0.006), [1, 1, 0.5], 10, 6), DARK, spine);
  for (const s of [1, -1]) {
    const p = [];
    for (let i = 0; i <= 5; i++) p.push(onCoat(s * (0.55 + i * 0.12), -0.02 - i * 0.004, 0.003));
    k.add('cloth', strap(p, 0.02, 0.004, [0, 1, 0], 16), faded(cloth(COAT, 0.1)), spine);
  }
  // Collar and a hood lying on the shoulders.
  const seat = (y, out) => { const [, rx, rz, z] = rowAt(TORSO, y, 5); return [y, rx + out, rz + out, z]; }; // its lower edge lies on the coat
  k.add('cloth', stack([seat(0.5, -0.004), seat(0.503, 0.0035), seat(0.508, 0.0055), seat(0.515, 0.0045), seat(0.523, 0.003), [0.54, 0.075, 0.075, -0.004], [0.575, 0.071, 0.073, 0], [0.588, 0.066, 0.068, 0.001], [0.57, 0.058, 0.06, 0]], 32, 0), cloth(LINING), chest);
  k.add('cloth', loft([-1, -0.86, -0.62, -0.32, 0, 0.32, 0.62, 0.86, 1].map((t) => {
    const a = Math.PI + t * 1.45, r = 0.088 + 0.018 * (1 - t * t), fat = 0.05 * Math.sqrt(1.03 - t * t);
    const out = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
    return { c: new THREE.Vector3(0, 0.525 - 0.012 * (1 - t * t), -0.006).addScaledVector(out, r * 0.98), u: out, v: new THREE.Vector3(0, 1, 0), ru: 0.006 + fat * 0.72, rv: 0.006 + fat * 0.9 };
  }), 18, (a, t) => 0.004 * Math.sin(a * 3 + t * 17)), faded(cloth(COAT)), chest);
  pack(k);
  k.add('cloth', stack([[-0.13, 0.15, 0.11], [-0.09, 0.168, 0.124], [0.02, 0.15, 0.11]], 24, 6), cloth(JEANS), () => [[PELVIS, 1]]);
  for (const s of [1, -1]) { sleeve(k, s); leg(k, s); shoe(k, s); }
  return k;
}

function sleeve(k, s) {
  const [x, y] = SHOULDER, up = limbBone(s, 0), fore = up + 1, elbow = y - UPPER;
  // The side towards the body is sewn to the coat down to the armpit, so the cloth stretches between them when the arm lifts.
  const inner = (px) => smooth(-0.01, 0.05, s * (s * x - px));
  const skin = (px, py) => {
    const low = 0.045 + 0.1 * inner(px), c = (0.75 + 0.2 * inner(px)) * smooth(y - low, y - low + 0.1, py), f = smooth(elbow + 0.05, elbow - 0.05, py);
    return [[CHEST, c], [up, (1 - c) * (1 - f)], [fore, (1 - c) * f]];
  };
  const table = [[0.062, 0.02, 0.026], [0.05, 0.04, 0.05], [0.02, 0.056, 0.066], [-0.03, 0.06, 0.069], [-0.12, 0.057, 0.062], [-0.22, 0.052, 0.055], [-0.28, 0.051, 0.055], [-0.36, 0.049, 0.051], [-0.47, 0.041, 0.042], [-0.515, 0.039, 0.039], [-0.53, 0.036, 0.036]];
  const folds = (a, t) => { const at = 0.062 - t * 0.592, w = wrap(a); return bell(at, -0.27, 0.07) * (0.0065 + 0.0025 * Math.cos(w)) * Math.sin(at * 150 + Math.cos(w) * 2.2) + bell(at, -0.47, 0.055) * 0.006 * Math.sin(at * 190 + w)
    + bell(at, -0.14, 0.07) * 0.0045 * Math.sin(at * 75 + w * 2) + bell(at, -0.03, 0.05) * 0.004 * Math.sin(w * 5 + at * 60); };
  const crease = (px, py, pz) => folds(Math.atan2(px - s * x, pz), (0.062 - (py - y)) / 0.592);
  const head = stack(table.map(([d, ...r]) => [y + d, ...r]), 28, 44, folds, s * x), p = head.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - s * (0.02 * smooth(y - 0.04, y + 0.05, p.getY(i)) + 0.03 * inner(p.getX(i)) * smooth(y - 0.17, y - 0.06, p.getY(i)))); // runs into the coat
  k.add('cloth', head, faded(creased(COAT, crease)), skin);
  k.add('cloth', stack([[y - 0.532, 0.036, 0.036], [y - 0.53, 0.0415, 0.0415], [y - 0.512, 0.0425, 0.0425], [y - 0.5, 0.039, 0.039]], 24, 0, null, s * x), cloth(LINING), skin);
  k.add('reflex', stack([[y - 0.413, 0.044, 0.046], [y - 0.411, 0.0495, 0.0515], [y - 0.392, 0.0505, 0.053], [y - 0.39, 0.045, 0.047]], 26, 0, null, s * x), REFLEX, skin);
}

function leg(k, s) {
  const thigh = limbBone(s, 2), shin = thigh + 1, x = s * HIP;
  const skin = (_, y) => { const f = smooth(-THIGH + 0.065, -THIGH - 0.065, y); return [[thigh, 1 - f], [shin, f]]; };
  const table = [[0.07, 0.024, 0.03], [0.05, 0.04, 0.05], [0, 0.056, 0.068], [-0.1, 0.073, 0.087], [-0.24, 0.074, 0.08, 0.002], [-0.37, 0.061, 0.066, 0.004], [-0.44, 0.0595, 0.067, 0.004], [-0.51, 0.056, 0.062, -0.002], [-0.6, 0.055, 0.063, -0.009], [-0.72, 0.047, 0.052, -0.005], [-0.8, 0.044, 0.049], [-0.835, 0.045, 0.05]];
  const folds = (a, t) => {
    const y = 0.085 - t * 0.92, w = wrap(a), back = 0.5 - 0.5 * Math.cos(w);
    return bell(y, -0.44, 0.075) * (0.003 + 0.006 * back) * Math.sin(y * 135 + Math.cos(w) * 1.5) + bell(y, -0.78, 0.06) * 0.0055 * Math.sin(y * 165 + w * 1 + s) + bell(y, -0.05, 0.08) * 0.004 * Math.sin(y * 80 + Math.abs(w) * 4);
  };
  const c = rgb(JEANS), light = rgb('#4a5f82');
  // Denim: worn paler on the thigh and knee.
  const denim = (px, y, z) => { const w = 0.5 * smooth(0.02, 0.07, z) * (bell(y, -0.2, 0.14) + bell(y, -0.44, 0.07)) + 0.07 * Math.sin(px * 160 + y * 60) * Math.sin(z * 140 - y * 45); return mix(c, light, w); };
  k.add('denim', stack(table, 22, 46, folds, x), denim, skin);
  k.add('denim', stack([[-0.842, 0.044, 0.049], [-0.84, 0.0505, 0.0555], [-0.812, 0.0515, 0.0565], [-0.808, 0.046, 0.051]], 28, 0, null, x), () => mix(c, light, 0.75), skin); // turned-up hem
  const seam = [];
  for (let i = 0; i <= 20; i++) { const y = 0.02 - i * 0.041, [, rx, , z] = rowAt(table, y, 4); seam.push([x + s * (rx + 0.0015 + folds(s > 0 ? Math.PI / 2 : -Math.PI / 2, (0.085 - y) / 0.92)), y, z]); }
  k.add('denim', pipe(seam, 0.0028, 5, 50), JEANS, skin);
}

/** slim: under a straight trouser leg, which the padded edge would poke through when the ankle bends. */
function shoe(k, s, sock = 0.09, slim = false) {
  const b = limbBone(s, 4), x = s * HIP, y = -THIGH - SHIN, on = () => [[b, 1]], add = (m, g, c) => k.add(m, g.translate(x, y, 0), c, on);
  // The ribbed sock goes up into the trouser leg and bends at the ankle, so it stays inside both.
  k.add('cloth', stack([[sock, 0.029, 0.031, -0.003], [sock * 0.61, 0.0285, 0.032, -0.006], [0.025, 0.0275, 0.0345, -0.013], [0, 0.026, 0.034, -0.015]], 24, 8, (a) => 0.0008 * Math.sin(a * 12)).translate(x, y, 0), cloth('#a33c2f', 0.1),
    (_, py) => { const w = smooth(0.02, 0.06, py - y); return [[b, 1 - w], [b - 1, w]]; });
  const upper = [[-0.068, 0.014, -0.062, -0.012], [-0.06, 0.03, -0.074, 0.008], [-0.03, 0.0365, -0.076, 0.012], [0.01, 0.038, -0.076, 0.012], [0.05, 0.041, -0.076, -0.008], [0.1, 0.046, -0.076, -0.03], [0.145, 0.043, -0.076, -0.041], [0.175, 0.03, -0.074, -0.05], [0.187, 0.01, -0.07, -0.058]];
  const worn = (px, py, pz) => { const c = cloth(SHOE, 0.03)(px, py, pz), low = smooth(-0.045, -0.07, py - y); return mix(c, rgb('#a59c8a'), 0.35 * low + 0.25 * bell(pz, 0.118, 0.012)); }; // scuffed low down, creased over the toes
  add('leather', hull(upper, 28, 34, (a, t) => { const z = -0.068 + t * 0.255; return -0.0012 * (bell(z, 0.112, 0.003) + bell(z, 0.122, 0.003)) * smooth(0.2, 0.6, Math.sin(a)); }), worn);
  // Ankle: a wall round the heel with a padded edge, open at the top, and a tongue in front.
  const rim = (a) => 0.026 + 0.006 * smooth(0.3, 1, -Math.cos(a)) - 0.004 * smooth(0.5, 1, Math.cos(a));
  if (slim) add('leather', stack([[-0.04, 0.034, 0.045, -0.021], [-0.01, 0.0325, 0.042, -0.016], [0.012, 0.029, 0.034, -0.008]], 28, 6), worn);
  else add('leather', stack([[-0.04, 0.034, 0.045, -0.021], [-0.01, 0.0335, 0.0445, -0.02], [0.012, 0.0315, 0.042, -0.018], [0.026, 0.0305, 0.0405, -0.017]], 28, 6), worn);
  if (!slim) add('leather', pipe(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [Math.sin(a) * 0.0305, rim(a), -0.017 + Math.cos(a) * 0.0405]; }), 0.0046, 7, 40, true), '#cfc9bb');
  add('leather', loft([[0.082, -0.018, 0.012], [0.055, -0.006, 0.0165], [0.035, 0.012, 0.018], [0.025, 0.034, 0.0185], [0.0215, 0.047, 0.015]].map(([z, h, w]) => ({ c: new THREE.Vector3(0, h, z), u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, 0.55, 0.83), ru: w, rv: 0.0036, n: 3 })), 12), worn);
  add('rubber', hull([[-0.074, 0.016, -0.085, -0.066], [-0.062, 0.035, -0.085, -0.06], [0, 0.0405, -0.085, -0.062], [0.1, 0.05, -0.085, -0.062], [0.15, 0.047, -0.084, -0.059], [0.18, 0.032, -0.08, -0.055], [0.195, 0.01, -0.074, -0.058]], 22, 26), SOLE);
  // Seams of the toe cap and of the two flaps that hold the laces.
  const at = (z, side) => { const [, rx, lo, hi] = rowAt(upper, z, 4), a = side * Math.PI / 2, c = Math.abs(Math.cos(a)) ** (2 / 2.3); return [Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / 2.3) * (rx + 0.0005), (lo + hi) / 2 + c * ((hi - lo) / 2 + 0.0005), z]; };
  const seam = (list) => add('leather', pipe(list, 0.0011, 5, 22), '#b3aa98');
  seam([-0.95, -0.7, -0.4, 0, 0.4, 0.7, 0.95].map((v) => at(0.142 - 0.016 * v * v, v)));
  for (const d of [1, -1]) seam([[0.004, 0.85], [0.03, 0.52], [0.06, 0.44], [0.09, 0.36], [0.1, 0]].map(([z, v]) => at(z, d * v)));
  for (let i = 0; i < 5; i++) { const z = 0.022 + i * 0.017, h = 0.014 - i * 0.0085 - (i > 3 ? 0.001 : 0); for (const d of [1, -1]) add('cloth', pipe([[-0.021, h - 0.007, z], [0, h + 0.0015, z + d * 0.004], [0.021, h - 0.007, z + d * 0.008]], 0.0019, 5, 6), '#ece8dc'); }
  add('leather', hull([[-0.0705, 0.0135, -0.066, -0.0105], [-0.0615, 0.0315, -0.078, 0.0095], [-0.042, 0.036, -0.078, 0.0135]], 28, 8), '#2f5f63'); // heel cap, all round the back of the upper
}

/** z: where its back is, 0 against the built coat. straps(s): points and directions across for other clothes than that coat. bag: false for the straps alone. */
function pack(k, z = 0, straps = null, bag = true) {
  const add = (m, g, c, dz = z) => k.add(m, dz ? g.translate(0, 0, dz) : g, c, chest), c = cloth(PACK, 0.1);
  if (bag) {
    add('cloth', pillow(0.135, 0.19, 0.068, [0, 0.29, -0.185], 3.6, 32, (x, y, z) => 0.016 * Math.sin(y * 9 + x * 3) * Math.max(0, -z) - 0.05 * Math.max(0, y) ** 3), c);
    add('cloth', pillow(0.108, 0.082, 0.03, [0, 0.205, -0.25], 3.6, 24, (x, y) => 0.02 * Math.sin(x * 6 + y * 5)), c);
    add('cloth', pipe([[-0.128, 0.468, -0.175], [-0.06, 0.482, -0.18], [0.06, 0.482, -0.18], [0.128, 0.468, -0.175]], (t) => 0.024 + 0.006 * Math.sin(t * Math.PI), 14, 18), c); // rolled top
    add('cloth', strap([[0, 0.505, -0.168], [0, 0.49, -0.215], [0, 0.42, -0.256], [0, 0.29, -0.268]], 0.013, 0.003), STRAP);
    add('metal', pillow(0.02, 0.013, 0.006, [0, 0.35, -0.266], 4, 10), DARK);
    add('reflex', pillow(0.075, 0.0085, 0.003, [0, 0.245, -0.2795], 5, 12), REFLEX);
    add('cloth', pipe([[-0.095, 0.27, -0.27], [0, 0.274, -0.28], [0.095, 0.27, -0.27]], 0.0028, 5, 12), DARK);
    add('cloth', strap([[-0.035, 0.47, -0.135], [-0.03, 0.525, -0.15], [0.03, 0.525, -0.15], [0.035, 0.47, -0.135]], 0.009, 0.003, [0, 0, 1]), STRAP);
  }
  for (const s of [1, -1]) {
    // Over the shoulder and down the chest, flat on the coat all the way: many points, each lifted along the slope of the cloth.
    let over = [[s * 0.07, 0.455, -0.14]], wide = [[s, 0, 0]];
    const route = new THREE.CatmullRomCurve3([[2.5, 0.492], [1.75, 0.509], [1.05, 0.497], [0.68, 0.45], [0.66, 0.37], [0.8, 0.29], [1.05, 0.2], [1.5, 0.14], [2.1, 0.12]].map(([a, y]) => new THREE.Vector3(a * 0.1, y, 0)));
    for (let i = 0; i <= 32; i++) {
      const { x: a, y } = route.getPoint(i / 32), next = route.getPoint(Math.min(1, i / 32 + 0.01)), last = route.getPoint(Math.max(0, i / 32 - 0.01));
      const at = (da, dy) => new THREE.Vector3(...onCoat(s * (a * 10 + da), y + dy)), here = at(0, 0);
      const up = at(0.04, 0).sub(at(-0.04, 0)).cross(at(0, 0.004).sub(at(0, -0.004))).normalize().multiplyScalar(-s);
      if (up.x * here.x + up.z * here.z < 0) up.negate();
      const along = new THREE.Vector3(...onCoat(s * next.x * 10, next.y)).sub(new THREE.Vector3(...onCoat(s * last.x * 10, last.y)));
      over.push(here.addScaledVector(up, y < 0.25 ? 0.012 : 0.008 + 0.007 * smooth(0.45, 0.48, y)).toArray());
      wide.push(along.cross(up).normalize().multiplyScalar(-s).toArray());
    }
    over.push([s * 0.11, 0.13, -0.16]); wide.push([0, 1, 0]);
    if (straps) [over, wide] = straps(s);
    add('cloth', strap(over, 0.02, 0.0055, wide, 60), bag ? STRAP : '#232627', 0);
    if (bag) add('cloth', pillow(0.012, 0.06, 0.045, [s * 0.135, 0.2, -0.185], 3, 14), c); // side pocket
  }
  if (!bag) return;
  add('metal', new THREE.CylinderGeometry(0.03, 0.03, 0.17, 18).translate(-0.16, 0.25, -0.185), '#a9b7b4');
  add('cloth', new THREE.CylinderGeometry(0.018, 0.021, 0.03, 14).translate(-0.16, 0.348, -0.185), DARK);
}

/** For the photographed rider, all apart and rigid: the straps of the backpack, the left or right shoe (origin at the ankle), the straps of the helmet. */
const rigid = (k) => { for (const list of k.parts.values()) for (const part of list) part.bones = null; return k; };
export function packStraps(z, straps) { const k = new Kit(); pack(k, z, straps, false); return rigid(k); }
export function trainer(s) { const k = new Kit(); shoe(k, s, 0.05, true); for (const list of k.parts.values()) for (const { geometry } of list) geometry.translate(-s * HIP, THIGH + SHIN, 0.016); return rigid(k); }
export function helmetStraps() { const k = new Kit(); chinStraps(k); return k; }

// --- Head: origin at the base of the neck --------------------------------------------------------------------
const SKULL = [[0.041, 0.013, 0.015, 0.068], [0.048, 0.027, 0.032, 0.058], [0.063, 0.041, 0.054, 0.042], [0.085, 0.053, 0.071, 0.026], [0.115, 0.062, 0.083, 0.015], [0.15, 0.069, 0.092, 0.008], [0.19, 0.073, 0.0965, 0.003], [0.225, 0.069, 0.09, 0.001], [0.252, 0.05, 0.066, 0], [0.268, 0.012, 0.015, 0]];
const FACE = SKULL[SKULL.length - 1][0] - SKULL[0][0];
function face(a, t) {
  const y = SKULL[0][0] + t * FACE, w = Math.abs(wrap(a));
  return 0.0205 * bell(w, 0, 0.1 + 0.06 * bell(y, 0.128, 0.011)) * smooth(0.1165, 0.127, y) * smooth(0.184, 0.128, y) // nose
    + 0.0042 * bell(w, 0.17, 0.06) * bell(y, 0.1255, 0.0065)
    - 0.0085 * bell(w, 0.36, 0.17) * bell(y, 0.162, 0.013) + 0.005 * bell(w, 0.32, 0.27) * bell(y, 0.182, 0.009) - 0.002 * bell(w, 0, 0.1) * bell(y, 0.17, 0.008) // eyes, brow
    + 0.0045 * bell(w, 0.62, 0.25) * bell(y, 0.133, 0.02) - 0.002 * bell(w, 0.72, 0.2) * bell(y, 0.098, 0.018) // cheeks
    + 0.003 * bell(w, 0, 0.36) * bell(y, 0.1, 0.017) // the teeth under the lips
    + 0.0042 * bell(w, 0, 0.2) * bell(y, 0.1035, 0.005) * 0.4 + 0.0016 * bell(w, 0, 0.17) * bell(y, 0.0895, 0.005) // around the lips
    - 0.0022 * bell(w, 0, 0.25) * bell(y, 0.08, 0.005) + 0.0065 * bell(w, 0, 0.24) * bell(y, 0.063, 0.01); // chin
}
export function head() {
  const k = new Kit(), base = rgb(SKIN), warm = rgb('#cf7f62'), lips = rgb('#b1594c');
  const tone = (x, y, z) => {
    let c = mix(base, warm, 0.4 * bell(Math.abs(x), 0.042, 0.02) * bell(y, 0.128, 0.018) * smooth(0.04, 0.07, z) + 0.45 * bell(x, 0, 0.013) * bell(y, 0.13, 0.01) * smooth(0.08, 0.1, z));
    if (z > 0.05) c = mix(c, lips, 0.22 * smooth(1.3, 0.5, Math.hypot(x / 0.024, (y - 0.0962) / 0.009)));
    return c;
  };
  k.add('skin', stack(SKULL, 76, 60, face), tone);
  k.add('skin', stack([[-0.05, 0.062, 0.062, -0.012], [0, 0.049, 0.053, -0.01], [0.05, 0.0465, 0.052, -0.004], [0.1, 0.048, 0.056, 0]], 24, 8), tone);
  // Lips: two soft rolls and the dark line between them, on the curve of the face.
  const on = (a, y, out) => { const [, rx, rz, z] = rowAt(SKULL, y, 4), f = face(a, (y - SKULL[0][0]) / FACE) + out; return [Math.sin(a) * (rx + f), y, z + Math.cos(a) * (rz + f)]; };
  const along = (n, fn) => Array.from({ length: n }, (_, i) => fn((2 * i) / (n - 1) - 1)), MOUTH = 0.0962, lip = (x, y) => mix(lips, base, 0.42 + 0.12 * Math.sin(x * 900) * Math.sin(y * 300));
  k.add('skin', pipe(along(9, (t) => on(t * 0.33, MOUTH + 0.0022 * t * t + 0.0019 * (1 - t * t) + 0.0009 * bell(Math.abs(t), 0.25, 0.16), -0.0012 - 0.001 * t * t)), (t) => 0.0006 + 0.0024 * Math.sin(Math.PI * t) ** 0.8, 10, 28), lip);
  k.add('skin', pipe(along(9, (t) => on(t * 0.31, MOUTH + 0.0018 * t * t - 0.0034 * (1 - t * t), -0.0014 - 0.001 * t * t)), (t) => 0.0006 + 0.003 * Math.sin(Math.PI * t) ** 0.9, 10, 28), lip);
  k.add('skin', pipe(along(9, (t) => on(t * 0.35, MOUTH + 0.0024 * t * t - 0.0006, 0.0012 - 0.0008 * t * t)), 0.0008, 5, 24), '#6b3029');
  for (const s of [1, -1]) {
    k.add('skin', ball(0.0024, [s * 0.0064, 0.1192, 0.1035], [1.1, 0.55, 1.5], 8, 6), '#5a2a20'); // nostril
    const e = [s * 0.0315, 0.1615, 0.0795];
    k.add('eye', ball(0.0118, e, [1.15, 0.85, 0.8], 16, 10), '#efeae4');
    k.add('eye', ball(0.0056, [e[0], e[1], e[2] + 0.0072], [1, 1, 0.5], 12, 8), '#3d5a63').add('eye', ball(0.0027, [e[0], e[1], e[2] + 0.0092], [1, 1, 0.5], 8, 6), '#0c0c0e');
    const arc = (h, lift, z) => [-1, -0.5, 0, 0.5, 1].map((t) => [e[0] + t * 0.0165, e[1] + lift + h * (1 - t * t), z - 0.006 * t * t - 0.004 * Math.max(0, t * s)]);
    k.add('skin', pipe(arc(0.0085, -0.0015, 0.0885), 0.0036, 8, 14), tone).add('skin', pipe(arc(-0.0065, -0.0012, 0.0875), 0.003, 8, 14), tone);
    k.add('hair', pipe(arc(0.0065, 0.0005, 0.0918), 0.0011, 5, 12), '#1d120c'); // lashes
    k.add('hair', pipe(arc(0.005, 0.0185, 0.0935), (t) => 0.0014 + 0.0018 * Math.sin(Math.PI * t), 6, 12), HAIR);
    k.add('skin', pillow(0.0085, 0.029, 0.017, [0, 0, 0], 2.2, 18, (x, y, z) => -0.25 * bell(Math.hypot(y * 1.2, z), 0.35, 0.3) * Math.max(0, x * s)).rotateX(-0.18).rotateY(-s * 0.3).translate(s * 0.0745, 0.148, -0.004), tone);
  }
  chinStraps(k);
  hairAndHelmet(k);
  return k;
}
/** The straps of the helmet meet under the chin. */
function chinStraps(k) {
  for (const s of [1, -1]) {
    k.add('rubber', strap([[s * 0.081, 0.19, 0.04], [s * 0.075, 0.13, 0.029], [s * 0.057, 0.073, 0.034], [s * 0.022, 0.042, 0.048], [0, 0.038, 0.05]], 0.0065, 0.0016, [0, 0, 1], 22), DARK);
    k.add('rubber', strap([[s * 0.075, 0.182, -0.046], [s * 0.081, 0.14, -0.022], [s * 0.069, 0.102, 0.029]], 0.0065, 0.0016, [0, 0, 1], 14), DARK);
  }
}
/** Closed eyelids with their lashes, in the space of the head. Shown only while the rider blinks. */
export function lids() {
  const k = new Kit(), tone = mix(rgb(SKIN), rgb('#cf7f62'), 0.3);
  for (const s of [1, -1]) {
    const e = [s * 0.0315, 0.1615, 0.0795];
    k.add('skin', ball(0.0122, e, [1.15, 0.86, 1], 16, 10), () => tone);
    k.add('skin', pipe([-1, -0.5, 0, 0.5, 1].map((t) => [e[0] + t * 0.0135, e[1] - 0.0048 + 0.003 * t * t, e[2] + 0.0112 - 0.0065 * t * t]), 0.0009, 5, 12), '#1d120c');
  }
  return k;
}
const TIE = 0.098; // height of the hair tie on the head
function hairAndHelmet(k) {
  const c = rgb(HAIR), pale = rgb('#80603f');
  const strands = (x, y, z) => mix(c, pale, 0.22 + 0.14 * Math.sin(Math.atan2(x, z) * 9 + y * 30));
  // Combed back to a tail: covers the back and sides of the head, not the face or ears.
  const HEAD = [[0.052, 0.036, 0.034, -0.04], [0.075, 0.056, 0.052, -0.036], [0.11, 0.069, 0.066, -0.03], [0.15, 0.0745, 0.076, -0.024], [0.2, 0.077, 0.089, -0.013], [0.24, 0.066, 0.08, -0.006]];
  k.add('hair', stack(HEAD, 40, 14), strands);
  // Locks from the hairline to the tie, half sunk into it, overlapping: they give the combing its direction.
  const on = (a, y, out) => { const [, rx, rz, z] = rowAt(HEAD, y, 4); return [Math.sin(a) * (rx + out), y, z + Math.cos(a) * (rz + out)]; };
  const LOW = [[1.1, 0.152], [1.12, 0.136], [1.1, 0.117], [1.15, 0.101], [1.2, 0.084], [1.4, 0.07], [1.7, 0.059], [2.1, 0.052], [2.6, 0.0505]]; // where those from behind the ear and the nape begin: angle, height
  for (const s of [1, -1]) for (let i = 0; i < 9 + LOW.length; i++) {
    const h = Math.abs(Math.sin(i * 12.9 + s * 4.1) * 437.5) % 1, low = i > 8, [from, y] = low ? LOW[i - 9] : [1.72 + i * 0.17, i ? 0.185 : 0.164], tone = 0.3 + 0.25 * h;
    const path = [0, 0.3, 0.6, 0.85, 1].map((t) => on(s * (from + (Math.PI - 0.06 - from) * t ** (low ? 1 : 1.25)), y + (TIE - y) * (low ? t : t ** 0.8), (low ? -0.0058 : -0.005) + 0.0055 * t * t));
    k.add('hair', pipe(path, (t) => 0.0045 + (low ? 0.0032 + 0.0012 * h : 0.0042 + 0.002 * h) * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.7)), 8, 12), (px, py, pz) => mix(c, pale, Math.max(0, tone + 0.16 * Math.sin(px * 700 + py * 900 + pz * 500))));
  }
  for (const s of [1, -1]) k.add('hair', pipe([[s * 0.069, 0.19, 0.045], [s * 0.074, 0.16, 0.035], [s * 0.071, 0.125, 0.034], [s * 0.066, 0.1, 0.036]], (t) => 0.0055 * (1 - t * 0.8), 7, 12), strands);
  helmet(k);
  k.add('rubber', pillow(0.03, 0.011, 0.007, [0, 0.148, -0.106], 3, 14), DARK).add('metal', new THREE.CylinderGeometry(0.011, 0.011, 0.008, 14).rotateX(Math.PI / 2).translate(0, 0.148, -0.114), '#8d9296');
}

/**
 * City helmet. Places on the shell: a = angle around (0 = forehead), q = 0 at the edge to 1 at the crown.
 * The vents lie in soft hollows pressed into the shell.
 */
function helmet(k) {
  const tilt = (g) => g.translate(0, -0.2, 0).rotateX(-0.13).translate(0, 0.203, 0.003), ARC = 0.165, AROUND = 0.106;
  const VENTS = [[0.29, 0.53, 0.0068, 0.026], [0.9, 0.5, 0.0062, 0.022], [1.57, 0.47, 0.0058, 0.018], [2.24, 0.5, 0.0062, 0.022], [2.85, 0.53, 0.0068, 0.026]].flatMap(([a, ...v]) => [[a, ...v], [-a, ...v]]);
  const reach = ([a0, q0, w, l], a, q) => Math.hypot((wrap(a - a0) * AROUND * Math.cos(q0 * Math.PI / 2)) / w, ((q - q0) * ARC) / l); // 1 = edge of the vent
  const hollow = (a, q) => VENTS.reduce((m, v) => Math.max(m, smooth(1.7, 0.85, reach(v, a, q)) * smooth(0.86, 0.72, q)), 0);
  const on = (a, q, out = 0) => {
    const c = Math.cos(q * Math.PI / 2) ** 0.8, h = Math.sin(q * Math.PI / 2), s = Math.sin(a), z = Math.cos(a), back = smooth(0.2, -1, z), o = out - 0.0042 * hollow(a, q) + 0.0012 * bell(q, 0.2, 0.09);
    return [s * (0.0925 * c + o * c), 0.181 - 0.007 * back * (1 - q) + 0.113 * h + o * h, -0.003 - 0.004 * h + z * ((0.117 + 0.003 * back) * c + o * c)];
  };
  // Lit as the shape it seems to be: shell and lips meet without a crease. at(i): the place of vertex i, or null to leave it.
  const lit = (g, at) => {
    const n = g.attributes.normal, d = 0.004, p = new THREE.Vector3(), q = new THREE.Vector3(), to = (v, from, till) => v.fromArray(till).sub(q.fromArray(from));
    for (let i = 0; i < n.count; i++) {
      const [a, f] = at(i) ?? []; if (a === undefined) continue;
      const round = to(new THREE.Vector3(), on(a - d, f), on(a + d, f)), up = to(p, on(a, f - d), on(a, Math.min(1, f + d)));
      if (f > 0.99) n.setXYZ(i, 0, 1, 0); else { round.cross(up).normalize(); n.setXYZ(i, round.x, round.y, round.z); }
    }
    return g;
  };
  const WHITE = rgb(HELMET);
  // White plastic, greyer near the edge and in the hollows, where hands and weather get at it.
  k.add('gloss', tilt(lit(sheet((u, v) => { const a = u * Math.PI * 2; return on(a, v, -0.009 * VENTS.reduce((m, [a0, q0, w, l]) => Math.max(m, smooth(1, 0.72, reach([a0, q0, w + 0.011, l + 0.011], a, v))), 0)); }, 72, 24), (i) => [((i % 73) / 72) * Math.PI * 2, Math.floor(i / 73) / 24])), (() => { const c = WHITE, dirt = rgb('#a7a69d'); return (x, y, z) => mix(c, dirt, 0.35 * smooth(0.2, 0.172, y - z * 0.13) + 0.1 * (0.5 + 0.5 * Math.sin(x * 70 + z * 40) * Math.sin(z * 55 - y * 60))); })());
  // Patch on the shell around (a0, q0), half width and length in metres: rings of [size, metres outwards, metres wider] from the edge inwards.
  const patch = ([a0, q0, w, l], rings, n = 2, sides = 20) => {
    const spot = (u, j) => {
      const t = u * Math.PI * 2, [r, , more = 0] = rings[j], x = -Math.sin(t), y = Math.cos(t);
      return [a0 + (r * Math.sign(x) * Math.abs(x) ** (2 / n) * (w + more)) / (AROUND * Math.cos(q0 * Math.PI / 2)), q0 + (r * Math.sign(y) * Math.abs(y) ** (2 / n) * (l + more)) / ARC];
    }, last = rings.length - 1;
    return tilt(lit(sheet((u, v) => { const j = Math.round(v * last); return on(...spot(u, j), rings[j][1]); }, sides, last), (i) => { const j = Math.floor(i / (sides + 1)); return rings[j][1] < 0 ? null : spot((i % (sides + 1)) / sides, j); }));
  };
  for (const v of VENTS) { // a smooth white lip over the sunk shell, then the dark opening
    k.add('gloss', patch(v, [[1, 0, 0.0135], [1, 0.0003, 0.009], [1, 0.0003, 0.0055], [1, 0.0003, 0.0025], [1.06, 0.0001], [0.98, -0.0008], [0.94, -0.0025]]), HELMET);
    k.add('rubber', patch(v, [[0.96, -0.0018], [0.88, -0.004], [0.5, -0.005], [0, -0.005]]), '#0d0d0f');
  }
  const back = [Math.PI, 0.25, 0.024, 0.0065];
  k.add('rubber', patch(back, [[1, 0], [0.98, 0.0009], [0.5, 0.0009], [0, 0.0009]], 6, 24), DARK).add('reflex', patch(back, [[0.84, 0.0013], [0.5, 0.0014], [0, 0.0014]], 6, 24), REFLEX);
  // Seam between shell and lower band, the rubber edge, the foam inside and the peak.
  const round = (q, out, n) => Array.from({ length: n }, (_, i) => on((i / n) * Math.PI * 2, q, out));
  k.add('rubber', tilt(pipe(round(0.115, 0.0001, 36), 0.0009, 5, 72, true)), '#55565a').add('rubber', tilt(pipe(round(0, -0.0008, 28), 0.0036, 7, 56, true)), DARK);
  k.add('rubber', tilt(sheet((u, v) => { const [x, y, z] = on(u * Math.PI * 2, 0); return [x * (0.89 + 0.1 * v), y + 0.012 * (1 - v), z * (0.89 + 0.1 * v)]; }, 40, 2)), DARK);
  k.add('rubber', tilt(loft([-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((t) => { const a = t * 0.85, [x, y, z] = on(a, 0); return { c: new THREE.Vector3(x, y - 0.001 - 0.004 * (1 - t * t), z + 0.011 * (1 - t * t)), u: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), v: new THREE.Vector3(0, 1, 0), ru: 0.004 + 0.016 * (1 - t * t), rv: 0.0025 }; }), 10)), DARK);
}

/** Hair gathered at the nape; origin at the hair tie. */
export function tail() {
  const c = rgb(HAIR), pale = rgb('#8d6c48'), k = new Kit();
  const spine = new THREE.CatmullRomCurve3([[0, 0.004, 0.012], [0, 0, -0.012], [0, -0.03, -0.034], [0, -0.09, -0.04], [0, -0.15, -0.03], [0, -0.215, -0.018]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const full = (t) => 0.004 + 0.018 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.8)) ** 0.9;
  // A bundle of locks that turn a little around each other and end at different lengths, each in a point.
  for (let i = 0; i < 12; i++) {
    const h = Math.abs(Math.sin(i * 7.3 + 1.7)), core = i === 0, a0 = i * 2.4, end = core ? 0.86 : 0.8 + 0.2 * h, tone = 0.24 + 0.36 * h, path = [];
    for (let n = 0; n <= 8; n++) { const t = (n / 8) * end, a = a0 + t * 1.5, out = core ? 0 : full(t) * (0.62 + 0.12 * h); path.push(spine.getPointAt(t).add(new THREE.Vector3(Math.cos(a) * out, 0.35 * Math.sin(a) * out * (1 - t), Math.sin(a) * out))); }
    k.add('hair', pipe(path, (t) => Math.max(0.0004, full(t * end) * (core ? 0.75 : 0.5) * smooth(1.02, 0.62, t)), 8, 22), (x, y, z) => mix(c, pale, Math.max(0, tone + 0.14 * Math.sin(x * 800 + z * 700 + y * 120) + 0.25 * smooth(-0.1, -0.2, y))));
  }
  k.add('cloth', new THREE.TorusGeometry(0.0125, 0.005, 8, 16).translate(0, 0, -0.008), '#2f5f63');
  return k;
}

/** Left hand (s = 1) closed around a grip at `at` that runs front to back. */
export function hand(k, s, [gx, gy, gz]) {
  const base = rgb(SKIN), warm = rgb('#c27a5e'), FINGER = [0, 1, 2, 3].map((i) => gz + 0.047 - i * 0.0185);
  // Redder underneath and on the knuckles, a little darker between the fingers.
  const tone = (x, y, z) => { const near = Math.min(...FINGER.map((f) => Math.abs(z - f))), out = s * x - gx; return mix(base, warm, Math.min(0.8, 0.35 * smooth(gy + 0.01, gy - 0.03, y) + 0.45 * bell(Math.hypot(out - 0.026, y - gy - 0.02), 0, 0.011) * bell(near, 0, 0.007) + 0.4 * smooth(0.006, 0.0095, near) * smooth(0.012, 0.024, out))); };
  const tip = (t, from) => (t < from ? 1 : Math.sqrt(Math.max(0.03, 1 - ((t - from) / (1 - from)) ** 2))); // rounded end
  const round = (z, from, to, r, R0, R1) => { // finger curled around the grip, seen along z; angle 0 = outwards
    const p = [];
    for (let i = 0; i <= 7; i++) { const a = from + ((to - from) * i) / 7; p.push([gx * s + s * Math.cos(a) * r, gy + Math.sin(a) * r, z + 0.004 * Math.sin(i)]); }
    return pipe(p, (t) => (R0 + (R1 - R0) * t) * tip(t, 0.91) * (1 + 0.07 * Math.cos(t * Math.PI * 6)), 10, 26);
  };
  for (let i = 0; i < 4; i++) k.add('skin', round(gz + 0.047 - i * 0.0185, 1.25, -2.5 + (i === 3 ? 0.35 : 0), 0.0262 - (i === 3 ? 0.001 : 0), 0.0096 - (i === 3 ? 0.0012 : 0), 0.0078), tone);
  k.add('skin', pillow(0.0205, 0.0145, 0.043, [0, 0, 0], 2.6, 28, (x, y, z) => 0.075 * Math.cos((z - 0.77) * 14.6) * Math.max(0, y) * smooth(-0.6, 0.6, s * x)).rotateZ(-s * 0.5).translate(s * (gx + 0.012), gy + 0.0285, gz + 0.014), tone);
  k.add('skin', pipe([[s * (gx + 0.006), gy + 0.033, gz - 0.012], [s * (gx - 0.018), gy + 0.024, gz + 0.012], [s * (gx - 0.028), gy + 0.004, gz + 0.034], [s * (gx - 0.024), gy - 0.012, gz + 0.045]], (t) => (0.0125 - 0.0045 * t) * (1 + 0.08 * bell(t, 0.5, 0.1)) * tip(t, 0.88), 11, 26), tone);
  k.add('skin', pillow(0.0024, 0.0072, 0.0052, [0, 0, 0], 3, 12).rotateX(0.75).translate(s * (gx - 0.0325), gy - 0.0075, gz + 0.0425), '#e3b7a0'); // thumb nail
  k.add('skin', pipe([[s * (gx + 0.012), gy + 0.03, gz + 0.004], WRIST(s, [gx, gy, gz]), WRIST(s, [gx + 0.007, gy + 0.008, gz - 0.045])], (t) => 0.02 + 0.005 * t, 14, 12), tone); // in line with the forearm, so that it stays inside the cuff
}
/** Where the forearm ends, relative to the grip. */
export const WRIST = (s, [gx, gy, gz]) => [s * (gx + 0.01), gy + 0.05, gz - 0.042];
