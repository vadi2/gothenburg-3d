import { sculpt } from './sculpt.mjs';

// The bronzes of the fountain in Brunnsparken: Per Hasselberg's sowing woman (1883), whom the city calls Johanna, one of the
// four swans at the foot of her column and one of the lion heads round the dish under her. After two photographs.

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const off = (a, dx, dy, dz) => [a[0] + dx, a[1] + dy, a[2] + dz];
const TAU = Math.PI * 2;

/** 1.8 units tall, feet at y = 0, facing +z (her right hand is at -x): a cloth round her hips, the seed gathered in its end under
 * her left arm, her right hand letting go of a handful. */
export function johanna(THREE) {
  const body = sculpt(THREE, 0.0105, (s) => {
    s.ball([0.01, 0.95, -0.005], [0.158, 0.115, 0.115], 0.05);
    s.ball([0.005, 1.1, 0], [0.122, 0.17, 0.092], 0.05);
    s.ball([0, 1.29, -0.008], [0.142, 0.15, 0.1], 0.06);
    s.ball([0.005, 1.07, 0.045], [0.09, 0.1, 0.062], 0.04);
    for (const e of [-1, 1]) {
      s.limb([e * 0.02, 1.485, -0.025], [e * 0.15, 1.405, -0.015], 0.04, 0.045, 0.04);
      s.ball([e * 0.066, 1.305, 0.062], [0.062, 0.06, 0.05], 0.04);
      s.limb([e * 0.02, 1.415, 0.045], [e * 0.13, 1.43, 0.02], 0.016, 0.014, 0.02); // collar bone
      s.ball([e * 0.07, 0.92, -0.045], [0.08, 0.09, 0.068], 0.03);
      s.ball([e * 0.095, 1.37, -0.075], [0.06, 0.08, 0.036], 0.03, e * 0.4);
    }
    s.cut([0, 1.0, -0.115], [0, 1.4, -0.118], 0.012, 0.03);
    s.cut([0.005, 1.12, 0.108], [0, 1.24, 0.098], 0.006, 0.02);
    s.limb([0, 1.42, -0.012], [0.008, 1.55, 0.008], 0.062, 0.053, 0.04);
    // Legs: she stands on her left; the right knee comes forward, that foot a little behind and out
    for (const [hip, knee, ankle, toe, e] of [
      [[-0.08, 0.92, 0], [-0.075, 0.505, 0.085], [-0.1, 0.1, -0.05], [-0.14, 0.03, 0.115], -1],
      [[0.09, 0.92, 0], [0.065, 0.5, 0.03], [0.045, 0.09, -0.005], [0.075, 0.028, 0.185], 1]]) {
      s.limb(hip, knee, 0.104, 0.062, 0.03);
      s.limb(off(mix(hip, knee, 0.2), e * 0.02, 0, 0.018), off(mix(hip, knee, 0.75), e * 0.01, 0, 0.016), 0.076, 0.05, 0.03);
      s.ball(off(knee, 0, 0, 0.024), [0.034, 0.042, 0.03], 0.02);
      s.limb(knee, ankle, 0.056, 0.036, 0.025);
      s.ball(off(mix(knee, ankle, 0.28), 0, 0, -0.026), [0.052, 0.115, 0.05], 0.025);
      s.limb(off(ankle, 0, -0.05, -0.032), off(ankle, 0, 0, 0.005), 0.032, 0.033, 0.03);
      s.limb(off(ankle, 0, -0.02, 0.02), mix(ankle, toe, 0.75), 0.037, 0.028, 0.03);
      for (let i = 0; i < 5; i++) s.limb([toe[0] + e * (i - 1.6) * 0.019, 0.026, toe[2] - 0.05 - i * 0.004], [toe[0] + e * (i - 1.6) * 0.02, 0.018, toe[2] - i * i * 0.0035], 0.018, i ? 0.012 : 0.016, 0.008);
    }
    s.chain([[0.1, 0.05, -0.1, 0.045], [0.07, 0.2, -0.08, 0.035], [0.04, 0.42, -0.06, 0.035]], 0.03); // the stump behind her
    // Arms: the right one out and down, the left one bent round the bundle
    for (const [sh, el, wr, e] of [[[-0.168, 1.385, -0.015], [-0.275, 1.12, -0.005], [-0.46, 0.945, 0.115], -1], [[0.168, 1.385, -0.015], [0.262, 1.1, -0.075], [0.232, 1.045, 0.13], 1]]) {
      s.ball(sh, [0.06, 0.062, 0.06], 0.035);
      s.limb(sh, el, 0.052, 0.04, 0.03);
      s.limb(el, wr, 0.043, 0.026, 0.02); s.ball(mix(el, wr, 0.22), [0.041, 0.05, 0.041], 0.035);
    }
  });

  const cloth = sculpt(THREE, 0.0085, (s) => {
    // Wound round the hips: thin and close, its folds drawn up slantwise to the bundle at her left side
    const hem = (a) => 0.625 + 0.055 * Math.sin(a) + 0.012 * Math.sin(a * 6), top = (a) => 1.0 + 0.045 * Math.sin(a), TWO = 36;
    const on = (a, y, up = 0) => { // on the cloth, `up` over it
      const v = Math.min(1, Math.max(0, (1.02 - y) / 0.42)), belly = Math.sin(Math.min(1, v * 2) * Math.PI / 2), w = 0.142 + 0.032 * belly - 0.02 * v * v, d = 0.106 + 0.036 * belly - 0.012 * v * v;
      return [0.008 + Math.sin(a) * (w + up), y, 0.032 * v + Math.cos(a) * (d + up) + 0.014 * v * Math.cos(a * 2) * Math.max(0, Math.cos(a))];
    };
    for (let i = 0; i < TWO; i++) { const a = (i / TWO) * TAU, y0 = top(a), y1 = hem(a); s.chain(Array.from({ length: 8 }, (_, k) => [...on(a, y0 + (y1 - y0) * (k / 7), -0.022), k === 7 ? 0.012 : 0.022]), 0.035); }
    for (let k = 0; k < 10; k++) for (const side of [1, -1]) { // front, and the same more loosely behind
      const u = k / 9, r = 0.013 + 0.007 * ((k * 7) % 3) / 2, from = 0.985 - 0.33 * u, to = 1.045 - 0.2 * u;
      s.chain(Array.from({ length: 13 }, (_, i) => { const q = i / 12, a = side > 0 ? -1.7 + q * 3.0 : -1.7 - q * 3.2; return [...on(a, Math.max(hem(a) + 0.004, from + (to - from) * q ** 1.4 - 0.035 * Math.sin(q * Math.PI) * (0.5 + u) + 0.006 * Math.sin(q * 9 + k * 2)), -0.003), r * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.12 + q)))]; }), 0.016);
    }
    for (let i = 0; i < 30; i++) { const at = (q) => on(q, top(q) + 0.006 + 0.005 * Math.sin(q * 5), -0.004); s.limb(at((i / 30) * TAU), at(((i + 1) / 30) * TAU), 0.015, 0.015, 0.012); } // the rolled edge
    // The end that blows back at her right
    for (let i = 0; i < 6; i++) s.chain([[-0.13 - i * 0.008, 0.72 - i * 0.02, 0.0 - i * 0.022, 0.024], [-0.19 - i * 0.005, 0.56 - i * 0.012, -0.02 - i * 0.026, 0.021], [-0.175 - (i % 2) * 0.025, 0.42, -0.035 - i * 0.026, 0.019], [-0.235 - (i % 2) * 0.02, 0.325 + i * 0.012, -0.03 - i * 0.026, 0.01]], 0.014);
    // The bundle under her left arm, open at the top, and what hangs from it
    s.ball([0.265, 1.0, 0.075], [0.088, 0.075, 0.125], 0.03);
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.36; s.chain([[0.265 + Math.sin(a) * 0.05, 0.925, 0.075 + Math.cos(a) * 0.06, 0.02], [0.268 + Math.sin(a) * 0.09, 0.99, 0.075 + Math.cos(a) * 0.12, 0.02], [0.265 + Math.sin(a) * 0.082, 1.06, 0.075 + Math.cos(a) * 0.115, 0.018]], 0.012); }
    s.cut([0.265, 1.085, 0.03], [0.265, 1.075, 0.14], 0.04, 0.02);
    for (let i = 0; i < 6; i++) s.chain([[0.2 + i * 0.018, 0.94, 0.04 - i * 0.012, 0.024], [0.225 + i * 0.016, 0.8, 0.02 - i * 0.016, 0.02], [0.205 + i * 0.018, 0.655 + (i % 2) * 0.035, 0.03 - i * 0.02, 0.012]], 0.012);
  });

  const head = sculpt(THREE, 0.0062, (s) => {
    const y = 1.634, z = 0.012, x = 0.012;
    s.ball([x, y + 0.01, z], [0.07, 0.092, 0.082], 0.02); s.ball([x, y - 0.055, z + 0.03], [0.044, 0.04, 0.044], 0.035); s.ball([x, y - 0.078, z + 0.052], [0.018, 0.014, 0.016], 0.015);
    s.limb([x, y + 0.022, z + 0.082], [x, y - 0.016, z + 0.094], 0.008, 0.0105, 0.012);
    s.limb([x - 0.016, y - 0.045, z + 0.071], [x + 0.016, y - 0.045, z + 0.071], 0.006, 0.006, 0.008); s.limb([x - 0.011, y - 0.056, z + 0.07], [x + 0.011, y - 0.056, z + 0.07], 0.0065, 0.0065, 0.008); s.cut([x - 0.02, y - 0.0505, z + 0.079], [x + 0.02, y - 0.0505, z + 0.079], 0.003, 0.004);
    for (const e of [-1, 1]) {
      s.limb([x + e * 0.012, y + 0.03, z + 0.074], [x + e * 0.05, y + 0.026, z + 0.054], 0.008, 0.006, 0.016);
      s.cut([x + e * 0.022, y + 0.012, z + 0.09], [x + e * 0.04, y + 0.011, z + 0.078], 0.009, 0.012); s.ball([x + e * 0.029, y + 0.009, z + 0.069], [0.012, 0.009, 0.011], 0.003);
      s.ball([x + e * 0.036, y - 0.012, z + 0.046], [0.024, 0.026, 0.022], 0.03);
      // Hair: parted in the middle, waves drawn back over the ears
      for (let i = 0; i < 9; i++) {
        const u = i / 8; // from the forehead to the crown
        s.chain(Array.from({ length: 8 }, (_, k) => { const q = k / 7, a = q * 1.9 + 0.05, b = -0.42 + u * 0.95 + q * 0.5 * (1 - u); return [x + e * Math.sin(a) * (0.083 + 0.003 * Math.sin(q * 11)) * Math.cos(b * 0.6), y + 0.022 + Math.cos(a) * 0.088, z - 0.006 - Math.sin(b) * 0.09, 0.0135 - 0.004 * (i % 2)]; }), 0.007);
      }
    }
    s.ball([x, y + 0.03, z - 0.02], [0.082, 0.082, 0.082], 0.006); // under the hair
    s.ball([x, y - 0.03, z - 0.09], [0.042, 0.045, 0.036], 0.012); for (const o of [-0.02, 0, 0.02]) s.cut([x - 0.045, y - 0.03 + o, z - 0.125], [x + 0.045, y - 0.03 + o * 1.4, z - 0.125], 0.004, 0.006);
    s.chain([[x - 0.02, y - 0.07, z - 0.09, 0.024], [x - 0.07, y - 0.16, z - 0.07, 0.02], [x - 0.09, y - 0.22, z - 0.055, 0.01]], 0.012); // a loose tress on her right shoulder
    s.limb([0.004, 1.5, 0.002], [x, 1.59, 0.01], 0.053, 0.051, 0.02);
    // Hands: the right one half closed, the left one spread over the bundle
    const w = [-0.46, 0.945, 0.115]; s.limb(w, off(w, -0.055, -0.035, 0.032), 0.026, 0.032, 0.015);
    for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 0.019; s.chain([[...off(w, -0.07 + o * 0.35, -0.03 + o * 0.7, 0.055 - o * 0.7), 0.012], [...off(w, -0.095 + o * 0.35, -0.055 + o * 0.7, 0.056 - o * 0.7), 0.011], [...off(w, -0.08 + o * 0.35, -0.078 + o * 0.7, 0.042 - o * 0.7), 0.009]], 0.005); }
    s.chain([[...off(w, -0.04, -0.03, 0.055), 0.012], [...off(w, -0.066, -0.06, 0.07), 0.01]], 0.006);
    const v = [0.232, 1.045, 0.13]; s.limb(off(v, 0.012, 0.004, -0.05), off(v, 0.004, 0.012, 0.045), 0.026, 0.031, 0.015);
    for (let i = 0; i < 4; i++) s.chain([[v[0] - 0.024 + i * 0.019, 1.06, 0.185, 0.012], [v[0] - 0.022 + i * 0.02, 1.045, 0.225 - Math.abs(i - 1.5) * 0.006, 0.011], [v[0] - 0.018 + i * 0.019, 1.01, 0.236 - Math.abs(i - 1.5) * 0.007, 0.009]], 0.005);
  });
  return Object.assign([[body, 0.38], [cloth, 0.4], [head, 0.22]], { lods: [13000, 1500] });
}

/** A swan standing upright against the column, one unit tall, its back at z = 0, wings laid back along the shaft; its beak, at
 * SPOUT, spouts. */
export const SPOUT = [0, 0.87, 0.63];
export function swan(THREE) {
  const g = sculpt(THREE, 0.0125, (s) => {
    s.chain([[0, 0.1, 0.16, 0.07], [0, 0.24, 0.2, 0.125], [0, 0.42, 0.29, 0.14], [0, 0.55, 0.36, 0.115], [0, 0.66, 0.37, 0.08], [0, 0.76, 0.33, 0.058], [0, 0.86, 0.31, 0.05], [0, 0.94, 0.36, 0.046], [0, 0.955, 0.43, 0.052]], 0.04); // one long S
    s.limb([0, 0.945, 0.46], SPOUT, 0.036, 0.017, 0.012); s.ball([0, 0.965, 0.475], [0.018, 0.02, 0.022], 0.008);
    s.limb([0, 0.3, 0.05], [0, 0.6, 0.06], 0.12, 0.08, 0.05);
    for (const e of [-1, 1]) {
      s.ball([e * 0.042, 0.965, 0.44], [0.012, 0.012, 0.012], 0.003);
      s.chain([[e * 0.13, 0.5, 0.29, 0.05], [e * 0.2, 0.66, 0.2, 0.045], [e * 0.25, 0.86, 0.08, 0.035], [e * 0.27, 0.95, 0.03, 0.02]], 0.03); // the arm of the wing
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { // three rows of feathers behind it
        const u = i / 8, a = mix([e * 0.14, 0.47, 0.27], [e * 0.25, 0.84, 0.07], u), l = 0.1 + r * 0.1;
        s.limb(off(a, e * 0.012, -l * 0.35, -0.01), off(a, e * (0.03 - r * 0.012), -l * (0.8 + 0.5 * u), -l * 0.62 * (1 - u * 0.5)), 0.03 - r * 0.003, 0.02, 0.005);
      }
      s.chain([[e * 0.07, 0.14, 0.19, 0.05], [e * 0.085, 0.04, 0.2, 0.034], [e * 0.1, 0.02, 0.3, 0.02]], 0.02); for (const o of [-0.04, 0, 0.04]) s.limb([e * 0.09, 0.025, 0.2], [e * 0.1 + o, 0.012, 0.32], 0.018, 0.012, 0.01); // foot
    }
    for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const a = (i + (r % 2) / 2) * 0.42; s.ball([Math.sin(a) * 0.135, 0.52 - r * 0.07, 0.345 - r * 0.028 + Math.cos(a) * 0.115 - 0.01], [0.034, 0.045, 0.02], 0.006); } // breast feathers
  });
  return Object.assign([[g, 1]], { lods: [3600, 400] });
}

/** A lion's head, about one unit high, facing +z, with an open mouth. */
export function lion(THREE) {
  const g = sculpt(THREE, 0.022, (s) => {
    s.ball([0, 0, 0], [0.36, 0.38, 0.26], 0.05); s.ball([0, -0.1, 0.24], [0.17, 0.14, 0.15], 0.05); s.limb([0, 0.17, 0.2], [0, 0.0, 0.38], 0.065, 0.08, 0.03);
    for (const e of [-1, 1]) {
      s.limb([e * 0.05, 0.19, 0.26], [e * 0.23, 0.21, 0.17], 0.055, 0.045, 0.02); s.cut([e * 0.13, 0.11, 0.3], [e * 0.16, 0.11, 0.24], 0.042, 0.02); s.ball([e * 0.19, -0.03, 0.18], [0.09, 0.09, 0.08], 0.04);
      s.ball([e * 0.075, -0.09, 0.34], [0.08, 0.06, 0.06], 0.02); s.ball([e * 0.27, 0.3, 0.08], [0.075, 0.075, 0.05], 0.015);
      for (let i = 0; i < 7; i++) { const a = 0.1 + i * 0.46; s.chain([[e * Math.sin(a) * 0.27, Math.cos(a) * 0.3, 0.14, 0.1], [e * Math.sin(a) * 0.37, Math.cos(a) * 0.4, 0.07, 0.105], [e * Math.sin(a + 0.25) * 0.44, Math.cos(a + 0.25) * 0.46, -0.04, 0.06]], 0.035); }
    }
    s.limb([-0.06, -0.27, 0.22], [0.06, -0.27, 0.22], 0.06, 0.06, 0.03); s.cut([-0.07, -0.185, 0.36], [0.07, -0.185, 0.36], 0.05, 0.02);
  });
  return Object.assign([[g, 1]], { lods: [700, 90] });
}
