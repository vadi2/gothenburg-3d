// Parks, lawns, pitches, plazas. The triangles are made in a worker while earlier features build.
import { packedLayer } from '../core/layers.js';
import { landuseMesh } from '../core/landuse-mesh.js';

const only = new URLSearchParams(location.search).get('only');
const early = only && !only.split(',').includes('landuse') ? null : inWorker();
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
    const g = new THREE.BufferGeometry();
    for (const [name, array] of Object.entries(mesh)) g.setAttribute(name, new THREE.BufferAttribute(array, 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    m.receiveShadow = true;
    m.name = 'landuse';
    ctx.scene.add(m);
  },
};
