// Web Worker: lays ground layers onto the hills (drape.js), and sorts them into the tiles perf.js
// draws, so ~600 ms of it stays off the main thread.
import { drape } from './drape.js';
import { heightField } from './height-field.js';
import { splitTiles } from './tile-split.js';

self.onmessage = ({ data: { grid, jobs } }) => {
  const field = heightField(grid);
  for (const { id, job } of jobs) {
    const mesh = drape(job, field);
    const tiles = splitTiles(mesh.position, 3);
    self.postMessage({ id, mesh, tiles }, [...Object.values(mesh), ...tiles.lists].map((a) => a.buffer));
  }
};
