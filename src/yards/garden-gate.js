// Trädgårdsföreningen's gate on Södra Vägen (T42): four posts of red brick with bands of limestone from 1882, a wide opening between the two taller ones and a narrow one on either side,
// iron gates, and the park's name in an arch above, from 1946. Read off two photos in the county's care programme for the park (2007, pages 86 and 87); sizes measured
// against the people in them. It stands where the city's survey has the middle gate. Faces +z, the street, and stands on y = 0. cemetery-walls.js sets it down.
import { model, box, cyl } from '../features/street-models.js';

// open: m between the outer edges, less what the fences keep off; room: how much of a fence the gate takes the place of.
export const GARDEN_GATE = { x: 353.93, z: 438.05, rot: Math.atan2(-0.794, 0.608), build: gardenGate, open: 7.4, room: 4.2 };
const WIDE = 3, SIDE = 1.2;                    // m, the openings
const TALL = [0.85, 0.45, 6, 0.27], LOW = [0.55, 0.35, 5, 0.25]; // of a post: m wide, m of its foot, courses of brick, m each
const BAND = 0.14;                             // m of limestone between them
const LEAF = 2.6;                              // m high
const BRICK = '#8f4a36', LIME = '#b9b1a0', FOOT = '#8d8a82', IRON = '#191b1b', GLOBE = '#f0eee6', LETTERS = '#c9cbc8';

/** One post; returns the height of its top. */
function post(T, brick, stone, x, [w, foot, courses, h], buttress = 0) {
  let y = foot;
  stone.push([box(T, w + 0.06, foot + 0.4, w + 0.06, x, (foot - 0.4) / 2, 0), FOOT]);
  if (buttress) stone.push([box(T, 0.34, foot + 0.4, w * 0.7, x + buttress * (w / 2 + 0.16), (foot - 0.4) / 2, 0), FOOT]);
  for (let i = 0; i < courses; i++) {
    const beside = buttress && i < courses - 2;
    brick.push([box(T, w, h, w, x, y + h / 2, 0), BRICK]);
    if (beside) brick.push([box(T, 0.3, h, w * 0.66, x + buttress * (w / 2 + 0.15), y + h / 2, 0), BRICK]);
    y += h;
    if (i === courses - 1) break;
    stone.push([box(T, w + 0.02, BAND, w + 0.02, x, y + BAND / 2, 0), LIME]);
    if (beside) stone.push([box(T, 0.32, BAND, w * 0.68, x + buttress * (w / 2 + 0.15), y + BAND / 2, 0), LIME]);
    y += BAND;
  }
  stone.push([box(T, w + 0.1, 0.1, w + 0.1, x, y + 0.05, 0), LIME], [box(T, w + 0.22, 0.12, w + 0.22, x, y + 0.16, 0), LIME]);
  return y + 0.22;
}

/** A wing of the gate, its hinge at x = 0. */
export function leaf(T, w, high) {
  const parts = [], bars = Math.round(w / 0.13);
  for (const y of [0.1, 0.24, high * 0.45, high - 0.24, high - 0.06]) parts.push([box(T, w, 0.035, 0.025, w / 2, y, 0), IRON]);
  for (let i = 0; i <= bars; i++) { const edge = i === 0 || i === bars; parts.push([box(T, edge ? 0.045 : 0.02, high - 0.08, edge ? 0.045 : 0.02, (w * i) / bars, high / 2 + 0.04, 0), IRON]); }
  return parts;
}

/** Returns { stone, brick, iron: geometries, sign: a mesh, solid: [x, z, length along x, radius, turned by] }. */
export function gardenGate(T) {
  const stone = [], brick = [], iron = [], solid = [];
  for (const s of [-1, 1]) {
    const inner = s * (WIDE + TALL[0]) / 2, outer = s * (WIDE / 2 + TALL[0] + SIDE + LOW[0] / 2);
    const top = post(T, brick, stone, inner, TALL, s), low = post(T, brick, stone, outer, LOW);
    solid.push([inner + s * 0.15, 0, TALL[0] + 0.3, TALL[0] / 2], [outer, 0, LOW[0], LOW[0] / 2]);
    iron.push([cyl(T, 0.04, 0.07, 0.2, 8, outer, low + 0.1, 0), IRON], [new T.SphereGeometry(0.18, 12, 8).translate(outer, low + 0.36, 0), GLOBE]);
    iron.push([box(T, 0.06, 1.5, 0.06, inner, top + 0.75, 0), IRON]); // holds the letters
    // All wings stand open, turned inwards: the wide ones against the tall posts, the narrow ones against the low.
    for (const [w, high, x] of [[WIDE / 2 - 0.03, LEAF, s * (WIDE / 2 - 0.05)], [SIDE - 0.35, 2, s * (WIDE / 2 + TALL[0] + SIDE - 0.05)]]) for (const [g, c] of leaf(T, w, high)) iron.push([g.rotateY(Math.PI / 2).translate(x, 0, -0.1), c]);
    solid.push([s * (WIDE / 2 - 0.05), -0.1 - (WIDE / 2 - 0.03) / 2, WIDE / 2, 0.05, Math.PI / 2], [s * (WIDE / 2 + TALL[0] + SIDE - 0.05), -0.1 - (SIDE - 0.35) / 2, SIDE - 0.35, 0.05, Math.PI / 2]);
    if (s > 0) for (const y of [top - 0.35, top - 0.05]) iron.push([box(T, WIDE, 0.05, 0.05, 0, y, 0), IRON]);
  }
  for (let i = 0; i < 12; i++) iron.push([arc(T, 0.05, i / 12, (i + 1) / 12), IRON]);
  return { stone: model(T, stone), brick: model(T, brick), iron: model(T, iron), sign: letters(T), solid };
}

const SPAN = 6.6, RISE = 1.05, UNDER = 3.75, HIGH = 0.52; // m, the arch: how wide, how much higher in the middle, height of its ends, of a letter
const RADIUS = (SPAN ** 2 / 4 + RISE ** 2) / (2 * RISE), HALF = Math.asin(SPAN / 2 / RADIUS);
const on = (t) => { const a = (2 * t - 1) * HALF; return [RADIUS * Math.sin(a), UNDER + RISE - RADIUS * (1 - Math.cos(a)), a]; };

/** A piece of the tube below the letters, from t0 to t1 along the arch. */
function arc(T, wide, t0, t1) {
  const [x0, y0] = on(t0), [x1, y1] = on(t1);
  return new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + 0.02, wide, wide).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
}

/** The name of the park. From inside it is seen from behind, as in life. */
function letters(T) {
  const text = 'TRÄDGÅRDSFÖRENINGEN', c = document.createElement('canvas'), g = c.getContext('2d'), k = 150, W = SPAN + 1, H = RISE + HIGH + 0.5; // k: pixels a metre
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  g.fillStyle = LETTERS; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `700 ${Math.round((HIGH * k) / 0.72)}px Arial, "Liberation Sans", Arimo, sans-serif`;
  for (let i = 0; i < text.length; i++) {
    const [x, y, a] = on((i + 0.5) / text.length);
    g.save(); g.translate((x + W / 2) * k, c.height - (y - UNDER + 0.15) * k); g.rotate(a); g.fillText(text[i], 0, 0, 0.33 * k); g.restore();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(W, H).translate(0, UNDER - 0.1 + H / 2, 0), new T.MeshLambertMaterial({ map, alphaTest: 0.4, side: T.DoubleSide }));
  mesh.name = 'garden-gate-name';
  return mesh;
}
