// Web Worker: the coarse versions of finely modelled houses (far-models.js), about 1.5 s of work for the city on the machine that tests it.
import { coarsen } from './far-shapes.js';

self.onmessage = ({ data: { id, parts } }) => {
  try {
    const made = coarsen(parts);
    const arrays = made.filter(Boolean).flatMap(({ index, attributes }) => [index, ...Object.values(attributes).map((a) => a.array)]);
    self.postMessage({ id, made }, arrays.filter(Boolean).map((a) => a.buffer));
  } catch (err) { self.postMessage({ id, error: err.message }); }
};
