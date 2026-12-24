// The fountain in Brunnsparken: Per Hasselberg's sowing woman of 1883, "Johanna", high up on a column over a bronze bowl in a
// round basin of pink granite. Place and width of the basin are the map's (OpenStreetMap); the other measures are read off a
// photograph by its perspective. That she looks west, and the two of the four flights of steps not seen there, are assumed.
import { KIND, paint } from '../../core/landmark-kit.js';

const GRANITE = paint('#ab968a', 'step'), PLINTH = paint('#9a887c', 'step'), OCHRE = paint('#9a7f66', 'step'), JOINT = paint('#574c45', 0);
const BRONZE = paint('#5d7a6b', KIND.bronze), DARK = paint('#55625b', KIND.bronze + 64), GREEN = paint('#7d9a80', KIND.bronze + 64);
const POOL = paint('#46605c', 'water'), OUT = paint('#e3ecf0', KIND.spray), DOWN = paint('#e0eaed', KIND.spray + 64), FOAM = paint('#ccd8dc', 0);
const TAU = Math.PI * 2, BASIN = 3.35, EDGE = 4, FLOOR = 0.36, RIM = 0.92, WATER = 0.76, BOWL = 1.67;

export const JOHANNA = { x: 106.3, z: 49.7, rot: Math.atan2(-0.96, 0.28), solid: EDGE + 0.05 };
const SWAN = 0.74, ring = (n, r, k, y, turn = 0) => Array.from({ length: n }, (_, i) => { const yaw = ((i + turn) / n) * TAU; return { k, x: Math.sin(yaw) * r, y, z: Math.cos(yaw) * r, yaw }; });
/** Where the bronzes stand: [name in statues.bin, places]. */
export const BRONZES = [['johanna', [{ k: 0.98, y: 5.5 }]], ['swan', ring(4, 0.2, SWAN, 2.5)], ['lion', ring(8, 0.53, 0.155, 4.97)]];

const tools = (THREE) => ({
  M: () => new THREE.Matrix4(), hash: (a, b) => Math.abs(Math.sin(a * 12.99 + b * 78.23) * 437.58) % 1,
  at: (a, r, y) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r),
});

export function buildJohanna(THREE, p, drop) {
  const { M, hash, at } = tools(THREE), foot = -drop - 0.5, turned = (a, x, y, z) => M().makeRotationY(a).multiply(M().makeTranslation(x, y, z));
  const bead = (r, hex, x, y, z) => p.add(new THREE.SphereGeometry(r, 5, r < 0.02 ? 2 : 4), hex, M().makeTranslation(x, y, z));
  // Stone: a round plinth with four flights of two steps, the basin on it
  p.lathe([[EDGE, foot], [EDGE, FLOOR - 0.05], [EDGE - 0.02, FLOOR - 0.012], [EDGE - 0.06, FLOOR], [BASIN - 0.1, FLOOR]], 72, PLINTH, 0, 0, 0);
  p.lathe([[BASIN, FLOOR - 0.02], [BASIN, FLOOR + 0.11], [BASIN - 0.05, FLOOR + 0.15], [BASIN - 0.05, RIM - 0.13], [BASIN - 0.03, RIM - 0.1], [BASIN, RIM - 0.07], [BASIN, RIM - 0.02], [BASIN - 0.03, RIM], [BASIN - 0.3, RIM - 0.01], [BASIN - 0.33, RIM - 0.04], [BASIN - 0.33, 0.4]], 72, GRANITE, 0, 0, 0);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) {
    const top = FLOOR * (2 - k) / 3, deep = 0.36 * (k + 1), a = ((i + 0.5) / 4) * TAU;
    p.add(new THREE.BoxGeometry(2, top - foot, deep + 0.6), PLINTH, turned(a, 0, (top + foot) / 2, EDGE - 0.13 + deep / 2 - 0.3));
  }
  for (let i = 0; i < 16; i++) { // joints between the stones
    const a = ((i + 0.5) / 16) * TAU, line = (r, y0, y1) => p.limb(at(a, r, y0).toArray(), at(a, r, y1).toArray(), 0.007, 0.007, JOINT, 4);
    line(BASIN - 0.049, FLOOR + 0.15, RIM - 0.12); line(BASIN, FLOOR, FLOOR + 0.11);
    p.limb(at(a, BASIN - 0.01, RIM - 0.002).toArray(), at(a, BASIN - 0.31, RIM - 0.006).toArray(), 0.005, 0.005, JOINT, 4);
    if (i % 2) { const b = a + TAU / 32; p.limb(at(b, EDGE - 0.001, foot).toArray(), at(b, EDGE - 0.001, FLOOR - 0.04).toArray(), 0.007, 0.007, JOINT, 4); p.limb(at(b, EDGE - 0.03, FLOOR).toArray(), at(b, BASIN, FLOOR).toArray(), 0.005, 0.005, JOINT, 4); }
  }
  p.cyl(BASIN - 0.32, BASIN - 0.32, 0.04, 56, POOL, 0, WATER - 0.02, 0);

  // The foot: an octagon with a buttress on every other side, on ochre stone; garlands hang between the buttresses
  const eight = (rows, hex) => p.add(new THREE.LatheGeometry(rows.map((v) => new THREE.Vector2(...v)), 8, TAU / 16).toNonIndexed(), hex, undefined, true);
  eight([[0.8, 0.4], [0.8, 0.98], [0.76, 1.01], [0.5, 1.01]], OCHRE);
  eight([[0.72, 1.0], [0.72, 1.1], [0.66, 1.13], [0.58, 1.22], [0.52, 1.25], [0.48, 1.36], [0.47, 1.72], [0.56, 1.8], [0.62, 1.86], [0.62, 1.92]], DARK);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU, box = (w, y0, y1, z0, z1, hex) => p.add(new THREE.BoxGeometry(w, y1 - y0, z1 - z0), hex, turned(a, 0, (y0 + y1) / 2, (z0 + z1) / 2));
    box(0.66, 0.4, 1.0, 0.5, 0.96, OCHRE); box(0.58, 1.0, 1.1, 0.4, 0.86, GREEN); box(0.52, 1.1, 1.15, 0.4, 0.8, DARK); box(0.45, 1.15, 1.21, 0.4, 0.73, DARK); box(0.34, 1.21, 1.72, 0.4, 0.6, DARK); box(0.42, 1.72, 1.82, 0.4, 0.68, DARK); box(0.46, 1.82, 1.9, 0.4, 0.78, DARK);
    p.add(new THREE.TorusGeometry(0.028, 0.011, 5, 10), DARK, turned(a, 0, 1.63, 0.61));
    for (let k = 0; k < 6; k++) bead(0.03 + 0.012 * Math.sin(k * 0.9), DARK, ...at(a + (k % 2 ? 0.03 : -0.03), 0.62, 1.52 - k * 0.045).toArray());
    for (const e of [-1, 1]) for (let k = 0; k < 11; k++) { // fruit and leaves, thickest in the middle of the festoon
      const t = k / 10, b = a + e * t * TAU / 8, r = 0.615 - 0.1 * t; // from the ring on this buttress half way to the next
      bead(0.02 + 0.034 * t * (0.8 + 0.4 * hash(k, i)), DARK, ...at(b, r, 1.6 - 0.33 * Math.sin(t * Math.PI / 2) + 0.012 * (k % 3 - 1)).toArray());
    }
  }
  // The bowl: egg-shaped bosses round the belly, a wide green lip
  const N = 108, bowl = new THREE.LatheGeometry([[0.5, 1.88], [0.86, 1.87], [1.18, 1.9], [1.36, 1.97], [1.43, 2.05], [1.4, 2.12], [1.3, 2.16], [1.36, 2.2], [1.52, 2.23], [BOWL, 2.27], [BOWL + 0.01, 2.3], [BOWL - 0.03, 2.315], [BOWL - 0.14, 2.3], [BOWL - 0.2, 2.24], [0.4, 2.2]].map((v) => new THREE.Vector2(...v)), N), pos = bowl.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), r = Math.hypot(pos.getX(i), pos.getZ(i)); if (r < 1.1 || y > 2.14) continue;
    const k = 1 + 0.06 * (Math.abs(Math.sin(Math.atan2(pos.getX(i), pos.getZ(i)) * 18)) ** 0.6 - 0.7); pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k);
  }
  bowl.computeVertexNormals(); p.add(bowl, DARK);
  p.lathe([[BOWL + 0.012, 2.262], [BOWL + 0.022, 2.3], [BOWL - 0.03, 2.322], [BOWL - 0.15, 2.306]], 72, GREEN, 0, 0, 0);
  p.cyl(BOWL - 0.15, BOWL - 0.15, 0.02, 48, POOL, 0, 2.285, 0);

  // The column: a stepped foot, the bell the swans lean on, an eight-sided shaft, and the dish with lion heads
  eight([[0.6, 2.28], [0.6, 2.36], [0.56, 2.38], [0.54, 2.44], [0.49, 2.47], [0.47, 2.52]], BRONZE);
  p.lathe([[0.42, 2.5], [0.36, 2.56], [0.3, 2.75], [0.27, 3.0], [0.27, 3.14], [0.33, 3.17], [0.34, 3.22], [0.31, 3.25], [0.3, 3.29], [0.24, 3.31]], 24, BRONZE, 0, 0, 0);
  eight([[0.24, 3.3], [0.24, 3.45], [0.265, 3.47], [0.265, 3.51], [0.21, 3.55], [0.195, 3.6], [0.195, 4.42], [0.225, 4.45], [0.225, 4.49], [0.2, 4.51], [0.21, 4.62], [0.27, 4.74], [0.33, 4.8], [0.36, 4.82]], BRONZE);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, side = 0.195 * Math.cos(TAU / 16); // the middle of a side
    for (const x of [-0.042, 0.042]) p.add(new THREE.BoxGeometry(0.012, 0.72, 0.014), BRONZE, turned(a, x, 4.0, side + 0.004)); for (const y of [3.64, 4.36]) p.add(new THREE.BoxGeometry(0.096, 0.012, 0.014), BRONZE, turned(a, 0, y, side + 0.004));
    for (let k = 0; k < 5; k++) bead(0.016, BRONZE, ...at(a, side, 3.74 + k * 0.13).toArray());
    p.add(new THREE.TorusGeometry(0.032, 0.011, 5, 10), BRONZE, turned(a, 0, 3.385, 0.225)); p.add(new THREE.TorusGeometry(0.03, 0.01, 5, 10), BRONZE, turned(a, 0, 4.565, 0.2));
    p.limb(at(a, 0.2, 4.6).toArray(), at(a, 0.37, 4.8).toArray(), 0.028, 0.05, BRONZE, 7); bead(0.045, BRONZE, ...at(a, 0.38, 4.77).toArray()); // leaves under the dish
    for (const e of [-1, 1]) p.add(new THREE.TorusGeometry(0.024, 0.008, 4, 9, 4.6), BRONZE, turned(a + TAU / 16, e * 0.04, 4.97, 0.522)); // scrolls between the heads
  }
  p.lathe([[0.3, 4.8], [0.42, 4.84], [0.5, 4.89], [0.525, 4.91], [0.515, 4.93], [0.515, 5.01], [0.54, 5.03], [0.54, 5.06], [0.5, 5.075], [0.24, 5.08]], 32, BRONZE, 0, 0, 0);
  p.lathe([[0.245, 5.07], [0.24, 5.16], [0.225, 5.2], [0.22, 5.27], [0.25, 5.3], [0.275, 5.34], [0.285, 5.41], [0.275, 5.46], [0.24, 5.495], [0, 5.505]], 28, BRONZE, 0, 0, 0);
  for (let i = 0; i < 30; i++) bead(0.014, BRONZE, ...at((i / 30) * TAU, 0.243, 5.3).toArray());
  p.add(new THREE.BoxGeometry(0.2, 0.09, 0.015), DARK, M().makeTranslation(0, 4.86, 0.49)); // plaque

}

/** Foaming jets in the basin, the swans', and the drip from the lip of the bowl. A mesh of its own: jets have holes, and a mesh
 * with holes can't be drawn depth first (landmark-kit.js), which for stone and bronze saves most of their cost. */
export function buildJets(THREE, p) {
  const { M, hash, at } = tools(THREE);
  const arc = (a, b, lift, wide, hex, n = 12, sides = 4) => p.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).setY(Math.max(a.y, b.y) + lift), b), n, wide, sides), hex);
  for (let i = 0; i < 8; i++) { // a thick column of foam: a lumpy core in two running shells of drops, and some that fall outside
    const a = ((i + 0.5) / 8) * TAU, c = at(a, 2.45, 0), high = 0.52 + 0.1 * hash(i, 1), sides = 14;
    const column = (wide, rough, tall, n, hex) => {
      const jet = new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return new THREE.Vector2(wide * (1 - 0.14 * u) * Math.sqrt(1.0001 - u ** 5), u * high * tall); }), sides), q = jet.attributes.position;
      for (let v = 0; v < q.count; v++) { const row = v % (n + 1), side = Math.floor(v / (n + 1)) % sides, k = 1 + rough * (hash(side + 3 * i, row + wide * 50) - 0.5); q.setXYZ(v, q.getX(v) * k, q.getY(v) + (row ? rough * 0.09 * (hash(row, side + i) - 0.5) : 0), q.getZ(v) * k); }
      jet.computeVertexNormals(); p.add(jet, hex, M().makeTranslation(c.x, WATER, c.z));
    };
    column(0.125, 0.7, 0.94, 10, FOAM); column(0.165, 0.4, 1, 6, DOWN);
    p.add(new THREE.CircleGeometry(0.3, 14).rotateX(-Math.PI / 2), DOWN, M().makeTranslation(c.x, WATER + 0.012, c.z));
    for (let k = 0; k < 9; k++) { const b = (k / 9) * TAU + i, r = 0.2 + 0.1 * hash(k, i); arc(new THREE.Vector3(c.x + Math.sin(b) * 0.06, WATER + high * 0.9, c.z + Math.cos(b) * 0.06), new THREE.Vector3(c.x + Math.sin(b) * r, WATER, c.z + Math.cos(b) * r), 0.1, 0.01, DOWN, 4, 3); }
  }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, from = at(a, 0.2 + 0.63 * SWAN, 2.5 + 0.87 * SWAN); for (let k = 0; k < 3; k++) arc(from, at(a + (k - 1) * 0.03, 1.38 + 0.05 * k, 2.29), 0.1, k === 1 ? 0.012 : 0.006, OUT); }
  for (let i = 0; i < 64; i++) { const a = (Math.floor(i / 4) + 0.12 * (i % 4) + 0.5 * hash(Math.floor(i / 4), 3)) / 16 * TAU; arc(at(a, BOWL + 0.015, 2.27), at(a, BOWL + 0.05 + 0.05 * hash(i, 2), WATER), 0.01, 0.0035 + 0.003 * hash(i, 5), DOWN, 3, 3); }
}
