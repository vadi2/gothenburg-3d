// The city in less memory: normals and colours in two bytes a number instead of four, and each corner once. One byte is too coarse for a normal: the bricks
// are laid out along it, and would slip by decimetres at the far end of a long house. Without three.js, so that workers can pack what they make before they
// send it (landmarks/houses.js); perf.js packs the rest when it reaches the scene.
// An attribute is given and returned as { array, itemSize, normalized, stride }. stride: numbers per corner, if there are more than itemSize.
const MANY = 3000; // numbers; with fewer there is nothing to gain
const HOW = { normal: [Int16Array, -1], color: [Uint16Array, 0] }; // in what, and the least there is
export const FULL = new Map([[Int8Array, 127], [Uint8Array, 255], [Int16Array, 32767], [Uint16Array, 65535]]); // what stands for 1 when normalized

/** `attribute` in less memory, or null if it stays as it is, like a colour brighter than white.
 * Graphics cards know no format of three small numbers. The browser then makes a copy in one they know, for every tile of the map that shares the corners: colours of 6 bytes
 * took 170 MB instead of 20. So there is a fourth number, 1, which nobody reads. three.js takes a colour of four for a transparent one, therefore itemSize stays 3: see wideFormats(). */
export function packed(name, { array: from, itemSize, normalized = false, stride = itemSize }) {
  if (itemSize !== 3 || stride !== 3 || from.length < MANY) return null;
  const shrink = from instanceof Float32Array && Object.hasOwn(HOW, name), [Type, least] = shrink ? HOW[name] : [from.constructor], full = FULL.get(Type);
  if (!full) return null;
  const to = new Type((from.length / 3) * 4), last = shrink || normalized ? full : 1;
  for (let i = 0, o = 0; i < from.length; o++) {
    for (let k = 0; k < 3; k++, i++) {
      const v = from[i];
      if (shrink && !(v >= least - 1e-6 && v <= 1 + 1e-6)) return null;
      to[o++] = shrink ? Math.round(Math.max(least, Math.min(v, 1)) * full) : v;
    }
    to[o] = last;
  }
  return { array: to, itemSize: 3, normalized: shrink || normalized, stride: 4 };
}

/** Has WebGL read the fourth number of what packed() made, so that it finds a format the graphics card knows. */
export function wideFormats(gl) {
  const point = gl.vertexAttribPointer, bytes = { [gl.BYTE]: 1, [gl.UNSIGNED_BYTE]: 1, [gl.SHORT]: 2, [gl.UNSIGNED_SHORT]: 2 };
  gl.vertexAttribPointer = (at, size, type, normalized, stride, offset) => point.call(gl, at, size === 3 && stride === 4 * bytes[type] ? 4 : size, type, normalized, stride, offset);
}

const LAST = 6; // corners looked back at: a rectangle is two triangles, and four of its six corners are different
/** Triangles without an index, with each corner once instead of once per triangle: { attributes, index }, or null if that saves too little.
 * attributes: { name: attribute }, one value per corner in each. Finds corners shared with the triangles just before, as nearly all are in our models. */
export function shared(attributes) {
  if (!attributes.position) return null; // a mesh with nothing in it, as when only a part of the city is loaded
  const width = ({ stride, itemSize }) => stride ?? itemSize, { position: { array: position }, ...rest } = attributes, n = position.length / 3;
  const others = Object.values(rest).map((a) => [a.array, width(a)]);
  if (width(attributes.position) !== 3 || position.length < MANY || others.some(([a, k]) => a.length !== n * k)) return null;
  const index = new Uint32Array(n), kept = new Uint32Array(n);
  let m = 0;
  corners: for (let i = 0; i < n; i++) {
    const x = position[3 * i], y = position[3 * i + 1], z = position[3 * i + 2];
    look: for (let j = m - 1; j >= 0 && j >= m - LAST; j--) {
      const q = 3 * kept[j];
      if (position[q] !== x || position[q + 1] !== y || position[q + 2] !== z) continue;
      for (const [a, k] of others) for (let e = 0, u = i * k, v = kept[j] * k; e < k; e++) if (a[u + e] !== a[v + e]) continue look;
      index[i] = j;
      continue corners;
    }
    index[i] = m; kept[m++] = i;
  }
  if (m > 0.8 * n) return null; // the index takes room as well
  const fewer = Object.fromEntries(Object.entries(attributes).map(([name, a]) => {
    const { array } = a, k = width(a), to = new array.constructor(m * k);
    for (let j = 0, o = 0; j < m; j++) for (let e = 0, u = kept[j] * k; e < k; e++) to[o++] = array[u + e];
    return [name, { array: to, itemSize: a.itemSize, normalized: a.normalized, stride: k }];
  }));
  return { attributes: fewer, index: m > 65535 ? index : Uint16Array.from(index) };
}

/** For three.js, and back. */
export const toAttribute = (THREE, { array, itemSize, normalized, stride = itemSize }) => (stride === itemSize ? new THREE.BufferAttribute(array, itemSize, normalized)
  : new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(array, stride), itemSize, 0, normalized));
export const fromAttribute = ({ array, itemSize, normalized, data }) => ({ array, itemSize, normalized, stride: data?.stride ?? itemSize });
