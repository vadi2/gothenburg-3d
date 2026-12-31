// Web Worker: models the landmark houses (landmarks/houses.js) while the game loads the rest of the city. It starts by sending the list of houses;
// the answer says where each stands, and then they come back one by one.
// keep: when the site is published, also what near-pieces.js reads: { file, about }, the fine shapes and all that is always there, packed (pieces.js).
import { heightField } from './height-field.js';
import { coarsen } from './far-shapes.js';
import { encode } from './pieces.js';
import { list, modelHouse } from '../landmarks/houses.js';

self.onmessage = async ({ data: { jobs, grid, quality, keep } }) => {
  const heightAt = grid ? heightField(grid).heightAt : () => 0;
  for (const job of jobs) {
    let made, kept;
    try { made = modelHouse(job, heightAt, quality); if (keep) kept = await keepHouse(job, made); } catch (err) { self.postMessage({ i: job.i, error: String(err?.stack ?? err) }); continue; }
    self.postMessage({ i: job.i, ...made, kept }, [made.house, made.details].flatMap((m) => (m ? [...Object.values(m.attributes).map((a) => a.array.buffer), ...(m.index ? [m.index.buffer] : [])] : [])));
  }
  self.postMessage({ done: true });
};
self.postMessage({ list });

async function keepHouse({ i, x, z, rot, level }, { house, details, bays, panes }) {
  const shapes = [house, details].filter(Boolean).map(({ attributes, index = null }) => ({ attributes, index })), far = coarsen(shapes);
  for (const f of far) if (f) f.attributes.position.steps = 64; // 8 mm off at most: nobody sees it from nearer than some hundred metres
  const parts = [house, details].filter(Boolean).map(({ attributes, index, ...rest }, k) => ({ ...rest, far: far[k], whole: far[k] ? null : shapes[k], triangles: (index ?? attributes.position.array).length / (index ? 3 : 9) }));
  const zip = async (data) => new Uint8Array(await new Response(new Blob([encode(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  return { file: far.some(Boolean) ? await zip(shapes.map((s, k) => (far[k] ? s : null))) : null, about: await zip({ i, x, z, rot, level, parts, bays, panes }) };
}
