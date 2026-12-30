// Humps of bedrock in a lawn, after photos of yards in Björkekärr and Rosendal (docs/reference/suburbs.md): gneiss in
// tilted layers, ground smooth by the ice on one side and broken off in ledges on the other. Half their length is 1.
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// wide: half its width; high: its top; ledge: height of a step; tilt: how much the layers rise towards the broken end (-x)
export const SORTS = [
  { wide: 0.62, high: 0.25, ledge: 0.095, tilt: 0.12, seed: 1.3 },
  { wide: 0.5, high: 0.3, ledge: 0.12, tilt: 0.18, seed: 4.1 },
  { wide: 0.74, high: 0.15, ledge: 0.065, tilt: 0.09, seed: 7.7 },
];
const RINGS = [0.16, 0.3, 0.42, 0.52, 0.61, 0.69, 0.76, 0.82, 0.88, 0.93, 0.97, 1, 1.07], SIDES = 32; // the last ring lies in the ground
const UNDER = 0.13;
const CREASE = 0.5;  // rad between two faces from which their edge is sharp
const BARE = 0.14;   // the larger, the barer: added per metre of size to what keeps moss off (terrain-undergrowth.js)

/** The outline of a hump at angle a, as x, z. */
export function outline(sort, a) {
  const { wide, seed } = SORTS[sort], k = 0.9 + 0.09 * Math.sin(2 * a + seed) + 0.07 * Math.sin(3 * a + 2.3 * seed) + 0.04 * Math.sin(7 * a + 5 * seed);
  return [Math.cos(a) * k, Math.sin(a) * k * wide];
}

export function hump(THREE, sort) {
  const { high, ledge, tilt, seed } = SORTS[sort], points = [0, 0, 0], index = [];
  const wave = (x, z) => Math.sin(x * 4.1 + seed + 1.3 * Math.sin(z * 3.7)) * Math.sin(z * 5.3 + 2 * seed);
  const top = (x, z, r) => {
    const dome = high * Math.max(0, 1 - r ** 2.6) ** 0.6 * (1 + 0.18 * wave(x, z)) - x * tilt * (1 - r * r);
    // The layers lie aslant: seen from the broken end they are steps.
    const lie = 0.16 * x + 0.1 * z, step = (dome + lie) / ledge + 0.25 * wave(z * 1.7, x * 1.7), whole = Math.floor(step), part = step - whole;
    const broken = (whole + Math.min(1, Math.max(0, part - 0.74) / 0.26)) * ledge - lie - 0.02;
    const share = Math.min(1, Math.max(0, 0.62 - x * 1.6 + 0.6 * wave(x + 2, z)));
    return Math.max(0.012 * (1 - r), dome + (broken - dome) * share);
  };
  points[1] = top(0, 0, 0);
  RINGS.forEach((r, j) => {
    for (let i = 0; i < SIDES; i++) {
      const [u, v] = outline(sort, (6.2832 * (i + (j % 2) / 2)) / SIDES);
      points.push(u * r, r > 1 ? -UNDER : r === 1 ? -0.02 : top(u * r, v * r, r), v * r);
      const n = (i + 1) % SIDES, a = 1 + j * SIDES + i, b = 1 + j * SIDES + n;
      if (!j) { index.push(0, b, a); continue; }
      const c = a - SIDES, d = b - SIDES;
      if (j % 2) index.push(c, b, a, c, d, b); else index.push(c, d, a, d, b, a);
    }
  });
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  g = mergeVertices(toCreasedNormals(g, CREASE));
  const { position: p } = g.attributes, c = new Float32Array(3 * p.count), made = new Float32Array(3 * p.count);
  for (let i = 0; i < p.count; i++) { // damp and dark where it leaves the ground
    const k = Math.min(1, 0.5 + Math.max(0, p.getY(i)) * 7) * (1 + 0.1 * wave(p.getX(i) * 3, p.getZ(i) * 3));
    c.set([0.13 * k, 0.13 * k, 0.119 * k], 3 * i); // as rock() in features/terrain.js
    made[3 * i] = BARE; // and 0, 0: rock
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aMade', new THREE.BufferAttribute(made, 3));
  return g;
}
