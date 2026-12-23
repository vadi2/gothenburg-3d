// Fetches and unpacks the photographed materials (materials.js) away from the game loop.
import { unpackMaterial } from './material-unpack.js';

onmessage = async ({ data: { id, ...job } }) => {
  try {
    const m = await unpackMaterial(job);
    postMessage({ id, ...m }, [m.colour.buffer, m.relief.buffer]);
  } catch (err) { postMessage({ id, error: err.message }); }
};
