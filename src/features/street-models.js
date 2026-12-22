// Helpers for low-poly street furniture: many coloured parts merged into one geometry.

/** parts: [geometry, colour][]. Returns one non-indexed geometry with vertex colours. */
export function model(THREE, parts) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [geo, hex] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    c.set(hex);
    for (const v of g.attributes.position.array) pos.push(v);
    for (const v of g.attributes.normal.array) nor.push(v);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
export const box = (T, w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
export const cyl = (T, r0, r1, h, n, x, y, z) => new T.CylinderGeometry(r0, r1, h, n).translate(x, y, z);
