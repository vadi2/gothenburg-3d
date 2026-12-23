// Web Worker: the light in the streets around the rider (street-light.js). Keeps the map, as the sun moves more often than the rider's district changes.
import { solve } from './street-light.js';

let map = null;
self.onmessage = ({ data: { id, sun, ...rest } }) => {
  if (rest.heights) map = rest;
  const { sky, sun: back } = solve({ ...map, sun });
  self.postMessage({ id, sky, back }, [sky.buffer, back.buffer]);
};
