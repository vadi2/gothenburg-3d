// Bodies of animals: tubes with rounded ends along a line of rings, so that the light goes smoothly round them. Front towards +z, feet at y = 0.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SIDES = 10;

/**
 * A tube through `rings`: [x, y, z, half width, half height][], closed at both ends. The rings stand across the line. `colour(x, y, z, up)` gives the
 * colour of a corner, up being -1 on the belly and 1 on the back.
 */
export function tube(THREE, rings, colour, sides = SIDES) {
  const position = [], color = [], index = [], c = new THREE.Color(), way = new THREE.Vector3(), over = new THREE.Vector3(), side = new THREE.Vector3(), at = new THREE.Vector3();
  const add = (x, y, z, up) => { position.push(x, y, z); c.set(colour(x, y, z, up)); color.push(c.r, c.g, c.b); };
  rings.forEach(([x, y, z, w, h], i) => {
    const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)];
    way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    side.set(1, 0, 0).addScaledVector(way, -way.x).normalize();
    over.crossVectors(way, side);
    for (let k = 0; k < sides; k++) {
      const t = (k / sides) * 2 * Math.PI, s = Math.sin(t), u = Math.cos(t);
      at.set(x, y, z).addScaledVector(side, s * w).addScaledVector(over, u * h);
      add(at.x, at.y, at.z, over.y >= 0 ? u : -u);
    }
  });
  const n = rings.length;
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < sides; k++) {
    const a = i * sides + k, b = i * sides + ((k + 1) % sides), d = a + sides, e = b + sides;
    index.push(a, d, b, b, d, e);
  }
  for (const [i, turned] of [[0, false], [n - 1, true]]) {
    const middle = position.length / 3;
    add(rings[i][0], rings[i][1], rings[i][2], 0);
    for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + ((k + 1) % sides); index.push(...(turned ? [middle, b, a] : [middle, a, b])); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** A flat blade between four corners, seen from both sides: ears, wings, the palms of antlers. */
export function blade(THREE, corners, hex) {
  const g = new THREE.BufferGeometry(), c = new THREE.Color(hex), index = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...corners, ...corners].flat(), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 2 * corners.length }, () => [c.r, c.g, c.b]).flat(), 3));
  for (let i = 1; i + 1 < corners.length; i++) { const n = corners.length; index.push(0, i, i + 1, n, n + i + 1, n + i); }
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export const both = (make) => [-1, 1].map(make);
export const join = (parts) => mergeGeometries(parts);
