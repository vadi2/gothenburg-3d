// The porches of the row houses on Romangatan (T72): two white screens and a flat roof with a white edge before the door of every home, after photos on
// Wikimedia Commons. How wide and deep they are is a guess. Where the doors are comes from the extruder.
import { BoxGeometry, Color, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { signedArea } from '../buildings/shapes.js';

const WIDE = 2, DEEP = 1.15, HIGH = 2.55, SEEN = 350; // m; SEEN: from how far away they are drawn

/** One porch: the wall at z 0, the way out along +z, its foot at y 0. */
function porch() {
  const box = (w, h, d, x, y, z, hex) => {
    const g = new BoxGeometry(w, h, d).translate(x, y, z), c = new Color(hex).toArray();
    return g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => c[i % 3]), 3));
  };
  const boards = [-1, 1].flatMap((s) => [0.2, 0.48, 0.76, 1.04].map((z) => box(0.05, HIGH + 0.5, 0.24, s * (WIDE / 2 - 0.05), HIGH / 2 - 0.25, z - 0.05, '#e4e2dc')));
  return mergeGeometries([...boards, box(WIDE, 0.2, DEEP, 0, HIGH + 0.1, DEEP / 2, '#e9e7e1'), box(WIDE + 0.12, 0.05, DEEP + 0.08, 0, HIGH + 0.22, DEEP / 2 + 0.02, '#3a3a3a')]);
}

export default {
  name: 'brunnsbo-porches',
  order: 42,
  init(ctx) {
    if (!ctx.buildings) return;
    ctx.background('brunnsbo-porches', ctx.buildings.ready.then(() => {
      const homes = ctx.buildings.data.filter((b) => b.look === 'brunnsboRow').flatMap(({ r: [ring] }) => ring.flatMap((_, i) => {
        if (i % 2) return [];
        const way = signedArea(ring) > 0 ? 1 : -1; // the outlines run either way round
        const k = (i + 2) % ring.length, ax = ring[i] / 10, az = -ring[i + 1] / 10, dx = ring[k] / 10 - ax, dz = -ring[k + 1] / 10 - az, long = Math.hypot(dx, dz);
        return [{ ax, az, ux: dx / long, uz: dz / long, long, way }];
      }));
      const at = new Object3D(), places = [], e = ctx.buildings.entrances;
      for (let i = 0; i < e.length; i += 2) {
        const x = e[i], z = e[i + 1];
        if (x < 285 || x > 490 || z < -2375 || z > -2165) continue;
        const wall = homes.find(({ ax, az, ux, uz, long }) => { const s = (x - ax) * ux + (z - az) * uz; return s > 0 && s < long && Math.abs((x - ax) * uz - (z - az) * ux) < 0.05; });
        if (!wall) continue;
        const ox = -wall.uz * wall.way, oz = wall.ux * wall.way; // outwards
        if (ox - oz < 1) continue; // only to the street in the north-east
        at.position.set(x, ctx.heightAt(x + ox, z + oz), z); at.rotation.y = Math.atan2(ox, oz); at.updateMatrix();
        places.push(at.matrix.clone());
        for (const s of [-1, 1]) { // the screens
          const px = x + s * wall.ux * (WIDE / 2 - 0.05), pz = z + s * wall.uz * (WIDE / 2 - 0.05), w = 0.05;
          ctx.addCollider(Float64Array.of(px - wall.ux * w, pz - wall.uz * w, px + wall.ux * w, pz + wall.uz * w, px + wall.ux * w + ox * DEEP, pz + wall.uz * w + oz * DEEP, px - wall.ux * w + ox * DEEP, pz - wall.uz * w + oz * DEEP), 'landmark');
        }
      }
      if (!places.length) return;
      const mesh = new InstancedMesh(porch(), new MeshLambertMaterial({ vertexColors: true }), places.length);
      places.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.name = mesh.material.name = 'brunnsbo-porches';
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
      const { center, radius } = mesh.boundingSphere;
      ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN + radius; });
      ctx.stats.brunnsboPorches = places.length;
    }));
  },
};
