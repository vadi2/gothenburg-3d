// The city in less memory: normals in two bytes a number instead of four, colours in four bytes for all three, and each corner once. One byte is too coarse for a normal:
// the bricks are laid out along it, and would slip by decimetres at the far end of a long house. A colour has 10 bits for each number: hardly one in a hundred of ours is
// then off by more than half a step of an ordinary screen, the darkest by one and a half. Without three.js, so that workers can pack what they make before they
// send it (landmarks/houses.js); perf.js packs the rest when it reaches the scene.
// An attribute is given and returned as { array, itemSize, normalized, stride }. stride: numbers per corner, if there are more than itemSize.
const MANY = 3000; // numbers; with fewer there is nothing to gain
const HOW = { normal: [Int16Array, -1], color: [Uint16Array, 0] }; // in what, and the least there is
const TEN = 1023; // what stands for 1 in 10 bits
export const FULL = new Map([[Int8Array, 127], [Uint8Array, 255], [Int16Array, 32767], [Uint16Array, 65535]]); // what stands for 1 when normalized

/** A whole colour in one number: { array, itemSize: 3, stride: 1 } */
const isTen = ({ array, itemSize, stride }) => array instanceof Uint32Array && itemSize === 3 && stride === 1;

/** Colours of two or four bytes a number, each in one of 10 bits a number; null if they are none, or brighter than white. */
function tens({ array: from, itemSize, normalized, stride = itemSize }) {
  const full = from instanceof Float32Array ? 1 : from instanceof Uint16Array && normalized ? 65535 : 0;
  if (!full || itemSize !== 3) return null;
  const to = new Uint32Array(from.length / stride);
  for (let o = 0, i = 0; o < to.length; o++, i += stride) {
    let all = 3; // the fourth number, 1: two bits
    for (let k = 2; k >= 0; k--) {
      const v = from[i + k] / full;
      if (!(v >= -1e-6 && v <= 1 + 1e-6)) return null;
      all = (all << 10) | Math.round(Math.max(0, Math.min(v, 1)) * TEN);
    }
    to[o] = all;
  }
  return { array: to, itemSize: 3, normalized: true, stride: 1 };
}

/** The numbers of an attribute one by one, for who works with them: a colour in one number comes back as four of two bytes. */
export function spread(attribute) {
  if (!isTen(attribute)) return attribute;
  const { array: from } = attribute, to = new Uint16Array(4 * from.length);
  for (let i = 0; i < from.length; i++) {
    for (let k = 0; k < 3; k++) to[4 * i + k] = Math.round((((from[i] >>> (10 * k)) & TEN) / TEN) * 65535);
    to[4 * i + 3] = 65535;
  }
  return { array: to, itemSize: 3, normalized: true, stride: 4 };
}

/** `attribute` in less memory, or null if it stays as it is, like a colour brighter than white. exact: a colour in two bytes a number, for shaders that tell the parts of a model by it.
 * Graphics cards know no format of three small numbers. The browser then makes a copy in one they know, for every tile of the map that shares the corners: colours of 6 bytes
 * took 170 MB instead of 20. So there is a fourth number, 1, which nobody reads. three.js takes a colour of four for a transparent one, therefore itemSize stays 3: see wideFormats(). */
export function packed(name, attribute, exact = false) {
  const { array: from, itemSize, normalized = false, stride = itemSize } = attribute;
  if (name === 'color' && !exact && from.length >= MANY) {
    const ten = tens(attribute);
    if (ten) return ten;
  }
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

/** Has WebGL read the fourth number of what packed() made, so that it finds a format the graphics card knows. Colours of 10 bits three.js takes for whole numbers: they have a format of their own. */
export function wideFormats(gl) {
  const point = gl.vertexAttribPointer, bytes = { [gl.BYTE]: 1, [gl.UNSIGNED_BYTE]: 1, [gl.SHORT]: 2, [gl.UNSIGNED_SHORT]: 2 };
  gl.vertexAttribPointer = (at, size, type, normalized, stride, offset) => point.call(gl, at, size === 3 && stride === 4 * bytes[type] ? 4 : size, type, normalized, stride, offset);
  const whole = gl.vertexAttribIPointer;
  gl.vertexAttribIPointer = (at, size, type, stride, offset) => (size === 3 && stride === 4 && type === gl.UNSIGNED_INT ? point.call(gl, at, 4, gl.UNSIGNED_INT_2_10_10_10_REV, true, stride, offset)
    : whole.call(gl, at, size, type, stride, offset));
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

let Tens = null;
/** Colours of 10 bits a number, which three.js itself cannot read. */
const tensOf = (THREE) => (Tens ??= class extends THREE.InterleavedBufferAttribute {
  getComponent(i, k) { return ((this.array[i] >>> (10 * k)) & TEN) / TEN; }
  getX(i) { return this.getComponent(i, 0); }
  getY(i) { return this.getComponent(i, 1); }
  getZ(i) { return this.getComponent(i, 2); }
  clone() { return toAttribute(THREE, { ...fromAttribute(this), array: this.array.slice() }); }
});

/** For three.js, and back. */
export const toAttribute = (THREE, attribute) => {
  const { array, itemSize, normalized, stride = itemSize } = attribute;
  if (stride === itemSize) return new THREE.BufferAttribute(array, itemSize, normalized);
  return new (isTen(attribute) ? tensOf(THREE) : THREE.InterleavedBufferAttribute)(new THREE.InterleavedBuffer(array, stride), itemSize, 0, normalized);
};
export const fromAttribute = ({ array, itemSize, normalized, data }) => ({ array, itemSize, normalized, stride: data?.stride ?? itemSize });
