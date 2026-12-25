// The tomb of the Röhss family on the western hill of Östra kyrkogården (Hans Hedlund, 1901-04): a round tower of pale granite under a dome of green copper,
// a block with a bronze door in front of it, and on both sides a wall with an open parapet that swings out round a forecourt, six steps above the path.
// Place, width of the dome and the way it faces: the city's aerial photo of 2025; its outline and the height of the eaves (3.9 m above the hill): the city's survey.
// All else is scaled from a photograph of the front (Riksantikvarieämbetet, public domain). The back, which nobody sees there, is a guess. The bronzes: pipeline/statues/rohss.mjs.
import { KIND, paint } from '../../core/landmark-kit.js';

const STONE = paint('#b2b1aa', 'granite'), SMOOTH = paint('#bcbbb4', 'step'), ROUGH = paint('#a09e96', 'rubble'), FLOOR = paint('#a5a39b', 'paving');
const COPPER = paint('#7db3a2', 'copper'), RIM = paint('#6da493', 'copper'), BRONZE = paint('#4d5f52', KIND.bronze + 64), DARK = paint('#22282a', 0), SOIL = paint('#473d2e', 0);
const TAU = Math.PI * 2, FRONT = 4.9, RISE = 1, STEPS = 6, TREAD = 0.3, BED = 1.12;

export const TOMB = { x: 2440.5, z: -873, rot: Math.atan2(-0.96, 0.28) }; // +z looks out of the door, a little south of west
const world = (x, z) => { const c = Math.cos(TOMB.rot), s = Math.sin(TOMB.rot); return [TOMB.x + x * c + z * s, TOMB.z - x * s + z * c]; };
/** y = 0 is the forecourt: `RISE` above the path in front of the steps. */
export const tombLevel = (heightAt) => heightAt(...world(0, FRONT + 0.2)) + RISE;

// One side, x > 0. The wall swings from the block to a pier, and goes back from there into the hill.
const SWING = [[1.1, 1.55], [1.75, 1.52], [2.4, 1.62], [2.98, 1.87], [3.45, 2.25], [3.8, 2.75]], BACK = [[3.95, 2.9], [4.5, 1.4], [5, -0.2]];
/** The edge of the forecourt from the pier to the steps. */
const EDGE = [[4, 3], [3.75, 3.75], [3.2, 4.35], [2.45, 4.75], [1.6, FRONT]];
const flip = (line, s) => (s > 0 ? line : line.map(([x, z]) => [-x, z]));
const OUTLINE = [...EDGE.slice().reverse(), [4.35, 3.1], [5, 1.5], [5.5, -0.2], [2.3, -2], [0, -2.3]]; // half a metre outside the wall, so that no headstone leans on it
export const tombRing = () => [...OUTLINE, ...flip(OUTLINE, -1).reverse()].flatMap(([x, z]) => world(x, z));
/** Here the hill lies above the forecourt and the lower steps: terrain-trenches.js opens it. */
export const TOMB_HOLES = [[3.3, 1.75, 3.9], [1.5, 3.9, FRONT - 0.03]].map(([half, z0, z1]) => [[-half, z0], [half, z0], [half, z1], [-half, z1]].flatMap(([x, z]) => world(x, z)));

/** Evergreens in the beds behind the wall (yards.js plants them), `level` = the height of the forecourt. */
export const tombShrubs = (level) => [-1, 1].flatMap((s) => [[2.7, 0.8, 1.9, 1.3], [3.6, 1.9, 1, 1], [4.1, 1.1, 1.2, 1.2], [3.9, 0.1, 1.5, 0.9]].map(([x, z, len, h], i) => {
  const [wx, wz] = world(s * x, z);
  return { x: wx, z: wz, rot: Math.PI / 2 + TOMB.rot, len, kind: 'shrubs', luck: 0.2 + 0.2 * i, h, wide: 1.1, top: level + BED };
}));

/** The bronzes: [name in statues.bin, places]. */
export const TOMB_BRONZES = [
  ['rohssHope', [{ k: 1.18, y: 6.32 }]],
  ['rohssWatch', [{ k: 1.14, x: -1.75, y: 0.42, z: 2.06 }]],
  ['rohssMourn', [{ k: 1.14, x: 1.72, y: 0.42, z: 2.06 }]],
];

export function buildTomb(THREE, p, drop) {
  const foot = -drop - 0.5, polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  /** A block on the line a-b, `d` thick, from y0 to y1. */
  const slab = (a, b, d, y0, y1, hex, more = 0) => {
    const dx = b[0] - a[0], dz = b[1] - a[1];
    p.add(new THREE.BoxGeometry(Math.hypot(dx, dz) + more, y1 - y0, d), hex, new THREE.Matrix4().makeRotationY(Math.atan2(-dz, dx)).setPosition((a[0] + b[0]) / 2, (y0 + y1) / 2, (a[1] + b[1]) / 2));
  };
  /** Turned to face out of the tower at angle `a`. */
  const outward = (a, r, y) => new THREE.Matrix4().makeRotationY(a).setPosition(...polar(a, r, y));

  // The tower: a rough foot, smooth stone up to a sill, twelve openings behind bronze gratings, an entablature
  p.lathe([[2.12, foot], [2.08, 1.5], [1.99, 1.62], [1.99, 3.1], [2.05, 3.14], [2.05, 3.26], [1.9, 3.3]], 40, STONE, 0, 0, 0);
  p.cyl(2.13, 2.16, 1.6 - foot, 20, ROUGH, 0, (1.6 + foot) / 2 - 0.15, 0);
  p.cyl(1.62, 1.62, 1.2, 40, DARK, 0, 3.8, 0);
  for (let i = 0; i < 4; i++) { // broad piers, and between each two of them three windows with two short columns
    const pier = ((i + 0.5) / 4) * TAU;
    for (const o of [-0.17, 0, 0.17]) p.add(new THREE.BoxGeometry(0.36, 1.1, 0.4), SMOOTH, outward(pier + o, 1.79, 3.8));
    for (const o of [-1, 1]) {
      const at = (i / 4) * TAU + o * 0.19, [x, , z] = polar(at, 1.8, 0);
      p.cyl(0.085, 0.1, 0.7, 10, SMOOTH, x, 3.75, z); p.add(new THREE.BoxGeometry(0.26, 0.14, 0.3), SMOOTH, outward(at, 1.8, 3.36)); p.add(new THREE.BoxGeometry(0.28, 0.24, 0.3), SMOOTH, outward(at, 1.8, 4.22));
    }
    for (const o of [-0.38, 0, 0.38]) { // a grating of stems and rings
      const m = outward((i / 4) * TAU + o, 1.68, 3.8);
      for (const u of [-0.12, 0, 0.12]) p.add(new THREE.BoxGeometry(0.022, 1, 0.02), BRONZE, m.clone().multiply(new THREE.Matrix4().makeTranslation(u, 0, 0)));
      for (const y of [-0.26, 0.02, 0.3]) p.add(new THREE.TorusGeometry(0.1, 0.014, 4, 10), BRONZE, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0)));
    }
  }
  p.lathe([[1.6, 4.32], [1.98, 4.32], [1.98, 4.52], [2.03, 4.54], [2.03, 4.74], [2.14, 4.8], [2.14, 4.9], [1.9, 4.94]], 40, SMOOTH, 0, 0, 0);
  // Copper: a beaded rim, the dome, a crown with round holes, a cap for the figure
  p.lathe([[1.9, 4.9], [2.09, 4.9], [2.09, 5.06], [1.84, 5.1]], 40, RIM, 0, 0, 0);
  p.lathe([[1.84, 5.08], [1.77, 5.27], [1.62, 5.5], [1.4, 5.7], [1.13, 5.84], [0.98, 5.88]], 40, COPPER, 0, 0, 0);
  p.lathe([[1.0, 5.86], [1.02, 5.92], [0.96, 6.12], [0.9, 6.16], [0.6, 6.2], [0.46, 6.23], [0.44, 6.32], [0.01, 6.33]], 32, RIM, 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; p.add(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 12).rotateX(Math.PI / 2), RIM, outward(a, 0.97, 6.02)); p.add(new THREE.CircleGeometry(0.085, 10), DARK, outward(a, 1.095, 6.02)); }

  // The block with the door: rough hewn jambs, a lintel with a wreath of leaves, a flat top that juts out
  const Z = 2.62, HALF = 1.15;
  for (const s of [-1, 1]) {
    p.block(Math.min(s * 0.55, s * HALF), Math.max(s * 0.55, s * HALF), foot, 3.06, 0.6, Z, STONE);
    p.block(Math.min(s * 0.55, s * 0.8), Math.max(s * 0.55, s * 0.8), 0.1, 2.28, Z - 0.02, Z + 0.07, ROUGH);
    for (let i = 0; i < 4; i++) p.ball(0.12, ROUGH, s * (0.62 + 0.06 * (i % 2)), 2.2 + i * 0.045, Z + 0.03);
  }
  p.block(-0.55, 0.55, 2.2, 3.06, 0.6, Z, STONE); p.block(-0.55, 0.55, foot, 0.1, 0.6, Z, STONE);
  p.loft([[-0.78, 2.3, Z, 0.09, 0.08], [-0.4, 2.44, Z, 0.13, 0.12], [0, 2.47, Z, 0.15, 0.14], [0.4, 2.44, Z, 0.13, 0.12], [0.78, 2.3, Z, 0.09, 0.08]], ROUGH, 'z', 8);
  for (const x of [-0.32, 0, 0.32]) p.add(new THREE.TorusGeometry(0.085, 0.032, 5, 12), ROUGH, new THREE.Matrix4().makeTranslation(x, 2.9, Z + 0.02));
  p.prism([[-1.28, 0.6], [1.28, 0.6], [1.28, Z + 0.14], [-1.28, Z + 0.14]], 3.06, 3.2, SMOOTH, SMOOTH);
  p.prism([[-1.2, 0.6], [1.2, 0.6], [1.2, Z + 0.06], [-1.2, Z + 0.06]], 3.2, 3.3, SMOOTH, SMOOTH);
  const deep = Z - 0.34; // the door stands back in the wall
  p.block(-0.55, 0.55, 0.1, 2.2, deep - 0.1, deep, BRONZE);
  for (const [x0, x1, y0, y1] of [[-0.55, -0.45, 0.1, 2.2], [0.45, 0.55, 0.1, 2.2], [-0.45, 0.45, 0.1, 0.28], [-0.45, 0.45, 2.02, 2.2], [-0.45, 0.45, 0.78, 0.86]]) p.block(x0, x1, y0, y1, deep, deep + 0.045, BRONZE);
  p.add(new THREE.TorusGeometry(0.27, 0.035, 5, 20), BRONZE, new THREE.Matrix4().makeTranslation(0, 1.42, deep + 0.02));
  p.add(new THREE.TorusGeometry(0.1, 0.03, 5, 14), BRONZE, new THREE.Matrix4().makeTranslation(0, 0.53, deep + 0.02));

  // The floor of the forecourt and the wall under its edge; the steps lie in a gap of it
  const gap = 1.25, top = FRONT - STEPS * TREAD, rim = [...EDGE.map((v) => [...v]).reverse(), ...EDGE.map(([x, z]) => [-x, z])];
  const right = EDGE.slice(0, -1);
  p.prism([[-gap, 1.2], [gap, 1.2], [gap, top], [-gap, top]], foot, 0, SMOOTH, FLOOR);
  for (const s of [-1, 1]) p.prism(flip([[gap, 1.2], [4, 1.9], ...right, [1.6, FRONT], [gap, FRONT]], s), foot, 0, SMOOTH, FLOOR);
  p.bare([-1.7, 1.6], [1.7, 1.6], [1.7, FRONT + 0.35], [-1.7, FRONT + 0.35]);
  for (let i = 0; i < STEPS; i++) p.block(-gap, gap, foot, -((i + 1) * RISE) / (STEPS + 1), top + i * TREAD - 0.02, top + (i + 1) * TREAD, SMOOTH);
  for (const s of [-1, 1]) {
    const edge = flip(EDGE, s);
    for (let i = 0; i + 1 < edge.length; i++) { slab(edge[i], edge[i + 1], 0.34, foot, 0.34, STONE, 0.1); slab(edge[i], edge[i + 1], 0.44, 0.34, 0.46, SMOOTH, 0.14); }
    p.lathe([[0.42, foot], [0.4, 0.4], [0.44, 0.44], [0.44, 0.56], [0.36, 0.6], [0.36, 0.7], [0.3, 0.76], [0.01, 0.8]], 16, SMOOTH, s * 1.62, 0, FRONT - 0.02); // the round posts beside the steps

    // The wall round the court, solid up to a ledge, then short posts under a coping; a bench runs along it
    const swing = flip(SWING, s), back = flip(BACK, s);
    for (const [line, rough] of [[swing, false], [back, true]]) for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], n = rough ? 3 : 1;
      slab(a, b, rough ? 0.5 : 0.36, foot, rough ? 0.62 : 1.05, rough ? ROUGH : STONE, 0.1);
      if (rough) slab(a, b, 0.4, 0.62, 1.05, STONE, 0.1);
      slab(a, b, 0.46, 1.05, 1.13, SMOOTH, 0.12); slab(a, b, 0.46, 1.78, 2, SMOOTH, 0.14);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [((b[0] - a[0]) / l) * 0.12, ((b[1] - a[1]) / l) * 0.12]; slab([x - u[0], z - u[1]], [x + u[0], z + u[1]], 0.3, 1.13, 1.78, STONE); }
    }
    for (let i = 1; i + 1 < swing.length; i++) { const inner = ([x, z]) => [x - s * 0.16, z + 0.36]; slab(inner(swing[i]), inner(swing[i + 1]), 0.42, 0.38, 0.47, SMOOTH, 0.12); slab(inner(swing[i]), inner(swing[i + 1]), 0.12, 0, 0.38, STONE); }
    p.box(0.62, 2.2 - foot, 0.62, STONE, s * 3.9, (2.2 + foot) / 2, 2.9); p.box(0.7, 0.16, 0.7, SMOOTH, s * 3.9, 2.26, 2.9); p.box(0.5, 0.1, 0.5, SMOOTH, s * 3.9, 2.38, 2.9);
    p.box(0.55, 2.1 - foot, 0.55, STONE, s * 5, (2.1 + foot) / 2, -0.2); p.box(0.62, 0.14, 0.62, SMOOTH, s * 5, 2.16, -0.2);
    p.loft([[s * 3.62, 1.0, 3.1, 0.14, 0.2], [s * 3.55, 0.62, 3.2, 0.1, 0.18], [s * 3.52, 0.3, 3.24, 0.16, 0.2], [s * 3.5, 0.02, 3.26, 0.2, 0.22]], SMOOTH, 'z', 8); // the scroll at the foot of the pier
    p.block(Math.min(s * 1.15, s * 2.5), Math.max(s * 1.15, s * 2.5), 0, 0.42, 1.6, 2.5, STONE); p.block(Math.min(s * 1.15, s * 2.54), Math.max(s * 1.15, s * 2.54), 0.36, 0.44, 1.6, 2.55, SMOOTH); // what the figures stand on
    // The bed behind the wall
    p.prism(flip([[1.2, 1.4], [2.4, 1.5], [3.4, 2.2], [3.8, 2.6], [4.4, 1.2], [4.9, -0.2], [2, -0.4]], s), foot, BED, ROUGH, SOIL);
  }
}
