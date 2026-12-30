// A coarse version of a finely modelled house, for when it is so far away that a window frame is smaller than a pixel.
// The city holds over a hundred such houses, and from a hill or across the river most of them are in view.
// All corners within one cell of 0.8 m become one corner, so what is thinner than that folds up and is left out. Triangles
// that met before still meet: no holes. The largest triangles decide where that corner is, so walls and roofs stay flat. The rest keep their own colour, normal and surface, and so the same material.
// The work is in far-shapes.js: a worker does it (worker-far.js), or this file if there is none. perf.js shows it beyond `FAR` instead of meshes with `userData.farVersion = true`; those must be opaque and stand still.
import * as THREE from 'three';
import { coarsen } from './far-shapes.js';
import { fromAttribute, toAttribute } from './pack-geometry.js';

export const FAR = { standard: 900, cinematic: 1800 }; // m; there a cell is about one pixel high, on 1080 and on 2160 lines

let worker = null, broken = false, ids = 0;
const asked = new Map(); // id -> { parts, resolve, reject }

/** Promise of the coarse versions of geometries sharing one local frame (a house and its window frames): one each, or null where it would save too little. */
export async function coarse(geometries) {
  const parts = geometries.map(({ index, attributes }) => ({
    index: index?.array ?? null,
    attributes: Object.fromEntries(Object.entries(attributes).map(([name, a]) => [name, fromAttribute(a)])),
  }));
  const made = broken ? coarsen(parts) : await new Promise((resolve, reject) => {
    const id = ++ids;
    asked.set(id, { parts, resolve, reject });
    send(id, parts);
  });
  return made.map((one, k) => {
    if (!one) return null;
    const far = new THREE.BufferGeometry();
    for (const name in one.attributes) {
      const a = toAttribute(THREE, one.attributes[name]);
      (a.data ?? a).onUpload(release); // only the graphics card needs it
      far.setAttribute(name, a);
    }
    if (one.index) far.setIndex(new THREE.BufferAttribute(one.index, 1).onUpload(release));
    far.boundingSphere = geometries[k].boundingSphere; // to the metre, and both change over at the same distance
    return far;
  });
}

function send(id, parts) {
  try {
    if (!worker) {
      worker = new Worker(new URL('./worker-far.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data: { id, made, error } }) => answer(id, made, error);
      worker.onerror = worker.onmessageerror = failed;
    }
    worker.postMessage({ id, parts });
  } catch (err) { failed(err); }
}
/** One house that cannot be made coarse costs only itself. */
function answer(id, made, error) {
  const { resolve, reject } = asked.get(id);
  if (error) reject(new Error(`far-models: ${error}`)); else resolve(made);
  asked.delete(id);
  if (!asked.size) { worker?.terminate(); worker = null; }
}
/** What the worker does not deliver is made here instead. */
function failed(err) {
  console.warn(`far-models worker: ${err.message || 'did not start'}; making the coarse houses on the main thread`);
  broken = true;
  worker?.terminate(); worker = null;
  for (const [id, { parts }] of [...asked]) {
    try { answer(id, coarsen(parts)); } catch (e) { answer(id, null, e.message); }
  }
}

function release() { this.array = null; }
