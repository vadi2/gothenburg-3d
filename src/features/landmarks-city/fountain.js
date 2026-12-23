// Järntorgsbrunnen, "the five continents" (Tore Strindberg, 1927): a low ten-sided granite basin, in it a raised one with
// relief panels and five crouching bronze women on posts, and a tall dark bowl in the middle. Place, height and the places of
// the women come from the map data (OpenStreetMap); measures and figures are interpretations after a photo, not a survey.
import { C, KIND, paint } from '../../core/landmark-kit.js';

const RIM = paint('#7d7b78', KIND.granite + 64), STEP = paint('#77756f', 'paving'), POST = paint('#857e75', KIND.granite + 64), STAIN = paint('#988a6c', KIND.granite + 64);
const PANEL = paint('#5a4f45', 0), SCROLL = paint('#7c6e5e', 0), IRON = paint('#24232a', 0), WATER = paint('#4a5d55', 'water');
const RISING = paint('#dfeaef', KIND.spray), FALLING = paint('#dfeaec', KIND.spray + 64);
const SIDES = 10, OUT = 5.5, IN = 3.5, POST_TOP = 1.78;

export const BASIN = { x: -818.4, z: 832.1, rot: 0.808, solid: OUT + 0.3 }; // turned so that a corner with a post points along +z
const corner = (i, r) => { const a = (i / SIDES) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r]; };
/** Where the bronzes stand: [name in statues.bin, places]. */
export const FIGURES = [
  ...['womanA', 'womanB', 'womanC', 'womanE', 'womanD'].map((name, i) => { const [x, z] = corner(2 * i, 3.42); return [name, [{ k: 1.45, x, y: POST_TOP, z, yaw: Math.atan2(x, z) }]]; }),
  ['dolphin', [0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return { k: 1.15, x: Math.sin(a) * 0.3, y: 3.55, z: Math.cos(a) * 0.32, yaw: a }; })],
];

export function buildFountain(THREE, p, drop) {
  const M = () => new THREE.Matrix4();
  p.lathe([[OUT + 1.15, -drop - 0.6], [OUT + 1.15, 0.07], [OUT + 1.12, 0.1], [OUT, 0.1]], SIDES, STEP, 0, 0, 0);
  p.lathe([[OUT + 0.14, 0], [OUT + 0.14, 0.42], [OUT - 0.22, 0.42], [OUT - 0.22, 0]], SIDES, RIM, 0, 0, 0);
  for (let i = 0; i < SIDES; i++) { // the thick round rim people sit on
    const [ax, az] = corner(i, OUT), [bx, bz] = corner(i + 1, OUT);
    p.limb([ax, 0.44, az], [bx, 0.44, bz], 0.27, 0.27, RIM, 16);
    p.add(new THREE.SphereGeometry(0.272, 16, 10), RIM, M().makeTranslation(ax, 0.44, az));
  }
  p.lathe([[OUT, 0.36], [0, 0.36]], SIDES, WATER, 0, 0, 0);
  // The raised basin: a stained footing, panels with scrolls, a flat cap.
  p.lathe([[IN + 0.22, 0], [IN + 0.22, 0.72], [IN, 0.78]], SIDES, STAIN, 0, 0, 0);
  p.lathe([[IN, 0.78], [IN, 1.42]], SIDES, PANEL, 0, 0, 0);
  p.lathe([[IN, 1.4], [IN + 0.07, 1.42], [IN + 0.07, 1.5], [IN - 0.28, 1.5], [IN - 0.28, 1.2]], SIDES, PANEL, 0, 0, 0);
  p.lathe([[IN - 0.2, 1.34], [0, 1.34]], SIDES, WATER, 0, 0, 0);
  for (let i = 0; i < SIDES; i++) {
    const a = ((i + 0.5) / SIDES) * Math.PI * 2, apothem = IN * Math.cos(Math.PI / SIDES), put = M().makeRotationY(a).multiply(M().makeTranslation(0, 0, apothem)), s = i % 2 ? 1 : -1; // s: towards the post
    const add = (g, hex, x, y, turn = 0) => p.add(g, hex, put.clone().multiply(M().makeRotationZ(turn).setPosition(x, y, 0.02)));
    for (const y of [0.84, 1.36]) add(new THREE.BoxGeometry(1.7, 0.035, 0.05), SCROLL, -0.12 * s, y);
    const vine = (pts, wide) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), pts.length * 3, wide, 5).scale(1, 1, 0.6), SCROLL, -0.14 * s, 1.1);
    vine(Array.from({ length: 13 }, (_, k) => [(k / 12 - 0.5) * 1.6, 0.1 * Math.sin((k / 12) * Math.PI * 4)]), 0.022); // a running stem, with a curl and a leaf in every bend
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.4, up = k % 2 ? 1 : -1;
      vine(Array.from({ length: 9 }, (_, j) => { const t = j / 8, q = 0.115 * (1 - 0.8 * t), g = up * (Math.PI / 2 + t * 7.5); return [x + 0.03 + Math.cos(g) * q, 0.03 * up + Math.sin(g) * q]; }), 0.017);
      for (const d of [-1, 1]) add(new THREE.SphereGeometry(1, 7, 5).scale(0.055, 0.022, 0.015), SCROLL, x - 0.14 * s + d * 0.13, 1.1 - 0.15 * up, d * up * 0.6);
    }
  }
  for (let i = 0; i < SIDES; i += 2) { // posts for the women
    const a = (i / SIDES) * Math.PI * 2, [x, z] = corner(i, IN - 0.08), turn = M().makeRotationY(a).setPosition(x, 0, z);
    const post = (w, w1, y0, y1, hex) => p.add(new THREE.CylinderGeometry(w1 * 0.7071, w * 0.7071, y1 - y0, 4, 1).rotateY(Math.PI / 4), hex, turn.clone().multiply(M().makeTranslation(0, (y0 + y1) / 2, 0)), true);
    post(1.06, 1.02, 0, 0.8, STAIN); post(0.86, 0.76, 0.8, POST_TOP - 0.07, POST); post(0.82, 0.82, POST_TOP - 0.07, POST_TOP, POST);
  }
  const hash = (a, b) => Math.abs(Math.sin(a * 12.99 + b * 78.23) * 437.58) % 1, arc = (a, b, lift, wide, hex, n = 12, sides = 5) => p.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).setY(Math.max(a.y, b.y) + lift), b), n, wide, sides), hex);
  const at = (i, r, y) => { const [x, z] = corner(i, r); return new THREE.Vector3(x, y, z); };
  for (let i = 1; i < SIDES; i += 2) { // spouting heads between them: one jet out, and a fan of spray rising over the panels
    const [x, z] = corner(i, IN + 0.08);
    p.add(new THREE.SphereGeometry(0.2, 12, 8), PANEL, M().makeScale(1, 1.1, 1).setPosition(x, 1.28, z)); p.limb([x, 1.27, z], corner(i, IN + 0.34).toSpliced(1, 0, 1.22), 0.12, 0.075, PANEL, 10);
    arc(at(i, IN + 0.34, 1.22), at(i, IN + 1.2, 0.37), 0.02, 0.035, FALLING);
    for (let k = 0; k < 7; k++) arc(at(i + (k - 3) * 0.012, IN + 0.34, 1.24 - 0.02 * (k % 3)), at(i + (k - 3) * 0.035, IN + 0.95 + 0.09 * (k * 3 % 5), 0.37), 0.02, 0.012, FALLING, 8); // it frays on its way down
    for (let k = 0; k < 34; k++) { const side = hash(i, k) * 2 - 1, far = hash(k, i + 9); arc(at(i, IN + 0.06, 1.42), at(i + side * 0.62, IN + (far - 0.45) * 1.7, far > 0.42 ? 0.37 : 1.36), 1.5 - 0.7 * Math.abs(side) - 0.5 * hash(k, i + 4), 0.0055, RISING, 12, 3); }
  }
  // The bowl: cast in one piece, ribbed and scalloped towards the edge.
  const bowl = new THREE.LatheGeometry([[0.98, 1.2], [0.98, 1.42], [0.86, 1.5], [0.7, 1.55], [0.62, 1.72], [0.78, 1.8], [0.8, 1.86], [0.7, 1.93], [0.78, 2.15], [0.86, 2.2], [0.86, 2.26], [0.82, 2.3], [0.96, 2.68], [1.04, 2.72], [1.04, 2.8], [1, 2.84],
    [1.14, 3.14], [1.36, 3.36], [1.54, 3.46], [1.56, 3.56], [1.5, 3.6], [1.42, 3.54], [1.3, 3.44], [0, 3.42]].map((v) => new THREE.Vector2(...v)), 90), pos = bowl.attributes.position;
  for (let i = 0; i < pos.count; i++) { // fifteen leaves whose tips hang over the edge
    const y = pos.getY(i), r = Math.hypot(pos.getX(i), pos.getZ(i)), leaf = Math.abs(Math.cos(Math.atan2(pos.getX(i), pos.getZ(i)) * 7.5)), out = Math.min(1, Math.max(0, (y - 2.85) / 0.6)) * Math.min(1, Math.max(0, (r - 1) / 0.3)), k = 1 + (y > 1.9 ? 0.03 : 0) * (leaf - 0.5) + 0.12 * out * leaf;
    pos.setXYZ(i, pos.getX(i) * k, y - 0.1 * out * (r > 1.48 ? 1 - leaf : 0), pos.getZ(i) * k);
  }
  bowl.computeVertexNormals(); p.add(bowl, IRON);
  p.cyl(1.36, 1.36, 0.03, 30, WATER, 0, 3.51, 0);
  p.add(new THREE.CylinderGeometry(0.2, 0.34, 0.3, 12), C.bronze, M().makeTranslation(0, 3.62, 0));
  for (let i = 0; i < 75; i++) { const a = (Math.floor(i / 5) + 0.09 * (i % 5 - 2)) / 1.5, h = hash(i, 2); arc(at(a, 1.72, 3.5), at(a, 1.86 + 0.16 * h, 1.35), 0.02, 0.004 + 0.004 * h, FALLING, 5, 3); } // dripping over the edge
}
