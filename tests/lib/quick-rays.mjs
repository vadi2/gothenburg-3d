// For city-page.mjs. The houses, streets and lawns of the whole city are a few meshes with millions of triangles, and a ray of three.js asks every one of them. Here a mesh is cut into
// blocks of BLOCK triangles, each with the box around it, and a ray asks only the blocks whose box it meets. The answers are the same, in the same order, for meshes without broken corners: tests/quick-rays.mjs.

/** Runs in the page as well, so it uses nothing from outside. Returns a function that puts back what three.js does by itself. */
export function quickRays(THREE) {
  const BLOCK = 64, SMALL = 1024, AIR = 0.01; // triangles; a mesh with fewer is not worth it; m, or a box round a flat roof would have no height
  const proto = THREE.Mesh.prototype, asItWas = proto._computeIntersections, known = new WeakMap(), box = new THREE.Box3();
  if (!asItWas) throw new Error('three.js has no Mesh._computeIntersections any more: change tests/lib/quick-rays.mjs');
  const version = (a) => (a ? a.version ?? a.data.version : -1);
  const boxesOf = (geometry) => {
    const { index, attributes: { position } } = geometry;
    const was = known.get(geometry);
    if (was && was.position === position && was.index === index && was.at === version(position) && was.indexAt === version(index)) return was.boxes;
    const count = index ? index.count : position.count, boxes = new Float64Array(Math.ceil(count / (BLOCK * 3)) * 6);
    for (let b = 0; b * BLOCK * 3 < count; b++) {
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = b * BLOCK * 3, end = Math.min(count, i + BLOCK * 3); i < end; i++) {
        const n = index ? index.getX(i) : i, x = position.getX(n), y = position.getY(n), z = position.getZ(n);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      }
      boxes.set([x0 - AIR, y0 - AIR, z0 - AIR, x1 + AIR, y1 + AIR, z1 + AIR], b * 6);
    }
    known.set(geometry, { position, index, at: version(position), indexAt: version(index), boxes });
    return boxes;
  };
  proto._computeIntersections = function (raycaster, found, ray) {
    const { geometry } = this, { index, attributes: { position }, drawRange: { start, count } } = geometry, all = index ? index.count : position?.count ?? 0, end = Math.min(all, start + count);
    // Bones and morphs move the corners, and a list of materials has ranges of its own.
    if (end - start < SMALL * 3 || start < 0 || start % 3 || Array.isArray(this.material) || this.isSkinnedMesh || geometry.morphAttributes.position) return void asItWas.call(this, raycaster, found, ray);
    const boxes = boxesOf(geometry), size = BLOCK * 3;
    try {
      for (let b = Math.floor(start / size); b * size < end; b++) {
        box.min.fromArray(boxes, b * 6); box.max.fromArray(boxes, b * 6 + 3);
        if (!ray.intersectsBox(box)) continue;
        geometry.drawRange.start = Math.max(start, b * size);
        geometry.drawRange.count = Math.min(end, (b + 1) * size) - geometry.drawRange.start;
        asItWas.call(this, raycaster, found, ray);
      }
    } finally { Object.assign(geometry.drawRange, { start, count }); }
  };
  return () => { proto._computeIntersections = asItWas; };
}
