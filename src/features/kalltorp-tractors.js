// The tractors and small loaders in the works yard in the wood at (4082, 490), whose ground is in yards/far/kalltorp-from-above.js (T68). Where they stand and their colours: the city's aerial photo of 2025 (CC0).
import { Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { YARD } from '../yards/far.js';
import { kit, loader, tractor } from '../yards/machines.js';

const SEEN = 500; // m: from how far away they are drawn
const GREEN = '#2f7d4c', RED = '#a8392c', WEST = -Math.PI / 2, EAST = Math.PI / 2;
/** Middle (m), which way it looks (radians, 0 is south) and its colour; a loader is always yellow. */
const TRACTORS = [
  [4092, 484, WEST, GREEN], [4092, 487, WEST, GREEN], [4092, 505.5, WEST, GREEN], [4071.6, 484.5, 0.1, GREEN], [4063.5, 489, EAST, GREEN], [4070.6, 478, 0, RED],
];
const LOADERS = [[4089.5, 491.5, -1.3], [4062.6, 465.5, 0.3]];

export default {
  name: 'kalltorp-tractors',
  order: 41,
  init(ctx) {
    const at = (x, z, turn) => kit(x, ctx.heightAt(x, z) + YARD, z, turn);
    const parts = [
      ...TRACTORS.flatMap(([x, z, turn, colour]) => { const k = at(x, z, turn); tractor(ctx, k, colour); return k.parts; }),
      ...LOADERS.flatMap(([x, z, turn]) => { const k = at(x, z, turn); loader(ctx, k); return k.parts; }),
    ];
    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true, name: 'kalltorp-tractors' }));
    mesh.name = 'kalltorp-tractors';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    const { center } = mesh.geometry.boundingSphere;
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN; });
  },
};
