// The shapes of the cars, made by a worker (core/worker-cars.js) while the page builds the city: a second of work.
// What the worker does not deliver is made here instead, the same shapes.
import * as THREE from 'three';
import { buildCar } from '../features/cars/body.js';
import { waiting } from '../core/spare-time.js';
import { specOf } from './car-specs.js';

const SILENT = 30_000; // ms without a shape, then the page makes them itself

/** jobs: [{ name, detail }], in the order in which they are asked for. Returns shape(name, detail), a generator that ends with { body, glass }. Ask once for each: it is handed over, not kept. */
export function carShapes(jobs) {
  const made = new Map(), key = (name, detail) => `${name} ${detail}`;
  let worker = null, heard = performance.now(), left = jobs.length;
  const stop = () => { worker?.terminate(); worker = null; };
  const failed = (err) => {
    if (left) console.warn(`cars worker: ${err.message || 'did not start'}; shaping the cars on the main thread`);
    stop();
  };
  try {
    worker = new Worker(new URL('../core/worker-cars.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      heard = performance.now();
      made.set(key(data.name, data.detail), data);
      if (!--left) stop();
    };
    worker.onerror = worker.onmessageerror = failed;
    worker.postMessage({ jobs });
  } catch (err) { failed(err); }

  return function* shape(name, detail) {
    const k = key(name, detail);
    while (worker && !made.has(k)) {
      if (performance.now() - heard > SILENT) failed(new Error(`nothing for ${SILENT / 1000} s`));
      waiting();
      yield;
    }
    const got = made.get(k);
    if (!got) return yield* buildCar(THREE, specOf(name), detail);
    made.delete(k);
    return { body: geometry(got.body), glass: got.glass && geometry(got.glass) };
  };
}

function geometry({ index, attributes }) {
  const g = new THREE.BufferGeometry();
  for (const [name, { array, itemSize }] of Object.entries(attributes)) g.setAttribute(name, new THREE.BufferAttribute(array, itemSize));
  return g.setIndex(new THREE.BufferAttribute(index, 1));
}
