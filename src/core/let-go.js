// Memory back at once. The browser counts large arrays that nobody needs any more only now and then: while the city is built they pile up, over 1 GB at the peak (#2003).
// Only for what the caller has made itself or was given to use up: whoever still has the array finds it empty.

/** A picture that never changes again: once the graphics card has it, only the card does. Our WebGPU renderer keeps it. */
export function onCardOnly(renderer, texture) {
  if (renderer.isWebGLRenderer) texture.onUpdate = () => { texture.onUpdate = null; texture.image.data = null; };
}

/** Frees typed arrays, and all the numbers of geometries. A part of a larger array stays, and so does everything in an older browser: it is collected later, as ever. */
export function letGo(...things) {
  for (const thing of things) {
    if (thing?.isBufferGeometry) letGo(...[thing.index, ...Object.values(thing.attributes)].map((a) => (a?.data ?? a)?.array));
    else if (thing?.byteLength && thing.byteLength === thing.buffer.byteLength) thing.buffer.transfer?.(0);
  }
}
