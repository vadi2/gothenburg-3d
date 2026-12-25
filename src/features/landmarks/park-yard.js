// What stands about in the two work yards by Vedbacken in Slottsskogen. The park's own: five containers where the map has sheds of 2021, pallets before the long shed, red mowers and trailers beside the black one, a skip.
// The farm's, north of it: two rows of goods in the middle, more along the wood in the west, where the map has a shed, orange skips, trailers by the long blue shed.
// Places and colours are the city's aerial photo of 2025, the outline and height of the pale container in the west its survey; how high everything else is, and what the red things and the goods are, are guesses.
// The ground: the two work yards by Vedbacken in pipeline/asphalt_yards.py. The vans: src/features/park-yard-vans.js.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { strip } from './botanical-yard.js';
import { at, edges } from './facade.js';

const CREAM = paint('#cfc8b0', 0), BLUE = paint('#3f7fae', 0), RUST = paint('#8d6a5c', 0), GREY = paint('#8d989f', 0), BROWN = paint('#8a776a', 0), ORANGE = paint('#b9772f', 0), RED = paint('#8e3730', 0), TILE = paint('#a5583c', 0), GREEN = paint('#7f9384', 0);
const DARK = paint('#2c2e2f', 0), PALLET = paint('#a98f68', 0), STEEL = paint('#6f7578', 0), LOADS = ['#8a7355', '#a49a88', '#6d5239', '#b9b4a8'].map((h) => paint(h, 0));
const HIGH = 2.55; // a container

/** A rectangle by its middle, its length, its width and how far its length is turned from east towards south. */
const box = (x, z, long, wide, turn) => { const u = (Math.cos(turn) * long) / 2, v = (Math.sin(turn) * long) / 2; return strip([x - u, z - v], [x + u, z + v], wide / 2); };
const LEAN = -0.33, park = (x, z, long, wide) => box(x, z, long, wide, LEAN); // the way of most things in the park's yard: east by north
const farm = (x, z, long = 1.2, wide = 0.8, turn = -0.1) => box(x, z, long, wide, turn);

export default [yard({
  name: "Containers in the park's work yard", replaces: [-1931.6, 2735.1], from: [-1925, 2735],
  containers: [[[[-1935.7, 2739], [-1937.5, 2734.5], [-1934.8, 2733.4], [-1932.9, 2737.8]], CREAM], [park(-1930.1, 2741.7, 6.1, 2.4), CREAM], [park(-1928.9, 2748.2, 6.1, 2.4), BLUE], [park(-1928, 2750.7, 6.1, 2.4), RUST], [park(-1927.1, 2753.2, 6.1, 2.4), GREY]],
  hut: park(-1931.6, 2745.4, 2.2, 1.9), skips: [[park(-1920, 2749.6, 2.6, 1.7), ORANGE]],
  pallets: [[-1939.2, 2719], [-1937.2, 2717.4], [-1935.6, 2718.6], [-1935.4, 2716.6], [-1933.6, 2716.4], [-1931.8, 2715.6], [-1930.4, 2715]].map(([x, z]) => park(x, z, 1.2, 0.8)),
  machines: [[park(-1914.1, 2720.1, 3, 1.7), RED, DARK], [park(-1913.6, 2723, 3.2, 1.7), RED, RED], [park(-1911.6, 2727.2, 2.2, 1.7), RED]],
}), yard({
  name: "Goods in the farm's work yard", replaces: [-1877.8, 2655.6], from: [-1862, 2660],
  skips: [[farm(-1860.3, 2662.6, 3.2, 1.7, 0.5), TILE], [farm(-1859.1, 2664.6, 3.2, 1.7, 0.5), TILE], [farm(-1857.2, 2666.7, 2.8, 1.7, -0.5), TILE], [farm(-1858.4, 2636.2, 2.4, 1.6), GREEN], [farm(-1855.4, 2636.6, 2.4, 1.6), GREEN]],
  pallets: [farm(-1861.5, 2650.2), farm(-1858.9, 2648.4), farm(-1859, 2650, 1.2, 1.2), farm(-1857.4, 2650.3), farm(-1855.2, 2650), farm(-1861.2, 2652.3), farm(-1858.6, 2652.2, 1.6, 1.2), farm(-1856.4, 2652), farm(-1859.8, 2655.4, 1.2, 2.2), farm(-1856.6, 2654.6, 1.6, 1.4), farm(-1855.9, 2657, 1.6, 1.4), farm(-1859.4, 2658.6, 1.4, 1.6), farm(-1856.8, 2659.6, 1.6, 1.2),
    farm(-1881.2, 2652.4, 2.4, 1), farm(-1877, 2657.4, 1.4, 1.2, 0.3), farm(-1874.4, 2656.2), farm(-1876.6, 2660.4, 3, 0.8, 0.5), farm(-1873.2, 2664.6, 1.2, 0.8, -0.6), farm(-1876.2, 2666, 2.2, 1, -0.6), farm(-1875.6, 2668.6, 1.6, 0.8, 0.4), farm(-1878.4, 2671.6), farm(-1881.2, 2677.6, 2, 1.8, 0.8)],
  machines: [[farm(-1850.4, 2671.9, 3.2, 1.7), STEEL], [farm(-1851.4, 2679.6, 2.6, 1.8), STEEL], [farm(-1847.7, 2660.2, 2.6, 1), ORANGE, DARK]],
})];

/** `skips` and `containers`: [ring, colour]; `machines`: [ring, colour, colour of what stands on the deck, or boards round it]. Rings in metres, x east and z south. */
function yard({ name, replaces, from, containers = [], hut, skips, pallets, machines }) {
  const local = (ring) => ring.map(([x, z]) => [x - from[0], z - from[1]]), all = (list) => list.map(([ring, ...rest]) => [local(ring), ...rest]);
  const things = { containers: all(containers), hut: hut && local(hut), skips: all(skips), pallets: pallets.map(local), machines: all(machines) };
  return {
    name, at: replaces, origin: from, heading: 0, door: [0, 2], open: true, unplanted: true,
    solids: [...[...things.containers, ...things.skips, ...things.machines].map(([r]) => r), ...things.pallets, ...(hut ? [things.hut] : [])], build: (p, f) => build(p, f, things),
  };
}

function build(p, f, { containers, hut, skips, pallets, machines }) {
  const low = (r) => Math.min(...r.map((v) => p.ground(...v))), high = (r) => Math.max(...r.map((v) => p.ground(...v)));
  for (const [r, hex] of containers) { // ribbed sides, doors in the second edge
    const y = high(r);
    p.prism(r, low(r) - 0.1, y + HIGH, hex, hex);
    edges(r).forEach((e, i) => {
      if (i !== 1) for (let t = 0.2; t < e.len - 0.1; t += 0.3) f.block(...at(e, t), ...e.n, 0.14, y + 0.15, y + HIGH - 0.12, 0.035, hex);
      else for (const t of [0.35, 0.75, e.len - 0.75, e.len - 0.35]) f.block(...at(e, t), ...e.n, 0.04, y + 0.1, y + HIGH - 0.1, 0.05, STEEL);
    });
  }
  if (hut) p.prism(hut, low(hut) - 0.1, high(hut) + 2.1, BROWN, BROWN);
  skips.forEach(([r, hex], k) => { // half full
    const top = high(r) + 1.1, inner = p.grow(r, -0.08);
    f.walls(r, low(r) - 0.1, top, hex); f.walls(inner, top - 0.5, top, DARK, true); f.quad(LOADS[(k + 2) % 4], ...inner.map(([x, z], i) => [x, top - 0.45 + 0.25 * hash01(i + 4 * k), z]), [0, 1, 0]);
  });
  pallets.forEach((r, i) => {
    const y = high(r), tall = 0.25 + 0.7 * hash01(i * 7 + 2);
    p.prism(r, low(r) - 0.05, y + 0.14, PALLET, PALLET); p.prism(p.grow(r, -0.08), y + 0.14, y + 0.14 + tall, LOADS[i % 4], LOADS[i % 4]);
  });
  for (const [r, hex, load] of machines) { // a low frame on two dark wheels, its deck, a drawbar
    const y = high(r), [side, end, other] = edges(r), mid = side.len / 2;
    p.prism(p.grow(r, -0.15), y + 0.45, y + 0.6, hex, hex);
    for (const e of [side, other]) { const [x, z] = at(e, mid, -0.08), [q, w] = at(e, mid, -0.26); p.limb([x, y + 0.32, z], [q, y + 0.32, w], 0.32, 0.32, DARK, 12); }
    if (load) p.prism(p.grow(r, -0.45), y + 0.6, y + 0.95, load, hex); else for (const e of edges(p.grow(r, -0.15))) f.block(...at(e, e.len / 2), ...e.n, e.len, y + 0.6, y + 1, 0.04, hex);
    const [a, b] = [at(end, end.len / 2, -0.15), at(end, end.len / 2, 0.7)]; p.limb([a[0], y + 0.5, a[1]], [b[0], y + 0.4, b[1]], 0.04, 0.04, DARK, 5);
  }
}
