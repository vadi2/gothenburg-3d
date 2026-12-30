// The work behind far-models.js, without three.js: a worker does it (worker-far.js).
import { FULL, shared } from './pack-geometry.js';

const CELL = 0.8;          // m: at 1 the piers between the windows of a whole street folded away
const WORTH = 300;         // triangles saved: fewer are not worth a mesh of their own

const plain = new WeakMap(); // position -> its numbers; tiles of one mesh share their corners
/** The corners of a mesh as plain numbers x, y, z, in metres of its own: read one by one through getX() they cost several times as much. */
export function numbers(p) {
  const { array, itemSize } = p, normalized = p.normalized && !(array instanceof Float32Array); // three.js leaves those as they are
  if (itemSize === 3 && !normalized) return array;
  let to = plain.get(p);
  if (!to) {
    const n = array.length / itemSize, full = normalized ? FULL.get(array.constructor) : 1, least = normalized ? -1 : -Infinity;
    if (!full) throw new Error(`far-shapes: corners as normalized ${array.constructor.name}`);
    to = new Float64Array(3 * n);
    for (let v = 0, o = 0; v < n; v++) for (let k = 0; k < 3; k++) to[o++] = Math.max(array[v * itemSize + k] / full, least);
    plain.set(p, to);
  }
  return to;
}

/** The coarse versions of meshes sharing one local frame (a house and its window frames). parts: { index: array or null,
 * attributes: { name: { array, itemSize, normalized, stride } } }, see pack-geometry.js. Returns one mesh each in the same form, or null where it would save too little. */
export function coarsen(parts) {
  const cells = new Map(), sum = []; // cell -> number; x, y, z, weight per number
  const corners = [], sizes = [];    // per geometry: the cell of every corner, the size of every triangle
  // Cells are counted from the least corner: small whole numbers, which a Map finds fastest.
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const { attributes: { position } } of parts) {
    const p = numbers(position);
    for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { const c = p[i + k]; if (c < low[k]) low[k] = c; if (c > high[k]) high[k] = c; }
  }
  const [x0, y0, z0] = low.map((m) => Math.floor(m / CELL)), ny = Math.floor(high[1] / CELL) - y0 + 1, nz = Math.floor(high[2] / CELL) - z0 + 1;
  for (const { index: ix, attributes: { position } } of parts) {
    const p = numbers(position), n = ix ? ix.length : p.length / 3, own = new Uint32Array(n), size = new Float32Array(n / 3);
    for (let i = 0; i < n; i++) {
      if (i % 3 === 0) size[i / 3] = (ix ? area(p, 3 * ix[i], 3 * ix[i + 1], 3 * ix[i + 2]) : area(p, 3 * i, 3 * i + 3, 3 * i + 6)) + 1e-9;
      const v = 3 * (ix ? ix[i] : i), w = size[(i / 3) | 0], x = p[v], y = p[v + 1], z = p[v + 2];
      const key = ((Math.floor(x / CELL) - x0) * ny + Math.floor(y / CELL) - y0) * nz + Math.floor(z / CELL) - z0;
      let id = cells.get(key);
      if (id === undefined) { cells.set(key, (id = cells.size)); sum.push(0, 0, 0, 0); }
      sum[4 * id] += x * w; sum[4 * id + 1] += y * w; sum[4 * id + 2] += z * w; sum[4 * id + 3] += w;
      own[i] = id;
    }
    corners.push(own); sizes.push(size);
  }
  const out = [];
  for (const [k, { index: ix, attributes }] of parts.entries()) {
    const own = corners[k];
    const kept = new Map(); // three cells -> [first corner, size]; of several triangles between them the largest shows
    for (let i = 0; i < own.length; i += 3) {
      let a = own[i], b = own[i + 1], c = own[i + 2];
      if (a === b || b === c || c === a) continue;
      while (a > b || a > c) [a, b, c] = [b, c, a]; // same start, same side
      const key = (a * cells.size + b) * cells.size + c, size = sizes[k][i / 3], old = kept.get(key);
      if (!old) kept.set(key, [i, size]); else if (size > old[1]) { old[0] = i; old[1] = size; }
    }
    if (own.length / 3 - kept.size < WORTH) { out.push(null); continue; }
    const far = {};
    for (const name in attributes) {
      const { array, itemSize, normalized, stride = itemSize } = attributes[name], to = new array.constructor(kept.size * 3 * stride);
      let o = 0;
      for (const [first] of kept.values()) for (let i = first; i < first + 3; i++) {
        if (name === 'position') { const s = 4 * own[i]; for (let e = 0; e < 3; e++) to[o++] = sum[s + e] / sum[s + 3]; }
        else for (let e = 0, v = (ix ? ix[i] : i) * stride; e < stride; e++) to[o++] = array[v + e];
      }
      far[name] = name === 'normal' && to instanceof Float32Array ? bytes(to) : { array: to, itemSize, normalized, stride };
    }
    out.push(shared(far) ?? { index: null, attributes: far });
  }
  return out;
}

/** Normals in four bytes instead of twelve. */
function bytes(normals) {
  const to = new Int8Array((normals.length / 3) * 4);
  for (let i = 0, o = 0; i < normals.length; i++) { to[o++] = Math.round(normals[i] * 127); if (i % 3 === 2) o++; }
  return { array: to, itemSize: 4, normalized: true };
}

/** The square of twice a triangle's area; its corners begin at p[a], p[b] and p[c]. */
function area(p, a, b, c) {
  const x = p[a], y = p[a + 1], z = p[a + 2];
  const ux = p[b] - x, uy = p[b + 1] - y, uz = p[b + 2] - z, vx = p[c] - x, vy = p[c + 1] - y, vz = p[c + 2] - z;
  return (uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2;
}
