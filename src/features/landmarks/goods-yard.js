// Two things round the hospital's goods yard in Änggården: the garden on the roof between two wings, and the coolers behind the low wing.
// The outline of the garden, the height of its roof and of its rim, and the outlines and heights of the coolers are the city's survey (Baskarta); beds, paving, tent, pergola and roof lights are its aerial photos of 2021 and 2025.
// Guesses: what grows in the beds, the walls and windows below the garden, the rail, how high tent and pergola are, and the fence round the coolers. docs/reference/anggarden.md
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { strip } from './botanical-yard.js';
import { at, edges } from './facade.js';
import { shrub } from './planters.js';
import { hills, SEDUM } from './roof-garden.js';

const WALL = paint('#cdb992', 'yellow'), FOOT = paint('#8f8b82', 'step'), RIM = paint('#d5d6d3', 0), FELT = paint('#76746c', 'step'), PAVING = paint('#746f67', 'step'), EARTH = paint('#5d5440', 0), TENT = paint('#e4e5e2', 0);
const TIMBER = paint('#77695a', 'wood'), IRON = paint('#3b4042', 0), GLASS = paint('#8ea3ad', 0), STEEL = paint('#b3b8ba', 0), FAN = paint('#4a5054', 0), BLUE = paint('#3f73b8', 0), POST = paint('#8b9193', 0);
const UP = [0, 1, 0];
const local = ([x0, z0], ring) => ring.map(([x, z]) => [x - x0, z - z0]);
const turned = ([x, z], w, d, a) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) / 2, z + (u * Math.sin(a) + v * Math.cos(a)) / 2]);
const round = ([x, z], r, n = 18) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI)]);
const fan = (f, hex, ring, y) => { for (let i = 1; i + 1 < ring.length; i++) f.tri(hex, ...[ring[0], ring[i], ring[i + 1]].map(([x, z]) => [x, y, z]), UP); };

// The garden. y = 0 is the edge of the roof, 46.3 m above the sea; the street in the north lies 7 m lower, and in the south the garden runs up into the wood.
const ROOF = [-189, 2973], here = (ring) => local(ROOF, ring);
const OUT = here([[-192.7, 2947.5], [-167.7, 2948.5], [-169.8, 2999.2], [-210.3, 2983.3], [-207, 2970], [-186.7, 2962.7]]);
const COURT = here([[-187, 2964], [-168.5, 2958.6], [-169.1, 2992], [-173, 2993], [-181.3, 2987], [-189, 2985.8], [-198, 2984], [-203, 2978], [-201, 2972.4], [-191.3, 2969]]); // paved, corner by corner round its middle
const DECK = here([[-192.7, 2947.5], [-167.7, 2948.5], [-168.2, 2957.6], [-187.5, 2960.7]]); // bare felt
const BEDS = here([[-177.2, 2968.2], [-176.6, 2980.8], [-192.7, 2978]]), SIZES = [3.2, 4, 4], [HUT, PERGOLA, LIGHT] = here([[-187.8, 2967], [-179.6, 2960.3], [-202, 2981.4]]), BENCHES = here([[-178, 2973], [-171.2, 2971.8], [-190.6, 2972.8], [-186.3, 2973.2]]);
const EDGE = here([[-184.6, 2961.6], [-182.6, 2963.4], [-176.4, 2959.6], [-174, 2959.6], [-171.5, 2958.8], [-190.6, 2966], [-194, 2966.8], [-197, 2968.4], [-200.5, 2969.6], [-204, 2972.6], [-205.6, 2976.4], [-203.8, 2982.6], [-198, 2985.8], [-192.4, 2987.4], [-187, 2988], [-181, 2990.4], [-176.4, 2994], [-172, 2996.6]]); // shrubs between paving and rim
const RIMS = [[OUT[0], OUT[1]], [OUT[5], OUT[0]]], RAILS = [[[0, 1].map((k) => OUT[3][k] * 0.6 + OUT[4][k] * 0.4), OUT[4]], [OUT[4], OUT[5]]]; // where it drops; the southern end of the short western side is still level with the wood

// The coolers: two rows of fans in frames behind a fence, and the blue cover over their pump house.
const PLANT = [-80, 3029], there = (ring) => local(PLANT, ring);
const ROWS = [there([[-84.8, 3024], [-73.7, 3028], [-74.5, 3030], [-85.6, 3026]]), there([[-85.2, 3028.4], [-74.1, 3032.7], [-74.9, 3034.8], [-86, 3030.5]])], PUMPS = there([[-85.8, 3023.9], [-87.9, 3029.3], [-90.1, 3028.4], [-88, 3023]]);
const FENCE = there([[-86.5, 3020.7], [-84.9, 3021.5], [-70.9, 3026.9], [-75, 3037.7], [-93.4, 3030.6]]);

export default [
  { name: 'The garden on the roof of the hospital', at: ROOF, origin: ROOF, heading: 0, sea: 46.3, fine: true, build: garden,
    open: true, unplanted: true, tall: 3, deck: { ring: OUT, y: 0.1 }, // one rides in from the wood: only what stands in it stops the bike, and the rails where it drops
    solids: [...BEDS.map((o, i) => round(o, SIZES[i], 12)), turned(HUT, 5, 4.4, -0.36), turned(LIGHT, 2.8, 1.6, 0)],
    fences: [...RIMS, ...RAILS].map(([a, b]) => strip(a, b, 0.16)).concat(BENCHES.map((o, i) => turned(o, 2, 0.5, i * 0.7)), turned(PERGOLA, 3.8, 3.4, -0.36).map((o) => turned(o, 0.2, 0.2, 0))) },
  { name: "The hospital's coolers", at: [-80, 3027], gone: [[-80, 3032], [-88, 3026]], origin: PLANT, heading: 0, door: [-6, -6], solids: [...ROWS, PUMPS], fences: FENCE.slice(1).map((b, i) => strip(FENCE[i], b, 0.05)), build: coolers },
];

/** Lays a ring that `mid` sees all of over the garden: flat as the roof, and up with the hill where that is higher. hex: a colour, or one for each spot. */
function drape(p, f, hex, ring, mid, lift) {
  const P = (x, z) => [x, level(p, x, z) + lift, z];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], n = Math.ceil(Math.max(Math.hypot(a[0] - mid[0], a[1] - mid[1]), Math.hypot(b[0] - mid[0], b[1] - mid[1]), Math.hypot(a[0] - b[0], a[1] - b[1])) / 1.1);
    const Q = (u, v) => P(...[0, 1].map((k) => mid[k] + ((a[k] - mid[k]) * u + (b[k] - mid[k]) * v) / n)), tri = (A, B, C) => f.tri(typeof hex === 'string' ? hex : hex((A[0] + B[0] + C[0]) / 3, (A[2] + B[2] + C[2]) / 3), A, B, C, UP);
    for (let u = 0; u < n; u++) for (let v = 0; u + v < n; v++) { tri(Q(u, v), Q(u + 1, v), Q(u, v + 1)); if (u + v + 1 < n) tri(Q(u + 1, v), Q(u + 1, v + 1), Q(u, v + 1)); }
  });
}
const level = (p, x, z) => Math.max(0, p.ground(x, z));
const planted = (x, z) => SEDUM[Math.min(15, Math.floor(16 * (0.55 * hills(x, z, 6, 61) + 0.45 * hills(x, z, 1.7, 64))))];

function garden(p, f) {
  p.prism(OUT, -9, -6.6, FOOT, FOOT);
  f.walls(OUT, -6.6, 0.1, WALL);
  drape(p, f, planted, OUT, OUT[5], 0.04); // from the inner corner, which sees all the others
  fan(f, FELT, DECK, 0.16);
  drape(p, f, PAVING, COURT, [0, 1].map((k) => COURT.reduce((s, v) => s + v[k], 0) / COURT.length), 0.1);
  const [north, , , , , west] = edges(OUT);
  for (const [e, rows, n] of [[north, [-5.6, -2.6], 7], [west, [-2.6], 4]]) for (const y of rows) f.row(e, n, y, 1.7, 1.45, { bars: [1, 0], fw: 0.07, margin: 1.2, lit: 0.3 });
  for (const [a, b] of [...RIMS, ...RAILS]) p.prism(strip(a, b, 0.16), -0.1, 0.4, RIM, RIM); // the pale rim
  for (const [a, b] of RAILS) { // and a rail where one may walk
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.8), P = (i, y) => [a[0] + ((b[0] - a[0]) * i) / n, y, a[1] + ((b[1] - a[1]) * i) / n];
    for (let i = 0; i <= n; i++) p.limb(P(i, 0.3), P(i, 1.3), 0.02, 0.02, IRON, 5);
    for (const y of [0.7, 1, 1.3]) p.limb(P(0, y), P(n, y), 0.018, 0.018, IRON, 5);
  }
  BEDS.forEach((o, i) => {
    const r = SIZES[i], y = level(p, ...o);
    p.prism(round(o, r), y - 0.5, y + 0.3, FOOT, FOOT); fan(f, EARTH, round(o, r - 0.18), y + 0.31);
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4, d = (r - 0.75) * Math.sqrt(hash01(i * 31 + k * 7 + 2)), tall = 0.5 + 0.8 * hash01(i * 17 + k * 3);
      if (i || d > 1.7) shrub(f, [o[0] + d * Math.cos(a), y + 0.28, o[1] + d * Math.sin(a)], tall, 0.4 + 0.35 * hash01(k * 5 + i), (k * 7 + i) % 4, i * 40 + k);
    }
  });
  EDGE.forEach(([x, z], k) => shrub(f, [x, level(p, x, z), z], 0.7 + 0.9 * hash01(k * 3 + 1), 0.5 + 0.4 * hash01(k * 5), (k * 3) % 4, 200 + k));
  for (const [o, a] of [[BEDS[0], 0.05], [LIGHT, 0]]) { const y = level(p, ...o); p.prism(turned(o, 2.8, 1.6, a), y - 0.3, y + 0.75, RIM, RIM); fan(f, GLASS, turned(o, 2.4, 1.2, a), y + 0.77); }
  tent(f, HUT, -0.36);
  const roof = turned(PERGOLA, 3.8, 3.4, -0.36);
  for (const [x, z] of roof) p.limb([x, 0, z], [x, 2.5, z], 0.06, 0.06, TIMBER, 4);
  for (let i = 0; i <= 8; i++) { const mix = (a, b) => [a[0] + ((b[0] - a[0]) * i) / 8, 2.5 + 0.04 * (i % 2), a[1] + ((b[1] - a[1]) * i) / 8]; p.limb(mix(roof[0], roof[1]), mix(roof[3], roof[2]), 0.045, 0.045, TIMBER, 4); p.limb(mix(roof[0], roof[3]), mix(roof[1], roof[2]), 0.045, 0.045, TIMBER, 4); }
  for (const [i, o] of BENCHES.entries()) {
    const y = level(p, ...o) + 0.1, a = i * 0.7;
    p.prism(turned(o, 2, 0.5, a), y + 0.38, y + 0.44, TIMBER, TIMBER);
    for (const d of [-0.7, 0.7]) p.prism(turned([o[0] + d * Math.cos(a), o[1] + d * Math.sin(a)], 0.08, 0.44, a), y - 0.1, y + 0.38, IRON, IRON);
  }
}

/** A white tent with upright sides and a low round roof. */
function tent(f, o, a) {
  const steps = [[5, 4.4, 0], [5, 4.4, 2.1], [4.3, 3.7, 2.7], [2.4, 2, 3.1], [0.2, 0.2, 3.2]].map(([w, d, y]) => turned(o, w, d, a).map(([x, z]) => [x, y, z]));
  for (let k = 0; k + 1 < steps.length; k++) for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, [A, B] = [steps[k][i], steps[k][j]];
    f.quad(TENT, A, B, steps[k + 1][j], steps[k + 1][i], [(A[0] + B[0]) / 2 - o[0], k ? 2 : 0, (A[2] + B[2]) / 2 - o[1]]);
  }
}

function coolers(p, f) {
  const TALL = 1.65;
  for (const ring of ROWS) {
    const y = Math.max(...ring.map((v) => p.ground(...v))), P = (u, v) => [0, 1].map((k) => (ring[0][k] * (1 - u) + ring[1][k] * u) * (1 - v) + (ring[3][k] * (1 - u) + ring[2][k] * u) * v);
    p.prism(ring, y + 0.45, y + TALL, STEEL, STEEL);
    for (const c of ring) p.limb([c[0], p.ground(...c) - 0.3, c[1]], [c[0], y + 0.5, c[1]], 0.06, 0.06, POST, 4);
    for (let i = 0; i < 10; i++) for (const v of [0.27, 0.73]) { const o = P((i + 0.5) / 10, v), r = 0.44; p.prism(round(o, r, 10), y + TALL, y + TALL + 0.16, POST, FAN); }
    for (const e of [0, 2].map((i) => edges(ring)[i])) for (let k = 0; k < 10; k++) f.block(...at(e, (e.len * (k + 0.5)) / 10), ...e.n, e.len / 10 - 0.12, y + 0.55, y + TALL - 0.12, 0.02, FAN);
  }
  const y = Math.min(...PUMPS.map((v) => p.ground(...v)));
  p.prism(PUMPS, y - 0.4, y + 2.35, STEEL, STEEL); p.prism(p.grow(PUMPS, 0.12), y + 2.35, y + 2.5, BLUE, BLUE);
  FENCE.slice(1).forEach((b, i) => { // steel mesh between posts
    const a = FENCE[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5)), P = (t, h) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, p.ground(x, z) + h, z]; };
    for (let k = 0; k <= n; k++) p.limb(P(k / n, -0.3), P(k / n, 2), 0.03, 0.03, POST, 5);
    for (let k = 0; k < n; k++) for (const h of [0.08, 1, 1.95]) p.limb(P(k / n, h), P((k + 1) / n, h), 0.015, 0.015, POST, 4);
    for (let k = 0, many = Math.round(l / 0.16); k < many; k++) p.limb(P(k / many, 0.08), P(k / many, 1.95), 0.006, 0.006, POST, 3);
  });
}
