// Map worker: owns the packed city, draws tiles and places names off the main thread.
import { createTileRenderer } from './tiles.js';
import { createLabeller } from './labels.js';

let city, render, layout;
const text = new OffscreenCanvas(1, 1).getContext('2d');
const widths = new Map();
function measure(s, font) {
  const key = font + s;
  let w = widths.get(key);
  if (w === undefined) { text.font = font; w = text.measureText(s).width; widths.set(key, w); }
  return w;
}

addEventListener('message', ({ data }) => {
  if (data.city) { render = createTileRenderer(data.city); city = data.city; return; }
  if (data.px) {
    layout ??= createLabeller(city, measure);
    postMessage({ key: data.key, labels: layout(data.px, data.mini) });
    return;
  }
  const canvas = new OffscreenCanvas(1, 1);
  render(canvas, data.scale, data.i, data.j, data.theme);
  const bitmap = canvas.transferToImageBitmap();
  postMessage({ key: data.key, bitmap }, [bitmap]);
});
