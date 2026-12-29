import { sculpt } from './sculpt.mjs';

// Life-size bronzes for Fisktorget by Feskekörka: a man who mends a net, a woman with a basket who has come to buy, a man with an oar and two cod on a string, and
// the cat that waits. The real group there (Svenrobert Lundquist, 2003) is under copyright, so these are figures of our own: other people, other poses, with the
// same subject and size and the same broad, rough modelling. In metres, feet at y = 0, facing +z (their right hand at -x).

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const LODS = { lods: [5200, 520] };

/** A trouser leg over a boot. */
export function leg(s, hip, knee, ankle, toe, wide = 1) {
  s.limb(hip, knee, 0.108 * wide, 0.082 * wide, 0.03); s.limb(knee, ankle, 0.082 * wide, 0.076 * wide, 0.02);
  for (const [t, e] of [[0.08, 1], [0.4, -1], [0.66, 1], [0.86, -1]]) { const [x, y, z] = mix(knee, ankle, t); s.chain([[x - 0.06 * e, y + 0.045, z + 0.035, 0.01], [x, y, z + 0.068 * wide, 0.018], [x + 0.055 * e, y - 0.04, z + 0.035, 0.01]], 0.02); }
  const sole = mix(ankle, toe, 0.62); sole[1] = 0.052;
  s.limb([ankle[0], 0.06, ankle[2] - 0.03], sole, 0.054, 0.06, 0.02); s.limb(sole, [toe[0], 0.045, toe[2]], 0.058, 0.044, 0.02);
}
/** A sleeve with its creases. e: -1 his right, 1 his left. */
export function sleeve(s, e, shoulder, elbow, wrist, r = 0.074) {
  s.limb(shoulder, shoulder, r * 1.08, r * 1.08, 0.045); s.limb(shoulder, elbow, r, r * 0.88, 0.03); s.limb(elbow, wrist, r * 0.88, r * 0.7, 0.02);
  for (const [a, b, l] of [[shoulder, elbow, [0.45, 0.68, 0.88]], [elbow, wrist, [0.15, 0.4, 0.66]]]) for (const t of l) { const [x, y, z] = mix(a, b, t); s.chain([[x - 0.05 * e, y - 0.02, z + 0.035, 0.009], [x, y + 0.01, z + r * 0.78, 0.015], [x + 0.05 * e, y + 0.045, z + 0.03, 0.009]], 0.018); }
  s.limb(mix(elbow, wrist, 0.86), mix(elbow, wrist, 1.02), r * 0.84, r * 0.86, 0.006); // cuff
}
/** palm: its middle; along: to the fingers; side: to the little finger's side away from the thumb; down: out of the palm. curl 0 flat to 1 a fist. */
export function hand(s, palm, along, side, down, curl) {
  const at = (u, v, w) => palm.map((q, i) => q + along[i] * u + side[i] * v + down[i] * w);
  s.limb(at(-0.085, 0, 0), at(-0.03, 0, 0), 0.031, 0.03, 0.015);
  s.limb(at(-0.01, -0.022, 0), at(0.035, -0.024, 0), 0.021, 0.019, 0.015); s.limb(at(-0.01, 0.022, 0), at(0.035, 0.024, 0), 0.021, 0.019, 0.015);
  for (let i = 0; i < 4; i++) {
    const v = -0.034 + i * 0.0225, l = [0.95, 1.05, 1, 0.82][i], a = 0.25 + curl * 1.15, b = a + 0.25 + curl * 1.4;
    const p1 = [0.042 + 0.034 * l * Math.cos(a), 0.034 * l * Math.sin(a)], p2 = [p1[0] + 0.036 * l * Math.cos(b), p1[1] + 0.036 * l * Math.sin(b)];
    s.chain([[...at(0.04, v, 0), 0.0145], [...at(p1[0], v, p1[1]), 0.013], [...at(p2[0], v, p2[1]), 0.0105]], 0.004);
  }
  s.chain([[...at(-0.02, -0.03, 0.008), 0.018], [...at(0.02, -0.05, 0.022 + 0.012 * curl), 0.0145], [...at(0.045, -0.044 + 0.02 * curl, 0.03 + 0.024 * curl), 0.011]], 0.007);
}
/** Maps points of an upright head round [0, 0, 0] (between the ears; +z is where it looks) to its place: nod down, tilt to its left, turn to its left. */
export const pose = (c, nod, tilt, turn) => {
  const [cn, sn, cr, sr, ct, st] = [Math.cos(nod), Math.sin(nod), Math.cos(tilt), Math.sin(tilt), Math.cos(turn), Math.sin(turn)];
  return ([x, y, z, ...r]) => { const y1 = y * cn - z * sn, z1 = y * sn + z * cn, x2 = x * cr - y1 * sr, y2 = x * sr + y1 * cr; return [c[0] + x2 * ct + z1 * st, c[1] + y2, c[2] + z1 * ct - x2 * st, ...r]; };
};
/** A broad, plain face. Returns the tools for what is on the head: [limb, chain, ball]. */
export function face(s, T, { old = 0, narrow = 1 }) {
  const limb = (a, b, r, q = r, m = 0.01, carve) => s.limb(T(a), T(b), r, q, m, carve), chain = (l, m) => s.chain(l.map(T), m), ball = (c, r, m, carve) => s.ball(T(c), [r, r, r], m, 0, carve);
  limb([0, 0.03, -0.028], [0, 0.028, 0.012], 0.084 * narrow, 0.078 * narrow, 0.03); limb([0, -0.03, 0.026], [0, -0.062, 0.04], 0.058 * narrow, 0.045 * narrow, 0.035);
  limb([-0.036, 0.03, 0.077], [0.036, 0.03, 0.077], 0.014, 0.014, 0.015); // brow
  for (const e of [-1, 1]) {
    ball([e * 0.031, 0.008, 0.1], 0.018, 0.012, true); limb([e * 0.023, 0.006, 0.078], [e * 0.038, 0.005, 0.073], 0.011, 0.01, 0.003);
    ball([e * 0.04, -0.026, 0.062], 0.022, 0.02); limb([e * 0.05, -0.045, 0.015], [e * 0.02, -0.08, 0.05], 0.02 * narrow, 0.018, 0.025); // cheek, jaw
    chain([[e * 0.082 * narrow, 0.03, -0.012, 0.009], [e * 0.092 * narrow, 0.012, -0.02, 0.011], [e * 0.082 * narrow, -0.022, -0.008, 0.009]], 0.008); // ear
    if (old) s.cut(T([e * 0.022, -0.028, 0.092]), T([e * 0.038, -0.056, 0.076]), 0.003, 0.008);
  }
  limb([0, 0.022, 0.088], [0, -0.026, 0.118], 0.01, 0.0155, 0.01); limb([-0.013, -0.03, 0.1], [0.013, -0.03, 0.1], 0.0095, 0.0095, 0.007); // nose
  chain([[-0.024, -0.054, 0.069, 0.0065], [0, -0.05, 0.08, 0.0085], [0.024, -0.054, 0.069, 0.0065]], 0.012); chain([[-0.018, -0.067, 0.07, 0.007], [0, -0.068, 0.077, 0.0095], [0.018, -0.067, 0.07, 0.007]], 0.012); // lips
  for (const e of [-1, 1]) s.cut(T([0, -0.0595, 0.09]), T([e * 0.029, -0.061, 0.075]), 0.0035, 0.004);
  ball([0, -0.09, 0.068], 0.022, 0.016); // chin
  return [limb, chain, ball];
}
/** A jersey: belly, chest, shoulders, neck; from the hips [y, z] to the neck [y, z]. */
export function trunk(s, [y0, z0], [y1, z1], fat = 1) {
  const at = (t) => [y0 + (y1 - y0) * t, z0 + (z1 - z0) * t];
  for (const [t, half, r] of [[0, 0.075, 0.125], [0.28, 0.07, 0.132], [0.55, 0.075, 0.128], [0.78, 0.09, 0.115]]) { const [y, z] = at(t); s.limb([-half, y, z], [half, y, z], r * fat, r * fat, 0.06); }
  const [y, z] = at(0.93); s.limb([-0.15, y - 0.02, z - 0.02], [0.15, y - 0.02, z - 0.02], 0.068, 0.068, 0.05);
  s.limb([0, y1 - 0.06, z1 - 0.01], [0, y1 + 0.08, z1 + 0.02], 0.062, 0.058, 0.03);
}

/** He sits on an upturned box, 0.42 m high, bent over the net on his knees; it falls to the ground before him, with its row of corks. */
export function netMender(THREE) {
  const L = [0.14, 0.76, 0.36], R = [-0.1, 0.8, 0.33];
  const body = sculpt(THREE, 0.0105, (s) => {
    leg(s, [-0.1, 0.53, 0], [-0.19, 0.51, 0.4], [-0.2, 0.1, 0.36], [-0.25, 0.045, 0.56]); leg(s, [0.1, 0.53, 0], [0.2, 0.52, 0.42], [0.23, 0.1, 0.46], [0.29, 0.045, 0.65]);
    trunk(s, [0.58, -0.02], [1.17, 0.12], 1.06);
    s.limb([-0.09, 0.5, -0.05], [0.09, 0.5, -0.05], 0.13, 0.13, 0.05); // what he sits on
    for (let i = 0; i < 3; i++) s.chain([[-0.13, 0.7 + i * 0.09, 0.03 + i * 0.02, 0.01], [0, 0.67 + i * 0.09, 0.125 + i * 0.018, 0.017], [0.13, 0.71 + i * 0.09, 0.03 + i * 0.02, 0.01]], 0.03); // folds of the belly
    s.chain([[-0.06, 1.18, 0.1, 0.028], [0, 1.16, 0.17, 0.028], [0.06, 1.18, 0.1, 0.028], [0, 1.19, 0.04, 0.03], [-0.06, 1.18, 0.1, 0.028]], 0.012); // rolled collar
    sleeve(s, -1, [-0.21, 1.07, 0.07], [-0.32, 0.81, 0.14], [-0.165, 0.79, 0.29]); sleeve(s, 1, [0.21, 1.07, 0.07], [0.34, 0.8, 0.16], [0.21, 0.755, 0.31]);
  });
  const net = sculpt(THREE, 0.0085, (s) => {
    // The sheet: over both thighs, down before the shins, out over the ground to his left
    const sheet = [[-0.21, 0.605, 0.12, 0.2], [-0.24, 0.61, 0.28, 0.24], [-0.25, 0.605, 0.42, 0.27], [-0.21, 0.5, 0.535, 0.27], [-0.16, 0.3, 0.56, 0.28], [-0.12, 0.1, 0.58, 0.34], [-0.06, 0.028, 0.68, 0.46], [0.02, 0.022, 0.86, 0.52]];
    const at = (u, v) => { const q = Math.min(sheet.length - 1.001, v), i = Math.floor(q), [x0, y, z, x1] = mix(sheet[i], sheet[i + 1], q - i), sag = q < 3 ? 0.055 * Math.sin(Math.PI * u) : 0, fold = 0.014 * Math.sin(u * 19 + q); return [x0 + (x1 - x0) * u, y - sag + (q > 5.5 ? Math.abs(fold) : 0), z + (q > 2.5 && q < 5.8 ? fold : 0)]; };
    for (let j = 0; j <= 56; j++) for (let i = 0; i < 12; i++) s.limb(at(i / 12, j / 8), at((i + 1) / 12, j / 8), 0.011, 0.011, 0.008);
    for (let i = -12; i < 12; i++) for (const e of [-1, 1]) for (let k = 0; k < 28; k++) { // the meshes, on top of it
      const P = (t) => [(i + (e > 0 ? t * 3 : 12 - t * 3)) / 12, t], a = P(k / 4), b = P((k + 1) / 4);
      if (Math.min(a[0], b[0]) < 0 || Math.max(a[0], b[0]) > 1) continue;
      s.limb(at(...a).map((v, n) => v + (n === 1 ? 0.007 : n === 2 ? 0.006 : 0)), at(...b).map((v, n) => v + (n === 1 ? 0.007 : n === 2 ? 0.006 : 0)), 0.0085, 0.0085, 0.003);
    }
    s.chain(Array.from({ length: 15 }, (_, i) => [...at(1, i / 2), 0.012]), 0.006);
    for (let i = 5; i < 15; i += 1.5) { const [x, y, z] = at(1, i / 2); s.ball([x + 0.012, y + 0.012, z + 0.01], [0.031, 0.031, 0.024], 0.005); } // corks
    s.chain([[...L, 0.012], [0.05, 0.69, 0.37, 0.014], [0.0, 0.6, 0.36, 0.02]], 0.01); s.chain([[...R, 0.008], [-0.04, 0.72, 0.36, 0.012], [0.0, 0.6, 0.36, 0.02]], 0.01); // what he holds up
  });
  const fine = sculpt(THREE, 0.0058, (s) => {
    hand(s, R, [0.85, -0.1, 0.5], [-0.4, 0.55, 0.73], [-0.1, -0.85, 0.5], 0.7); hand(s, L, [-0.75, 0.05, 0.65], [0.55, 0.6, 0.55], [0.1, -0.8, 0.55], 0.65);
    s.limb([-0.1, 0.755, 0.36], [0.02, 0.8, 0.45], 0.008, 0.004, 0.002); // the needle
  });
  const head = sculpt(THREE, 0.0058, (s) => {
    const [limb, chain] = face(s, pose([0.005, 1.335, 0.17], 0.5, 0.05, 0.05), { old: 1 });
    limb([0, 0.055, -0.03], [0, 0.052, 0.012], 0.089, 0.083, 0.02); limb([0, 0.115, -0.03], [0, 0.112, -0.005], 0.05, 0.045, 0.03); // knitted cap with a turned-up brim
    const brim = Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * 2 * Math.PI; return [Math.sin(a) * 0.087, 0.054 + 0.004 * Math.cos(a), Math.cos(a) * 0.105 - 0.01, 0.018]; });
    chain(brim, 0.008);
    for (const e of [-1, 1]) chain([[e * 0.08, -0.03, 0.02, 0.015], [e * 0.066, -0.085, 0.045, 0.02], [e * 0.02, -0.118, 0.066, 0.022]], 0.02); // beard
    for (const e of [-1, 1]) chain([[e * 0.004, -0.04, 0.103, 0.01], [e * 0.03, -0.052, 0.09, 0.009], [e * 0.045, -0.072, 0.072, 0.006]], 0.007);
  });
  return Object.assign([[body, 0.45], [net, 0.3], [fine, 0.09], [head, 0.16]], { lods: [7500, 650] });
}

/** She stands in a long skirt, apron and shawl, a kerchief on her head, a basket on her left arm, and points with her right hand. */
export function fishBuyer(THREE) {
  const body = sculpt(THREE, 0.0105, (s) => {
    s.limb([-0.05, 0.93, -0.01], [0.05, 0.93, -0.01], 0.125, 0.125, 0.05);
    for (let i = 0; i < 24; i++) { // the skirt
      const a = (i / 24) * 2 * Math.PI, deep = i % 2 ? 0.022 : 0, x = Math.sin(a), z = Math.cos(a), sway = 0.02 * Math.sin(a * 2 + 1);
      s.chain([[x * 0.1, 0.99, z * 0.08 - 0.01, 0.055], [x * (0.155 + deep * 0.4), 0.8, z * 0.13 - 0.01, 0.05], [x * (0.2 + deep), 0.45, z * (0.17 + deep), 0.043], [x * (0.235 + deep + sway), 0.13, z * (0.21 + deep), 0.032]], 0.022);
    }
    s.limb([0, 0.75, 0], [0, 0.2, 0], 0.13, 0.17, 0.05);
    for (const e of [-1, 1]) s.limb([e * 0.09, 0.055, 0.06], [e * 0.12, 0.05, 0.25], 0.055, 0.045, 0.02); // clogs
    trunk(s, [1.0, 0], [1.42, 0.01], 0.86); s.limb([-0.07, 1.22, 0.075], [0.07, 1.22, 0.075], 0.07, 0.07, 0.05);
    sleeve(s, -1, [-0.18, 1.33, 0], [-0.27, 1.07, 0.06], [-0.2, 1.06, 0.3], 0.062); sleeve(s, 1, [0.18, 1.33, 0], [0.27, 1.05, 0.01], [0.17, 1.02, 0.23], 0.062);
    // Apron with a band, its folds
    for (let j = 0; j <= 42; j++) { const t = j / 42, y = 0.97 - 0.62 * t, w = 0.1 + 0.07 * t; for (let i = 0; i < 6; i++) { const P = (u) => { const a = (u / 6 - 0.5) * 2; return [a * w, y, (0.125 + 0.085 * t) * Math.sqrt(1 - 0.45 * a * a) + 0.012 * Math.cos(u * 3) * t + 0.022]; }; s.limb(P(i), P(i + 1), 0.02, 0.02, 0.01); } }
    s.chain(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [Math.sin(a) * 0.15, 0.985, Math.cos(a) * 0.128 - 0.002, 0.017]; }), 0.008);
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const o = i * 0.026; s.chain([[e * (0.05 + o * 0.6), 1.44 - o * 0.35, -0.03 + o * 0.1, 0.024], [e * (0.105 + o), 1.36, 0.055, 0.024], [e * (0.07 + o * 0.8), 1.22 + o * 0.2, 0.13, 0.022], [e * -0.02, 1.08 + o * 0.6, 0.142, 0.014]], 0.014); } // shawl, crossed on the breast
    for (let i = 0; i < 9; i++) { const a = 1.75 + (i / 8) * 2.78; s.chain([[Math.sin(a) * 0.09, 1.42, Math.cos(a) * 0.07 - 0.02, 0.04], [Math.sin(a) * 0.17, 1.3, Math.cos(a) * 0.12 - 0.01, 0.032], [Math.sin(a) * (0.17 - 0.05 * Math.abs(Math.cos(a))), 1.2 - 0.14 * Math.abs(Math.cos(a)) ** 3, Math.cos(a) * 0.145, 0.018]], 0.02); }
  });
  const basket = sculpt(THREE, 0.0078, (s) => {
    const C = [0.31, 0.8, 0.13], ring = (y, r, t) => s.chain(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 2 * Math.PI; return [C[0] + Math.sin(a) * r * 0.8, C[1] + y, C[2] + Math.cos(a) * r * 1.25, t]; }), 0.006);
    for (let j = 0; j < 9; j++) ring(-0.09 + j * 0.02, 0.105 + 0.005 * j + (j % 2 ? 0.004 : 0), 0.0125);
    ring(0.09, 0.152, 0.017); s.ball([C[0], C[1] - 0.02, C[2]], [0.105, 0.07, 0.17], 0.02);
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * Math.PI; s.limb([C[0] + Math.sin(a) * 0.092, C[1] - 0.09, C[2] + Math.cos(a) * 0.142], [C[0] + Math.sin(a) * 0.122, C[1] + 0.08, C[2] + Math.cos(a) * 0.19], 0.009, 0.009, 0.004); }
    s.chain(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [C[0] - 0.05 * Math.sin(a), C[1] + 0.09 + 0.2 * Math.sin(a), C[2] + Math.cos(a) * 0.185, 0.013]; }), 0.008); // handle over the arm
    for (const [x, z, e] of [[-0.03, 0.06, 1], [0.035, -0.02, -1]]) s.ball([C[0] + x, C[1] + 0.09, C[2] + z], [0.05, 0.04, 0.075], 0.012, e * 0.3); // bread and onions
  });
  const fine = sculpt(THREE, 0.0058, (s) => {
    hand(s, [-0.185, 1.055, 0.375], [0.12, -0.12, 0.98], [-0.95, 0.2, 0.14], [-0.2, -0.95, -0.1], 0.1); hand(s, [0.13, 1.015, 0.285], [-0.7, 0, 0.7], [0.5, 0.65, 0.55], [0.3, -0.75, 0.5], 0.75);
  });
  const head = sculpt(THREE, 0.0058, (s) => {
    const [limb, chain] = face(s, pose([0, 1.575, 0.045], 0.16, 0.04, -0.12), { narrow: 0.94 });
    limb([0, 0.04, -0.045], [0, 0.045, -0.002], 0.093, 0.086, 0.015); limb([0, -0.03, -0.06], [0, -0.09, -0.05], 0.07, 0.052, 0.04); // the kerchief
    for (const e of [-1, 1]) {
      chain([[0, 0.112, 0.045, 0.017], [e * 0.05, 0.085, 0.058, 0.017], [e * 0.082, 0.02, 0.036, 0.017], [e * 0.074, -0.05, 0.02, 0.017], [e * 0.03, -0.112, 0.045, 0.015], [0, -0.122, 0.058, 0.015]], 0.012);
      limb([e * 0.075, 0, -0.01], [e * 0.055, -0.08, -0.01], 0.03, 0.03, 0.03); chain([[0, -0.124, 0.065, 0.014], [e * 0.03, -0.15, 0.072, 0.013], [e * 0.045, -0.185, 0.062, 0.008]], 0.006); // tied under the chin
    }
    chain([[0, -0.05, -0.125, 0.03], [0, -0.13, -0.135, 0.022], [0, -0.19, -0.135, 0.008]], 0.02);
  });
  return Object.assign([[body, 0.6], [basket, 0.17], [fine, 0.08], [head, 0.15]], LODS);
}

/** He stands with an oar upright in his right hand, in sea boots, bib and sou'wester; two cod hang on a string from his left. The oar itself: OAR in fisktorget.js. */
export function oarsman(THREE) {
  const body = sculpt(THREE, 0.0105, (s) => {
    leg(s, [-0.09, 0.9, 0], [-0.11, 0.5, 0.03], [-0.13, 0.12, -0.01], [-0.19, 0.045, 0.19], 1.06); leg(s, [0.09, 0.9, 0], [0.14, 0.51, 0.06], [0.17, 0.12, 0.03], [0.25, 0.045, 0.21], 1.06);
    for (const [x, z] of [[-0.12, 0.012], [0.155, 0.045]]) s.limb([x, 0.4, z], [x, 0.37, z], 0.094, 0.09, 0.006); // the tops of the boots
    trunk(s, [0.94, 0], [1.48, 0.01], 1.08);
    s.limb([-0.06, 1.0, 0.075], [0.06, 1.0, 0.075], 0.085, 0.085, 0.03); s.limb([-0.055, 1.18, 0.085], [0.055, 1.18, 0.085], 0.07, 0.07, 0.03); // the bib
    s.limb([-0.09, 1.265, 0.122], [0.09, 1.265, 0.122], 0.016, 0.016, 0.006);
    for (const e of [-1, 1]) { s.chain([[e * 0.085, 1.26, 0.125, 0.015], [e * 0.1, 1.4, 0.085, 0.015], [e * 0.1, 1.46, -0.01, 0.015], [e * 0.05, 1.3, -0.135, 0.015], [e * 0.07, 1.06, -0.13, 0.015]], 0.006); s.ball([e * 0.08, 1.245, 0.14], [0.016, 0.016, 0.012], 0.004); } // braces
    for (const [y, e] of [[1.09, 1], [1.02, -1], [0.93, 1]]) s.chain([[-0.13 * e, y + 0.03, 0.06, 0.01], [0, y, 0.165, 0.014], [0.13 * e, y - 0.02, 0.06, 0.01]], 0.025);
    s.chain([[-0.062, 1.5, 0, 0.026], [0, 1.485, 0.065, 0.026], [0.062, 1.5, 0, 0.026], [0, 1.51, -0.06, 0.028], [-0.062, 1.5, 0, 0.026]], 0.012);
    sleeve(s, -1, [-0.21, 1.37, 0], [-0.37, 1.13, -0.02], [-0.345, 1.115, 0.09]); sleeve(s, 1, [0.21, 1.37, 0], [0.285, 1.08, -0.02], [0.3, 0.86, 0.075]);
  });
  const gear = sculpt(THREE, 0.0078, (s) => {
    for (const [x, z, low, k] of [[0.285, 0.13, 0.16, 1.3], [0.365, 0.085, 0.25, 1.15]]) { // cod, head up
      const y = 0.74, P = (t) => [x + 0.01 * Math.sin(t * 5), y - (y - low) * t, z + 0.012 * Math.cos(t * 4)];
      s.chain([[0.305, 0.8, 0.1, 0.006], [...P(0), 0.012]], 0.004);
      s.chain([[...P(0.02), 0.022 * k], [...P(0.14), 0.045 * k], [...P(0.32), 0.056 * k], [...P(0.55), 0.044 * k], [...P(0.8), 0.021 * k], [...P(0.92), 0.013]], 0.012);
      for (const e of [-1, 1]) s.limb(P(0.92), [P(1)[0] + e * 0.012, P(1)[1], P(1)[2] + e * 0.045], 0.012, 0.008, 0.006); // tail
      for (const [t0, t1] of [[0.24, 0.38], [0.45, 0.6], [0.66, 0.8]]) s.limb([P(t0)[0], P(t0)[1], P(t0)[2] - 0.052 * k], [P(t1)[0], P(t1)[1], P(t1)[2] - 0.05 * k], 0.012, 0.007, 0.008);
      s.cut([P(0.17)[0] - 0.04, P(0.17)[1] + 0.02, P(0.17)[2] + 0.04], [P(0.2)[0] + 0.05, P(0.2)[1], P(0.2)[2] + 0.03], 0.005, 0.006); // gills
    }
  });
  const fine = sculpt(THREE, 0.0058, (s) => {
    hand(s, [-0.37, 1.13, 0.135], [0.35, 0, 0.94], [0, -1, 0], [0.94, 0, -0.35], 0.85); hand(s, [0.305, 0.81, 0.09], [0, -0.92, 0.38], [0.1, 0.38, -0.92], [-0.95, 0, 0], 0.95);
  });
  const head = sculpt(THREE, 0.0058, (s) => {
    const [limb, chain] = face(s, pose([0, 1.635, 0.035], 0.06, -0.03, 0.22), { old: 1 });
    limb([0, 0.055, -0.03], [0, 0.055, 0.008], 0.092, 0.086, 0.02); limb([0, 0.098, -0.03], [0, 0.094, 0.004], 0.062, 0.057, 0.03); // sou'wester: short in front, long over the neck
    for (const [q, y, r] of [[1, 0, 0.014], [1.17, -0.012, 0.012], [1.33, -0.026, 0.01]]) chain(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * 2 * Math.PI, back = (1 - Math.cos(a)) / 2; return [Math.sin(a) * 0.092 * q, 0.056 + y - 0.075 * back * (q - 0.8), Math.cos(a) * (0.108 + 0.045 * back) * q - 0.012, r]; }), 0.014);
    for (const e of [-1, 1]) chain([[e * 0.082, -0.01, 0.01, 0.012], [e * 0.07, -0.07, 0.035, 0.015], [e * 0.035, -0.108, 0.058, 0.016]], 0.016); // whiskers
  });
  return Object.assign([[body, 0.62], [gear, 0.13], [fine, 0.09], [head, 0.16]], LODS);
}

/** A cat that sits and looks up; 0.34 m to the ears. */
export function harbourCat(THREE) {
  const all = sculpt(THREE, 0.0062, (s) => {
    s.limb([0, 0.085, -0.075], [0, 0.17, -0.02], 0.082, 0.066, 0.03); s.limb([0, 0.17, -0.02], [0, 0.235, 0.022], 0.062, 0.046, 0.03);
    for (const e of [-1, 1]) {
      s.ball([e * 0.055, 0.065, -0.05], [0.042, 0.06, 0.07], 0.02); s.limb([e * 0.062, 0.02, -0.03], [e * 0.062, 0.018, 0.04], 0.021, 0.02, 0.015);
      s.limb([e * 0.03, 0.17, 0.028], [e * 0.028, 0.03, 0.06], 0.028, 0.017, 0.015); s.limb([e * 0.028, 0.02, 0.058], [e * 0.028, 0.017, 0.082], 0.019, 0.016, 0.008);
    }
    const T = pose([0, 0.278, 0.05], -0.38, 0, 0.1), ball = (c, r, m) => s.ball(T(c), [r, r, r], m), limb = (a, b, r, q, m) => s.limb(T(a), T(b), r, q, m);
    ball([0, 0, 0], 0.046, 0.02); ball([0, -0.014, 0.038], 0.02, 0.014); limb([0, 0.004, 0.044], [0, -0.006, 0.056], 0.008, 0.007, 0.005);
    for (const e of [-1, 1]) { ball([e * 0.022, -0.008, 0.024], 0.021, 0.012); limb([e * 0.026, 0.034, -0.002], [e * 0.034, 0.068, -0.006], 0.017, 0.004, 0.008); s.ball(T([e * 0.019, 0.012, 0.043]), [0.008, 0.007, 0.006], 0.003, 0, true); }
    s.chain([[0.02, 0.035, -0.14, 0.022], [0.075, 0.021, -0.125, 0.02], [0.105, 0.019, -0.06, 0.018], [0.1, 0.017, 0.02, 0.016], [0.07, 0.015, 0.085, 0.012]], 0.012); // the tail round its paws
  });
  return Object.assign([[all, 1]], { lods: [1500, 220] });
}
