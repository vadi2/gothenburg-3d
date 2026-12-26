// The humps of bare rock on the lawns between the houses. Where: src/yards/rocks.js, asked by yards.js, so that hedges and
// beds keep away from them. What they look like: src/yards/rock-models.js. One instanced mesh per shape holds what is near the camera.
import { Grid } from '../core/spatial.js';
import { solidMaterial } from './terrain-undergrowth.js';
import { hump, SORTS } from '../yards/rock-models.js';

const LEVELS = { standard: { reach: 170, room: 70 }, cinematic: { reach: 340, room: 220 } }; // m; at most this many of each shape
const STEP = 6;        // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 90;  // m above the ground at which they are too small to matter
const DEEP = 0.03;     // of its size, how far a hump is sunk in

export default {
  name: 'yard-rocks',
  order: 99,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard, material = solidMaterial(ctx, level.reach);
    const meshes = SORTS.map((_, i) => {
      const mesh = new THREE.InstancedMesh(hump(THREE, i), material, level.room);
      Object.assign(mesh, { name: 'yard-rock', count: 0, visible: false, frustumCulled: false, castShadow: true, receiveShadow: true });
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.userData.noTile = true;
      scene.add(mesh);
      return mesh;
    });
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    const at = new THREE.Vector2(Infinity, 0), m = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), up = new THREE.Vector3(), pos = new THREE.Vector3(), size = new THREE.Vector3();
    const turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), n = [0, 1, 0];
    const hide = () => { for (const o of meshes) o.visible = false; at.x = Infinity; };
    let grid = null;
    ctx.onUpdate(() => {
      if (!ctx.yardRocks || !terrain.dryAround) return;
      if (!grid) {
        grid = new Grid(48);
        for (const r of ctx.yardRocks) grid.insert(r, r.x, r.z, r.x, r.z);
        terrain.dryAround(ctx.yardRocks);
        ctx.materials.near('rock', (x, z) => grid.near(x, z, 90).some((r) => Math.hypot(r.x - x, r.z - z) < 90));
        ctx.stats.yardRocks = ctx.yardRocks.length;
      }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) return hide();
      if (Math.hypot(x - at.x, z - at.y) < STEP) return;
      if (!ctx.turn()) return;
      at.set(x, z);
      const near = SORTS.map(() => []);
      for (const r of grid.near(x, z, level.reach + STEP)) if ((r.d = Math.hypot(r.x - x, r.z - z)) < level.reach + STEP) near[r.sort].push(r);
      near.forEach((list, i) => {
        if (list.length > level.room) list.sort((a, b) => a.d - b.d).length = level.room;
        list.forEach((r, k) => {
          terrain.normalAt(r.x, r.z, n, 0); // it follows the slope
          turn.setFromUnitVectors(Y, up.set(...n)).multiply(spin.setFromAxisAngle(Y, r.rot));
          meshes[i].setMatrixAt(k, m.compose(pos.set(r.x, ctx.heightAt(r.x, r.z) - (ctx.sunkAt?.(r.x, r.z) ?? 0) - DEEP * r.s, r.z), turn, size.setScalar(r.s)));
        });
        meshes[i].count = list.length;
        meshes[i].visible = list.length > 0;
        meshes[i].instanceMatrix.needsUpdate = true;
      });
    });
  },
};
