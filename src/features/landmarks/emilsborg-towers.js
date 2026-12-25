// Emilsborg, homes for students: the white house of 1996, two squares corner to corner, Gibraltargatan 80, and Uddjaur with the yellow-green panels, Gibraltarkroken 4 (T53).
// Outlines and roofs: the city's survey; where Uddjaur steps down, one storey each time: the city's aerial photo of 2025. Fronts: photos on the owner's pages.
// Guesses: the sides no photo shows, the heights of Uddjaur's two middle steps, all doors. See docs/reference/emilsborg.md.
import { paint } from '../../core/landmark-kit.js';
import { DARK, FELT, VENT, at, balcony, edges, flat, from, pane, strip } from '../../landmarks/emilsborg-parts.js';

const RENDER = paint('#dfe0dd', 'ochre'), SLATE = paint('#7f868b', 'enamel'), WHITE = paint('#dedbd0', 'enamel'), LIME = paint('#b9b24a', 'enamel'), BAND = paint('#a19d94', 'step'), DECK = paint('#cfc9b6', 'wood'), DOOR = paint('#4a4f50', 'wood');
const EIGHTY = [1130, 2951], TALL = from(EIGHTY)([[1108.9, 2961.7], [1114.1, 2943], [1132.3, 2948.1], [1127.5, 2965.5], [1125.8, 2966.4]]), LESS = from(EIGHTY)([[1131.8, 2934.2], [1151.9, 2939.9], [1146.1, 2960.2], [1130.2, 2955.6], [1132.4, 2948.2], [1128.1, 2947]]);

/** White walls: tiers of broad windows, each with a small balcony, and small square ones between them. */
function tiers(p, f, e, from0, floors, storey) {
  const broad = e.len > 14 ? [0.14, 0.5, 0.86] : e.len > 6 ? [0.3] : [], small = e.len > 14 ? [0.32, 0.68] : e.len > 6 ? [0.75] : [];
  for (let s = 0; s < floors; s++) {
    const y = from0 + s * storey;
    if (p.ground(...at(e, e.len / 2, 1)) > y + 0.3) continue;
    for (const t of broad) { pane(p, f, e, e.len * t, y + 0.35, 2.1, 1.95, { frame: '#b7babb', bars: [1, 0] }); if (s) balcony(p, f, e, e.len * t, y + 0.2, 2.3, 0.4, SLATE, '#8b9193', 0.8); }
    for (const t of small) pane(p, f, e, e.len * t, y + 1.1, 0.8, 0.85, { frame: '#b7babb' });
  }
}

function eighty(p, f, drop) {
  const foot = -drop - 1;
  f.walls(TALL, foot, 28, RENDER); f.walls(LESS, foot, 19.4, RENDER); f.walls(LESS, 19.4, 22.1, SLATE);
  for (const e of edges(TALL)) tiers(p, f, e, 0.4, 10, 2.76);
  edges(LESS).forEach((e, i) => {
    if (i > 2 && i < 5) return; // against the taller one
    tiers(p, f, e, 0.4, 7, 2.72);
    const n = Math.round(e.len / 3); for (let j = 0; j < n; j++) pane(p, f, e, (e.len * (j + 0.5)) / n, 20.1, 2.2, 1.5, { bars: [1, 0] });
  });
  flat(p, f, TALL, 28.15, { edge: '#c9cbca' });
  p.prism(p.grow(LESS, 0.9), 22.1, 22.35, paint('#c3c6c6', 'enamel'), FELT);
  // The dark slit where the squares meet, the lift that rises from the lower roof, and the round terrace on the lower roof
  const slit = edges(LESS)[5]; for (let s = 0; s < 7; s++) pane(p, f, slit, 1, 0.9 + s * 2.72, 0.7, 1.9);
  const [lx, lz] = from(EIGHTY)([[1131.8, 2952.6]])[0]; p.box(4.4, 6.9, 5, RENDER, lx, 25.75, lz);
  const [cx, cz] = from(EIGHTY)([[1141, 2949]])[0]; p.prism(Array.from({ length: 8 }, (_, i) => [cx + Math.cos((i + 0.5) * Math.PI / 4) * 4.6, cz + Math.sin((i + 0.5) * Math.PI / 4) * 4.6]), 22.3, 22.5, DECK, DECK);
  const e = edges(LESS)[2], y = p.ground(...at(e, e.len / 2, 1)) + 0.1; f.window(...at(e, e.len / 2 - 2), ...e.n, y, 1.7, 2.2, { glass: DOOR, door: true, panes: true, frame: DARK, fw: 0.08, bars: [1, 1] });
  // The canopy over the garden doors
  p.prism(from(EIGHTY)([[1135.8, 2957.2], [1146.1, 2960.2], [1148.2, 2953], [1150.3, 2953.6], [1147.6, 2963], [1135.2, 2959.5]]), 3.4, 3.55, SLATE, SLATE);
}

const LAKE = [1119, 2750], STEP = 2.95;
// Its four parts from the north, each with its roof; the first is the wing that stands across.
const WEST = [[1105.6, 2743.7], [1114.7, 2756.9], [1123.2, 2769.4], [1131.7, 2781.7]], EAST = [[1118.5, 2731.4], [1127.7, 2744.8], [1136.9, 2758.2], [1146.2, 2771.7]];
const BLOCKS = [[[1092.9, 2734], [1103.5, 2720], EAST[0], WEST[0]], ...[0, 1, 2].map((i) => [WEST[i], EAST[i], EAST[i + 1], WEST[i + 1]])], ROOFS = [24.6, 21.65, 18.7, 15.75];

function uddjaur(p, f, drop) {
  const foot = -drop - 1;
  BLOCKS.forEach((block, k) => {
    const ring = from(LAKE)(block), top = ROOFS[k];
    edges(ring).forEach((e, i) => {
      if (k && i === 0) return; // stands against the higher part
      const joint = k < 3 && i === 2, below = joint ? ROOFS[k + 1] - 0.3 : foot;
      strip(f, e, 0, e.len, below, top, WHITE);
      if (joint) return;
      const n = Math.round(e.len / 1.75), bay = e.len / n;
      for (let s = 0; top - 0.35 - s * STEP > below; s++) {
        const y = top - 0.35 - s * STEP; // the lower edge of the band above this storey
        f.block(...at(e, e.len / 2), ...e.n, e.len + 0.04, y, y + 0.33, 0.05, BAND);
        for (let j = 0; j < n; j++) {
          const g = j * 3 + s * 2 + i + k * 5, w = [1.15, 0.35, 0.8, 1.15, 0.35][g % 5], t = bay * (j + 0.5), sill = y - 1.9;
          if (p.ground(...at(e, t, 0.4)) > sill - 0.4) continue;
          pane(p, f, e, t, sill, w, 1.75, { bars: [w > 1 ? 1 : 0, 0] });
          if (w > 0.5) f.block(...at(e, t + (g % 2 ? 0.12 : -0.12)), ...e.n, w, sill - 0.68, sill - 0.08, 0.02, LIME);
        }
      }
    });
    flat(p, f, ring, top + 0.1, { edge: BAND, over: 0.08 });
  });
  // The curled white windscreen on the roof terrace, and the vents
  const curl = from(LAKE)([[1119.6, 2748.2], [1117.8, 2745.4], [1113.6, 2743.6], [1111.4, 2740.4], [1111.6, 2737], [1114.6, 2734.6], [1117.4, 2735.4], [1118, 2738.4]]);
  for (let i = 1; i < curl.length; i++) p.limb([curl[i - 1][0], 23, curl[i - 1][1]], [curl[i][0], 23, curl[i][1]], 0.75, 0.75, paint('#dedfdb', 'enamel'), 6);
  for (const [x, z] of from(LAKE)([[1098.5, 2736.5], [1100.5, 2735]])) p.box(1.1, 1.3, 1.1, VENT, x, 25.2, z);
}

export default [
  { name: 'Emilsborg, Gibraltargatan 80', at: [1130, 2951], origin: EIGHTY, heading: 0, sea: 59, build: eighty },
  { name: 'Uddjaur, Gibraltarkroken 4', at: [1119, 2750], origin: LAKE, heading: 0, sea: 49.1, build: uddjaur },
];
