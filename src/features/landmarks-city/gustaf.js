// What Gustaf II Adolf (B. E. Fogelberg, 1854) stands on, on Gustaf Adolfs torg: a slab and four treads of pink-grey granite, a pedestal
// of pale green bronze, narrow at the waist, with a scroll on every corner; four ornate lamps on blocks of granite; and round it all
// twelve iron posts with a chain. After a photo from the south; sizes are scaled from the lamps on the map, not measured on the spot.
// The king himself is sculpted in pipeline/statues/figures.mjs.
import { KIND, paint } from '../../core/landmark-kit.js';

const TREAD = paint('#9b938a', 'step'), TREAD_WARM = paint('#998d84', 'step'), SLAB = paint('#a09e98', 'step'), BLOCK = paint('#aeada9', 'step'), JOINT = paint('#5f574f', 0);
const PALE = paint('#a9c5b8', KIND.bronze), RELIEF = paint('#bad2c6', KIND.bronze), INK = paint('#7f9184', 0);
const LAMP_IRON = paint('#2f463e', KIND.bronze), GLASS = paint('#cfd8d3', 'paneLit'), IRON = paint('#25282a', 0), WORN = paint('#4a3a34', 0);

const DECK = 1.78, LAMPS = 3.8, RING = 7.65; // m: top of the treads; how far out the lamps and the chain stand
export const GUSTAF = { x: 0.95, z: 9.2, rot: 0.314, ring: RING, slab: 4.8 };
export const KING = { k: 1.92, wide: 1.1, y: DECK + 3.19 };
const LIGHT = 4.92;
export const GUSTAF_LAMPS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * LAMPS, LIGHT, b * LAMPS, a, b]);

const TREADS = [[GUSTAF.slab, 0.2, SLAB], [2.95, 0.62, SLAB], [2.48, 1.0, TREAD], [2.02, 1.39, TREAD_WARM], [1.56, DECK, TREAD]];
/** Half width and height above the granite of the bronze: each row of points is one moulding. */
const PROFILE = [
  [[1.07, 0], [1.07, 0.42]], [[1.07, 0.42], [1.03, 0.45], [0.97, 0.53], [0.94, 0.62]], [[0.98, 0.62], [0.99, 0.67], [0.97, 0.72]],
  [[0.88, 0.72], [0.87, 0.86], [0.82, 1.1], [0.75, 1.4], [0.705, 1.75], [0.69, 2.1], [0.69, 2.3]],
  [[0.72, 2.28], [0.74, 2.36], [0.82, 2.45], [0.86, 2.48]], [[0.92, 2.48], [0.92, 2.6]], [[0.92, 2.6], [0.84, 2.68], [0.74, 2.8], [0.71, 2.86]], [[0.71, 2.86], [0.7, 3.2]],
];
const CUT = 0.13; // m off every corner

export function buildGustaf(THREE, p, drop, letters) {
  const ring = (w, cut) => [[w, cut - w], [w, w - cut], [w - cut, w], [cut - w, w], [-w, w - cut], [-w, cut - w], [cut - w, -w], [w - cut, -w]];
  const skin = (rows, hex, y0) => { // smooth from row to row, a hard edge at every corner
    for (let k = 0; k < 8; k++) {
      const pos = [], index = [];
      rows.forEach(([w, y], j) => { const r = ring(w, CUT); for (const [x, z] of [r[k], r[(k + 1) % 8]]) pos.push(x, y0 + y, z); if (j) { const a = 2 * j - 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
      p.add(g, hex);
    }
  };
  const lid = (w, y, hex) => p.add(new THREE.ShapeGeometry(new THREE.Shape(ring(w, CUT).map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0), hex);

  TREADS.forEach(([w, y, hex], i) => {
    const under = i ? TREADS[i - 1][1] : -drop - 0.4, n = Math.round(w / 0.75);
    p.block(-w, w, under - 0.05, y, -w, w, hex);
    if (i) p.block(-w - 0.025, w + 0.025, y - 0.05, y - 0.012, -w - 0.025, w + 0.025, hex); // the worn edge
    for (let j = 1; j < n; j++) { // joints between the stones, staggered from tread to tread
      const u = -w + ((j + (i % 2 ? 0.2 : -0.15)) * 2 * w) / n, from = i ? under : -0.05;
      for (const s of [-1, 1]) { p.block(u - 0.006, u + 0.006, from, y - 0.05, s * w - 0.004, s * w + 0.004, JOINT); p.block(s * w - 0.004, s * w + 0.004, from, y - 0.05, u - 0.006, u + 0.006, JOINT); }
    }
  });

  PROFILE.forEach((rows, i) => skin(rows, i === 3 || i === 5 ? RELIEF : PALE, DECK));
  lid(0.98, DECK + 0.62, PALE); lid(0.97, DECK + 0.72, PALE); lid(0.92, DECK + 2.6, PALE); lid(0.7, DECK + 3.2, PALE);
  const under = ring(0.92, CUT).map(([x, z]) => new THREE.Vector2(x, z)); p.add(new THREE.ShapeGeometry(new THREE.Shape(under)).rotateX(Math.PI / 2).translate(0, DECK + 2.48, 0), PALE);
  const shaft = PROFILE[3], at = (y) => { let i = 0; while (i + 2 < shaft.length && shaft[i + 1][1] < y) i++; const [a, b] = [shaft[i], shaft[i + 1]], t = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t; };
  const turned = (q, [x, y, z]) => (q === 0 ? [x, y, z] : q === 1 ? [z, y, -x] : q === 2 ? [-x, y, -z] : [-z, y, x]);
  for (let q = 0; q < 4; q++) {
    const rod = (a, b, r, sides = 6) => p.limb(turned(q, a), turned(q, b), r, r, RELIEF, sides), face = (u, y, o = 0.01) => [u, DECK + y, at(y) + o];
    const ys = [0.98, 1.12, 1.28, 1.45, 1.65, 1.9, 2.14]; // a raised frame round the tablet
    for (const s of [-1, 1]) for (let i = 0; i + 1 < ys.length; i++) rod(face(s * 0.44, ys[i]), face(s * 0.44, ys[i + 1]), 0.024);
    for (const y of [ys[0], ys.at(-1)]) rod(face(-0.44, y), face(0.44, y), 0.024);
    // Corner: a band of leaves between a scroll below and a smaller one under the cornice.
    const point = (y, o, out) => { const w = at(y) - CUT / 2 + out * 0.7; return [w + o * 0.7, DECK + y, w - o * 0.7]; };
    const band = [0.98, 1.15, 1.35, 1.6, 1.9, 2.12];
    for (const o of [-0.075, 0.075]) for (let i = 0; i + 1 < band.length; i++) rod(point(band[i], o, 0.02), point(band[i + 1], o, 0.02), 0.032);
    for (let i = 0; i < 8; i++) { const [x, y, z] = turned(q, point(1.18 + i * 0.12, 0, 0.03)); p.ball(0.05, RELIEF, x, y, z); }
    rod(point(0.86, -0.15, 0.05), point(0.86, 0.15, 0.05), 0.12, 10); rod(point(0.86, -0.17, 0.07), point(0.86, 0.17, 0.07), 0.055, 8);
    rod(point(2.2, -0.14, 0.06), point(2.2, 0.14, 0.06), 0.085, 10); rod(point(2.2, -0.16, 0.07), point(2.2, 0.16, 0.07), 0.04, 8);
  }
  for (const [line, y, h] of [['GUSTAF II ADOLF', 1.98, 0.075], ['GRUNDADE', 1.8, 0.055], ['GÖTEBORG', 1.69, 0.055], ['1621', 1.56, 0.06]]) letters(p, line, DECK + y, h, at(y - 0.04) + 0.004, INK);
  // His shield leans against the right boot.
  p.add(new THREE.SphereGeometry(0.34, 14, 8), paint('#4f7565', KIND.bronze), new THREE.Matrix4().makeRotationX(-0.25).scale(new THREE.Vector3(0.85, 1.1, 0.22)).setPosition(-0.5, DECK + 3.55, 0.12));

  for (const [x, , z] of GUSTAF_LAMPS) lamp(p, x, z);

  // Twelve posts on the ground of the square, and the chain that hangs between them.
  const posts = Array.from({ length: 12 }, (_, i) => { const u = -RING + ((i % 3) * 2 * RING) / 3, q = Math.floor(i / 3); return [[u, -RING], [RING, u], [-u, RING], [-RING, -u]][q]; });
  const top = posts.map(([x, z]) => [x, p.ground(x, z) + 0.8, z]), links = [];
  posts.forEach(([x, z], i) => {
    const y = top[i][1] - 0.8;
    p.cyl(0.235, 0.25, 0.4, 8, IRON, x, y - 0.12, z); p.cyl(0.15, 0.215, 0.6, 8, IRON, x, y + 0.38, z); p.cyl(0.165, 0.165, 0.05, 8, WORN, x, y + 0.69, z); p.cyl(0.07, 0.14, 0.06, 8, IRON, x, y + 0.745, z);
    p.cyl(0.05, 0.05, 0.12, 8, IRON, x, y + 0.82, z); p.ball(0.075, IRON, x, y + 0.92, z);
    const [bx, by, bz] = top[(i + 1) % 12], L = Math.hypot(bx - x, bz - z), ux = (bx - x) / L, uz = (bz - z) / L, n = 38, SAG = 0.5;
    const on = (t) => [x + ux * (0.06 + (L - 0.12) * t), top[i][1] + (by - top[i][1]) * t - SAG * 4 * t * (1 - t), z + uz * (0.06 + (L - 0.12) * t)];
    for (let k = 0; k < n; k++) { // every link two bars, by turns side by side and one above the other
      const a = on((k - 0.12) / n), b = on((k + 1.12) / n), up = k % 2, o = up ? [0, 0.027, 0] : [-uz * 0.027, 0, ux * 0.027];
      for (const s of [-1, 1]) bar(links, a.map((v, m) => v + s * o[m]), b.map((v, m) => v + s * o[m]), 0.011, [-uz, 0, ux]);
    }
  });
  p.tris(links, IRON);
}

/** A bar with a square section, without ends: a and b are its middle line, `side` a level direction across it. */
function bar(out, a, b, r, side) {
  const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => [side[0] * s * r, t * r, side[2] * s * r]);
  for (let i = 0; i < 4; i++) {
    const m = c[i], n = c[(i + 1) % 4], P = (v, o) => [v[0] + o[0], v[1] + o[1], v[2] + o[2]], [A, B, C, D] = [P(a, m), P(b, m), P(b, n), P(a, n)];
    out.push(...A, ...C, ...B, ...A, ...D, ...C);
  }
}

/** One of the four lamps: granite, a bronze die, four scrolls, a turned column with leaves, and a lantern with a crown. */
function lamp(p, x, z) {
  const Y = 1.15, turn = (rows, sides, hex = LAMP_IRON) => p.lathe(rows.map(([r, y]) => [r, y]), sides, hex, x, Y, z);
  p.box(1.12, 0.13, 1.12, BLOCK, x, 0.255, z); p.box(0.84, Y - 0.3, 0.84, BLOCK, x, 0.3 + (Y - 0.3) / 2, z);
  p.box(0.74, 0.34, 0.74, LAMP_IRON, x, Y + 0.17, z); p.box(0.66, 0.06, 0.66, LAMP_IRON, x, Y + 0.37, z);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const at = (r, y) => [x + a * r * 0.71, Y + y, z + b * r * 0.71];
    p.limb(at(0.31, 0.47), at(0.33, 0.62), 0.085, 0.06, LAMP_IRON, 7); p.limb(at(0.33, 0.62), at(0.2, 0.86), 0.06, 0.04, LAMP_IRON, 7); p.ball(0.095, LAMP_IRON, ...at(0.34, 0.48)); p.ball(0.05, LAMP_IRON, ...at(0.22, 0.84));
  }
  turn([[0.24, 0.38], [0.2, 0.6], [0.17, 0.8], [0.25, 0.86], [0.25, 0.9], [0.16, 0.98], [0.13, 1.08], [0.18, 1.18], [0.18, 1.24], [0.11, 1.32], [0.105, 1.42], [0.145, 1.5], [0.145, 1.55], [0.095, 1.6], [0.1, 1.9], [0.13, 1.93], [0.13, 1.99], [0.085, 2.04], [0.068, 2.78]], 12);
  turn([[0.07, 2.76], [0.11, 2.8], [0.1, 2.86], [0.15, 2.98], [0.17, 3.05], [0.11, 3.12], [0.06, 3.2], [0.055, 3.3], [0.12, 3.38], [0.16, 3.42], [0.16, 3.45]], 10);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; p.ball(0.06, LAMP_IRON, x + Math.cos(a) * 0.15, Y + 3.02, z + Math.sin(a) * 0.15); }
  p.cyl(0.255, 0.14, 0.6, 6, GLASS, x, Y + 3.76, z);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a); p.limb([x + c * 0.15, Y + 3.45, z + s * 0.15], [x + c * 0.27, Y + 4.07, z + s * 0.27], 0.016, 0.018, LAMP_IRON, 5); p.ball(0.03, LAMP_IRON, x + c * 0.29, Y + 4.14, z + s * 0.29); }
  turn([[0.3, 4.04], [0.31, 4.09], [0.25, 4.12], [0.17, 4.2], [0.12, 4.23], [0.11, 4.3], [0.15, 4.34], [0.1, 4.4], [0.05, 4.43], [0.03, 4.5], [0.012, 4.58]], 12);
  p.cyl(0.3, 0.3, 0.02, 12, LAMP_IRON, x, Y + 4.05, z);
}
