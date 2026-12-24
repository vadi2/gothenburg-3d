// Web Worker: makes the ground's mesh and noise (terrain-mesh.js) while the landmarks are being built.
import { noisePixels, terrainField, terrainTiles } from './terrain-mesh.js';

self.onmessage = ({ data: { head, buf, fine, low, high, water } }) => {
  const tiles = terrainTiles(terrainField(head, buf, fine), low, high, water), noise = noisePixels();
  self.postMessage({ tiles, noise }, [noise.buffer, ...tiles.flatMap((t) => Object.values(t).map((a) => a.buffer))]);
};
