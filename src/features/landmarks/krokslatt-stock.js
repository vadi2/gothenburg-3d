// What lies in the yard of the works on Mölndalsvägen, 1005,2575 (T53): bundles of pipe, a long rack with pallets, planks and crates along the wood, a container. The map has a house here where the city's
// aerial photo of 2025 shows only pipes and the container. Places and colours are that photo's; how high things are, and what lies in the rack, are guesses.
// The ground: "yard of the works on Mölndalsvägen" in pipeline/asphalt_yards.py. See docs/reference/krokslatt-yards.md.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';

const SHEET = paint('#8797a1', 0), BLUE = paint('#3f6f9c', 0), DARK = paint('#33383a', 0), WHITE = paint('#d3d4cf', 0), STEEL = paint('#8b9194', 0), PALLET = paint('#a98f68', 0), RUST = paint('#a8623c', 0), ORANGE = paint('#cf7a3a', 0), RED = paint('#b3453a', 0), PLANK = paint('#c7a27c', 'wood'), GREY = paint('#8e877c', 'wood');
const FROM = [995, 2578];
/** A rectangle round (x, z), `w` along the direction `turn` (radians from east to south) and `d` across it. */
const spot = (x, z, w, d, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x - FROM[0] + (u * c - v * s) / 2, z - FROM[1] + (u * s + v * c) / 2]); };

const CONTAINER = spot(987.4, 2575.3, 6, 2.5, -0.1);
const PIPES = [[984.2, 2567.2, STEEL, 0.1], [985.4, 2568.8, RUST, 0.06], [986.6, 2570.2, ORANGE, 0.08], [987.2, 2571.6, DARK, 0.06]].map(([x, z, hex, r]) => ({ ring: spot(x, z, 6, 1.1, -0.17), hex, r })); // r: of one pipe
const PLANKS = [[976.2, 2557, 5, 1.1, -0.08, PLANK, 1.1], [976, 2558.6, 4.6, 1, -0.02, GREY, 0.8], [975.6, 2560.4, 4.6, 1.1, 0.12, PLANK, 0.6], [976.4, 2561.9, 4, 1, 0.05, GREY, 0.9], // along the wood
  [1011.4, 2581.8, 6, 0.5, -0.12, RED, 0.4], [1012.6, 2589.6, 5, 0.6, 1.3, GREY, 0.5]].map(([x, z, w, d, turn, hex, high]) => ({ ring: spot(x, z, w, d, turn), hex, high }));
const CRATES = [[973.2, 2550.6, 1.6, 1.2, BLUE, 1.2], [975.4, 2550.2, 1.6, 1.2, BLUE, 0.9], [975.4, 2554.6, 4, 2.2, DARK, 1.8], [980.4, 2550.8, 1.2, 2.6, GREY, 1], [1005.2, 2576, 3, 1.5, ORANGE, 0.9],
  [1012.8, 2585.4, 2.6, 2.2, WHITE, 1], [1013.6, 2588, 2, 1.6, DARK, 1.2], [1020.2, 2603.6, 5.4, 0.8, BLUE, 0.7]].map(([x, z, w, d, hex, high]) => ({ ring: spot(x, z, w, d, -0.1), hex, high }));
const RACK = { x: 1004.1, z: 2568.4, long: 12.6, wide: 2, turn: 1.4, places: 9 };
const rack = spot(RACK.x, RACK.z, RACK.long, RACK.wide, RACK.turn);

export default [{
  name: 'The stock of the works on Mölndalsvägen', at: [982.4, 2573.1], origin: FROM, heading: 0, door: [3, 2], open: true, unplanted: true,
  solids: [CONTAINER, rack, ...[...PIPES, ...PLANKS, ...CRATES].map((o) => o.ring)], build,
}];

function build(p, f) {
  const low = (r) => Math.min(...r.map((v) => p.ground(...v))), high = (r) => Math.max(...r.map((v) => p.ground(...v)));
  const block = (r, tall, hex) => p.prism(r, low(r) - 0.1, high(r) + tall, hex, hex);
  block(CONTAINER, 2.6, SHEET);
  const floor = high(CONTAINER);
  for (const e of edges(CONTAINER)) for (let t = 0.2; t < e.len - 0.1; t += 0.3) f.block(...at(e, t), ...e.n, 0.14, floor + 0.15, floor + 2.48, 0.035, SHEET); // ribbed sides
  for (const { ring: [a, b, c, d], hex, r } of PIPES) { // two beams, and pipes across them in layers, each one pipe narrower
    const y = high([a, b, c, d]) + 0.1, mid = (u, v, k) => a[k] + (b[k] - a[k]) * u + (d[k] - a[k]) * v, across = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.floor(across / (2 * r));
    for (const u of [0.15, 0.85]) p.limb([mid(u, 0, 0), y - 0.05, mid(u, 0, 1)], [mid(u, 1, 0), y - 0.05, mid(u, 1, 1)], 0.05, 0.05, PALLET, 4);
    for (let row = 0; row < 4; row++) for (let i = 0; i < n - row; i++) {
      const v = (r * (2 * i + 1 + row)) / across, h = y + r + row * r * 1.73, short = 0.03 * hash01(i * 7 + row * 3);
      p.limb([mid(short, v, 0), h, mid(short, v, 1)], [mid(1 - short, v, 0), h, mid(1 - short, v, 1)], r, r, hex, 6);
    }
  }
  for (const { ring, hex, high: tall } of PLANKS) { // in layers, none quite as large as the next; the lowest reaches down to the ground
    const y = high(ring);
    for (let h = 0.08, k = 0; h < tall; h += 0.2, k++) p.prism(p.grow(ring, -0.06 * hash01(k * 5 + tall * 10)), k ? y + h : low(ring), y + h + 0.18, hex, hex);
  }
  for (const { ring, hex, high: tall } of CRATES) block(ring, tall, hex);
  shelves(p, high(rack));
}

/** The rack: posts, two shelves, and on nearly each place of them a pallet with a load. */
function shelves(p, y) {
  const { long, wide, places } = RACK, [a, b, , d] = rack, on = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  const box = (u0, u1, v0, v1) => [on(u0, v0), on(u1, v0), on(u1, v1), on(u0, v1)];
  for (let i = 0; i <= places / 3; i++) for (const v of [0.02, 0.98]) { const [x, z] = on((3 * i) / places, v); p.limb([x, y - 0.3, z], [x, y + 2.4, z], 0.05, 0.05, ORANGE, 4); }
  for (const h of [0.05, 1.3]) for (const v of [0.04, 0.96]) p.prism(box(0, 1, v - 0.04, v + 0.04), y + h, y + h + 0.1, BLUE, BLUE);
  for (let i = 0; i < places; i++) for (const [k, h] of [0.15, 1.4].entries()) {
    const luck = hash01(i * 11 + k * 5 + 2);
    if (luck < 0.12) continue;
    const u = (i + 0.5) / places, half = 0.45 / long, side = 0.4 / wide;
    p.prism(box(u - half, u + half, 0.5 - side, 0.5 + side), y + h, y + h + 0.12, PALLET, PALLET);
    p.prism(box(u - half * 0.9, u + half * 0.9, 0.5 - side * 0.9, 0.5 + side * 0.9), y + h + 0.12, y + h + 0.35 + 0.55 * luck, [DARK, STEEL, WHITE, RUST, DARK][Math.floor(luck * 97) % 5], DARK);
  }
}
