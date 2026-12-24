// The bodies of the pedestrians: geometry, the pose in the vertex shader, and what is painted on in the
// fragment shader (faces, cloth, seams). people.js decides who walks where; this file decides how they look.
//
// A body faces +z and is 1.78 m tall, arms hanging down. Every vertex has aPart = (bone, colour slot, worn when):
// Bones: 0 torso, 1/2 legs, 3/4 arms, 5 head, 6 coat skirt or skirt, 7 backpack, 8 umbrella, 9 rug.
// Slots: 0 top, 1 legs, 2 face and neck, 3 hair, 4 shoe, 5 bag, 6 hat, 7 hand, 8 umbrella, 9/10 rug, 11 sole, 12 carrier bag, basket.
// Worn when: 0 always, > 0 a bit in the flags, -1.. hair style, -10.. type of top, -20.. type of legs.

import { RIDE_GLSL } from '../cyclists/pose.js';

export const F_BAG = 1, F_TOTE = 2, F_PACK = 4, F_HAT = 8, F_UMBRELLA = 16, F_RUG = 32; // bits in aLook.x
export const HAIR = { SHORT: 0, SWEPT: 1, BOB: 2, LONG: 3, BUN: 4, TAIL: 5, CROPPED: 6 };
export const TOP = { TEE: 0, SWEATER: 1, OPEN: 2, HOODIE: 3, COAT: 4 };
export const LEGS_IN = { JEANS: 0, TROUSERS: 1, SHORTS: 2, SKIRT: 3 };
const ANY_SHORT = 7; // further away one shape does for all hair that is not a bob, long or cropped
const SWING = 0.42; // leg swing (rad) that matches a stride of 1.42 m

// ---------- Shape of the head: [y, half width, front, back, z of the centre]
const HEAD = [
  [1.42, 0.078, 0.052, 0.07, -0.014], [1.47, 0.064, 0.05, 0.065, -0.014], [1.515, 0.0585, 0.052, 0.064, -0.011], [1.54, 0.057, 0.058, 0.066, -0.005],
  [1.553, 0.053, 0.083, 0.069, 0], [1.562, 0.053, 0.093, 0.071, 0], [1.575, 0.0565, 0.0965, 0.071, 0], [1.59, 0.06, 0.097, 0.076, 0],
  [1.60, 0.0645, 0.0965, 0.08, 0], [1.61, 0.068, 0.0965, 0.084, 0], [1.62, 0.071, 0.0965, 0.088, 0], [1.632, 0.0728, 0.0965, 0.092, 0], [1.645, 0.0742, 0.0965, 0.096, 0],
  [1.656, 0.075, 0.096, 0.0985, 0], [1.667, 0.0755, 0.0955, 0.1005, 0], [1.68, 0.076, 0.096, 0.102, 0], [1.697, 0.076, 0.096, 0.103, 0],
  [1.72, 0.0745, 0.0925, 0.102, 0], [1.742, 0.0695, 0.084, 0.0965, 0], [1.762, 0.059, 0.069, 0.083, 0], [1.778, 0.041, 0.047, 0.059, 0], [1.786, 0.02, 0.023, 0.03, 0], [1.788, 0.001, 0.001, 0.001, 0],
];
function headAt(y) {
  let i = 1;
  while (i < HEAD.length - 1 && HEAD[i][0] < y) i++;
  const a = HEAD[i - 1], b = HEAD[i], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
  return a.map((v, k) => v + (b[k] - v) * t);
}
const bell = (d, w) => Math.exp(-(d * d) / (w * w));
/** Nose, brows, eye sockets, cheekbones, lips and chin: how far a point on the front of the head stands out. */
function relief(x, y) {
  const ax = Math.abs(x), bridge = Math.max(0, Math.min(1, (1.676 - y) / 0.05));
  let d = y > 1.614 ? (0.004 + 0.018 * bridge) * bell(x, 0.0075 + 0.006 * bridge) * Math.min(1, Math.max(0, (1.69 - y) / 0.012)) : 0.019 * bell(x, 0.0125) * Math.max(0, 1 - (1.614 - y) / 0.009);
  d -= 0.0075 * bell(ax - 0.03, 0.015) * bell(y - 1.664, 0.011);
  d += 0.0035 * bell(ax - 0.028, 0.02) * bell(y - 1.686, 0.008);
  d += 0.003 * bell(ax - 0.046, 0.016) * bell(y - 1.636, 0.016);
  d += 0.0045 * bell(x, 0.019) * (bell(y - 1.604, 0.0055) + bell(y - 1.593, 0.0055));
  d -= 0.003 * bell(x, 0.02) * bell(y - 1.583, 0.006);
  d += 0.004 * bell(x, 0.017) * bell(y - 1.568, 0.009);
  return d;
}

// Lower edge of the hair by angle from the front (degrees), thickness on top and at the sides.
const HAIRLINE = {
  short: [[0, 1.742], [35, 1.738], [52, 1.705], [70, 1.692], [80, 1.655], [92, 1.668], [108, 1.64], [124, 1.598], [145, 1.586], [180, 1.584]],
  bob: [[0, 1.735], [28, 1.728], [46, 1.67], [58, 1.565], [90, 1.545], [180, 1.53]],
  long: [[0, 1.741], [30, 1.733], [46, 1.67], [58, 1.55], [78, 1.475], [115, 1.41], [180, 1.35]],
  tied: [[0, 1.746], [40, 1.728], [58, 1.7], [76, 1.682], [92, 1.668], [115, 1.645], [140, 1.61], [180, 1.588]],
};
function hairline(line, deg) {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < deg) i++;
  const [a, u] = line[i - 1], [b, v] = line[i], t = Math.max(0, Math.min(1, (deg - a) / (b - a)));
  return u + (v - u) * t * t * (3 - 2 * t);
}

const HAIR_EDGE = 3.4; // slot of the lowest row of hair: 3 .. 3.4 says how near the edge a spot is

/** level 2: a few metres away, 1: across the street, 0: far. */
export function bodyGeometry(THREE, level) {
  const pos = [], part = [], index = [];
  const fine = level > 0, close = level > 1;
  /** A skin over columns x rows of points; the columns close into a ring. */
  function skin(rows, cols, at, bone, slot, worn = 0) {
    const base = pos.length / 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { pos.push(...at(r, c)); part.push(bone, typeof slot === 'function' ? slot(r) : slot, worn); }
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
      const a = base + r * cols + c, b = base + r * cols + ((c + 1) % cols);
      index.push(a, a + cols, b, b, a + cols, b + cols);
    }
  }
  /** rings: [y, half width, front, back, x, z], bottom to top. */
  function loft(rings, seg, bone, slot, worn = 0) {
    skin(rings.length, seg, (r, c) => {
      const [y, rx, front, back = front, cx = 0, cz = 0] = rings[r], a = ((c + 0.5) / seg) * Math.PI * 2, s = Math.sin(a);
      return [cx + Math.cos(a) * rx, y, cz + s * (s > 0 ? front : back)];
    }, bone, slot, worn);
  }
  const E = 0.003; // closes the ends
  const T = close ? 18 : fine ? 12 : 6, L = close ? 12 : fine ? 8 : 4;

  // ---- Torso: hem, hips, waist, chest, shoulders, collar.
  loft(close
    ? [[0.795, 0.15, 0.098, 0.108], [0.8, 0.168, 0.11, 0.12], [0.83, 0.173, 0.114, 0.126], [0.9, 0.17, 0.112, 0.128], [0.97, 0.162, 0.109, 0.12], [1.04, 0.152, 0.107, 0.107], [1.1, 0.147, 0.107, 0.1],
      [1.17, 0.151, 0.111, 0.103], [1.24, 0.159, 0.117, 0.109], [1.3, 0.167, 0.12, 0.114], [1.36, 0.174, 0.115, 0.116], [1.405, 0.179, 0.1, 0.112], [1.434, 0.176, 0.084, 0.104], [1.454, 0.156, 0.071, 0.094], [1.474, 0.117, 0.063, 0.085], [1.496, 0.08, 0.06, 0.081], [1.512, 0.069, 0.06, 0.081], [1.508, 0.061, 0.052, 0.072]]
    : fine
      ? [[0.8, 0.165, 0.108, 0.118], [0.9, 0.17, 0.112, 0.128], [1.08, 0.147, 0.107, 0.1], [1.3, 0.167, 0.12, 0.114], [1.39, 0.176, 0.106, 0.112], [1.442, 0.17, 0.081, 0.101], [1.474, 0.117, 0.062, 0.083], [1.51, 0.073, 0.06, 0.075]]
      : [[0.82, 0.18, 0.12, 0.13], [1.34, 0.18, 0.12, 0.115], [1.49, 0.075, 0.06, 0.07]], T, 0, 0);

  // ---- Head and neck, ears.
  if (fine) {
    const C = close ? 30 : 14, rings = close ? HEAD : HEAD.filter((_, i) => [0, 2, 4, 6, 9, 12, 15, 18, 20, 22].includes(i));
    skin(rings.length, C, (r, c) => {
      const [y, rx, front, back, cz] = rings[r];
      let a = ((c + 0.5) / C) * Math.PI * 2;
      if (close) a -= 0.55 * Math.sin(2 * (a - Math.PI / 2)) * (Math.sin(a) > 0 ? 1 : 0) * 0.9; // more columns across the face
      const s = Math.sin(a), x = Math.cos(a) * rx;
      return [x, y, cz + s * (s > 0 ? front : back) + (s > 0.2 ? relief(x, y) : 0)];
    }, 5, 2);
    if (close) for (const side of [1, -1]) loft([[1.628, 0.004, 0.006, 0.006, side * 0.074, -0.004], [1.638, 0.007, 0.011, 0.009, side * 0.077, -0.005], [1.655, 0.009, 0.014, 0.014, side * 0.08, -0.009], [1.672, 0.009, 0.013, 0.016, side * 0.081, -0.012], [1.683, 0.004, 0.006, 0.008, side * 0.079, -0.012]], 7, 5, 2);
  } else loft([[1.46, 0.052, 0.05, 0.06], [1.56, 0.055, 0.085, 0.07], [1.66, 0.076, 0.096, 0.1], [1.77, 0.05, 0.055, 0.07]], 6, 5, 2);

  // ---- Hair: a shell over the skull, down to the hairline, that hangs freely below it.
  function hair(line, style, { top, side, hang = 0, fringe = 0, back = 0 }) {
    const C = close ? 26 : fine ? 12 : 6, R = close ? 10 : fine ? 6 : 3;
    const shell = (r, c) => {
      const a = ((c + 0.5) / C) * Math.PI * 2, s = Math.sin(a), deg = Math.abs(Math.atan2(Math.cos(a), s)) * 180 / Math.PI;
      const lock = close ? Math.sin(c * 2.4 + 1) * Math.sin(c * 0.9 + style) : 0; // hair lies in locks of uneven length
      const edge = hairline(line, deg) + 0.0045 * lock, t = r / (R - 1), crown = 1.788, k = Math.sin(t * Math.PI / 2);
      const y = r === 0 ? edge + 0.002 : edge + (crown - edge) * k;              // from the edge up
      const [, rx, front, rear, cz] = headAt(hang ? Math.max(y, hang) : Math.max(y, 1.6));
      const th = (side + (top - side) * k * k) * Math.min(1, 0.25 + t * 5) + (deg < 60 ? fringe * bell(y - 1.752, 0.02) : 0);
      const below = Math.max(0, 1.62 - y), wave = close ? 0.0025 * Math.sin(deg * 0.35 + y * 60) * Math.min(1, below * 12 + 0.3) : 0;
      const m = 1 + (th + wave + 0.0055 * lock * Math.min(1, r) * (1 - t * 0.6)) / 0.085, lean = deg > 80 ? back * below : 0;
      return [Math.cos(a) * rx * (r === R - 1 ? 0.02 : r === 0 && !hang ? 0.95 : m), y + th * k * 0.9, cz + s * (s > 0 ? front : rear) * (r === R - 1 ? 0.02 : r === 0 && !hang ? 0.95 : m) - lean];
    };
    const slot = (r) => (close && r === 0 ? HAIR_EDGE : 3); // strands thin out towards the edge
    skin(R, C, shell, 5, slot, -1 - style);
    // The inside of hair that hangs: seen from the front behind the neck.
    if (hang && fine) skin(close ? 6 : 4, C, (r, c) => { const [x, y, z] = shell(r, C - 1 - c); return [x * 0.97, y, z * 0.97]; }, 5, slot, -1 - style);
  }
  if (close) {
    hair(HAIRLINE.short, HAIR.SHORT, { top: 0.018, side: 0.007 });
    hair(HAIRLINE.short, HAIR.SWEPT, { top: 0.034, side: 0.012, fringe: 0.012 });
    for (const style of [HAIR.BUN, HAIR.TAIL]) hair(HAIRLINE.tied, style, { top: 0.011, side: 0.006 });
  } else hair(HAIRLINE.short, ANY_SHORT, { top: 0.02, side: 0.01 });
  hair(HAIRLINE.bob, HAIR.BOB, { top: 0.022, side: 0.019, hang: 1.645 });
  hair(HAIRLINE.long, HAIR.LONG, { top: 0.02, side: 0.015, hang: 1.65, back: 0.22 });
  const B = close ? 10 : fine ? 6 : 3, few = (rings) => (fine ? rings : [rings[0], rings[rings.length >> 1], rings[rings.length - 1]]);
  loft(few([[1.69, E, E, E, 0, -0.118], [1.7, 0.024, 0.024, 0.026, 0, -0.12], [1.725, 0.038, 0.034, 0.036, 0, -0.122], [1.75, 0.032, 0.03, 0.03, 0, -0.12], [1.768, E, E, E, 0, -0.115]]), B, 5, 3, -1 - HAIR.BUN);
  loft(few([[1.44, E, E, E, 0, -0.15], [1.48, 0.016, 0.013, 0.013, 0, -0.15], [1.58, 0.027, 0.02, 0.022, 0, -0.152], [1.67, 0.024, 0.02, 0.022, 0, -0.142], [1.7, 0.013, 0.014, 0.014, 0, -0.115], [1.71, E, E, E, 0, -0.1]]), B, 5, 3, -1 - HAIR.TAIL);
  // Beanie, with a turned-up edge.
  loft(fine
    ? [[1.678, 0.083, 0.106, 0.112], [1.682, 0.0885, 0.111, 0.117], [1.715, 0.0885, 0.11, 0.117], [1.72, 0.084, 0.105, 0.112], [1.75, 0.078, 0.094, 0.104], [1.782, 0.059, 0.069, 0.082], [1.803, 0.03, 0.034, 0.044, 0, -0.004], [1.811, E, E, E, 0, -0.006]]
    : [[1.68, 0.092, 0.112, 0.118], [1.8, 0.04, 0.045, 0.055]], close ? 18 : fine ? 12 : 6, 5, 6, F_HAT);

  for (const side of [1, -1]) {
    const lx = side * 0.086, leg = side > 0 ? 1 : 2, arm = side > 0 ? 3 : 4, a = (x) => side * x;
    // ---- Trouser leg.
    loft(close
      ? [[0.052, 0.046, 0.05, 0.05, lx, -0.006], [0.056, 0.053, 0.06, 0.058, lx, -0.006], [0.1, 0.052, 0.057, 0.058, lx, -0.007], [0.2, 0.053, 0.055, 0.063, lx, -0.007], [0.31, 0.057, 0.056, 0.07, lx, -0.006], [0.4, 0.057, 0.057, 0.063, lx, -0.002],
        [0.45, 0.058, 0.063, 0.058, lx], [0.5, 0.061, 0.067, 0.06, lx, 0.002], [0.56, 0.064, 0.069, 0.065, lx, 0.002], [0.66, 0.07, 0.076, 0.074, lx], [0.76, 0.077, 0.085, 0.086, lx], [0.85, 0.083, 0.092, 0.1, lx], [0.93, 0.082, 0.088, 0.1, lx], [0.97, 0.06, 0.07, 0.08, lx]]
      : fine
        ? [[0.054, 0.052, 0.058, 0.058, lx, -0.006], [0.3, 0.057, 0.056, 0.069, lx, -0.006], [0.44, 0.058, 0.062, 0.06, lx], [0.53, 0.063, 0.069, 0.063, lx], [0.76, 0.077, 0.085, 0.086, lx], [0.94, 0.082, 0.088, 0.1, lx]]
        : [[0.05, 0.055, 0.06, 0.06, lx], [0.48, 0.062, 0.066, 0.062, lx], [0.92, 0.082, 0.088, 0.1, lx]], L, leg, 1);
    // ---- Shoe: sole, upper, ankle.
    if (fine) {
      loft([[0, 0.036, 0.122, 0.072, lx, 0.03], [0.004, 0.043, 0.132, 0.079, lx, 0.03], [0.024, 0.043, 0.132, 0.078, lx, 0.03], [0.026, 0.036, 0.12, 0.07, lx, 0.03]], close ? 14 : 8, leg, 11);
      loft([[0.022, 0.04, 0.127, 0.075, lx, 0.03], [0.045, 0.042, 0.122, 0.074, lx, 0.028], [0.066, 0.039, 0.092, 0.07, lx, 0.022], [0.09, 0.037, 0.055, 0.058, lx, 0.006], [0.12, 0.036, 0.042, 0.046, lx, -0.008]], close ? 14 : 8, leg, 4);
    } else loft([[0, 0.046, 0.16, 0.075, lx, 0.02], [0.1, 0.042, 0.055, 0.06, lx, 0]], 4, leg, 4);
    // ---- Sleeve with a round shoulder, hand with a thumb.
    loft(close
      ? [[0.905, 0.03, 0.033, 0.033, a(0.196), 0.004], [0.9, 0.037, 0.041, 0.041, a(0.196), 0.004], [0.94, 0.037, 0.04, 0.041, a(0.197), 0.003], [1.02, 0.04, 0.043, 0.044, a(0.198)], [1.1, 0.042, 0.044, 0.045, a(0.197)], [1.15, 0.042, 0.045, 0.047, a(0.196)], [1.2, 0.043, 0.047, 0.047, a(0.195)],
        [1.28, 0.046, 0.051, 0.05, a(0.191)], [1.35, 0.05, 0.057, 0.057, a(0.183)], [1.39, 0.053, 0.059, 0.06, a(0.174), -0.002], [1.42, 0.052, 0.054, 0.057, a(0.163), -0.004], [1.442, 0.042, 0.042, 0.047, a(0.15), -0.007], [1.456, E, E, E, a(0.125), -0.01]]
      : fine
        ? [[0.9, 0.036, 0.04, 0.04, a(0.196), 0.004], [1.08, 0.043, 0.045, 0.046, a(0.198)], [1.2, 0.043, 0.047, 0.047, a(0.195)], [1.35, 0.051, 0.057, 0.057, a(0.184)], [1.427, 0.05, 0.053, 0.055, a(0.165)], [1.458, E, E, E, a(0.135)]]
        : [[0.84, 0.033, 0.04, 0.04, a(0.196)], [1.16, 0.045, 0.048, 0.048, a(0.196)], [1.45, 0.045, 0.055, 0.055, a(0.165)]], close ? 12 : fine ? 7 : 4, arm, 0);
    if (close) [[-0.012, 0.758], [0.0052, 0.741], [0.0224, 0.735], [0.0396, 0.744]].forEach(([z, tip], i) => { // four fingers, half curled towards the palm
      const top = 0.823, at = (t) => top + (tip - top) * t, r = i ? 0.0085 : 0.0074;
      loft([[at(1), E, E, E, a(0.171), z + 0.003], [at(0.93), r * 0.75, r * 0.72, r * 0.72, a(0.174), z + 0.003], [at(0.6), r * 0.95, r * 0.93, r * 0.93, a(0.185), z + 0.002], [at(0.25), r * 1.1, r, r, a(0.193), z], [at(-0.1), r * 1.1, r, r, a(0.194), z]], 6, arm, 7);
    });
    if (fine) loft(close
      ? [[0.808, 0.006, 0.026, 0.02, a(0.194), 0.0135], [0.814, 0.0125, 0.034, 0.028, a(0.195), 0.0125], [0.835, 0.0155, 0.038, 0.032, a(0.196), 0.008], [0.865, 0.0175, 0.034, 0.028, a(0.197), 0.004], [0.89, 0.02, 0.024, 0.024, a(0.197), 0.004], [0.93, 0.022, 0.026, 0.026, a(0.197), 0.003]]
      : [[0.74, 0.006, 0.02, 0.018, a(0.187), 0.02], [0.82, 0.016, 0.039, 0.032, a(0.195), 0.008], [0.92, 0.022, 0.026, 0.026, a(0.197), 0.003]], close ? 9 : 6, arm, 7);
    if (close) loft([[0.796, E, E, E, a(0.184), 0.054], [0.803, 0.008, 0.009, 0.009, a(0.185), 0.053], [0.83, 0.0095, 0.0105, 0.0105, a(0.189), 0.047], [0.862, 0.011, 0.012, 0.012, a(0.194), 0.032], [0.88, E, E, E, a(0.197), 0.018]], 6, arm, 7);
  }

  // ---- What only some wear: coat skirt, skirt, hood, backpack.
  const skirt = close ? 20 : fine ? 12 : 6;
  loft(fine ? [[0.5, 0.19, 0.14, 0.16], [0.504, 0.205, 0.152, 0.172], [0.62, 0.197, 0.143, 0.164], [0.75, 0.188, 0.132, 0.15], [0.87, 0.178, 0.12, 0.137], [1.0, 0.164, 0.113, 0.12]] : [[0.5, 0.22, 0.17, 0.18], [0.95, 0.185, 0.13, 0.14]], skirt, 6, 0, -10 - TOP.COAT);
  loft(fine ? [[0.5, 0.18, 0.13, 0.14], [0.504, 0.198, 0.147, 0.156], [0.66, 0.188, 0.133, 0.146], [0.765, 0.176, 0.119, 0.131], [0.79, 0.158, 0.1, 0.11], [0.92, 0.148, 0.093, 0.103]] : [[0.5, 0.21, 0.155, 0.165], [0.9, 0.175, 0.12, 0.13]], skirt, 6, 1, -20 - LEGS_IN.SKIRT);
  if (fine) loft([[1.33, E, E, E, 0, -0.112], [1.345, 0.06, 0.02, 0.022, 0, -0.118], [1.4, 0.102, 0.03, 0.042, 0, -0.106], [1.455, 0.106, 0.052, 0.058, 0, -0.082], [1.5, 0.088, 0.05, 0.066, 0, -0.05], [1.528, 0.077, 0.052, 0.06, 0, -0.03], [1.52, 0.066, 0.04, 0.048, 0, -0.03]], close ? 14 : 8, 0, 0, -10 - TOP.HOODIE);
  // Collar of a coat: stands around the neck, folds over and ends in two points at the throat.
  if (fine) {
    const C = close ? 24 : 12, rows = close ? [[1.458, 0.131, 1], [1.462, 0.137, 1], [1.53, 0.083, 0], [1.537, 0.076, 0], [1.531, 0.07, 0], [1.488, 0.066, 0]] : [[1.462, 0.137, 1], [1.534, 0.074, 0], [1.488, 0.066, 0]];
    skin(rows.length, C, (r, c) => {
      const a = ((c + 0.5) / C) * Math.PI * 2, front = Math.acos(Math.max(-1, Math.min(1, Math.sin(a)))), [y, w, low] = rows[r]; // front: angle from the throat
      const open = bell(front, 0.55), s = Math.sin(a);
      return [Math.cos(a) * w, y - 0.03 * open - low * (0.05 * bell(front - 0.5, 0.3) - 0.02 * bell(front, 0.2)), s * w * (s > 0 ? (low ? 0.86 : 0.88) : low ? 0.86 : 1.05) - 0.007 + low * (s > 0 ? 0.007 : 0)];
    }, 0, 0.15, -10 - TOP.COAT);
  }
  loft(fine
    ? [[0.98, E, E, E, 0, -0.18], [0.985, 0.115, 0.055, 0.06, 0, -0.18], [1.02, 0.132, 0.065, 0.082, 0, -0.18], [1.2, 0.138, 0.07, 0.092, 0, -0.18], [1.34, 0.128, 0.065, 0.078, 0, -0.175], [1.42, 0.092, 0.05, 0.05, 0, -0.16], [1.44, E, E, E, 0, -0.15]]
    : [[1.0, 0.12, 0.07, 0.08, 0, -0.18], [1.42, 0.09, 0.05, 0.05, 0, -0.16]], close ? 14 : fine ? 8 : 4, 7, 5, F_PACK);
  if (close) for (const side of [1, -1]) skin(9, 4, (r, c) => { // straps, from the top of the bag over the shoulder to under the arm
    const t = r / 8, a = -0.5 + t * 3.3, y = 1.3 + 0.165 * Math.cos(a - 0.35), z = -0.02 + 0.15 * Math.sin(a - 0.35), w = [-0.017, 0.017, 0.017, -0.017][c], o = c < 2 ? 0.004 : 0;
    return [side * (0.103 + 0.02 * t) + w, y + o, z + o * Math.sign(z)];
  }, 0, 5, F_PACK);

  // ---- Shoulder bag on the right hip, its strap across the body from the left shoulder. Not drawn far away.
  if (fine) {
    const n = close ? 22 : 12, girth = [[0.9, 0.172, 0.114, 0.13], [1.1, 0.15, 0.111, 0.104], [1.3, 0.169, 0.123, 0.117], [1.4, 0.178, 0.104, 0.115], [1.458, 0.145, 0.074, 0.097], [1.49, 0.1, 0.064, 0.085]];
    skin(n + 1, 4, (r, c) => {
      const a = (r / n) * Math.PI * 2, t = (Math.cos(a) + 1) / 2, across = [-1, 1, 1, -1][c] * 0.013, out = c < 2 ? 0.01 : 0.002;
      const x0 = -0.15 + 0.245 * t, y0 = 0.985 + 0.487 * t ** 0.9, x = x0 + across * 0.9, y = y0 - across * 0.45;
      let i = 1;
      while (i < girth.length - 1 && girth[i][0] < y) i++;
      const A = girth[i - 1], B = girth[i], k = Math.max(0, Math.min(1, (y - A[0]) / (B[0] - A[0]))), at = (j) => A[j] + (B[j] - A[j]) * k;
      const z = Math.sqrt(Math.max(0, 1 - (x / at(1)) ** 2)) * at(Math.sin(a) > 0 ? 2 : 3) + out;
      return [x, y + (t > 0.93 ? out : 0), z * Math.sign(Math.sin(a) || 1) * Math.min(1, Math.abs(Math.sin(a)) * 4)];
    }, 0, 5, F_BAG);
    const box = [0.105, 0.028];
    loft([[0.83, E, E, E], [0.832, 0.97, 0.8], [0.85, 1, 1], [0.96, 1, 1.05], [1.0, 0.97, 0.8], [1.004, E, E, E]].map(([y, w, d]) => [y, w * box[0] * 1.25, d * box[1] * 1.35, d * box[1] * 1.35, -0.09, -0.154]), close ? 12 : 8, 0, 5, F_BAG);
  }
  // ---- Carrier bag in the right hand: four sides, open at the top, two handles. The shader keeps it hanging down.
  const side4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]], bag = (rows) => skin(rows.length, 4, (r, c) => { const [y, w, d] = rows[r]; return [-0.225 + side4[c][0] * d, y, side4[c][1] * w]; }, 4, 12, F_TOTE);
  bag(fine ? [[0.29, 0.001, 0.001], [0.29, 0.135, 0.05], [0.44, 0.145, 0.056], [0.6, 0.142, 0.042], [0.597, 0.138, 0.038], [0.42, 0.13, 0.04]] : [[0.29, 0.135, 0.05], [0.6, 0.142, 0.045]]);
  if (fine) for (const x of [-0.262, -0.19]) for (const s of [1, -1]) skin(3, 4, (r, c) => {
    const [y, z, dx] = [[0.57, 0.075, 0], [0.7, 0.05, 0.5], [0.765, 0.012, 1]][r], [i, j] = side4[c];
    return [x + (-0.196 - x) * dx + i * 0.002, y, s * z + j * 0.006];
  }, 4, 12, F_TOTE);

  // ---- Umbrella, held in the left hand: canopy (outside, inside) and handle.
  const U = fine ? 8 : 6, dome = [[1.9, 0.5, 0.5, 0.5, 0.12, 0.08], [2.02, 0.36, 0.36, 0.36, 0.12, 0.08], [2.09, 0.18, 0.18, 0.18, 0.12, 0.08], [2.11, E, E, E, 0.12, 0.08]].filter((_, i) => fine || i !== 2);
  loft(dome, U, 8, 8, F_UMBRELLA);
  if (fine) loft(dome.map(([y, ...o]) => [y - 0.01, ...o]).reverse(), U, 8, 8, F_UMBRELLA);
  if (fine) loft([[1.2, 0.012, 0.012, 0.012, 0.208, 0.27], [2.16, 0.007, 0.007, 0.007, 0.12, 0.08]], 4, 8, 4, F_UMBRELLA);

  // ---- Striped picnic rug, 1.8 x 1.7 m, spread around the origin.
  for (let i = 0; i < 6; i++) {
    const base = pos.length / 3, x0 = -0.9 + i * 0.3;
    for (const [x, z] of [[x0, -0.85], [x0 + 0.3, -0.85], [x0, 0.85], [x0 + 0.3, 0.85]]) { pos.push(x, 0, z); part.push(9, i % 2 ? 10 : 9, 0); }
    index.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }

  // What stands on it when there is company: a basket with a lid, a flask, two cups.
  if (fine) {
    const n = close ? 12 : 8;
    loft([[0, 0.12, 0.09], [0.01, 0.13, 0.1], [0.14, 0.155, 0.12], [0.155, 0.165, 0.13], [0.175, 0.15, 0.115], [0.185, E, E]].map(([y, w, d]) => [y, w, d, d, 0, 0.02]), n, 9, 12, 1);
    loft([[0, 0.036, 0.036], [0.19, 0.036, 0.036], [0.2, 0.027, 0.027], [0.255, 0.027, 0.027], [0.257, E, E]].map(([y, w, d]) => [y, w, d, d, 0.06, -0.17]), n, 9, 6, 1);
    for (const [x, z] of [[-0.06, -0.2], [-0.03, 0.24]]) loft([[0, 0.026, 0.026], [0.075, 0.034, 0.034], [0.072, 0.029, 0.029], [0.05, E, E]].map(([y, w, d]) => [y, w, d, d, x, z]), n, 9, 11, 1);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Sleeve and torso share the light of one rounded shoulder, so the joint between them does not show.
  if (fine) {
    const n = g.attributes.normal, v = new THREE.Vector3(), o = new THREE.Vector3(), ramp = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n.count; i++) {
      const bone = part[i * 3], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], arm = bone === 3 || bone === 4;
      if (part[i * 3 + 1] !== 0 || part[i * 3 + 2] !== 0 || !(arm || bone === 0)) continue;
      const w = ramp(y, 1.3, 1.4) * (arm ? 1 : ramp(Math.abs(x), 0.09, 0.145) * (1 - ramp(y, 1.46, 1.49)));
      if (w <= 0) continue;
      o.set(x / 0.052, (y - 1.2) / 0.062, z / 0.0125).normalize();
      v.fromBufferAttribute(n, i).lerp(o, w).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return g;
}

// ---------- Both shaders: patterns and colours of the clothes.
const CLOTHES_GLSL = /* glsl */`
/** What a top is made of or printed with, from its type and the seed: 0 plain, 1 stripes, 2 colour block, 3 checks,
 *  4 print on the chest, 5 rib knit, 6 collar, 7 quilted, 8 light yoke, 9 double-breasted, 10 belt. */
float pplKind(float top, float seed) {
  float k = fract(seed * 23.3);
  if (top < 0.5) return k < 0.18 ? 1.0 : k < 0.3 ? 2.0 : k < 0.44 ? 3.0 : k < 0.58 ? 4.0 : 0.0;
  if (top < 1.5) return k < 0.16 ? 1.0 : k < 0.3 ? 2.0 : k < 0.58 ? 5.0 : k < 0.76 ? 6.0 : 0.0;
  if (top < 2.5) return k < 0.22 ? 3.0 : 0.0;
  if (top < 3.5) return k < 0.34 ? 7.0 : k < 0.56 ? 8.0 : 0.0;
  return k < 0.4 ? 9.0 : k < 0.7 ? 10.0 : 0.0;
}
/** The second colour of a top: light on dark cloth, dark on light. */
vec3 pplSecond(vec3 c, float seed) {
  return dot(c, vec3(0.3, 0.6, 0.1)) < 0.16 ? mix(vec3(0.62, 0.59, 0.53), c, 0.12) : fract(seed * 31.7) < 0.6 ? vec3(0.02, 0.028, 0.055) : c * 0.3;
}
vec3 pplDye(float x) { return 0.42 + 0.2 * cos(6.2831 * (fract(x) + vec3(0.0, 0.33, 0.67))); }
`;

// ---------- Vertex shader: build, clothes and pose.
export const POSE_GLSL = /* glsl */`${CLOTHES_GLSL}
attribute vec3 aPart;
attribute vec4 aAnim; // phase, amplitude 0..1, pose (1 phone, 2 talking, 3/4/5 sitting + how far up (fraction)), seed
attribute vec4 aLook; // accessory flags + how far dissolved (fraction), head scale, offset to the nearest lamp
attribute vec4 aCol;  // packed sRGB: top, legs, skin, hair
attribute vec4 aBody; // 0 broad shoulders .. 1 broad hips, belly, hair style, type of top + 8 * type of legs
uniform float uTime;
uniform float uWet;
void pplTurn(inout vec3 p, inout vec3 n, float y0, float a) { // + swings the lower end forward
  float s = sin(a), c = cos(a);
  p.y -= y0;
  p = vec3(p.x, p.y * c + p.z * s, p.z * c - p.y * s);
  n = vec3(n.x, n.y * c + n.z * s, n.z * c - n.y * s);
  p.y += y0;
}
void pplYaw(inout vec3 p, inout vec3 n, float a) {
  float s = sin(a), c = cos(a);
  p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
  n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
}
/** Shoulder and elbow angle that bring the palm to a point so far ahead of the shoulder and below it. Upper arm 0.26, forearm to the palm 0.29. */
vec2 pplReach(vec2 to) {
  float l = min(length(to), 0.546), elbow = acos(clamp((l * l - 0.1517) / 0.1508, -1.0, 1.0));
  return vec2(atan(to.x, to.y) - asin(clamp(0.29 * sin(elbow) / l, -1.0, 1.0)), elbow);
}
float pplBell(float d, float w) { d /= w; return exp(-d * d); }
/** Hip angle of a leg while walking. */
float pplHip(float a, float amp) { return ${SWING.toFixed(3)} * amp * sin(a) + amp * (0.08 + 0.95 * max(0.0, cos(a))) * 0.28; }
#ifdef PEOPLE_RIDE
${RIDE_GLSL}
#endif
void pplPose(inout vec3 p, inout vec3 n) {
  float bone = aPart.x, amp = aAnim.y, ph = aAnim.x, idle = uTime + aAnim.w;
  float legs = floor(aBody.w / 8.0), top = aBody.w - 8.0 * legs, worn = aPart.z;
  bool on = (bone > 8.5) == (aLook.x >= 32.0);
  if (worn > 0.5) on = on && mod(floor(aLook.x / worn), 2.0) > 0.5 && (worn < 15.5 || uWet > 0.5);
  else if (worn < -19.5) on = on && abs(legs + worn + 20.0) < 0.5;
  else if (worn < -9.5) on = on && abs(top + worn + 10.0) < 0.5;
  else if (worn < -7.5) on = on && (aBody.z < 1.5 || (aBody.z > 3.5 && aBody.z < 5.5));
  else if (worn < -0.5) on = on && abs(aBody.z + worn + 1.0) < 0.5;
  if (!on) { p = vec3(0.0, 1.2, 0.0); return; }
  if (aAnim.z > 4.995 && fract(aAnim.z) < 0.5 && worn > 0.5 && worn < 4.5 && bone < 8.5) { // sitting on a chair: the bag stands beside the left shin
    vec3 foot = worn > 3.5 ? vec3(0.0, 0.98, -0.18) : worn > 1.5 ? vec3(-0.225, 0.29, 0.0) : vec3(-0.09, 0.83, -0.154);
    p -= foot;
    bool strap = bone < 0.5 && (worn > 3.5 || abs(p.x) > 0.135 || abs(p.z) > 0.045 || p.y > 0.176);
    if (strap) p = vec3(0.0, 0.1, 0.0); // tucked in
    if (worn < 1.5 || worn > 3.5) { p.xz = vec2(-p.z, p.x); n.xz = vec2(-n.z, n.x); }
    p += vec3(0.29, 0.0, 0.27);
    return;
  }
  bool umbrella = uWet > 0.5 && aLook.x >= 16.0, tote = aLook.x < 32.0 && mod(floor(aLook.x / 2.0), 2.0) > 0.5, pack = mod(floor(aLook.x / 4.0), 2.0) > 0.5;
  vec3 hangs = vec3(0.0);
  if (worn > 1.5 && worn < 2.5) { vec3 hand = vec3(-0.196, 0.765, 0.008); hangs = p - hand; p = hand; } // the bag follows the hand, upright

  // Build: shoulders, waist, hips, chest, belly.
  float f = aBody.x, arm = bone > 2.5 && bone < 4.5 ? 1.0 : 0.0;
  if (bone < 0.5 && worn == 0.0 && top < 2.5 && p.y > 1.44) p.y -= 0.036 * smoothstep(1.44, 1.5, p.y) * smoothstep(-0.03, 0.055, p.z); // necklines dip at the throat
  if (bone > 4.5 && bone < 5.5 && aPart.y < 2.5) p.xz *= 1.0 - vec2(0.05 + 0.17 * f, 0.1 * f) * (1.0 - smoothstep(1.53, 1.58, p.y)); // slimmer necks
  if (bone < 0.5 || (bone > 5.5 && bone < 7.5)) {
    p.x *= 1.0 + mix(0.03, -0.075, f) * smoothstep(1.15, 1.38, p.y) - f * 0.1 * pplBell(p.y - 1.1, 0.12) + f * 0.035 * pplBell(p.y - 0.9, 0.12);
    if (bone < 6.5 && p.z > 0.0) p.z += f * 0.024 * pplBell(p.y - 1.29, 0.06) * pplBell(abs(p.x) - 0.07, 0.055) + aBody.y * 0.075 * pplBell(p.y - 1.03, 0.14) * (1.0 - 9.0 * p.x * p.x);
    p.x *= 1.0 + 0.1 * aBody.y * pplBell(p.y - 1.0, 0.18);
  }
  float still = aAnim.z > 2.9 ? 0.0 : max(0.0, 1.0 - amp), shape = fract(aAnim.w * 9.1);
  // No two pairs of shoulders alike: from square to sloping.
  float slope = 0.02 * shape + 0.006 * f;
  if (arm > 0.5) p.y -= slope; else if (bone < 0.5 || abs(bone - 7.0) < 0.5) p.y -= slope * smoothstep(0.07, 0.17, abs(p.x)) * smoothstep(1.24, 1.4, p.y);
  if (arm > 0.5) {
    float s = sign(p.x), cx = s * 0.196;
    p.x = cx + (p.x - cx) * (1.0 - 0.14 * f) - s * mix(-0.004, 0.017, f);
    p.z *= 1.0 - 0.1 * f;
    if (top < 0.5 && aPart.y < 0.5 && p.y < 1.21) { float w = mix(0.61, 0.84, smoothstep(0.92, 1.07, p.y)); p.x = cx + (p.x - cx) * w; p.z *= w; } // bare arm, narrow at the wrist
    // Arms hang a little away from the body.
    p.x += s * (1.42 - p.y) * (0.035 + 0.05 * aBody.y) * (1.0 - smoothstep(1.4, 1.44, p.y));
  }
  if (bone > 0.5 && bone < 2.5) {
    bool bare = legs > 1.5 && aPart.y < 1.5 && p.y < (legs > 2.5 ? 0.7 : 0.52); // a leg, not a trouser leg: ankle, calf, knee
    float w = bare ? (mix(0.66, 0.95, smoothstep(0.1, 0.3, p.y)) - 0.08 * pplBell(p.y - 0.455, 0.05)) * mix(1.02, 0.94, f) : legs > 1.5 ? 1.0 : mix(1.05, 0.95, f);
    float cx = sign(p.x) * 0.086;
    w *= 1.0 - 0.14 * smoothstep(0.76, 0.84, p.y) * (aAnim.z > 2.9 ? 0.0 : 1.0); // slimmer where the top hangs over it
    p.x = cx + (p.x - cx) * w; if (p.y > 0.1 || bare) p.z *= w;
    if (bare) p.z -= 0.013 * pplBell(p.y - 0.33, 0.09) * smoothstep(0.02, -0.03, p.z);
  }
  if (aLook.x >= 8.0 && mod(floor(aLook.x / 8.0), 2.0) > 0.5 && aPart.y > 2.5 && aPart.y < 3.5 && p.y > 1.675) { p.xz *= 0.86; p.y -= 0.03 * smoothstep(1.7, 1.8, p.y); } // hair under the hat
#ifdef PEOPLE_DETAIL
  else if (aPart.y > 2.5 && aPart.y < 3.5) { // more or less of it, and nobody's lies the same
    vec4 k = fract(aAnim.w * vec4(5.9, 7.3, 13.1, 16.7)) * 6.2831;
    float up = smoothstep(1.66, 1.75, p.y);
    p.xz *= 1.0 + 0.035 * sin(k.x) * up + 0.05 * sin(p.x * 55.0 + k.y) * sin(p.z * 48.0 + k.z) * sin(p.y * 42.0 + k.w) + 0.02 * sin(p.x * 130.0 + k.z) * sin(p.z * 110.0 + p.y * 60.0 + k.x);
    p.y += up * (0.004 + 0.006 * sin(k.x) + 0.005 * sin(p.x * 60.0 + k.w) * sin(p.z * 45.0 + k.y));
  }
#endif
  if (aBody.z > 1.5 && aBody.z < 3.5 && aPart.y > 1.5 && aPart.y < 2.5 && p.z < 0.02 && p.y > 1.6) p.x = clamp(p.x, -0.07, 0.07); // ears under long hair
#ifdef PEOPLE_RIDE
  pplRide(p, n); return;
#endif

  float sit = aAnim.z > 2.9 ? 1.0 - smoothstep(0.0, 0.98, fract(aAnim.z)) : 0.0, run = clamp(amp * 5.0 - 5.0, 0.0, 1.0);
  float rest = (fract(aAnim.w * 5.7) < 0.5 ? -1.0 : 1.0) * smoothstep(0.1, 0.5, abs(sin(idle * 0.11))); // standing: which leg carries the weight, + the right one (x < 0)
  // Nobody stands like the next one either: feet apart or together, where the free foot goes, how far the shoulders are turned.
  vec4 stance = fract(aAnim.w * vec4(6.7, 12.1, 18.3, 22.9));
  float apart = still * (0.075 * stance.x * (1.0 - 0.5 * f) - 0.008);
  bool lounge = aAnim.z > 3.995 && aAnim.z < 4.995, bench = aAnim.z > 4.995, quiet = aAnim.z > 5.995 && aAnim.z < 6.995; // pose 6: like 5, both hands resting on the lap (trams.js); 7: like 5, no table in front
  // On a chair or bench nobody sits like the next one: 0 to 0.3 hands forward, to 0.55 in the lap, to 0.8 arms folded in front, then chin on a hand.
  float manner = bench && !quiet ? fract(aAnim.w * 13.7) : -1.0;
  // On a bench: hands on the thighs, together in the lap, arms folded, or bent forward with the elbows on the knees.
  bool open = aAnim.z > 6.995, over = open && manner > 0.8;
  // Legs: one over the other, or knees apart; the rest keep them side by side.
  float legsSit = manner >= 0.0 ? fract(aAnim.w * 21.1) : 1.0;
  float cross = legsSit < 0.36 && !over ? (fract(aAnim.w * 31.7) < 0.5 ? -1.0 : 1.0) : 0.0; // the side of the leg on top
  float spread = manner < 0.0 || cross != 0.0 ? 0.0 : over ? 0.22 : legsSit > 0.62 ? (0.12 + 0.6 * (legsSit - 0.62)) * (1.0 - 0.75 * f) : 0.0;
  float slouch = 0.17 * fract(aAnim.w * 3.3) * (1.0 - run); // some backs are straighter than others
  float tilt = over ? -0.42 : open ? (manner > 0.6 ? 0.1 : 0.05 + 0.09 * stance.x) : manner > 0.55 ? -0.13 : manner > 0.0 ? 0.13 - 0.35 * manner : bench ? 0.06 : lounge ? 0.27 : -0.12; // sitting: + leans back
  float swing = ${SWING.toFixed(3)} * amp, walk = min(1.0, amp);
  // Nobody walks like the next one: how far the arms swing, how bent they are, how much the body sways, how far it leans.
  // Not with both hands or one on a handle, which the pram or suitcase has worked out already.
  vec4 gait = aAnim.z > 2.6 && aAnim.z < 2.9 ? vec4(0.5, 0.0, 0.27, 0.36) : fract(aAnim.w * vec4(7.7, 11.3, 15.1, 23.9));
  if (bone > 0.5 && bone < 2.5) {
    float s = sign(p.x), cx = s * 0.086, low = (1.0 - smoothstep(0.1, 0.6, p.y)) * (1.0 - sit) * (1.0 - run);
    p.x -= cx; pplYaw(p, n, s * (0.04 + 0.26 * fract(aAnim.w * 9.7)) * low); // toes turned out, some hardly, some a lot
    p.x += cx + s * mix(0.018, -0.022, gait.w * 0.5 + 0.5 * f) * walk * low; // steps wide apart or on a line
    float a = ph + (bone > 1.5 ? 3.14159 : 0.0);
    float knee = amp * (0.08 + 0.95 * max(0.0, cos(a)));
    float bend = bench ? 1.343 : lounge ? 0.12 + 0.5 * step(0.5, fract(aAnim.w + bone * 0.37)) : 1.28; // sitting: thigh and shin meet the ground
    float hip = mix(pplHip(a, amp), bench ? 1.343 : lounge ? 1.5 + bend * 0.47 : 2.12, sit);
    if (manner >= 0.0) { // a foot forward or drawn in under the seat, the thigh a little lower so that it still reaches the ground
      float to = mix(-0.42, 0.32, fract(aAnim.w * (bone > 1.5 ? 17.3 : 11.9)));
      hip -= 0.5 * to * to * sit; bend = 1.343 + to;
      if (cross == s) { hip = mix(hip, 1.72, sit); bend = 1.47; } // on top: the shin hangs down past the other knee
      else if (cross != 0.0) { hip = mix(hip, 1.3, sit); bend = 1.3; }
    }
    knee = mix(knee, bend, sit);
    p.x *= 1.0 - 0.13 * sit * smoothstep(0.66, 0.84, p.y); // the top of the thigh goes in under the jumper, not out through its side
    if (still > 0.0 && (bone > 1.5) != (rest > 0.0)) { // the leg that rests: bent at the knee, a bit ahead or out to the side
      knee += (0.3 + 0.3 * stance.y) * still * abs(rest); hip += (0.17 + 0.3 * stance.y * stance.z) * still * abs(rest); p.x += s * (0.02 + 0.05 * (1.0 - stance.z)) * still * abs(rest) * smoothstep(0.9, 0.0, p.y);
    }
    p.x += s * apart * smoothstep(0.92, 0.05, p.y);
    // The foot stays flat while it carries the weight, rolls off the toes, and lands on the heel.
    float ankle = mix((knee - hip) * max(still, smoothstep(0.35, -0.35, cos(a) + 0.5 * sin(a))) + 0.12 * walk * max(0.0, cos(a)), lounge ? 0.0 : knee - hip - (cross == s ? 0.35 : 0.0), sit);
    pplTurn(p, n, 0.085, ankle * (1.0 - smoothstep(0.07, 0.115, p.y)));
    pplTurn(p, n, 0.48, -knee * (1.0 - smoothstep(0.42, 0.54, p.y)));
    pplTurn(p, n, 0.90, hip);
    if (sit > 0.0 && manner >= 0.0) { p.x -= cx; pplYaw(p, n, s * (cross == s ? -0.62 : cross != 0.0 ? -0.2 : spread) * sit); p.x += cx; }
  } else if (arm > 0.5) {
    bool right = bone > 3.5;
    float a = ph + (right ? 0.0 : 3.14159), up = -0.85 * swing * sin(a), elbow = mix(0.16 + 0.2 * amp - 0.22 * walk * sin(a), 1.6, run);
    float much = mix(0.25 + 1.35 * gait.x, 1.0, run) * mix(1.0, right ? 0.75 + 0.5 * gait.z : 1.25 - 0.5 * gait.z, 1.0 - run); // one arm more than the other
    up = up * much + 0.06 * walk * (gait.y - 0.5); elbow += (0.65 * gait.y * gait.y - 0.12 * (1.0 - much) * sin(a)) * walk * (1.0 - run);
    if (aAnim.z > 0.5 && aAnim.z < 1.5 && right) { up = 0.35; elbow = 1.75; }
    if (umbrella && !right) { up = 0.1; elbow = 2.1; }
    if (aAnim.z < -0.5 && !right) { up = -4.0 * (aAnim.z + 1.0); elbow = 3.1 - up; } // pose -1 - up / 4: holding a rail overhead (trams.js)
    if (aAnim.z > 2.6 && aAnim.z < 2.8) { // pushing a pram: the hand goes to the handle, wherever it is (people/pram.js)
      vec2 to = vec2(0.29, 0.345 - 4.0 * (aAnim.z - 2.7));
      vec2 bent = pplReach(to); up = bent.x; elbow = bent.y;
    }
    if (right && aAnim.z > 2.81 && aAnim.z < 2.89) { // pulling a suitcase, or one hand on it: people/luggage.js
      float t = smoothstep(2.82, 2.88, aAnim.z);
      vec2 to = mix(vec2(-0.19, 0.51), vec2(0.28, 0.41), t);
      vec2 bent = pplReach(to); up = bent.x; elbow = bent.y;
    }
    if (sit > 0.0) { // hands in the lap, leaning back on them, or arms around the knees; now and then a gesture
      float w = right ? smoothstep(0.55, 0.9, sin(idle * 0.5)) * (0.7 + 0.3 * sin(idle * 2.3)) : 0.0;
      up = mix(up, mix(bench ? 0.3 : lounge ? -0.62 : 0.75, 0.5, w), sit); elbow = mix(elbow, mix(bench ? 0.95 : lounge ? 0.05 : 0.45, 1.3, w), sit);
    }
    if (quiet) { up = 0.2; elbow = 0.92; }
    float fold = quiet ? 0.32 : 0.0, aside = 0.0;
    if (manner > 0.3) {
      vec3 arms = manner < 0.55 ? vec3(0.12, 0.98, 0.45) : manner < 0.8 ? vec3(right ? 0.5 : 0.56, 0.86, right ? 0.95 : 1.05)
        : right == (manner > 0.9) ? vec3(0.66, 2.5, 0.5) : vec3(0.5, 0.86, 1.0); // upper arm, elbow, forearm turned in
      if (open) arms = vec3(right ? 0.16 : 0.24, right ? 1.42 : 1.26, right ? 1.42 : 1.36);
      up = mix(up, arms.x, sit); elbow = mix(elbow, arms.y, sit); fold = arms.z * sit;
    }
    if (open && (manner < 0.6 || over)) { // the hand goes to its place, however the back leans: height above the ground, how far ahead
      vec3 at = over ? vec3(right ? 0.44 : 0.41, 0.62, 0.5) : manner < 0.3 ? vec3(0.3 + 0.06 * stance.y, 0.65, 0.25) : vec3(0.21, right ? 0.66 : 0.64, 0.62);
      if (cross != 0.0) at = right ? vec3(0.27, 0.74, 0.6) : vec3(0.25, 0.71, 0.6);
      at.y += 0.325;
      float c = cos(slouch), o = -sin(slouch); at.y -= 1.16; at.xy = vec2(at.x * c + at.y * o, at.y * c - at.x * o); at.y += 1.16;
      c = cos(tilt); o = sin(tilt); at.y -= 0.9; at.xy = vec2(at.x * c + at.y * o, at.y * c - at.x * o); at.y += 0.9;
      vec2 bent = pplReach(vec2(at.x, 1.41 - at.y));
      up = mix(up, bent.x, sit); elbow = mix(elbow, bent.y, sit); fold = at.z * sit;
    }
    float lower = 1.0 - smoothstep(1.09, 1.21, p.y), habit = fract(aAnim.w * 13.7);
    bool talks = aAnim.z > 1.5 && aAnim.z < 2.5;
    if (tote && right && run <= 0.0) { up *= 0.5; elbow = 0.1; }
    else if ((abs(aAnim.z) < 0.5 || talks) && run <= 0.0 && !(umbrella && !right)) {
      float pocket = (habit < 0.3 ? 1.0 : 0.0) * mix(still, 1.0, step(habit, 0.12)); // some walk like that too
      up = mix(up, -0.2, pocket); elbow = mix(elbow, 0.62, pocket); fold = 0.42 * pocket;
      if (habit > 0.3 && habit < 0.62 && !umbrella) {
        bool one = right == (stance.y < 0.5 && mod(aLook.x, 2.0) < 0.5); // not the arm above the shoulder bag
        // One hand in a pocket, one on the hip, or both held behind the back; the other arm hangs, a little bent.
        vec4 arms = habit < 0.44 ? (one ? vec4(-0.2, 0.62, 0.42, 0.0) : vec4(0.02, 0.3, 0.1, 0.02))
          : habit < 0.53 || pack ? (one ? vec4(0.0, 1.27, 1.39, 0.6) : vec4(0.03, 0.25, 0.1, 0.03)) : vec4(-0.08, right ? 0.78 : 0.7, 1.95, 0.02);
        float w = smoothstep(0.6, 1.0, still);
        up = mix(up, arms.x, w); elbow = mix(elbow, arms.y, w); fold = arms.z * w; aside = arms.w * w;
      }
      float crossed = habit > 0.8 && !umbrella && !tote ? smoothstep(0.7, 1.0, still) : 0.0;
      up = mix(up, right ? 0.16 : 0.24, crossed); elbow = mix(elbow, right ? 1.42 : 1.26, crossed); fold = mix(fold, right ? 1.42 : 1.36, crossed);
      if (talks) { // says something now and then, one or both hands beating time in front of the belly; listens in between
        float one = fract(aAnim.w * 4.9), says = smoothstep(-0.05, 0.3, sin(idle * 0.43)) * (one < 0.35 && right || one > 0.7 && !right ? 0.0 : 1.0);
        float beat = sin(idle * 3.1 + bone * 0.6) * sin(idle * 0.9), sweep = sin(idle * 1.3 + bone * 1.9);
        up = mix(up, 0.02 + 0.09 * sweep + 0.05 * beat, says); elbow = mix(elbow, 1.15 + 0.7 * fract(aAnim.w * 2.9 + bone * 0.31) + 0.3 * sweep + 0.18 * beat, says); fold = mix(fold, 0.72 - 0.4 * sweep, says); aside *= 1.0 - says;
      }
    }
    if (aAnim.z > 2.6 && aAnim.z < 2.8) { // palms down, a little closer together
      float cx = sign(p.x) * 0.2;
      p.x -= cx; pplYaw(p, n, -sign(cx) * 1.25 * (1.0 - smoothstep(0.88, 1.12, p.y))); p.x += cx;
      fold = 0.12;
    }
    pplTurn(p, n, 1.15, elbow * lower);
    if (fold > 0.0) { // forearm turned in, about the upper arm
      float cx = sign(p.x) * 0.2;
      p.x -= cx; pplYaw(p, n, -sign(cx) * fold * lower); p.x += cx;
    }
    pplTurn(p, n, 1.41, up);
    if (aside > 0.0) { // the elbow out to the side
      float c = cos(aside), o = sign(aPart.x - 3.5) * -sin(aside);
      vec2 at = vec2((bone > 3.5 ? -1.0 : 1.0) * 0.18, 1.41);
      float along = smoothstep(1.44, 1.36, p.y);
      p.xy = mix(p.xy, at + mat2(c, o, -o, c) * (p.xy - at), along); n.xy = mix(n.xy, mat2(c, o, -o, c) * n.xy, along);
    }
    p += hangs;
  } else if (bone > 4.5 && bone < 5.5) {
    float skull = smoothstep(1.5, 1.56, p.y); // the neck stays with the shoulders
    // No two heads alike: width, length of the face, jaw, chin and nose.
    vec4 h = fract(aAnim.w * vec4(6.1, 8.3, 10.7, 19.3)) - 0.5;
    float face = smoothstep(0.02, 0.06, p.z), low = 1.0 - smoothstep(1.56, 1.67, p.y);
    p.x *= 1.0 + skull * (0.11 * h.x + (0.17 * h.z - 0.05 * f) * pplBell(p.y - 1.585, 0.035));
    if (aPart.y < 2.5) p.z += face * (0.011 * h.w * pplBell(p.x, 0.013) * pplBell(p.y - 1.624, 0.017) + 0.01 * h.z * pplBell(p.y - 1.565, 0.018));
    p.y -= (0.016 * h.y + 0.004 * f) * low * skull + 0.015 + 0.012 * h.y + 0.01 * shape; // chin, and a short or a long neck
    p.y = 1.5 + (p.y - 1.5) * mix(1.0, aLook.y, skull); p.xz *= mix(1.0, aLook.y * mix(1.0, 0.955, f), skull);
    float yaw = (1.0 - 0.7 * walk) * 0.55 * sin(idle * 0.45) * sin(idle * 0.17);
    pplYaw(p, n, yaw * skull);
    pplTurn(p, n, 1.52, (0.8 * slouch + (over ? 0.3 * sit : 0.0)) * skull); // stays up when the back is bent
    if (aAnim.z > 0.5 && aAnim.z < 1.5) pplTurn(p, n, 1.52, -0.4 * skull); // looking at the phone
  }
  if ((bone < 0.5 || (bone > 5.5 && bone < 6.5)) && p.y < 0.92 && sit <= 0.0) { // cloth is pushed ahead by one thigh and drawn back by the other
    float side = mix(0.1, 0.03, run); // running, a thigh comes up right to its inner edge
    float h = mix(pplHip(ph + 3.14159, amp), pplHip(ph, amp), smoothstep(-side, side, p.x)) + 0.24 * still * abs(rest) * smoothstep(-0.06, 0.06, p.x * sign(rest)), ahead = smoothstep(-0.03, 0.03, p.z);
    h = mix(min(h, 0.0), max(h, 0.0), ahead);
    float drop = 0.92 - p.y;
    p.z += drop * sin(h) * (bone > 5.5 ? 1.0 : 1.15 + 0.4 * run * ahead) + drop * 0.12 * walk * (ahead * 2.0 - 1.0);
    p.y += drop * (1.0 - cos(h)) * 0.8;
  }
  if (sit > 0.0 && (bone < 0.5 || bone > 2.5)) pplTurn(p, n, 0.90, sit * tilt * (over && bone < 0.5 ? smoothstep(0.82, 1.05, p.y) : 1.0)); // bent forward, the hem stays on the seat
  if (bone < 0.5 || bone > 2.5) pplTurn(p, n, 0.90, -0.12 * run - 0.07 * gait.w * walk);
  if ((bone < 0.5 && p.y > 1.05) || (bone > 2.5 && bone < 8.5 && abs(bone - 6.0) > 0.5)) {
    pplTurn(p, n, 1.16, -slouch * (bone < 0.5 ? smoothstep(1.05, 1.36, p.y) : 1.0));
  }
  if (still > 0.0) { // weight on one leg: hips out to that side and up, shoulders the other way
    float lean = rest * still, at = p.x;
    p.x -= lean * (0.035 + 0.03 * stance.w) * smoothstep(0.05, 0.9, p.y) * (1.0 - 0.65 * smoothstep(1.0, 1.5, p.y));
    p.y += lean * at * (0.09 * smoothstep(1.15, 1.4, p.y) * (1.0 - smoothstep(1.48, 1.56, p.y)) - 0.07 * pplBell(p.y - 0.92, 0.14));
  }
  // Hips turn with the leading leg, shoulders the other way.
  pplYaw(p, n, walk * sin(ph) * mix(-0.05 - 0.08 * f, 0.03 + 0.09 * gait.x, smoothstep(0.92, 1.35, p.y)) * (1.0 - smoothstep(1.48, 1.55, p.y)));
  // Standing, the shoulders are turned a little against the feet, and the head looks ahead all the same.
  if (still > 0.0 && (aAnim.z < 2.6 && aAnim.z > -0.5)) pplYaw(p, n, 0.7 * (stance.z - 0.5) * still * (smoothstep(0.88, 1.32, p.y) - 0.75 * smoothstep(1.48, 1.55, p.y)));
  p.y += 0.05 * run * abs(cos(ph)) - (bench ? 0.325 : 0.8) * sit;
  // Hips sink as the legs spread, so the standing foot stays on the ground; a little sway.
  p.y -= 0.86 * (1.0 - cos(swing * sin(ph)));
  p.x += (max(0.0, 1.0 - amp) * (1.0 - sit) * 0.018 * sin(idle * 0.8) + (0.004 + 0.03 * gait.z * gait.z + 0.006 * f) * walk * cos(ph)) * p.y;
}
// Light from the nearest street lamp; reaches as far as the pool of light on the ground (sky-lamps.js).
vec3 pplLamp(vec3 p, vec3 n) {
  float r = dot(aLook.zw, aLook.zw) / 72.0;
  if (r >= 1.0) return vec3(0.0);
  vec3 to = normalize(vec3(aLook.z, 5.9 - p.y, aLook.w));
  float facing = max(0.0, dot(normalize(mat3(instanceMatrix) * n), to));
  return vec3(1.0, 0.70, 0.38) * (0.15 + 0.85 * facing) * (1.0 - r) * (1.0 - r) * 0.9;
}
vec3 pplUnpack(float v) {
  vec3 c = vec3(floor(v / 65536.0), floor(mod(v, 65536.0) / 256.0), mod(v, 256.0)) / 255.0;
  return pow(c, vec3(2.2));
}
/** Colour by slot; other: the colour that shows next to it (shirt under a jacket, skin next to cloth, hair on the head). */
vec3 pplColor(vec3 rest, out vec3 other) {
  float s = aPart.y, seed = aAnim.w, legs = floor(aBody.w / 8.0), top = aBody.w - 8.0 * legs;
  vec3 skin = s < 3.5 || abs(s - 7.0) < 0.5 ? pplUnpack(aCol.z) : vec3(0.0);
  other = skin;
  if (s < 0.5) { // short sleeves end above the elbow
    vec3 c = pplUnpack(aCol.x);
#ifdef PEOPLE_DETAIL
    vec3 shirt = fract(seed * 5.3) < 0.55 ? vec3(0.62, 0.6, 0.56) : fract(seed * 5.3) < 0.8 ? vec3(0.03, 0.035, 0.045) : pplDye(seed * 1.7) * 0.25 + 0.05;
    if (top > 1.5) other = shirt;
#else
    if (top < 0.5 && aPart.x > 2.5 && rest.y < 1.2) return skin;
    float kind = pplKind(top, seed); // too far away to see the pattern, but not its colour
    if (kind > 0.5 && kind < 1.5) c = mix(c, pplSecond(c, seed), 0.34);
    if (kind > 1.5 && kind < 2.5 && rest.y > 1.27) c = pplSecond(c, seed);
    if (kind > 7.5 && kind < 8.5 && rest.y > 1.33) c = c * 1.6 + 0.03;
#endif
    return c;
  }
#ifndef PEOPLE_DETAIL
  if (s < 1.5 && rest.y < 0.5 && legs > 1.5 && aPart.x < 2.5) return legs < 2.5 ? skin : vec3(0.02);
#endif
  if (s < 1.5) return pplUnpack(aCol.y);
  if (s < 2.5) {
#ifdef PEOPLE_DETAIL
    other = pplUnpack(aCol.w);
#endif
    return skin;
  }
  if (s < 3.5) return pplUnpack(aCol.w);
  float shoe = fract(seed * 13.7);
  if (s < 4.5) return shoe < 0.35 ? vec3(0.6, 0.59, 0.56) : shoe < 0.75 ? vec3(0.02, 0.019, 0.02) : vec3(0.13, 0.065, 0.032);
  if (s < 5.5) return mix(vec3(0.045, 0.038, 0.032), pplDye(seed) * 0.16, 0.35); // bag
  if (s < 6.5) return mix(vec3(0.12), pplDye(seed * 3.1) * 0.35, 0.55); // hat
  if (s < 7.5) return skin;
  if (s < 8.5) return fract(seed * 7.0) < 0.55 ? vec3(0.02, 0.02, 0.025) : 0.04 + 0.4 * pow(pplDye(seed * 3.0), vec3(2.0)); // umbrella
  if (s > 11.5) return aPart.x > 8.5 ? vec3(0.3, 0.17, 0.075) : shoe < 0.4 ? vec3(0.4, 0.27, 0.15) : shoe < 0.7 ? vec3(0.6, 0.55, 0.45) : pplDye(seed * 2.1) * 0.3 + 0.04; // paper, canvas or coloured
  if (s > 10.5) return shoe < 0.5 ? vec3(0.55, 0.54, 0.5) : vec3(0.025);
  return s < 9.5 ? pplUnpack(aCol.x) : mix(pplUnpack(aCol.x), vec3(0.4, 0.36, 0.29), 0.45); // rug
}
varying vec3 vCloth;
varying vec3 vOther;
varying vec4 vGlow;
#ifdef PEOPLE_DETAIL
varying vec4 vRest; // place on the resting body, colour slot
varying vec4 vWho;  // hips 0..1 (+ 2 with cropped hair), type of top, type of legs, seed
#endif
`;

// ---------- Fragment shader: what is painted on.
export const PAINT_GLSL = /* glsl */`
varying vec3 vCloth;
varying vec3 vOther;
varying vec4 vGlow;
#ifdef PEOPLE_DETAIL
varying vec4 vRest;
varying vec4 vWho;
float pplHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float pplNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pplHash(i), pplHash(i + vec3(1, 0, 0)), f.x), mix(pplHash(i + vec3(0, 1, 0)), pplHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(pplHash(i + vec3(0, 0, 1)), pplHash(i + vec3(1, 0, 1)), f.x), mix(pplHash(i + vec3(0, 1, 1)), pplHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
#ifdef PEOPLE_RICH
  #define HAIR_BUMP 0.0009 // the shine draws the strands
#else
  #define HAIR_BUMP 0.0022
#endif
float pplB(float d, float w) { d /= w; return exp(-d * d); }
/** 1 where d < 0, with an edge one pixel wide. */
float pplIn(float d) { float w = max(fwidth(d), 1e-5); return clamp(0.5 - d / w, 0.0, 1.0); }
/** Share of a line of the given width (0..1) in a repeating pattern; blends to the average where it gets too fine to see. */
float pplBand(float u, float width) {
  float w = fwidth(u);
  return mix(clamp(0.5 + (width - abs(fract(u) - 0.5) * 2.0) / max(2.0 * w, 1e-4), 0.0, 1.0), width, smoothstep(0.3, 0.7, w));
}
/** Where round the head a strand of hair grows, as a direction (an angle would leave a seam at the back): it wanders, and falls to one side. */
vec2 pplStrandAt(vec3 p, float seed) {
  float a = atan(p.x, p.z + 0.02) + 0.3 * (pplNoise(vec3(p.x, p.y * 0.45, p.z) * 22.0 + seed) - 0.5) + (fract(seed * 3.1) - 0.5) * 7.0 * max(0.0, p.y - 1.66);
  return vec2(sin(a), cos(a));
}
/** Locks of hair: 0 in the gaps between them .. 1 in the middle. */
float pplLocks(vec3 p, vec2 a, float seed) { return smoothstep(0.22, 0.62, pplNoise(vec3(a * 6.5, p.y * 8.0 + seed))); }
/** True between the strands at the edge of the hair; edge: 0 a finger up .. 1 at the end. */
bool pplFray(vec3 p, float edge, float seed) {
  float a = atan(p.x, p.z + 0.02);
  float strand = 0.6 * pplNoise(vec3(a * 55.0, p.y * 5.0, seed)) + 0.4 * pplNoise(vec3(a * 17.0, p.y * 3.0, seed + 3.0));
  return strand < edge * 1.05 - 0.22;
}
/** Height of the folds in the cloth (m), or of the strands of hair. */
float pplFolds(vec3 p, float slot, float seed) {
  vec3 q = p + seed;
  if (slot > 2.5 && slot < 3.5) {
    vec2 a = pplStrandAt(p, seed);
    return HAIR_BUMP * pplNoise(vec3(a * 26.0, p.y * 7.0 + seed)) + 0.006 * pplLocks(p, a, seed);
  }
  if ((slot > 1.5 && slot < 2.5) || (slot > 0.2 && slot < 0.5 && vWho.y < 0.5 && p.y < 1.205) || (slot > 0.9 && slot < 1.5 && vWho.z > 1.5 && p.y < 0.52)) return 0.0; // skin
  float big = pplNoise(q * vec3(13.0, 17.0, 13.0)), kind = slot < 0.5 ? pplKind(vWho.y, vWho.w) : 0.0;
  if (kind > 6.5 && kind < 7.5) return 0.011 * sqrt(abs(sin(p.y * 46.0))) + 0.007 * big; // down, stitched every 7 cm
  float rib = kind > 4.5 && kind < 5.5 ? 0.0011 * sin((slot > 0.2 ? p.z * 420.0 : atan(p.x, p.z) * 62.0)) * (1.0 - smoothstep(0.0018, 0.004, length(fwidth(p)))) : 0.0; // a rib is 15 mm wide
  if (slot > 0.2 && slot < 0.5) { // sleeve: rings of creases at the elbow, loose above the cuff
    float e = (pplB(p.y - 1.14, 0.075) + 0.5 * pplB(p.y - 0.94, 0.04)) * smoothstep(0.3, 0.75, pplNoise(q * vec3(24.0, 11.0, 24.0)));
    return rib + (vWho.y < 0.5 ? smoothstep(1.205, 1.25, p.y) : 1.0) * (0.011 * big + 0.005 * e * sin(p.y * 120.0 + 9.0 * big + p.z * 55.0));
  }
  if (slot < 0.5) { // drawn in at the waist, hanging from the shoulders
    float waist = pplB(p.y - 1.05, 0.1);
    return rib + 0.016 * big + 0.005 * waist * sin(p.y * 95.0 + 9.0 * big + abs(p.x) * 45.0) + 0.004 * pplNoise(q * vec3(42.0, 9.0, 42.0));
  }
  if (slot < 1.5) {
    float knee = pplB(p.y - 0.47, 0.07), hem = pplB(p.y - 0.09, 0.06), hip = pplB(p.y - 0.82, 0.06);
    return 0.009 * big + (0.006 * knee + 0.007 * hem + 0.005 * hip) * sin(p.y * 150.0 + 8.0 * big + p.x * 60.0 * hip);
  }
  return slot < 6.5 && slot > 5.5 ? 0.0025 * sin(atan(p.x, p.z) * 44.0) * (1.0 - smoothstep(1.735, 1.785, p.y)) : 0.0; // ribs of the hat
}
/** Skin is never one colour: blood under it, blotches, pores, and freckles on some. */
vec3 pplSkin(vec3 c, vec3 p, float seed) {
  float blood = pplNoise(p * 34.0 + seed) * 0.6 + pplNoise(p * 90.0 + seed) * 0.4 - 0.5, tan = pplNoise(p * 19.0 + seed + 4.0) - 0.5, light = smoothstep(0.12, 0.5, c.g);
  c *= 1.0 + vec3(0.1, -0.24, -0.26) * blood * (0.5 + 0.5 * light) + 0.24 * tan;
  c *= 0.93 + 0.14 * pplNoise(p * 520.0);
  if (fract(seed * 9.7) < 0.2 && c.g > 0.3) c = mix(c, c * vec3(0.72, 0.52, 0.4), 0.4 * smoothstep(0.7, 0.85, pplNoise(p * 330.0 + seed)) * smoothstep(1.6, 1.64, p.y));
  return c;
}
vec3 pplFace(vec3 skin, vec3 hair, vec3 p, float f, float cropped, float seed) {
  vec3 c = pplSkin(skin, p, seed);
  float ax = abs(p.x), front = smoothstep(0.03, 0.06, p.z), y = p.y;
  // Blood in cheeks, nose and ears; shade in the sockets, beside the nose and under the lip.
  c = mix(c, c * vec3(1.12, 0.78, 0.74), 0.55 * front * (pplB(ax - 0.046, 0.02) * pplB(y - 1.628, 0.017) + 0.7 * pplB(p.x, 0.013) * pplB(y - 1.622, 0.012)) + 0.35 * smoothstep(0.074, 0.08, ax));
  c *= 1.0 - front * (0.3 * pplB(ax - 0.03, 0.017) * pplB(y - 1.668, 0.012) + 0.25 * pplB(p.x, 0.016) * pplB(y - 1.584, 0.005) + 0.3 * pplB(ax - 0.008, 0.0045) * pplB(y - 1.613, 0.0035) + 0.12 * pplB(ax - 0.021, 0.006) * pplB(y - 1.612, 0.014));
  // Yellower on the forehead, darker below the eyes and along the hairline and jaw.
  c *= mix(vec3(1.0), vec3(1.03, 1.0, 0.9), front * smoothstep(1.69, 1.72, y));
  c *= 1.0 - front * (0.1 + 0.16 * fract(seed * 31.7)) * vec3(0.8, 1.0, 0.85) * pplB(ax - 0.03, 0.012) * pplB(y - 1.6515, 0.0045);
  c *= 1.0 - 0.22 * smoothstep(0.045, 0.078, ax) * smoothstep(1.7, 1.6, y) - 0.16 * front * smoothstep(1.715, 1.742, y);
  // Beard or stubble.
  float beard = f < 0.5 ? step(0.5, fract(seed * 11.3)) * (fract(seed * 11.3) > 0.78 ? 0.8 : 0.28) : 0.0;
  float cheek = y - 0.9 * max(0.0, ax - 0.03) + 0.004 * pplNoise(p * 160.0);
  float jaw = (1.0 - smoothstep(1.588, 1.622, cheek)) * smoothstep(1.54, 1.562, y) * smoothstep(-0.012, 0.035, p.z) * (0.8 + 0.2 * pplNoise(p * 420.0));
  jaw *= 1.0 - 0.9 * pplB(p.x, 0.017) * pplB(y - 1.5985, 0.006);
  c = mix(c, hair * 0.75, beard * max(jaw, 0.8 * front * pplB(p.x, 0.022) * pplB(y - 1.611, 0.0035)));
  c = mix(c, hair * 0.8, cropped * 0.75 * smoothstep(-0.012, 0.022, 0.012 * (pplNoise(p * 240.0) - 0.5) + y - mix(1.61, 1.737, smoothstep(-0.05, 0.05, p.z)) - 0.25 * max(0.0, 0.05 - abs(p.z - 0.01)) * step(0.06, ax)) * step(1.55, y));
  // Lips.
  vec4 who = fract(seed * vec4(7.7, 12.1, 15.7, 21.3)); // mouth, smile, brows, eyes
  float w = 0.0205 + 0.0045 * who.x - 0.002 * f, u = p.x / w, l = y - 1.5985 - (0.0052 * who.y - 0.001) * min(u * u, 1.3);
  float lips = pplIn(abs(l + 0.0008) - (0.0048 + 0.0028 * who.x + 0.0016 * f) * (1.0 - u * u)) * front;
  c = mix(c, skin * mix(vec3(0.83, 0.55, 0.52), vec3(0.85, 0.36, 0.36), f), 0.85 * lips);
  c *= 1.0 - 0.65 * front * pplIn(abs(l) - 0.0008) * step(ax, w * 1.02);
  // Eyes: white, iris, pupil, a glint; lashes and lid above.
  vec2 e = vec2(ax - 0.0305, y - 1.664 - 0.0012 * (ax - 0.03) * 40.0);
  float open = 0.0047 + 0.0014 * who.w + 0.0008 * f, lid = 1.0 - pow(abs(e.x) / 0.0138, 2.0), d = abs(e.y) - open * lid;
  float eye = pplIn(d) * front * step(0.0, lid);
  vec3 iris = fract(seed * 17.1) < 0.55 ? vec3(0.12, 0.22, 0.33) : fract(seed * 17.1) < 0.75 ? vec3(0.1, 0.16, 0.08) : vec3(0.09, 0.04, 0.02);
  if (skin.g < 0.28) iris = vec3(0.045, 0.02, 0.012);
  vec2 q = e - vec2(0.0, 0.0006);
  float r = length(q);
  vec3 ball = vec3(0.42, 0.39, 0.37) * (0.72 + 0.28 * smoothstep(open, -open, e.y));
  ball = mix(ball, iris, pplIn(r - 0.0056)); ball = mix(ball, vec3(0.004), pplIn(r - 0.0025));
  ball += 0.4 * pplIn(length(q - vec2(0.0016 * sign(p.x), 0.0022)) - 0.0011);
  float lash = pplIn(abs(e.y - open * max(lid, 0.0)) - (0.0009 + 0.0008 * f)) * step(-0.12, lid) * front;
  c = mix(c, ball, eye); c = mix(c, vec3(0.012, 0.008, 0.006), 0.85 * lash);
  // Brows.
  float bx = (ax - 0.031) / 0.019, by = y - 1.6825 - 0.003 * who.w - (0.0015 + 0.004 * who.z) * (1.0 - bx * bx) - 0.004 * (who.y - 0.5) * bx;
  float brow = pplIn(abs(by) - (0.0022 + 0.0018 * fract(seed * 25.7) - 0.001 * f) * (1.0 - 0.55 * smoothstep(-0.2, 1.0, bx))) * step(abs(bx), 1.0) * front;
  return mix(c, hair * 0.55, (0.8 - 0.15 * f) * brow);
}
/** Colour of the cloth here: seams, zips, the shirt underneath, bare arms and legs. */
vec3 pplPaint(vec3 c, vec3 other, vec3 p, float slot) {
  float f = vWho.x, top = vWho.y, legs = vWho.z, seed = vWho.w, ax = abs(p.x);
  bool front = p.z > 0.0, sleeve = slot > 0.2 && slot < 0.5;
  if (slot < 0.5) {
    float grain = 0.93 + 0.14 * pplNoise(vec3(p.x, p.y, p.z) * 260.0);
    if (slot > 0.1 && slot < 0.2) return c * grain * (0.82 - 0.3 * smoothstep(1.5, 1.44, p.y) * pplB(ax - 0.02, 0.016) * step(0.0, p.z)) * (1.0 - 0.6 * step(0.0, p.z) * pplIn(ax - 0.003 - 0.1 * max(0.0, 1.47 - p.y))); // collar, open at the throat
    if (sleeve && top < 0.5 && p.y < 1.205) return pplSkin(other, p, seed) * (p.y > 1.19 ? 0.7 : 1.0); // bare arm
    float kind = pplKind(top, seed);
    vec3 second = pplSecond(c, seed);
    if (kind > 0.5 && kind < 1.5) c = mix(c, second, pplBand(p.y * mix(28.0, 44.0, fract(seed * 41.3)), 0.34));
    else if (kind > 1.5 && kind < 2.5) c = mix(c, second, pplIn(1.27 - p.y));
    else if (kind > 2.5 && kind < 3.5) { // checks: two sets of bands, darker where they cross
      float across = sleeve ? p.x + p.z : p.x;
      c *= (1.0 - 0.5 * pplBand(p.y * 17.0, 0.45)) * (1.0 - 0.5 * pplBand(across * 17.0, 0.45));
      c = mix(c, second, 0.55 * max(pplBand(p.y * 17.0 + 0.5, 0.07), pplBand(across * 17.0 + 0.5, 0.07)));
    } else if (kind > 7.5 && kind < 8.5) {
      c = mix(c, c * 1.6 + 0.03, pplIn(1.33 - p.y)); c *= 1.0 - 0.3 * pplIn(abs(p.y - 1.33) - 0.0016);
    } else if (kind > 6.5 && kind < 7.5) c *= 0.62 + 0.38 * smoothstep(0.0, 0.45, abs(sin(p.y * 46.0)));
    c *= grain;
    if (!sleeve && front) {
      if (kind > 3.5 && kind < 4.5) { // print: a disc, a bar or a pair of hills, no words or logos
        vec2 q = vec2(p.x, p.y - 1.31);
        float which = fract(seed * 53.9), d = which < 0.4 ? length(q) - 0.055 : which < 0.7 ? max(abs(q.x) - 0.075, abs(q.y) - 0.022) : max(abs(q.y) - 0.045, q.y - 0.045 + 1.1 * min(abs(q.x + 0.025), abs(q.x - 0.035) + 0.02));
        c = mix(c, which < 0.4 ? mix(second, pplDye(seed * 2.3) * 0.5, 0.5) : second, 0.9 * pplIn(d));
      }
      if (top < 1.5 && (kind > 5.5 || (kind > 2.5 && kind < 3.5))) { // collar in a V, and on a shirt the buttons
        float v = ax - 0.42 * (p.y - (kind > 5.5 ? 1.36 : 1.42));
        if (kind > 5.5) c = mix(c, vec3(0.6, 0.59, 0.56) * grain, pplIn(v));
        c *= 1.0 - 0.35 * pplIn(abs(v) - 0.0016) * step(1.36, p.y);
        if (kind < 5.5) c = mix(c * (1.0 - 0.22 * pplIn(abs(ax - 0.014) - 0.0011)), vec3(0.55), pplIn(length(vec2(p.x, (fract(p.y * 11.0) - 0.5) / 11.0)) - 0.0045));
      }
      if (kind > 8.5 && kind < 9.5) { // two rows of buttons, the front lapped to one side
        c = mix(c, c * 0.35 + 0.015, step(0.9, p.y) * step(p.y, 1.32) * pplIn(length(vec2(ax - 0.052, (fract(p.y * 8.5) - 0.5) / 8.5)) - 0.0095));
        c *= 1.0 - 0.4 * pplIn(abs(p.x - 0.082) - 0.0014) * step(p.y, 1.34);
      }
    }
    if (!sleeve && kind > 9.5) c = mix(c, c * 0.55, pplIn(abs(p.y - 1.05) - 0.021));
    if (!sleeve && top > 1.5 && top < 2.5) { // open jacket: shirt between the fronts, lapels
      float gap = 0.026 + 0.05 * smoothstep(1.2, 1.5, p.y) + 0.02 * smoothstep(1.05, 0.8, p.y);
      if (front) {
        float inside = pplIn(ax - gap);
        c = mix(c, other * grain * (0.62 + 0.38 * smoothstep(gap, gap - 0.02, ax)), inside);
        c *= 1.0 - 0.35 * pplIn(abs(ax - gap - 0.032 * smoothstep(1.2, 1.44, p.y)) - 0.0014);
        c *= 1.0 - 0.3 * pplIn(abs(p.y - 0.97 + ax * 0.25) - 0.0018) * step(0.07, ax) * step(ax, 0.135); // pocket
      }
    } else if (!sleeve && top > 2.5 && front) { // zip or buttons, pockets
      float zip = kind > 8.5 && kind < 9.5 ? 0.0 : 1.0;
      c = mix(c, vec3(0.16), zip * 0.6 * pplIn(ax - 0.0028) * (0.6 + 0.4 * step(0.5, fract(p.y * 160.0))));
      c *= 1.0 - zip * 0.28 * pplIn(abs(ax - 0.013) - 0.0012);
      c *= 1.0 - 0.3 * pplIn(abs(p.y - 0.98 + ax * 0.5) - 0.002) * step(0.055, ax) * step(ax, 0.13);
    }
    if (!sleeve) {
      c *= 1.0 - 0.2 * pplIn(abs(p.y - 0.835) - 0.0016) - (top < 1.5 ? 0.18 * pplIn(abs(p.y - 1.49) - 0.0016) : 0.0); // hem, neckline
    } else c *= 1.0 - 0.22 * pplIn(abs(p.y - (top < 0.5 ? 1.225 : 0.935)) - 0.0016);  // cuff
    return c;
  }
  if (slot < 1.5) {
    if (legs > 1.5 && legs < 2.5 && p.y < 0.52) return other * (p.y > 0.505 ? 0.6 : 1.0); // shorts
    if (legs > 2.5 && ax < 0.17 && p.y < 0.5) return fract(seed * 3.7) < 0.6 ? vec3(0.018) : other; // tights or bare legs
    if (legs < 0.5) { // jeans: twill, worn thighs and knees, seams
      c *= 0.86 + 0.28 * pplNoise(vec3(p.x * 420.0, p.y * 90.0, p.z * 420.0));
      c = mix(c, c * 1.5 + 0.012, (front ? 0.55 : 0.2) * pplB(ax - 0.09, 0.04) * (pplB(p.y - 0.66, 0.12) + 0.6 * pplB(p.y - 0.47, 0.05)));
    } else c *= 0.94 + 0.12 * pplNoise(p * 300.0);
    c *= 1.0 - 0.25 * pplIn(abs(p.z + 0.004) - 0.0013) * step(0.09, ax) - 0.25 * pplIn(abs(p.y - 0.082) - 0.0014);
    return c;
  }
  if (slot < 2.5) return pplFace(c, other, p, mod(f, 2.0), step(1.5, f), seed);
  if (slot < 3.5) {
    vec2 a = pplStrandAt(p, seed);
    float s = pplNoise(vec3(a * 34.0, p.y * 9.0 + seed)), t = pplNoise(vec3(a * 90.0, p.y * 14.0 + seed)), lock = pplLocks(p, a, seed);
    c = (c + 0.012) * (0.55 + 0.55 * s + 0.4 * t) * (0.5 + 0.62 * lock);
    c = mix(c, c * vec3(1.45, 1.3, 1.1), 0.6 * smoothstep(0.55, 0.9, pplNoise(vec3(a * 11.0, seed + 2.0)))); // some locks bleached by the sun
    c *= mix(0.72, 1.0, smoothstep(1.55, 1.74, p.y));
    float part = (fract(seed * 6.7) - 0.5) * 0.07 + 0.003 * sin(p.z * 90.0); // the parting: a little of the scalp shows
    if (fract(seed * 2.9) < 0.6) {
      float d = abs(p.x - part), there = smoothstep(1.735, 1.765, p.y) * smoothstep(-0.05, -0.01, p.z);
      c = mix(c * (1.0 - 0.45 * there * pplB(d, 0.007)), other * 0.6, 0.45 * there * smoothstep(0.004, 0.0005, d + 0.002 * t));
    }
    return c;
  }
  if (slot < 4.5) return mix(c, c * 0.45 + 0.05, pplIn(abs(fract(p.y * 62.0) - 0.5) - 0.2) * step(0.052, p.y) * step(p.y, 0.092) * step(0.02, p.z) * pplIn(abs(ax - 0.086) - 0.014)); // laces
  if (slot > 8.5 && slot < 10.5) { // the rug: woven wool in checks, a hem along the edge
    float edge = max(ax / 0.9, abs(p.z) / 0.85);
    c *= 1.0 - 0.45 * pplBand(p.z / 0.3, 0.5);
    c = mix(c, vec3(0.42, 0.38, 0.31), 0.7 * max(pplBand(p.z / 0.3 + 0.25, 0.05), pplBand(p.x / 0.3 + 0.5, 0.05)));
    return c * (0.8 + 0.4 * pplNoise(p * 210.0)) * (0.9 + 0.2 * pplNoise(p * 7.0 + seed)) * (1.0 - 0.35 * pplIn(abs(edge - 0.965) - 0.004));
  }
  if (slot > 11.5) return p.y < 0.2 ? c * (0.6 + 0.4 * abs(sin(p.y * 130.0)) * (0.6 + 0.4 * step(0.0, sin(atan(p.x, p.z) * 24.0 + 3.1416 * floor(p.y * 41.4))))) // wickerwork
    : c * (0.9 + 0.12 * pplNoise(p * 40.0 + seed)) * (1.0 - 0.2 * pplIn(abs(p.y - 0.575) - 0.0015)) * (1.0 - 0.3 * pplIn(abs(p.x + 0.225) - 0.0012) * step(p.y, 0.6));
  if (slot > 4.6 && slot < 5.5 && p.y < 1.01 && p.x < 0.02) return c * (1.0 - 0.45 * pplIn(abs(p.y - 0.9 - 1.5 * (p.x + 0.09) * (p.x + 0.09)) - 0.002)); // flap
  if (slot > 4.6 && slot < 5.5 && p.z < -0.1) return c * (1.0 - 0.4 * pplIn(abs(p.y - 1.17) - 0.002) - 0.3 * pplIn(abs(p.y - 1.34 + p.x * p.x * 3.0) - 0.002)); // zips of the bag
  if (slot > 6.5 && slot < 7.5) return pplSkin(c, p, seed) * (1.0 - 0.35 * step(p.y, 0.8) * pplIn(abs(fract((p.z + 0.012) * 58.0) - 0.5) - 0.08)) * vec3(1.03, 0.95, 0.93); // fingers
  return c;
}
/** How much sky reaches this spot: less under the chin, between arm and body, between the legs. */
float pplShade(vec3 p, float slot) {
  float ax = abs(p.x), o = 1.0;
  if (slot < 0.2) o *= ax < 0.12 ? 1.0 : 1.0 - 0.4 * smoothstep(0.135, 0.165, ax) * (1.0 - smoothstep(1.2, 1.33, p.y));
  if (slot > 0.2 && slot < 0.5) o *= 1.0 - 0.35 * (1.0 - smoothstep(0.172, 0.2, ax)) * (1.0 - smoothstep(1.2, 1.33, p.y));
  if (slot > 0.5 && slot < 1.5) o *= (1.0 - 0.45 * smoothstep(0.07, 0.03, ax) * smoothstep(0.3, 0.8, p.y)) * (1.0 - 0.35 * smoothstep(0.74, 0.84, p.y));
  if (slot > 1.5 && slot < 2.5) o *= 1.0 - 0.5 * smoothstep(1.56, 1.53, p.y);
  if (slot < 0.2 && ax < 0.1) o *= 1.0 - 0.25 * smoothstep(1.46, 1.5, p.y);
  return o;
}
#endif
`;

// ---------- How skin, hair and cloth answer to light: Lambert plus a shine, a soft red edge on skin and fuzz on cloth.
const LIGHT_GLSL = /* glsl */`
#ifdef PEOPLE_RICH
vec4 pplSurf = vec4(0.0); // skin, shine, sharpness of the shine, fuzz
float pplStrand = -1.0;   // hair: shifts the shine from lock to lock; below 0: not hair
void pplSurface(vec3 p, float slot) {
  float kind = slot < 0.5 ? pplKind(vWho.y, vWho.w) : 0.0, seed = vWho.w;
  bool skin = (slot > 1.5 && slot < 2.5) || (slot > 6.5 && slot < 7.5) || (slot > 0.2 && slot < 0.5 && vWho.y < 0.5 && p.y < 1.19) || (slot > 0.9 && slot < 1.5 && vWho.z > 1.5 && vWho.z < 2.5 && p.y < 0.5);
  if (skin) { // forehead, nose and lips shine a little more
    float oil = slot < 2.5 && p.z > 0.05 ? pplB(p.x, 0.02) * smoothstep(1.6, 1.62, p.y) + pplB(p.y - 1.715, 0.022) + pplB(p.x, 0.02) * pplB(p.y - 1.594, 0.005) : 0.0;
    pplSurf = vec4(1.0, (0.75 + 0.6 * oil) * (0.8 + 0.4 * pplNoise(p * 330.0)), 16.0 + 14.0 * oil, 0.0);
    if (vWho.x > 1.5 && slot < 2.5) pplSurf.xy *= 1.0 - max(smoothstep(1.72, 1.75, p.y), smoothstep(1.6, 1.63, p.y) * smoothstep(0.0, -0.03, p.z)); // cropped hair
  } else if (slot > 2.5 && slot < 3.5) { pplSurf = vec4(0.0, 0.0, 1.0, 0.0); vec2 a = pplStrandAt(p, seed); pplStrand = pplNoise(vec3(a * 40.0, p.y * 6.0 + seed)) * (0.35 + 0.65 * pplLocks(p, a, seed)); }
  else if (kind > 6.5 && kind < 7.5) pplSurf = vec4(0.0, 1.0, 22.0, 0.05); // down jacket: smooth nylon
  else if (slot > 3.5 && slot < 4.5) pplSurf = vec4(0.0, fract(seed * 5.3) < 0.5 ? 1.2 : 0.3, 26.0, 0.0);
  else if (slot > 4.5 && slot < 5.5) pplSurf = vec4(0.0, 0.5, 14.0, 0.05);
  else if (slot > 7.5 && slot < 8.5) pplSurf = vec4(0.0, 1.0, 40.0, 0.0);
  else pplSurf = vec4(0.0, 0.15, 8.0, slot > 5.5 || (slot < 0.5 && vWho.y > 0.5) ? 0.4 : 0.22); // wool is fuzzier than cotton and denim
}
void RE_Direct_People(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float n = dot(geometryNormal, directLight.direction), nv = saturate(dot(geometryNormal, geometryViewDir)), nl = saturate(n);
  vec3 wrap = vec3(0.13, 0.06, 0.04) * pplSurf.x; // light travels under the skin, red the furthest
  reflectedLight.directDiffuse += saturate((n + wrap) / (1.0 + wrap)) * directLight.color * BRDF_Lambert(material.diffuseColor);
  vec3 h = normalize(directLight.direction + geometryViewDir);
  float f = 0.04 + 0.96 * pow(1.0 - saturate(dot(h, geometryViewDir)), 5.0);
  vec3 shine = vec3(pplSurf.y * f * (pplSurf.z + 8.0) * 0.0398 * pow(saturate(dot(geometryNormal, h)), pplSurf.z));
  if (pplStrand >= 0.0) { // a band across the strands: white from the surface, tinted from inside
    vec3 up = viewMatrix[1].xyz, along = normalize(up - geometryNormal * dot(up, geometryNormal) + 1e-4);
    float a = dot(normalize(along + geometryNormal * (0.25 * pplStrand - 0.2)), h), b = dot(normalize(along + geometryNormal * (0.25 * pplStrand + 0.02)), h);
    shine = (0.35 + 0.65 * pplStrand) * (0.026 * pow(max(0.0, 1.0 - a * a), 34.0) + 0.42 * material.diffuseColor * pow(max(0.0, 1.0 - b * b), 12.0));
  }
  shine += pplSurf.w * 0.32 * pow(1.0 - nv, 3.0) * (material.diffuseColor + 0.03);
  reflectedLight.directSpecular += nl * directLight.color * shine;
}
void RE_IndirectDiffuse_People(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float rim = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 4.0);
  reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * (material.diffuseColor * (1.0 + pplSurf.w * rim) + min(pplSurf.y, 1.0) * (0.02 + 0.25 * rim) + pplSurf.w * 0.04 * rim);
}
#undef RE_Direct
#undef RE_IndirectDiffuse
#define RE_Direct RE_Direct_People
#define RE_IndirectDiffuse RE_IndirectDiffuse_People
#endif
`;

/** Puts pose and paint into a Lambert material. detail: faces, folds and seams (needs level 1 or 2).
 *  rich: shine on skin, hair and cloth as well (Cinematic; needs detail). */
export function dress(material, uniforms, detail, rich = false) {
  if (detail) material.defines = { ...material.defines, PEOPLE_DETAIL: 1, ...(rich ? { PEOPLE_RICH: 1 } : {}) };
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${POSE_GLSL}\nuniform float uNight;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 pplPos = position; pplPose(pplPos, objectNormal);
        vCloth = pplColor(position, vOther);
        vGlow = vec4(pplLamp(pplPos, objectNormal) * uNight, fract(aLook.x));
        #ifdef PEOPLE_DETAIL
          vRest = vec4(position, aPart.y < 0.5 && aPart.x > 2.5 && aPart.x < 4.5 ? 0.25 : aPart.y);
          float pplLegs = floor(aBody.w / 8.0);
          vWho = vec4(aBody.x * 0.99 + (aBody.z > 5.5 ? 2.0 : 0.0), aBody.w - 8.0 * pplLegs, pplLegs, aAnim.w);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = pplPos;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${detail ? CLOTHES_GLSL : ''}${PAINT_GLSL}`)
      .replace('#include <color_fragment>', `if (vGlow.w > 0.005 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < vGlow.w) discard;
        diffuseColor.rgb = vCloth;
        #ifdef PEOPLE_DETAIL
          if (vRest.w > 3.01 && vRest.w < 3.45 && pplFray(vRest.xyz, (vRest.w - 3.0) / 0.4, vWho.w)) discard;
          diffuseColor.rgb = pplPaint(vCloth, vOther, vRest.xyz, vRest.w) * pplShade(vRest.xyz, vRest.w);
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifdef PEOPLE_DETAIL
        {
          vec3 dx = -dFdx(vViewPosition), dy = -dFdy(vViewPosition);
          float near = 1.0 - smoothstep(0.004, 0.012, length(dx)); // folds smaller than a pixel would only flicker
          if (near > 0.0) {
            float h = pplFolds(vRest.xyz, vRest.w, fract(vWho.w) * 7.0) * near;
            vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
            float det = dot(dx, r1) * faceDirection;
            normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
          }
        }
        #endif`)
      .replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${LIGHT_GLSL}`)
      .replace('#include <lights_lambert_fragment>', `#include <lights_lambert_fragment>
        #ifdef PEOPLE_RICH
          pplSurface(vRest.xyz, vRest.w);
        #endif`)
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse', 'vec3 outgoingLight = reflectedLight.directSpecular + reflectedLight.directDiffuse')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vGlow.rgb;');
  };
  return material;
}
