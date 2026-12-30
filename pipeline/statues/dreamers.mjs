import { sculpt } from './sculpt.mjs';
import { hand, pose } from './fisherfolk.mjs';

// The three figures on the masts at Drottningtorget. The work there ("Dröm", Jaume Plensa, 2012) is under copyright, so these are figures of our own with its role:
// smooth, bald, neither man nor woman, each shut in its own thoughts. One lays its head on its knees, one sits cross-legged and looks up, one kneels with a hand on its
// shoulder. Life-size, in metres, the seat at y = 0, facing +z (their right hand at -x); on the masts they are about twice as large.

const LODS = { lods: [3600, 420] }, SIDES = [-1, 1];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const mirror = (e, [x, y, z]) => [e * x, y, z];

/** From the hips over the belly to the neck: middles [y, z] of hips, chest and the root of the neck; the head sits at `to`. */
function torso(s, hips, chest, neck, to) {
  s.limb([-0.065, ...hips], [0.065, ...hips], 0.118, 0.118, 0.06);
  const belly = mix(hips, chest, 0.5);
  s.limb([-0.045, ...belly], [0.045, ...belly], 0.103, 0.103, 0.09); s.limb([-0.075, ...chest], [0.075, ...chest], 0.112, 0.112, 0.09);
  s.limb([-0.14, neck[0] - 0.035, neck[1] - 0.012], [0.14, neck[0] - 0.035, neck[1] - 0.012], 0.07, 0.07, 0.085);
  s.limb([0, ...neck], to, 0.071, 0.061, 0.065);
}
function leg(s, hip, knee, ankle, toe) {
  s.limb(hip, knee, 0.093, 0.064, 0.05); s.limb(knee, mix(knee, ankle, 0.3), 0.062, 0.062, 0.04); s.limb(mix(knee, ankle, 0.3), ankle, 0.061, 0.039, 0.04);
  s.limb(ankle, mix(ankle, toe, 0.65), 0.042, 0.043, 0.03); s.limb(mix(ankle, toe, 0.65), toe, 0.042, 0.027, 0.03);
}
function arm(s, shoulder, elbow, wrist) { s.limb(shoulder, elbow, 0.062, 0.045, 0.055); s.limb(elbow, wrist, 0.046, 0.032, 0.03); }
/** A bald, smooth head with closed eyes round T([0, 0, 0]), 1.1 times life-size. */
const head = (THREE, at) => [sculpt(THREE, 0.0062, (s) => {
  const T = ([x, y, z]) => at([x * 1.1, y * 1.1, z * 1.1]), limb = (a, b, r, q, m) => s.limb(T(a), T(b), r * 1.1, q * 1.1, m), ball = (c, r, m) => s.ball(T(c), [r * 1.1, r * 1.1, r * 1.1], m);
  limb([0, 0.03, -0.03], [0, 0.03, 0.012], 0.084, 0.077, 0.03); limb([0, -0.025, 0.022], [0, -0.068, 0.045], 0.062, 0.036, 0.045);
  limb([-0.03, 0.026, 0.074], [0.03, 0.026, 0.074], 0.013, 0.013, 0.025); // brow
  limb([0, 0.016, 0.086], [0, -0.022, 0.101], 0.0075, 0.0105, 0.016); limb([-0.009, -0.025, 0.093], [0.009, -0.025, 0.093], 0.0075, 0.0075, 0.009); // nose
  limb([-0.015, -0.049, 0.077], [0.015, -0.049, 0.077], 0.006, 0.006, 0.008); limb([-0.012, -0.059, 0.0755], [0.012, -0.059, 0.0755], 0.0065, 0.0065, 0.008); // lips
  for (const e of SIDES) {
    limb([e * 0.021, 0.004, 0.077], [e * 0.041, 0.003, 0.067], 0.0125, 0.0105, 0.007); ball([e * 0.04, -0.024, 0.05], 0.025, 0.03); // eyelid, cheek
    limb([e * 0.079, 0.02, -0.012], [e * 0.077, -0.016, -0.004], 0.0125, 0.009, 0.008); // ear
  }
}), 0.24];

/** Knees drawn up, arms round the shins, a cheek on the knees. */
export function dreamerCurled(THREE) {
  const body = sculpt(THREE, 0.0095, (s) => {
    torso(s, [0.115, -0.02], [0.4, -0.05], [0.565, 0.015], [0, 0.63, 0.1]);
    for (const e of SIDES) leg(s, ...[[0.085, 0.11, 0], [0.078, 0.5, 0.22], [0.07, 0.08, 0.31], [0.085, 0.032, 0.47]].map((p) => mirror(e, p)));
    arm(s, [-0.19, 0.51, 0.02], [-0.225, 0.31, 0.22], [-0.05, 0.25, 0.385]); arm(s, [0.19, 0.51, 0.02], [0.225, 0.33, 0.22], [0.06, 0.3, 0.4]);
  });
  const hands = sculpt(THREE, 0.0065, (s) => {
    hand(s, [0.025, 0.24, 0.405], [0.98, -0.05, 0], [0, -0.97, 0], [0, 0, -1], 0.45); hand(s, [-0.02, 0.3, 0.415], [-0.97, -0.2, 0], [0.2, -0.97, 0], [0, 0, -1], 0.4);
  });
  return Object.assign([[body, 0.66], [hands, 0.1], head(THREE, pose([0.01, 0.672, 0.18], 0.1, 0.95, 1.2))], LODS);
}

/** Cross-legged, hands on the knees, the face to the sky. */
export function dreamerSky(THREE) {
  const body = sculpt(THREE, 0.0095, (s) => {
    torso(s, [0.115, -0.03], [0.43, -0.035], [0.6, -0.055], [0, 0.7, -0.065]);
    leg(s, [-0.09, 0.105, 0], [-0.3, 0.16, 0.33], [0.05, 0.06, 0.41], [0.2, 0.04, 0.35]); leg(s, [0.09, 0.105, 0], [0.3, 0.16, 0.31], [-0.03, 0.055, 0.25], [-0.17, 0.04, 0.17]);
    for (const e of SIDES) arm(s, ...[[0.19, 0.545, -0.06], [0.285, 0.32, 0.03], [0.29, 0.265, 0.25]].map((p) => mirror(e, p)));
  });
  const hands = sculpt(THREE, 0.0065, (s) => { for (const e of SIDES) hand(s, mirror(e, [0.295, 0.245, 0.325]), [e * 0.05, -0.3, 0.95], [e, 0, 0], [0, -0.95, -0.3], 0.35); });
  return Object.assign([[body, 0.66], [hands, 0.1], head(THREE, pose([0, 0.755, -0.05], -0.62, 0, 0))], LODS);
}

/** On its heels, the right hand on the left shoulder, the left one on its lap, the head turned away and bent. */
export function dreamerKneeling(THREE) {
  const body = sculpt(THREE, 0.0095, (s) => {
    torso(s, [0.235, -0.09], [0.54, -0.07], [0.705, -0.06], [0, 0.8, -0.04]);
    for (const e of SIDES) leg(s, ...[[0.085, 0.225, -0.07], [0.11, 0.085, 0.31], [0.085, 0.05, -0.13], [0.06, 0.035, -0.3]].map((p) => mirror(e, p)));
    arm(s, [-0.19, 0.65, -0.06], [-0.13, 0.46, 0.13], [0.085, 0.6, 0.085]); arm(s, [0.19, 0.65, -0.06], [0.25, 0.385, -0.03], [0.1, 0.29, 0.13]);
  });
  const hands = sculpt(THREE, 0.0065, (s) => {
    hand(s, [0.15, 0.655, 0.045], [0.72, 0.6, -0.34], [-0.5, 0.78, 0.3], [0, -0.3, -0.94], 0.4); hand(s, [0.03, 0.262, 0.17], [-0.92, -0.2, 0.3], [0.3, 0, 0.95], [0, -0.97, 0], 0.3);
  });
  return Object.assign([[body, 0.66], [hands, 0.1], head(THREE, pose([-0.005, 0.852, -0.015], 0.3, 0.1, -0.55))], LODS);
}
