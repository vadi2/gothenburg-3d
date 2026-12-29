// The monument to Christopher Polhem in his round garden at Nya Allén (Ivar Johnsson, 1952, Bohus granite): the inventor sits on a tall pillar, bent over the
// wheels of a machine, and water runs out of the pillar three ways into a round basin that lies in the paving. The middle and width of the basin and the line of
// the hedges: the city's survey. Which way it faces, the depth of the basin and the height of it all: the aerial photos of 2019 to 2025 (its shadow, and the
// spots where the water lands). The shape of the stone: a photograph from the front (docs/reference/polhem.md). Guesses: the back, the depth of the pillar, the
// name. The figure is our own, in the same pose: pipeline/statues/polhem.mjs. The paving and the beds are in the map: pipeline/polhem.py.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, around, hash, waterMesh } from '../../landmarks/falling-water.js';
import { facade } from '../landmarks/facade.js';
import { capitals } from '../landmarks/stroke-letters.js';

const TAU = Math.PI * 2;
/** The middle of the basin; +z looks south-west along the path to the street. y = 0 is the paving; `seat`: what the figure's feet stand on. */
export const POLHEM = { x: 664.8, z: 233.23, rot: -Math.PI / 4, r: 2.33, water: -0.27, seat: 3.27 };
const { r: R, water: WATER, seat: SEAT } = POLHEM, RIM = 0.05, WIDE = 0.36, SIDES = 48;

const STONE = '#a39e93', PALE = '#aca79c', EDGE = '#918c82', JOINT = '#7a756b', WET = '#7b6f58', RUST = ['#9d917b', '#9b8a6b', '#97825d', '#8b7450', '#7c6440'], NAME = '#857f74', HOLE = '#1d1a15', COPPER = '#5c8d78';
const TONES = [STONE, '#9f9a8f', '#a7a297', '#9c968a'];
const POOL = paint('#4b4a35', KIND.water + 64); // no lamp shines into it at night

/** The figure: [name in statues.bin, places]. */
export const POLHEM_FIGURE = ['inventor', [{ k: 1, y: SEAT, z: 0.02 }]];

/** The wheels from the hand down: x, y of the middle, radius, z of the face, how thick, teeth, spokes. */
export const WHEELS = [
  { x: 0.33, y: 4.27, r: 0.29, z: 0.52, deep: 0.16, teeth: 30, spokes: 4 },
  { x: 0.4, y: 3.63, r: 0.38, z: 0.44, deep: 0.16, teeth: 40, spokes: 5 },
  { x: 0.5, y: 2.93, r: 0.4, z: 0.36, deep: 0.16, teeth: 42, spokes: 5 },
];

export function buildPolhemBasin(p) {
  p.lathe([[R, -0.4], [R, RIM - 0.02], [R - 0.02, RIM], [R - WIDE + 0.03, RIM], [R - WIDE, RIM - 0.03], [R - WIDE, -0.16]], SIDES, STONE, 0, 0, 0);
  p.lathe([[R - WIDE, -0.16], [R - WIDE + 0.03, -0.16], [R - WIDE + 0.03, -0.6]], SIDES, WET, 0, 0, 0); // where the water has been
  for (let i = 0; i < 16; i++) { // the joints between the stones of the rim
    const a = ((i + 0.5) / 16) * TAU, c = Math.cos(a), s = Math.sin(a), at = (d, o) => [s * d + c * o, RIM + 0.002, c * d - s * o];
    p.tris([...at(R - WIDE, -0.005), ...at(R, -0.005), ...at(R, 0.005), ...at(R - WIDE, -0.005), ...at(R, 0.005), ...at(R - WIDE, 0.005)], JOINT);
  }
  for (let i = 0; i < 12; i++) p.bare(...[[i, 1], [i + 1, 1], [i + 1, -1], [i, -1]].map(([k, side]) => { const a = (k / 24) * TAU; return [Math.cos(a) * R, side * Math.sin(a) * R]; }));
}

export const buildPolhemPool = (p) => p.cyl(R - WIDE + 0.02, R - WIDE + 0.02, 0.04, SIDES, POOL, 0, WATER - 0.02, 0);

/** Tapered block with a square foot: half widths and half depths at both ends. */
const frustum = (f, hex, y0, [w0, d0], y1, [w1, d1], z = 0) => {
  const ring = (w, d) => [[-w, z - d], [w, z - d], [w, z + d], [-w, z + d]];
  f.slope(ring(w0, d0), ring(w1, d1), y0, y1, hex);
};

export function buildPolhem(THREE, p) {
  const f = facade(p), box = (x0, x1, y0, y1, z0, z1, hex) => p.block(x0, x1, y0, y1, z0, z1, hex);
  // The pillar in courses, a hair's breadth apart: broad stones at the corners, and between them on every side a panel that lies a little deeper
  const W = 0.62, D = 0.66, END = 0.21, IN = 0.035;
  const courses = [-0.6, 0.08, 0.74, 1.4, 2.03];
  box(-W + IN + 0.02, W - IN - 0.02, -0.6, 2.03, -D + IN + 0.02, D - IN - 0.02, JOINT);
  courses.slice(1).forEach((top, i) => {
    const y0 = courses[i], y1 = top - 0.008, tone = (k) => (i ? TONES[Math.floor(hash(i, k) * TONES.length)] : WET);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => box(Math.min(a * W, a * (W - END)), Math.max(a * W, a * (W - END)), y0, y1, Math.min(b * D, b * (D - END)), Math.max(b * D, b * (D - END)), tone(k)));
    const x = W - END - 0.006, z = D - END - 0.006;
    box(-x, x, y0, y1, -D + IN, D - IN, i ? tone(5) : WET); box(-W + IN, W - IN, y0, y1, -z, z, i ? tone(6) : WET);
  });
  // The water has iron in it: under the mouth the stone is brown, most of all by the pool, in runs of every length
  for (let i = 0; i < 64; i++) {
    const k = i % 4, x = (hash(i, 1) + hash(i, 2) - 1) * (0.34 - 0.04 * k), wide = 0.03 + 0.06 * hash(i, 3), high = [1.5, 1.2, 0.8, 0.45][k] * (0.45 + 0.55 * hash(i, 4)) * (1 - Math.abs(x)), z = D - IN + 0.002 + 0.0004 * i;
    p.tris([x - wide, WATER, z, x + wide, WATER, z, x + 0.03 * (hash(i, 6) - 0.5), WATER + 0.1 + high, z], RUST[Math.min(4, k + Math.floor(hash(i, 5) * 2))]);
  }
  // The block with the name, a moulding, the slab the machine stands on
  box(-0.585, 0.585, 2.03, 2.44, -0.625, 0.625, TONES[2]); box(-0.575, 0.575, 2.448, 2.6, -0.615, 0.615, STONE); box(-0.57, 0.57, 2.43, 2.45, -0.61, 0.61, JOINT);
  frustum(f, PALE, 2.6, [0.575, 0.615], 2.65, [0.635, 0.68]); box(-0.635, 0.635, 2.65, 2.79, -0.68, 0.68, PALE);
  // The machine: the block he sits on, and in front of it the open frame that carries the wheels
  box(-0.6, 0.55, 2.79, SEAT, -0.6, 0.18, STONE); box(-0.6, -0.12, 2.79, SEAT, 0.18, 0.66, TONES[1]); box(-0.12, 0.55, 2.79, 2.86, 0.18, 0.6, STONE);
  box(-0.42, 0.42, SEAT, 4.06, -0.42, 0.1, TONES[2]);
  box(-0.3, 0.53, SEAT - 0.12, SEAT, 0.42, 0.66, PALE); for (const x of [-0.23, 0.46]) box(x - 0.035, x + 0.035, SEAT, SEAT + 0.03, 0.47, 0.61, EDGE); // a beam across, pegged down
  const beam = (x0, y0, x1, y1, w, z0, z1) => { // of the frame, in the plane of the picture
    const l = Math.hypot(x1 - x0, y1 - y0), m = new THREE.Matrix4().makeRotationZ(Math.atan2(y1 - y0, x1 - x0)).setPosition((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    p.add(new THREE.BoxGeometry(l, w, z1 - z0), STONE, m);
  };
  beam(0.3, SEAT, 0.3, 4.36, 0.2, 0.5, 0.62); beam(-0.17, SEAT - 0.02, 0.27, 4.3, 0.13, 0.5, 0.615);
  beam(0.3, 2.79, 0.3, SEAT - 0.1, 0.2, 0.5, 0.62); beam(-0.27, 2.82, 0.16, SEAT - 0.1, 0.12, 0.5, 0.615);
  p.add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 20), STONE, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0.3, 4.36, 0.56));
  for (const w of WHEELS) wheel(THREE, p, w);
  // The mouths: in front a broad stone lip lined with copper, on both sides a tapering spout
  box(-0.34, 0.34, 1.8, 1.92, D - IN, D + 0.17, PALE);
  for (const e of [-1, 1]) box(Math.min(e * 0.25, e * 0.34), Math.max(e * 0.25, e * 0.34), 1.6, 1.8, D - IN, D + 0.24, PALE);
  const lip = (y0, y1, x0, x1, z, hex) => f.slope([[-x0, D - IN], [x0, D - IN], [x0, z - 0.13], [-x0, z - 0.13]], [[-x1, D - IN], [x1, D - IN], [x1, z], [-x1, z]], y0, y1, hex);
  lip(1.42, 1.6, 0.2, 0.34, D + 0.3, PALE);
  box(-0.34, 0.34, 1.598, 1.604, D - IN, D + 0.295, PALE); box(-0.25, 0.25, 1.604, 1.8, D - IN, D - IN + 0.006, HOLE);
  box(-0.25, 0.25, 1.604, 1.612, D - IN, D + 0.31, COPPER); for (const e of [-1, 1]) box(e * 0.244 - 0.006, e * 0.244 + 0.006, 1.604, 1.79, D - IN, D + 0.245, COPPER);
  for (const e of [-1, 1]) {
    p.limb([e * (W - 0.05), 1.62, 0], [e * SPOUT, 1.63, 0], 0.16, 0.105, STONE, 20);
    p.limb([e * (SPOUT - 0.01), 1.63, 0], [e * (SPOUT + 0.002), 1.63, 0], 0.055, 0.055, HOLE, 12);
  }
  capitals(f, (u, v, d) => [u, 2.2 + v, 0.627 + d], 'POLHEM', 0.018, 0.003, NAME);
  f.done();
}
const SPOUT = 0.98; // m from the middle to the end of the side spouts

/** A wheel with cogs, cut out between its spokes, and a hub on both sides. */
function wheel(THREE, p, { x, y, r, z, deep, teeth, spokes }) {
  const v = (a, q) => new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q), cogs = [], tooth = TAU / teeth;
  for (let i = 0; i < teeth; i++) for (const [t, q] of [[0, r - 0.022], [0.2, r - 0.022], [0.32, r], [0.68, r], [0.8, r - 0.022]]) cogs.push(v((i + t) * tooth, q));
  const shape = new THREE.Shape(cogs), near = r * 0.3, far = r - 0.085;
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * TAU + 0.3, a1 = a0 + TAU / spokes, gap = (q) => 0.03 / q, hole = [];
    for (let k = 0; k <= 8; k++) hole.push(v(a0 + gap(far) + ((a1 - a0 - 2 * gap(far)) * k) / 8, far));
    for (let k = 4; k >= 0; k--) hole.push(v(a0 + gap(near) + ((a1 - a0 - 2 * gap(near)) * k) / 4, near));
    shape.holes.push(new THREE.Path(hole.reverse()));
  }
  p.add(new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 1 }), PALE, new THREE.Matrix4().makeTranslation(x, y, z - deep));
  p.add(new THREE.CylinderGeometry(r - 0.06, r - 0.06, deep - 0.08, 36), EDGE, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z - deep / 2)); // solid behind the spokes, as stone is
  for (const [q, l, hex] of [[0.085, 0.045, PALE], [0.04, 0.075, STONE]]) p.add(new THREE.CylinderGeometry(q, q, deep + 2 * l, 20), hex, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z - deep / 2));
}

/** Two thin streams from the sides, and what drips over the lip in front. */
export function polhemWater() {
  const drops = new Drops();
  for (const e of [-1, 1]) {
    drops.jet({ from: [e * (SPOUT + 0.01), 1.6, 0], speed: [e * 0.55, 0, 0], floor: WATER }, 130, 0.014, 0.03);
    drops.splash([e * (SPOUT + 0.35), WATER, 0], 30, 0.24, 0.1);
  }
  for (let i = 0; i < 170; i++) { const x = [-0.09, -0.05, 0.03, 0.05][i % 4] + 0.02 * (hash(i, 3) - 0.5); drops.drop([x, 1.6, 0.98], [0, 0, 0.08 + 0.05 * hash(i, 5)], WATER, 0.008 + 0.007 * hash(i, 7)); }
  drops.splash([0, WATER, 1.03], 34, 0.26, 0.09);
  return drops;
}

/** The clipped hedge round the garden, open where the paths come in: degrees clockwise from north. For yards.js, which owns the plants. */
const HEDGE = { x: 664.7, z: 233.35, r: 12.42, wide: 0.7, h: 1.15, arcs: [[4, 46], [58, 108], [121, 221], [240, 356]] }; // surveyed from 233 on, but there runs the path of the map
export const polhemHedges = () => HEDGE.arcs.flatMap(([from, to]) => {
  const n = Math.round(((to - from) / 360) * TAU * HEDGE.r / 1.7), step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + (i + 0.5) * step) / 360) * TAU, [dx, , dz] = around(Math.PI - a, HEDGE.r, 0);
    return { x: HEDGE.x + dx, z: HEDGE.z + dz, rot: Math.PI / 2 - a, len: (step / 360) * TAU * (HEDGE.r + HEDGE.wide / 2), kind: 'hedge', luck: 0.35, h: HEDGE.h, wide: HEDGE.wide };
  });
});
/** What a bike runs into there: [x, z, …] in the world. */
export const hedgeRing = ({ x, z, rot, len, wide }) => Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => {
  const u = (a * len) / 2, v = b * (wide / 2 - 0.05);
  return [x + Math.sin(rot) * u + Math.cos(rot) * v, z + Math.cos(rot) * u - Math.sin(rot) * v];
}));

/** The ground under the water, in strips of four corners: terrain-trenches.js opens it. */
export const polhemHoles = () => Array.from({ length: 12 }, (_, i) => [[i, 1], [i + 1, 1], [i + 1, -1], [i, -1]].flatMap(([k, side]) => {
  const a = (k / 24) * TAU, q = R - WIDE + 0.15;
  return [POLHEM.x + Math.cos(a) * q, POLHEM.z + side * Math.sin(a) * q];
}));

/** `sites`: what createSites() returned, without floodlights. */
export function addPolhem(ctx, { group, site, solid }) {
  const { THREE, materials } = ctx, { x, z, rot } = POLHEM, highest = (mean, max) => max, foot = solid(x, z, R + 0.02, 24);
  const granite = materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.5 });
  const basin = site('Polhem, basin', x, z, rot, foot, buildPolhemBasin, highest), inside = (name, build) => site(name, x, z, rot, foot, build, () => basin.position.y);
  const pillar = inside('Polhem', (p) => buildPolhem(THREE, p));
  basin.material = pillar.material = granite;
  group.add(waterMesh(ctx, polhemWater(), inside('Polhem, water', buildPolhemPool), { colour: 'vec3(0.16, 0.19, 0.24)' })); // unlit at night
  (ctx.groundHoles ??= []).push(...polhemHoles());
  const hedges = polhemHedges();
  for (const h of hedges) ctx.addCollider(hedgeRing(h), 'landmark');
  (ctx.hedges ??= []).push(...hedges);
  return pillar;
}
