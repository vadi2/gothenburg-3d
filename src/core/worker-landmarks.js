// Web Worker: models the landmark houses (landmarks/houses.js) while the game loads the rest of the city. It starts by sending the list of houses;
// the answer says where each stands, and then they come back one by one.
import { heightField } from './height-field.js';
import { list, modelHouse } from '../landmarks/houses.js';

self.onmessage = ({ data: { jobs, grid, quality } }) => {
  const heightAt = grid ? heightField(grid).heightAt : () => 0;
  for (const job of jobs) {
    let made;
    try { made = modelHouse(job, heightAt, quality); } catch (err) { self.postMessage({ i: job.i, error: String(err?.stack ?? err) }); continue; }
    self.postMessage({ i: job.i, ...made }, [made.house, made.details].flatMap((m) => (m ? [...Object.values(m.attributes).map((a) => a.array.buffer), ...(m.index ? [m.index.buffer] : [])] : [])));
  }
  self.postMessage({ done: true });
};
self.postMessage({ list });
