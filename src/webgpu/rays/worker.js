// Builds off the page: see runJob in bvh.js.
import { runJob } from './bvh.js';

self.onmessage = ({ data }) => {
  try { const [out, hand] = runJob(data.job); self.postMessage({ id: data.id, out }, hand); } catch (e) { self.postMessage({ id: data.id, error: e.stack ?? String(e) }); }
};
