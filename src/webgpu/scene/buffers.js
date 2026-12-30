// The corners of the city's shapes on the graphics card. All of the city is 2.5 GB in memory, so only what has been drawn lately is kept there: buffers come at
// the first draw and go when nothing has asked for them for a while.
// WebGPU is stricter than WebGL: steps of whole 4 bytes, no numbers of 8 or 16 bits where a shader wants a float, and 8 buffers for one shape. What does not
// fit is widened here, and several small values are laid side by side in one buffer.
const KEEP = 900; // pictures without being asked for
const SLOTS = 8;
const WIDER = { 1: 4, 2: 4, 3: 4, 4: 4 };

const NAMES = new Map([[Uint8Array, 'unorm8'], [Uint8ClampedArray, 'unorm8'], [Int8Array, 'snorm8'], [Uint16Array, 'unorm16'], [Int16Array, 'snorm16']]);
/** How one attribute lies in its buffer: { format, items: numbers per corner, step: bytes per corner, plain: the array can be sent as it is, Array } */
function formOf(array, size, normalized, stride) {
  if (array instanceof Uint32Array && size === 3 && stride === 1) return { format: 'unorm10-10-10-2', items: 1, step: 4, plain: true, Array: Uint32Array }; // a whole colour in one number, see core/pack-geometry.js
  if (array instanceof Float32Array) return { format: size === 1 ? 'float32' : `float32x${size}`, items: size, step: 4 * size, plain: true, Array: Float32Array };
  const name = normalized && NAMES.get(array.constructor);
  if (name) {
    const items = array.BYTES_PER_ELEMENT === 1 ? WIDER[size] : size > 2 ? 4 : 2;
    return { format: `${name}x${items}`, items, step: items * array.BYTES_PER_ELEMENT, plain: items === size, Array: array.constructor === Uint8ClampedArray ? Uint8Array : array.constructor };
  }
  return { format: size === 1 ? 'float32' : `float32x${size}`, items: size, step: 4 * size, plain: false, Array: Float32Array };
}

export function createBuffers(device) {
  const kept = new Map(); // attribute, interleaved buffer or (for several in one) a text -> { buffer, version, used, ... }
  const numbers = new WeakMap(); let last = 0, now = 0, bytes = 0;
  const numberOf = (a) => { let n = numbers.get(a); if (!n) numbers.set(a, n = ++last); return n; };

  function make(data, usage) {
    const size = Math.max(4, Math.ceil(data.byteLength / 4) * 4);
    const buffer = device.createBuffer({ size, usage: usage | GPUBufferUsage.COPY_DST });
    bytes += size;
    write(buffer, 0, data);
    return buffer;
  }
  function write(buffer, at, data) {
    const rest = data.byteLength % 4;
    if (!rest) { if (data.byteLength) device.queue.writeBuffer(buffer, at, data.buffer, data.byteOffset, data.byteLength); return; }
    const whole = new Uint8Array(data.byteLength + 4 - rest);
    whole.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
    device.queue.writeBuffer(buffer, at, whole);
  }
  const drop = (e) => { e.gone = true; bytes -= e.buffer.size; e.buffer.destroy(); };

  /** What has changed of `a`, as [from, to] in numbers of its array; all of it if it does not say. */
  function changed(a, most) {
    const r = a.updateRanges;
    if (!r?.length) return [0, most];
    let from = Infinity, to = 0;
    for (const { start, count } of r) { from = Math.min(from, start); to = Math.max(to, start + count); }
    return [Math.min(from, most), Math.min(to, most)];
  }

  /** The array as it is, or an interleaved one: nothing is changed on the way. */
  function straight(a, usage, Kind) {
    let e = kept.get(a);
    if (e && e.length !== a.array.length) { drop(e); kept.delete(a); e = null; }
    if (!e) {
      const data = Kind ? Kind.from(a.array) : a.array;
      e = { buffer: make(data, usage), version: a.version, length: a.array.length };
      kept.set(a, e);
      a.clearUpdateRanges?.();
    } else if (e.version !== a.version) {
      const [from, to] = changed(a, a.array.length), size = a.array.BYTES_PER_ELEMENT;
      e.version = a.version;
      if (Kind) write(e.buffer, 0, Kind.from(a.array));
      else if (to > from) { const first = Math.floor(from * size / 4) * 4 / size; write(e.buffer, first * size, a.array.subarray(first, to)); }
      a.clearUpdateRanges?.();
    }
    e.used = now;
    return e;
  }
  /** The buffer of `a` whenever it is asked for, up to date. It is looked up anew only when it has changed. */
  function follow(a, usage, Kind) {
    let e = null;
    return () => {
      if (e && !e.gone && e.version === a.version && e.length === a.array.length) e.used = now; else e = straight(a, usage, Kind);
      return e.buffer;
    };
  }

  /** Several attributes side by side, each widened where it must be. `count`: corners or instances that are in use. */
  function together(list, count) {
    const key = list.map(({ a }) => numberOf(a)).join();
    let e = kept.get(key);
    const length = list[0].a.count;
    if (e && e.length !== length) { drop(e); kept.delete(key); e = null; }
    const versions = list.map(({ a }) => (a.isInterleavedBufferAttribute ? a.data : a).version).join();
    if (e?.versions === versions) { e.used = now; return e; }
    if (!e) {
      let step = 0; const at = [];
      for (const { form } of list) { at.push(step); step += form.step; }
      e = { at, step, length, bytes: null, buffer: null };
      count = length;
      kept.set(key, e);
    }
    if (!e.bytes) { e.bytes = new ArrayBuffer(e.step * length); count = length; }
    count = Math.min(length, count);
    list.forEach(({ a, form }, k) => {
      const to = new form.Array(e.bytes), wide = e.step / to.BYTES_PER_ELEMENT, first = e.at[k] / to.BYTES_PER_ELEMENT;
      const from = a.array, stride = a.isInterleavedBufferAttribute ? a.data.stride : a.itemSize, offset = a.isInterleavedBufferAttribute ? a.offset : 0, n = Math.min(a.itemSize, form.items);
      for (let i = 0, p = offset, q = first; i < count; i++, p += stride, q += wide) for (let j = 0; j < n; j++) to[q + j] = from[p + j];
    });
    const data = new Uint8Array(e.bytes, 0, count * e.step);
    if (e.buffer) write(e.buffer, 0, data); else e.buffer = make(data, GPUBufferUsage.VERTEX);
    if (!list.some(({ a }) => a.usage && a.usage !== 35044)) e.bytes = null; // stands still: no second copy in memory
    e.versions = versions;
    e.used = now;
    return e;
  }

  const nothing = make(new Float32Array([0, 0, 0, 1]), GPUBufferUsage.VERTEX);
  const packable = (a) => !a.isInterleavedBufferAttribute;

  return {
    /** Call once per picture. */
    begin() {
      now++;
      if (now % 60 === 0) for (const [key, e] of kept) if (now - e.used > KEEP) { drop(e); kept.delete(key); }
    },
    /**
     * What a pipeline and a draw call need for `wanted`, the attributes of a shader [{ name, location, columns }]:
     * { key, layout: for the pipeline, buffers: functions of the number of instances that give the buffers, up to date, same(): is it still right }
     */
    corners(o, geometry, wanted) {
      const slots = new Map(), alone = [], small = [], perInstance = [], used = [];
      const put = (key, step, each, get) => { let s = slots.get(key); if (!s) slots.set(key, s = { step, each, get, list: [] }); return s; };
      for (const { name, location, columns = 1 } of wanted) {
        const a = name === 'instanceMatrix' ? o.instanceMatrix : name === 'instanceColor' ? o.instanceColor : geometry.attributes[name];
        if (!a) { for (let c = 0; c < columns; c++) put('none', 0, 'vertex', () => nothing).list.push({ shaderLocation: location + c, offset: 0, format: 'float32x4' }); continue; }
        used.push([name, a]);
        if (columns > 1) {
          const s = put(a, 16 * columns, 'instance', follow(a, GPUBufferUsage.VERTEX));
          for (let c = 0; c < columns; c++) s.list.push({ shaderLocation: location + c, offset: 16 * c, format: 'float32x4' });
          continue;
        }
        const own = a.isInterleavedBufferAttribute ? a.data : a, each = own.isInstancedBufferAttribute || own.isInstancedInterleavedBuffer ? 'instance' : 'vertex';
        const form = formOf(a.array, a.itemSize, a.normalized, a.data?.stride), entry = { a, form, location, each };
        if (a.isInterleavedBufferAttribute) {
          const wide = a.array.BYTES_PER_ELEMENT, step = own.stride * wide, offset = a.offset * wide;
          // Four numbers of 8 or 16 bits may be read where there are three, if there is room in the step.
          if (form.plain && form.Array === Uint32Array || form.format.includes('32') ? form.plain && step % 4 === 0 : step % 4 === 0 && offset % Math.min(4, form.step) === 0 && offset + form.step <= step) {
            put(own, step, each, follow(own, GPUBufferUsage.VERTEX)).list.push({ shaderLocation: location, offset, format: form.format });
          } else small.push(entry);
        } else (each === 'instance' ? perInstance : alone).push(entry);
      }
      const join = (list, each) => {
        const key = `${each}:${list.map(({ a }) => numberOf(a)).join()}`;
        let step = 0;
        const s = put(key, 0, each, (count) => together(list, each === 'instance' ? count : Infinity).buffer);
        for (const { form, location } of list) { s.list.push({ shaderLocation: location, offset: step, format: form.format }); step += form.step; }
        s.step = step;
      };
      const single = ({ a, form, location, each }) => {
        const same = form.plain || (!form.plain && form.Array === Float32Array && !(a.array instanceof Float32Array) && form.items === a.itemSize);
        if (!same) { join([{ a, form, location }], each); return; }
        put(a, form.step, each, follow(a, GPUBufferUsage.VERTEX, form.plain ? null : Float32Array)).list.push({ shaderLocation: location, offset: 0, format: form.format });
      };
      // Too many buffers: first the values per instance into one, as they change together, then the smallest per corner.
      let over = slots.size + alone.length + perInstance.length + small.length - SLOTS;
      if (over > 0 && perInstance.length > 1) { over -= perInstance.length - 1; join(perInstance.splice(0), 'instance'); }
      if (small.length) { over -= small.length - 1; }
      if (over > 0) {
        alone.sort((a, b) => b.form.step - a.form.step);
        small.push(...alone.filter((e) => packable(e.a)).slice(-(over + (small.length ? 0 : 1))));
        for (const e of small) { const i = alone.indexOf(e); if (i >= 0) alone.splice(i, 1); }
      }
      if (small.length) join(small, 'vertex');
      alone.forEach(single); perInstance.forEach(single);
      const all = [...slots.values()];
      return {
        key: all.map((s) => `${s.step}${s.each[0]}${s.list.map((l) => `${l.shaderLocation}/${l.offset}/${l.format}`).join('+')}`).join('|'),
        layout: all.map((s) => ({ arrayStride: s.step, stepMode: s.each, attributes: s.list })),
        buffers: all.map((s) => s.get),
        same() {
          const { attributes } = geometry;
          for (const [name, a] of used) if ((name === 'instanceMatrix' ? o.instanceMatrix : name === 'instanceColor' ? o.instanceColor : attributes[name]) !== a) return false;
          return true;
        },
      };
    },
    /** { buffer, format } */
    index(a) {
      const Kind = a.array instanceof Uint8Array ? Uint16Array : null;
      return { buffer: straight(a, GPUBufferUsage.INDEX, Kind).buffer, format: a.array instanceof Uint32Array ? 'uint32' : 'uint16' };
    },
    get bytes() { return bytes; }, get count() { return kept.size; },
    destroy() { for (const e of kept.values()) e.buffer.destroy(); kept.clear(); nothing.destroy(); },
  };
}
