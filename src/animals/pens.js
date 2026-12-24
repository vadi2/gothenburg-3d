// The fences of the animal park in Slottsskogen: chain link on steel posts round the pens, wooden rails at the children's zoo.
// Pieces are one metre long along z and are stretched to the distance between two posts.
import { model, box, cyl } from '../features/street-models.js';

export const TALL = 2, LOW = 1.1; // m. Not in the survey: 2 m is usual for deer
const STEEL = '#8f9691', WOOD = '#8a7a64', MESH = 0.05, PATCH = 8 * MESH; // m

export const steelPost = (T) => model(T, [[cyl(T, 0.03, 0.03, TALL + 0.35, 7, 0, TALL / 2 - 0.12, 0), STEEL]]);
export const steelRail = (T) => model(T, [[cyl(T, 0.021, 0.021, 1, 6, 0, 0, 0).rotateX(Math.PI / 2).translate(0, TALL, 0), STEEL], [box(T, 0.006, 0.006, 1, 0, 0.06, 0), STEEL]]);
export const woodPost = (T) => model(T, [[cyl(T, 0.055, 0.06, LOW + 0.4, 7, 0, LOW / 2 - 0.15, 0), WOOD]]);
export const woodRail = (T) => model(T, [0.32, 0.66, 1].map((y) => [box(T, 0.035, 0.11, 1, 0.06, y, 0), WOOD]));
/** A leaf of tubes: frame and one brace. The net of the fence hangs in it. */
export const gateLeaf = (T) => model(T, [...[0.12, 1, TALL - 0.04].map((y) => [cyl(T, 0.024, 0.024, 1, 6, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y, 0), STEEL]), ...[-0.485, 0, 0.485].map((z) => [box(T, 0.045, TALL - 0.16, 0.018, 0, TALL / 2 + 0.04, z), STEEL])]);

/** One sheet of net; the picture holds eight meshes of 5 cm, `long` is the usual distance between two posts. */
export function net(T, long) {
  const g = new T.PlaneGeometry(1, TALL - 0.06).rotateY(Math.PI / 2).translate(0, TALL / 2 + 0.03, 0), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * long) / PATCH, (uv.getY(i) * TALL) / PATCH);
  return g;
}

/** Galvanised wire in diamonds. The finer copies for far away keep the share of wire, so that the net thins out to a veil. */
export function netPicture(T) {
  const N = 256, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = N;
  g.strokeStyle = '#a7ada9'; g.lineWidth = 2.6;
  for (let i = -8; i <= 16; i++) { const p = (i * N) / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p + N, N); g.moveTo(p, 0); g.lineTo(p - N, N); g.stroke(); }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
