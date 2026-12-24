// Downloading and decoding the data layers in public/data. Features use ctx.load(name) instead.
import { unpackLayer } from './unpack.js';

// Layers with a small binary twin (pipeline/pack.py). Anything else is plain JSON.
const PACKED = new Set(['buildings', 'roads', 'water', 'landuse', 'furniture', 'places', 'trees', 'roofs', 'canopy']);
const url = (name) => `${import.meta.env.BASE_URL}data/${name}`;
const raw = {};

/** The packed bytes of a layer, e.g. to hand to a worker. Downloaded once; do not transfer or change them. */
export function packedLayer(name) {
  return (raw[name] ??= fetch(`${url(name)}.bin`).then((r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    return r.arrayBuffer();
  }));
}

export async function fetchLayer(name) {
  if (PACKED.has(name)) {
    try {
      return await unpackLayer(await packedLayer(name));
    } catch (err) {
      console.warn(`data/${name}.bin: ${err.message}; falling back to JSON`);
    }
  }
  const r = await fetch(`${url(name)}.json`);
  if (!r.ok) throw new Error(`data/${name}.json: ${r.status}`);
  return r.json();
}
