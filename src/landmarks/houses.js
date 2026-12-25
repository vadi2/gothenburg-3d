// The landmark houses of src/features/landmarks/*.js, and how one is modelled. Runs in worker-landmarks.js; the game itself only loads this
// file when that worker cannot start. So nothing here may use the document or ctx, and nothing in the main bundle should import it.
import { BufferAttribute } from 'three'; // by name: `import *` handed on would bring all of three.js into the worker
import { createKit, modelSite } from '../core/landmark-kit.js';
import { facade, LIT, ROOM } from '../features/landmarks/facade.js';
import { carve } from './gateways.js';

// Every file in landmarks/ whose default export is a list takes part; the others there are shared parts. Nothing to register here.
const FILES = import.meta.glob('../features/landmarks/*.js', { eager: true });
const HOUSES = Object.keys(FILES).sort().flatMap((k) => (Array.isArray(FILES[k].default) ? FILES[k].default : []));
// What hangs in the windows, by file; nothing in churches, halls and mills. Files with flats: curtains, but in the houses there that are none, blinds.
const named = (files) => new Set(files.split(/\s+/).flatMap((name) => FILES[`../features/landmarks/${name}.js`]?.default ?? []));
const HOMES = named(`annedal-slabs axel-dahlstrom barken-west buras-steps corner-turrets estrid-studios fridkulla-terrace gamla-matte haga-corners haga-dickson haga-dragonen haga-edge
  haga-gevaret haga-infanteristen haga-kanonen haga-kaptenen haga-landsknekten haga-linne haga-styckjunkaren harlanda-staff hogsbohojd-atrium kastellgatan kastmyntsgatan klippan-houses
  krokslatt-arc lindholmen-fences linne-east linne-row linneaborg linneplatsen-1985 magasinsgatan-corner milpale-block motorway-flats skolgatan skolgatan-north slipway-houses sveagatan-1
  vaktposten vasaplatsen villa-ideborg`);
const OFFICES = named(`brandstation canal-lundby carlanderska centre centrumhuset childrens-hospital gibraltargatan-3 gotaverken-offices haga-gables hogsbo-hospital holtermanska
  linneplatsen-offices museum-school nordhemsskolan origo otterhall packhusplatsen parks pedagogen pedagogen-yard samhallsbyggnad school-jarntorget seminary skeppsbrohuset square-hotel
  stadshuset sven-hultins-gata-8 tullhuset`);
const NO_HOME = /office|telegraph|factory|skolan|^Axelhuset|^Aftonstjärnan/;
const hangs = (b) => (b.hall || /kyrka/.test(b.name) ? '' : HOMES.has(b) && !NO_HOME.test(b.name) ? 'curtains' : HOMES.has(b) || OFFICES.has(b) ? 'blinds' : '');

/** What the game needs to know of each house before it is modelled: everything but build(). */
export const list = HOUSES.map((b) => Object.fromEntries(Object.entries(b).filter(([, v]) => typeof v !== 'function')));

let kit = null;

/**
 * Model house `i` of the list. { x, z, rot, ring } as in modelSite(), `level` = height of its door, `blocks` = gateways through it.
 * Returns { house, details }, each { arrays, sphere, ground, colliders, footings }; details = null without `fine`.
 */
export function modelHouse({ i, x, z, rot, ring, level, blocks }, heightAt, quality) {
  kit ??= createKit();
  const b = HOUSES[i], site = (build) => modelSite(kit, heightAt, x, z, rot, ring, build, () => level);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const ground = (a, c) => heightAt(x + a * cos + c * sin, z - a * sin + c * cos) - level; // of the terrain at a local point, for models as wide as a stadium
  let details = null;
  const house = site((p, drop) => {
    const f = facade(p, i + 1, b.hall ? LIT : ROOM, hangs(b));
    f.gates = blocks;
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
  return { house: plain(house), details: details && plain(details) };
}

/** Geometry as bare arrays, which can be handed from one thread to the other without copying. */
function plain({ geometry, ...rest }) {
  const { center: c, radius } = geometry.boundingSphere, arrays = {};
  for (const [name, a] of Object.entries(geometry.attributes)) arrays[name] = (name === 'normal' && short(a.array, Int16Array, 4)) || (name === 'color' && short(a.array, Uint16Array, 3)) || [a.array, a.itemSize];
  return { ...rest, arrays, sphere: [c.x, c.y, c.z, radius] };
}

/** Normals and colours in two bytes a number instead of four, for 200 MB less in all. One byte is too coarse: the bricks are laid out along the normal, and
 * would slip by decimetres at the far end of a long house. null where a number does not fit: a colour brighter than white. */
function short(from, Type, itemSize) {
  const full = Type === Int16Array ? 32767 : 65535, least = Type === Int16Array ? -1 : 0, to = new Type((from.length / 3) * itemSize);
  for (let i = 0, o = 0; i < from.length; o += itemSize) {
    for (let k = 0; k < 3; k++, i++) {
      if (!(from[i] >= least - 1e-6 && from[i] <= 1 + 1e-6)) return null;
      to[o + k] = Math.round(Math.min(from[i], 1) * full);
    }
  }
  return [to, itemSize, true];
}
