// What stands in the yard of the concrete works in Gullbergsvass: heaps of gravel and sand, and the lorries with their drums, all in one mesh. Where: yards/gullberg-concrete.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heap, heapRing } from '../yards/heaps.js';
import { HEAPS, MIXERS } from '../yards/gullberg-concrete.js';
import { kit, mixer } from '../yards/machines.js';

const SEEN = 800; // m
const CAB = '#d8dad7', STUFF = { sand: '#b9a27c', grit: '#77746e', gravel: '#8f867c' };

export default {
  name: 'gullberg-concrete',
  order: 21, // before terrain-yards.js, whose goods keep clear of what is solid
  init(ctx) {
    const at = (x, z, turn = 0) => kit(x, ctx.heightAt(x, z), z, turn), parts = [];
    for (const [x, z, turn, drum] of MIXERS) { const k = at(x, z, ((turn + 90) * Math.PI) / 180); mixer(ctx, k, CAB, drum); parts.push(...k.parts); }
    for (const [x, z, long, wide, high, turn, what] of HEAPS) {
      const k = at(x, z);
      for (const [geometry, colour] of heap(THREE, [0, 0, long, wide, high, turn, STUFF[what]])) k.part(geometry, colour);
      ctx.addCollider(heapRing([x, z, long, wide, high, turn]), 'landmark');
      parts.push(...k.parts);
    }
    const mesh = new THREE.Mesh(mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))), new THREE.MeshLambertMaterial({ vertexColors: true, name: 'gullberg-concrete' }));
    mesh.name = 'gullberg-concrete'; mesh.castShadow = mesh.receiveShadow = true;
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    const { center, radius } = mesh.geometry.boundingSphere;
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) - radius < SEEN; });
  },
};
