// A coarse version of a finely modelled house, for when it is so far away that a window frame is smaller than a pixel.
// The city holds over a hundred such houses, and from a hill or across the river most of them are in view.
// All corners within one cell of a metre become one corner, so what is thinner than that folds up and is left out. Triangles
// that met before still meet: no holes. The largest triangles decide where that corner is, so walls and roofs stay flat. The rest keep their own colour, normal and surface, and so the same material.
// perf.js shows it beyond `FAR` instead of meshes with `userData.farVersion = true`; those must be opaque and stand still.
import { BufferAttribute, BufferGeometry } from 'three';
import { coarsen } from './far-shapes.js';

export const FAR = { standard: 900, cinematic: 1800 }; // m; there a cell is about one pixel high, on 1080 and on 2160 lines

let worker = null, broken = false, ids = 0;
const asked = new Map(); // id -> { parts, resolve }

/** Promise of the coarse versions of geometries sharing one local frame (a house and its window frames): one each, or null where it would save too little. */
export async function coarse(geometries) {
  const parts = geometries.map(({ index, attributes }) => ({
    index: index?.array ?? null,
    attributes: Object.fromEntries(Object.entries(attributes).map(([name, { array, itemSize, normalized }]) => [name, { array, itemSize, normalized }])),
  }));
  const made = await new Promise((resolve) => { asked.set(++ids, { parts, resolve }); if (broken) answer(ids, coarsen(parts)); else send(ids); });
  return made.map((attributes, k) => {
    if (!attributes) return null;
    const far = new BufferGeometry();
    for (const [name, { array, itemSize, normalized }] of Object.entries(attributes)) far.setAttribute(name, new BufferAttribute(array, itemSize, normalized).onUpload(release)); // only the graphics card needs it
    far.boundingSphere = geometries[k].boundingSphere; // to the metre, and both change over at the same distance
    return far;
  });
}

function send(id) {
  try {
    if (!worker) {
      worker = new Worker(new URL('./worker-far.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => answer(data.id, data.made);
      worker.onerror = failed;
    }
    worker.postMessage({ id, parts: asked.get(id).parts });
  } catch (err) { failed(err); }
}
function answer(id, made) {
  asked.get(id).resolve(made);
  asked.delete(id);
  if (!asked.size) { worker?.terminate(); worker = null; }
}
/** What the worker does not deliver is made here instead. */
function failed(err) {
  console.warn(`far-models worker: ${err.message || 'did not start'}; making the coarse houses on the main thread`);
  broken = true;
  worker?.terminate(); worker = null;
  for (const [id, { parts }] of [...asked]) answer(id, coarsen(parts));
}

function release() { this.array = null; }
