// Boxes and cylinders as plain lists of numbers, for the thousands of small parts that landmarks are merged from. three.js makes a whole
// geometry of each one first, with texture coordinates that nobody needs. The numbers are the same to the last bit.
import { BoxGeometry, Matrix3 } from 'three';

const CUBE = new BoxGeometry(2, 2, 2), SIGNS = CUBE.attributes.position.array, M3 = new Matrix3();
/** Like BoxGeometry: { pos, nor, index }. The positions are your own, the rest is shared by all boxes. */
export function box(w, h, d) {
  if (!(w > 0 && h > 0 && d > 0)) { const { attributes: { position, normal }, index } = new BoxGeometry(w, h, d); return { pos: position.array, nor: normal.array, index: index.array }; } // inside out
  const pos = new Float32Array(72), x = w / 2, y = h / 2, z = d / 2;
  for (let i = 0; i < 72; i += 3) { pos[i] = SIGNS[i] * x; pos[i + 1] = SIGNS[i + 1] * y; pos[i + 2] = SIGNS[i + 2] * z; }
  return { pos, nor: CUBE.attributes.normal.array, index: CUBE.index.array };
}

const rounds = new Map(), indices = new Map();
/** Like CylinderGeometry with one segment of height and both ends closed. */
export function cylinder(top, bottom, h, sides, start = 0) {
  let round = rounds.get(sides * 100 + start); // sine and cosine of every corner
  if (!round) {
    round = new Float64Array(2 * sides + 2);
    for (let i = 0; i <= sides; i++) { const a = (i / sides) * (Math.PI * 2) + start; round[2 * i] = Math.sin(a); round[2 * i + 1] = Math.cos(a); }
    rounds.set(sides * 100 + start, round);
  }
  const caps = (top > 0 ? 1 : 0) + (bottom > 0 ? 1 : 0), count = 2 * (sides + 1) + caps * (2 * sides + 1);
  const pos = new Float32Array(3 * count), nor = new Float32Array(3 * count), half = h / 2, slope = (bottom - top) / h;
  let o = 0;
  for (const [r, y] of [[top, half], [bottom - top + top, -h + half]]) for (let i = 0; i <= sides; i++, o += 3) {
    const s = round[2 * i], c = round[2 * i + 1], l = 1 / (Math.sqrt(s * s + slope * slope + c * c) || 1);
    pos[o] = r * s; pos[o + 1] = y; pos[o + 2] = r * c;
    nor[o] = s * l; nor[o + 1] = slope * l; nor[o + 2] = c * l;
  }
  for (const [r, sign] of [[top, 1], [bottom, -1]]) if (r > 0) {
    for (let i = 0; i < sides; i++, o += 3) { pos[o + 1] = half * sign; nor[o + 1] = sign; }
    for (let i = 0; i <= sides; i++, o += 3) { pos[o] = r * round[2 * i]; pos[o + 1] = half * sign; pos[o + 2] = r * round[2 * i + 1]; nor[o + 1] = sign; }
  }
  const key = 4 * sides + (top > 0 ? 1 : 0) + (bottom > 0 ? 2 : 0);
  let index = indices.get(key);
  if (!index) {
    index = [];
    const n = sides + 1;
    for (let i = 0; i < sides; i++) { if (top > 0) index.push(i, i + n, i + 1); if (bottom > 0) index.push(i + n, i + n + 1, i + 1); }
    let at = 2 * n;
    for (const up of [true, false]) if (up ? top > 0 : bottom > 0) {
      for (let i = 0; i < sides; i++) { const e = at + sides + i; if (up) index.push(e, e + 1, at + i); else index.push(e + 1, e, at + i); }
      at += 2 * sides + 1;
    }
    indices.set(key, (index = Uint16Array.from(index)));
  }
  return { pos, nor, index };
}

/**
 * The loose triangles [positions, normals] of an indexed shape moved by `matrix`: what toNonIndexed(), applyMatrix4() and, for flat facets,
 * computeVertexNormals() give together. Changes nothing it is given.
 */
export function loose(pos, nor, index, matrix = null, flat = false) {
  const count = pos.length, n = index.length, a = new Float32Array(3 * n), b = new Float32Array(3 * n);
  if (matrix) {
    const e = matrix.elements, p = new Float32Array(count);
    for (let i = 0; i < count; i += 3) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
      p[i] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; p[i + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; p[i + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
    }
    pos = p;
    if (!flat) {
      const m = M3.getNormalMatrix(matrix).elements, q = new Float32Array(count);
      for (let i = 0; i < count; i += 3) {
        const x = nor[i], y = nor[i + 1], z = nor[i + 2];
        const nx = m[0] * x + m[3] * y + m[6] * z, ny = m[1] * x + m[4] * y + m[7] * z, nz = m[2] * x + m[5] * y + m[8] * z, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        q[i] = nx * l; q[i + 1] = ny * l; q[i + 2] = nz * l;
      }
      nor = q;
    }
  }
  for (let k = 0, o = 0; k < n; k++, o += 3) {
    const i = 3 * index[k];
    a[o] = pos[i]; a[o + 1] = pos[i + 1]; a[o + 2] = pos[i + 2];
    if (!flat) { b[o] = nor[i]; b[o + 1] = nor[i + 1]; b[o + 2] = nor[i + 2]; }
  }
  if (flat) for (let i = 0; i < a.length; i += 9) {
    const x = a[i + 3], y = a[i + 4], z = a[i + 5], ux = a[i + 6] - x, uy = a[i + 7] - y, uz = a[i + 8] - z, vx = a[i] - x, vy = a[i + 1] - y, vz = a[i + 2] - z;
    const nx = Math.fround(uy * vz - uz * vy), ny = Math.fround(uz * vx - ux * vz), nz = Math.fround(ux * vy - uy * vx), l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    b[i] = b[i + 3] = b[i + 6] = nx * l; b[i + 1] = b[i + 4] = b[i + 7] = ny * l; b[i + 2] = b[i + 5] = b[i + 8] = nz * l;
  }
  return [a, b];
}
