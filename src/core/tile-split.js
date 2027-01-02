// Sorts the triangles of a city-wide mesh into square tiles. No three.js or ctx here: worker-drape.js runs this too.
export const GROUND_TILE = 400; // m

/**
 * p: coordinates, `stride` numbers per corner. idx: three corner numbers per triangle, or none if they simply follow each other.
 * Returns per tile a list of corner numbers, and its bounds in lo and hi (x y z per tile).
 */
export function splitTiles(p, stride, idx) {
  const tris = Math.floor((idx ? idx.length : p.length / stride) / 3);
  // Neighbours in the list mostly share a tile. Note where each run of them begins, number the tiles in order of appearance
  // and count their corners, then copy whole runs.
  const starts = [], tileOf = [], numbers = new Map(), counts = [];
  for (let t = 0, lastX = NaN, lastZ = NaN; t < tris; t++) {
    const v = (idx ? idx[3 * t] : 3 * t) * stride, x = Math.floor(p[v] / GROUND_TILE), z = Math.floor(p[v + 2] / GROUND_TILE);
    if (x === lastX && z === lastZ) continue;
    if (starts.length) counts[tileOf[tileOf.length - 1]] += 3 * t - starts[starts.length - 1];
    const key = x * 100003 + z;
    let n = numbers.get(key);
    if (n === undefined) { numbers.set(key, (n = counts.length)); counts.push(0); }
    starts.push(3 * t); tileOf.push(n);
    lastX = x; lastZ = z;
  }
  if (starts.length) counts[tileOf[tileOf.length - 1]] += 3 * tris - starts[starts.length - 1];
  const lists = counts.map((c) => new Uint32Array(c)), used = new Uint32Array(counts.length);
  const lo = new Float32Array(counts.length * 3).fill(Infinity), hi = new Float32Array(counts.length * 3).fill(-Infinity);
  for (let r = 0; r < starts.length; r++) {
    const n = tileOf[r], out = lists[n], b = 3 * n, end = starts[r + 1] ?? 3 * tris;
    let o = used[n], x0 = lo[b], y0 = lo[b + 1], z0 = lo[b + 2], x1 = hi[b], y1 = hi[b + 1], z1 = hi[b + 2];
    for (let i = starts[r]; i < end; i++) {
      const vi = idx ? idx[i] : i, v = vi * stride, x = p[v], y = p[v + 1], z = p[v + 2];
      out[o++] = vi;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    used[n] = o;
    lo[b] = x0; lo[b + 1] = y0; lo[b + 2] = z0; hi[b] = x1; hi[b + 1] = y1; hi[b + 2] = z1;
  }
  return { lists, lo, hi };
}

/** The original is hidden, and its triangles are those of the tiles: `index` puts them together again if somebody does ask for them. They come tile by tile then, not in the order they had. */
export function joinWhenRead(index, parts) {
  const Type = index.array.constructor, { length } = index.array;
  const become = (value) => Object.defineProperty(index, 'array', { value, writable: true, enumerable: true, configurable: true });
  Object.defineProperty(index, 'array', {
    enumerable: true, configurable: true,
    set: become,
    get() {
      const all = new Type(length);
      let o = 0;
      for (const { array } of parts) { all.set(array, o); o += array.length; }
      become(all);
      return all;
    },
  });
}
