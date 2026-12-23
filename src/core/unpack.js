// Decoder for the binary data layers written by pipeline/pack.py (format documented there).
// Returns the same plain objects and arrays JSON.parse gives for the matching .json file.

/** ArrayBuffer of a .bin file (gzipped, or already inflated by the browser) -> layer object. */
export const unpackLayer = async (buffer) => decode(new Uint8Array(await inflate(buffer)));

/** Undoes gzip, if the browser hasn't already. */
export async function inflate(buffer) {
  const b = new Uint8Array(buffer, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buffer;
  return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

function decode(b) {
  if (String.fromCharCode(b[0], b[1], b[2], b[3]) !== 'G3D2') throw new Error('not a packed data layer');
  const headEnd = 8 + new DataView(b.buffer, b.byteOffset).getUint32(4, true);
  const { tables, strings, streams } = JSON.parse(new TextDecoder().decode(b.subarray(8, headEnd)));
  let at = headEnd, si = 0;
  const next = () => { const start = at; at += streams[si++]; return start; };

  const layer = {};
  for (const { key, kind, n, fields } of tables) {
    const items = new Array(n);
    for (let i = 0; i < n; i++) items[i] = kind === 'rows' ? [] : {};
    for (const [f, type, guess] of fields) {
      if (type === 'int') ints(b, next(), items, f);
      else if (type === 'str') strs(b, next(), items, f, strings);
      else shapes(b, next(), next(), next(), items, f, type === 'rings', guess);
    }
    layer[key] = kind === 'dict' ? Object.fromEntries(items.map((it) => [it.k, it.p])) : items;
  }
  return layer;
}

function ints(b, p, items, f) {
  for (let i = 0; i < items.length; i++) {
    let v = 0, s = 0, c;
    do { c = b[p++]; v |= (c & 127) << s; s += 7; } while (c > 127);
    if (v) { v--; items[i][f] = (v >>> 1) ^ -(v & 1); }
  }
}

function strs(b, p, items, f, strings) {
  for (let i = 0; i < items.length; i++) {
    let v = 0, s = 0, c;
    do { c = b[p++]; v |= (c & 127) << s; s += 7; } while (c > 127);
    if (v) items[i][f] = v === 1 ? null : strings[v - 2];
  }
}

function shapes(b, p, low, high, items, f, isRings, guess) {
  let x = 0, y = 0;
  const count = () => {
    let v = 0, s = 0, c;
    do { c = b[p++]; v |= (c & 127) << s; s += 7; } while (c > 127);
    return v;
  };
  const step = () => {
    let v = b[low++], s = 8, c;
    do { c = b[high++]; v |= (c & 127) << s; s += 7; } while (c > 127);
    return (v >>> 1) ^ -(v & 1);
  };
  // What the packer expected of each step: `line` = the step before again, `box` = back along the step two before.
  const line = guess === 'line', box = guess === 'box';
  const points = (n) => {
    const out = [];
    let ax = 0, ay = 0, bx = 0, by = 0; // the last step and the one before it
    for (let i = 0; i < n; i++) {
      let dx = step(), dy = step();
      if (line) { dx += ax; dy += ay; } else if (box) { dx -= bx; dy -= by; }
      x += dx; y += dy;
      if (i) { bx = ax; by = ay; ax = dx; ay = dy; }
      out.push(x, y);
    }
    return out;
  };
  for (let i = 0; i < items.length; i++) {
    const n = count();
    if (!n) continue;
    if (!isRings) { items[i][f] = points(n - 1); continue; }
    const rings = [];
    for (let k = 1; k < n; k++) rings.push(points(count()));
    items[i][f] = rings;
  }
}
