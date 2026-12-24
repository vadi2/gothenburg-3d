// What stands about on Götaplatsen: stone cubes and timber boxes of greenery round Poseidon, and four small bronzes in front of
// the museum's arches. Kinds, sizes and the places of the bronzes are read off photos; where exactly the boxes and cubes stand is
// a guess, as they are moved every summer. Everything is in the frame of GOTA (see ../landmarks-city.js): +x west, +z to Avenyn.
import { C, KIND, paint } from '../../core/landmark-kit.js';

const CUBES_OF = ['#9b968e', '#8f8b85', '#a39d93'].map((c) => paint(c, 'step')), PLANKS = ['#a88a62', '#9c7e57', '#b0926a'], SOIL = '#3a2f26', PLINTH = paint('#57534e', KIND.granite + 64);
const LIME = ['#86a03a', '#6f8c30', '#a0b348'], DEEP = ['#4d6b35', '#5d7a3f', '#3f5a30'], BLOOM = '#8f2f58';

const BOXES = [ // [x, z, turned, tall]: in pairs at an angle, the way they stand in the photo
  [-12.4, 54.5, 0.3, 1], [-10.6, 57.2, -0.5, 0], [12.4, 54.5, -0.3, 0], [10.6, 57.2, 0.5, 1],
  [-13.2, 78, 0.1, 0], [-13.1, 80.6, -0.2, 1], [13.2, 78, -0.1, 1], [13.1, 80.6, 0.2, 0],
];
const CUBES = [];
for (const s of [-1, 1]) for (let z = 49; z < 86; z += 3) CUBES.push([s * 14, z]);
for (let x = -12; x <= 12; x += 3) if (Math.abs(x) > 2) CUBES.push([x, 48]); // the way to the museum stays open

/** A square of half width h with cut corners. */
const corners = (THREE, h, c) => new THREE.Shape([[h, c - h], [h, h - c], [h - c, h], [c - h, h], [-h, h - c], [-h, c - h], [c - h, -h], [h - c, -h]].map(([x, y]) => new THREE.Vector2(x, y)));
/** Two figures, each cast twice, on plinths up the broad steps. */
export const bronzes = () => [['youth', [-24.6, 11.35]], ['bather', [-10.25, 25.7]]].map(([name, at]) => [name, at.map((x) => ({ k: 0.76, x, y: 3.95, z: -17, yaw: x * -0.017 }))]);

/** Trees on the side terraces, as places in the frame of the square: two before Konsthallen, and a guess of the same in the east. */
export const TREES = [[24.4, 15.5], [24.4, 27], [-26, 18], [-26, 28]];

export function buildSquareDetails(THREE, p, { ground, fence, fine, urns }) {
  for (const [, places] of bronzes()) for (const { x, z } of places) {
    p.block(x - 0.38, x + 0.38, 0, 3.8, z - 0.38, z + 0.38, PLINTH); p.block(x - 0.45, x + 0.45, 3.8, 3.95, z - 0.45, z + 0.45, C.graniteDark);
    fence(square(x, z, 0.45, 0));
  }
  const cube = new THREE.ExtrudeGeometry(corners(THREE, 0.21, 0.012), { depth: 0.7, steps: 1, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -0.35, 0); // worn edges
  CUBES.forEach(([x, z], i) => {
    const y = ground(x, z), a = Math.sin(i * 12.9) * 0.12;
    p.add(cube.clone(), CUBES_OF[(i * 7) % 3], new THREE.Matrix4().makeRotationY(a).setPosition(x, y + 0.08, z));
    fence(square(x, z, 0.24, a));
  });
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const heaps = new Map(); // colour -> { pos, nor }
  /** Leaves on the skin of a round heap, each a small rhombus that takes its light from the heap's own curve. */
  const heap = (cx, cy, cz, r, up, colours, n, size, core) => {
    p.add(new THREE.IcosahedronGeometry(1, 1), core, new THREE.Matrix4().makeScale(r * 0.9, up * 0.9, r * 0.9).setPosition(cx, cy, cz));
    for (let i = 0; i < n; i++) {
      const y = 1 - 1.35 * ((i + 0.5) / n), q = Math.sqrt(1 - y * y), a = i * 2.39996 + rand(), out = 0.88 + 0.2 * rand();
      leaf(new THREE.Vector3(cx + Math.cos(a) * q * r * out, cy + y * up * out, cz + Math.sin(a) * q * r * out), new THREE.Vector3(Math.cos(a) * q, y + 0.35, Math.sin(a) * q).normalize(), size * (0.7 + 0.6 * rand()), colours[Math.floor(rand() * colours.length)]);
    }
  };
  const leaf = (o, n, size, hex, both = false) => {
    if (!heaps.has(hex)) heaps.set(hex, { pos: [], nor: [] });
    const { pos, nor } = heaps.get(hex), along = new THREE.Vector3(rand() - 0.5, rand() - 0.6, rand() - 0.5).normalize(); along.addScaledVector(n, 0.25 - along.dot(n)).normalize();
    const side = new THREE.Vector3().crossVectors(along, n).normalize().addScaledVector(n, (rand() - 0.5) * 0.6).multiplyScalar(size * 0.36);
    const at = (l, w) => o.clone().addScaledVector(along, l * size).addScaledVector(side, w).toArray(), [a, b, c, d] = [at(0, 0), at(0.45, 1), at(1, 0), at(0.45, -1)];
    for (const v of both ? [a, b, c, a, c, d, c, b, a, d, c, a] : [a, b, c, a, c, d]) { pos.push(...v); nor.push(n.x, n.y, n.z); }
  };
  const more = fine ? 2.2 : 1, small = fine ? 0.72 : 1;
  for (const [x, z, turned, tall] of BOXES) {
    const y = ground(x, z), c = Math.cos(turned), s = Math.sin(turned), put = (u, v) => [x + u * c + v * s, z - u * s + v * c], M = (u, h, v) => { const [a, b] = put(u, v); return new THREE.Matrix4().makeRotationY(turned).setPosition(a, y + h, b); };
    for (let i = 0; i < 3; i++) p.add(new THREE.BoxGeometry(1.7, 0.17, 1.1), PLANKS[i], M(0, 0.1 + i * 0.185, 0)); // three planks, dark gaps between
    p.add(new THREE.BoxGeometry(1.62, 0.7, 1.02), SOIL, M(0, 0.17, 0));
    for (const [u, v] of [[-0.62, 0.32], [0, 0.4], [0.62, 0.3], [0.55, -0.3], [-0.55, -0.32]]) {
      const [a, b] = put(u + (rand() - 0.5) * 0.1, v);
      heap(a, y + 0.62, b, 0.33 + 0.08 * rand(), 0.27, LIME, Math.round(105 * more), 0.125 * small, '#647c2b');
    }
    const [a, b] = put(0.1, -0.05);
    heap(a, y + 0.92, b, 0.5, 0.45, DEEP, Math.round(210 * more), 0.15 * small, '#3c5429');
    for (let i = 0; i < 12 * more; i++) { const [u, v] = put((rand() - 0.5) * 1.5, 0.3 + rand() * 0.25); leaf(new THREE.Vector3(u, y + 0.72 + rand() * 0.2, v), new THREE.Vector3(0, 0.8, 0.6), 0.1, BLOOM, true); }
    if (tall) for (let i = 0; i < 7; i++) { // a loose young shrub: thin stems, few leaves
      const e = (i / 7) * 6.283, lean = 0.25 + 0.3 * rand(), top = new THREE.Vector3(a + Math.cos(e) * lean, y + 1.9 + rand() * 0.6, b + Math.sin(e) * lean), low = new THREE.Vector3(a, y + 0.7, b);
      p.limb(low.toArray(), top.toArray(), 0.014, 0.006, C.wood, 4);
      for (let k = 0; k < 26 * more; k++) {
        const t = 0.35 + 0.65 * rand(), w = new THREE.Vector3(rand() - 0.5, rand() - 0.35, rand() - 0.5).normalize();
        leaf(low.clone().lerp(top, t).addScaledVector(w, 0.05 + 0.2 * rand() * (1.2 - t)), w.setY(w.y + 0.5).normalize(), 0.12 * small, DEEP[k % 3], true);
      }
    }
    fence([[-0.85, -0.55], [0.85, -0.55], [0.85, 0.55], [-0.85, 0.55]].map(([u, v]) => put(u, v)));
  }
  for (const [x, y, z] of urns) { // the two wide urns by the stairs: coleus and ivy hanging over the rim
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3; heap(x + Math.cos(a) * 1.15, y - 0.02, z + Math.sin(a) * 1.15, 0.55, 0.42, i % 2 ? LIME : DEEP, Math.round(120 * more), 0.17 * small, '#4d6a2b'); }
    for (const [u, v, h] of [[0, 0, 0.95], [0.5, 0.35, 0.62], [-0.5, 0.3, 0.68], [0.1, -0.55, 0.6]]) heap(x + u, y + 0.2 + h * 0.3, z + v, 0.62, h, DEEP, Math.round(190 * more), 0.2 * small, '#3c5429');
    for (let i = 0; i < 46 * more; i++) { const a = rand() * 6.283, q = 0.5 + rand() * 0.95; leaf(new THREE.Vector3(x + Math.cos(a) * q, y + 0.62 - q * 0.22 + rand() * 0.2, z + Math.sin(a) * q), new THREE.Vector3(Math.cos(a), 0.9, Math.sin(a)).normalize(), 0.16, i % 3 ? BLOOM : '#e9e4e0', true); }
  }
  for (const [hex, { pos, nor }] of heaps) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor), 3));
    p.add(g, hex);
  }
}

const square = (x, z, h, a) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]);
