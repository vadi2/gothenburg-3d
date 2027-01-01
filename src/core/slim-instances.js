// What stands still and is drawn many times over (lamps, posts, signs, parked cars, woods) has a matrix of 16 numbers and mostly a colour for each. Most of these numbers are 0, 1 or the same as
// another one of theirs: what stands upright needs six or fewer. Here only those are kept, exactly as they were, and the array is made when somebody asks for it: three.js once, when the
// graphics card gets it, or a click or a test. No three.js in here: tests/slim-instances.mjs.

const LEAST = 2048;  // bytes; fewer are not worth it
const FEW = 256;     // a column with at most so many different numbers has one byte for each, and a list of them
const SAME = 0, AS = 1, LISTED = 2, OWN = 3; // what a column is: one number; an earlier column, or its opposite; numbers from a list; numbers of its own

/** Apart from packRows(): a function keeps in memory whatever stood around it, there the whole array. */
function writer(columns, n, floats, codes, values) {
  const width = columns.length, wide = floats.length / n, narrow = codes.length / n;
  return (to, places = null, from = 0) => {
    const row = (i) => (places ? places[from + i] : i) * width;
    for (let c = 0; c < width; c++) {
      const [kind, a, b] = columns[c];
      if (kind === OWN) for (let i = 0; i < n; i++) to[row(i) + c] = floats[i * wide + a];
      else if (kind === LISTED) for (let i = 0; i < n; i++) to[row(i) + c] = values[b + codes[i * narrow + a]];
      else if (kind === AS) for (let i = 0; i < n; i++) { const at = row(i); to[at + c] = b * to[at + a]; }
      else if (a !== 0) for (let i = 0; i < n; i++) to[row(i) + c] = a;
    }
    return to;
  };
}

/** array: `width` numbers for each thing. Returns { bytes, put(to, places, from) }, or null if this would not save a quarter: put() writes the same numbers to `to`, a new array, the i-th thing in place i, or in
 *  places[from + i]. -0 may come back as 0. */
export function packRows(array, width) {
  const all = array.length, n = all / width;
  if (array.byteLength < LEAST || !(array instanceof Float32Array)) return null;
  const columns = [], own = [], listed = [], list = [];
  for (let c = 0; c < width; c++) {
    const first = array[c];
    let i = c;
    while (i < all && array[i] === first) i += width;
    if (i >= all) { columns.push([SAME, first, 0]); continue; }
    const as = columns.findIndex(([kind], k) => {
      if (kind < LISTED) return false;
      const row = first ? 0 : i - c, sign = array[row + k] === array[row + c] ? 1 : -1; // in a row where it is not 0, which fits both
      for (let j = c, o = k; j < all; j += width, o += width) if (array[j] !== sign * array[o]) return false;
      columns.push([AS, k, sign]);
      return true;
    });
    if (as >= 0) continue;
    const numbers = new Map(), most = Math.min(FEW, n / 2);
    for (i = c; i < all && numbers.size <= most; i += width) if (!numbers.has(array[i])) numbers.set(array[i], numbers.size);
    if (numbers.size <= most) { columns.push([LISTED, listed.length, list.length]); listed.push([c, numbers]); list.push(...numbers.keys()); } else { columns.push([OWN, own.length, 0]); own.push(c); }
  }
  const floats = new Float32Array(n * own.length), codes = new Uint8Array(n * listed.length), values = Float32Array.from(list), bytes = floats.byteLength + codes.byteLength + values.byteLength;
  if (bytes > 0.75 * array.byteLength) return null;
  own.forEach((c, k) => { for (let i = c, o = k; i < all; i += width, o += own.length) floats[o] = array[i]; });
  listed.forEach(([c, numbers], k) => { for (let i = c, o = k; i < all; i += width, o += listed.length) codes[o] = numbers.get(array[i]); });
  return { bytes, put: writer(columns, n, floats, codes, values) };
}

/** From now on attribute.array is made by make() when somebody asks for it, and stays, or goes again once three.js has given it to the graphics card. 
 *  What is written to it counts as always, with needsUpdate, or without before it was ever drawn: then it stays. */
export function makeWhenRead(attribute, make) {
  const { version } = attribute;
  function rest() {
    const own = new WeakRef(attribute.array); // still there if a feature has kept it, to change it later: then it must be this one
    const become = (value) => Object.defineProperty(attribute, 'array', { value, writable: true, enumerable: true, configurable: true });
    Object.defineProperty(attribute, 'array', { enumerable: true, configurable: true, set: become, get() { const array = own.deref() ?? make(); become(array); return array; } });
  }
  rest();
  attribute.onUpload(() => {
    if (attribute.version !== version) return;
    const { array } = attribute, before = make();
    for (let i = 0; i < array.length; i++) if (array[i] !== before[i]) return;
    rest();
  });
}

/** The matrices and colours of an InstancedMesh that hardly ever change. Returns for each of the two how to write it, { put } as above, and how many bytes were saved. */
export function slimInstances({ instanceMatrix, instanceColor }) {
  let saved = 0;
  const [matrix, colour] = [instanceMatrix, instanceColor].map((a) => {
    if (!a) return null;
    const { length, byteLength } = a.array, { itemSize } = a, rows = packRows(a.array, itemSize);
    if (!rows) return { put(to, places, from) { const { array } = a; for (let i = 0; i < length; i++) to[places[from + Math.floor(i / itemSize)] * itemSize + (i % itemSize)] = array[i]; } };
    saved += byteLength - rows.bytes;
    makeWhenRead(a, () => rows.put(new Float32Array(length)));
    return rows;
  });
  return { matrix, colour, saved };
}
