// The round garden court on the rock Sörhallsberget, above the brick house by the quay: paving round four raised beds, a parapet towards the river with white brackets outside,
// and the footbridge to the house's stair and lift. The walls of parapet and beds, with their heights, are the city's survey's (Baskarta, as pipeline/plot_edges.py reads it); yards.js would build
// them without the court, so it leaves them out here (ctx.terraceAt). What it is made of, the evergreens, the brackets and the bridge are read off the aerial photos of 2017 to 2025. All CC0.
// Guesses: what grows low on the beds, how high the evergreens are, what the brackets look like from the side, the railing, the door in the tower. The bridge's door is shut, so its mouth stops the bike.
// Drawn with the sculptor of landmarks-river.js, u east, v north, y up from the court. No three.js or ctx here.

import { pointInRing } from '../core/geo.js';

const SETTS = '#a8917f', SOIL = '#6b6350', WALL = '#b9aea1', COPING = '#c9bbac', WHITE = '#e6e6e0', FLOOR = '#5c6365', DOOR = '#3c4447', SHEET = '#8d949a', GREEN = ['#2f4722', '#354f27', '#2a401f'];
const COVER = [[0.2, 0.23, 0.1], [0.16, 0.22, 0.09], [0.24, 0.22, 0.12]]; // as SORTS in features/yards.js
const FLOOR_Y = 0.1, THICK = 0.3, OUT = 1.45; // m: the paving over the ground, which comes in steps of 5 cm; the walls; how far the brackets reach
// Anticlockwise round the court: height, then the inner face. The bridge starts in the gap between the first two, the way up the rock in the one between the last two.
const PARAPETS = [
  { h: 1, line: [[-6.6, 3.2], [-7.4, 0.2], [-7.1, -2.6], [-5.5, -5.4], [-3.4, -7]] },
  { h: 0.6, line: [[-2.1, -7.7], [0.7, -8], [3.3, -7.4], [5.7, -6], [7.8, -3.3]] },
];
const RIMS = [ // low, against the rock: the bike rolls over them, or one could hardly leave the court
  { h: 0.3, line: [[7.1, -2.9], [7.7, -0.1], [7.3, 2.1], [6.3, 4.1], [4.2, 5.9]] },
  { h: 0.3, line: [[2.9, 6.5], [0.7, 6.9], [-2.2, 6.4], [-4.1, 5.2], [-5.8, 2.9]] },
];
const BEDS = [
  [[-1.7, -1.4], [-2.2, -2.3], [-5.1, -0.9], [-4.4, 0.4], [-5.3, 0.9], [-5.9, -0.7], [-5.9, -1.8], [-4.8, -4.1], [-3.9, -5.1], [-3.4, -3.9], [-2.3, -4.4], [-1, -1.7]],
  [[5.1, -1.1], [5, -2], [5.8, -2.4], [6.1, 0.8], [5.5, 2.7], [4, 4.2], [3.3, 3.9], [2.9, 3.1], [3.4, 2.9], [2.8, 1.5], [2.2, 1.6], [1.8, 0.6]],
  [[1.8, 5.4], [1.3, 5.5], [-1.3, 5.2], [-3.2, 4.1], [-4.5, 2.3], [-3.7, 2], [-3.3, 2.9], [0.4, 1.2], [0.9, 2.3], [0.3, 2.5], [1, 4.1], [1.6, 3.8], [2, 4.7]],
  [[4.1, -3.6], [3.5, -4.9], [0.6, -3.6], [1, -2.7], [0.3, -2.4], [-0.9, -5], [0.1, -5.6], [-0.3, -6.6], [1.4, -6.5], [3.9, -5.6], [5, -4]],
];
const BED = 0.35, EVERGREENS = [[-5.4, -0.2], [-4, 2.9], [-1.9, -2.7], [0.3, -3.6], [4.3, -4.7], [5.4, -1.6]]; // one in each arm of a bed
const BRIDGE = { from: [-2.8, -7.3], to: [-5.8, -15.3], half: 0.85 };

export const LOOKOUT = { name: 'Lookout on Sörhallsberget', e: -2606.4, n: -512.1, build };

/** Is this world point on the court? Nothing grows there, and the survey's walls are the model's. */
export const onLookout = (x, z) => Math.hypot(x - LOOKOUT.e, z + LOOKOUT.n) < 8.6;

function build(s, _, ground) {
  const { e, n } = LOOKOUT, world = (ring) => ring.map(([u, v]) => [e + u, n + v]), solids = [];
  s.at(e, n, 0);
  s.photo([WALL, COPING], 'concrete');
  s.cap([...PARAPETS, ...RIMS].flatMap(({ line }) => line), FLOOR_Y, SETTS);
  for (const bed of BEDS) { s.prism(bed, 0, BED, WALL, COPING); s.cap(s.offset(bed, -0.18), BED + 0.02, SOIL); solids.push(world(bed)); }
  for (const { h, line } of PARAPETS) { solids.push(world(wall(s, line, h, (u, v) => ground(e + u, n + v)))); brackets(s, line, h); }
  for (const { h, line } of RIMS) wall(s, line, h, () => 0);
  EVERGREENS.forEach(([u, v], i) => evergreen(s, u, v, 0.66 * tall(i), i));
  bridge(s, solids, world);
  return solids;
}

const tall = (i) => 2.2 + 0.35 * ((i * 7) % 3); // m, an evergreen
const outwards = ([u, v], d) => { const k = 1 + d / Math.hypot(u, v); return [u * k, v * k]; };

/** A wall outside a line, down to the ground below it. Returns its outline. */
function wall(s, line, h, ground) {
  const out = line.map((p) => outwards(p, THICK));
  for (let i = 1; i < line.length; i++) s.prism([line[i - 1], out[i - 1], out[i], line[i]], Math.min(0, ground(...out[i - 1]), ground(...out[i])) - 0.3, h, WALL, COPING);
  return [...out, ...line.toReversed()];
}

/** White brackets every 1.9 m or so along a parapet, joined at their ends. */
function brackets(s, line, h) {
  const lens = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])), all = lens.reduce((a, b) => a + b), many = Math.round(all / 1.9), ends = [];
  for (let k = 0; k <= many; k++) {
    let d = (all * k) / many, i = 0;
    while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
    const t = d / lens[i], p = [0, 1].map((c) => line[i][c] + (line[i + 1][c] - line[i][c]) * t), foot = outwards(p, THICK - 0.04), tip = [...outwards(p, OUT), h - 0.12];
    s.beam([...foot, h - 0.2], tip, 0.07, 0.05, WHITE, 4, true); s.beam([...foot, h - 1.3], tip, 0.05, 0.05, WHITE, 4, true);
    ends.push(tip);
  }
  for (let i = 1; i < ends.length; i++) s.beam(ends[i - 1], ends[i], 0.03, 0.03, WHITE, 4);
}

/** The body of an evergreen, a column that narrows to the top, inside the leaves of lookoutPlants; from afar only this is drawn. */
function evergreen(s, u, v, h, i) {
  const rows = [[0, 0.3], [0.15, 0.42], [0.4, 0.45], [0.65, 0.38], [0.85, 0.24], [1, 0.02]].map(([t, r]) => Array.from({ length: 11 }, (_, k) => {
    const a = ((k % 10) / 10) * 2 * Math.PI;
    return [u + r * Math.cos(a), v + r * Math.sin(a), BED + t * h];
  }));
  s.grid(rows, (r, c) => GREEN[(r * 5 + c * 3 + i) % 3], true);
}

/** What grows on the beds, for ctx.gardenHedges: the evergreens' leaves, and low ground cover with a cushion every 0.7 m where there is room for one. base: the ground at the court's middle, m. */
export function lookoutPlants(base) {
  const plant = (u, v, i, more) => ({ x: LOOKOUT.e + u, z: -(LOOKOUT.n + v), rot: i, len: 0.1, kind: 'shrubs', luck: (i * 0.382) % 1, top: base + BED - 0.05, ...more });
  const plants = EVERGREENS.map(([u, v], i) => plant(u, v, i, { h: tall(i), wide: 0.95, tint: [0.1, 0.19, 0.07] }));
  for (const bed of BEDS) {
    const us = bed.map(([u]) => u), vs = bed.map(([, v]) => v), ring = bed.flat();
    for (let u = Math.min(...us) + 0.35; u < Math.max(...us); u += 0.7) for (let v = Math.min(...vs) + 0.35; v < Math.max(...vs); v += 0.7) {
      const room = [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([a, b]) => pointInRing(u + a, v + b, ring));
      if (room) plants.push(plant(u, v, plants.length, { h: 0.4, wide: 0.7, loose: true, tint: COVER[plants.length % COVER.length] }));
    }
  }
  return plants;
}

function bridge(s, solids, world) {
  const { from, to, half } = BRIDGE, len = Math.hypot(to[0] - from[0], to[1] - from[1]), d = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const P = (t, o, y) => [from[0] + d[0] * t - d[1] * o, from[1] + d[1] * t + d[0] * o, y], flat = ([u, v]) => [u, v];
  const ring = [P(0, -half), P(len, -half), P(len, half), P(0, half)].map(flat);
  s.prism(ring, -0.1, 0.08, WHITE, FLOOR, WHITE);
  for (const o of [-half + 0.12, half - 0.12]) {
    s.beam(P(0, o, -0.28), P(len, o, -0.28), 0.17, 0.17, WHITE, 4);
    s.railing([flat(P(0, o)), flat(P(len, o))], 0.08, 1.15, WHITE, 1.4, true);
    s.bars(P(0, o, 0.12), P(len, o, 0.12), P(len, o, 1.2), P(0, o, 1.2), WHITE);
  }
  // The door's frame stands half a metre out from the tower, square to the bridge.
  s.prism([P(len - 0.35, -half), P(len + 0.3, -half), P(len + 0.3, half), P(len - 0.35, half)].map(flat), 0, 2.45, WHITE, SHEET);
  s.quad(P(len - 0.37, 0.7, 0.08), P(len - 0.37, -0.7, 0.08), P(len - 0.37, -0.7, 2.2), P(len - 0.37, 0.7, 2.2), DOOR, true);
  solids.push(world(ring));
}
