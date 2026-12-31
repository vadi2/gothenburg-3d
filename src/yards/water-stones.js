// The stones along a pond or a brook: one shape, and the photographed rock on it.
import { hash01 } from '../core/geo.js';

/** From -0.6 to 0.72 high, about 1 round. */
export function stoneShape(THREE) {
  const shape = new THREE.IcosahedronGeometry(1, 1), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { // no two sides alike; the same corner moves the same way in all its triangles
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)], k = 0.8 + 0.35 * hash01(Math.round(x * 50) * 7 + Math.round(y * 50) * 131 + Math.round(z * 50) * 1009);
    at.setXYZ(i, x * k, Math.max(-0.6, Math.min(0.72, y * k)), z * k);
  }
  shape.computeVertexNormals();
  return shape;
}

/** `middles` as [x, z]: the photo is fetched when the rider comes within 150 m of one. */
export function stoneMaterial(ctx, name, middles) {
  ctx.materials.near('rock', (x, z) => middles.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < 150));
  return ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ name }), 'rock');
}
