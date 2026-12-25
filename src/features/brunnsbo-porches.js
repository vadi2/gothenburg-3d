// The porches of the row houses on Romangatan (T72): two white screens and a flat roof with a white edge before the door of every home, after photos on
// Wikimedia Commons. How wide and deep they are is a guess. The doors: `districts/brunnsbo.js`.
import { BoxGeometry, Color, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const OUT = [0.653, -0.757]; // the way the street lies, east and south: the same to 1.5 degrees at every home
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
    const at = new Object3D(), places = [], [ox, oz] = OUT;
    at.rotation.y = Math.atan2(ox, oz);
    for (const { look, doors } of ctx.buildings?.data ?? []) {
      if (look !== 'brunnsboRow') continue;
      const [x, z] = doors, w = 0.05;
      at.position.set(x, ctx.heightAt(x + ox, z + oz), z); at.updateMatrix();
      places.push(at.matrix.clone());
      for (const s of [-WIDE / 2 + w, WIDE / 2 - w]) { // the screens
        const corner = (along, out) => [x - oz * along + ox * out, z + ox * along + oz * out];
        ctx.addCollider(Float64Array.of(...corner(s - w, 0), ...corner(s + w, 0), ...corner(s + w, DEEP), ...corner(s - w, DEEP)), 'landmark');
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
  },
};
