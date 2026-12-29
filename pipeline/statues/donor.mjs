import { sculpt } from './sculpt.mjs';
import { face, hand, leg, pose, sleeve, trunk } from './fisherfolk.mjs';

// Charles Felix Lindberg (1840 to 1909), who left his money for the adornment of the city, out for a walk on the path across from John Ericsson. The bronze there (Jan
// Steen, 1989) is under copyright, so this is a figure of our own with the same subject, size and rough modelling: a stout gentleman in frock coat and bowler, here with the
// stick in his left hand and the flowers before him in his right. In metres, feet at y = 0, facing +z (his right hand at -x).
export function donor(THREE) {
  const body = sculpt(THREE, 0.0105, (s) => {
    leg(s, [-0.09, 0.9, 0], [-0.1, 0.49, 0.02], [-0.11, 0.12, -0.17], [-0.14, 0.045, 0.01], 0.95); leg(s, [0.09, 0.9, 0], [0.1, 0.5, 0.15], [0.105, 0.12, 0.22], [0.14, 0.045, 0.4], 0.95);
    trunk(s, [0.95, 0], [1.48, 0], 1.06); s.ball([0, 1.07, 0.06], [0.15, 0.15, 0.125], 0.06); // a man who dined well
    for (let i = 0; i <= 52; i++) { // the skirts of the coat, open in front, slit behind, blown back a little
      const a = 0.42 + (i / 52) * (2 * Math.PI - 0.84), x = Math.sin(a), z = Math.cos(a), slit = Math.abs(i - 26) < 1 ? 0.02 : 0, fold = 0.009 * Math.sin(a * 5 + 1) + 0.006 * Math.sin(a * 11), back = 0.03 * (1 - z);
const knot = (t) => { const w = t * t * (3 - 2 * t), open = fold * t - slit * t; return [x * (0.112 + 0.092 * w ** 0.7 + open), 1.12 - 0.6 * t, z * (0.092 + 0.1 * w ** 0.7 + open) - back * 1.5 * t, 0.052 - 0.026 * t]; };
      s.chain(Array.from({ length: 10 }, (_, k) => knot(k / 9)), 0.01);
      for (let k = 0; k < 4; k++) if ((i * 7 + k * 5) % 3 === 0) { const [q, y, w, r] = knot(0.15 + 0.23 * k + 0.02 * (i % 5)); s.ball([q + x * (r - 0.004), y, w + z * (r - 0.004)], [0.016, 0.026, 0.016], 0.02, i); } // dabs of clay
    }
    for (let i = 0; i < 40; i++) { const u = ((i * 0.618) % 1) * 2 - 1, y = 1.12 + 0.3 * ((i * 0.381) % 1), x = u * 0.15; s.ball([x, y, -0.108 - 0.02 * (1 - u * u)], [0.02, 0.03, 0.014], 0.022, i); } // and on his back
    for (const e of [-1, 1]) {
      s.chain([[e * 0.085, 1.06, 0.135, 0.02], [e * 0.1, 1.2, 0.13, 0.02], [e * 0.085, 1.34, 0.095, 0.024], [e * 0.06, 1.45, 0.045, 0.025], [0, 1.49, -0.045, 0.026]], 0.012); // the edge of the coat
      s.chain([[e * 0.1, 1.23, 0.137, 0.007], [e * 0.135, 1.33, 0.105, 0.022], [e * 0.095, 1.42, 0.07, 0.02]], 0.014); // lapel
      s.limb([e * 0.012, 1.46, 0.088], [e * 0.06, 1.465, 0.082], 0.01, 0.022, 0.006); // bow tie
      s.limb([e * 0.12, 0.93, 0.115], [e * 0.175, 0.93, 0.055], 0.014, 0.014, 0.008); // flap of a pocket
    }
    for (let i = 0; i < 5; i++) s.ball([0, 1.0 + i * 0.075, [0.176, 0.194, 0.182, 0.155, 0.128][i]], [0.012, 0.012, 0.01], 0.004);
    s.chain([[-0.075, 1.12, 0.165, 0.005], [-0.03, 1.075, 0.196, 0.006], [0, 1.09, 0.196, 0.006]], 0.004); // the chain of his watch
    sleeve(s, -1, [-0.2, 1.37, 0], [-0.3, 1.1, 0.0], [-0.17, 1.06, 0.225], 0.07); sleeve(s, 1, [0.2, 1.37, 0], [0.3, 1.1, -0.02], [0.32, 0.94, 0.19], 0.07);
  });
  const fine = sculpt(THREE, 0.0058, (s) => {
    hand(s, [-0.115, 1.055, 0.3], [0.6, 0, 0.8], [0, -1, 0], [0.8, 0, -0.6], 0.9); hand(s, [0.325, 0.905, 0.265], [0.05, -0.35, 0.94], [1, 0, 0], [0, -0.94, -0.35], 0.85);
    s.limb([0.325, 0.885, 0.285], [0.345, 0.0, 0.4], 0.0115, 0.0095, 0.004); s.limb([0.325, 0.888, 0.235], [0.325, 0.888, 0.325], 0.016, 0.016, 0.006); // the stick
    // The flowers: stalks through his fist, a head of roses
    for (let i = 0; i < 5; i++) s.limb([-0.095 + i * 0.006, 0.94, 0.27 + 0.012 * (i % 2)], [-0.12 + i * 0.018, 1.16, 0.33 + 0.01 * (i % 3)], 0.007, 0.007, 0.004);
    for (const [x, y, z, r] of [[0, 0.03, 0, 0.034], [-0.045, 0.005, 0.005, 0.03], [0.045, 0.005, 0, 0.031], [0.01, 0, 0.045, 0.031], [-0.03, -0.02, 0.042, 0.026], [0.04, -0.025, 0.035, 0.026], [-0.005, -0.005, -0.043, 0.03], [-0.05, -0.03, -0.025, 0.025], [0.045, -0.03, -0.03, 0.025]]) {
      const c = [-0.085 + x, 1.185 + y, 0.342 + z]; s.ball(c, [r, r * 0.9, r], 0.006);
      for (let k = 0; k < 5; k++) { const a = k * 2.4; s.cut([c[0] + Math.sin(a) * r * 0.35, c[1] + r * 0.86, c[2] + Math.cos(a) * r * 0.35], [c[0] + Math.sin(a + 0.9) * r * 0.85, c[1] + r * 0.45, c[2] + Math.cos(a + 0.9) * r * 0.85], 0.0035, 0.004); }
    }
  });
  const head = sculpt(THREE, 0.0058, (s) => {
    const [limb, chain] = face(s, pose([0, 1.625, 0.03], 0.02, 0, 0.08), { old: 1 });
    limb([0, 0.06, -0.022], [0, 0.062, 0.002], 0.095, 0.092, 0.01); limb([0, 0.098, -0.022], [0, 0.098, -0.002], 0.078, 0.075, 0.02); // the bowler
    for (const [q, y, r] of [[1, 0, 0.012], [1.13, -0.004, 0.0095], [1.27, 0, 0.0095]]) chain(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return [Math.sin(a) * 0.1 * q, 0.056 + y + 0.022 * Math.sin(a) ** 2 * (q - 0.95) * 3, Math.cos(a) * 0.116 * q - 0.01, r]; }), 0.01);
    for (const e of [-1, 1]) { // a full, short beard and a moustache
      chain([[e * 0.082, 0, 0.012, 0.014], [e * 0.077, -0.05, 0.03, 0.021], [e * 0.052, -0.095, 0.052, 0.027], [e * 0.015, -0.115, 0.07, 0.03]], 0.018);
      chain([[e * 0.004, -0.041, 0.1, 0.01], [e * 0.028, -0.05, 0.09, 0.0105], [e * 0.046, -0.066, 0.073, 0.007]], 0.007);
      for (let i = 0; i < 4; i++) s.cut(...[[e * (0.02 + i * 0.018), -0.085 + i * 0.008, 0.1 - i * 0.014], [e * (0.012 + i * 0.016), -0.13 + i * 0.012, 0.088 - i * 0.014]].map(pose([0, 1.625, 0.03], 0.02, 0, 0.08)), 0.004, 0.006);
    }
  });
  return Object.assign([[body, 0.62], [fine, 0.2], [head, 0.18]], { lods: [6000, 560] });
}
