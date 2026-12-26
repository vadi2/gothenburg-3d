// The landmark houses of src/features/landmarks/*.js, and how one is modelled. Runs in worker-landmarks.js; the game itself only loads this
// file when that worker cannot start. So nothing here may use the document or ctx, and nothing in the main bundle should import it.
import { BufferAttribute } from 'three'; // by name: `import *` handed on would bring all of three.js into the worker
import { createKit, modelSite } from '../core/landmark-kit.js';
import { packed, shared } from '../core/pack-geometry.js';
import { facade, LIT, ROOM } from '../features/landmarks/facade.js';
import { carve } from './gateways.js';

// Every file in landmarks/ whose default export is a list takes part; the others there are shared parts. Nothing to register here.
const FILES = import.meta.glob('../features/landmarks/*.js', { eager: true });
const HOUSES = Object.keys(FILES).sort().flatMap((k) => (Array.isArray(FILES[k].default) ? FILES[k].default : []));

/** What the game needs to know of each house before it is modelled: everything but build(). */
export const list = HOUSES.map((b) => Object.fromEntries(Object.entries(b).filter(([, v]) => typeof v !== 'function')));

let kit = null;

/**
 * Model house `i` of the list. { x, z, rot, ring } as in modelSite(), `level` = height of its door, `blocks` = gateways through it.
 * Returns { house, details, bays }: the first two each { attributes, index, sphere, ground, colliders, footings }; details = null without `fine`; bays: { x, z, nx, nz, w, back }, its shop windows in the world, `back` m behind the wall.
 */
export function modelHouse({ i, x, z, rot, ring, level, blocks }, heightAt, quality) {
  kit ??= createKit();
  const b = HOUSES[i], site = (build) => modelSite(kit, heightAt, x, z, rot, ring, build, () => level);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const ground = (a, c) => heightAt(x + a * cos + c * sin, z - a * sin + c * cos) - level; // of the terrain at a local point, for models as wide as a stadium
  let details = null;
  const bays = []; // its shop windows, see on-wall.js
  const house = site((p, drop) => {
    const f = facade(p, i + 1, b.hall ? LIT : ROOM);
    f.gates = blocks; f.bays = bays;
    if (b.fine) details = site((q) => { // `fine`: window frames and the like in a mesh that casts no shadow
      f.fine = facade(q, i + 1);
      f.fine.gates = blocks;
      b.build(p, f, drop, ground, quality);
      f.fine.done();
    });
    else b.build(p, f, drop, ground, quality);
    f.done();
  });
  if (blocks.length) for (const part of [house, details]) if (part) carve({ BufferAttribute }, part.geometry, blocks);
  return { house: plain(house), details: details && plain(details), bays: bays.map((v) => ({ x: x + v.x * cos + v.z * sin, z: z - v.x * sin + v.z * cos, nx: v.nx * cos + v.nz * sin, nz: v.nz * cos - v.nx * sin, w: v.w, back: v.back })) };
}

/** Geometry as bare arrays (pack-geometry.js), which can be handed from one thread to the other without copying. */
function plain({ geometry, ...rest }) {
  const { center: c, radius } = geometry.boundingSphere, attributes = {};
  for (const [name, a] of Object.entries(geometry.attributes)) attributes[name] = packed(name, a) ?? { array: a.array, itemSize: a.itemSize };
  return { ...rest, ...(shared(attributes) ?? { attributes }), sphere: [c.x, c.y, c.z, radius] };
}
