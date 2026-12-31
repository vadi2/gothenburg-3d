// Lays the ground layers onto the hills once they are built: parks, water, streets, paths, rails.
// The fitting itself is in core/drape.js.
import { PAVED_FACE, drape } from '../core/drape.js';
import { heightField, onGrid } from '../core/height-field.js';
import { laidLawn } from '../core/laid-lawn.js';
import { Cutter, SUNK_BY, lowWater } from '../core/low-water.js';
import { headOf } from '../bridges/dammet.js';
import { BASIN_UP } from '../bridges/harbour-pool.js';
import { groundSurface } from './terrain.js';

// Streets come from roads.js as centre lines, and become triangles here. Rails lie only 4 cm above the asphalt; a bit
// more lift keeps them visible where the two bend differently.
const STREETS = { roads: { lift: 0, steepest: PAVED_FACE }, paths: { lift: 0, steepest: PAVED_FACE }, rails: { lift: 0.06 } };
const STREET_TOL = 0.05;  // m a triangle may miss the ground by
// Stream centre lines share the water's height; put them under it where a river polygon covers them.
const UNDER_WATER = -0.03;
// Parks sit a little lower than on the flat map, which leaves room for a coarser fit under the paths.
const SHEET = { lift: -0.05, tol: 0.07 };

// Smaller layers are done at once, as the boats look up the water level. The rest is made by workers while the other
// features build, and is in place before the scene is cut into tiles.
const SMALL = 20000; // triangles
const WORKERS = 2; // a third made loading no faster

export default {
  name: 'terrain-drape',
  order: 35,
  async init(ctx) {
    if (!ctx.terrain) return;
    const { THREE, terrain } = ctx;
    const jobs = [];
    ctx.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
      const street = STREETS[o.name] || STREETS[o.parent?.name];
      if (street) jobs.push([o, street.lift, STREET_TOL, street.steepest]);
      else if (o.parent === ctx.scene && o.name !== 'ground' && isFlatLayer(o)) jobs.push([o, o.name === 'landuse' ? SHEET.lift : o === ctx.water?.mesh ? 0 : UNDER_WATER, SHEET.tol]);
    });
    ctx.stats.drapedLayers = jobs.length;
    ctx.stats.drapedTriangles = 0;
    const finish = (mesh, arrays, tiles) => {
      const g = new THREE.BufferGeometry();
      for (const name in arrays) g.setAttribute(name, new THREE.BufferAttribute(arrays[name], 3));
      if (tiles) g.userData.tiles = tiles; // for perf.js
      if (mesh.name === 'landuse') ctx.lawnTop = laidLawn(arrays.position);
      mesh.geometry.dispose();
      mesh.geometry = g;
      ctx.stats.drapedTriangles += arrays.position.length / 9;
    };
    const large = [];
    for (const [mesh, lift, tol, steepest] of jobs) {
      const job = { ...corners(mesh.geometry), lawns: mesh.name === 'landuse', lift, tol, steepest };
      if (mesh.name === 'landuse') job.cut = terrain.water;
      else if (!job.ribbons && !street(mesh) && mesh !== ctx.water?.mesh) Object.assign(job, aboveLow(job, terrain.water));
      if (triangles(job) < SMALL) {
        const made = drape(job, terrain);
        if (mesh === ctx.water?.mesh) lower(made, terrain);
        finish(mesh, made);
      }
      else large.push({ mesh, job });
      if (mesh.name === 'landuse') {
        // Parks, lawns and pitches overlap at the same height. Let the later one win, as on the flat
        // map: draw them last, straight after the terrain, without writing depth.
        mesh.material.depthWrite = false;
        groundSurface(ctx, mesh.material, false);
        const last = new THREE.Group(); // a group's order outranks the order of single meshes
        last.renderOrder = 2;
        ctx.scene.add(last);
        last.add(mesh);
      }
    }
    if (large.length) ctx.background('terrain-drape', drapeInWorkers(large, terrain, finish));
  },
};

const street = (mesh) => !!(STREETS[mesh.name] || STREETS[mesh.parent?.name]);

/** The river, the canals and the moat lie lower than the ground that the rest is laid on. The wide river is level, and so is all beyond the height grid, where the small rivers come out of it at the
 * height of the harbour: there the grid repeats its edge, so that a shore beside a hill of the city lay 40 m high. */
export function lower({ position: p, color: c }, terrain) {
  for (let i = 0; i < p.length; i += 3) {
    if (c[i + 2] > 0.5) p[i + 1] = lowWater(c[i] && onGrid(terrain, p[i], p[i + 2]) ? terrain.heightAt(p[i], p[i + 2]) : 0) + (c[i + 1] > 0.5 ? BASIN_UP : headOf(p, i)); // a painted pool on the river: harbour-pool.js; above the weir by Ullevi: dammet.js
    else if (c[i + 2] > 0.2) p[i + 1] -= SUNK_BY; // a pond below its rim
  }
}

/** Streams are drawn along their middle, on into the river they join: leave out the triangles over it. */
function aboveLow({ position: p, color: c }, water) {
  const cut = new Cutter(water), out = [], colours = [];
  for (let i = 0; i < p.length; i += 9) if (!cut.wet((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3)) for (let k = i; k < i + 9; k++) { out.push(p[k]); if (c) colours.push(c[k]); }
  return { position: Float32Array.from(out), color: c && Float32Array.from(colours) };
}

/** Shares the layers out over a few workers. What a worker does not deliver is made here instead. */
async function drapeInWorkers(layers, { cols, rows, cell, x0, z0, h, pavedMap, fine }, finish) {
  const grid = { cols, rows, cell, x0, z0, h, pavedMap, fine };
  const share = Array.from({ length: Math.min(WORKERS, layers.length) }, () => ({ size: 0, jobs: [] }));
  const order = layers.map(({ job }, id) => ({ id, job })).sort((a, b) => triangles(b.job) - triangles(a.job));
  for (const entry of order) {
    const least = share.reduce((a, b) => (b.size < a.size ? b : a));
    least.jobs.push(entry);
    least.size += triangles(entry.job);
  }
  const made = [];
  await Promise.all(share.map(({ jobs }) => new Promise((resolve) => {
    let left = jobs.length, worker;
    const stop = (err) => {
      if (err) console.warn(`terrain-drape worker: ${err.message || 'did not start'}; laying the ground on the main thread`);
      worker?.terminate();
      resolve();
    };
    try {
      worker = new Worker(new URL('../core/worker-drape.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => { made[data.id] = data; if (!--left) stop(); };
      worker.onerror = stop;
      worker.postMessage({ grid, jobs });
    } catch (err) { stop(err); }
  })));
  let field;
  layers.forEach(({ mesh, job }, id) => {
    if (made[id]) finish(mesh, made[id].mesh, made[id].tiles);
    else finish(mesh, drape(job, (field ??= heightField(grid))));
  });
}

/** What drape() starts from: the lines of a street, or the triangles of anything else. */
function corners(geometry) {
  if (geometry.userData.ribbons) return { ribbons: geometry.userData.ribbons };
  const { position, color } = (geometry.index ? geometry.toNonIndexed() : geometry).attributes;
  return { position: position.array, color: color && floats(color) };
}
const triangles = ({ ribbons, position }) => ribbons?.triangles ?? position.length / 9;

/** An attribute as three plain floats per corner. */
function floats(attr) {
  if (attr.array instanceof Float32Array && attr.itemSize === 3 && !attr.isInterleavedBufferAttribute) return attr.array;
  const out = new Float32Array(attr.count * 3);
  for (let i = 0; i < attr.count; i++) { out[3 * i] = attr.getX(i); out[3 * i + 1] = attr.getY(i); out[3 * i + 2] = attr.getZ(i); }
  return out;
}

/** City-sized sheet lying at y = 0..0.3, i.e. built as if the city were flat. */
function isFlatLayer(mesh) {
  if (mesh.position.lengthSq() || mesh.rotation.x || mesh.rotation.z) return false;
  mesh.geometry.computeBoundingBox();
  const b = mesh.geometry.boundingBox;
  return b.min.y >= 0 && b.max.y <= 0.3 && b.max.x - b.min.x > 1000 && b.max.z - b.min.z > 1000;
}
