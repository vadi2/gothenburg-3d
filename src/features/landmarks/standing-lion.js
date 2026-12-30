// A standing lion of bronze, our own design, for the two on the stairs of the university's main building: head up, thick mane down the chest, tail along the flank.
// About 2.5 m long and 1.95 m high. It looks along +z and stands with its paws at y = 0.

const mix = (a, b, c, d, t) => b + (t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))) / 2; // a smooth curve through b and c

/** Smooth normals: the mean of the faces at each corner. */
function normals(pos, index) {
  const out = new Float32Array(pos.length);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => index[t + k] * 3), u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of [a, b, c]) for (let k = 0; k < 3; k++) out[i + k] += n[k];
  }
  for (let i = 0; i < out.length; i += 3) { const l = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; for (let k = 0; k < 3; k++) out[i + k] /= l; }
  return out;
}

/** A smooth skin through `knots` [x, y, z, half width across, half height]; `locks` = how deep the furrows along it are, `square` = 1 round, less = boxier. */
function skin(knots, { sides = 10, fine = 2, locks = 0, square = 1 } = {}) {
  const pos = [], index = [], rings = [], last = knots.length - 1, pick = (i) => knots[Math.max(0, Math.min(last, i))];
  for (let i = 0; i < last; i++) for (let s = 0; s < fine; s++) rings.push(pick(i).map((_, k) => mix(pick(i - 1)[k], pick(i)[k], pick(i + 1)[k], pick(i + 2)[k], s / fine)));
  rings.push(knots[last]);
  rings.forEach(([x, y, z, w, h], k) => {
    const a = rings[Math.max(0, k - 1)], b = rings[Math.min(rings.length - 1, k + 1)], l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1, up = [(b[2] - a[2]) / l, -(b[1] - a[1]) / l];
    const wave = locks * Math.sin((Math.PI * k) / (rings.length - 1)) ** 0.5;
    for (let i = 0; i < sides; i++) {
      const q = (i / sides) * 2 * Math.PI, bulge = (c) => Math.sign(c) * Math.abs(c) ** square, r = i % 2 ? 1 - wave : 1 + wave / 2, v = bulge(Math.sin(q)) * h * r;
      pos.push(x + bulge(Math.cos(q)) * w * r, y + up[0] * v, z + up[1] * v);
    }
  });
  const n = rings.length;
  for (const r of [rings[0], rings[n - 1]]) pos.push(r[0], r[1], r[2]);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    for (let k = 0; k + 1 < n; k++) { const a = k * sides + i, b = k * sides + j, c = b + sides, d = a + sides; index.push(a, b, c, a, c, d); }
    index.push(n * sides, j, i, n * sides + 1, (n - 1) * sides + i, (n - 1) * sides + j);
  }
  return { pos, index };
}

/** The lion on its plinth at (x, y, z), in `hex`, with the mane and the lines of the face in `dark`. */
export function standingLion(p, x, y, z, hex, dark) {
  const add = (colour, knots, options) => {
    const { pos, index } = skin(knots, options);
    for (let i = 0; i < pos.length; i += 3) { pos[i] += x; pos[i + 1] += y; pos[i + 2] += z; }
    p.put({ pos: new Float32Array(pos), nor: normals(pos, index), index }, colour);
  };
  const dot = (r, colour, a, b, c) => p.ball(r, colour, x + a, y + b, z + c);
  add(hex, [[0, 1.17, -1.14, 0.06, 0.08], [0, 1.13, -1.05, 0.22, 0.24], [0, 1.09, -0.78, 0.28, 0.32], [0, 1.07, -0.38, 0.24, 0.27], [0, 1.08, 0.05, 0.28, 0.33], [0, 1.13, 0.4, 0.31, 0.4], [0, 1.16, 0.62, 0.2, 0.32]], { sides: 12 });
  add(dark, [[0, 1.34, -0.14, 0.08, 0.07], [0, 1.31, 0.06, 0.29, 0.33], [0, 1.31, 0.32, 0.38, 0.52], [0, 1.4, 0.56, 0.39, 0.54], [0, 1.53, 0.74, 0.35, 0.43], [0, 1.62, 0.87, 0.28, 0.33], [0, 1.64, 0.93, 0.21, 0.25]], { sides: 22, locks: 0.11 });
  // Head: a broad skull, a square muzzle with a flat nose and an open lip, heavy brows.
  add(hex, [[0, 1.63, 0.68, 0.2, 0.2], [0, 1.65, 0.86, 0.2, 0.2], [0, 1.62, 0.98, 0.175, 0.17], [0, 1.575, 1.05, 0.13, 0.115], [0, 1.555, 1.15, 0.12, 0.095], [0, 1.55, 1.2, 0.09, 0.07]], { square: 0.75 });
  add(hex, [[0, 1.42, 0.86, 0.1, 0.06], [0, 1.425, 1.04, 0.085, 0.045], [0, 1.44, 1.16, 0.06, 0.035]], { sides: 8, fine: 1 }); // lower jaw
  add(dark, [[0, 1.63, 1.13, 0.05, 0.02], [0, 1.615, 1.2, 0.055, 0.035], [0, 1.585, 1.23, 0.025, 0.02]], { sides: 6, fine: 1 }); // nose
  for (const s of [-1, 1]) {
    add(hex, [[s * 0.04, 1.71, 1.02, 0.03, 0.025], [s * 0.09, 1.735, 1.01, 0.045, 0.03], [s * 0.15, 1.715, 0.97, 0.03, 0.025]], { sides: 6, fine: 1 });
    dot(0.028, dark, s * 0.095, 1.68, 1.015); add(hex, [[s * 0.185, 1.75, 0.9, 0.05, 0.03], [s * 0.2, 1.81, 0.9, 0.06, 0.03], [s * 0.205, 1.865, 0.895, 0.03, 0.02]], { sides: 6 });
    const f = s * 0.19, a = 0.47 + s * 0.07, b = -0.93 - s * 0.1; // one leg of each pair stands a little ahead
    add(hex, [[f, 1.12, 0.38, 0.1, 0.2], [f, 0.86, 0.42, 0.115, 0.17], [f, 0.56, a - 0.01, 0.085, 0.1], [f, 0.3, a, 0.068, 0.075], [f, 0.12, a, 0.075, 0.08], [f, 0.04, a + 0.01, 0.08, 0.085]]);
    add(hex, [[f, 1.16, -0.84, 0.11, 0.18], [f, 0.92, -0.82, 0.14, 0.24], [f, 0.68, (b - 0.68) / 2, 0.11, 0.17], [f, 0.46, b + 0.04, 0.07, 0.09], [f, 0.32, b - 0.05, 0.055, 0.065], [f, 0.14, b, 0.06, 0.065], [f, 0.04, b + 0.02, 0.07, 0.075]]);
    for (const q of [a, b]) add(hex, [[f, 0.065, q - 0.08, 0.06, 0.05], [f, 0.075, q + 0.04, 0.095, 0.075], [f, 0.06, q + 0.17, 0.1, 0.06], [f, 0.045, q + 0.23, 0.07, 0.035]], { sides: 8, square: 0.8 }); // paw
  }
  add(hex, [[0, 1.2, -1.08, 0.055, 0.055], [0.03, 1.16, -1.22, 0.05, 0.05], [0.12, 0.96, -1.3, 0.042, 0.042], [0.24, 0.74, -1.2, 0.04, 0.04], [0.3, 0.68, -1, 0.04, 0.04], [0.31, 0.76, -0.82, 0.04, 0.04]], { sides: 6 });
  add(dark, [[0.31, 0.74, -0.86, 0.04, 0.04], [0.31, 0.83, -0.74, 0.075, 0.075], [0.3, 0.9, -0.62, 0.015, 0.015]], { sides: 8, locks: 0.15 });
}
