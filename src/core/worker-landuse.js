// Web Worker: packed landuse layer in, finished vertex arrays out. Keeps ~100 ms of triangulation off the main thread.
import { unpackLayer } from './unpack.js';
import { landuseMesh } from './landuse-mesh.js';

self.onmessage = async ({ data }) => {
  try {
    const mesh = landuseMesh((await unpackLayer(data)).landuse);
    self.postMessage({ mesh }, Object.values(mesh).map((a) => a.buffer));
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
