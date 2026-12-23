// Sorts the triangles of a city-wide mesh into square tiles. No three.js or ctx here: worker-drape.js runs this too.
const GROUND_TILE = 400; // m

/**
 * p: coordinates, `stride` numbers per corner. idx: three corner numbers per triangle, or none if they simply follow each other.
 * Returns per tile a list of corner numbers, and its bounds in lo and hi (x y z per tile).
 */
export function splitTiles(p, stride, idx) {
  const tris = Math.floor((idx ? idx.length : p.length / stride) / 3);
  // Number the tiles in order of appearance and count their triangles, then fill all of them in one go.
  const tileOf = new Uint16Array(tris), numbers = new Map(), counts = [];
  for (let t = 0, lastX = NaN, lastZ = NaN, n = 0; t < tris; t++) {
    const v = (idx ? idx[3 * t] : 3 * t) * stride, x = Math.floor(p[v] / GROUND_TILE), z = Math.floor(p[v + 2] / GROUND_TILE);
    if (x !== lastX || z !== lastZ) { // mostly the same tile as the triangle before
      const key = x * 100003 + z;
      n = numbers.get(key);
      if (n === undefined) { numbers.set(key, (n = counts.length)); counts.push(0); }
      lastX = x; lastZ = z;
    }
    tileOf[t] = n;
    counts[n]++;
  }
  const lists = counts.map((c) => new Uint32Array(c * 3)), used = new Uint32Array(counts.length);
  const lo = new Float32Array(counts.length * 3).fill(Infinity), hi = new Float32Array(counts.length * 3).fill(-Infinity);
  for (let t = 0; t < tris; t++) {
    const n = tileOf[t], out = lists[n], b = 3 * n;
    for (let c = 0; c < 3; c++) {
      const vi = idx ? idx[3 * t + c] : 3 * t + c, v = vi * stride, x = p[v], y = p[v + 1], z = p[v + 2];
      out[used[n]++] = vi;
      if (x < lo[b]) lo[b] = x; if (x > hi[b]) hi[b] = x;
      if (y < lo[b + 1]) lo[b + 1] = y; if (y > hi[b + 1]) hi[b + 1] = y;
      if (z < lo[b + 2]) lo[b + 2] = z; if (z > hi[b + 2]) hi[b + 2] = z;
    }
  }
  return { lists, lo, hi };
}
