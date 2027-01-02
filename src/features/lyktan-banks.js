// The two rocks that carry Lyktan, the kiosk on its bridge at Gregorianska gatan, and the bushes on them: turf and bare rock like the ground round them. Their shape: ../landmarks/lyktan.js; boiler-houses.js builds the house.
import { bankAt, bankMesh, BUSHES } from '../landmarks/lyktan.js';
import { turfMaterial } from '../landmarks/turf.js';

const [X, Z] = [3515, -4551];
/** Beyond the height grid the ground is drawn in large triangles, here up to 1 m higher than ctx.heightAt. Rocks, house and rider take it as it is drawn: all of it so many metres from the house, and none of it from there. */
const WHOLE = 20, NONE = 34;

export default {
  name: 'lyktan-banks',
  order: 44, // before yards.js, which draws the bushes
  init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farGround) return; // no ground there
    ctx.raiseGround((x, z, h) => h + Math.max(0, (ctx.terrain?.surfaceAt?.(x, z) ?? h) - h) * Math.max(0, Math.min(1, (NONE - Math.hypot(x - X, z - Z)) / (NONE - WHOLE))), { minx: X - NONE, minz: Z - NONE, maxx: X + NONE, maxz: Z + NONE });
    (ctx.gardenHedges ??= []).push(...BUSHES.map(([x, z, h], i) => ({ x, z, rot: i, len: 0, kind: 'bush', luck: (i * 0.382) % 1, h, wide: h * 1.15, get top() { return bankAt(x, z, ctx.farGround)[0] - 0.1; } })));
    ctx.materials.near('rock', (x, z) => Math.hypot(x - X, z - Z) < 130);
    ctx.later('lyktan-banks', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
      const { THREE } = ctx, { position, normal, bare, index } = bankMesh(ctx.farGround), turf = new THREE.Color('#6a7744').toArray(), geometry = new THREE.BufferGeometry();
      for (const [name, list, size] of [['position', position, 3], ['normal', normal, 3], ['color', position.map((_, i) => turf[i % 3]), 3], ['bare', bare, 1]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
      geometry.setIndex(index);
      const mesh = new THREE.Mesh(geometry, turfMaterial(ctx));
      mesh.name = 'lyktan-banks';
      mesh.castShadow = mesh.receiveShadow = true;
      await add(mesh);
    }, { standard: true });
  },
};
