// Web Worker: the coarse versions of finely modelled houses (far-models.js), about 1.5 s of work for the city.
import { coarsen } from './far-shapes.js';

self.onmessage = ({ data: { id, parts } }) => {
  const made = coarsen(parts);
  self.postMessage({ id, made }, made.flatMap((m) => (m ? Object.values(m).map((a) => a.array.buffer) : [])));
};
