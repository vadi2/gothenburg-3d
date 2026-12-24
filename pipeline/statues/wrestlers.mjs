import { sculpt } from './sculpt.mjs';

// "Bältespännarna" (Johan Peter Molin, 1859), after a photo of the cast in Stockholm taken in the 19th century: two men bound
// together by one belt. The left one, seen from the front, has a leg round the other's thigh and holds off the arm with the
// knife; the right one, seen from behind, leans his weight against him, his cloak flying. How deep things lie is a guess, for the
// photo shows one side only. The group is 2 units tall on its slab (y = 0), its broad side facing +z.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const STOUT = 1.24; // Molin's men are heavily built
/** Trunks, arms and legs below are written for a slim man of 1.8 units: this thickens them. */
const stout = (s) => ({ limb: (a, b, ra, rb = ra, k = 0.03) => s.limb(a, b, ra * STOUT, rb * STOUT, k * 1.1), cut: (a, b, r, k) => s.cut(a, b, r, k) });
/** From places in the photo to units: x to the right, y up from the slab, z towards the camera. */
const P = (px, py, z = 0) => [(px - 530) / 510, (1045 - py) / 510, z];

/** Trunk from pelvis to neck. `low` and `high`: the way the hips and the shoulders face. L(a, b, c): to his right, up, forward. */
function trunk(raw, pelvis, neck, low, high) {
  const s = stout(raw);
  const up = unit(add(neck, pelvis, -1)), len = Math.hypot(...add(neck, pelvis, -1)) / 0.56;
  const L = (a, b, c) => { const f0 = unit(mix(low, high, Math.min(1, Math.max(0, b / 0.46)))), f = unit(add(f0, up, -dot(f0, up))), r = cross(f, up); return add(add(add(pelvis, up, b * len), r, a * STOUT), f, c * STOUT); };
  s.limb(L(-0.07, 0, 0), L(0.07, 0, 0), 0.1, 0.1, 0.04);
  s.limb(L(-0.048, 0.14, 0), L(0.048, 0.14, 0), 0.09, 0.09, 0.05);
  s.limb(L(-0.076, 0.25, 0), L(0.076, 0.25, 0), 0.099, 0.099, 0.06);
  s.limb(L(-0.085, 0.36, 0), L(0.085, 0.36, 0), 0.104, 0.104, 0.09);
  s.limb(L(-0.1, 0.44, -0.012), L(0.1, 0.44, -0.012), 0.085, 0.085, 0.06);
  for (const e of [-1, 1]) {
    s.limb(L(e * 0.02, 0.55, -0.03), L(e * 0.165, 0.475, -0.012), 0.046, 0.05, 0.04); // shoulders to neck
    s.limb(L(e * 0.055, 0.385, 0.062), L(e * 0.135, 0.42, 0.03), 0.05, 0.042, 0.03); // chest
    s.limb(L(e * 0.155, 0.4, -0.03), L(e * 0.092, 0.17, -0.025), 0.056, 0.044, 0.025); // broad back
    s.limb(L(e * 0.105, 0.455, -0.07), L(e * 0.075, 0.34, -0.072), 0.045, 0.034, 0.028); // shoulder blade
    s.limb(L(e * 0.034, 0.03, -0.05), L(e * 0.04, 0.33, -0.07), 0.03, 0.032, 0.03); // along the spine
    for (const [b, r] of [[0.25, 0.034], [0.18, 0.033], [0.11, 0.032]]) s.limb(L(e * 0.03, b, 0.076), L(e * 0.042, b, 0.074), r, r, 0.012);
    for (let i = 0; i < 4; i++) s.limb(L(e * 0.118, 0.31 - i * 0.034, 0.055), L(e * 0.14, 0.325 - i * 0.034, 0.02), 0.02, 0.018, 0.012); // ribs
    s.limb(L(e * 0.075, -0.045, -0.052), L(e * 0.068, 0.0, -0.05), 0.088, 0.075, 0.016); // seat
    s.limb(L(e * 0.13, 0.05, 0.02), L(e * 0.105, 0.09, 0.0), 0.045, 0.045, 0.03);
  }
  s.cut(L(0, 0.02, -0.12), L(0, 0.49, -0.125), 0.013, 0.03);
  s.cut(L(0, 0.08, 0.112), L(0, 0.4, 0.13), 0.007, 0.02);
  s.limb(add(neck, up, -0.02), add(neck, up, 0.1), 0.074, 0.062, 0.04);
  return L;
}
/** `front`: the way the kneecap points. */
function leg(raw, hip, knee, ankle, toe, front) {
  const s = stout(raw);
  const down = unit(add(knee, hip, -1)), f = unit(add(front, down, -dot(front, down))), side = cross(f, down), foot = unit(add(toe, ankle, -1));
  const at = (a, b, t, q, w) => add(add(mix(a, b, t), f, q * STOUT), side, w * STOUT);
  s.limb(hip, knee, 0.094, 0.057, 0.03);
  s.limb(at(hip, knee, 0.12, 0.03, 0), at(hip, knee, 0.78, 0.022, 0), 0.07, 0.046, 0.025);
  for (const e of [-1, 1]) {
    s.limb(at(hip, knee, 0.3, 0.014, e * 0.034), at(hip, knee, 0.88, 0.02, e * 0.03), 0.055, 0.032, 0.016);
    s.limb(at(hip, knee, 0.2, -0.036, e * 0.022), at(hip, knee, 0.9, -0.026, e * 0.026), 0.054, 0.026, 0.018); // hamstrings
  }
  s.limb(add(knee, f, 0.03), add(knee, f, 0.034), 0.036, 0.034, 0.016);
  s.limb(knee, ankle, 0.052, 0.034, 0.025);
  const shin = unit(add(ankle, knee, -1)), g = unit(add(f, shin, -dot(f, shin))), w = cross(g, shin), on = (t, q, x) => add(add(mix(knee, ankle, t), g, q * STOUT), w, x * STOUT);
  for (const e of [-1, 1]) s.limb(on(0.14, -0.022, e * 0.022), on(0.46 + e * 0.04, -0.03, e * 0.02), 0.042, 0.027, 0.028); // calf
  s.limb(on(0.55, -0.028, 0), on(0.95, -0.026, 0), 0.026, 0.017, 0.03);
  const flat = unit(cross(foot, cross(shin, foot))), across = cross(foot, flat), heel = add(add(ankle, foot, -0.035), shin, 0.035);
  s.limb(heel, add(heel, foot, 0.03), 0.028, 0.028, 0.03);
  s.limb(ankle, mix(ankle, toe, 0.68), 0.036, 0.027, 0.03);
  s.limb(heel, mix(ankle, toe, 0.7), 0.028, 0.026, 0.03);
  for (let i = 0; i < 5; i++) { const q = (i - 2) * 0.023; s.limb(add(mix(ankle, toe, 0.68), across, q), add(mix(ankle, toe, 1 - Math.abs(i - 1) * 0.035), across, q * 1.15), 0.02, 0.0135, 0.008); }
}
/** `up`: the side the biceps is on. */
function arm(raw, sh, el, wr, up, k = 1) {
  const s = stout(raw);
  const a = unit(add(el, sh, -1)), u = unit(add(up, a, -dot(up, a))), v = cross(u, a), at = (p, q, t, x, y) => add(add(mix(p, q, t), u, x * STOUT), v, y * STOUT);
  s.limb(add(sh, a, 0.0), add(sh, a, 0.05), 0.076 * k, 0.07 * k, 0.025);
  s.limb(sh, el, 0.056 * k, 0.042 * k, 0.025);
  s.limb(at(sh, el, 0.34, 0.022, 0), at(sh, el, 0.74, 0.02, 0), 0.047 * k, 0.038 * k, 0.014);
  s.limb(at(sh, el, 0.25, -0.022, 0.008), at(sh, el, 0.72, -0.018, 0.006), 0.045 * k, 0.034 * k, 0.014);
  s.limb(el, wr, 0.042 * k, 0.028 * k, 0.018);
  for (const e of [-1, 1]) s.limb(at(el, wr, 0.06, 0.004, e * 0.014), at(el, wr, 0.46, 0.004, e * 0.013), 0.036 * k, 0.03 * k, 0.014);
}
/** A hand closed round something: palm at c, fingers start along d, side by side along a, and curl towards n. */
function fist(s, wr, c, d, a, n) {
  const at = (x, y, z) => add(add(add(c, unit(a), x), unit(d), y), unit(n), z);
  s.limb(wr, c, 0.028, 0.034, 0.02); s.limb(at(-0.026, 0, 0), at(0.026, 0, 0), 0.03, 0.03, 0.02);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.0235; s.chain([[...at(x, 0.022, -0.012), 0.0155], [...at(x, 0.064, -0.006), 0.0145], [...at(x * 0.95, 0.08, 0.028), 0.0135], [...at(x * 0.9, 0.052, 0.052), 0.0115]], 0.006); }
  s.chain([[...at(0.045, -0.012, 0.01), 0.018], [...at(0.05, 0.012, 0.045), 0.0155], [...at(0.03, 0.045, 0.062), 0.0125]], 0.008);
}
/** Cloth: at(u, v) gives the place on it, rows down v, folds included. */
function cloth(s, at, nu, nv, r = 0.0125) {
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    if (j < nv) s.limb(at(i / nu, j / nv), at(i / nu, (j + 1) / nv), r, r, 0.008);
    if (i < nu) s.limb(at(i / nu, j / nv), at((i + 1) / nu, j / nv), r, r, 0.008);
    if (i < nu && j < nv) s.limb(at(i / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), r, r, 0.008);
  }
}
/** Smooth curve through evenly spaced points. */
const through = (pts) => (t) => {
  const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
  return b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * u + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * u * u + (3 * v - a[k] - 3 * c[k] + d[k]) * u ** 3));
};

/** A head built upright, looking along +z, then set at `to` with yaw, pitch (down) and roll. `long`: hair that streams back and a moustache. */
function head(THREE, to, [yaw, pitch, roll], long) {
  const g = sculpt(THREE, 0.0055, (s) => {
    s.ball([0, 0.055, -0.012], [0.08, 0.09, 0.1], 0.03); s.ball([0, -0.015, 0.025], [0.061, 0.072, 0.07], 0.03);
    s.limb([-0.045, 0.058, 0.074], [0.045, 0.058, 0.074], 0.018, 0.018, 0.02);
    for (const e of [-1, 1]) {
      s.ball([e * 0.034, 0.036, 0.098], [0.023, 0.016, 0.02], 0.012, 0, true); s.ball([e * 0.033, 0.036, 0.078], [0.015, 0.011, 0.013], 0.003);
      s.chain([[e * 0.012, 0.057, 0.097, 0.008], [e * 0.034, 0.066, 0.093, 0.009], [e * 0.058, 0.052, 0.075, 0.006]], 0.006);
      s.ball([e * 0.045, 0.002, 0.066], [0.024, 0.018, 0.022], 0.018);
      s.limb([e * 0.06, -0.01, 0.005], [e * 0.018, -0.072, 0.066], 0.021, 0.018, 0.025);
      s.ball([e * 0.082, 0.02, -0.008], [0.012, 0.03, 0.02], 0.006);
    }
    s.limb([0, 0.048, 0.088], [0, 0.0, 0.122], 0.011, 0.015, 0.012); s.limb([-0.013, -0.005, 0.108], [0.013, -0.005, 0.108], 0.0115, 0.0115, 0.008);
    s.limb([-0.015, -0.047, 0.098], [0.015, -0.047, 0.098], 0.009, 0.009, 0.006); s.limb([-0.014, -0.031, 0.1], [0.014, -0.031, 0.1], 0.0085, 0.0085, 0.006); s.ball([0, -0.072, 0.074], [0.027, 0.021, 0.023], 0.02);
    s.limb([0, -0.03, -0.012], [0, -0.13, -0.025], 0.06, 0.066, 0.03);
    if (long) {
      for (const e of [-1, 1]) s.chain([[0, -0.026, 0.112, 0.009], [e * 0.024, -0.036, 0.104, 0.009], [e * 0.045, -0.055, 0.086, 0.005]], 0.006);
      for (let i = 0; i < 34; i++) { // combed back from the forehead by the wind, longest at the nape
        const t = (i % 17) / 16, a = (t - 0.5) * 3.0, low = i >= 17, c = Math.cos(a), q = Math.sin(a), l = low ? 0.13 : 0.08, w = 0.014 * Math.sin(i * 2.1);
        const y = (k) => 0.055 + c * 0.093 * k, x = (k) => q * 0.084 * k;
        s.chain(low ? [[x(1), y(1) - 0.01, -0.05, 0.018], [x(1.08), y(1.0) - 0.025, -0.12, 0.019], [x(1.0) + w, y(0.85) - 0.05 + w, -0.12 - l * 0.6, 0.015], [x(0.95) - w, y(0.8) - 0.045, -0.13 - l, 0.007]]
          : [[x(0.97), y(1) - 0.012, 0.055 - 0.05 * Math.abs(q), 0.012], [x(1.06), y(1.1), 0.0, 0.017], [x(1.1) + w * 0.5, y(1.1) + 0.004, -0.06, 0.018], [x(1.05), y(1.0), -0.12 - l * 0.4, 0.01]], 0.004);
      }
    } else for (let i = 0; i < 120; i++) { // close curls, open over the face
      const y = 1 - (2 * (i + 0.5)) / 120, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [r * Math.sin(a), y, r * Math.cos(a)];
      if (d[1] < 0.42 && d[2] > 0.25 || d[1] < -0.55 || (d[1] < -0.1 && d[2] > -0.1)) continue;
      const c = [d[0] * 0.083, 0.055 + d[1] * 0.094, -0.012 + d[2] * 0.102], t = unit(cross(d, [0.3, 1, 0.2])), b = cross(d, t), h = 0.014;
      s.chain([0, 1, 2, 3, 4].map((k) => [...add(add(add(c, t, Math.cos(k * 1.35 + i) * h), b, Math.sin(k * 1.35 + i) * h), d, 0.004 + k * 0.0025), 0.0105 - k * 0.0008]), 0.003);
    }
  });
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')).scale(new THREE.Vector3(1.16, 1.16, 1.16)).setPosition(...to), back = m.clone().invert(), { distance } = g.userData, v = new THREE.Vector3();
  g.applyMatrix4(m);
  g.userData.distance = (x, y, z) => { v.set(x, y, z).applyMatrix4(back); return 1.16 * distance(v.x, v.y, v.z); };
  g.computeVertexNormals();
  return g;
}

export function wrestlers(THREE) {
  const FRONT = [0.6, 0, 0.8], BACK = [-0.5, 0, -0.87]; // the way each of them faces
  const left = sculpt(THREE, 0.0105, (s) => {
    trunk(s, P(430, 600, -0.05), P(372, 292, 0), [0.5, 0, 0.87], FRONT);
    leg(s, P(462, 640, -0.11), P(280, 748, -0.03), P(217, 985, -0.09), P(150, 1028, 0.05), [-0.75, 0, 0.66]);
    leg(s, P(400, 625, 0.05), P(250, 682, 0.19), P(508, 722, 0.235), P(556, 805, 0.21), [-0.95, 0.1, 0.3]);
    arm(s, P(292, 345, 0.1), P(326, 540, 0.2), P(498, 598, 0.26), [0.9, 0.1, 0.4]);
    arm(s, P(438, 245, -0.09), P(580, 155, -0.12), P(702, 103, -0.075), [-0.2, 0.9, 0.3]);
  });
  const right = sculpt(THREE, 0.0105, (s) => {
    trunk(s, P(600, 585, 0.03), P(692, 236, 0.03), [-0.62, 0, -0.78], BACK);
    leg(s, P(592, 640, 0.09), P(738, 832, 0.13), P(866, 985, 0.02), P(850, 1028, -0.12), [-0.6, 0.2, -0.75]);
    leg(s, P(624, 640, -0.06), P(702, 868, -0.08), P(800, 988, -0.21), P(772, 1028, -0.34), [-0.6, 0.2, -0.75]);
    arm(s, P(600, 262, 0.115), P(532, 440, 0.225), P(490, 545, 0.27), [-0.8, 0.3, 0.5]);
    arm(s, P(752, 222, -0.06), P(835, 192, -0.1), P(764, 112, -0.05), [-0.4, 0.9, 0]);
  });
  const hands = sculpt(THREE, 0.006, (s) => {
    fist(s, P(498, 598, 0.26), P(536, 602, 0.275), [0.5, -0.1, -0.85], [0.3, 1, 0.2], [0.8, 0.3, -0.5]); // his right, round the other's hip
    fist(s, P(490, 545, 0.27), P(492, 574, 0.275), [0.75, -0.6, 0.25], [-0.6, -0.7, 0.3], [0, -0.5, -0.86]); // on his forearm
    fist(s, P(702, 103, -0.075), P(730, 92, -0.05), [0.95, 0.2, 0.2], [0.5, -0.86, 0], [0, -0.1, 1]); // round the wrist with the knife
    fist(s, P(764, 112, -0.05), P(744, 62, -0.04), [-0.3, 0.6, 0.75], [-0.85, -0.45, 0.1], [-0.5, 0.75, -0.4]);
    s.limb(P(772, 72, -0.04), P(700, 34, -0.02), 0.014, 0.014, 0.004); // the knife
    for (const e of [-1, 0, 1]) s.chain([[...add(P(698, 33, -0.018), [0, e * 0.018, 0]), 0.011], [...add(P(650, 44, -0.018), [0, e * 0.02, 0]), 0.011], [...P(604, 57, -0.018), 0.007]], 0.01);
  });
  const drapery = sculpt(THREE, 0.0095, (s) => {
    // One belt round both
    const n = 44, ring = (i, dy) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return add(P(520, 503, -0.005), [c * 0.335, dy + 0.02 * c * c - 0.02 * q, Math.sign(q) * Math.abs(q) ** 0.75 * (0.148 - 0.02 * Math.cos(2 * a))]); };
    for (let i = 0; i < n; i++) for (const dy of [-0.02, 0, 0.02]) s.limb(ring(i, dy), ring(i + 1, dy), 0.013, 0.013, 0.006);
    // The cloak, from his right shoulder and side out into the wind
    const root = through([P(716, 226, -0.02), P(742, 330, 0.03), P(722, 440, 0.07), P(650, 530, 0.13)]), edge = through([P(842, 196, -0.13), P(912, 318, -0.1), P(882, 470, -0.16), P(862, 560, -0.12), P(858, 722, -0.06)]);
    cloth(s, (u, v) => {
      const a = root(v), b = edge(v), p = mix(a, b, u), w = Math.sin(Math.PI * Math.min(1, u * 1.1));
      return add(p, [0.02 * Math.sin(v * 22 + u * 5) * u, -0.1 * w * v + 0.03 * Math.sin(u * 9) * u, (0.09 * Math.sin(v * 13 + u * 3.5) + 0.03 * Math.sin(v * 29 - u * 4)) * (0.25 + 0.75 * u)]);
    }, 34, 54);
    // Its lower end, round his hip
    const hip = through([P(545, 484, 0.2), P(592, 503, 0.225), P(645, 528, 0.17), P(700, 560, 0.0)]);
    for (let k = 0; k < 5; k++) s.chain([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [...add(hip(t), [0.012 * k, -0.03 * k * (0.4 + t), -0.012 * k]), 0.019]), 0.008);
    cloth(s, (u, v) => { const p = mix(mix(P(632, 530, 0.17), P(762, 500, -0.04), u), mix(P(672, 655, 0.07), P(748, 590, -0.1), u), v); return add(p, [0, 0, 0.035 * Math.sin(u * 17 + v * 2)]); }, 20, 14);
    // The cloth that falls between them to the ground and holds the group up
    const l = through([P(430, 690, -0.03), P(425, 790, -0.02), P(480, 905, 0), P(565, 1040, 0.02)]), r = through([P(565, 660, 0.02), P(560, 800, 0.0), P(668, 890, 0.04), P(665, 960, -0.02), P(775, 1040, 0.0)]);
    cloth(s, (u, v) => { const p = mix(l(v), r(v), u); return add(p, [0.01 * Math.sin(u * 24), 0, 0.05 * Math.sin(u * 15 + v * 3) * (0.5 + 0.7 * v) + 0.02 * Math.sin(u * 33 - v * 4) + 0.05 * Math.sin(Math.PI * u)]); }, 34, 50, 0.016);
    cloth(s, (u, v) => { const p = mix(l(v), r(v), u); return add(p, [0, 0, -0.11 + 0.04 * Math.sin(u * 13 + v * 2 + 1)]); }, 26, 40, 0.016); // seen from behind
    s.chain([[...P(500, 720, -0.05), 0.05], [...P(500, 850, -0.05), 0.055], [...P(590, 960, -0.04), 0.07], [...P(660, 1040, -0.04), 0.09]], 0.03);
  });
  const ground = sculpt(THREE, 0.014, (s) => {
    for (const [px, z, rx, h, rz] of [[200, 0, 0.16, 0.03, 0.2], [400, -0.05, 0.25, 0.045, 0.24], [640, -0.02, 0.3, 0.035, 0.26], [840, -0.08, 0.17, 0.032, 0.28], [560, 0.12, 0.28, 0.026, 0.13]]) s.ball([(px - 530) / 510, -0.005, z], [rx, h, rz], 0.03);
  });
  return Object.assign([[left, 0.25], [head(THREE, P(388, 268, 0.05), [0.85, 0.62, -0.12], false), 0.14], [right, 0.22], [head(THREE, P(672, 172, 0.05), [-1.42, 0.02, 0.05], true), 0.13], [hands, 0.09], [drapery, 0.15], [ground, 0.02]], { lods: [15000, 1700] });
}
