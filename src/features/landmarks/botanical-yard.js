// The working yard of the Botanical Garden, east of its pavilion: bays of soil, sand and gravel between walls, a grey roof on posts over the middle, rows of pallets with stone along the wood,
// containers, coils of yellow pipe, and two small stores. The large roof, the larger store, the fence behind the bays and the wall under the large roof are the city's survey (Baskarta), everything else its aerial
// photo of 2025. How high walls, heaps and loads are, what stands below the roofs, and what lies on which pallet are guesses. The gravel: "the garden's working yard" in pipeline/asphalt_yards.py.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, beam, edges, wall } from './facade.js';

const SHEET = paint('#7f8b94', 'roofing'), RIM = paint('#c9cdcf', 0), BELLY = paint('#8c9194', 0), STEEL = paint('#8a9093', 0), CONCRETE = paint('#a19e95', 'concrete'), BOARDS = paint('#5f5f59', 'wood');
const PALLET = paint('#a98f68', 0), IRON = paint('#3f4a44', 0), INSIDE = paint('#2c2e2c', 0), PIPE = paint('#d8c62a', 0), DOOR = paint('#4b4f4c', 0);
const SOIL = paint('#3a2e25', 0), SAND = paint('#c2a780', 0), GRAVEL = paint('#a59c8f', 0), CHIPS = paint('#6d5239', 0);
const LOADS = [['#b9b4a8', 'granite'], ['#a8a49b', 'granite'], ['#c7a586', 'granite'], ['#9b8f80', 'step'], ['#d9d9d3', 0], ['#8a7355', 'wood']].map(([hex, like]) => paint(hex, like));
const UP = [0, 1, 0], DOWN = [0, -1, 0];

// Everything in the metres of the map, x east and z south, less this point.
const FROM = [-645, 2975], local = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]);
const ROOF = local([[-660.5, 3008.4], [-656.5, 3014], [-645.5, 3006.5], [-644.3, 2999.3], [-645.4, 2997.8]]), TOPS = [5.13, 4.53, 4.43, 5.03, 5.13]; // m over the ground below its middle, 37.7 m above the sea
const POSTS = local([[-659.6, 3008.6], [-654.8, 3005.2], [-650, 3001.8], [-645.5, 2998.7]]), BACK = local([[-656.6, 3013.7], [-645.8, 3006.2]]); // it rests on the wall in the south
const BAYS = local([[-664.4, 2991.7], [-646.6, 2979.6]]), ENDS = [0, 0.17, 0.33, 0.48, 0.63, 0.79, 1], FILL = [CHIPS, GRAVEL, SOIL, GRAVEL, SAND, SOIL], LONG = 5, HIGH = 1.7;
const STORES = [[local([[-623, 2936.3], [-624.7, 2929.6], [-618, 2927.9], [-616.3, 2934.6]]), 4.75, 4.05, 0], [local([[-644.6, 2968.3], [-643.4, 2963.6], [-641.2, 2964.2], [-642.4, 2968.9]]), 2.5, 2.2, 2]]; // height along the side from the first corner to the second, and across; the side with the door
const ROWS = Array.from({ length: 15 }, (_, i) => 2937.3 + i * 1.5), WEST = -628.6, PLACES = 6; // rows of pallets, z; from where; how many in each
const BINS = local([[-634.7, 2967.2], [-631.6, 2964.7], [-628.7, 2964.7]]), COILS = local([[-624.4, 2963.3], [-626.6, 2965.8]]);
/** The line a-b as a ring, `d` metres to either side of it. */
export const strip = ([ax, az], [bx, bz], d) => { const l = Math.hypot(bx - ax, bz - az), nx = ((bz - az) / l) * d, nz = (-(bx - ax) / l) * d; return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]; };
const square = ([x, z], r, s = r) => [[x - r, z - s], [x + r, z - s], [x + r, z + s], [x - r, z + s]];
const [back] = edges(BAYS), INTO = back.n.map((v) => v * Math.sign(back.n[1])); // out of the bays, to the south-east
const between = ENDS.map((t) => { const a = at(back, back.len * t); return [a, [a[0] + INTO[0] * LONG, a[1] + INTO[1] * LONG]]; });
const heaps = between.slice(1).map((b, k) => { const a = between[k], far = ([p, q]) => p.map((v, i) => v + (q[i] - v) * 0.75); return [a[0], b[0], far(b), far(a)]; }); // as far as they are too high to ride over
const pallets = local([[WEST - 0.6, ROWS[0] - 0.6], [WEST + PLACES * 1.25, ROWS.at(-1) + 0.6]]);

export default [{
  name: "The Botanical Garden's working yard", at: [-651, 3007], gone: [[-620.5, 2930.6]], origin: FROM, heading: 0, door: [5, 15], open: true, unplanted: true,
  solids: [strip(...BAYS, 0.2), ...between.map((b) => strip(...b, 0.15)), ...heaps, ...POSTS.map((c) => square(c, 0.15)), strip(...BACK, 0.2), ...STORES.map(([ring]) => ring), ...BINS.map((c) => square(c, 1.2, 0.9)),
    [pallets[0], [pallets[1][0], pallets[0][1]], pallets[1], [pallets[0][0], pallets[1][1]]]],
  build,
}];

function build(p, f) {
  bays(p, f); bigRoof(p, f);
  for (const one of STORES) store(p, f, ...one);
  stock(p, f);
}

function bays(p, f) {
  const slab = (a, b, d, high) => { const ring = strip(a, b, d), y = Math.min(p.ground(...a), p.ground(...b)); p.prism(ring, y - 0.6, Math.max(p.ground(...a), p.ground(...b)) + high, CONCRETE, CONCRETE); };
  slab(...BAYS, 0.15, HIGH);
  for (const b of between) slab(...b, 0.12, HIGH - 0.3);
  for (let k = 0; k + 1 < between.length; k++) {
    const [[a, a1], [b, b1]] = [between[k], between[k + 1]], n = 5, m = 6, top = 0.85 + 0.45 * hash01(k * 7 + 3);
    const spot = (i, j) => { // i across the bay, j out of it
      const u = i / n, v = (j / m) * (0.8 + 0.2 * hash01(k * 31 + i)), x = a[0] + (b[0] - a[0]) * u + (a1[0] - a[0]) * v, z = a[1] + (b[1] - a[1]) * u + (a1[1] - a[1]) * v;
      return [x, p.ground(x, z) + (j === m ? -0.05 : top * (1 - (j / m) ** 1.5) + (hash01(k * 97 + i * 13 + j * 5) - 0.5) * 0.16), z];
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) f.quad(FILL[k], spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1), UP);
  }
}

function bigRoof(p, f) {
  const mid = [0, 1].map((k) => ROOF.reduce((s, v) => s + v[k], 0) / ROOF.length), y0 = p.ground(...mid), up = (i, d) => [ROOF[i][0], y0 + TOPS[i] + d, ROOF[i][1]];
  for (let i = 1; i < 4; i++) { f.tri(SHEET, up(0, 0), up(i, 0), up(i + 1, 0), UP); f.tri(BELLY, up(0, -0.25), up(i, -0.25), up(i + 1, -0.25), DOWN); }
  edges(ROOF).forEach(({ n }, i) => { const k = (i + 1) % 5; f.quad(RIM, up(i, -0.25), up(k, -0.25), up(k, 0), up(i, 0), [n[0], 0, n[1]]); });
  for (const [x, z] of POSTS) p.limb([x, p.ground(x, z) - 0.3, z], [x, y0 + 4.83, z], 0.11, 0.11, STEEL, 8);
  for (let i = 0; i + 1 < POSTS.length; i++) beam(p, [POSTS[i][0], y0 + 4.75, POSTS[i][1]], [POSTS[i + 1][0], y0 + 4.75, POSTS[i + 1][1]], 0.2, STEEL);
  const ring = strip(...BACK, 0.2);
  p.prism(ring, Math.min(...BACK.map((v) => p.ground(...v))) - 0.6, y0 + 4.21, BOARDS, BOARDS);
}

/** A small house under a roof that leans one way: `hi` along its first side, `lo` along the one across. The door is in the side `gate`. */
function store(p, f, ring, hi, lo, gate) {
  const y = Math.max(...ring.map((v) => p.ground(...v))), foot = Math.min(...ring.map((v) => p.ground(...v))) - 0.5, heights = [hi, hi, lo, lo], up = (i, d) => [ring[i][0], y + heights[i] + d, ring[i][1]];
  f.quad(SHEET, up(0, 0.12), up(1, 0.12), up(2, 0.12), up(3, 0.12), UP);
  edges(ring).forEach((e, i) => {
    const k = (i + 1) % 4, n = [e.n[0], 0, e.n[1]];
    f.quad(BOARDS, [e.a[0], foot, e.a[1]], [e.b[0], foot, e.b[1]], up(k, 0), up(i, 0), n);
    f.quad(RIM, up(i, 0), up(k, 0), up(k, 0.12), up(i, 0.12), n);
  });
  const front = edges(ring)[gate];
  f.block(...at(front, front.len / 2), ...front.n, Math.min(2.4, front.len - 0.8), y - 0.1, y + Math.min(3, heights[gate] - 0.3), 0.05, DOOR);
}

function stock(p, f) {
  ROWS.forEach((world, r) => {
    const z = world - FROM[1], kind = Math.floor(hash01(r * 5 + 1) * LOADS.length); // a row is mostly of one sort
    for (let i = 0; i < PLACES; i++) {
      const n = r * PLACES + i, luck = hash01(n * 11 + 5), x = WEST - FROM[0] + i * 1.25 + 0.1 * (hash01(n * 3) - 0.5), y = p.ground(x, z);
      if (luck < 0.1) continue;
      for (const d of [-0.33, 0, 0.33]) p.block(x - 0.55, x + 0.55, y - 0.1, y + 0.11, z + d - 0.05, z + d + 0.05, PALLET);
      p.block(x - 0.55, x + 0.55, y + 0.11, y + 0.14, z - 0.4, z + 0.4, PALLET);
      const high = 0.2 + 0.75 * hash01(n * 17 + 2), wide = 0.4 + 0.12 * luck, hex = LOADS[luck < 0.7 ? kind : Math.floor(hash01(n * 23) * LOADS.length)];
      if (luck < 0.18) continue;
      const cut = x - wide + 2 * wide * (0.3 + 0.4 * hash01(n * 29)), low = high * (0.35 + 0.65 * hash01(n * 37)); // two stacks, the second one lower
      p.block(x - wide, cut - 0.02, y + 0.14, y + 0.14 + high, z - 0.36, z + 0.36, hex);
      p.block(cut + 0.02, x + wide, y + 0.14, y + 0.14 + low, z - 0.33, z + 0.34, hex);
    }
  });
  for (const c of BINS) {
    const ring = square(c, 1.2, 0.9), y = p.ground(...c), wide = square(c, 1.12, 0.82);
    for (const e of edges(ring)) { wall(f, e, y - 0.1, y + 1.2, IRON); }
    for (const e of edges(wide)) f.quad(INSIDE, [e.a[0], y + 0.1, e.a[1]], [e.b[0], y + 0.1, e.b[1]], [e.b[0], y + 1.2, e.b[1]], [e.a[0], y + 1.2, e.a[1]], [-e.n[0], 0, -e.n[1]]);
    ring.forEach((a, i) => { const k = (i + 1) % 4; f.quad(IRON, [a[0], y + 1.2, a[1]], [ring[k][0], y + 1.2, ring[k][1]], [wide[k][0], y + 1.2, wide[k][1]], [wide[i][0], y + 1.2, wide[i][1]], UP); });
    f.quad(INSIDE, ...wide.map(([x, z]) => [x, y + 0.1, z]), UP);
  }
  for (const [x, z] of COILS) for (let k = 0; k < 4; k++) { // pipe, wound up and laid flat
    const y = p.ground(x, z) + 0.07 + k * 0.1, r = 0.85 - 0.04 * (k % 2), spot = (i) => [x + Math.cos((i * Math.PI) / 7) * r, y, z + Math.sin((i * Math.PI) / 7) * r];
    for (let i = 0; i < 14; i++) p.limb(spot(i), spot(i + 1), 0.05, 0.05, PIPE, 5);
  }
}
