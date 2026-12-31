// The frames of planks round the vegetable beds at Silverkällegatan (T46). Where, and what grows in them: src/yards/silverkalla-beds.js. Its ground is drawn by pitches.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { likeMesh } from '../core/warm-programs.js';
import { LONG, SILVERKALLA_BEDS, WIDE } from '../yards/silverkalla-beds.js';

const SEEN = 300;                             // m from the eye
const THICK = 0.05, HIGH = 0.24, DEEP = 0.2;  // m: a plank, and how much of it is over and under the ground
const PLANKS = ['#8d7a60', '#9a8468', '#7c6c58', '#a08e74'];

export default {
  name: 'silverkalla-beds',
  order: 42,
  init(ctx) {
    const parts = SILVERKALLA_BEDS.flatMap(([, x, z, turn], i) => {
      const y = ctx.heightAt(x, z) + (HIGH - DEEP) / 2, c = new Color(PLANKS[(i * 3) % PLANKS.length]).toArray();
      return [[LONG, THICK, 0, WIDE / 2], [LONG, THICK, 0, -WIDE / 2], [THICK, WIDE, LONG / 2, 0], [THICK, WIDE, -LONG / 2, 0]].map(([long, wide, along, across]) => {
        const g = new BoxGeometry(long, HIGH + DEEP, wide).translate(along, 0, across).rotateY(turn).translate(x, y, z);
        g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
        return g;
      });
    });
    // Nobody rides through them; the camera sees over them. Such a thing lies along its own z.
    const reach = WIDE / 2, items = SILVERKALLA_BEDS.map(([, x, z, turn]) => ({ x, z, rot: turn + Math.PI / 2 }));
    ctx.posts?.push({ kind: 'planting', items, shade: [], parts: () => [[0, reach - LONG / 2, 0, LONG / 2 - reach, reach]] });
    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'vegetable-frames';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.prepare?.(likeMesh(mesh.material));
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    ctx.onUpdate(() => { mesh.visible = mesh.geometry.boundingSphere.center.distanceTo(ctx.camera.position) < SEEN; });
  },
};
