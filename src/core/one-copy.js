// The shapes of the city in memory once. three.js keeps every array that it has given to the graphics card, though hardly anybody reads one again: over 1 GB after a
// few rides. Here the array goes as soon as the card has it. Whoever does ask for it (a click on a house, a test) gets it back from the card.
const LEAST = 16384; // bytes; fewer are not worth it

/** Both are for what never changes:
 *  keep(geometry): from their first upload on, only the graphics card has its numbers. Call it before it is drawn. Not for what is read while riding (userData.read): the
 *  page stops until the card has answered. Who writes through a subarray keeps the array itself too, else what they wrote is lost.
 *  again(geometry): somebody has read them and is done; without a geometry, everybody is, and whatever is asked for from now on stays. */
export function oneCopy(gl) {
  const known = new WeakSet(), held = new WeakSet(), left = new WeakSet(); // attributes; buffers with the only copy; those that three.js no longer wants
  let back = new Map(); // attribute whose array somebody has asked for -> its buffer
  const { deleteBuffer } = gl;
  // Told to forget a geometry, three.js deletes its buffers, also those that others share: it uploads these again. The only copy must outlive that.
  // If nobody asks for it, the browser deletes the buffer together with the attribute.
  gl.deleteBuffer = (buffer) => { left.add(buffer); if (!held.has(buffer)) deleteBuffer.call(gl, buffer); };

  function release(attribute, buffer) {
    if (attribute.version || !buffer || left.has(buffer)) return; // it does change, or is not on the card (any more)
    const { array } = attribute, Type = array.constructor, { length } = array;
    const own = new WeakRef(array); // still there if a feature has kept it, to change it later: then it must be this one
    const become = (value) => Object.defineProperty(attribute, 'array', { value, writable: true, enumerable: true, configurable: true });
    held.add(buffer);
    Object.defineProperty(attribute, 'array', {
      enumerable: true, configurable: true,
      set: become,
      get() {
        let array = own.deref(); // no function in here may use the array above: it would stay in memory
        if (!array) {
          if (gl.isContextLost()) throw new Error('one-copy.js: only the graphics card had these numbers, and it has lost them');
          array = new Type(length);
          gl.bindBuffer(gl.COPY_READ_BUFFER, buffer);
          gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, array);
          gl.bindBuffer(gl.COPY_READ_BUFFER, null);
        }
        become(array);
        held.delete(buffer);
        if (left.has(buffer)) deleteBuffer.call(gl, buffer); else back?.set(attribute, buffer);
        return array;
      },
    });
  }
  function watch(a, binding) {
    const own = a.data ?? a; // three.js uploads the common array of interleaved numbers
    if (known.has(own)) return; // first: below, its array would come back from the card
    if (a.isInstancedBufferAttribute || own.version || own.usage !== gl.STATIC_DRAW || Object.hasOwn(own, 'onUploadCallback')) return; // it changes, or somebody else waits for its upload
    if (own.array.byteLength < LEAST) return;
    known.add(own);
    own.onUpload(() => { delete own.onUploadCallback; release(own, gl.getParameter(binding)); });
  }
  return {
    keep({ attributes, index }) {
      for (const name in attributes) watch(attributes[name], gl.ARRAY_BUFFER_BINDING);
      if (index) watch(index, gl.ELEMENT_ARRAY_BUFFER_BINDING);
    },
    again(geometry) {
      if (!back) return;
      const these = geometry ? [geometry.index, ...Object.values(geometry.attributes)].map((a) => a?.data ?? a) : [...back.keys()];
      for (const a of these) {
        const buffer = back.get(a);
        if (buffer && back.delete(a)) release(a, buffer);
      }
      if (!geometry) back = null;
    },
  };
}
