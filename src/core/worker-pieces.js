// Web Worker: unpacks finished shapes (pieces.js) for near-pieces.js, which has fetched them.
import { buffersOf, decode } from './pieces.js';

self.onmessage = async ({ data: { id, bytes } }) => {
  try {
    const data = decode(new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
    self.postMessage({ id, data }, buffersOf(data));
  } catch (err) { self.postMessage({ id, error: err.message }); }
};
