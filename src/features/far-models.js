// Houses beyond the height grid that have a model of their own in place of walls and a roof on their outline in far-houses.json: the two boiler houses of Järnbrott (../landmarks/tratten.js, ../landmarks/jarnbrott-boilers.js).
// eastern-estates.js leaves them to this file; the plain house comes back if there is no ground to stand on.
import * as THREE from 'three';
import { boxMiddle } from '../buildings/districts/settle.js';
import { createSites } from '../core/landmark-kit.js';
import { facade } from './landmarks/facade.js';
import boilers from '../landmarks/jarnbrott-boilers.js';
import tratten from '../landmarks/tratten.js';

export const MODELS = [tratten, boilers];

export default {
  name: 'far-models',
  order: 13, // after eastern-estates.js has asked for its houses
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    const outlines = new Set(); // of far-houses.json: they keep the trees out until the model stands
    let done = false;
    ctx.addPassRule((x, z, c) => done && outlines.has(c.data));
    ctx.farHouses.then((houses) => {
      for (const { name, house: [x, z] } of MODELS) {
        const it = houses.find(({ r: [r] }) => { const [cx, cz] = boxMiddle(r); return Math.abs(cx - x) < 0.5 && Math.abs(cz - z) < 0.5; });
        if (it) { it.modelled = 1; outlines.add(it); } else console.warn(`[far-models] no house at ${x},${z} for ${name}`);
      }
    }, () => {}); // eastern-estates.js says so
    const { kit, mat } = await createSites(ctx, 'far-models', { closed: true });
    ctx.later('far-models', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      try {
        if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
        for (const [i, { name, at: [x, z], turn, solids, high, build }] of MODELS.entries()) {
          const p = kit.parts(), f = facade(p, 71 + i), a = (turn * Math.PI) / 180, world = ([u, v]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
          const rings = solids.map((ring) => ring.map(world)), heights = rings.flat().map((q) => ctx.farGround(...q));
          build(p, f);
          f.done();
          const mesh = new THREE.Mesh(p.merge(), mat);
          mesh.name = `far-models-${name}`;
          mesh.position.set(x, heights.reduce((s, h) => s + h, 0) / heights.length, z);
          mesh.rotation.y = a;
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.userData.farVersion = true;
          await add(mesh);
          for (const ring of rings) ctx.addCollider(Float64Array.from(ring.flat()), 'building', { r: [ring.flatMap(([u, v]) => [Math.round(u * 10), Math.round(v * -10)])], h: high * 10 });
        }
      } finally { done = true; } // where nothing came to stand, one rides through
    }, { standard: true });
  },
};
