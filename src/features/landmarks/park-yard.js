// What stands about in the park's work yard by Vedbacken in Slottsskogen: five containers where the map has sheds of 2021, pallets before the long shed, red mowers and trailers beside the black one, a skip.
// Places and colours are the city's aerial photo of 2025, the outline and height of the pale container in the west its survey; how high everything else is, and what the red things are, are guesses.
// The ground: "work yard of the park by Vedbacken" in pipeline/asphalt_yards.py. The vans: src/features/park-yard-vans.js.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges } from './facade.js';

const CREAM = paint('#cfc8b0', 0), BLUE = paint('#3f7fae', 0), RUST = paint('#8d6a5c', 0), GREY = paint('#8d989f', 0), BROWN = paint('#8a776a', 0), ORANGE = paint('#b9772f', 0), RED = paint('#8e3730', 0);
const DARK = paint('#2c2e2f', 0), PALLET = paint('#a98f68', 0), STEEL = paint('#6f7578', 0), LOADS = ['#8a7355', '#a49a88', '#6d5239', '#b9b4a8'].map((h) => paint(h, 0));
const FROM = [-1925, 2735], local = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]);
/** A rectangle by its middle, its length, its width and how far its length is turned from east towards south. */
const box = (x, z, long, wide, turn) => { const c = Math.cos(turn), s = Math.sin(turn); return local([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * long * c - v * wide * s) / 2, z + (u * long * s + v * wide * c) / 2])); };
const LEAN = -0.33; // the way of most things here: east by north
const CONTAINERS = [[local([[-1937.5, 2734.5], [-1934.8, 2733.4], [-1932.9, 2737.8], [-1935.7, 2739]]), CREAM], [box(-1930.1, 2741.7, 6.1, 2.4, LEAN), CREAM],
  [box(-1928.9, 2748.2, 6.1, 2.4, LEAN), BLUE], [box(-1928, 2750.7, 6.1, 2.4, LEAN), RUST], [box(-1927.1, 2753.2, 6.1, 2.4, LEAN), GREY]];
const HUT = [box(-1931.6, 2745.4, 2.2, 1.9, LEAN), 2.1, BROWN], SKIP = [box(-1920, 2749.6, 2.6, 1.7, LEAN), 1.1, ORANGE], HIGH = 2.55;
const PALLETS = [[-1939.2, 2719], [-1937.2, 2717.4], [-1935.6, 2718.6], [-1935.4, 2716.6], [-1933.6, 2716.4], [-1931.8, 2715.6], [-1930.4, 2715]].map(([x, z]) => box(x, z, 1.2, 0.8, LEAN));
const MACHINES = [[-1912.2, 2719.8, 3], [-1911.9, 2722.8, 3.2], [-1911.6, 2727.2, 2.2]].map(([x, z, l]) => box(x, z, l, 1.7, LEAN));

export default [{
  name: "Containers in the park's work yard", at: [-1931.6, 2735.1], origin: FROM, heading: 0, door: [0, 2], open: true, unplanted: true,
  solids: [...CONTAINERS.map(([r]) => r), HUT[0], SKIP[0], ...PALLETS, ...MACHINES], build,
}];

function build(p, f) {
  const low = (r) => Math.min(...r.map((v) => p.ground(...v))), high = (r) => Math.max(...r.map((v) => p.ground(...v)));
  for (const [r, hex] of CONTAINERS) { // ribbed sides, doors in the eastern end
    const y = high(r);
    p.prism(r, low(r) - 0.1, y + HIGH, hex, hex);
    edges(r).forEach((e, i) => {
      if (i !== 1) for (let t = 0.2; t < e.len - 0.1; t += 0.3) f.block(...at(e, t), ...e.n, 0.14, y + 0.15, y + HIGH - 0.12, 0.035, hex);
      else for (const t of [0.35, 0.75, e.len - 0.75, e.len - 0.35]) f.block(...at(e, t), ...e.n, 0.04, y + 0.1, y + HIGH - 0.1, 0.05, STEEL);
    });
  }
  { const [r, tall, hex] = HUT; p.prism(r, low(r) - 0.1, high(r) + tall, hex, hex); }
  { // the skip, half full
    const [r, tall, hex] = SKIP, y = high(r), inner = p.grow(r, -0.08);
    f.walls(r, low(r) - 0.1, y + tall, hex); f.walls(inner, y + tall - 0.5, y + tall, DARK, true); f.quad(LOADS[2], ...inner.map(([x, z], i) => [x, y + tall - 0.45 + 0.25 * hash01(i), z]), [0, 1, 0]);
  }
  PALLETS.forEach((r, i) => {
    const y = high(r), tall = 0.25 + 0.7 * hash01(i * 7 + 2);
    p.prism(r, low(r) - 0.05, y + 0.14, PALLET, PALLET); p.prism(p.grow(r, -0.08), y + 0.14, y + 0.14 + tall, LOADS[i % 4], LOADS[i % 4]);
  });
  MACHINES.forEach((r, i) => { // a low red frame on two dark wheels, its deck, a drawbar
    const y = high(r), [side, end, other] = edges(r), mid = side.len / 2;
    p.prism(p.grow(r, -0.15), y + 0.45, y + 0.6, RED, RED);
    for (const e of [side, other]) { const [x, z] = at(e, mid, -0.08), [q, w] = at(e, mid, -0.26); p.limb([x, y + 0.32, z], [q, y + 0.32, w], 0.32, 0.32, DARK, 12); }
    if (i < 2) p.prism(p.grow(r, -0.45), y + 0.6, y + 0.95, i ? RED : DARK, RED); else for (const e of edges(p.grow(r, -0.15))) f.block(...at(e, e.len / 2), ...e.n, e.len, y + 0.6, y + 1, 0.04, RED);
    const [a, b] = [at(end, end.len / 2, -0.15), at(end, end.len / 2, 0.7)]; p.limb([a[0], y + 0.5, a[1]], [b[0], y + 0.4, b[1]], 0.04, 0.04, DARK, 5);
  });
}
