// Numbers of a shape in less memory while it waits to be drawn: most of the city is never seen in one ride. fold() gives a function that makes the array again, or null where
// that would not save a quarter. Only the places of corners are rounded, and only where a 32-bit number is finer than FINEST: within 1 km of the middle of the city, by less than 0.1 mm, and in shapes wider than 256 m by up to 0.25 mm.
const BITS = 21, MOST = 2 ** BITS - 1;  // of each of x, y and z: three in 64 bits
const FINEST = [-13, -14, -13];         // a step is this power of two in metres, or a larger one, and counted from 0: a corner that two squares of 250 m share stays one place
const COARSEST = -11;                   // 0.5 mm: larger shapes stay as they are
const FAR = -128;                       // in a list of steps: the number itself is in the other list

/** x, y, z as 32-bit floats -> 8 bytes. */
function places(from) {
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity], n = from.length / 3;
  for (let i = 0; i < from.length;) for (let k = 0; k < 3; k++, i++) {
    const v = from[i];
    if (!Number.isFinite(v)) return null;
    if (v < low[k]) low[k] = v;
    if (v > high[k]) high[k] = v;
  }
  const step = [0, 0, 0], first = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    let e = FINEST[k];
    while (Math.round(high[k] / 2 ** e) - Math.round(low[k] / 2 ** e) > MOST) if (++e > COARSEST) return null;
    step[k] = 2 ** e; first[k] = Math.round(low[k] / step[k]);
  }
  const [sx, sy, sz] = step, [x0, y0, z0] = first, to = new Uint32Array(n * 2);
  for (let i = 0, o = 0; i < from.length; i += 3) {
    const x = Math.round(from[i] / sx) - x0, y = Math.round(from[i + 1] / sy) - y0, z = Math.round(from[i + 2] / sz) - z0;
    to[o++] = x | (z << BITS);
    to[o++] = y | ((z >>> (32 - BITS)) << BITS);
  }
  return () => {
    const back = new Float32Array(n * 3);
    for (let i = 0, o = 0; i < to.length; i += 2) {
      const a = to[i], b = to[i + 1];
      back[o++] = ((a & MOST) + x0) * sx;
      back[o++] = ((b & MOST) + y0) * sy;
      back[o++] = (((a >>> BITS) | ((b >>> BITS) << (32 - BITS))) + z0) * sz;
    }
    return back;
  };
}

/** A list of corners -> how far each is from the one before, in a byte. */
function steps(from) {
  const Type = from.constructor, n = from.length;
  let far = 0;
  for (let i = 0, was = 0; i < n; i++) { const d = from[i] - was; if (d > 127 || d <= FAR) far++; was = from[i]; }
  if (n + far * Type.BYTES_PER_ELEMENT > 0.75 * from.byteLength) return null;
  const near = new Int8Array(n), whole = new Type(far);
  for (let i = 0, was = 0, o = 0; i < n; i++) {
    const d = from[i] - was;
    if (d > 127 || d <= FAR) { near[i] = FAR; whole[o++] = from[i]; } else near[i] = d;
    was = from[i];
  }
  return () => {
    const back = new Type(n);
    for (let i = 0, v = 0, o = 0; i < n; i++) { const d = near[i]; back[i] = v = d === FAR ? whole[o++] : v + d; }
    return back;
  };
}

const WHOLE = { 1: Uint8Array, 2: Uint16Array, 4: Uint32Array };
/** Four numbers a corner, the fourth the same everywhere (it only fills up the bytes) -> three.
 *  Copied as whole numbers of that size: with more than four types of array in one loop, the browser runs it 20 times slower. */
function threes(array) {
  const Type = array.constructor, Whole = WHOLE[Type.BYTES_PER_ELEMENT], from = new Whole(array.buffer), fill = from[3], n = from.length / 4;
  for (let i = 7; i < from.length; i += 4) if (from[i] !== fill) return null;
  const to = new Whole(n * 3);
  for (let i = 0, o = 0; i < from.length; i += 4) { to[o++] = from[i]; to[o++] = from[i + 1]; to[o++] = from[i + 2]; }
  return () => {
    const back = new Whole(n * 4);
    for (let i = 0, o = 0; o < back.length;) { back[o++] = to[i++]; back[o++] = to[i++]; back[o++] = to[i++]; back[o++] = fill; }
    return new Type(back.buffer);
  };
}

/** what: 'position', 'index' or the name of any other attribute; stride: numbers a corner. */
export function fold(what, array, stride) {
  if (array.byteLength !== array.buffer.byteLength) return null; // part of a larger one, which would stay
  if (what === 'index') return array.BYTES_PER_ELEMENT > 1 ? steps(array) : null;
  if (what === 'position' && stride === 3 && array instanceof Float32Array) return places(array);
  return stride === 4 ? threes(array) : null;
}
