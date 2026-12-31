// Finished shapes as a file: what scripts/bake.mjs makes of a modelled house when the site is published, and near-pieces.js fetches when the rider comes near.
// Plain data with typed arrays anywhere in it. Of these the difference to the corner before is kept, and first the first byte of all, then the second: gzip then makes 8 % of a house, instead of 22 %.
// The places of corners are counted in steps of 1/8192 m from the middle of the house. Everything else comes back bit for bit. Without three.js: a worker reads them (worker-pieces.js).
const STEPS = 8192, WIDEST = 2 ** 23 / STEPS; // m; up to there a 32-bit number holds every step
const TYPES = [Float32Array, Float64Array, Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array];
const WHOLE = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array };

/** A view of the same bytes as whole numbers, and how many of them make a corner. */
function whole(array, stride) {
  const width = Math.min(array.BYTES_PER_ELEMENT, 4), more = array.BYTES_PER_ELEMENT / width;
  return { numbers: new WHOLE[width](array.buffer, array.byteOffset, array.length * more), width, stride: stride * more };
}

function split(array, by) {
  const { numbers, width, stride } = whole(array, by), n = numbers.length, to = new Uint8Array(array.byteLength);
  let o = 0;
  for (let k = 0; k < stride; k++) for (let shift = 0; shift < 8 * width; shift += 8) for (let i = k; i < n; i += stride) to[o++] = (numbers[i] - (i < stride ? 0 : numbers[i - stride])) >>> shift;
  return to;
}
function join(from, array, by) {
  const { numbers, width, stride } = whole(array, by), n = numbers.length;
  let o = 0;
  for (let k = 0; k < stride; k++) {
    for (let shift = 0; shift < 8 * width; shift += 8) for (let i = k; i < n; i += stride) numbers[i] |= from[o++] << shift;
    for (let i = k + stride; i < n; i += stride) numbers[i] += numbers[i - stride];
  }
}

/** The same data, with see(array) in the place of every typed array. */
function walk(value, see) {
  if (ArrayBuffer.isView(value)) return see(value);
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error(`pieces: a number is ${value}`);
  if (Array.isArray(value)) return value.map((v) => walk(v, see));
  return value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, see)])) : value;
}

/** data -> bytes, to be compressed. An attribute is { array, itemSize, normalized, stride }, as in pack-geometry.js; one named `position` is rounded. */
export function encode(data) {
  const blocks = [];
  const head = walk(data, (array) => {
    const type = TYPES.indexOf(array.constructor);
    if (type < 0) throw new Error(`pieces: ${array.constructor.name}`);
    return { $: blocks.push({ array, type }) - 1 };
  });
  /** Which arrays are places, and how many numbers a corner has: their attribute says it. */
  const tell = (value, name) => {
    if (!value || typeof value !== 'object') return;
    const block = blocks[value.array?.$];
    if (block && value.itemSize) { block.stride = value.stride ?? value.itemSize; block.places = name === 'position'; }
    for (const k in value) tell(value[k], k);
  };
  tell(head);
  const parts = blocks.map(({ array, type, stride = 1, places }) => {
    const counted = places && array instanceof Float32Array && array.every((v) => Math.abs(v) < WIDEST);
    return { about: [type, array.length, stride, +!!counted], bytes: split(counted ? Int32Array.from(array, (v) => Math.round(v * STEPS)) : array, stride) };
  });
  const text = new TextEncoder().encode(JSON.stringify({ head, blocks: parts.map((p) => p.about) }));
  const to = new Uint8Array(4 + text.length + parts.reduce((sum, p) => sum + p.bytes.length, 0));
  new DataView(to.buffer).setUint32(0, text.length, true);
  to.set(text, 4);
  let at = 4 + text.length;
  for (const { bytes } of parts) { to.set(bytes, at); at += bytes.length; }
  return to;
}

/** bytes -> data. Throws if they are not all there. */
export function decode(bytes) {
  const length = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), { head, blocks } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + length)));
  let at = 4 + length;
  const arrays = blocks.map(([type, n, stride, counted]) => {
    const array = new (counted ? Int32Array : TYPES[type])(n), end = at + array.byteLength;
    if (end > bytes.length) throw new Error('pieces: the file is too short');
    join(bytes.subarray(at, end), array, stride);
    at = end;
    return counted ? Float32Array.from(array, (v) => v / STEPS) : array;
  });
  const back = (value) => {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(back);
    if ('$' in value) return arrays[value.$];
    for (const k in value) value[k] = back(value[k]);
    return value;
  };
  return back(head);
}

/** All arrays in it, to hand them to another thread without copying. */
export function buffersOf(data) {
  const found = new Set();
  walk(data, (array) => { found.add(array.buffer); return null; });
  return [...found];
}
