import { sculpt } from './sculpt.mjs';

// Sigrid Blomberg's bronzes on the tomb of the Röhss family in Östra kyrkogården (1901-03): a woman with raised arms on the dome, and a pair of figures
// on either side of the door. After one photograph from the front (Riksantikvarieämbetet, public domain); what it does not show is made up.
// A grown figure is about 1.8 units tall, feet at y = 0, and +z points out of the tomb.

const TAU = Math.PI * 2, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Cloth down a line of ellipses [x, y, z, rx, rz]: a core with `n` folds on it, deeper towards the end of the line. `turn` winds them. */
function gown(s, line, n = 16, turn = 0.3) {
  for (let i = 0; i + 1 < line.length; i++) {
    const r = ([, , , rx, rz]) => Math.min(rx, rz) * 0.92, [a, b] = [line[i], line[i + 1]];
    for (const o of [-1, 0, 1]) { const at = (q) => { const d = Math.max(0, Math.max(q[3], q[4]) - r(q)) * o; return q[3] > q[4] ? [q[0] + d, q[1], q[2]] : [q[0], q[1], q[2] + d]; }; s.limb(at(a), at(b), r(a), r(b), 0.03); }
  }
  for (let i = 0; i < n; i++) s.chain(line.map(([x, y, z, rx, rz], k) => {
    const a = ((i + 0.3 * Math.sin(i * 5.1)) / n) * TAU + (turn * k) / line.length, deep = k / line.length;
    return [x + Math.sin(a) * (rx - 0.008 + 0.022 * deep), y, z + Math.cos(a) * (rz - 0.008 + 0.022 * deep), 0.012 + 0.012 * deep + 0.006 * (i % 2)];
  }), 0.009);
}

/** Head and neck: the middle of the skull, where it looks (yaw from +z towards +x, pitch upwards), and the foot of the neck. Hair drawn back into a knot. */
function head(s, c, yaw, pitch, neck) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const at = (x, y, z) => { const v = y * cp + z * sp, w = z * cp - y * sp; return [c[0] + x * cy + w * sy, c[1] + v, c[2] - x * sy + w * cy]; };
  s.limb(neck, at(0, -0.06, -0.015), 0.058, 0.05, 0.03);
  s.limb(at(0, 0.02, -0.02), at(0, 0.015, 0.012), 0.082, 0.074, 0.02); s.limb(at(0, -0.045, 0.03), at(0, -0.075, 0.048), 0.044, 0.022, 0.03);
  s.limb(at(0, 0.022, 0.08), at(0, -0.016, 0.095), 0.009, 0.012, 0.012); s.limb(at(-0.016, -0.045, 0.074), at(0.016, -0.045, 0.074), 0.008, 0.008, 0.01);
  for (const e of [-1, 1]) {
    s.cut(at(e * 0.02, 0.01, 0.096), at(e * 0.042, 0.008, 0.084), 0.011, 0.014);
    for (let i = 0; i < 5; i++) s.chain([[0.01, 0.075 - i * 0.006, 0.05 - i * 0.025], [0.06, 0.055, 0.035 - i * 0.03], [0.084, 0.01, -0.01 - i * 0.022], [0.05, -0.02, -0.075]].map(([x, y, z]) => [...at(e * x, y, z), 0.016]), 0.007);
  }
  s.limb(at(0, -0.02, -0.085), at(0, -0.01, -0.115), 0.042, 0.034, 0.012);
}

/** Shoulder, elbow, wrist and finger tips. */
function arm(s, shoulder, elbow, wrist, tips) {
  s.limb(shoulder, shoulder, 0.06, 0.06, 0.035); s.limb(shoulder, elbow, 0.052, 0.04, 0.03); s.limb(elbow, wrist, 0.043, 0.027, 0.02);
  s.limb(wrist, mix(wrist, tips, 0.5), 0.028, 0.031, 0.015);
  for (const o of [-1.5, -0.5, 0.5, 1.5]) s.limb(mix(wrist, tips, 0.45), [tips[0] + o * 0.016, tips[1] - Math.abs(o) * 0.008, tips[2] + o * 0.006], 0.013, 0.009, 0.008);
}

/** On the dome: she stands upright in a long thin gown, looks up and stretches both arms to the sky. */
export function rohssHope(THREE) {
  const g = sculpt(THREE, 0.0105, (s) => {
    gown(s, [[0, 1.43, -0.01, 0.1, 0.07], [0, 1.3, 0, 0.142, 0.1], [0, 1.1, 0, 0.118, 0.092], [0, 0.93, 0, 0.158, 0.122], [0, 0.6, 0.01, 0.142, 0.13], [0, 0.3, 0.005, 0.155, 0.145], [0, 0.03, 0, 0.21, 0.195]], 15, 0.25);
    for (const e of [-1, 1]) {
      s.limb([e * 0.02, 1.47, -0.02], [e * 0.15, 1.43, -0.01], 0.04, 0.045, 0.04); s.limb([e * 0.064, 1.315, 0.06], [e * 0.064, 1.3, 0.068], 0.055, 0.05, 0.03);
      arm(s, [e * 0.165, 1.43, -0.01], [e * 0.24, 1.68, 0.03], [e * 0.185, 1.92, 0.05], [e * 0.25, 2.07, 0.02]);
      s.limb([e * 0.07, 0.03, 0.12], [e * 0.085, 0.02, 0.24], 0.035, 0.022, 0.02);
    }
    s.limb([0.05, 0.9, 0.05], [0.045, 0.45, 0.1], 0.075, 0.06, 0.03); // the knee that shows through
    head(s, [0, 1.64, 0.015], 0, 0.5, [0, 1.46, -0.01]);
  });
  return Object.assign([[g, 1]], { lods: [4600, 550] });
}

/** Left of the door: a woman stands against the wall, looks up and lays an arm on the stone towards the door (+x); a girl sits at her feet and leans on her. */
export function rohssWatch(THREE) {
  const g = sculpt(THREE, 0.0115, (s) => {
    gown(s, [[-0.02, 1.43, -0.01, 0.1, 0.07], [0, 1.3, 0, 0.142, 0.1], [0.01, 1.1, 0, 0.12, 0.092], [0, 0.93, 0, 0.158, 0.122], [-0.02, 0.55, 0.01, 0.16, 0.135], [-0.04, 0.25, 0.01, 0.175, 0.15], [-0.05, 0.03, 0.01, 0.23, 0.19]], 17, 0.5);
    s.limb([-0.02, 1.47, -0.02], [-0.17, 1.42, -0.01], 0.04, 0.045, 0.04); s.limb([-0.02, 1.47, -0.02], [0.15, 1.43, -0.01], 0.04, 0.045, 0.04);
    for (const e of [-1, 1]) s.limb([e * 0.064, 1.315, 0.06], [e * 0.064, 1.3, 0.068], 0.055, 0.05, 0.03);
    arm(s, [0.165, 1.41, -0.01], [0.38, 1.48, -0.03], [0.6, 1.56, -0.06], [0.74, 1.57, -0.07]); // along the wall
    arm(s, [-0.18, 1.4, -0.01], [-0.25, 1.13, 0.01], [-0.21, 0.9, 0.07], [-0.19, 0.77, 0.09]);
    head(s, [-0.01, 1.63, 0.01], 0.55, 0.5, [-0.01, 1.46, -0.01]);
    // The girl: hips on the ledge, back against the woman's knees, legs stretched out towards the door
    gown(s, [[0.2, 0.86, 0.13, 0.085, 0.07], [0.215, 0.72, 0.14, 0.12, 0.09], [0.24, 0.5, 0.17, 0.105, 0.09], [0.28, 0.2, 0.2, 0.17, 0.15]], 16, 0.4);
    for (const [z, knee, toe] of [[0.26, [0.55, 0.3, 0.33], [0.95, 0.06, 0.34]], [0.16, [0.56, 0.2, 0.22], [1.02, 0.05, 0.24]]]) {
      s.limb([0.3, 0.17, z], knee, 0.12, 0.085, 0.05); s.limb(knee, mix(knee, toe, 0.8), 0.08, 0.05, 0.03); s.limb(mix(knee, toe, 0.8), toe, 0.036, 0.024, 0.02);
      for (let i = 0; i < 4; i++) s.limb([0.32, 0.27 - i * 0.05, z + 0.08], [knee[0] + 0.05 + i * 0.05, knee[1] + 0.05 - i * 0.05, knee[2] + 0.05], 0.018, 0.014, 0.012);
    }
    arm(s, [0.3, 0.79, 0.18], [0.42, 0.55, 0.26], [0.36, 0.35, 0.33], [0.45, 0.28, 0.36]);
    arm(s, [0.1, 0.8, 0.15], [-0.02, 0.6, 0.23], [0.03, 0.4, 0.28], [0.12, 0.33, 0.31]);
    head(s, [0.215, 1.03, 0.14], 0.7, 0.25, [0.2, 0.86, 0.12]);
  });
  return Object.assign([[g, 1]], { lods: [5200, 600] });
}

/** Right of the door: one stands with the face hidden in both arms against the wall, a cloth round the hips; one kneels beside, bent double. */
export function rohssMourn(THREE) {
  const g = sculpt(THREE, 0.0115, (s) => {
    // Standing, seen from behind: the back is towards +z
    gown(s, [[0.17, 1.04, 0.06, 0.13, 0.1], [0.18, 0.9, 0.09, 0.158, 0.13], [0.2, 0.55, 0.12, 0.155, 0.14], [0.22, 0.25, 0.14, 0.165, 0.15], [0.24, 0.03, 0.15, 0.21, 0.19]], 14, 0.5);
    s.limb([0.17, 1.02, 0.06], [0.14, 1.32, 0.0], 0.115, 0.13, 0.05);
    for (const e of [-1, 1]) { s.limb([0.14 + e * 0.07, 1.36, 0.02], [0.16 + e * 0.06, 1.1, 0.075], 0.09, 0.06, 0.04); s.limb([0.13, 1.44, 0], [0.13 + e * 0.17, 1.44, -0.03], 0.05, 0.055, 0.04); }
    s.cut([0.135, 1.42, 0.1], [0.17, 1.05, 0.165], 0.012, 0.03); // the spine
    arm(s, [-0.05, 1.44, -0.03], [-0.19, 1.52, -0.12], [0.02, 1.56, -0.2], [0.16, 1.57, -0.2]);
    arm(s, [0.31, 1.44, -0.03], [0.44, 1.5, -0.12], [0.24, 1.59, -0.18], [0.1, 1.61, -0.19]);
    head(s, [0.11, 1.6, -0.06], Math.PI, -0.5, [0.13, 1.45, -0.01]);
    // Kneeling: thighs and shins on the ledge, the back a round arch, the head hangs down in front of the knees
    const x = -0.2, z = 0.22;
    s.chain([[x + 0.18, 0.34, z - 0.04, 0.16], [x + 0.1, 0.62, z - 0.02, 0.135], [x - 0.02, 0.76, z + 0.03, 0.14], [x - 0.15, 0.7, z + 0.08, 0.12]], 0.05);
    for (let i = 0; i < 7; i++) { const u = i / 6; s.ball([x + 0.2 - 0.36 * u, 0.5 + 0.38 * Math.sin(0.4 + u * 2), z + 0.02], [0.022, 0.022, 0.05], 0.03); } // the spine shows
    for (const o of [-0.09, 0.1]) {
      gown(s, [[x + 0.2, 0.3, z + o, 0.13, 0.11], [x + 0.03, 0.19, z + o + 0.03, 0.12, 0.1], [x - 0.12, 0.1, z + o + 0.05, 0.1, 0.09]], 10, 0.2);
      s.limb([x - 0.1, 0.07, z + o], [x + 0.34, 0.07, z + o - 0.02], 0.07, 0.045, 0.03);
    }
    for (let i = 0; i < 6; i++) s.chain([[x + 0.24 - i * 0.03, 0.42 - i * 0.01, z + 0.12, 0.03], [x + 0.2 - i * 0.05, 0.22, z + 0.18, 0.034], [x + 0.26 - i * 0.07, 0.04, z + 0.2, 0.04]], 0.02); // the cloth falls to the ledge
    arm(s, [x - 0.13, 0.76, z + 0.17], [x - 0.24, 0.52, z + 0.2], [x - 0.27, 0.28, z + 0.17], [x - 0.26, 0.13, z + 0.16]);
    arm(s, [x - 0.13, 0.76, z - 0.05], [x - 0.26, 0.52, z - 0.06], [x - 0.3, 0.28, z - 0.02], [x - 0.29, 0.13, z + 0.01]);
    head(s, [x - 0.25, 0.58, z + 0.08], -Math.PI / 2, -1.2, [x - 0.16, 0.72, z + 0.08]);
  });
  return Object.assign([[g, 1]], { lods: [5200, 600] });
}
