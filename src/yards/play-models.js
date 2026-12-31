// What stands on the playgrounds of the housing estates, as plain geometry with vertex colours: front towards +z, origin on the ground.
// Every leg goes DEEP into the ground, because playgrounds slope.
import { model, box, cyl } from '../features/street-models.js';
import { grain, BARE, PAINTED } from '../core/board-look.js';
import { PLIKTA_SORTS, BOARDS } from './plikta-models.js';
import { GARDEN_SORTS } from './garden-play-models.js';

const DEEP = 0.55;
const STEEL = '#8d9498', CHAIN = '#6f777c', RUBBER = '#1d1f20', SAND = '#b9a57c', ROPE = '#33393f', SHEET = '#b4babd', WORN = '#7c705a';
// Timber in the sun goes grey; the glazed parts keep their colour a little longer.
const TIMBER = ['#8b7a62', '#7d7264', '#94805f'];
export const PAINTS = [
  { main: '#9c2f27', second: '#c99a2c', roof: '#2f5f86' }, // the red, yellow and blue of the 1980s
  { main: '#2f5f86', second: '#a83a2e', roof: '#8f2f28' },
  { main: '#5d7a45', second: '#b8842f', roof: '#4c5a3c' }, // greens and browns
  { main: '#8b7a62', second: '#6d6a63', roof: '#5a5650' }, // bare robinia
];
PAINTS.orange = { main: '#cf7d22', second: '#e0a83a', roof: '#b5651c' }; // by name only, for the strip below Skansberget
PAINTS.blue = { main: '#2487b8', second: '#2f5fa8', roof: '#1f78b0' }; // by name only, for the playground by Lilla Bommen and the tower on the beach in Sannegårdshamnen: chance picks from the four

PAINTS.yellow = { main: '#d9b52e', second: '#e0a83a', roof: '#b5651c' }; // by name only, for a ring on Skanstorget

/** A round bar from a to b. */
function limb(T, a, b, r, n = 7, r1 = r) {
  const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length();
  return new T.CylinderGeometry(r1, r, l, n, 1).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l))).translate(...a);
}
/** A flat board from a to b: w wide (across, level), d thick. */
function board(T, a, b, w, d) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), o = new T.Object3D();
  o.position.copy(A).add(B).multiplyScalar(0.5); o.lookAt(B); o.updateMatrix();
  return new T.BoxGeometry(w, d, A.distanceTo(B)).applyMatrix4(o.matrix);
}

function frame(T, parts, w, h, leg, wood) { // two pairs of splayed legs and the bar between them
  const c = wood ? TIMBER[0] : leg;
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      const foot = 0.95 + (0.95 / h) * DEEP;
      parts.push([limb(T, [s * (w / 2 + 0.12), -DEEP, z * foot], [s * w / 2, h, z * 0.03], wood ? 0.06 : 0.036, wood ? 8 : 7), c]);
    }
    parts.push([limb(T, [s * (w / 2 + 0.05), h * 0.42, -0.53], [s * (w / 2 + 0.05), h * 0.42, 0.53], wood ? 0.04 : 0.022), c]);
  }
  parts.push([limb(T, [-w / 2 - 0.16, h, 0], [w / 2 + 0.16, h, 0], wood ? 0.065 : 0.04, 8), c]);
}

/** A bar between two posts to turn somersaults on, for the small ones or, with more luck, for the tall. */
function bar(T, _, luck) {
  const h = luck > 0.5 ? 2.2 : 1.65;
  return [...[-1, 1].map((s) => [limb(T, [s, -DEEP, 0], [s, h + 0.08, 0], 0.055, 8), TIMBER[1]]), [limb(T, [-1.03, h - 0.04, 0], [1.03, h - 0.04, 0], 0.018, 7), STEEL]];
}

/** Two seats on chains, each hanging a little differently: nobody has just let go of them, but the wind has. */
function swings(T, { main }, luck) {
  const parts = [], h = 2.35;
  frame(T, parts, 3.5, h, main, luck > 0.5);
  [-0.85, 0.85].forEach((x, i) => {
    const out = (i ? -0.1 : 0.07) + 0.08 * (luck - 0.5), y = 0.46, small = i === 1 && luck < 0.6;
    for (const s of [-0.21, 0.21]) {
      parts.push([limb(T, [x + s, h - 0.03, 0], [x + s, y + (small ? 0.24 : 0), out], 0.009, 4), CHAIN], [limb(T, [x + s, h + 0.05, 0], [x + s, h - 0.09, 0], 0.028, 6), STEEL]);
    }
    if (small) { // a seat with a rim for the smallest
      parts.push([box(T, 0.36, 0.05, 0.3, x, y, out), RUBBER], [box(T, 0.42, 0.05, 0.035, x, y + 0.24, out + 0.16), RUBBER], [box(T, 0.42, 0.05, 0.035, x, y + 0.24, out - 0.16), RUBBER]);
      for (const s of [-0.2, 0.2]) { parts.push([box(T, 0.035, 0.05, 0.34, x + s, y + 0.24, out), RUBBER]); for (const z of [-0.15, 0.15]) parts.push([box(T, 0.03, 0.24, 0.03, x + s * 0.88, y + 0.12, out + z), RUBBER]); }
    } else parts.push([box(T, 0.46, 0.035, 0.19, x, y, out), RUBBER]);
    // Bare ground, where feet drag, is worn hollow: a darker, trodden patch.
    parts.push([new T.CircleGeometry(0.55, 14).rotateX(-Math.PI / 2).scale(0.8, 1, 1.5).translate(x, 0.03, 0), WORN]);
  });
  return parts;
}

/** A nest of rope in a ring, large enough to lie in. */
function nest(T, { main }, luck) {
  const parts = [], h = 2.4, y = 0.5, r = 0.55, out = 0.12 * (luck - 0.5);
  frame(T, parts, 2.6, h, main, luck > 0.4);
  parts.push([new T.TorusGeometry(r, 0.05, 7, 20).rotateX(Math.PI / 2).translate(0, y, out), '#2b4a63']);
  for (let i = -3; i <= 3; i++) {
    const a = (i / 3.6) * r, b = Math.sqrt(r * r - a * a);
    parts.push([limb(T, [a, y - 0.03, out - b], [a, y - 0.03, out + b], 0.011, 4), ROPE], [limb(T, [-b, y - 0.03, out + a], [b, y - 0.03, out + a], 0.011, 4), ROPE]);
  }
  for (const s of [-1, 1]) for (const z of [-1, 1]) parts.push([limb(T, [s * 0.8, h - 0.03, 0], [s * r * 0.74, y, out + z * r * 0.68], 0.011, 4), ROPE]);
  for (const s of [-0.8, 0.8]) parts.push([limb(T, [s, h + 0.05, 0], [s, h - 0.1, 0], 0.03, 6), STEEL]);
  return parts;
}

/** A platform under a little roof, with a slide in front, a ladder behind, and railings. */
function tower(T, { main, second, roof }, luck) {
  const parts = [], a = 0.62, floor = 1.25, top = 2.45, back = -0.45; // middle of the platform at z = back
  const at = (x, y, z) => [x, y, back + z];
  for (const x of [-a, a]) for (const z of [-a, a]) parts.push([box(T, 0.1, top + DEEP, 0.1, x, (top - DEEP) / 2, back + z), TIMBER[(x > 0) + (z > 0)]]);
  for (let i = 0; i < 9; i++) parts.push([box(T, 2 * a + 0.08, 0.035, 0.132, 0, floor, back - a + 0.02 + i * 0.151), TIMBER[i % 3]]);
  for (const s of [-1, 1]) parts.push([box(T, 0.045, 0.12, 2 * a, s * a, floor - 0.08, back), TIMBER[1]]);
  for (const s of [-1, 1]) { // boards at the sides, in two colours
    for (let i = 0; i < 6; i++) parts.push([box(T, 0.024, 0.66 + 0.04 * ((i * 3) % 2), 0.17, s * (a + 0.03), floor + 0.4, back - 0.46 + i * 0.184), i % 2 ? main : second]);
    parts.push([limb(T, at(s * a, floor + 0.8, -a), at(s * a, floor + 0.8, a), 0.02, 6), STEEL]);
    parts.push([box(T, 0.3, 0.7, 0.024, s * 0.44, floor + 0.4, back + a + 0.03), main]);
  }
  // The roof: two planes that meet in a ridge along x, with their gables.
  for (const s of [-1, 1]) parts.push([board(T, at(0, top + 0.52, 0), at(0, top - 0.04, s * 0.9), 1.62, 0.028), roof]);
  for (const s of [-1, 1]) {
    const g = new T.BufferGeometry(), x = s * 0.66, p = s > 0 ? [x, top + 0.48, back, x, top, back + 0.8, x, top, back - 0.8] : [x, top + 0.48, back, x, top, back - 0.8, x, top, back + 0.8];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    parts.push([g, second]);
  }
  // The slide: a trough of steel sheet with raised sides that runs out level.
  const run = [[floor + 0.02, a], [floor - 0.06, a + 0.18], [0.42, a + 1.42], [0.28, a + 1.72], [0.25, a + 2.1]];
  for (let i = 0; i + 1 < run.length; i++) {
    const [y0, z0] = run[i], [y1, z1] = run[i + 1];
    parts.push([board(T, at(0, y0, z0), at(0, y1, z1 + 0.01), 0.46, 0.012), SHEET]);
    for (const s of [-1, 1]) parts.push([board(T, at(s * 0.24, y0 + 0.07, z0), at(s * 0.24, y1 + 0.07, z1 + 0.01), 0.03, 0.17), luck > 0.5 ? main : STEEL]);
  }
  for (const s of [-1, 1]) parts.push([limb(T, at(s * 0.2, -DEEP, a + 1.9), at(s * 0.2, 0.25, a + 1.9), 0.025, 6), STEEL]);
  if (luck > 0.45) { // a ladder of round rungs
    for (const s of [-1, 1]) parts.push([limb(T, at(s * 0.26, -DEEP, -a - 0.62 - 0.27), at(s * 0.26, floor + 0.7, -a + 0.02), 0.03, 7), TIMBER[0]]);
    for (let i = 1; i < 5; i++) { const y = i * 0.26, z = -a - 0.62 + (y / (floor + 0.7)) * 0.64; parts.push([limb(T, at(-0.27, y, z), at(0.27, y, z), 0.019, 6), STEEL]); }
  } else { // a sloping wall with holds
    parts.push([board(T, at(0, floor + 0.02, -a), at(0, -0.3, -a - 1.0), 0.98, 0.04), TIMBER[1]]);
    for (let i = 0; i < 9; i++) { const f = 0.1 + (i / 9) * 0.68, x = [-0.3, 0.05, 0.32][(i * 2) % 3]; parts.push([new T.IcosahedronGeometry(0.055, 0).translate(x, floor * (1 - f) + 0.03 - 0.3 * f, back - a - f - 0.02), i % 2 ? second : roof]); }
  }
  return parts;
}

/** Four timbers around sand, with a seat across two corners. */
function sandpit(T, { main }, luck) {
  const parts = [], a = 1.35 + 0.3 * luck, h = 0.3;
  for (const s of [-1, 1]) {
    parts.push([box(T, 2 * a + 0.16, h + DEEP, 0.14, 0, (h - DEEP) / 2, s * a), TIMBER[s > 0 ? 0 : 1]], [box(T, 0.14, h + DEEP, 2 * a - 0.14, s * a, (h - DEEP) / 2, 0), TIMBER[2]]);
    parts.push([box(T, 2 * a + 0.3, 0.04, 0.26, 0, h + 0.02, s * a), luck > 0.6 ? main : TIMBER[0]], [box(T, 0.26, 0.04, 2 * a - 0.26, s * a, h + 0.02, 0), luck > 0.6 ? main : TIMBER[1]]);
  }
  // The sand lies in heaps, dug through.
  const n = 9, g = new T.PlaneGeometry(2 * a - 0.12, 2 * a - 0.12, n, n).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.15 + 0.045 * Math.sin(x * 3.1 + 9 * luck) * Math.cos(z * 2.7) + 0.03 * Math.sin(x * 7.3 + z * 5.9)); }
  g.computeVertexNormals();
  parts.push([g, SAND]);
  // Forgotten: a bucket and a spade.
  parts.push([cyl(T, 0.085, 0.065, 0.15, 10, 0.4 * a, 0.25, -0.3 * a), '#c23a2c'], [limb(T, [-0.2, 0.2, 0.3], [0.1, 0.23, 0.42], 0.011, 5), '#d9b02f'], [box(T, 0.09, 0.012, 0.11, 0.15, 0.22, 0.44), '#d9b02f']);
  return parts;
}

/** An animal of thick board on a steel spring. */
function rocker(T, { main, second }, luck) {
  const parts = [], colour = luck > 0.5 ? main : second, turn = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2 * 5; turn.push(new T.Vector3(Math.cos(a) * 0.085, 0.02 + (i / 40) * 0.36, Math.sin(a) * 0.085)); }
  parts.push([new T.TubeGeometry(new T.CatmullRomCurve3(turn), 60, 0.014, 4), '#23272a'], [cyl(T, 0.15, 0.15, 0.04, 12, 0, 0.01, 0), STEEL], [box(T, 0.2, 0.03, 0.34, 0, 0.395, 0), STEEL]);
  const side = new T.Shape(); // seen from the side: a fat fish, or a horse if you want
  side.moveTo(-0.42, 0.02); side.quadraticCurveTo(-0.5, 0.3, -0.36, 0.42); side.quadraticCurveTo(-0.22, 0.24, -0.02, 0.24); side.quadraticCurveTo(0.12, 0.26, 0.18, 0.46);
  side.quadraticCurveTo(0.32, 0.6, 0.48, 0.44); side.quadraticCurveTo(0.52, 0.32, 0.38, 0.28); side.quadraticCurveTo(0.34, 0.06, 0.2, 0); side.lineTo(-0.42, 0.02);
  for (const s of [-1, 1]) parts.push([new T.ExtrudeGeometry(side, { depth: 0.028, bevelEnabled: false, curveSegments: 5 }).rotateY(-Math.PI / 2).translate(s * 0.13 + 0.014, 0.4, 0), colour]);
  parts.push([box(T, 0.26, 0.03, 0.3, 0, 0.64, -0.08), '#3a3d3f'], [limb(T, [-0.24, 0.86, 0.24], [0.24, 0.86, 0.24], 0.016, 6), STEEL], [limb(T, [-0.24, 0.52, 0.14], [0.24, 0.52, 0.14], 0.016, 6), STEEL]);
  return parts;
}

/** A thick ring that lies on the lawn, to sit or balance on. */
const ring = (T, { main }) => [[new T.TorusGeometry(0.78, 0.25, 8, 24).rotateX(Math.PI / 2).translate(0, 0.17, 0), main]];

/** The same in waves, its ends round. */
function wave(T, { main }) {
  const y = 0.17, path = new T.CatmullRomCurve3([[-1.7, 0], [-1, -0.3], [-0.2, -0.05], [0.5, 0.35], [1.15, 0.3], [1.7, -0.1]].map(([x, z]) => new T.Vector3(x, y, z)));
  return [[new T.TubeGeometry(path, 20, 0.25, 8), main], ...[0, 1].map((k) => { const p = path.getPoint(k); return [new T.SphereGeometry(0.25, 8, 6).translate(p.x, y, p.z), main]; })];
}

/** Ropes from the top of a mast to four anchors, with rings of rope around: to climb in. */
function pyramid(T, { main }, luck) {
  const parts = [], h = 3.3 + 0.5 * luck, r = 2.1, knot = (k, f) => { const a = (k / 8) * Math.PI * 2 + Math.PI / 4, l = k % 2 ? 0.76 : 1; return [Math.cos(a) * r * f * l, (h - 0.12) * (1 - f) + 0.12, Math.sin(a) * r * f * l]; };
  parts.push([limb(T, [0, -DEEP, 0], [0, h, 0], 0.06, 10), STEEL], [new T.SphereGeometry(0.1, 10, 7).translate(0, h + 0.03, 0), main]);
  for (let k = 0; k < 8; k++) {
    parts.push([limb(T, knot(k, 0.02), knot(k, 0.94), k % 2 ? 0.011 : 0.015, 4), k % 2 ? ROPE : main]);
    for (let i = 1; i <= 6; i++) parts.push([limb(T, knot(k, i * 0.15), knot(k + 1, i * 0.15), 0.01, 4), ROPE]);
    if (!(k % 2)) { const [x, , z] = knot(k, 1); parts.push([cyl(T, 0.05, 0.05, 0.2 + DEEP, 8, x, (0.2 - DEEP) / 2, z), STEEL]); }
  }
  return parts;
}

/** Logs to balance on, in a zigzag, and stumps. */
function logs(T, _, luck) {
  const parts = [], at = [[-1.7, -0.5], [-0.5, 0.45], [0.75, -0.35], [1.7, 0.35]], y = 0.34;
  for (let i = 0; i < 3; i++) parts.push([limb(T, [at[i][0], y, at[i][1]], [at[i + 1][0], y + 0.06 * (i - 1), at[i + 1][1]], 0.09, 9, 0.08), TIMBER[i]]);
  at.forEach(([x, z], i) => parts.push([cyl(T, 0.1, 0.11, 0.3 + DEEP, 9, x, (0.3 - DEEP) / 2, z), TIMBER[(i + 1) % 3]]));
  for (let i = 0; i < 3; i++) { const s = 0.2 + 0.12 * i; parts.push([cyl(T, 0.15, 0.16, s + DEEP, 11, -0.9 + 0.62 * i, (s - DEEP) / 2, 1.15 + 0.12 * Math.sin(9 * luck + 2 * i)), TIMBER[i]], [new T.CircleGeometry(0.135, 11).rotateX(-Math.PI / 2).translate(-0.9 + 0.62 * i, s + 0.004, 1.15 + 0.12 * Math.sin(9 * luck + 2 * i)), '#a89574']); }
  return parts;
}

/** body: m of ground it covers from its middle; room: with the space that children need around it; uneven: m the ground may differ under it;
 * bars: what a bike runs into, see posts.js. */
export const SORTS = {
  swings: { make: swings, body: 1.95, room: 2.9, uneven: 0.45, bars: [[-1.8, -0.95, -1.8, 0.95, 0.07], [1.8, -0.95, 1.8, 0.95, 0.07], [-1.1, 0, -0.6, 0, 0.1], [0.6, 0, 1.1, 0, 0.1]] },
  nest: { make: nest, body: 1.6, room: 2.7, uneven: 0.45, bars: [[-1.36, -0.95, -1.36, 0.95, 0.07], [1.36, -0.95, 1.36, 0.95, 0.07], [0, 0, 0, 0, 0.6]] },
  tower: { make: tower, body: 2.2, room: 2.7, uneven: 0.45, bars: [[-0.05, -0.45, 0.05, -0.45, 0.72], [0, 0.4, 0, 2, 0.27]] },
  sandpit: { make: sandpit, body: 2.35, room: 2.7, uneven: 0.3, bars: [[-1.5, -1.5, 1.5, -1.5, 0.12], [-1.5, 1.5, 1.5, 1.5, 0.12], [-1.5, -1.5, -1.5, 1.5, 0.12], [1.5, -1.5, 1.5, 1.5, 0.12]] },
  rocker: { make: rocker, body: 0.5, room: 1, uneven: 0.12, bars: [[0, -0.35, 0, 0.35, 0.16]] },
  ring: { make: ring, body: 1.03, room: 1.2, uneven: 0.3, bars: [[-0.78, 0, 0, 0.78, 0.25], [0, 0.78, 0.78, 0, 0.25], [0.78, 0, 0, -0.78, 0.25], [0, -0.78, -0.78, 0, 0.25]] },
  wave: { make: wave, body: 1.95, room: 2.1, uneven: 0.3, bars: [[-1.7, 0, -1, -0.3, 0.25], [-1, -0.3, 0.5, 0.35, 0.25], [0.5, 0.35, 1.7, -0.1, 0.25]] },
  pyramid: { make: pyramid, body: 2.15, room: 2.8, uneven: 0.4, bars: [[0, 0, 0, 0, 0.9]] },
  logs: { make: logs, body: 2.05, room: 2.3, uneven: 0.25, bars: [[-1.7, -0.5, -0.5, 0.45, 0.1], [-0.5, 0.45, 0.75, -0.35, 0.1], [0.75, -0.35, 1.7, 0.35, 0.1], [-0.9, 1.15, 0.34, 1.15, 0.16]] },
  bar: { make: bar, body: 1.05, room: 1.6, uneven: 0.25, bars: [[-1, 0, 1, 0, 0.07]] },
  ...PLIKTA_SORTS, ...GARDEN_SORTS,
};

/** Low timbers along lines [[x, y, z], [x, y, z]], half sunk into the ground, their top `up` m over it. */
export function timbers(T, lines, up = 0.04) {
  const y = up - 0.18, parts = lines.map(([a, b], i) => [board(T, [a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]], 0.13, 0.36), TIMBER[i % 3]]);
  return grain(T, model(T, parts), parts, () => BARE);
}

/** One thing: its geometry, darker towards the ground, where rain splashes sand and dirt on it. */
export function build(T, sort, paint, luck, onSand = false) {
  const parts = SORTS[sort].make(T, PAINTS[paint], luck).filter(([, colour]) => !(onSand && colour === WORN)), // soft-ground.js draws the hollows itself
    geo = model(T, parts), p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array;
  for (let i = 0; i < p.length; i += 3) {
    const k = (0.7 + 0.3 * Math.min(1, Math.max(0, p[i + 1]) / 0.4)) * (n[i + 1] < -0.5 ? 0.75 : 1);
    c[i] *= k; c[i + 1] *= k; c[i + 2] *= k;
  }
  if (sort in PLIKTA_SORTS) return grain(T, geo, parts, (colour) => ({ bare: BARE, painted: PAINTED })[BOARDS.get(colour)] ?? 0);
  // Glazed panels of the tower, but not the steel of swings and slides, which has the same paint.
  return grain(T, geo, parts, (colour, i) => (TIMBER.includes(colour) ? BARE : sort === 'tower' && parts[i][0].type === 'BoxGeometry' && Object.values(PAINTS[paint]).includes(colour) ? PAINTED : 0));
}
