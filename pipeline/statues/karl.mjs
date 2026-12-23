import { sculpt } from './sculpt.mjs';

// Karl IX on horseback, "Kopparmärra" (John Börjeson, 1904), after photos: the horse walks with its right foreleg raised, its
// head drawn in under a steel mask with a spike; the king in armour, helmet with a crown, reins in the left hand, a baton in
// the right, sword at his left side. The horse is 2.3 units to its ears, hooves at y = 0, facing +z (its right is at -x).
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const TAU = Math.PI * 2;

/** Tips a finished skin forward about a point and makes it `k` times as large; returns where a point of it ends up. */
const pose = (g, at, pitch, k) => {
  const c = Math.cos(pitch), s = Math.sin(pitch), { distance } = g.userData, P = g.attributes.position.array, N = g.attributes.normal.array;
  const go = ([x, y, z]) => { const v = y - at[1], w = z - at[2]; return [x * k, at[1] + k * (v * c - w * s), at[2] + k * (v * s + w * c)]; };
  for (let i = 0; i < P.length; i += 3) { P.set(go([P[i], P[i + 1], P[i + 2]]), i); N.set([N[i], N[i + 1] * c - N[i + 2] * s, N[i + 1] * s + N[i + 2] * c], i); }
  g.userData.distance = (x, y, z) => { const v = (y - at[1]) / k, w = (z - at[2]) / k; return k * distance(x / k, at[1] + v * c + w * s, at[2] - v * s + w * c); };
  return go;
};

export function karl(THREE) {
  const horse = sculpt(THREE, 0.0125, (s) => {
    s.chain([[0, 1.17, -0.52, 0.275], [0, 1.12, -0.15, 0.3], [0, 1.13, 0.25, 0.295], [0, 1.17, 0.46, 0.25]], 0.06);
    s.limb([0, 1.38, 0.32], [0, 1.4, -0.05], 0.09, 0.07, 0.08); // withers
    for (const e of [-1, 1]) {
      s.ball([e * 0.135, 1.22, -0.62], [0.175, 0.25, 0.27], 0.05); // haunch
      s.ball([e * 0.17, 1.14, 0.38], [0.125, 0.25, 0.17], 0.05, -e * 0.12); // shoulder
      s.ball([e * 0.11, 1.05, 0.6], [0.125, 0.15, 0.125], 0.035); // breast
      s.limb([e * 0.2, 1.3, 0.3], [e * 0.21, 1.0, 0.46], 0.05, 0.05, 0.04);
      s.cut([e * 0.3, 1.32, 0.16], [e * 0.31, 0.98, 0.25], 0.012, 0.035); // behind the shoulder
      s.cut([e * 0.3, 1.2, -0.38], [e * 0.3, 0.98, -0.3], 0.016, 0.05); // the flank
    }
    s.cut([0, 1.2, 0.74], [0, 0.93, 0.7], 0.014, 0.035);
    s.cut([0, 1.55, -0.62], [0, 1.32, -0.92], 0.012, 0.05);
    // Neck: high and arched, thick at the crest
    s.chain([[0, 1.24, 0.46, 0.25], [0, 1.48, 0.6, 0.22], [0, 1.72, 0.66, 0.182], [0, 1.92, 0.71, 0.15], [0, 2.03, 0.8, 0.12]], 0.05);
    s.chain([[0, 1.46, 0.33, 0.1], [0, 1.74, 0.46, 0.095], [0, 1.98, 0.57, 0.085], [0, 2.11, 0.71, 0.07]], 0.05);
    for (const e of [-1, 1]) s.chain([[e * 0.09, 1.9, 0.87, 0.03], [e * 0.13, 1.65, 0.8, 0.04], [e * 0.14, 1.4, 0.72, 0.045]], 0.04);
    // Standing foreleg (left), raised foreleg (right)
    const shoe = (a, b) => { s.limb(a, b, 0.052, 0.072, 0.012); };
    s.chain([[0.15, 1.02, 0.42, 0.125], [0.15, 0.82, 0.44, 0.095], [0.148, 0.56, 0.47, 0.058]], 0.035);
    s.ball([0.148, 0.53, 0.482], [0.062, 0.075, 0.062], 0.02);
    s.chain([[0.148, 0.47, 0.47, 0.047], [0.146, 0.3, 0.465, 0.04], [0.145, 0.18, 0.465, 0.043]], 0.02);
    s.limb([0.146, 0.46, 0.435], [0.145, 0.2, 0.43], 0.022, 0.022, 0.012);
    s.ball([0.145, 0.165, 0.462], [0.052, 0.052, 0.056], 0.015); s.limb([0.145, 0.15, 0.47], [0.145, 0.08, 0.51], 0.042, 0.044, 0.015); shoe([0.145, 0.075, 0.515], [0.145, 0.015, 0.54]);
    s.chain([[-0.15, 1.04, 0.5, 0.13], [-0.155, 0.98, 0.74, 0.092], [-0.155, 0.93, 0.98, 0.06]], 0.035);
    s.ball([-0.155, 0.915, 1.02], [0.06, 0.068, 0.066], 0.02);
    s.chain([[-0.155, 0.87, 1.005, 0.047], [-0.155, 0.71, 0.93, 0.04], [-0.155, 0.6, 0.875, 0.043]], 0.02);
    s.limb([-0.155, 0.84, 0.965], [-0.155, 0.62, 0.845], 0.022, 0.022, 0.012);
    s.ball([-0.155, 0.585, 0.865], [0.052, 0.054, 0.054], 0.015); s.limb([-0.155, 0.57, 0.85], [-0.155, 0.53, 0.775], 0.041, 0.043, 0.015); shoe([-0.155, 0.53, 0.765], [-0.155, 0.475, 0.72]);
    // Hind legs: the left one steps under the belly, the right one pushes off
    for (const [e, stifle, hock, fetlock, toe] of [[1, [0.2, 0.9, -0.42], [0.155, 0.53, -0.74], [0.155, 0.17, -0.62], [0.155, 0.015, -0.53]], [-1, [-0.2, 0.9, -0.52], [-0.155, 0.5, -0.99], [-0.155, 0.17, -0.94], [-0.155, 0.015, -0.86]]]) {
      s.limb([e * 0.15, 1.18, -0.6], stifle, 0.2, 0.135, 0.05);
      s.limb([e * 0.15, 1.12, -0.74], mix(stifle, hock, 0.45), 0.15, 0.085, 0.05); // the back of the thigh
      s.limb(stifle, hock, 0.125, 0.056, 0.04);
      s.limb(mix(stifle, hock, 0.45).map((v, i) => v - (i === 2 ? 0.05 : 0)), [hock[0], hock[1] + 0.05, hock[2] - 0.045], 0.045, 0.028, 0.02); // tendon above the hock
      s.ball([hock[0], hock[1], hock[2] - 0.005], [0.056, 0.078, 0.066], 0.02);
      s.limb(hock, fetlock, 0.05, 0.043, 0.02); s.ball(fetlock, [0.054, 0.054, 0.058], 0.015);
      s.limb(fetlock, [toe[0], 0.08, toe[2] - 0.025], 0.043, 0.045, 0.015); shoe([toe[0], 0.075, toe[2] - 0.02], toe);
      s.cut([e * 0.27, 1.0, -0.72], [e * 0.2, 0.72, -0.72 + (hock[2] + 0.74) * 0.5], 0.01, 0.04);
    }
    s.cut([0, -3, -1.6], [0, -3, 1.6], 3, 0.006); s.ball([-0.155, 0.13, 0.44], [0.19, 0.4, 0.4], 0.006, 0, true); // flat soles
    // Tail: set high, bound short, in heavy curls
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, q = i ? 0.062 : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, n = 9, w = 1 + (i % 3) * 0.12;
      s.chain(Array.from({ length: n }, (_, k) => { const t = k / (n - 1), c = Math.sin(t * 9 + i * 1.7) * 0.034 * t; return [x * w * (0.4 + t) + c, 1.41 - 0.02 * Math.sin(t * 3) - 0.5 * t ** 1.35, -0.86 - 0.2 * Math.sin(Math.min(1, t * 1.7) * 1.5) + z * w * (0.4 + t) + c, 0.058 * (1 - 0.5 * t) + 0.004]; }), 0.012);
    }
  });
  const skin = horse.userData.distance;
  /** From a point outside towards one inside: where the skin is met, `up` above it. */
  const on = (from, to, up = 0) => { for (let t = 0; t <= 1; t += 0.004) { const p = mix(from, to, t); if (skin(...p) < up) return p; } return to; };

  const head = sculpt(THREE, 0.0075, (s) => {
    s.chain([[0, 2.03, 0.86, 0.098], [0, 1.95, 0.95, 0.095], [0, 1.8, 1.06, 0.07], [0, 1.68, 1.14, 0.06]], 0.03);
    s.limb([0, 2.06, 0.93], [0, 1.74, 1.155], 0.06, 0.045, 0.03); // the flat front of the face
    for (const e of [-1, 1]) {
      s.ball([e * 0.055, 1.9, 0.92], [0.045, 0.105, 0.09], 0.025); // cheek
      s.ball([e * 0.03, 1.665, 1.165], [0.036, 0.045, 0.045], 0.018); s.cut([e * 0.058, 1.675, 1.185], [e * 0.045, 1.69, 1.2], 0.015, 0.012); // nostril
      s.limb([e * 0.05, 2.1, 0.87], [e * 0.062, 2.17, 0.872], 0.032, 0.039, 0.015); s.limb([e * 0.062, 2.17, 0.872], [e * 0.056, 2.275, 0.9], 0.039, 0.009, 0.015); s.cut([e * 0.066, 2.14, 0.915], [e * 0.06, 2.24, 0.925], 0.017, 0.012); // ears
      // The mask: a plate with a studded edge, a ring round each eye
      s.ball([e * 0.05, 1.98, 0.985], [0.052, 0.105, 0.07], 0.012);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU, at = (q) => [e * (0.094 - 0.012 * Math.sin(q)), 1.995 + 0.034 * Math.cos(q), 0.995 + 0.036 * Math.sin(q)]; s.limb(at(a), at(b), 0.011, 0.011, 0.005); }
      s.cut([e * 0.12, 1.995, 0.995], [e * 0.095, 1.995, 0.995], 0.02, 0.006); s.ball([e * 0.088, 1.995, 0.995], [0.014, 0.016, 0.016], 0.003);
      const rim = [[0.075, 2.06, 0.9], [0.099, 1.96, 0.9], [0.099, 1.87, 0.945], [0.078, 1.8, 1.04], [0.056, 1.76, 1.115]];
      s.chain(rim.map(([x, y, z]) => [e * x, y, z, 0.012]), 0.006);
      for (let i = 0; i < 4; i++) for (const t of [0.2, 0.6]) { const p = mix(rim[i], rim[i + 1], t); s.ball([e * (p[0] + 0.012), p[1], p[2]], [0.007, 0.007, 0.007], 0.002); }
      s.chain([[e * 0.068, 1.68, 1.07, 0.01], [e * 0.085, 1.6, 1.09, 0.012], [e * 0.08, 1.53, 1.06, 0.011]], 0.006); // bit
      s.ball([e * 0.082, 1.68, 1.075], [0.012, 0.026, 0.026], 0.004);
    }
    s.cut([0.06, 1.625, 1.165], [-0.06, 1.625, 1.165], 0.007, 0.012); // mouth
    s.ball([0, 1.605, 1.13], [0.042, 0.032, 0.045], 0.015);
    s.limb([0, 2.02, 1.03], [0, 2.06, 1.22], 0.02, 0.004, 0.012); s.ball([0, 2.015, 1.02], [0.04, 0.045, 0.02], 0.008); // the spike
    s.limb([0, 2.04, 0.99], [0, 1.74, 1.19], 0.013, 0.01, 0.01);
    s.limb([0.1, 2.02, 0.86], [-0.1, 2.02, 0.86], 0.016, 0.016, 0.02);
  });

  const nod = pose(head, [0, 2.04, 0.84], 0.3, 1.1);

  const tack = sculpt(THREE, 0.0085, (s) => {
    const strap = (pts, r) => s.chain(pts.map((p) => [...p, r]), 0.008);
    // The mane: cut into tufts that fall to both sides
    for (let i = 0; i < 17; i++) {
      const t = i / 16, a = t * 3, k = Math.min(2, Math.floor(a)), P = [[0, 1.52, 0.25], [0, 1.82, 0.4], [0, 2.06, 0.53], [0, 2.19, 0.74]], [, y, z] = mix(P[k], P[k + 1], a - k);
      for (const e of [-1, 1]) s.chain([[e * 0.01, y - 0.005, z + 0.02, 0.026], [e * 0.045, y + 0.012, z + 0.012, 0.027], [e * 0.085, y - 0.035, z + 0.03, 0.02], [e * 0.105, y - 0.085, z + 0.075, 0.008]], 0.01);
    }
    // Band round the neck, breast strap with hanging tabs, straps over the rump
    const ring = (c, z, lean, up, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return on([Math.sin(a) * 0.42, c + Math.cos(a) * 0.42, z + lean * Math.cos(a) * 0.42], [0, c, z], up); });
    for (const o of [-0.022, 0, 0.022]) strap(ring(1.55 + o, 0.6 + o * 0.5, -0.75, 0.006, 0, TAU, 26), 0.013);
    const level = (y0, y1, r, up) => Array.from({ length: 21 }, (_, i) => { const a = (i / 20 - 0.5) * 3.5, y = y0 + (y1 - y0) * Math.abs(i / 10 - 1) ** 1.4; return on([Math.sin(a) * r, y, 0.36 + Math.cos(a) * r], [0, y, 0.36], up); });
    for (const o of [-0.026, 0, 0.026]) strap(level(1.13 + o, 1.36 + o, 0.46, 0.008), 0.014);
    level(1.13, 1.36, 0.46, 0.012).forEach((p, i) => { if (i % 3 === 1) for (const w of [-0.02, 0.02]) { const q = on([p[0] * 1.15 + w, p[1] - 0.12, 0.36 + (p[2] - 0.36) * 1.15], [0, p[1] - 0.12, 0.36], 0.01); s.limb([p[0] + w, p[1], p[2]], q, 0.015, 0.015, 0.008); } });
    for (const z of [-0.5, -0.68]) { const r = ring(1.2, z, 0, 0.007, -1.25, 1.25, 16); for (const o of [-0.02, 0.02]) strap(r.map((p) => [p[0], p[1], p[2] + o]), 0.014); for (const i of [0, 3, 13, 16]) { const p = r[i]; s.limb(p, on([p[0] * 2, p[1] - 0.11, z], [0, p[1] - 0.11, z], 0.01), 0.02, 0.022, 0.008); } }
    for (const x of [-0.05, 0.05]) strap(Array.from({ length: 9 }, (_, i) => on([x, 2, -0.3 - i * 0.065], [x, 1, -0.3 - i * 0.065], 0.006)), 0.013);
    // Saddle cloth with a scalloped edge, saddle with a high front and back
    for (const e of [-1, 1]) for (let i = 0; i <= 14; i++) {
      const z = 0.23 - i * 0.043, low = 1.02 + 0.03 * Math.abs(Math.sin(i * 1.05)) + 0.0025 * (i - 7) ** 2 * 0.6;
      s.chain(Array.from({ length: 6 }, (_, k) => { const y = 1.4 + (low - 1.4) * (k / 5), p = on([e * 0.7, y, z], [0, y, z], 0.004); return [...p, 0.027]; }), 0.012);
      const p = on([e * 0.7, low, z], [0, low, z], 0.012); s.ball(p, [0.018, 0.026, 0.024], 0.004);
    }
    const arch = (z, y, w, h, r) => strap(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 3.1; return [Math.sin(a) * w, y + Math.cos(a) * h, z + (z > 0 ? 0.04 : -0.04) * Math.cos(a)]; }), r);
    for (let k = 0; k < 3; k++) { arch(0.23 + k * 0.012, 1.24, 0.29 - k * 0.012, 0.37 - k * 0.02, 0.03); arch(-0.25 - k * 0.012, 1.24, 0.27 - k * 0.012, 0.31 - k * 0.02, 0.03); }
    s.ball([0, 1.42, -0.02], [0.2, 0.09, 0.27], 0.03);
  });

  const king = sculpt(THREE, 0.0085, (s) => {
    s.ball([0, 1.55, -0.03], [0.165, 0.11, 0.125], 0.03);
    s.limb([0, 1.62, -0.03], [0, 1.72, -0.03], 0.135, 0.15, 0.03);
    s.ball([0, 1.84, -0.035], [0.2, 0.21, 0.155], 0.03); s.ball([0, 1.76, 0.055], [0.12, 0.16, 0.105], 0.04); // breastplate with a ridge
    s.limb([0, 1.93, 0.13], [0, 1.64, 0.16], 0.01, 0.01, 0.02);
    for (const y of [1.625, 1.645]) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU, at = (q) => [Math.sin(q) * 0.162, y, -0.03 + Math.cos(q) * 0.155]; s.limb(at(a), at(b), 0.012, 0.012, 0.005); } // belt
    for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) { // folds of cloth at the neck
      const at = (q) => [Math.sin(q) * (0.1 + r * 0.04), 2.055 - r * 0.03 - 0.05 * Math.max(0, Math.cos(q)) * r, -0.03 + Math.cos(q) * (0.085 + r * 0.03)]; s.limb(at((i / 18) * TAU), at(((i + 1) / 18) * TAU), 0.024, 0.024, 0.012);
    }
    s.limb([0, 2.0, -0.03], [0, 2.12, -0.015], 0.085, 0.075, 0.02);
    for (const e of [-1, 1]) {
      // Shoulder plates, one over the other
      s.ball([e * 0.215, 1.975, -0.035], [0.118, 0.1, 0.122], 0.012, e * 0.3);
      const elbow = e > 0 ? [0.31, 1.7, -0.08] : [-0.33, 1.71, -0.05], hand = e > 0 ? [0.09, 1.61, 0.24] : [-0.36, 1.49, 0.17], top = [e * 0.225, 1.95, -0.035];
      s.limb(top, elbow, 0.086, 0.066, 0.015);
      for (let k = 0; k < 5; k++) { const p = mix(top, elbow, 0.12 + k * 0.13); for (let i = 0; i < 12; i++) { const at = (q) => [p[0] + Math.cos(q) * (0.1 - k * 0.005), p[1] + e * Math.cos(q) * 0.028, p[2] + Math.sin(q) * (0.102 - k * 0.005)]; s.limb(at((i / 12) * TAU), at(((i + 1) / 12) * TAU), 0.013, 0.013, 0.006); } }
      s.ball(elbow, [0.066, 0.066, 0.066], 0.01); s.ball([elbow[0] + e * 0.035, elbow[1], elbow[2] - 0.01], [0.03, 0.05, 0.05], 0.006);
      s.limb(elbow, mix(elbow, hand, 0.85), 0.06, 0.046, 0.015); s.limb(mix(elbow, hand, 0.52), mix(elbow, hand, 0.82), 0.072, 0.053, 0.006); // gauntlet
      s.ball(hand, [0.044, 0.045, 0.05], 0.012); for (let i = 0; i < 4; i++) s.limb([hand[0] - e * 0.02, hand[1] + 0.03 - i * 0.02, hand[2] + 0.035], [hand[0] + e * 0.025, hand[1] + 0.028 - i * 0.02, hand[2] + 0.035], 0.013, 0.012, 0.004);
      // Skirt of plates, breeches, leg armour, boot in the stirrup
      const hip = [e * 0.13, 1.52, 0.0], knee = [e * 0.355, 1.24, 0.17], ankle = [e * 0.375, 0.86, 0.09], toe = [e * 0.395, 0.835, 0.27];
      s.limb(hip, knee, 0.125, 0.084, 0.02);
      for (let k = 0; k < 5; k++) { const p = mix(hip, knee, 0.14 + k * 0.12), w = 0.125 - k * 0.006; s.limb([p[0] - e * 0.035, p[1] + 0.045, p[2] + w * 0.75], [p[0] + e * 0.085, p[1] + 0.045, p[2] - w * 0.5], 0.034, 0.034, 0.006); }
      s.ball([knee[0], knee[1], knee[2] + 0.02], [0.066, 0.078, 0.066], 0.01); s.ball([knee[0] + e * 0.05, knee[1], knee[2]], [0.022, 0.05, 0.05], 0.006);
      for (const o of [-0.06, 0.06]) s.limb([knee[0] - 0.045, knee[1] + o, knee[2] + 0.045], [knee[0] + 0.045, knee[1] + o, knee[2] + 0.045], 0.022, 0.022, 0.006);
      s.limb(knee, ankle, 0.072, 0.05, 0.015); s.ball([mix(knee, ankle, 0.32)[0], mix(knee, ankle, 0.32)[1], 0.11], [0.066, 0.12, 0.072], 0.02);
      s.limb([ankle[0], ankle[1] - 0.02, ankle[2] - 0.03], toe, 0.043, 0.036, 0.015); for (let k = 0; k < 4; k++) { const p = mix(ankle, toe, 0.25 + k * 0.2); s.limb([p[0] - 0.035, p[1] + 0.018, p[2]], [p[0] + 0.035, p[1] + 0.018, p[2]], 0.02, 0.02, 0.004); }
      s.limb([ankle[0], 0.85, 0.045], [ankle[0], 0.875, -0.07], 0.011, 0.009, 0.006); s.ball([ankle[0], 0.88, -0.085], [0.008, 0.026, 0.026], 0.002); // spur
      s.limb([toe[0] - 0.05, 0.79, 0.21], [toe[0] + 0.05, 0.79, 0.21], 0.014, 0.014, 0.004); for (const x of [-0.055, 0.055]) s.limb([toe[0] + x, 0.79, 0.21], [toe[0], 0.95, 0.19], 0.01, 0.01, 0.004); s.limb([toe[0], 0.95, 0.19], [e * 0.31, 1.32, 0.12], 0.013, 0.013, 0.004);
    }
    // The baton; the sword at his left side, its scabbard slanting back
    s.limb([-0.35, 1.44, 0.0], [-0.385, 1.56, 0.52], 0.021, 0.021, 0.004); s.ball([-0.385, 1.56, 0.52], [0.03, 0.03, 0.026], 0.004);
    s.limb([0.285, 1.66, 0.1], [0.3, 1.52, 0.03], 0.015, 0.016, 0.004); s.ball([0.284, 1.675, 0.108], [0.026, 0.026, 0.026], 0.004); s.limb([0.3, 1.53, 0.12], [0.3, 1.49, -0.05], 0.012, 0.012, 0.004); s.limb([0.3, 1.52, 0.03], [0.4, 0.76, -0.42], 0.021, 0.013, 0.004);
    // Reins: from the hand to the bit on both sides of the neck
    for (const e of [-1, 1]) s.chain([[0.09, 1.61, 0.26, 0.011], [0.09 + e * 0.12, 1.63, 0.5, 0.011], [e * 0.205, 1.63, 0.7, 0.011], [e * 0.15, 1.6, 0.86, 0.011], [...nod([e * 0.085, 1.6, 1.09]), 0.011]], 0.004);
  });

  const face = sculpt(THREE, 0.005, (s) => {
    const y = 2.17, z = -0.005;
    s.ball([0, y, z], [0.078, 0.105, 0.092], 0.02); s.ball([0, y - 0.075, z + 0.045], [0.05, 0.045, 0.045], 0.02);
    s.limb([0, y + 0.025, z + 0.088], [0, y - 0.025, z + 0.115], 0.011, 0.016, 0.01); // nose
    for (const e of [-1, 1]) {
      s.limb([e * 0.012, y + 0.032, z + 0.092], [e * 0.055, y + 0.03, z + 0.07], 0.011, 0.01, 0.008); s.cut([e * 0.022, y + 0.01, z + 0.094], [e * 0.042, y + 0.009, z + 0.084], 0.009, 0.008); s.ball([e * 0.032, y + 0.008, z + 0.078], [0.011, 0.009, 0.011], 0.002);
      s.ball([e * 0.042, y - 0.022, z + 0.068], [0.025, 0.022, 0.02], 0.015);
      s.chain([[e * 0.006, y - 0.042, z + 0.1, 0.012], [e * 0.034, y - 0.05, z + 0.092, 0.013], [e * 0.064, y - 0.04, z + 0.072, 0.006]], 0.005); // moustache
      for (const b of [-0.03, 0, 0.03]) s.chain([[e * 0.078, y + 0.045, z + 0.005 + b, 0.024], [e * 0.085, y - 0.02, z + 0.005 + b, 0.022], [e * 0.066, y - 0.09, z + 0.025 + b * 0.7, 0.015]], 0.01); // cheek piece
    }
    for (let i = -2; i <= 2; i++) s.chain([[i * 0.015, y - 0.068, z + 0.088 - 0.004 * i * i, 0.012], [i * 0.013, y - 0.1, z + 0.103 - 0.005 * i * i, 0.012], [i * 0.004 + 0.003, y - 0.142 + 0.006 * i * i, z + 0.104, 0.006]], 0.005); // beard
    // Helmet: round skull with a low comb, a peak, a neck guard, and the crown round it
    s.ball([0, y + 0.075, z - 0.008], [0.103, 0.105, 0.12], 0.008);
    s.chain(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 2.6 - 1.3; return [0, y + 0.08 + Math.cos(a) * 0.112, z - 0.008 - Math.sin(a) * 0.126, 0.013]; }), 0.006);
    for (let i = 0; i < 9; i++) { const u = i / 4 - 1; s.limb([u * 0.09, y + 0.062, z + 0.095 - 0.05 * u * u], [u * 0.085, y + 0.05, z + 0.16 - 0.07 * u * u], 0.012, 0.007, 0.006); s.limb([u * 0.09, y - 0.01, z - 0.1 + 0.05 * u * u], [u * 0.105, y - 0.07, z - 0.15 + 0.06 * u * u], 0.018, 0.01, 0.01); }
    for (let i = 0; i < 24; i++) {
      const at = (q, h, w = 0) => [Math.sin(q) * (0.108 + w), h, z - 0.008 + Math.cos(q) * (0.124 + w)], a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU;
      for (const h of [y + 0.075, y + 0.098]) s.limb(at(a, h), at(b, h), 0.01, 0.01, 0.004);
      if (i % 3 === 0) { s.limb(at(a, y + 0.1, 0.004), at(a, y + 0.142, 0.008), 0.014, 0.008, 0.004); s.ball(at(a, y + 0.15, 0.008), [0.012, 0.012, 0.012], 0.002); } else s.ball(at(a, y + 0.115, 0.004), [0.009, 0.009, 0.009], 0.002);
    }
  });
  pose(face, [0, 2.12, 0], 0, 1.14); // helmets are large
  return Object.assign([[horse, 0.3], [head, 0.14], [tack, 0.23], [king, 0.23], [face, 0.1]], { lods: [22000, 3000] });
}

/** A lion's mask under a plume of feathers, facing +z, about one unit high: it stands on each corner of the plinth. */
export function mask(THREE) {
  const g = sculpt(THREE, 0.017, (s) => {
    s.ball([0, 0.3, 0], [0.24, 0.28, 0.17], 0.04); s.ball([0, 0.2, 0.14], [0.13, 0.11, 0.1], 0.04); s.limb([0, 0.4, 0.14], [0, 0.26, 0.24], 0.045, 0.06, 0.03);
    for (const e of [-1, 1]) {
      s.limb([e * 0.03, 0.42, 0.17], [e * 0.16, 0.44, 0.12], 0.04, 0.035, 0.02); s.cut([e * 0.09, 0.36, 0.2], [e * 0.11, 0.36, 0.16], 0.032, 0.02); s.ball([e * 0.13, 0.26, 0.12], [0.07, 0.07, 0.06], 0.03);
      s.chain([[e * 0.03, 0.21, 0.24, 0.03], [e * 0.12, 0.15, 0.2, 0.03], [e * 0.17, 0.05, 0.14, 0.02]], 0.015);
      for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.5; s.chain([[e * Math.sin(a) * 0.2, 0.3 + Math.cos(a) * 0.24, 0.05, 0.05], [e * Math.sin(a) * 0.32, 0.29 + Math.cos(a) * 0.32, 0.06, 0.045], [e * Math.sin(a + 0.25) * 0.38, 0.27 + Math.cos(a + 0.25) * 0.36, 0.11, 0.02]], 0.02); }
    }
    s.cut([-0.08, 0.11, 0.24], [0.08, 0.11, 0.24], 0.04, 0.02);
    for (const x of [-0.27, 0, 0.27]) { // three feathers that curl over
      s.chain([[x * 0.4, 0.5, -0.04, 0.06], [x * 0.9, 0.76, -0.07, 0.085], [x * 1.05, 0.92, 0.0, 0.1], [x * 1.1, 0.93, 0.12, 0.085], [x * 1.08, 0.83, 0.19, 0.05]], 0.02);
      for (const o of [-0.045, 0, 0.045]) for (const [a, b] of [[[0.6, 0.05], [0.93, 0.05]], [[0.99, 0.02], [1.0, 0.16]], [[0.98, 0.18], [0.82, 0.26]]]) s.cut([x * 1.05 + o, ...a], [x * 1.08 + o, ...b], 0.01, 0.012);
    }
  });
  return Object.assign([[g, 1]], { lods: [1500, 200] });
}
