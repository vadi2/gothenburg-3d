import { letGo } from './let-go.js';

// A drawing of several megapixels takes 40 ms and more to reach the graphics card, all in one frame. In strips it is spread over many.
const STRIP = 512 * 1024; // pixels at a time

/** Yields after each strip. Returns a texture that is on the card when the last one is; `settings` as for any texture. The canvas is used up: nobody else may draw from it. */
export function* uploadCanvas(THREE, renderer, canvas, settings = {}) {
  const { width, height } = canvas;
  const texture = Object.assign(new THREE.Texture({ width, height }), settings);
  texture.source.dataReady = false; // only sets the room aside
  texture.mipmapsAutoUpdate = false;
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  const strip = document.createElement('canvas'), rows = Math.max(1, Math.floor(STRIP / width)), at = new THREE.Vector2();
  strip.width = width;
  for (let y = 0; y < height; y += rows) {
    yield;
    const h = strip.height = Math.min(rows, height - y); // also clears it
    strip.getContext('2d').drawImage(canvas, 0, y, width, h, 0, 0, width, h);
    texture.mipmapsAutoUpdate = y + rows >= height; // the smaller copies, once all is there
    renderer.copyTextureToTexture(new THREE.Texture(strip), texture, null, at.set(0, texture.flipY ? height - y - h : y));
  }
  letGo(strip);
  if (renderer.isWebGLRenderer) letGo(canvas);
  else { texture.image = canvas; texture.source.dataReady = true; } // our WebGPU renderer may send it again
  return texture;
}
