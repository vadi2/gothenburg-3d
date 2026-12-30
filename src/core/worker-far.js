// Web Worker: the coarse versions of finely modelled houses (far-models.js), about 1.5 s of work for the city on the machine that tests it.
import { coarsen } from './far-shapes.js';

self.onmessage = ({ data: { id, parts } }) => {
  try {
    const made = coarsen(parts);
    self.postMessage({ id, made }, made.flatMap((m) => (m ? [m.index, ...Object.values(m.attributes).map((a) => a.array)].flatMap((a) => a?.buffer ?? []) : [])));
  } catch (err) { self.postMessage({ id, error: err.message }); }
};
