import { sculpt } from './sculpt.mjs';
export { karl, mask } from './karl.mjs';
export { wrestlers } from './wrestlers.mjs';
export { rohssHope, rohssWatch, rohssMourn } from './rohss.mjs';
export { engineer, eagle } from './ericsson.mjs';
export { inventor } from './polhem.mjs';
export { netMender, fishBuyer, oarsman, harbourCat } from './fisherfolk.mjs';

// The city's bronzes. The two figures are 1.8 units tall, feet at y = 0, facing +z (their right hand is at -x).
// Heads and hands need finer detail than bodies, so each figure is a few overlapping skins.

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const off = (a, dx, dy, dz) => [a[0] + dx, a[1] + dy, a[2] + dz];

/** Ribbed web between a root edge a-d and an outer edge b-c: fins and tails. `k` = coarser. */
const web = (s, k = 1) => (a, d, b, c, n) => {
  for (let i = 0; i <= n; i++) { const t = i / n, o = mix(b, c, t); o[1] += i % 2 ? 0.012 : 0; s.limb(mix(a, d, t), o, 0.013 * k, 0.007 * k, 0.012); }
  for (let i = 0; i < n * 2; i++) for (let q = 0.06; q < 0.93; q += 0.07) s.limb(mix(mix(a, d, i / n / 2), mix(b, c, i / n / 2), q), mix(mix(a, d, (i + 1) / n / 2), mix(b, c, (i + 1) / n / 2), q), 0.0075 * k, 0.0075 * k, 0.012);
};
/** Turn a finished skin about a point: `yaw` to its left, then `pitch` down in the direction it looks. */
const turn = (g, at, yaw, pitch) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), { distance } = g.userData;
  const go = ([x, y, z]) => { const v = y * cp - z * sp, w = y * sp + z * cp; return [x * cy + w * sy, v, -x * sy + w * cy]; };
  const back = ([x, y, z]) => { const u = x * cy - z * sy, w = x * sy + z * cy; return [u, y * cp + w * sp, -y * sp + w * cp]; };
  for (const [name, o] of [['position', at], ['normal', [0, 0, 0]]]) { const a = g.attributes[name].array; for (let i = 0; i < a.length; i += 3) a.set(go([a[i] - o[0], a[i + 1] - o[1], a[i + 2] - o[2]]).map((v, k) => v + o[k]), i); }
  g.userData.distance = (x, y, z) => distance(...back([x - at[0], y - at[1], z - at[2]]).map((v, k) => v + at[k]));
};

/** Carl Milles' Poseidon: a slim young god under a cap of coiled shell, looking down past the bowl he lifts, a big fish
 * clasped upright against his other side. Below y = 0 the mound of waves and fishes he stands on. */
export function poseidon(THREE) {
  const body = sculpt(THREE, 0.011, (s) => {
    // Trunk
    s.ball([0, 0.96, 0], [0.142, 0.1, 0.1], 0.05);
    s.ball([0, 1.1, 0.005], [0.126, 0.18, 0.094], 0.05);
    s.ball([0, 1.32, -0.005], [0.172, 0.17, 0.116], 0.06);
    for (const e of [-1, 1]) {
      s.ball([e * 0.075, 0.915, -0.065], [0.085, 0.092, 0.08], 0.025); // seat
      s.limb([e * 0.165, 1.33, -0.035], [e * 0.105, 1.1, -0.03], 0.055, 0.045, 0.03); // back muscles
      s.limb([e * 0.02, 1.53, -0.035], [e * 0.17, 1.445, -0.015], 0.045, 0.045, 0.04); // shoulders to neck
      s.ball([e * 0.085, 1.372, 0.062], [0.108, 0.07, 0.055], 0.022, e * 0.12); // chest
      s.limb([e * 0.1, 1.39, 0.07], [e * 0.2, 1.4, 0.03], 0.045, 0.045, 0.03);
      s.limb([e * 0.13, 1.22, 0.02], [e * 0.114, 1.02, 0.025], 0.042, 0.046, 0.04); // waist
      s.cut([e * 0.16, 0.985, 0.075], [e * 0.045, 0.9, 0.115], 0.008, 0.02); // groin line
      s.cut([e * 0.03, 1.31, 0.138], [e * 0.15, 1.33, 0.108], 0.006, 0.02); // under the chest
      for (const y of [1.225, 1.16, 1.09]) s.ball([e * 0.036, y, 0.082], [0.037, 0.033, 0.026], 0.018);
      s.ball([e * 0.115, 1.42, -0.085], [0.07, 0.085, 0.04], 0.025, e * 0.4); // shoulder blade
    }
    s.cut([0, 0.99, -0.118], [0, 1.45, -0.135], 0.014, 0.03);
    s.cut([0, 1.02, 0.118], [0, 1.4, 0.142], 0.008, 0.022);
    s.limb([0, 1.46, -0.01], [0, 1.63, 0.015], 0.078, 0.07, 0.04);
    // Legs: he stands on his left leg, the right one is set out to the side
    for (const [hip, knee, ankle, toe, e] of [
      [[-0.085, 0.92, 0], [-0.165, 0.5, 0.06], [-0.255, 0.09, -0.01], [-0.35, 0.028, 0.165], -1],
      [[0.085, 0.92, 0.005], [0.075, 0.5, 0.055], [0.03, 0.09, 0.0], [0.075, 0.028, 0.205], 1]]) {
      s.limb(hip, knee, 0.096, 0.06, 0.03);
      s.limb(off(mix(hip, knee, 0.15), e * 0.024, 0, 0.024), off(mix(hip, knee, 0.78), e * 0.018, 0, 0.018), 0.072, 0.048, 0.03); // thigh, outer
      s.limb(off(mix(hip, knee, 0.45), -e * 0.026, 0, 0.026), off(mix(hip, knee, 0.86), -e * 0.026, 0, 0.024), 0.048, 0.036, 0.016); // inner, above the knee
      s.limb(off(mix(hip, knee, 0.25), 0, 0, -0.04), off(mix(hip, knee, 0.8), 0, 0, -0.024), 0.056, 0.04, 0.025); // hamstrings
      s.ball(off(knee, 0, 0, 0.03), [0.038, 0.044, 0.034], 0.018); // kneecap
      s.limb(knee, ankle, 0.057, 0.039, 0.025);
      s.ball(off(mix(knee, ankle, 0.28), e * 0.018, 0, -0.03), [0.05, 0.11, 0.052], 0.02); // calf
      s.ball(off(mix(knee, ankle, 0.32), -e * 0.022, 0, -0.026), [0.044, 0.105, 0.048], 0.014);
      s.limb(off(ankle, 0, -0.045, -0.035), off(ankle, 0, 0.0, 0.01), 0.036, 0.036, 0.03); // heel
      s.limb(off(ankle, 0, -0.02, 0.02), mix(ankle, toe, 0.75), 0.04, 0.03, 0.03); // instep
      for (let i = 0; i < 5; i++) { // toes
        const q = (i - 2) * 0.021, l = 1 - Math.abs(i - (e > 0 ? 1 : 3)) * 0.05;
        s.limb(off(mix(ankle, toe, 0.68), q * 0.9, -0.012, 0), off(mix(ankle, toe, l), q * 1.15, i === (e > 0 ? 0 : 4) ? -0.002 : -0.008, 0), 0.021, 0.015, 0.012);
      }
    }
    // Arms: his right one round the fish, his left lifted with the bowl
    for (const [sh, el, wr, up] of [
      [[-0.205, 1.42, -0.01], [-0.4, 1.165, -0.005], [-0.372, 1.3, 0.215], [-0.02, 0.0, 0.025]],
      [[0.205, 1.43, 0], [0.45, 1.37, 0.02], [0.555, 1.585, 0.075], [0, 0.03, 0.012]]]) {
      const e = Math.sign(sh[0]);
      s.ball(off(sh, e * 0.012, 0.0, 0), [0.082, 0.088, 0.082], 0.028);
      s.limb(sh, el, 0.06, 0.044, 0.025);
      s.limb(off(mix(sh, el, 0.32), ...up), off(mix(sh, el, 0.72), ...up), 0.047, 0.042, 0.018); // biceps
      s.limb(off(mix(sh, el, 0.3), -up[0], -up[1], -up[2] - 0.006), off(mix(sh, el, 0.75), -up[0], -up[1], -up[2]), 0.044, 0.036, 0.018); // triceps
      s.limb(el, wr, 0.044, 0.029, 0.02);
      s.limb(off(mix(el, wr, 0.08), e * 0.012, 0, 0.008), off(mix(el, wr, 0.45), e * 0.01, 0, 0), 0.042, 0.036, 0.018); // forearm
    }
  });

  const hands = sculpt(THREE, 0.0055, (s) => {
    // Right hand spread over the fish
    s.limb([-0.374, 1.295, 0.208], [-0.352, 1.325, 0.243], 0.03, 0.034, 0.02);
    s.ball([-0.334, 1.342, 0.254], [0.044, 0.045, 0.024], 0.02);
    for (let i = 0; i < 4; i++) { const y = 1.312 + i * 0.027; s.chain([[-0.318, y, 0.26, 0.015], [-0.27, y + 0.012, 0.268, 0.014], [-0.225, y + 0.018, 0.256, 0.013], [-0.187, y + 0.018, 0.228, 0.011]], 0.009); }
    s.chain([[-0.35, 1.365, 0.245, 0.017], [-0.335, 1.41, 0.248, 0.015], [-0.305, 1.445, 0.245, 0.012]], 0.01);
    // Left hand flat under the bowl
    s.limb([0.553, 1.578, 0.072], [0.562, 1.62, 0.08], 0.029, 0.034, 0.02);
    s.ball([0.572, 1.645, 0.09], [0.046, 0.024, 0.046], 0.02);
    for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.36; s.chain([[0.6 + Math.sin(a) * 0.01, 1.648, 0.1 + 0.022 * (i - 1.5), 0.014], [0.6 + Math.cos(a) * 0.05, 1.655, 0.1 + Math.sin(a) * 0.055, 0.013], [0.6 + Math.cos(a) * 0.092, 1.678, 0.1 + Math.sin(a) * 0.1, 0.011]], 0.008); }
    s.chain([[0.55, 1.645, 0.115, 0.016], [0.525, 1.655, 0.15, 0.014], [0.51, 1.68, 0.17, 0.011]], 0.01);
    // The bowl: a wide shell, ribbed underneath and wavy along the edge
    const [bx, by, bz] = [0.6, 1.79, 0.1];
    s.ball([bx, by, bz], [0.165, 0.118, 0.15], 0.012);
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, x = Math.cos(a), z = Math.sin(a); s.chain([[bx + x * 0.05, by - 0.113, bz + z * 0.05, 0.006], [bx + x * 0.115, by - 0.083, bz + z * 0.105, 0.0095], [bx + x * 0.163, by - 0.012 + 0.012 * Math.sin(3 * a), bz + z * 0.148, 0.012]], 0.008); }
    s.ball([bx, by + 0.018, bz], [0.147, 0.112, 0.132], 0.006, 0, true);
    s.ball([bx, by + 0.19, bz], [0.4, 0.19, 0.4], 0.004, 0, true);
  });

  const head = sculpt(THREE, 0.005, (s) => {
    s.ball([0, 1.705, -0.005], [0.08, 0.095, 0.098], 0.03);
    s.ball([0, 1.635, 0.03], [0.062, 0.07, 0.07], 0.03); // face
    s.limb([-0.045, 1.71, 0.078], [0.045, 1.71, 0.078], 0.016, 0.016, 0.02); // brow
    for (const e of [-1, 1]) {
      s.ball([e * 0.034, 1.688, 0.1], [0.022, 0.015, 0.018], 0.012, 0, true); // eye socket
      s.ball([e * 0.033, 1.688, 0.08], [0.015, 0.011, 0.013], 0.003);
      s.chain([[e * 0.017, 1.693, 0.092, 0.0035], [e * 0.033, 1.7, 0.094, 0.004], [e * 0.049, 1.692, 0.085, 0.0035]], 0.004); // lid
      s.chain([[e * 0.012, 1.708, 0.099, 0.007], [e * 0.034, 1.717, 0.095, 0.008], [e * 0.056, 1.706, 0.078, 0.005]], 0.006); // eyebrow
      s.ball([e * 0.045, 1.655, 0.07], [0.024, 0.017, 0.022], 0.018); // cheek
    }
    s.limb([0, 1.7, 0.092], [0, 1.65, 0.122], 0.011, 0.015, 0.012); s.limb([-0.013, 1.645, 0.11], [0.013, 1.645, 0.11], 0.011, 0.011, 0.008); // nose
    s.limb([-0.015, 1.606, 0.1], [0.015, 1.606, 0.1], 0.008, 0.008, 0.006); // lower lip
    s.limb([-0.013, 1.62, 0.1], [0.013, 1.62, 0.1], 0.0075, 0.0075, 0.006); // upper lip
    s.ball([0, 1.583, 0.075], [0.026, 0.02, 0.022], 0.02); // chin
    for (const e of [-1, 1]) s.limb([e * 0.058, 1.64, 0.01], [e * 0.018, 1.583, 0.068], 0.02, 0.017, 0.025); // jaw
    s.limb([0, 1.61, -0.01], [0, 1.52, -0.02], 0.06, 0.066, 0.03); // neck, sunk into the shoulders
    for (let ring = 0; ring < 3; ring++) for (let i = 0, n = [17, 17, 16][ring]; i < n; i++) { // hair: tiers of curls below the cap, open over the face
      const a = ((i + (ring % 2) / 2) / n) * Math.PI * 2, q = [0.086, 0.096, 0.093][ring], y = [1.632, 1.677, 1.72][ring], low = ring < 2 ? 0.6 : 0.0;
      if (ring < 2 && Math.cos(a) > 0.35) continue;
      if (ring === 2 && Math.cos(a) > 0.92) continue;
      const t = a + 0.22, x = (g, k) => [Math.sin(g) * q * 0.95 * k, 0, Math.cos(g) * q * 1.12 * k - 0.006];
      const P = (g, k, dy) => { const v = x(g, k); return [v[0], y + dy, v[2]]; };
      s.chain([[...P(a, 0.96, 0.03), 0.011], [...P(a - 0.06, 1.1, 0.016), 0.015], [...P(a + 0.04, 1.17, -0.006), 0.0155], [...P(t, 1.13, -0.022), 0.012], [...P(t + 0.08, 1.05, -0.012 - low * 0.02), 0.008]], 0.004);
    }
    for (let r = 0; r < 5; r++) for (let i = 0; i < 28; i++) { // the cap: a shell coiled to a point
      const at = (k) => { const a = (k / 28) * 6.283, q = [0.105, 0.09, 0.071, 0.05, 0.024][r] * (1 + 0.02 * Math.sin(5 * a + r * 2)); return [Math.sin(a) * q * 0.95, [1.752, 1.779, 1.803, 1.825, 1.845][r], Math.cos(a) * q * 1.06 - 0.006 - r * 0.004]; };
      s.limb(at(i), at(i + 1), [0.017, 0.016, 0.015, 0.014, 0.015][r], [0.017, 0.016, 0.015, 0.014, 0.015][r], 0.004);
    }
    s.ball([0, 1.775, -0.01], [0.09, 0.055, 0.095], 0.01);
  });
  turn(head, [0, 1.53, -0.02], 0.62, 0.3); // he looks down past the bowl


  const fish = sculpt(THREE, 0.009, (s) => {
    s.chain([[-0.135, 0.99, 0.2, 0.024], [-0.175, 1.07, 0.205, 0.05], [-0.22, 1.2, 0.19, 0.072], [-0.265, 1.35, 0.172, 0.08], [-0.305, 1.5, 0.155, 0.074], [-0.335, 1.61, 0.145, 0.06], [-0.355, 1.69, 0.14, 0.04]], 0.03);
    s.limb([-0.352, 1.68, 0.158], [-0.378, 1.775, 0.146], 0.03, 0.014, 0.02); s.limb([-0.362, 1.67, 0.122], [-0.392, 1.745, 0.112], 0.026, 0.011, 0.012); // open mouth
    for (const e of [-1, 1]) s.ball([-0.34 + e * 0.012, 1.655, 0.142 + e * 0.052], [0.015, 0.015, 0.012], 0.004);
    s.chain([[-0.36, 1.545, 0.21, 0.01], [-0.315, 1.525, 0.232, 0.01], [-0.262, 1.55, 0.205, 0.01]], 0.01); // gill
    const fin = web(s);
    fin([-0.14, 1.0, 0.2], [-0.125, 0.99, 0.2], [-0.27, 0.86, 0.23], [-0.19, 0.79, 0.23], 5); fin([-0.14, 1.0, 0.2], [-0.125, 0.99, 0.2], [-0.07, 0.8, 0.24], [0.02, 0.86, 0.25], 5); // tail
    fin([-0.39, 1.52, 0.15], [-0.31, 1.24, 0.17], [-0.49, 1.47, 0.13], [-0.4, 1.17, 0.18], 8);
  });

  const mound = sculpt(THREE, 0.012, (s) => {
    s.ball([-0.1, -0.07, 0.06], [0.33, 0.1, 0.26], 0.04); s.ball([-0.1, -0.2, 0.04], [0.3, 0.12, 0.27], 0.05);
    for (let i = 0; i < 9; i++) { // waves lapping up round the foot of it
      const a = (i / 9) * 6.283, x = Math.cos(a), z = Math.sin(a), q = 0.27 + 0.03 * Math.sin(i * 2.4), h = 0.035 * Math.sin(i * 1.7);
      s.chain([[-0.1 + x * (q + 0.07) - z * 0.08, -0.27, 0.04 + z * q + x * 0.08, 0.05], [-0.1 + x * (q + 0.02), -0.15 + h, 0.04 + z * (q - 0.02), 0.045], [-0.1 + x * (q - 0.05) + z * 0.05, -0.07 + h, 0.04 + z * (q - 0.07) - x * 0.05, 0.02]], 0.025);
    }
    // Two fishes twined together behind his heels
    s.chain([[-0.33, -0.2, -0.1, 0.03], [-0.26, -0.08, -0.24, 0.05], [-0.12, 0.03, -0.26, 0.056], [0.0, 0.09, -0.2, 0.045], [0.07, 0.12, -0.15, 0.024]], 0.02);
    s.chain([[0.15, -0.2, -0.13, 0.03], [0.06, -0.08, -0.27, 0.05], [-0.08, 0.06, -0.29, 0.05], [-0.18, 0.15, -0.22, 0.036], [-0.22, 0.2, -0.17, 0.02]], 0.014);
    const fin = web(s); fin([-0.3, -0.12, -0.2], [-0.33, -0.15, -0.16], [-0.42, 0.04, -0.27], [-0.48, -0.07, -0.18], 4); fin([0.12, -0.13, -0.22], [0.15, -0.16, -0.18], [0.2, 0.04, -0.3], [0.28, -0.06, -0.21], 4);
  });
  for (const g of [body, hands, head, fish]) { // Milles drew him long in the leg
    const p = g.attributes.position.array, { distance } = g.userData, long = 0.13;
    for (let i = 1; i < p.length; i += 3) p[i] += long * Math.min(1, Math.max(0, p[i] / 0.88));
    g.userData.distance = (x, y, z) => distance(x, y > 0.88 + long ? y - long : y > 0 ? (y * 0.88) / (0.88 + long) : y, z);
  }
  return [[body, 0.33], [hands, 0.16], [head, 0.28], [fish, 0.15], [mound, 0.08]]; // share of the triangles
}

/** One of the small groups that stand on posts in the fountain, 1 unit tall: a mermaid with two tails, fish in arm. */
export function mermaid(THREE) {
  const g = sculpt(THREE, 0.0085, (s) => {
    s.limb([0, -0.3, 0], [0, 0.3, 0], 0.045, 0.04, 0.02); s.ball([0, 0.3, 0], [0.09, 0.05, 0.08], 0.03); // post
    s.ball([0, 0.42, 0.0], [0.085, 0.08, 0.075], 0.03); s.limb([0, 0.44, 0.01], [0.0, 0.6, 0.07], 0.055, 0.062, 0.03); // she leans forward
    for (const e of [-1, 1]) {
      s.ball([e * 0.034, 0.605, 0.125], [0.03, 0.03, 0.03], 0.012);
      s.chain([[e * 0.05, 0.42, 0, 0.062], [e * 0.13, 0.4, -0.12, 0.05], [e * 0.17, 0.5, -0.27, 0.036], [e * 0.13, 0.62, -0.38, 0.022]], 0.02); // tails curl up behind
      const fin = web(s); fin([e * 0.135, 0.61, -0.37], [e * 0.12, 0.62, -0.385], [e * 0.24, 0.74, -0.44], [e * 0.13, 0.79, -0.43], 4); fin([e * 0.13, 0.62, -0.38], [e * 0.12, 0.62, -0.385], [e * 0.03, 0.75, -0.46], [e * 0.11, 0.8, -0.44], 3);
    }
    s.limb([0, 0.62, 0.075], [0, 0.7, 0.1], 0.03, 0.026, 0.02); s.ball([0, 0.755, 0.118], [0.046, 0.056, 0.052], 0.012); // head
    s.limb([0, 0.755, 0.165], [0, 0.74, 0.178], 0.008, 0.009, 0.008);
    for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; s.chain([[u * 0.06, 0.8, 0.1, 0.018], [u * 0.12, 0.81, 0.03, 0.02], [u * 0.15 + 0.03, 0.79 + 0.02 * (i % 2), -0.06, 0.016], [u * 0.17 + 0.06, 0.83, -0.15, 0.008]], 0.008); } // hair in the wind
    s.chain([[-0.07, 0.62, 0.07, 0.027], [-0.17, 0.6, 0.14, 0.021], [-0.2, 0.55, 0.26, 0.016], [-0.17, 0.53, 0.33, 0.013]], 0.012); s.chain([[0.07, 0.62, 0.07, 0.027], [0.18, 0.55, 0.12, 0.021], [0.14, 0.49, 0.24, 0.016], [0.08, 0.5, 0.31, 0.013]], 0.012);
    s.chain([[-0.28, 0.49, 0.2, 0.012], [-0.18, 0.48, 0.3, 0.032], [-0.04, 0.5, 0.345, 0.044], [0.1, 0.55, 0.36, 0.04], [0.18, 0.61, 0.38, 0.022]], 0.02); // the fish that spouts
    const fin = web(s); fin([-0.27, 0.49, 0.21], [-0.28, 0.48, 0.2], [-0.34, 0.57, 0.15], [-0.38, 0.42, 0.15], 4); fin([0.02, 0.545, 0.35], [-0.1, 0.52, 0.32], [0.0, 0.61, 0.33], [-0.12, 0.58, 0.31], 4);
  });
  return Object.assign([[g, 1]], { lods: [1700, 220] });
}

/** A fat fish on a post, nose up, 1 unit long. */
export function dolphin(THREE) {
  const g = sculpt(THREE, 0.0095, (s) => {
    s.limb([0, -0.3, -0.02], [0, 0.2, -0.02], 0.045, 0.05, 0.03);
    s.chain([[0, 0.12, -0.42, 0.018], [0, 0.13, -0.3, 0.05], [0, 0.22, -0.12, 0.092], [0, 0.37, 0.08, 0.108], [0, 0.52, 0.25, 0.088], [0, 0.62, 0.35, 0.056]], 0.03);
    s.limb([0, 0.635, 0.34], [0, 0.715, 0.42], 0.04, 0.02, 0.02); s.limb([0, 0.575, 0.37], [0, 0.635, 0.45], 0.034, 0.017, 0.012); // open mouth
    for (const e of [-1, 1]) { s.ball([e * 0.068, 0.57, 0.24], [0.016, 0.02, 0.02], 0.004); s.chain([[e * 0.07, 0.53, 0.13, 0.01], [e * 0.103, 0.46, 0.17, 0.011], [e * 0.07, 0.39, 0.2, 0.01]], 0.008); const fin = web(s); fin([e * 0.09, 0.38, 0.12], [e * 0.09, 0.3, 0.04], [e * 0.22, 0.32, 0.03], [e * 0.2, 0.21, -0.05], 4); }
    const fin = web(s); fin([0, 0.53, 0.1], [0, 0.3, -0.16], [0, 0.66, 0.02], [0, 0.42, -0.24], 7);
    fin([-0.01, 0.13, -0.39], [0.01, 0.12, -0.41], [-0.2, 0.2, -0.5], [-0.05, 0.27, -0.54], 4); fin([-0.01, 0.13, -0.39], [0.01, 0.12, -0.41], [0.05, 0.27, -0.54], [0.2, 0.2, -0.5], 4);
  });
  return Object.assign([[g, 1]], { lods: [1000, 160] });
}

/** A third of the fountain's bronze wall, unrolled: x along it (metres), y up, z out. Three of them, bent round, close the ring.
 * Pleats like a hanging cloth, open arches at the foot, and swimmers in low relief under the edge. */
export const FRIEZE = { length: (2 * Math.PI * 6.4) / 3, height: 1.42, panels: 8 };
export function frieze(THREE) {
  const { length: L, height: H, panels: N } = FRIEZE, w = L / N, rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const g = sculpt(THREE, 0.024, (s) => {
    for (let x = 0; x < L; x += 0.1) for (let y = 0.02; y < H; y += 0.1) s.ball([x, y, -0.1], [0.12, 0.12, 0.09], 0.03); // sheet behind it all
    const rib = (x, r, lean) => s.chain([[x + lean, 0.08, 0.03, r * 1.15], [x + lean * 0.4, 0.6, 0.0, r * 0.95], [x, 1.1, 0.0, r], [x, H - 0.04, 0.035, r * 1.05]], 0.005);
    rib(0, 0.05, 0); rib(L, 0.05, 0); // the seams
    for (let i = 0; i < N; i++) {
      const x0 = i * w, mid = x0 + w * (0.56 + 0.08 * (rnd(i) - 0.5)), half = 0.3 + 0.08 * rnd(i + 20);
      if (i) rib(x0, 0.05, 0.03 * (rnd(i + 50) - 0.5));
      for (let x = x0 + 0.11, k = 0; x < mid - half - 0.03; x += 0.1 + 0.05 * rnd(i * 9 + k), k++) rib(x, 0.03 + 0.022 * rnd(i * 9 + k + 60), 0.06 * (rnd(i * 9 + k + 90) - 0.5));
      for (let x = x0 + w - 0.1, k = 0; x > mid + half + 0.03; x -= 0.1 + 0.05 * rnd(i * 9 + k + 5), k++) rib(x, 0.028 + 0.02 * rnd(i * 9 + k + 65), 0.06 * (rnd(i * 9 + k + 95) - 0.5));
      for (let k = 1; k < 5; k++) { const x = mid - half + (2 * half * k) / 5 + 0.03 * (rnd(i * 5 + k) - 0.5); s.limb([x, 0.42, -0.02], [x, 1.05, -0.025], 0.02, 0.03, 0.03); } // shallow folds in the open field
      const arch = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI; arch.push([mid + Math.cos(a) * half * 0.95, 0.1 + Math.sin(a) * 0.24, 0.02, 0.036]); }
      s.chain(arch, 0.015); s.ball([mid, 0.08, 0.02], [half * 0.82, 0.2, 0.1], 0.02, 0, true); // open arch at the foot
      // The swimmer: man, mermaid or fish, flat out under the edge
      const d = rnd(i + 7) < 0.5 ? -1 : 1, y = 1.2, P = (u, v, q = 0.045) => [mid + d * u, y + v, q], kind = i % 3;
      if (kind < 2) {
        s.chain([[...P(-0.06, 0.0), 0.062], [...P(0.1, 0.03, 0.06), 0.072]], 0.03); s.ball(P(0.25, 0.09, 0.075), [0.056, 0.06, 0.055], 0.012); s.limb(P(0.12, 0.04), P(0.22, 0.075), 0.04, 0.03, 0.02);
        s.chain([[...P(0.13, 0.05, 0.08), 0.034], [...P(0.27, -0.01, 0.09), 0.027], [...P(0.42, 0.05, 0.06), 0.02]], 0.014); s.chain([[...P(0.09, 0.07, 0.05), 0.032], [...P(0.0, 0.13, 0.05), 0.024], [...P(-0.12, 0.11, 0.05), 0.018]], 0.014);
        if (kind) for (const e of [-1, 1]) s.chain([[...P(-0.08, 0.0), 0.05], [...P(-0.25, e * 0.03 - 0.01, 0.05), 0.038], [...P(-0.42, e * 0.05 + 0.02, 0.04), 0.022], [...P(-0.48, e * 0.05 + 0.03, 0.05), 0.02]], 0.014);
        else { s.chain([[...P(-0.08, 0.0), 0.058], [...P(-0.22, -0.05), 0.046], [...P(-0.35, 0.02), 0.032], [...P(-0.43, 0.09), 0.018]], 0.02); web(s, 2)(P(-0.42, 0.08), P(-0.44, 0.09), P(-0.55, 0.03), P(-0.47, 0.17), 3); }
      } else {
        s.chain([[...P(-0.34, 0.03), 0.02], [...P(-0.2, -0.02), 0.052], [...P(0.02, 0.02, 0.055), 0.085], [...P(0.2, 0.05, 0.05), 0.07], [...P(0.31, 0.06), 0.034]], 0.025); web(s, 2)(P(-0.33, 0.03), P(-0.35, 0.03), P(-0.46, 0.14), P(-0.47, -0.07), 3);
        web(s, 2)(P(0.1, 0.1), P(-0.12, 0.05), P(0.02, 0.16), P(-0.16, 0.13), 3); s.ball(P(0.22, 0.08, 0.115), [0.016, 0.016, 0.012], 0.004);
      }
    }
    s.limb([0, 0.03, 0.035], [L, 0.03, 0.035], 0.075, 0.075, 0.02); s.limb([0, H - 0.015, 0.02], [L, H - 0.015, 0.02], 0.055, 0.055, 0.015); // foot and edge
  });
  return Object.assign([[g, 1]], { lods: [6000, 700], bend: FRIEZE.length * 3 / (2 * Math.PI) });
}

/** Gustaf II Adolf: broad hat with a plume, lace collar, cloak and riding boots, pointing at where the city shall lie. */
export function gustaf(THREE) {
  const body = sculpt(THREE, 0.011, (s) => {
    for (const [e, z] of [[-1, 0], [1, 0.11]]) {
      s.limb([e * 0.125, 0.09, z], [e * 0.12, 0.36, z * 0.8], 0.055, 0.075, 0.02); // boot
      s.limb([e * 0.128, 0.035, z - 0.045], [e * 0.15, 0.03, z + 0.15], 0.036, 0.034, 0.03); s.limb([e * 0.128, 0.02, z - 0.055], [e * 0.128, 0.04, z - 0.05], 0.028, 0.03, 0.01);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, b = ((i + 1) / 9) * 6.283, q = 0.098, y = 0.415; s.limb([e * 0.12 + Math.cos(a) * q, y + 0.012 * (i % 2), z * 0.8 + Math.sin(a) * q], [e * 0.12 + Math.cos(b) * q, y + 0.012 * ((i + 1) % 2), z * 0.8 + Math.sin(b) * q], 0.026, 0.026, 0.02); } // turned-down top
      s.ball([e * 0.12, 0.5, z * 0.75], [0.074, 0.06, 0.08], 0.02);
      s.ball([e * 0.125, 0.67, z * 0.45], [0.112, 0.19, 0.122], 0.03); // full breeches, gathered below the knee
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; s.cut([e * 0.125 + Math.cos(a) * 0.12, 0.82, z * 0.4 + Math.sin(a) * 0.13], [e * 0.123 + Math.cos(a) * 0.1, 0.52, z * 0.6 + Math.sin(a) * 0.108], 0.009, 0.022); }
    }
    s.ball([0, 0.9, 0], [0.175, 0.1, 0.13], 0.04);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.2; s.limb([Math.cos(a) * 0.155, 1.0, Math.sin(a) * 0.115], [Math.cos(a) * 0.205, 0.87, Math.sin(a) * 0.16], 0.036, 0.034, 0.03); } // skirts of the doublet
    s.ball([0, 1.12, 0.01], [0.15, 0.17, 0.115], 0.04); s.ball([0, 1.31, 0], [0.18, 0.16, 0.122], 0.05);
    for (let i = 0; i < 7; i++) s.ball([0, 1.04 + i * 0.052, 0.126 + (i > 1 && i < 6 ? 0.004 : -0.004)], [0.011, 0.011, 0.014], 0.004); // buttons
    s.chain([[0.17, 1.42, 0.05, 0.022], [0.06, 1.27, 0.125, 0.023], [-0.06, 1.1, 0.125, 0.023], [-0.17, 0.98, 0.06, 0.022]], 0.012); // sash
    s.limb([0, 1.42, 0], [0, 1.6, 0.01], 0.07, 0.06, 0.03);
    // Right arm points at the ground: "here the city shall lie". Left hand rests on the sword.
    for (const [sh, el, wr] of [[[-0.2, 1.39, 0], [-0.36, 1.16, 0.12], [-0.42, 0.98, 0.36]], [[0.2, 1.39, 0], [0.41, 1.15, -0.04], [0.29, 1.0, 0.1]]]) {
      s.ball(sh, [0.085, 0.085, 0.085], 0.03);
      s.limb(sh, el, 0.075, 0.062, 0.025); s.limb(el, wr, 0.062, 0.04, 0.02);
      for (const t of [0.35, 0.6, 0.85]) { const m = mix(sh, el, t); s.ball(m, [0.079, 0.026, 0.074], 0.022, sh[0] > 0 ? 0.7 : -0.6); } // puckered sleeve
      s.limb(mix(el, wr, 0.78), wr, 0.05, 0.06, 0.012); // lace cuff
    }
    s.chain([[0.27, 1.03, 0.14, 0.014], [0.33, 0.7, -0.1, 0.017], [0.41, 0.3, -0.4, 0.014]], 0.01); // sword
    // Cloak: a thick sheet with deep folds, wider at the hem
    s.ball([0.03, 1.32, -0.12], [0.21, 0.17, 0.05], 0.03);
    for (let i = 0; i < 8; i++) {
      const u = i / 7 - 0.5, top = 0.36 * u, hem = 0.1 + 0.64 * u, back = i % 2 ? 0 : -0.035;
      s.chain([[top, 1.42, -0.1 - 0.03 * Math.cos(u * 3), 0.028], [0.03 + top * 1.25, 1.1, -0.165 + back * 0.6 + 0.09 * u * u, 0.036], [0.06 + (top + hem) / 2, 0.75, -0.205 + back + 0.16 * u * u, 0.04], [hem, 0.42, -0.23 + back * 1.3 + 0.2 * u * u, 0.042]], 0.026);
    }
    for (let row = 0; row < 26; row++) for (let i = 0; i < 6; i++) { // cloth between the folds
      const t = row / 25, w = 0.18 + 0.14 * t, x = 0.02 + 0.08 * t, u = i / 3 - 1, v = (i + 1) / 3 - 1, y = 1.36 - 0.93 * t, z = (q) => -0.115 - 0.115 * Math.sqrt(t) + (0.03 + 0.03 * t) * q * q;
      s.limb([x + w * u, y, z(u)], [x + w * v, y, z(v)], 0.03, 0.03, 0.03);
    }
  });
  const head = sculpt(THREE, 0.0055, (s) => {
    s.ball([0, 1.645, 0.005], [0.074, 0.095, 0.088], 0.03); s.ball([0, 1.6, 0.03], [0.054, 0.06, 0.06], 0.03);
    s.limb([-0.036, 1.668, 0.072], [0.036, 1.668, 0.072], 0.012, 0.012, 0.016);
    for (const e of [-1, 1]) {
      s.ball([e * 0.03, 1.65, 0.094], [0.021, 0.015, 0.022], 0.01, 0, true); s.ball([e * 0.029, 1.65, 0.072], [0.013, 0.01, 0.012], 0.003);
      s.chain([[e * 0.014, 1.654, 0.082, 0.003], [e * 0.029, 1.661, 0.084, 0.0035], [e * 0.044, 1.654, 0.074, 0.003]], 0.004); s.chain([[e * 0.01, 1.672, 0.088, 0.005], [e * 0.03, 1.678, 0.085, 0.006], [e * 0.05, 1.669, 0.07, 0.004]], 0.006); // lid, eyebrow
      s.ball([e * 0.04, 1.62, 0.062], [0.02, 0.015, 0.018], 0.016);
      s.chain([[e * 0.004, 1.599, 0.099, 0.009], [e * 0.028, 1.592, 0.095, 0.011], [e * 0.05, 1.6, 0.082, 0.008], [e * 0.064, 1.615, 0.074, 0.004]], 0.004); // moustache, turned up
      for (let i = 0; i < 4; i++) { const z = 0.03 - i * 0.026, w = i % 2 ? 0.006 : -0.004; s.chain([[e * 0.068, 1.7, z, 0.014], [e * (0.08 + w), 1.64, z, 0.016], [e * (0.08 - w), 1.58, z - 0.004, 0.016], [e * (0.082 + w), 1.525, z, 0.009]], 0.005); } // hair to the collar
      s.ball([e * 0.1, 1.475, 0.035], [0.105, 0.024, 0.11], 0.014, e * -0.42); // lace collar over the shoulders
    }
    s.limb([0, 1.668, 0.088], [0, 1.622, 0.116], 0.0085, 0.012, 0.009); s.limb([-0.011, 1.617, 0.1], [0.011, 1.617, 0.1], 0.009, 0.009, 0.006); s.limb([-0.011, 1.582, 0.086], [0.011, 1.582, 0.086], 0.006, 0.006, 0.004); s.ball([0, 1.565, 0.06], [0.034, 0.028, 0.03], 0.016);
    s.limb([0, 1.57, 0.086], [0, 1.505, 0.106], 0.019, 0.007, 0.008); // pointed beard
    s.ball([0, 1.6, -0.055], [0.075, 0.09, 0.05], 0.02); s.ball([0, 1.48, -0.05], [0.16, 0.024, 0.09], 0.014);
    // Hat: wide brim turned up on his left, tall crown with a band, plume sweeping back
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283, b = ((i + 1) / 24) * 6.283, h = (q) => 1.72 + 0.085 * Math.max(0, Math.cos(q)) ** 2 + 0.02 * Math.max(0, Math.sin(q));
      for (const q of [0.11, 0.155, 0.2, 0.235]) { const f = (q - 0.1) / 0.135; s.limb([Math.cos(a) * q, 1.712 + (h(a) - 1.712) * f, Math.sin(a) * q], [Math.cos(b) * q, 1.712 + (h(b) - 1.712) * f, Math.sin(b) * q], 0.015, 0.015, 0.02); }
    }
    s.limb([0, 1.71, 0], [0, 1.8, -0.005], 0.1, 0.082, 0.02); s.ball([0, 1.735, 0], [0.111, 0.014, 0.111], 0.006);
    for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 0.02; s.chain([[0.1, 1.745, 0.05, 0.014], [0.135 + o * 0.6, 1.835 + o, -0.02, 0.026], [0.13 + o, 1.84 + o, -0.13, 0.028], [0.105 + o, 1.77 + o, -0.235, 0.02], [0.09 + o * 1.5, 1.69 + o, -0.28, 0.008]], 0.01); }
    // Hands: right one with the finger out, left one on the hilt
    s.ball([-0.426, 0.955, 0.4], [0.03, 0.028, 0.045], 0.015);
    s.chain([[-0.424, 0.945, 0.43, 0.013], [-0.43, 0.905, 0.5, 0.01]], 0.008); for (const e of [0, 1, 2]) s.chain([[-0.43 - e * 0.012, 0.938 - e * 0.004, 0.435, 0.012], [-0.432 - e * 0.012, 0.912, 0.445, 0.011], [-0.43 - e * 0.012, 0.915, 0.415, 0.01]], 0.007);
    s.limb([-0.402, 0.955, 0.41], [-0.396, 0.925, 0.45], 0.012, 0.009, 0.01);
    s.ball([0.278, 1.01, 0.125], [0.034, 0.032, 0.036], 0.015); s.limb([0.262, 1.055, 0.16], [0.285, 0.95, 0.085], 0.015, 0.012, 0.008); s.ball([0.26, 1.07, 0.168], [0.022, 0.022, 0.022], 0.006);
    s.limb([0.215, 0.965, 0.115], [0.35, 0.965, 0.085], 0.01, 0.01, 0.006); // crossguard
  });
  return [[body, 0.6], [head, 0.4]]; // share of the triangles
}

/** Järntorget's fountain has five crouching bronze women, one for each continent; these are free interpretations of them. About
 * 1 unit tall, seat at y = 0, facing +z. `legs`: 'kneel' or 'squat'. `arms`: [elbow, hand] for the right (-x) and the left. */
function crouching(THREE, { legs, arms, hair, look = [0, 0] }) {
  const lean = legs === 'squat' ? 0.05 : 0, hip = [0, 0.2, -0.05], chest = [0, 0.5, 0.02 + lean], neck = [0, 0.66, 0.025 + lean], face = [look[0], 0.755, 0.055 + lean + look[1]];
  const body = sculpt(THREE, 0.0085, (s) => {
    s.ball([0, 0.02, 0], [0.27, 0.045, 0.27], 0.02); // the rock she sits on
    s.ball(hip, [0.135, 0.1, 0.11], 0.04); s.limb(hip, chest, 0.1, 0.092, 0.05); s.ball(chest, [0.128, 0.105, 0.088], 0.05);
    s.limb([-0.11, 0.575, 0.01 + lean], [0.11, 0.575, 0.01 + lean], 0.05, 0.05, 0.04); s.limb(chest, neck, 0.05, 0.04, 0.04); s.limb(neck, face, 0.04, 0.036, 0.03);
    s.cut([0, 0.3, -0.155], [0, 0.55, -0.075 + lean], 0.01, 0.03);
    for (const a of [-1, 0, 1]) s.chain([[-0.14, 0.5 + a * 0.02, 0.05 + lean, 0.02], [0, 0.49 + a * 0.024, 0.115 + lean, 0.022], [0.14, 0.5 + a * 0.02, 0.05 + lean, 0.02]], 0.012); // a wrap round the chest
    for (const e of [-1, 1]) {
      const [knee, ankle, toe] = legs === 'squat' ? [[e * 0.13, 0.4, 0.23], [e * 0.1, 0.09, 0.13], [e * 0.12, 0.055, 0.27]] : [[e * 0.13, 0.13, 0.27], [e * 0.125, 0.1, -0.12], [e * 0.11, 0.07, -0.24]];
      s.limb([e * 0.075, 0.17, -0.02], knee, 0.088, 0.058, 0.03); s.limb(knee, ankle, 0.052, 0.034, 0.02); s.ball(mix(knee, ankle, 0.35), [0.05, 0.055, 0.055], 0.02); s.limb(ankle, toe, 0.032, 0.022, 0.02);
      const [elbow, hand] = arms[(e + 1) / 2], shoulder = [e * 0.14, 0.575, 0.01 + lean];
      s.limb(shoulder, elbow, 0.043, 0.034, 0.025); s.limb(elbow, hand, 0.034, 0.021, 0.015);
      const d = [0, 1, 2].map((k) => hand[k] - elbow[k]), l = Math.hypot(...d), to = (q, side) => hand.map((v, k) => v + (d[k] / l) * q + (k === 1 ? side : 0)); // palm, four fingers and a thumb, curling inwards
      s.ball(to(0.02, 0), [0.024, 0.029, 0.02], 0.012);
      for (let i = 0; i < 4; i++) { const v = (i - 1.5) * 0.0135, tip = to(0.075 - 0.007 * Math.abs(i - 1.3), v * 1.1); tip[0] -= e * 0.014; s.limb(to(0.03, v), tip, 0.0085, 0.0065, 0.004); }
      s.limb(to(0.01, 0.018), to(0.045, 0.036), 0.0095, 0.007, 0.005);
      s.limb([e * 0.12, 0.28, -0.05], [e * 0.15, 0.1, 0.12], 0.05, 0.022, 0.02); s.limb([e * 0.1, 0.27, 0.04], [e * 0.05, 0.1, 0.2], 0.035, 0.02, 0.015); // cloth over the hips, in folds
    }
    for (let i = 0; i < 5; i++) s.limb([(i - 2) * 0.05, 0.27, 0.05], [(i - 2) * 0.045, 0.09, 0.2 + 0.02 * (i % 2)], 0.024, 0.016, 0.01);
  });
  const head = sculpt(THREE, 0.0055, (s) => {
    const [x, y, z] = face, at = (a, b, c) => [x + a, y + b, z + c], wave = (n, drop) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, front = Math.max(0, Math.cos(a)); s.chain([[x, y + 0.112, z - 0.02, 0.02], at(Math.sin(a) * 0.055, 0.082, Math.cos(a) * 0.05 - 0.018).concat(0.021), at(Math.sin(a + 0.25) * 0.07, 0.05 - drop * (1 - front), Math.cos(a + 0.25) * (0.066 - 0.012 * front) - 0.018).concat(0.014)], 0.006); } }; // locks from the crown down
    s.ball(at(0, 0.02, -0.01), [0.062, 0.076, 0.074], 0.02); s.ball(at(0, -0.03, 0.025), [0.044, 0.05, 0.045], 0.025);
    s.limb(at(0, 0.02, 0.066), at(0, -0.008, 0.08), 0.008, 0.011, 0.008); s.ball(at(0, -0.032, 0.066), [0.018, 0.008, 0.008], 0.005); s.ball(at(0, -0.058, 0.058), [0.016, 0.012, 0.012], 0.012);
    for (const e of [-1, 1]) { s.ball(at(e * 0.024, 0.014, 0.058), [0.015, 0.009, 0.01], 0.008, 0, true); s.ball(at(e * 0.024, 0.013, 0.053), [0.012, 0.009, 0.01], 0.005); s.limb(at(e * 0.012, 0.03, 0.066), at(e * 0.042, 0.028, 0.052), 0.006, 0.005, 0.008); s.ball(at(e * 0.064, 0, 0), [0.01, 0.022, 0.016], 0.006); }
    if (hair === 'bun') { wave(13, 0.045); s.ball(at(0, 0.075, -0.085), [0.036, 0.034, 0.036], 0.01); }
    if (hair === 'cap') wave(14, 0.085);
    if (hair === 'long') { wave(13, 0.05); for (const u of [-1, -0.33, 0.33, 1]) s.chain([[x + u * 0.05, y + 0.04, z - 0.06, 0.028], [x + u * 0.06, y - 0.08, z - 0.09, 0.028], [u * 0.07, 0.52, z - 0.14, 0.018]], 0.01); }
    if (hair === 'crown') { s.ball(at(0, 0.04, -0.02), [0.071, 0.062, 0.074], 0.01); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6; s.limb(at(Math.sin(a) * 0.062, 0.07, Math.cos(a) * 0.05 - 0.015), at(Math.sin(a) * 0.085, 0.15, Math.cos(a) * 0.05 - 0.03), 0.013, 0.007, 0.006); } }
    if (hair === 'knots') for (let i = 0; i < 16; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 16); s.ball(at(Math.cos(a) * q * 0.06, 0.03 + 0.065 * Math.sqrt(1.05 - q * q), Math.sin(a) * q * 0.06 - 0.025), [0.024, 0.022, 0.024], 0.008); }
  });
  return Object.assign([[body, 0.7], [head, 0.3]], { lods: [3400, 420] });
}
export const womanA = (THREE) => crouching(THREE, { legs: 'kneel', hair: 'cap', look: [-0.015, 0], arms: [[[-0.24, 0.5, 0.12], [-0.13, 0.68, 0.14]], [[0.17, 0.46, 0.17], [-0.06, 0.63, 0.17]]] }); // both hands at her shoulder
export const womanB = (THREE) => crouching(THREE, { legs: 'squat', hair: 'knots', look: [0, 0.01], arms: [[[-0.22, 0.47, 0.2], [-0.13, 0.42, 0.33]], [[0.28, 0.72, 0.1], [0.09, 0.86, 0.17]]] }); // shades her eyes
export const womanC = (THREE) => crouching(THREE, { legs: 'kneel', hair: 'long', look: [0.01, -0.005], arms: [[[-0.27, 0.72, 0.02], [-0.1, 0.84, -0.03]], [[0.27, 0.72, 0.02], [0.1, 0.84, -0.03]]] }); // both arms behind her head
export const womanD = (THREE) => crouching(THREE, { legs: 'kneel', hair: 'crown', arms: [[[-0.22, 0.5, 0.16], [-0.05, 0.7, 0.21]], [[0.22, 0.48, 0.16], [0.045, 0.64, 0.24]]] }); // plays a pipe
export const womanE = (THREE) => crouching(THREE, { legs: 'squat', hair: 'bun', look: [0.012, 0.01], arms: [[[-0.21, 0.42, 0.16], [-0.12, 0.44, 0.3]], [[0.21, 0.42, 0.16], [0.11, 0.45, 0.31]]] }); // hands on her knees

/** Small standing bronzes for the terrace of the art museum: free inventions in the plain manner of the 1920s and 30s, not copies.
 * 1.8 units tall, weight on one leg. `arms`: [elbow, hand] for the right (-x) and the left. */
function standing(THREE, { arms, hair, skirt = false, look = 0 }) {
  const hip = [0.02, 0.93, 0], chest = [-0.005, 1.27, 0.01], neck = [0, 1.47, 0.01], face = [look, 1.63, 0.03];
  const body = sculpt(THREE, 0.011, (s) => {
    s.ball([0, 0.015, 0], [0.24, 0.03, 0.22], 0.02);
    s.ball(hip, [skirt ? 0.155 : 0.145, 0.11, 0.105], 0.04); s.limb(hip, chest, 0.105, 0.115, 0.06); s.ball(chest, [skirt ? 0.13 : 0.155, 0.15, 0.1], 0.05);
    s.limb([-0.15, 1.405, 0], [0.15, 1.385, 0], 0.058, 0.058, 0.05); s.limb(chest, neck, 0.06, 0.046, 0.05); s.limb(neck, face, 0.046, 0.042, 0.03);
    s.cut([0, 1.0, -0.12], [0, 1.36, -0.105], 0.01, 0.035);
    for (const e of [-1, 1]) {
      const stiff = e > 0, knee = stiff ? [0.085, 0.5, 0.01] : [-0.115, 0.5, 0.1], ankle = stiff ? [0.075, 0.09, -0.02] : [-0.13, 0.09, 0.03];
      s.limb([e * 0.085, 0.88, 0], knee, 0.092, 0.058, 0.03); s.limb(knee, ankle, 0.055, 0.034, 0.02); s.ball(mix(knee, ankle, 0.3).map((v, k) => v - (k === 2 ? 0.02 : 0)), [0.052, 0.09, 0.055], 0.025);
      s.limb(off(ankle, 0, -0.045, -0.02), off(ankle, e * 0.025, -0.06, 0.13), 0.034, 0.024, 0.02);
      const [elbow, hand] = arms[(e + 1) / 2], shoulder = [e * 0.175, stiff ? 1.38 : 1.4, 0];
      s.ball(shoulder, [0.06, 0.06, 0.06], 0.03); s.limb(shoulder, elbow, 0.052, 0.041, 0.025); s.limb(elbow, hand, 0.041, 0.027, 0.015);
      s.ball(mix(elbow, hand, 1.14), [0.03, 0.042, 0.026], 0.015); s.limb(mix(elbow, hand, 1.15), mix(elbow, hand, 1.4), 0.024, 0.015, 0.01);
    }
    if (skirt) { // a cloth held at the hips, falling in folds
      for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283, b = a + 0.12, w = i % 2 ? 0.018 : 0; s.limb([0.02 + Math.sin(a) * 0.14, 0.97, Math.cos(a) * 0.105], [Math.sin(b) * (0.17 + w), 0.2 + 0.05 * Math.sin(a), 0.02 + Math.cos(b) * (0.14 + w)], 0.03, 0.026, 0.03); }
      s.limb([0, 0.9, 0], [0, 0.24, 0.02], 0.12, 0.14, 0.03);
    } else { // a cloth over one shoulder
      s.chain([[0.17, 1.43, 0.05, 0.03], [0.05, 1.25, 0.115, 0.03], [-0.09, 1.02, 0.1, 0.034], [-0.13, 0.86, 0.02, 0.03]], 0.02);
      for (let i = 0; i < 9; i++) { const u = (i / 8 - 0.5) * 0.3; s.limb([0.02 + u * 0.9, 0.98, 0.1 - u * u * 2], [0.02 + u * 1.05, 0.72 + 0.03 * (i % 2), 0.115 - u * u * 1.6], 0.022, 0.018, 0.022); s.limb([0.02 + u * 0.9, 0.98, -0.095 + u * u * 2], [0.02 + u * 1.05, 0.72, -0.12 + u * u * 1.6], 0.022, 0.018, 0.022); }
      s.limb([-0.15, 0.95, 0], [-0.17, 0.74, 0.02], 0.03, 0.022, 0.025); s.limb([0.17, 0.95, 0], [0.18, 0.74, 0.02], 0.03, 0.022, 0.025);
    }
  });
  const head = sculpt(THREE, 0.0065, (s) => {
    const [x, y, z] = face, at = (a, b, c) => [x + a, y + b, z + c];
    s.ball(at(0, 0.025, -0.012), [0.072, 0.09, 0.085], 0.02); s.ball(at(0, -0.035, 0.022), [0.05, 0.056, 0.052], 0.028);
    s.limb(at(0, 0.024, 0.072), at(0, -0.01, 0.09), 0.009, 0.012, 0.009); s.ball(at(0, -0.036, 0.072), [0.02, 0.009, 0.009], 0.006); s.ball(at(0, -0.066, 0.06), [0.018, 0.014, 0.014], 0.012);
    for (const e of [-1, 1]) { s.ball(at(e * 0.027, 0.016, 0.066), [0.017, 0.01, 0.011], 0.009, 0, true); s.limb(at(e * 0.013, 0.034, 0.074), at(e * 0.048, 0.031, 0.056), 0.007, 0.006, 0.009); s.ball(at(e * 0.073, 0, 0), [0.011, 0.025, 0.018], 0.007); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 1.05; s.ball(at(Math.cos(a) * q * 0.07, 0.04 + 0.078 * Math.sqrt(Math.max(0, 1.12 - q * q)), Math.sin(a) * q * 0.078 - 0.026), [0.024, 0.02, 0.024], 0.011); }
    if (hair === 'bun') { s.ball(at(0, 0.03, -0.1), [0.045, 0.045, 0.04], 0.012); s.ball(at(0, 0.0, -0.06), [0.06, 0.05, 0.04], 0.02); }
  });
  return Object.assign([[body, 0.75], [head, 0.25]], { lods: [1800, 260] });
}
export const youth = (THREE) => standing(THREE, { hair: 'short', look: -0.012, arms: [[[-0.3, 1.17, -0.03], [-0.2, 0.97, 0.06]], [[0.29, 1.15, 0.04], [0.14, 1.27, 0.17]]] }); // one hand on his hip, the other at his chest
export const bather = (THREE) => standing(THREE, { hair: 'bun', skirt: true, look: 0.012, arms: [[[-0.27, 1.13, 0.04], [-0.12, 0.98, 0.14]], [[0.31, 1.5, 0.06], [0.13, 1.6, 0.05]]] }); // holds the cloth, and lifts her hair
export { johanna, lion, swan } from './johanna.mjs';
export { dreamerCurled, dreamerSky, dreamerKneeling } from './dreamers.mjs';
export { donor } from './donor.mjs';
export { stairLionNorth, stairLionSouth } from './stair-lions.mjs';
