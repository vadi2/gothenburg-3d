// Web Worker: lays ground layers onto the hills (drape.js), so ~500 ms of it stays off the main thread.
import { drape } from './drape.js';
import { heightField } from './height-field.js';

self.onmessage = ({ data: { grid, jobs } }) => {
  const field = heightField(grid);
  for (const { id, job } of jobs) {
    const mesh = drape(job, field);
    self.postMessage({ id, mesh }, Object.values(mesh).map((a) => a.buffer));
  }
};
