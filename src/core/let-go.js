// Memory back at once. The browser counts large arrays that nobody needs any more only now and then: while the city is built they pile up, over 1 GB at the peak (#2003).
// Only for what the caller has made itself or was given to use up: whoever still has the array finds it empty.

/** A picture that never changes again, and that nobody else draws from: once the graphics card has it, only the card does. Returns the texture, which still knows its size.
 *  Our WebGPU renderer does not say when it has a picture, so there it stays. */
export function onCardOnly(texture) {
  texture.onUpdate = () => {
    const { image } = texture, { width, height } = image;
    texture.onUpdate = null;
    texture.image = { width, height };
    letGo(image);
  };
  return texture;
}

/** Frees typed arrays, canvases, opened pictures, and all the numbers of geometries. A part of a larger array stays, and so does everything in an older browser: it is collected later, as ever. */
export function letGo(...things) {
  for (const thing of things) {
    if (thing?.isBufferGeometry) letGo(...[thing.index, ...Object.values(thing.attributes)].map((a) => (a?.data ?? a)?.array));
    else if (thing?.getContext) thing.width = thing.height = 0;
    else if (thing?.close) thing.close(); // an ImageBitmap
    else if (thing?.byteLength && thing.byteLength === thing.buffer.byteLength) thing.buffer.transfer?.(0);
  }
}
