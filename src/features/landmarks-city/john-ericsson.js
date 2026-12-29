// The monument to John Ericsson at the northern end of Avenyn (Ingel Fallstedt, 1899; the stone by I. G. Clason, Y. Rasmussen and E. Thorburn): the engineer in
// bronze on a pedestal of pale granite, in the middle of a low wall that swings forward on both sides round a paved floor, two steps above the avenue. The line and
// height of the wall, the place and width of the pedestal and the steps: the city's survey. The height of it all, 9.4 m, and of the figure: their shadows on the
// aerial photo of 2019, against that of a pillar of known height. The shape of the stone: a photograph of the unveiling (docs/reference/john-ericsson.md).
// Guesses: the back, the name on the front, the pattern of the floor and the joints. The bronzes: pipeline/statues/ericsson.mjs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { facade } from '../landmarks/facade.js';
import { capitals } from '../landmarks/stroke-letters.js';

/** The middle between the ends of the wall; +z looks north-east to the avenue. y = 0 is the floor, `rise` above the pavement; `high`: the pedestal. */
export const ERICSSON = { x: 320.5, z: 569.9, rot: Math.atan2(0.797, -0.61), rise: 0.35, high: 6 };
const { rise: RISE, high: HIGH } = ERICSSON, COS = Math.cos(ERICSSON.rot), SIN = Math.sin(ERICSSON.rot);
const BACK = -4.33, WIDE = 0.36, FRONT = 0.85, TREAD = 0.45, SIDE = 5.1; // the middle of the pedestal; the wall; the edge of the floor, the step below it, half as wide as both
const world = (x, z) => [ERICSSON.x + x * COS + z * SIN, ERICSSON.z - x * SIN + z * COS];
const local = (x, z) => [(x - ERICSSON.x) * COS - (z - ERICSSON.z) * SIN, (x - ERICSSON.x) * SIN + (z - ERICSSON.z) * COS];

const STONE = '#b9b4a9', TRIM = '#c0bbb0', LOW = '#aaa59a', BAND = '#77736b', NAME = '#645f56', JOINT = '#8f8a80', FLOOR = paint('#aba69b', 'paving'), STEP = paint('#aeaaa0', 'step');
const TONES = [STONE, '#b5b0a5', '#bcb7ad', '#b2ada1'];

/** The bronzes: [name in statues.bin, places]. */
export const ERICSSON_BRONZES = [['engineer', [{ k: 1.69, y: HIGH, z: BACK }]], ['eagle', [{ k: 0.95, y: 3.75, z: BACK + 0.83 }]]];

// The middle of the wall on the side of +x, from the pedestal to the post at its end, and its height: [m along it, m]
const LINE = [[0.9, -4.42], [2.1, -4.32], [3.1, -3.99], [3.9, -3.6], [4.55, -3], [5.15, -2.05], [5.5, -0.95], [5.6, 0.1]];
const TOP = [[0, 1.6], [0.2, 1.5], [0.6, 1.26], [0.95, 1.22], [1.3, 1.27], [1.55, 1.24], [1.85, 1.06], [2.3, 0.87], [2.9, 0.76], [3.6, 0.72], [9, 0.72]], SCROLL = 1.38;
const heightAlong = (s) => {
  let i = 0; while (i + 2 < TOP.length && TOP[i + 1][0] < s) i++;
  const [a, b] = [TOP[i], TOP[i + 1]], t = Math.min(1, (s - a[0]) / (b[0] - a[0]));
  return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t);
};
/** Places along the wall, 10 cm apart: where, which way is out, how far from the pedestal, how high. */
const WALL = (() => {
  const at = [];
  for (let i = 0; i + 1 < LINE.length; i++) for (let k = 0; k < 24; k++) { // Catmull-Rom
    const [a, b, c, d] = [LINE[i - 1] ?? LINE[i], LINE[i], LINE[i + 1], LINE[i + 2] ?? LINE[i + 1]], t = k / 24;
    at.push([0, 1].map((j) => b[j] + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j] + t * (3 * (b[j] - c[j]) + d[j] - a[j])))));
  }
  at.push(LINE[LINE.length - 1]);
  let s = 0, last = -1;
  return at.flatMap(([x, z], i) => {
    const [p, q] = [at[Math.max(0, i - 1)], at[Math.min(at.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (i) s += Math.hypot(x - p[0], z - p[1]);
    if (s - last < 0.1 && i < at.length - 1) return [];
    last = s;
    return [{ x, z, nx: (q[1] - p[1]) / l, nz: -(q[0] - p[0]) / l, s, top: heightAlong(s) }];
  });
})();

/** Outline of a step: a straight back, and a front that swings out in half an ellipse. */
const bowed = (w, front, back) => [...Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI; return [Math.cos(a) * w, BACK + Math.sin(a) * front]; }), [-w, BACK - back], [w, BACK - back]];
/** Outline of a square block with round corners. */
const rounded = (w, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], k) => Array.from({ length: 6 }, (_, i) => {
  const t = ((k + i / 5) * Math.PI) / 2;
  return [a * (w - r) + Math.cos(t) * r, BACK + b * (w - r) + Math.sin(t) * r];
}));

// The pedestal from the seat up, in pieces with a hard edge between them: [colour, [m from the middle, height, how round its corners are], ...]
const PEDESTAL = [
  [TRIM, [1.32, 0.78, 0.4], [1.35, 0.86, 0.4], [1.33, 0.96, 0.4], [1.24, 1.04, 0.38], [1.14, 1.09, 0.35]],
  [STONE, [1.09, 1.09, 0.32], [1.08, 2.0, 0.32]],
  [TRIM, [1.09, 2.0, 0.32], [1.13, 2.05, 0.34], [1.18, 2.11, 0.36], [1.18, 2.24, 0.36], [1.13, 2.3, 0.34]],
  [STONE, [1.09, 2.3, 0.32], [1.08, 2.5, 0.32], [1.05, 2.66, 0.32], [0.97, 2.81, 0.28], [0.87, 2.93, 0.24], [0.81, 3.02, 0.2]],
  [TRIM, [0.83, 3.02, 0.2], [0.83, 3.1, 0.2], [0.76, 3.15, 0.17]],
  [STONE, [0.735, 3.15, 0.15], [0.63, 4.15, 0.13], [0.55, 4.96, 0.12]],
  [TRIM, [0.575, 4.96, 0.12], [0.59, 5.005, 0.12], [0.575, 5.05, 0.12]],
  [BAND, [0.54, 5.05, 0.12], [0.535, 5.36, 0.12]],
  [TRIM, [0.575, 5.36, 0.12], [0.62, 5.43, 0.14], [0.655, 5.5, 0.15], [0.655, 5.61, 0.15], [0.63, 5.68, 0.15]],
  [STONE, [0.615, 5.68, 0.17], [0.6, 5.8, 0.2], [0.55, 5.93, 0.23], [0.48, HIGH, 0.25]],
];

export function buildEricsson(THREE, p, drop) {
  const foot = -drop - 0.4;
  /** Smooth skin over lines of points [x, y, z], each as long as the last; `closed`: every line is a ring. */
  const skin = (lines, hex, closed = false) => {
    const n = lines[0].length, index = [], g = new THREE.BufferGeometry();
    for (let j = 0; j + 1 < lines.length; j++) for (let i = 0; i < (closed ? n : n - 1); i++) { const a = j * n + i, b = j * n + ((i + 1) % n); index.push(a, a + n, b, b, a + n, b + n); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(lines.flat(2), 3)); g.setIndex(index); g.computeVertexNormals();
    p.add(g, hex);
  };
  const ring = (outline, y) => outline.map(([x, z]) => [x, y, z]);
  const lid = (outline, y, hex) => p.add(new THREE.ShapeGeometry(new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, y, 0), hex);

  // Two bowed steps: a low one, and one like a seat with a rounded edge
  for (const [hex, top, lines] of [
    [LOW, true, [[2.46, 2.02, foot], [2.46, 2.02, 0.23], [2.43, 1.99, 0.26]]],
    [STONE, false, [[1.8, 1.43, 0.24], [1.78, 1.41, 0.54], [1.83, 1.46, 0.61]]],
    [TRIM, true, [[1.83, 1.46, 0.61], [1.9, 1.53, 0.61], [1.96, 1.59, 0.65], [1.98, 1.61, 0.71], [1.95, 1.58, 0.78], [1.88, 1.51, 0.8]]],
  ]) {
    skin(lines.map(([w, front, y]) => ring(bowed(w, front, 0.6), y)), hex, true);
    const [w, front, y] = lines[lines.length - 1];
    if (top) lid(bowed(w, front, 0.6), y, hex);
  }
  PEDESTAL.forEach(([hex, ...rows], i) => {
    const rings = rows.map(([w, y, r]) => ring(rounded(w, r), y)), [w, y, r] = PEDESTAL[i - 1]?.at(-1) ?? rows[0];
    if (rows[0][0] > w) skin([ring(rounded(w, r), y), rings[0]], hex, true); // it juts out over the piece below: its underside
    skin(rings, hex, true);
  });
  for (const [w, y, r] of [[1.14, 1.09, 0.35], [1.13, 2.3, 0.34], [0.76, 3.15, 0.17], [0.575, 5.05, 0.12], [0.63, 5.68, 0.15], [0.48, HIGH, 0.25]]) lid(rounded(w, r), y, STONE);
  // The stone the eagle stands on
  const bracket = [[0.12, 3.16, 0.6], [0.15, 3.28, 0.74], [0.21, 3.5, 0.82], [0.3, 3.62, 0.98], [0.32, 3.66, 1.02], [0.32, 3.75, 1.02]].map(([w, y, out]) => [[w, y, BACK + 0.5], [w, y, BACK + out], [-w, y, BACK + out], [-w, y, BACK + 0.5]]);
  for (let k = 0; k < 3; k++) skin(bracket.map((l) => l.slice(k, k + 2)), TRIM);
  lid([[0.32, BACK + 0.5], [0.32, BACK + 1.02], [-0.32, BACK + 1.02], [-0.32, BACK + 0.5]], 3.75, TRIM);

  // The wall on both sides, in blocks, with a coping that follows its curve up to a post at each end
  const half = WIDE / 2, BLOCK = 9;
  for (const e of [-1, 1]) {
    const line = (part, out, up, high) => part.map(({ x, z, nx, nz, top }) => [e * (x + nx * out), high ? top + up : up, z + nz * out]);
    const put = (hex, ...lines) => skin(e > 0 ? lines : lines.reverse(), hex);
    for (let i = 0; i + 1 < WALL.length; i += BLOCK) {
      const part = WALL.slice(i, i + BLOCK + 1), L = (out, up, high = true) => line(part, out, up, high), tone = TONES[Math.floor(hash01(i * 7 + e) * TONES.length)];
      put(tone, L(half, foot, false), L(half, -0.17)); put(tone, L(-half, -0.17), L(-half, 0.12, false)); put(LOW, L(-half, 0.12, false), L(-half - 0.04, 0.1, false)); put(LOW, L(-half - 0.04, 0.1, false), L(-half - 0.04, -0.1, false));
      put(TRIM, L(half, -0.17), L(half + 0.06, -0.13), L(half + 0.06, -0.05), L(half - 0.02, 0), L(-half + 0.02, 0), L(-half - 0.06, -0.05), L(-half - 0.06, -0.13), L(-half, -0.17));
      if (!i) continue;
      const { x, z, nx, nz, top } = part[0], m = new THREE.Matrix4().makeRotationY(Math.atan2(e * nx, nz)); // the joint in front of it
      p.add(new THREE.BoxGeometry(0.008, top - 0.17 - foot, WIDE + 0.004), JOINT, m.clone().setPosition(e * x, (top - 0.17 + foot) / 2, z));
    }
    // Where it swells, the coping rolls up into a scroll that shows on both faces
    const { x, z, nx, nz, top } = WALL.find(({ s }) => s >= SCROLL), axis = new THREE.Matrix4().makeRotationY(Math.atan2(e * nx, nz)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)).setPosition(e * x, top - 0.19, z);
    for (const [r, wide, hex] of [[0.2, 0.15, TRIM], [0.125, 0.19, STONE], [0.06, 0.23, TRIM]]) p.add(new THREE.CylinderGeometry(r, r, WIDE + wide, 28), hex, axis);
    const [px, pz] = LINE[LINE.length - 1], post = (w, y0, y1, hex) => p.block(e * px - w, e * px + w, y0, y1, pz + 0.24 - w, pz + 0.24 + w, hex);
    post(0.3, foot, 0.12, LOW); post(0.26, 0.12, 0.74, STONE); post(0.31, 0.74, 0.84, TRIM); post(0.27, 0.84, 0.89, TRIM);
  }
  const f = facade(p);
  capitals(f, (u, v, d) => [u, 1.47 + v, BACK + 1.0865 + d], 'JOHN ERICSSON', 0.0215, 0.006, NAME);
  f.done();
}

/** The floor inside the wall, and the steps up to it. */
export function buildEricssonFloor(THREE, p, drop) {
  const foot = -drop - 0.4, edge = [[-SIDE, FRONT], [SIDE, FRONT], [SIDE, 0], ...WALL.slice().reverse().map(({ x, z }) => [x, z]), ...WALL.map(({ x, z }) => [-x, z]), [-SIDE, 0]];
  p.add(new THREE.ShapeGeometry(new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2), FLOOR);
  const stones = 7, wide = (2 * SIDE) / stones;
  for (let i = 0; i < stones; i++) { // long stones, a hair's breadth apart
    const x0 = -SIDE + i * wide, x1 = x0 + wide - 0.008;
    p.block(x0, x1, foot, 0.004, FRONT - 0.4, FRONT, STEP);
    p.block(x0, x1, foot, -RISE / 2, FRONT - 0.05, FRONT + TREAD, STEP);
  }
  for (const e of [-1, 1]) p.block(e * SIDE - 0.15, e * SIDE + 0.15, foot, -0.002, 0, FRONT - 0.4, STEP);
  p.bare(...[[-5.5, -3], [5.5, -3], [5.5, FRONT + TREAD], [-5.5, FRONT + TREAD]]); p.bare([-4, -4.6], [4, -4.6], [4, -3], [-4, -3]);
}

/** How high the floor or its step lies above the pavement at a place in the world: wheels and feet stand on it. */
export function ericssonFloorAt(wx, wz) {
  const [x, z] = local(wx, wz), side = Math.abs(x);
  if (side > LINE[LINE.length - 1][0] || z < LINE[0][1] || z > FRONT + TREAD) return 0;
  if (z > 0) return side > SIDE ? 0 : z > FRONT ? RISE / 2 : RISE;
  for (let i = 0; i + 1 < LINE.length; i++) if (side < LINE[i + 1][0]) return z > LINE[i][1] + ((LINE[i + 1][1] - LINE[i][1]) * Math.max(0, side - LINE[i][0])) / (LINE[i + 1][0] - LINE[i][0]) ? RISE : 0;
  return 0;
}

/** What a bike runs into, [x, z, …] in the world: the lower step, and both halves of the wall in short pieces. */
export function ericssonSolids() {
  const flat = (ring) => Float64Array.from(ring.flatMap(([x, z]) => world(x, z))), out = [flat(bowed(2.5, 2.06, 0.75).filter((_, i) => i > 32 || i % 4 === 0)), flat(rounded(1.4, 0.4))], n = 8, h = WIDE / 2 + 0.08;
  for (const e of [-1, 1]) for (let i = 0; i + 1 < WALL.length; i += n) {
    const [a, b] = [WALL[i], WALL[Math.min(WALL.length - 1, i + n)]], beside = (v, d) => [e * (v.x + v.nx * d), v.z + v.nz * d];
    out.push(flat([beside(a, -h), beside(b, -h), beside(b, h), beside(a, h)]));
  }
  const [px, pz] = LINE[LINE.length - 1];
  for (const e of [-1, 1]) out.push(flat([[-0.31, 0], [0.31, 0], [0.31, 0.55], [-0.31, 0.55]].map(([a, b]) => [e * px + a, pz + b])));
  return out;
}

/** The bushes on both sides of the wall, as on the aerial photo of 2021 (yards.js plants them). */
export const ericssonShrubs = () => [[312.9, 565.2, 313, 561.4, 1.2, 1.4], [314.2, 564.8, 314.2, 562.4, 1, 1.1], [321.4, 577, 326.6, 578, 1.5, 1.3]].map(([x0, z0, x1, z1, wide, h], i) => (
  { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(x1 - x0, z1 - z0), len: Math.hypot(x1 - x0, z1 - z0), kind: 'shrubs', luck: 0.15 + 0.2 * i, h, wide }));

/** `sites`: what createSites() returned. */
export function addJohnEricsson(ctx, { site }) {
  const { THREE, materials } = ctx, { x, z, rot } = ERICSSON, solids = ericssonSolids(), pavement = ctx.heightAt(...world(0, FRONT + TREAD)), level = () => pavement + RISE;
  for (const ring of solids) ctx.addCollider(ring, 'landmark');
  const round = Float64Array.from(solids.flatMap((s) => [...s]));
  site('John Ericsson, floor', x, z, rot, round, (p, drop) => buildEricssonFloor(THREE, p, drop), level);
  const stone = site('John Ericsson', x, z, rot, round, (p, drop) => buildEricsson(THREE, p, drop), level);
  stone.material = materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.5 });
  (ctx.gardenHedges ??= []).push(...ericssonShrubs());
  ctx.onUpdate(function raise() { // from the first frame on: what is laid on the ground lies there by then
    if (raise.done) return;
    raise.done = true;
    ctx.raiseGround((wx, wz, h) => { const y = ericssonFloorAt(wx, wz); return y ? pavement + y : h; }, { minx: x - 7, maxx: x + 7, minz: z - 7, maxz: z + 7 });
  });
  return stone;
}
