// The Botanical Garden's new glasshouses (Cobe, stage two of 2026): six ridged ships side by side, each 8 m wide, stepped at both ends and in height.
// Plan from the city's base map; that they are 8 m wide and 6 to 18 m high from floor to ridge from the garden's own words of May 2026; ridges, the frame's
// grid and that the height changes along each ship from the aerial photo of 2025, when half the glass was on. Guesses: which part has which height, the low
// brick wall (the brick is written, reused from Sahlgrenska, its place is not), the frame's colour. See docs/reference/anggarden.md.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const GLASS = paint('#5d7370', 'pane'), ROOF = paint('#7d9391', 'pane'), LAMP = paint('#5b716d', 'paneLit'), FRAME = paint('#c3c8c7', 0), BRICK = paint('#8d6455', 'brick'), DOOR = paint('#59625f', 0);
const WIDE = 7.94, RISE = 2.1, FOOT = 1.2; // of a ship; from eaves to ridge; of the brick wall
// Each ship from the west: where it begins and ends along its length, then [end of a part, height of its ridge above the floor].
const SHIPS = [
  [0, 45.9, [13, 8], [23, 11], [36, 9.5], [45.9, 6]],
  [2.7, 51.9, [15, 10], [26, 14], [42, 11], [51.9, 7]],
  [5.3, 57.8, [18, 12], [32, 16], [47, 12.5], [57.8, 8]],
  [7.9, 63.8, [21, 13], [38, 18], [52, 13], [63.8, 8]],
  [10.6, 59.7, [22, 11], [36, 15], [49, 11.5], [59.7, 7]],
  [13.2, 55.7, [26, 9], [39, 11], [55.7, 6]],
];

export default [
  { name: 'Botanical Garden, glasshouses', at: [-830, 2700], origin: [-859.1, 2671.8], heading: -73.94, door: [46.5, -4], gates: false, fine: true, build: glasshouses,
    gone: [[-794, 2698], [-800, 2690], [-816, 2678], [-800, 2681]] }, // the old houses the new ones stand on
];

function glasshouses(p, f, drop) {
  const g = f.fine, bar = (a, b, w = 0.05) => g.beam(a, b, w);
  g.beam = (a, b, w) => p.limb(a, b, w, w, FRAME, 4);
  SHIPS.forEach(([x0, , ...parts], s) => {
    const z1 = -s * WIDE, z0 = z1 - WIDE, m = (z0 + z1) / 2;
    let from = x0;
    parts.forEach(([to, ridge], k) => {
      const eave = ridge - RISE, ring = rect(from, to, z0, z1), n = Math.max(2, Math.round((to - from) / 2.1)), before = parts[k - 1]?.[1] ?? 0, after = parts[k + 1]?.[1] ?? 0;
      f.walls(ring, -drop, FOOT, BRICK); f.band(ring, FOOT - 0.08, FOOT + 0.04, 0.06, FRAME);
      f.walls(ring, FOOT, eave, k % 2 ? LAMP : GLASS);
      for (const e of edges(ring)) {
        const side = Math.abs(e.n[1]) > 0.5;
        if (side) { const next = SHIPS[e.n[1] > 0 ? s - 1 : s + 1]; if (next && Math.min(...next.slice(2).map((q) => q[1])) >= ridge) continue; } // inside the taller neighbour
        else if ((e.n[0] < 0 ? before : after) > ridge) continue;
        g.grid(e, FOOT, eave, side ? 2.1 : 2, Math.max(1, Math.round((eave - FOOT) / 2.2)), FRAME, 0.08, 0.05);
      }
      for (const [z, d] of [[z0, -1], [z1, 1]]) {
        f.quad(ROOF, [from, eave, z], [to, eave, z], [to, ridge, m], [from, ridge, m], [0, WIDE / 2, d * RISE]);
        for (let i = 0; i <= n; i++) { const x = from + ((to - from) * i) / n; bar([x, eave + 0.04, z], [x, ridge + 0.04, m]); }
        bar([from, eave + 0.03, z], [to, eave + 0.03, z], 0.09);
        bar([from, (eave + ridge) / 2 + 0.04, (z + m) / 2], [to, (eave + ridge) / 2 + 0.04, (z + m) / 2], 0.035);
      }
      bar([from, ridge + 0.05, m], [to, ridge + 0.05, m], 0.09);
      for (const [x, d, other] of [[from, -1, before], [to, 1, after]]) {
        if (other > ridge) continue;
        f.tri(GLASS, [x, eave, z0], [x, eave, z1], [x, ridge, m], [d, 0, 0]);
        for (const z of [m - 2, m, m + 2]) bar([x + d * 0.04, eave, z], [x + d * 0.04, ridge - (Math.abs(z - m) * RISE * 2) / WIDE, z], 0.04);
        bar([x, eave, z0], [x, eave, z1], 0.07);
      }
      from = to;
    });
    if (s === 3) { f.block(SHIPS[3][1], m, 1, 0, 2.4, -drop, 2.5, 0.12, DOOR); f.window(SHIPS[3][1], m, 1, 0, 0.05, 2, 2.2, { frame: FRAME, fw: 0.08, bars: [1, 0], glass: LAMP, proud: 0.12, depth: 0.02 }); }
  });
}
