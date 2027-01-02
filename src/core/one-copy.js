// The shapes of the city in memory once. three.js keeps every array that it has given to the graphics card, though hardly anybody reads one again: over 1 GB after a
// few rides. Here the array goes as soon as the card has it. Whoever does ask for it (a click on a house, a test) gets it back from the card.
// Until then it waits folded (folded.js), as most of the city is not drawn in one ride.
import { fold } from './folded.js';
import { signOf } from './stock.js';

const LEAST = 16384; // bytes; fewer are not worth it
const TIMES = 2;     // that an array is folded at most: who asks again and again shall have it

/** Both are for what never changes:
 *  keep(geometry, folds): from their first upload on, only the graphics card has its numbers. Call it before it is drawn. folds = false: it does not wait folded. Not for what is read while riding (userData.read): the
 *  page stops until the card has answered. Who writes through a subarray keeps the array itself too, else what they wrote is lost.
 *  keep(geometry, folds, true): and nobody else has its arrays. Their memory is given back at once: hundreds of MB that wait for the browser to clear up make it stop the ride more often.
 *  again(geometry): somebody has read them and is done; without a geometry, everybody is, and whatever is asked for from now on stays.
 *  unfold(geometry): it will be drawn soon, so what is folded of it is made now, not in the frame that shows it.
 *  forget(geometry): nobody needs its numbers again. Before its dispose(), which then empties the card at once; without it that waits until the browser clears up.
 *  foldNext(): folds one array of those that still wait, or says false: none is left. Behind the loading screen of the start, when most of them have been read for the last time.
 *  sign(attribute): { number, bytes } of its array as it was before it went to the card or was folded; null if it changes, or nobody knows. Only if oneCopy() was told to.
 *  enough(): the start is over, nothing is folded any more. */
export function oneCopy(gl, signing = false) {
  const known = new WeakSet(), held = new WeakSet(), left = new WeakSet(); // attributes; buffers with the only copy; those that three.js no longer wants
  const only = new WeakMap(); // attribute whose numbers only the card has -> its buffer
  const waiting = new Map(); // attribute that is not on the card yet -> [its name, numbers a corner, how often it may still be folded]
  const folded = new WeakSet(), alone = new WeakSet(); // attributes; those whose array nobody else has
  const signs = new WeakMap(); // attribute -> { number, bytes }, see sign()
  let folding = true;
  let back = new Map(); // attribute whose array somebody has asked for -> its buffer
  const { deleteBuffer } = gl;
  // Told to forget a geometry, three.js deletes its buffers, also those that others share: it uploads these again. The only copy must outlive that.
  // If nobody asks for it, the browser deletes the buffer together with the attribute.
  gl.deleteBuffer = (buffer) => { left.add(buffer); if (!held.has(buffer)) deleteBuffer.call(gl, buffer); };

  const become = (attribute, value) => Object.defineProperty(attribute, 'array', { value, writable: true, enumerable: true, configurable: true });
  /** get() makes the array when somebody asks for it. */
  const onDemand = (attribute, get) => Object.defineProperty(attribute, 'array', { enumerable: true, configurable: true, set: (value) => become(attribute, value), get });

  function sign(attribute) {
    if (!signing || attribute.version) return null;
    if (!signs.has(attribute) && !Object.getOwnPropertyDescriptor(attribute, 'array')?.get && attribute.array) signs.set(attribute, { number: signOf(attribute.array), bytes: attribute.array.byteLength });
    return signs.get(attribute) ?? null;
  }
  function release(attribute, buffer) {
    waiting.delete(attribute);
    if (attribute.version || !buffer || left.has(buffer)) return; // it does change, or is not on the card (any more)
    sign(attribute);
    const { array } = attribute, Type = array.constructor, { length } = array;
    const own = new WeakRef(array); // still there if a feature has kept it, to change it later: then it must be this one
    held.add(buffer); only.set(attribute, buffer);
    if (alone.delete(attribute) && array.byteLength === array.buffer.byteLength) array.buffer.transfer?.(0); // `own` is empty now, see below
    onDemand(attribute, () => {
      let array = own.deref(); // no function in here may use the array above: it would stay in memory
      if (!array?.length) {
        if (gl.isContextLost()) throw new Error('one-copy.js: only the graphics card had these numbers, and it has lost them');
        array = new Type(length);
        gl.bindBuffer(gl.COPY_READ_BUFFER, buffer);
        gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, array);
        gl.bindBuffer(gl.COPY_READ_BUFFER, null);
      }
      become(attribute, array);
      held.delete(buffer); only.delete(attribute);
      if (left.has(buffer)) deleteBuffer.call(gl, buffer); else back?.set(attribute, buffer);
      return array;
    });
  }
  function enough() { folding = false; waiting.clear(); }
  function foldNext() {
    const [next] = waiting;
    if (!next) return false;
    const [attribute, [name, stride, times]] = next;
    waiting.delete(attribute);
    if (attribute.version || Object.getOwnPropertyDescriptor(attribute, 'array')?.get) return true; // it changes, or takes no memory until somebody asks (joinWhenRead in tile-split.js)
    sign(attribute);
    const unfold = fold(name, attribute.array, stride), own = new WeakRef(attribute.array); // as in release()
    if (!unfold) return true;
    folded.add(attribute);
    onDemand(attribute, () => {
      const array = own.deref() ?? unfold();
      folded.delete(attribute);
      become(attribute, array);
      if (folding && times > 1) waiting.set(attribute, [name, stride, times - 1]); // read once more while loading
      return array;
    });
    return true;
  }
  function watch(name, a, binding, folds, single) {
    const own = a.data ?? a; // three.js uploads the common array of interleaved numbers
    if (known.has(own)) return; // first: below, its array would come back from the card
    if (a.isInstancedBufferAttribute || own.version || own.usage !== gl.STATIC_DRAW || Object.hasOwn(own, 'onUploadCallback')) return; // it changes, or somebody else waits for its upload
    if (own.array.byteLength < LEAST) return;
    known.add(own);
    if (single) alone.add(own);
    if (folding && folds) waiting.set(own, [name, own.stride ?? own.itemSize, TIMES]);
    own.onUpload(() => { delete own.onUploadCallback; release(own, gl.getParameter(binding)); });
  }
  return {
    keep({ attributes, index }, folds = true, single = false) {
      for (const name in attributes) watch(name, attributes[name], gl.ARRAY_BUFFER_BINDING, folds, single);
      if (index) watch('index', index, gl.ELEMENT_ARRAY_BUFFER_BINDING, folds, single);
    },
    again(geometry) {
      if (!back) return;
      const these = geometry ? [geometry.index, ...Object.values(geometry.attributes)].map((a) => a?.data ?? a) : [...back.keys()];
      for (const a of these) {
        const buffer = back.get(a);
        if (buffer && back.delete(a)) release(a, buffer);
      }
      if (!geometry) { back = null; enough(); }
    },
    enough,
    unfold({ attributes, index }) {
      for (const a of [index, ...Object.values(attributes)]) {
        const own = a?.data ?? a;
        if (!folded.has(own)) continue;
        void own.array;
        waiting.delete(own); // and it stays so, also while the rest is still being folded
      }
    },
    forget({ attributes, index }) {
      for (const a of [index, ...Object.values(attributes)]) {
        const own = a?.data ?? a;
        waiting.delete(own); held.delete(only.get(own));
      }
    },
    foldNext,
    sign,
  };
}
