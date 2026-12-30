// Parks, lawns, pitches, plazas. The triangles are made in a worker while earlier features build.
import { packedLayer } from '../core/layers.js';
import { COLORS, landuseMesh } from '../core/landuse-mesh.js';
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { groundSink } from '../core/terrain-mesh.js';

const only = new URLSearchParams(location.search).get('only');
let early = only && !only.split(',').includes('landuse') ? null : inWorker();
early?.catch(() => {}); // reported by init

async function inWorker() {
  const worker = new Worker(new URL('../core/worker-landuse.js', import.meta.url), { type: 'module' });
  try {
    const bytes = await packedLayer('landuse');
    return await new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => (data.mesh ? resolve(data.mesh) : reject(new Error(data.error)));
      worker.onerror = (e) => reject(new Error(e.message || 'worker did not start'));
      worker.postMessage(bytes);
    });
  } finally {
    worker.terminate();
  }
}

export default {
  name: 'landuse',
  order: 12,
  async init(ctx) {
    const { THREE } = ctx;
    const mesh = await early.catch(async (err) => {
      console.warn(`landuse worker: ${err.message}; building on the main thread`);
      return landuseMesh((await ctx.load('landuse')).landuse);
    });
    early = null; // or all of it would stay, though terrain-drape.js makes a mesh of its own
    const g = new THREE.BufferGeometry();
    for (const [name, array] of Object.entries(mesh)) g.setAttribute(name, new THREE.BufferAttribute(array, 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.receiveShadow = true;
    m.name = 'landuse';
    ctx.scene.add(m);
    ctx.lawnAt = await lawns(ctx);
    // Bare ground is drawn some 10 to 40 cm lower than ctx.heightAt, so that it never pokes through lawns and streets. What stands on
    // the ground has to go down by this much: on lawns and squares some 2 cm, on bridges 0; streets and paths are not looked at.
    const sink = ctx.terrain ? groundSink(ctx.terrain) : () => 0;
    ctx.sunkAt = (x, z) => {
      const h = ctx.heightAt(x, z);
      if (ctx.groundAt && h > ctx.groundAt(x, z) + 0.01) return 0;
      if (!ctx.lawnTop) return ctx.lawnAt(x, z) ? 0.02 : sink(x, z);
      return Math.min(sink(x, z), h - ctx.lawnTop(x, z));
    };
  },
};

/** Tells whether a park, lawn, pitch or plaza is drawn at x,z. Until terrain-drape.js has laid them it says yes on all of them, also where the ground will do. Unpacks the areas of a neighbourhood when first asked about it. */
async function lawns(ctx) {
  const { landuse } = await ctx.load('landuse'), areas = new Grid(80);
  for (const l of landuse) {
    if (!COLORS[l.c]) continue;
    const b = ringBounds(flatToXZArray(l.r[0]));
    areas.insert({ ...b, flat: l.r, rings: null }, b.minx, b.minz, b.maxx, b.maxz);
  }
  return (x, z) => ctx.lawnTop ? ctx.lawnTop(x, z) > -Infinity : areas.at(x, z).some((a) => x >= a.minx && x <= a.maxx && z >= a.minz && z <= a.maxz
    && (a.rings ??= a.flat.map(flatToXZArray)).reduce((inside, r) => inside !== pointInRing(x, z, r), false));
}
