import { sculpt } from './sculpt.mjs';

// The granite figure on the fountain for Christopher Polhem at Nya Allén (after Ivar Johnsson's monument of 1952): he sits in a long buttoned coat, a working apron, breeches and
// buckled shoes, bends his head over the wheels of his machine and lays his left hand on the topmost. A figure of our own in that pose, seen in one photograph from
// the front: face, back and folds are made up. In metres, 1.9 times life size, feet at y = 0, facing +z; the machine stands at his left (+x).

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const SHOULDER = { r: [-0.51, 1.82, -0.03], l: [0.11, 1.8, 0] }, ELBOW = { r: [-0.72, 1.46, -0.06], l: [0.45, 1.56, 0.14] }, WRIST = { r: [-0.55, 1.13, 0.24], l: [0.53, 1.36, 0.33] };

export function inventor(THREE) {
  const body = sculpt(THREE, 0.017, (s) => {
    // Seat, belly and chest: he leans forward
    s.limb([-0.38, 1.02, -0.12], [-0.02, 1.02, -0.12], 0.23, 0.23, 0.06);
    s.limb([-0.3, 1.24, -0.08], [-0.1, 1.24, -0.08], 0.235, 0.235, 0.08); s.limb([-0.31, 1.46, -0.04], [-0.09, 1.46, -0.04], 0.24, 0.24, 0.08);
    s.limb([-0.35, 1.7, 0], [-0.05, 1.7, 0], 0.215, 0.215, 0.08); s.limb([-0.42, 1.86, -0.03], [0.02, 1.85, -0.01], 0.13, 0.13, 0.08);
    s.limb([-0.19, 1.88, 0], [-0.15, 2.08, 0.1], 0.13, 0.115, 0.05); // neck
    // Legs: the right one bare of the coat, the left behind the machine
    for (const [hip, knee, ankle, toe] of [[[-0.31, 1.02, -0.02], [-0.42, 0.93, 0.42], [-0.43, 0.2, 0.31], [-0.47, 0.06, 0.6]], [[-0.08, 1.02, -0.02], [0.02, 0.92, 0.33], [0.04, 0.2, 0.26], [0.05, 0.06, 0.5]]]) {
      s.limb(hip, knee, 0.185, 0.15, 0.06); s.ball([knee[0], knee[1] + 0.01, knee[2] + 0.03], [0.14, 0.14, 0.13], 0.06);
      s.limb(knee, mix(knee, ankle, 0.35), 0.135, 0.125, 0.05); s.ball(mix(knee, ankle, 0.38).map((v, i) => (i === 2 ? v - 0.045 : v)), [0.115, 0.19, 0.125], 0.06); s.limb(mix(knee, ankle, 0.45), ankle, 0.108, 0.075, 0.05);
      s.limb(mix(knee, ankle, 0.2).map((v, i) => (i === 0 ? v - 0.06 : v)), mix(knee, ankle, 0.2).map((v, i) => (i === 0 ? v + 0.06 : v)), 0.108, 0.108, 0.012); // the band of the breeches below the knee
      s.limb([ankle[0], 0.07, ankle[2] - 0.05], mix(ankle, toe, 0.6).map((v, i) => (i === 1 ? 0.075 : v)), 0.085, 0.09, 0.03); s.limb(mix(ankle, toe, 0.6).map((v, i) => (i === 1 ? 0.07 : v)), toe, 0.09, 0.06, 0.03);
      s.limb([ankle[0] - 0.05, 0.155, ankle[2] + 0.09], [ankle[0] + 0.05, 0.155, ankle[2] + 0.09], 0.036, 0.036, 0.008); // buckle
    }
    for (const [t, side] of [[0.25, 1], [0.5, -1], [0.75, 1]]) { const [x, y, z] = mix([-0.31, 1.02, -0.02], [-0.42, 0.93, 0.42], t); s.chain([[x - 0.13 * side, y + 0.06, z - 0.04, 0.02], [x, y + 0.155, z, 0.03], [x + 0.13 * side, y + 0.07, z + 0.05, 0.02]], 0.04); }
    // The coat, buttoned down the middle, drawn tight in folds over the belly, its skirts over the seat
    for (let i = 0; i < 17; i++) { // the skirts hang in folds from one hip round the back to the other
      const a = 1.35 + (i / 16) * 3.6, deep = i % 2 ? 0.03 : 0, x = Math.sin(a), z = Math.cos(a), low = 0.3 + 0.04 * Math.abs(i - 8) / 8;
      s.chain([[-0.2 + x * 0.3, 1.2, -0.12 + z * 0.17, 0.075], [-0.2 + x * (0.345 + deep * 0.5), 0.92, -0.12 + z * (0.23 + deep * 0.5), 0.075], [-0.2 + x * (0.37 + deep), low, -0.13 + z * (0.27 + deep), 0.055]], 0.03);
    }
    // His apron lies over both thighs and falls down in front of the knees
    const cloth = [[-0.42, 1.2, 0.12, 0.03, 0.07], [-0.46, 1.13, 0.2, 0.06, 0.06], [-0.47, 1.08, 0.3, 0.08, 0.05], [-0.46, 1.05, 0.4, 0.06, 0.045], [-0.44, 0.98, 0.49, 0.03, 0.045], [-0.42, 0.84, 0.515, 0.02, 0.04], [-0.41, 0.66, 0.5, 0.01, 0.038], [-0.4, 0.5, 0.48, 0, 0.036]];
    for (let i = 0; i + 1 < cloth.length; i++) for (let k = 0; k < 4; k++) { const [x0, y, z, x1, r] = mix(cloth[i], cloth[i + 1], k / 4); s.limb([x0, y, z], [x1, y - 0.015, z - 0.05], r, r, 0.03); }
    for (const [x, d] of [[-0.36, -0.02], [-0.26, 0.02], [-0.16, 0], [-0.06, -0.01]]) s.chain([[x, 1.09, 0.3 - 0.1 * (x + 0.4), 0.02], [x + d, 0.99, 0.51 - 0.1 * (x + 0.4), 0.026], [x + d, 0.52, 0.5 - 0.1 * (x + 0.4), 0.03]], 0.04); // its folds
    s.cut([-0.18, 1.62, 0.235], [-0.175, 1.2, 0.2], 0.006, 0.014);
    for (let i = 0; i < 6; i++) { const y = 1.68 - i * 0.1; s.ball([-0.155, y, y > 1.62 ? 0.222 : y > 1.35 ? 0.21 : 0.178], [0.024, 0.024, 0.02], 0.006); }
    for (const [y, e, r] of [[1.36, -1, 0.026], [1.3, 1, 0.028], [1.22, -1, 0.028], [1.15, 1, 0.024]]) s.chain([[-0.2 + e * 0.24, y + 0.05, 0.03, r * 0.7], [-0.2 + e * 0.13, y + 0.015, 0.135, r], [-0.2 - e * 0.05, y - 0.02, 0.165, r * 0.7]], 0.03);
    for (const e of [-1, 1]) { // the open collar with its lapels
      s.chain([[-0.18 + e * 0.13, 2.0, 0.0, 0.045], [-0.17 + e * 0.15, 1.95, 0.1, 0.045], [-0.17 + e * 0.12, 1.85, 0.205, 0.036], [-0.18 + e * 0.04, 1.71, 0.236, 0.022]], 0.02);
      s.cut([-0.17 + e * 0.085, 1.94, 0.18], [-0.18 + e * 0.02, 1.74, 0.24], 0.014, 0.02);
    }
    s.chain([[-0.31, 1.98, 0, 0.05], [-0.29, 2.0, -0.09, 0.052], [-0.18, 2.02, -0.13, 0.055], [-0.07, 2.0, -0.09, 0.052], [-0.05, 1.98, 0, 0.05]], 0.02);
    s.cut([-0.18, 1.8, -0.24], [-0.19, 0.5, -0.47], 0.008, 0.02); // the seam of the back
    // Sleeves, creased at the elbow, with turned-up cuffs
    for (const k of ['r', 'l']) {
      const [a, b, c] = [SHOULDER[k], ELBOW[k], WRIST[k]], e = k === 'r' ? -1 : 1;
      s.limb(a, a, 0.135, 0.135, 0.09); s.limb(a, b, 0.135, 0.116, 0.06); s.limb(b, c, 0.12, 0.092, 0.03);
      for (const t of [0.3, 0.55, 0.75, 0.92]) { const [x, y, z] = mix(a, b, t); s.chain([[x - 0.1 * e, y - 0.05, z + 0.07, 0.018], [x, y, z + 0.115, 0.03], [x + 0.1 * e, y + 0.08, z + 0.06, 0.018]], 0.03); }
      for (const t of [0.12, 0.32, 0.55]) { const [x, y, z] = mix(b, c, t); s.chain([[x - 0.04 * e, y + 0.09, z - 0.03, 0.02], [x + 0.03 * e, y + 0.06, z + 0.08, 0.028], [x + 0.07 * e, y - 0.05, z + 0.06, 0.018]], 0.03); }
      s.limb(mix(b, c, 0.84), mix(b, c, 0.98), 0.112, 0.112, 0.008);
      s.limb(mix(b, c, 0.95), mix(b, c, 1.14), 0.062, 0.056, 0.01);
    }
  });
  const hands = sculpt(THREE, 0.0105, (s) => {
    // The right lies on his thigh, the left reaches over the wheel: palm, four fingers, thumb
    for (const [palm, along, side, down, bend] of [[[-0.49, 1.115, 0.34], [0.3, -0.12, 0.95], [0.95, 0, -0.3], [0, -1, 0], 0.5], [[0.555, 1.31, 0.41], [0.12, -0.62, 0.77], [0.98, 0.05, -0.12], [0, -0.75, -0.66], 1]]) {
      const at = (u, v, w) => palm.map((q, i) => q + along[i] * u + side[i] * v + down[i] * w);
      s.limb(at(-0.1, 0, 0), at(-0.02, 0, 0), 0.055, 0.05, 0.03);
      s.limb(at(0, -0.045, 0), at(0.075, -0.05, 0), 0.036, 0.033, 0.03); s.limb(at(0, 0.045, 0), at(0.075, 0.05, 0), 0.036, 0.033, 0.03); s.limb(at(0, 0, -0.005), at(0.08, 0, -0.005), 0.042, 0.036, 0.03);
      for (let i = 0; i < 4; i++) { const v = -0.066 + i * 0.044, l = [0.95, 1.08, 1.02, 0.82][i]; s.chain([[...at(0.08, v, 0), 0.027], [...at(0.08 + 0.07 * l, v * 1.12, 0.012 * bend), 0.024], [...at(0.08 + 0.125 * l, v * 1.15, 0.05 * bend), 0.021], [...at(0.08 + 0.15 * l, v * 1.12, 0.1 * bend), 0.017]], 0.008); }
      s.chain([[...at(-0.03, -0.055, 0.01), 0.032], [...at(0.04, -0.1, 0.02), 0.027], [...at(0.1, -0.11, 0.045), 0.02]], 0.012);
    }
  });
  // The head, sculpted upright round its own middle and then bent forward and a little towards the wheel
  const NOD = 0.72, ROLL = -0.1, TURN = 0.18, HEAD = [-0.09, 2.17, 0.2];
  const cn = Math.cos(NOD), sn = Math.sin(NOD), cr = Math.cos(ROLL), sr = Math.sin(ROLL), ct = Math.cos(TURN), st = Math.sin(TURN), k = 1.9;
  const T = ([x, y, z, r]) => { // face to +z -> nod about x, tilt about z, turn about y
    const [y1, z1] = [y * cn - z * sn, y * sn + z * cn], [x2, y2] = [x * cr - y1 * sr, x * sr + y1 * cr];
    const p = [HEAD[0] + k * (x2 * ct + z1 * st), HEAD[1] + k * y2, HEAD[2] + k * (z1 * ct - x2 * st)];
    return r === undefined ? p : [...p, r * k];
  };
  const head = sculpt(THREE, 0.0098, (s) => {
    const limb = (a, b, r, q = r, m = 0.01, carve) => s.limb(T(a), T(b), r * k, q * k, m * k, carve), chain = (l, m) => s.chain(l.map(T), m * k), ball = (c, r, m, carve) => s.ball(T(c), [r * k, r * k, r * k], m * k, 0, carve);
    limb([0, 0.035, -0.03], [0, 0.03, 0.012], 0.08, 0.076, 0.03); limb([0, -0.02, 0.03], [0, -0.052, 0.044], 0.056, 0.044, 0.035); // skull, jaw
    limb([-0.034, 0.028, 0.078], [0.034, 0.028, 0.078], 0.012, 0.012, 0.014); // brow
    for (const e of [-1, 1]) {
      ball([e * 0.03, 0.008, 0.098], 0.017, 0.012, true); limb([e * 0.022, 0.006, 0.078], [e * 0.037, 0.006, 0.074], 0.0105, 0.0095, 0.003);
      ball([e * 0.038, -0.022, 0.062], 0.02, 0.02); limb([e * 0.046, -0.045, 0.02], [e * 0.02, -0.078, 0.052], 0.02, 0.018, 0.025);
    }
    limb([0, 0.02, 0.086], [0, -0.024, 0.112], 0.0085, 0.0125, 0.009); limb([-0.011, -0.029, 0.098], [0.011, -0.029, 0.098], 0.009, 0.009, 0.006);
    chain([[-0.024, -0.053, 0.08, 0.006], [0, -0.05, 0.093, 0.0075], [0.024, -0.053, 0.08, 0.006]], 0.01); limb([-0.012, -0.064, 0.086], [0.012, -0.064, 0.086], 0.007, 0.007, 0.008); s.cut(T([-0.023, -0.057, 0.094]), T([0.023, -0.057, 0.094]), 0.005, 0.006); ball([0, -0.085, 0.07], 0.02, 0.016);
    // Thick straight hair from the crown over the brow, the ears and the neck
    limb([0, 0.05, -0.035], [0, 0.045, 0.005], 0.082, 0.078, 0.02);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 17; i++) {
      const a = -Math.PI + ((i + row / 3) / 17) * 2 * Math.PI, luck = Math.abs(Math.sin(i * 12.99 + row * 78.2) * 437.5) % 1, front = Math.max(0, Math.cos(a)) ** 1.5, sweep = 0.3 * (luck - 0.3);
      const at = (q, y, w, turn = 0) => [Math.sin(a + turn) * q * 0.96, y, Math.cos(a + turn) * q * 1.12 - 0.014, w], from = [0.012, 0.045, 0.07][row], low = 0.05 - 0.115 * (1 - front) + 0.022 * luck;
      chain([at(from, 0.126 - row * 0.014, 0.012), at(0.062 + row * 0.01, 0.107 - row * 0.014, 0.016, sweep * 0.4), at(0.088 + 0.007 * luck, 0.065, 0.0165, sweep * 0.8), at(0.09 + 0.012 * luck, low, 0.009, sweep)], 0.007);
    }
  });
  return Object.assign([[body, 0.6], [hands, 0.16], [head, 0.24]], { lods: [7000, 700] });
}
