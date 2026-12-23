// Bounding boxes and spheres of plain float positions, read straight from the array. three.js copies every corner
// into a vector first, which took about 200 ms while loading. The results are the same to the last bit.
// Importing this file is enough. Anything unusual (morph targets, interleaved or packed numbers) goes to three.js.
import { BufferGeometry, Box3, Sphere, Vector3 } from 'three';

const proto = BufferGeometry.prototype, slowBox = proto.computeBoundingBox, slowSphere = proto.computeBoundingSphere;
const box = new Box3();

/** Box of the positions, or null if three.js should do it: nothing there, unusual, or not a number. */
function boxOf(g, out) {
  const p = g.attributes.position, a = p?.array;
  if (!p?.isBufferAttribute || p.isInterleavedBufferAttribute || !(a instanceof Float32Array) || p.itemSize !== 3 || !p.count || g.morphAttributes.position) return null;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, sum = 0;
  for (let i = 0, n = p.count * 3; i < n; i += 3) {
    const x = a[i], y = a[i + 1], z = a[i + 2];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
    sum += x + y + z;
  }
  if (!Number.isFinite(sum)) return null; // three.js reports broken positions
  out.min.set(x0, y0, z0);
  out.max.set(x1, y1, z1);
  return out;
}

proto.computeBoundingBox = function () {
  if (!boxOf(this, (this.boundingBox ??= new Box3()))) slowBox.call(this);
};

proto.computeBoundingSphere = function () {
  if (!boxOf(this, box)) { slowSphere.call(this); return; }
  const s = (this.boundingSphere ??= new Sphere(new Vector3(), -1)), { x, y, z } = box.getCenter(s.center);
  const p = this.attributes.position, a = p.array;
  let far = 0;
  for (let i = 0, n = p.count * 3; i < n; i += 3) {
    const dx = x - a[i], dy = y - a[i + 1], dz = z - a[i + 2], d = dx * dx + dy * dy + dz * dz;
    if (d > far) far = d;
  }
  s.radius = Math.sqrt(far);
};
