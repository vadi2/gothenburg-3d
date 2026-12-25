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

/** A white dome 0.56 m wide with a grey cap and hook, origin at the light under it. */
export function domeGeo(T) {
  const dome = [[0.07, 0.29], [0.13, 0.275], [0.19, 0.235], [0.24, 0.17], [0.268, 0.09], [0.28, 0.02], [0.28, 0], [0.255, 0], [0.24, 0.05]];
  return model(T, [
    [new T.LatheGeometry(dome.map(([r, y]) => new T.Vector2(r, y)).reverse(), 20), '#e9e7df'],
    [cyl(T, 0.05, 0.075, 0.1, 10, 0, 0.33, 0), '#6f7672'],
    [cyl(T, 0.012, 0.012, 0.09, 5, 0, 0.4, 0), '#3b4441'],
    [cyl(T, 0.25, 0.2, 0.06, 16, 0, 0.03, 0), '#f3ead2'],
  ]);
}
