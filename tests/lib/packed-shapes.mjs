// Runs inside the page of lib/city-page.mjs, which nobody draws, or only now and then. Normals, colours and the like of large shapes are then kept as a list of the values that occur, and a
// short number for each corner. Hardly any test looks at them; whoever does finds exactly what was there: the array unpacks itself when it is read, and is packed again before the next
// test. Returns how many MB that saved.
export function packShapes(scene) {
  if (window.__unpacked === 0) return 0; // nobody has looked since the last time
  window.__unpacked = 0;
  const LEAST = 50_000, MOST = 65_536, SLOTS = 4 * MOST; // bytes from which it is worth it; values that two bytes can tell apart
  const STATIC = 35044, slots = new Int32Array(SLOTS), seen = new Set(), users = new Map();
  let saved = 0;
  scene.traverse(({ geometry }) => {
    for (const [name, attribute] of Object.entries(geometry?.attributes ?? {})) {
      const a = attribute.data ?? attribute; // data: several attributes in one array, and then `array` is there
      if (name === 'position' || seen.has(a) || !Object.getOwnPropertyDescriptor(a, 'array')?.value) continue; // no value: packed already
      seen.add(a);
      users.set(a.array.buffer, (users.get(a.array.buffer) ?? 0) + 1);
    }
  });
  for (const a of seen) {
    const { array } = a, { buffer, byteLength, BYTES_PER_ELEMENT, constructor: Type } = array, wide = (a.stride ?? a.itemSize) * BYTES_PER_ELEMENT / 4; // in words of 4 bytes
    if (byteLength < LEAST || byteLength !== buffer.byteLength || users.get(buffer) > 1 || !Number.isInteger(wide) || a.usage !== STATIC) continue;
    const words = new Uint32Array(buffer), count = words.length / wide;
    if (!Number.isInteger(count)) continue;
    const most = Math.min(MOST, count >> 2), values = [], codes = new Uint16Array(count);
    let n = 0, fits = true;
    slots.fill(-1);
    corners: for (let i = 0, at = 0; i < count; i++, at += wide) {
      let hash = 0;
      for (let k = 0; k < wide; k++) { hash = Math.imul(hash ^ words[at + k], 0x9e3779b1); hash ^= hash >>> 15; }
      for (let slot = hash & (SLOTS - 1); ; slot = (slot + 1) & (SLOTS - 1)) {
        const code = slots[slot];
        if (code < 0) {
          if (n === most) { fits = false; break corners; }
          for (let k = 0; k < wide; k++) values.push(words[at + k]);
          slots[slot] = codes[i] = n++;
          break;
        }
        let same = true;
        for (let k = 0; same && k < wide; k++) same = values[code * wide + k] === words[at + k];
        if (same) { codes[i] = code; break; }
      }
    }
    if (!fits) continue;
    const list = Uint32Array.from(values), short = n > 256 ? codes : Uint8Array.from(codes);
    const put = (value) => { Object.defineProperty(a, 'array', { value, writable: true, enumerable: true, configurable: true }); };
    Object.defineProperty(a, 'array', {
      enumerable: true, configurable: true, set: put,
      get() {
        const all = new Uint32Array(count * wide);
        for (let i = 0, at = 0; i < count; i++) for (let k = 0, from = short[i] * wide; k < wide; k++) all[at++] = list[from + k];
        const whole = new Type(all.buffer);
        put(whole);
        window.__unpacked++;
        return whole;
      },
    });
    saved += byteLength - list.byteLength - short.byteLength;
  }
  users.clear(); seen.clear(); // the functions above keep both, and with them every array there was
  return Math.round(saved / 1e6);
}
