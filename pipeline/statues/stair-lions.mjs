import { sculpt } from './sculpt.mjs';

// The two bronze lions of Lejontrappan. The work there (Camilla Bergman, 1991) is under copyright, so these are lions of our own in the same place and pose: lying, head up,
// forepaws stretched out, a thick mane in long strands, the tail along the flank. No mirror images: the southern one turns its head and has its tail on the other side.
// In metres, the ground at y = 0, facing +z, about 2.7 m from paws to rump and 1.2 m high.

const SIDES = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i);

/** turn: radians the head looks aside; tail: the side of the tail, -1 or 1; seed: where the strands fall. */
function lying(THREE, { turn, tail, seed, brow }) {
  const wave = (i, k) => Math.sin(i * 2.399 + k * 1.7 + seed), c = Math.cos(turn), n = Math.sin(turn);
  const H = ([x, y, z]) => [x * c + z * n, 0.93 + y, 0.5 + z * c - x * n]; // from the middle of the skull
  const body = sculpt(THREE, 0.021, (s) => {
    s.ball([0, 0.36, -0.05], [0.29, 0.31, 0.62], 0.08); s.ball([0, 0.34, -0.72], [0.31, 0.33, 0.4], 0.1); s.ball([0, 0.47, 0.32], [0.3, 0.37, 0.36], 0.1); // barrel, rump, chest
    s.limb([0, 0.62, -0.7], [0, 0.69, 0.1], 0.09, 0.12, 0.09); // back
    for (const e of SIDES) {
      s.ball([e * 0.27, 0.32, -0.68], [0.14, 0.27, 0.33], 0.05); s.limb([e * 0.31, 0.14, -0.42], [e * 0.35, 0.1, -0.86], 0.11, 0.09, 0.05); // thigh, hock
      s.limb([e * 0.35, 0.09, -0.8], [e * 0.36, 0.08, -0.3], 0.085, 0.075, 0.04); s.ball([e * 0.36, 0.08, -0.2], [0.095, 0.08, 0.14], 0.04); // hind foot
      for (const t of [-0.045, 0, 0.045]) s.cut([e * 0.36 + t, 0.12, -0.08], [e * 0.36 + t, 0.1, -0.16], 0.008, 0.012);
      s.ball([e * 0.26, 0.44, 0.33], [0.13, 0.26, 0.2], 0.06); s.limb([e * 0.28, 0.3, 0.26], [e * 0.27, 0.13, 0.5], 0.13, 0.11, 0.06); // shoulder, elbow
      s.limb([e * 0.27, 0.12, 0.42], [e * 0.24, 0.1, 1.15], 0.105, 0.085, 0.05); s.ball([e * 0.24, 0.095, 1.24], [0.115, 0.09, 0.16], 0.04); // foreleg, paw
      for (const t of [-0.055, 0, 0.055]) s.cut([e * 0.24 + t, 0.15, 1.34], [e * 0.24 + t, 0.07, 1.41], 0.009, 0.014);
      for (const i of range(4)) s.cut([e * 0.27, 0.42 - i * 0.02, -0.02 - i * 0.12], [e * 0.285, 0.24, -0.07 - i * 0.12], 0.008, 0.05); // ribs
    }
    const T = range(9).map((i) => { const t = i / 8; return [tail * (0.12 + 0.33 * Math.sin(Math.min(1, t * 1.6) * 1.57)), 0.32 * (1 - t) ** 2 + 0.05, -1.1 + 0.03 * Math.sin(t * 9) + t * t * 0.95, 0.05 - 0.018 * t]; });
    s.chain(T, 0.03); const [x, y, z] = T.at(-1); s.ball([x, y + 0.02, z + 0.1], [0.07, 0.065, 0.13], 0.03); // tail, tuft
  });
  const mane = sculpt(THREE, 0.0165, (s) => {
    s.ball([0, 0.78, 0.36], [0.3, 0.36, 0.27], 0.08); s.ball([0, 0.5, 0.5], [0.23, 0.29, 0.2], 0.08);
    for (const row of range(4)) for (const i of range(15)) { // strands from the face outwards and down, four rounds of them
      const a = ((i + 0.5 * (row % 2)) / 15) * 2 * Math.PI + 0.12 * wave(i, row), side = Math.sin(a), up = Math.cos(a), r = 0.21 + row * 0.052, back = -0.03 - row * 0.1;
      const long = 0.15 + 0.05 * row + 0.05 * wave(i, row + 3) + (up < -0.2 ? 0.1 : 0), from = H([side * r, 0.02 + up * r * 1.08, back]);
      const to = [from[0] + side * long * 0.45, from[1] + up * long * 0.45 - long * 0.62, from[2] - long * 0.42], mid = from.map((v, k) => (v + to[k]) / 2 + (k === 0 ? side * 0.035 : k === 1 ? 0.03 : 0));
      s.chain([[...from, 0.05], [...mid, 0.046], [...to, 0.018]], 0.016);
    }
    for (const i of range(11)) { const x = (i - 5) * 0.052, z = 0.66 - Math.abs(x) * 0.35 + 0.02 * wave(i, 9); s.chain([[x * 0.8, 0.66, z - 0.03, 0.045], [x, 0.5, z + 0.015, 0.042], [x * 1.05 + 0.02 * wave(i, 5), 0.3 + 0.05 * wave(i, 6), z - 0.06, 0.016]], 0.016); } // down the chest
  });
  const head = sculpt(THREE, 0.0115, (s) => {
    const limb = (a, b, r, q, k) => s.limb(H(a), H(b), r, q, k), ball = (p, r, k) => s.ball(H(p), r, k), cut = (a, b, r, k) => s.cut(H(a), H(b), r, k);
    ball([0, 0.02, 0], [0.19, 0.19, 0.19], 0.04); limb([0, 0.08, 0.12], [0, 0.0, 0.29], 0.075, 0.07, 0.05); ball([0, -0.05, 0.23], [0.115, 0.09, 0.12], 0.04); // skull, nose, muzzle
    limb([-0.035, 0.012, 0.335], [0.035, 0.012, 0.335], 0.03, 0.03, 0.02); limb([-0.045, -0.135, 0.19], [0.045, -0.135, 0.19], 0.055, 0.055, 0.03); // tip of the nose, chin
    for (const e of SIDES) {
      limb([e * 0.04, 0.115 + brow, 0.15], [e * 0.135, 0.105, 0.09], 0.042, 0.034, 0.03); cut([e * 0.075, 0.055, 0.2], [e * 0.11, 0.055, 0.16], 0.024, 0.02); ball([e * 0.085, 0.053, 0.155], [0.024, 0.024, 0.024], 0.006); // brow, eye
      ball([e * 0.055, -0.06, 0.29], [0.06, 0.05, 0.055], 0.02); ball([e * 0.125, -0.02, 0.11], [0.07, 0.075, 0.08], 0.04); // lip, cheek
      cut([e * 0.012, -0.095, 0.35], [e * 0.1, -0.115, 0.25], 0.01, 0.014); cut([e * 0.022, 0.0, 0.372], [e * 0.034, 0.004, 0.36], 0.008, 0.008); // mouth, nostril
      ball([e * 0.165, 0.185, -0.03], [0.06, 0.065, 0.035], 0.02); cut([e * 0.165, 0.185, 0.02], [e * 0.168, 0.2, 0.0], 0.026, 0.015); // ear
      for (const i of range(3)) cut([e * (0.045 + i * 0.018), -0.05 - i * 0.014, 0.342 - i * 0.008], [e * (0.05 + i * 0.018), -0.05 - i * 0.014, 0.34 - i * 0.008], 0.005, 0.005);
    }
    cut([0, -0.03, 0.365], [0, -0.09, 0.355], 0.007, 0.01);
  });
  return Object.assign([[body, 0.38], [mane, 0.4], [head, 0.22]], { lods: [7000, 700] });
}

export const stairLionNorth = (THREE) => lying(THREE, { turn: 0.06, tail: -1, seed: 0.4, brow: 0 });
export const stairLionSouth = (THREE) => lying(THREE, { turn: 0.32, tail: 1, seed: 2.9, brow: 0.008 });
