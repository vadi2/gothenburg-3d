// A coarse version of a finely modelled house, for when it is so far away that a window frame is smaller than a pixel.
// The city holds over a hundred such houses, and from a hill or across the river most of them are in view.
// All corners within one cell of a metre become one corner, so what is thinner than that folds up and is left out. Triangles
// that met before still meet: no holes. The largest triangles decide where that corner is, so walls and roofs stay flat. The rest keep their own colour, normal and surface, and so the same material.
// perf.js shows it beyond `FAR` instead of meshes with `userData.farVersion = true`; those must be opaque and stand still.
import { BufferAttribute, BufferGeometry } from 'three';

const CELL = 1;                                        // m
export const FAR = { standard: 900, cinematic: 1800 }; // m; there a cell is about one pixel high, on 1080 and on 2160 lines
const WORTH = 300;                                     // triangles saved: fewer are not worth a mesh of their own
const AT_ONCE = 2000;                                  // corners between two looks at the clock

/** Steps that make the coarse versions of geometries sharing one local frame (a house and its window frames); returns
 * one geometry each, or null where it would save too little. */
export function* coarsen(geometries) {
  const cells = new Map(), sum = []; // cell -> number; x, y, z, weight per number
  const corners = [], sizes = [];    // per geometry: the cell of every corner, the size of every triangle
  for (const { index, attributes: { position: p } } of geometries) {
    const n = index?.count ?? p.count, own = new Uint32Array(n), size = new Float32Array(n / 3), at = (i) => (index ? index.getX(i) : i);
    for (let i = 0; i < n; i++) {
      if (i % 3 === 0) size[i / 3] = area(p, at(i), at(i + 1), at(i + 2)) + 1e-9;
      const v = at(i), w = size[(i / 3) | 0], x = p.getX(v), y = p.getY(v), z = p.getZ(v);
      const key = ((Math.floor(x / CELL) + 8192) * 16384 + Math.floor(y / CELL) + 8192) * 16384 + Math.floor(z / CELL) + 8192;
      let id = cells.get(key);
      if (id === undefined) { cells.set(key, (id = cells.size)); sum.push(0, 0, 0, 0); }
      sum[4 * id] += x * w; sum[4 * id + 1] += y * w; sum[4 * id + 2] += z * w; sum[4 * id + 3] += w;
      own[i] = id;
      if (i % AT_ONCE === 0) yield;
    }
    corners.push(own); sizes.push(size);
  }
  const out = [];
  for (const [k, g] of geometries.entries()) {
    const own = corners[k], at = (i) => (g.index ? g.index.getX(i) : i);
    const kept = new Map(); // three cells -> [first corner, size]; of several triangles between them the largest shows
    for (let i = 0; i < own.length; i += 3) {
      if (i % AT_ONCE < 3) yield;
      let a = own[i], b = own[i + 1], c = own[i + 2];
      if (a === b || b === c || c === a) continue;
      while (a > b || a > c) [a, b, c] = [b, c, a]; // same start, same side
      const key = (a * cells.size + b) * cells.size + c, size = sizes[k][i / 3], old = kept.get(key);
      if (!old) kept.set(key, [i, size]); else if (size > old[1]) { old[0] = i; old[1] = size; }
    }
    if (own.length / 3 - kept.size < WORTH) { out.push(null); continue; }
    const far = new BufferGeometry();
    for (const name in g.attributes) {
      const { array, itemSize, normalized } = g.attributes[name], to = new array.constructor(kept.size * 3 * itemSize);
      let o = 0;
      for (const [first] of kept.values()) for (let i = first; i < first + 3; i++) {
        if (name === 'position') { const s = 4 * own[i]; for (let e = 0; e < 3; e++) to[o++] = sum[s + e] / sum[s + 3]; }
        else for (let e = 0, v = at(i) * itemSize; e < itemSize; e++) to[o++] = array[v + e];
      }
      const packed = name === 'normal' && to instanceof Float32Array ? bytes(to) : new BufferAttribute(to, itemSize, normalized);
      far.setAttribute(name, packed.onUpload(release)); // only the graphics card needs it
      yield;
    }
    far.boundingSphere = g.boundingSphere; // to the metre, and both change over at the same distance
    out.push(far);
  }
  return out;
}

function release() { this.array = null; }

/** Normals in four bytes instead of twelve. */
function bytes(normals) {
  const to = new Int8Array((normals.length / 3) * 4);
  for (let i = 0, o = 0; i < normals.length; i++) { to[o++] = Math.round(normals[i] * 127); if (i % 3 === 2) o++; }
  return new BufferAttribute(to, 4, true);
}

/** The square of twice a triangle's area. */
function area(p, a, b, c) {
  const x = p.getX(a), y = p.getY(a), z = p.getZ(a);
  const ux = p.getX(b) - x, uy = p.getY(b) - y, uz = p.getZ(b) - z, vx = p.getX(c) - x, vy = p.getY(c) - y, vz = p.getZ(c) - z;
  return (uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2;
}
