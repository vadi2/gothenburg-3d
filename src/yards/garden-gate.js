// Trädgårdsföreningen's gate on Södra Vägen: four piers of orange-red brick with rough grey stone from 1882, a wide opening between the two taller ones and a narrow one on either side, iron gates, over
// them a wrought crown with gilded leaves and the park's name in gold, and the name once more in an arch of box letters from 1946. Read off two photos in the county's care programme for the park
// (2007, pages 86 and 87) and one of May 2023 (T46: docs/reference/moat-bridge-and-vasaplatsen.md); sizes measured against the people in them. It stands where the city's survey has the middle gate.
// Faces +z, the street, and stands on y = 0. cemetery-walls.js sets it down.
import { model, box, cyl } from '../features/street-models.js';

// open: m between the outer edges, less what the fences keep off; room: how much of a fence the gate takes the place of.
export const GARDEN_GATE = { x: 353.93, z: 438.05, rot: Math.atan2(-0.794, 0.608), build: gardenGate, open: 7.4, room: 4.2 };
const WIDE = 3, SIDE = 1.2;                    // m, the openings
// Of a pier, from the ground up: [m high, of stone?, m wider than the pier].
const TALL = { w: 0.85, rows: [[0.45, 1, 0.06], [0.75, 0, 0], [0.38, 1, 0.05], [0.5, 0, 0], [0.4, 1, 0.03], [0.1, 1, 0.12], [0.14, 1, 0.24], [0.16, 1, 0.1]] };
const LOW = { w: 0.55, rows: [[0.35, 1, 0.06], [0.8, 0, 0], [0.3, 1, 0.04], [0.12, 1, 0.16]] };
const LEAF = 2.6;                              // m high
const BRICK = '#a8573c', STONE = '#8f8c84', IRON = '#191b1b', GLOBE = '#f0eee6', GOLD = '#d3a13a', FACE = '#c9cbc4', SIDES = '#4d746c';

/** One pier; returns the height of its top. `buttress`: the side on which a lower one leans against it. */
function post(T, brick, stone, x, { w, rows }, buttress = 0) {
  let y = 0;
  rows.forEach(([h, grey, more], i) => {
    const deep = i ? 0 : 0.4, add = (wide, thick, dx) => (grey ? stone : brick).push([box(T, wide, h + deep, thick, x + dx, y + (h - deep) / 2, 0), grey ? STONE : BRICK]);
    add(w + more, w + more, 0);
    if (buttress && i < 4) add(0.32 + (i === 3 ? 0.1 : more), w * 0.68, buttress * (w / 2 + 0.15));
    y += h;
  });
  return y;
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
    const inner = s * (WIDE + TALL.w) / 2, outer = s * (WIDE / 2 + TALL.w + SIDE + LOW.w / 2);
    const top = post(T, brick, stone, inner, TALL, s), low = post(T, brick, stone, outer, LOW);
    solid.push([inner + s * 0.15, 0, TALL.w + 0.3, TALL.w / 2], [outer, 0, LOW.w, LOW.w / 2]);
    iron.push([cyl(T, 0.04, 0.07, 0.2, 8, outer, low + 0.1, 0), IRON], [new T.SphereGeometry(0.18, 12, 8).translate(outer, low + 0.36, 0), GLOBE]);
    // What holds the letters: a broad flat bar behind the pier, that bends inwards on its way up.
    const [hx, hy] = on(0.5 + s * 0.3);
    rod(T, iron, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [(1 - t ** 2) * s * (WIDE / 2 + TALL.w + 0.02) + t ** 2 * hx, 1.7 + (hy - 1.72) * t]; }), 0.13, IRON, -0.62, 0.07);
    for (const y of [1.85, 2.4]) iron.push([box(T, 0.12, 0.1, 0.3, inner + s * 0.36, y, -0.5), IRON]);
    rod(T, iron, [[hx, hy - 0.03], [hx, hy + 0.12]], 0.13, IRON, -0.38, 0.55);
    // All wings stand open, turned inwards: the wide ones against the tall posts, the narrow ones against the low.
    for (const [w, high, x] of [[WIDE / 2 - 0.03, LEAF, s * (WIDE / 2 - 0.05)], [SIDE - 0.35, 2, s * (WIDE / 2 + TALL.w + SIDE - 0.05)]]) for (const [g, c] of leaf(T, w, high)) iron.push([g.rotateY(Math.PI / 2).translate(x, 0, -0.1), c]);
    solid.push([s * (WIDE / 2 - 0.05), -0.1 - (WIDE / 2 - 0.03) / 2, WIDE / 2, 0.05, Math.PI / 2], [s * (WIDE / 2 + TALL.w + SIDE - 0.05), -0.1 - (SIDE - 0.35) / 2, SIDE - 0.35, 0.05, Math.PI / 2]);
    if (s > 0) crown(T, iron, top);
  }
  for (let i = 0; i < 12; i++) iron.push([arc(T, 0.06, i / 12, (i + 1) / 12), IRON]);
  return { stone: model(T, stone), brick: model(T, brick), iron: model(T, iron), sign: letters(T), solid };
}

const SPAN = 6.6, RISE = 1.05, UNDER = 3.75, HIGH = 0.6, THICK = 0.13; // m, the arch: how wide, how much higher in the middle, height of its ends, of a letter, how deep a letter is
const RADIUS = (SPAN ** 2 / 4 + RISE ** 2) / (2 * RISE), HALF = Math.asin(SPAN / 2 / RADIUS);
const on = (t) => { const a = (2 * t - 1) * HALF; return [RADIUS * Math.sin(a), UNDER + RISE - RADIUS * (1 - Math.cos(a)), a]; };

/** A piece of the tube below the letters, from t0 to t1 along the arch. */
function arc(T, wide, t0, t1) {
  const [x0, y0] = on(t0), [x1, y1] = on(t1);
  return new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + 0.02, wide, wide).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2 - 0.02, -THICK - 0.03);
}

/** A bar bent along `points` [x, y], `wide` in the picture and `deep` across it, at z. */
function rod(T, parts, points, wide, colour, z = 0, deep = wide) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    parts.push([box(T, Math.hypot(bx - ax, by - ay) + wide * 0.4, wide, deep, 0, 0, 0).rotateZ(Math.atan2(by - ay, bx - ax)).translate((ax + bx) / 2, (ay + by) / 2, z), colour]);
  }
}

const NAME = 0.3; // m, how high the golden name is
/** The wrought crown over the open gates: two bars with the golden name between them, over it scrolls, gilded leaves, four hanging bells, and a spike in the middle. */
function crown(T, parts, top) {
  const low = top - NAME - 0.22, y = top + 0.06;
  for (const h of [low, y]) parts.push([box(T, WIDE + 0.1, 0.05, 0.05, 0, h, 0), IRON]);
  for (let i = 0; i < 9; i++) parts.push([new T.OctahedronGeometry(0.035).translate((i / 8 - 0.5) * (WIDE - 0.2), low, 0.035), GOLD]);
  parts.push([cyl(T, 0.02, 0.05, 1.45, 6, 0, y + 0.72, 0), IRON]);
  for (const h of [0.12, 0.75, 1.47]) parts.push([new T.IcosahedronGeometry(0.075).scale(1, 1, 0.5).translate(0, y + h, 0.03), GOLD]);
  for (const s of [-1, 1]) {
    /** A stem from (x0, y0) that rolls up round (x, y): r at first, `turns` times, one way or the other. */
    const scroll = (x0, y0, x, up, r, turns, way) => {
      const from = Math.atan2(y0 - up, x0 - x), roll = Array.from({ length: 25 }, (_, i) => { const t = i / 24, a = from + way * turns * t * 6.28, k = r * (1 - 0.82 * t); return [s * (x + k * Math.cos(a)), y + up + k * Math.sin(a)]; });
      rod(T, parts, [[s * x0, y + y0], ...roll], 0.018, IRON);
    };
    scroll(0.05, 0.25, 0.42, 0.72, 0.36, 1.5, -1); scroll(0.05, 0.5, 0.22, 1.12, 0.17, 1.4, -1);
    scroll(0.45, 0.02, 0.9, 0.52, 0.32, 1.6, -1); scroll(0.7, 0.02, 0.5, 0.22, 0.17, 1.4, 1);
    scroll(1.05, 0.02, 1.36, 0.36, 0.21, 1.6, -1); scroll(1.3, 0.02, 1.12, 0.13, 0.1, 1.2, 1); scroll(0.72, 0.8, 0.86, 0.98, 0.12, 1.3, -1);
    for (const [x, h, turn] of [[0.3, 0.42, 0.9], [0.62, 0.98, -0.5], [0.66, 0.4, 0.6], [1.12, 0.78, -0.7], [1.2, 0.2, 0.4], [0.16, 0.86, 1.2]]) parts.push([new T.OctahedronGeometry(1).scale(0.1, 0.028, 0.012).rotateZ(s * turn).translate(s * x, y + h, 0.02), GOLD]);
    for (const x of [0.3, 1.05]) { // the bells, each on a hook
      rod(T, parts, [[s * x, y], [s * x, y + 0.24], [s * (x + 0.05), y + 0.31], [s * (x + 0.11), y + 0.29], [s * (x + 0.13), y + 0.2]], 0.018, IRON, 0.1);
      parts.push([cyl(T, 0.025, 0.075, 0.15, 8, s * (x + 0.13), y + 0.13, 0.1), IRON]);
    }
  }
}

/** The name of the park, twice: in the arch as boxes, pale in front, green-grey at the sides, and in gold in the crown. From inside it is seen from behind, as in life. */
function letters(T) {
  const text = 'TRÄDGÅRDSFÖRENINGEN', c = document.createElement('canvas'), g = c.getContext('2d'), k = 150; // k: pixels a metre
  const W = SPAN + 1, H = RISE + HIGH + 0.6, GOLDEN = NAME + 0.12;
  c.width = Math.round(W * k); c.height = Math.round((2 * H + GOLDEN) * k); // from the top: the fronts, the same as they are from the side, the golden name
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.font = `900 ${Math.round((HIGH * k) / 0.72)}px Arial, "Liberation Sans", Arimo, sans-serif`;
  const slot = (SPAN * 1.03 * k) / text.length;
  for (const row of [0, 1]) for (let i = 0; i < text.length; i++) {
    const [x, y, a] = on((i + 0.5) / text.length), wide = g.measureText(text[i]).width, narrow = text[i] === 'I' ? 0.75 : (slot * 0.97) / wide;
    g.save(); g.translate((x + W / 2) * k, (H * (row + 1) - (y - UNDER + 0.1)) * k); g.rotate(a); g.scale(narrow, 1);
    g.fillStyle = row ? SIDES : FACE; g.fillText(text[i], 0, 0);
    if (!row) { // the dark edge of the front
      g.save(); g.globalCompositeOperation = 'source-atop';
      g.strokeStyle = '#6d827b'; g.lineWidth = 4; g.strokeText(text[i], 0, 0);
      g.restore();
    }
    g.restore();
  }
  g.fillStyle = GOLD; g.font = `700 ${Math.round((NAME * 0.8 * k) / 0.7)}px Georgia, "Liberation Serif", Tinos, serif`;
  g.fillText(text, c.width / 2, c.height - 0.05 * k, (WIDE - 0.3) * k);
  const map = new T.CanvasTexture(c), all = 2 * H + GOLDEN, at = [], uv = [], normal = [], index = [];
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  /** A sheet over the whole sign at z, its foot at y, showing the canvas from v0 to v1 (m from its bottom). */
  const lay = (y, z, v0, v1) => {
    const n = at.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { at.push((u - 0.5) * W, y + v * (v1 - v0), z); uv.push(u, (v0 + v * (v1 - v0)) / all); normal.push(0, 0, 1); }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (let i = 0; i <= 8; i++) lay(UNDER - 0.1, -THICK * (1 - i / 9), GOLDEN, GOLDEN + H); // a letter is a pile of nine sheets, and its front
  lay(UNDER - 0.1, 0, GOLDEN + H, GOLDEN + 2 * H);
  lay(TALL.rows.reduce((sum, [h]) => sum + h, 0) - NAME - 0.2, 0.02, 0, GOLDEN);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(at, 3)); geometry.setAttribute('normal', new T.Float32BufferAttribute(normal, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ map, alphaTest: 0.4, side: T.DoubleSide }));
  mesh.name = 'garden-gate-name';
  return mesh;
}
