// Web Worker: fetches finished shapes and unpacks them (pieces.js), for near-pieces.js.
import { buffersOf, decode } from './pieces.js';

self.onmessage = async ({ data: { id, url } }) => {
  try {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${answer.status}`);
    const data = decode(new Uint8Array(await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
    self.postMessage({ id, data }, buffersOf(data));
  } catch (err) { self.postMessage({ id, error: err.message }); }
};
