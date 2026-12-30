// Houses beyond the height grid that have a model of their own in place of walls and a roof on their outline in far-houses.json: the two boiler houses of Järnbrott (../landmarks/tratten.js, ../landmarks/jarnbrott-boilers.js), and Lyktan, the kiosk on its bridge (../landmarks/lyktan.js).
// eastern-estates.js leaves them to this file. If they can't be built, nothing stands there and one rides through.
import * as THREE from 'three';
import { boxMiddle } from '../buildings/districts/settle.js';
import { pointInRing, ringBounds } from '../core/geo.js';
import { createSites } from '../core/landmark-kit.js';
import { facade } from './landmarks/facade.js';
import boilers from '../landmarks/jarnbrott-boilers.js';
import lyktan from '../landmarks/lyktan.js';
import tratten from '../landmarks/tratten.js';
import { slim } from '../yards/slim.js';

export const MODELS = [tratten, boilers, lyktan];
/** The house of far-houses.json that a model stands for. */
export const houseOf = ({ house: [x, z] }, houses) => houses.find(({ r: [r] }) => { const [cx, cz] = boxMiddle(r); return Math.abs(cx - x) < 0.5 && Math.abs(cz - z) < 0.5; });

/** From a model's own x and z to those of the game. */
const worldOf = ({ at: [x, z], turn }) => { const a = (turn * Math.PI) / 180; return ([u, v]) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]; };

export default {
  name: 'boiler-houses',
  order: 13, // after eastern-estates.js has asked for its houses
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    const outlines = new Set(); // of far-houses.json: they keep the trees out until the model stands
    const walls = new Set(); // of the models: there from the start, so that no tree is planted in them
    let done = false, failed = false;
    ctx.addPassRule((x, z, c) => (done && outlines.has(c.data)) || (failed && walls.has(c.data)));
    for (const { solids, high, ...model } of MODELS) for (const ring of solids.map((r) => r.map(worldOf(model)))) {
      const data = { r: [ring.flatMap(([east, south]) => [Math.round(east * 10), Math.round(south * -10)])], h: high * 10 };
      walls.add(data);
      ctx.addCollider(Float64Array.from(ring.flat()), 'building', data);
    }
    ctx.farHouses.then((houses) => {
      for (const model of MODELS) {
        const it = houseOf(model, houses);
        if (it) { it.modelled = 1; outlines.add(it); } else console.warn(`[boiler-houses] no house at ${model.house} for ${model.name}`);
      }
    }, () => {}); // eastern-estates.js says so
    const { kit, mat } = await createSites(ctx, 'boiler-houses', { closed: true }).catch((err) => { done = failed = true; throw err; });
    ctx.later('boiler-houses', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      try {
        if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
        for (const [i, { name, at: [x, z], turn, solids, roof, build }] of MODELS.entries()) {
          const p = kit.parts(), f = facade(p, 71 + i), a = (turn * Math.PI) / 180, world = worldOf({ at: [x, z], turn });
          const rings = solids.map((ring) => ring.map(world)), heights = rings.flat().map((q) => ctx.farGround(...q));
          const y = heights.reduce((s, h) => s + h, 0) / heights.length;
          build(p, f, (...q) => ctx.farGround(...world(q)) - y);
          f.done();
          const mesh = new THREE.Mesh(p.merge(), mat);
          mesh.name = `boiler-houses-${name}`;
          mesh.position.set(x, y, z);
          mesh.rotation.y = a;
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.userData.farVersion = true;
          await add(slim(mesh));
          if (roof) { // the camera and landings keep out of it
            const over = Float64Array.from(roof.ring.flatMap(world)), level = ctx.farGround(x, z), it = { under: level + roof.under, top: level + roof.top };
            ctx.addRoof((px, pz) => (pointInRing(px, pz, over) ? it : null), ringBounds(over));
          }
        }
      } catch (err) {
        failed = true;
        throw err;
      } finally { done = true; } // where nothing came to stand, one rides through
    }, { standard: true });
  },
};
