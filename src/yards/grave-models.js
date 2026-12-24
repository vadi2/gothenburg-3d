// What stands on a grave: six kinds of stone, the writing on them, the frame round it, a small bed with flowers, a lantern. Metres, front towards +z, foot at y = 0.
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const paint = (T, g, colour) => {
  const n = g.index ? g.toNonIndexed() : g, c = new T.Color(colour), list = new Float32Array(n.attributes.position.count * 3);
  for (let i = 0; i < list.length; i += 3) list.set([c.r, c.g, c.b], i);
  n.setAttribute('color', new T.BufferAttribute(list, 3));
  for (const name in n.attributes) if (!['position', 'normal', 'color'].includes(name)) n.deleteAttribute(name);
  return n;
};
const model = (T, parts) => mergeGeometries(parts.map(([g, c]) => paint(T, g, c)));
const box = (T, w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const grey = (T, k) => new T.Color(k, k, k);

/** A slab with this outline standing on its foot, its edges ground off a little. */
function slab(T, outline, deep) {
  const e = 0.012, g = new T.ExtrudeGeometry(new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y))), { depth: deep - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 1, curveSegments: 1 });
  return g.translate(0, 0, e - deep / 2);
}
const arc = (w, from, rise, many = 8) => Array.from({ length: many + 1 }, (_, i) => { const a = (i / many) * Math.PI; return [(w / 2) * Math.cos(a), from + rise * Math.sin(a)]; });

/** size: the plain box that stands for it from afar, [w, h, d]; face: the middle of the writing, [y, z, lean], and how wide it is. */
export const STONES = {
  low: { size: [0.74, 0.56, 0.15], face: [0.34, 0.076, 0, 0.5], make: (T) => model(T, [[box(T, 0.86, 0.14, 0.27, 0, 0.02, 0), grey(T, 0.72)], [slab(T, [[-0.36, 0.08], [0.36, 0.08], ...arc(0.72, 0.5, 0.06, 6)], 0.15), grey(T, 1)]]) },
  arch: { size: [0.56, 1, 0.16], face: [0.62, 0.081, 0, 0.38], make: (T) => model(T, [[box(T, 0.72, 0.24, 0.32, 0, 0.07, 0), grey(T, 0.8)], [slab(T, [[-0.28, 0.18], [0.28, 0.18], ...arc(0.56, 0.78, 0.25)], 0.16), grey(T, 1)]]) },
  slab: { size: [0.6, 0.17, 0.42], face: [0.165, 0.02, -1.2, 0.42], make: (T) => model(T, [[box(T, 0.6, 0.11, 0.44, 0, 0, 0).rotateX(0.37).translate(0, 0.1, 0), grey(T, 1)]]) },
  rough: { size: [0.8, 0.54, 0.32], face: [0.31, 0.153, 0, 0.44], make: (T) => { // a boulder with one face cut flat
    const ball = new T.IcosahedronGeometry(1, 3);
    for (const name of ['uv', 'normal']) ball.deleteAttribute(name);
    const g = mergeVertices(ball), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.09 * Math.sin(5 * x + 2 * y) + 0.07 * Math.sin(4 * y - 3 * z + 1);
      p.setXYZ(i, 0.46 * Math.sign(x) * Math.abs(x) ** 0.8 * k, Math.max(-0.03, 0.2 + 0.36 * Math.sign(y) * Math.abs(y) ** 0.8 * k), Math.min(0.15, 0.25 * z * k));
    }
    g.computeVertexNormals();
    return model(T, [[g, grey(T, 1)]]);
  } },
  tall: { size: [0.44, 1.75, 0.44], face: [0.72, 0.245, 0, 0.3], make: (T) => model(T, [[box(T, 0.78, 0.26, 0.78, 0, 0.08, 0), grey(T, 0.75)], [box(T, 0.6, 0.18, 0.6, 0, 0.29, 0), grey(T, 0.9)], [new T.CylinderGeometry(0.22, 0.33, 1.3, 4, 1).rotateY(Math.PI / 4).toNonIndexed().translate(0, 1.02, 0), grey(T, 1)], [new T.ConeGeometry(0.22, 0.17, 4).rotateY(Math.PI / 4).toNonIndexed().translate(0, 1.755, 0), grey(T, 1)]]) },
  cross: { size: [0.3, 1.1, 0.16], face: [0.25, 0.172, 0, 0.3], make: (T) => model(T, [[box(T, 0.56, 0.36, 0.34, 0, 0.13, 0), grey(T, 0.82)], [slab(T, [[-0.075, 0.3], [0.075, 0.3], [0.065, 0.82], [0.27, 0.81], [0.27, 0.95], [0.065, 0.94], [0.07, 1.16], [-0.07, 1.16], [-0.065, 0.94], [-0.27, 0.95], [-0.27, 0.81], [-0.065, 0.82]], 0.14), grey(T, 1)]]) },
};

/** The frame round a grave, 1 m wide and 1 m long, with its stone at the back: a kerb of granite and gravel inside. */
export function frame(T) {
  const k = 0.06, high = 0.1, parts = [];
  for (const x of [-0.5 + k / 2, 0.5 - k / 2]) parts.push([box(T, k, high, 1, x, high / 2 - 0.02, 0.5), grey(T, 0.62)]);
  for (const z of [k / 2, 1 - k / 2]) parts.push([box(T, 1 - 2 * k, high, k, 0, high / 2 - 0.02, z), grey(T, 0.62)]);
  parts.push([new T.PlaneGeometry(1 - 2 * k, 1 - 2 * k).rotateX(-Math.PI / 2).translate(0, high * 0.4, 0.5), grey(T, 1)]);
  return model(T, parts);
}

/** The same from further off: flat, a rim and what is inside. plain: one square only. */
export function frameAfar(T, plain) {
  const flat = (w, l, x, z) => new T.PlaneGeometry(w, l).rotateX(-Math.PI / 2).translate(x, 0.06, z), k = 0.08;
  if (plain) return model(T, [[flat(1, 1, 0, 0.5), grey(T, 0.93)]]);
  return model(T, [[flat(k, 1, k / 2 - 0.5, 0.5), grey(T, 0.62)], [flat(k, 1, 0.5 - k / 2, 0.5), grey(T, 0.62)], [flat(1 - 2 * k, k, 0, k / 2), grey(T, 0.62)], [flat(1 - 2 * k, k, 0, 1 - k / 2), grey(T, 0.62)], [flat(1 - 2 * k, 1 - 2 * k, 0, 0.5), grey(T, 1)]]);
}

/** A name and two dates, as marks too small to read: 1 m wide, in the plane z = 0. */
export function writing(T) {
  const pos = [], put = (x, y, w, h) => { for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) pos.push(x + i * w, y + j * h - 0.05, 0); };
  let seed = 3;
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [y, h, half] of [[0.14, 0.12, 0.46], [-0.06, 0.09, 0.32], [-0.21, 0.09, 0.32]]) for (let x = -half; x < half;) {
    const w = h * (0.45 + 0.3 * luck());
    if (luck() < 0.13) { x += w; continue; } // between two words
    put(x, y, w * 0.24, h);
    if (luck() < 0.6) put(x, y + h * (luck() < 0.5 ? 0.78 : 0.4), w * 0.8, h * 0.2);
    if (luck() < 0.6) put(x + w * 0.56, y, w * 0.24, h * (0.6 + 0.4 * luck()));
    x += w * 1.15;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 2)), 3));
  return g;
}

/** Leaves all round a point, or petals. */
function rosette(T, parts, x, y, z, r, many, rise, turn, colour) {
  const pos = [], nor = [];
  for (let i = 0; i < many; i++) {
    const a = turn + (6.283 * i) / many, c = Math.cos(a), s = Math.sin(a), l = r * (0.8 + 0.4 * Math.abs(Math.sin(i * 7.1 + turn))), at = (m, side) => [x + c * m - s * side, y + rise * m, z + s * m + c * side];
    const A = at(0, 0), B = at(l * 0.6, l * 0.3), C = at(l, 0), D = at(l * 0.6, -l * 0.3);
    pos.push(...A, ...B, ...C, ...A, ...C, ...D);
    for (let k = 0; k < 6; k++) nor.push(0.4 * c, 0.9, 0.4 * s);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  parts.push([g, colour]);
}
const SPOTS = Array.from({ length: 9 }, (_, i) => [((i % 3) - 1) * 0.16 + 0.03 * Math.sin(i * 5), ((i / 3 | 0) - 1) * 0.09 + 0.02 * Math.sin(i * 3)]);

/** The bed in front of a stone: earth and green. Its flowers are a shape of their own, as they come in several colours. */
export function bed(T) {
  const parts = [[box(T, 0.56, 0.07, 0.34, 0, 0, 0), '#3b2c20']];
  SPOTS.forEach(([x, z], i) => rosette(T, parts, x, 0.045, z, 0.09, 6, 0.7, i, ['#3f6129', '#4d7232', '#37562a'][i % 3]));
  return model(T, parts);
}
export function flowers(T) {
  const parts = [];
  SPOTS.forEach(([x, z], i) => { for (const o of [-1, 1]) rosette(T, parts, x + 0.03 * o, 0.125 + 0.02 * Math.sin(i * 4 + o), z + 0.02 * Math.sin(i + o), 0.032, 5, 0.25, i + o, i % 4 ? '#ffffff' : '#d8d8d8'); });
  return model(T, parts);
}

/** A lantern for a candle: dark metal, white wax. */
export function lantern(T) {
  const parts = [[box(T, 0.12, 0.03, 0.12, 0, 0.012, 0), '#26282a'], [box(T, 0.12, 0.02, 0.12, 0, 0.21, 0), '#26282a'], [new T.ConeGeometry(0.08, 0.06, 4).rotateY(Math.PI / 4), '#26282a'], [new T.CylinderGeometry(0.028, 0.028, 0.1, 7).translate(0, 0.075, 0), '#efece2']];
  parts[2][0].translate(0, 0.25, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.push([box(T, 0.012, 0.19, 0.012, x * 0.052, 0.115, z * 0.052), '#26282a']);
  return model(T, parts);
}
