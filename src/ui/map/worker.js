// Map worker: owns the packed city and draws tiles off the main thread.
import { createTileRenderer } from './tiles.js';

let render;
addEventListener('message', ({ data }) => {
  if (data.city) { render = createTileRenderer(data.city); return; }
  const canvas = new OffscreenCanvas(1, 1);
  render(canvas, data.scale, data.i, data.j);
  const bitmap = canvas.transferToImageBitmap();
  postMessage({ key: data.key, bitmap }, [bitmap]);
});
