// The two shop halls at Eriksberg, north of the railway: low dark roofs, closed pale walls towards the streets, glass towards the car park and
// wide white roofs before it, and one long oval lantern on the western hall. Outlines from the map, the white roofs and the lantern after the
// city's aerial photos of 2017 and 2021 (looked at only), heights as measured. Guesses: every wall, as no photo shows them, the posts, and how
// thick and high the white roofs are. Local frames: x = east, z = south, y = 0 at the front.
import { paint } from '../../core/landmark-kit.js';
import { curtain, edges, lid, UNLIT, wall } from './facade.js';

const SIDE = paint('#c9ccca', 'copper'), FELT = paint('#5a6062', 'roofing'), TRIM = paint('#d6d8d6', 0), WHITE = paint('#d9dbd9', 'copper'), UNDER = paint('#c3c5c3', 0);
const SHOW = paint('#3a4850', 'paneLit'), POST = paint('#b9bcbb', 0), BASE = paint('#77797a', 'step'), LANTERN = paint('#8fa3ad', 'paneLit');

const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
const WEST = [-2840, -160], EAST = [-2735, -238];

export default [
  { name: 'Shop hall, Eriksberg west', at: WEST, origin: WEST, heading: 0, door: [4, 62], keep: 48,
    build: (p, f, drop) => hall(p, f, drop, 4.8, [2, 12],
      from(WEST, [[-2856.6, -126.2], [-2869.6, -139.1], [-2868.4, -203.2], [-2854.3, -215], [-2854.4, -237.3], [-2822.5, -242.8], [-2776.5, -199], [-2812.9, -160.5], [-2813.3, -122], [-2858.4, -77.2]]),
      from(WEST, [[-2776.5, -199], [-2776.5, -185], [-2800, -154.5], [-2800, -140], [-2813.3, -122], [-2812.9, -160.5]]), 5, [34, -2], [0.3, -27.7]) },
  { name: 'Shop hall, Eriksberg east', at: EAST, origin: EAST, heading: 0, door: [24, 14], keep: 58,
    build: (p, f, drop) => hall(p, f, drop, 5.8, [5, 3],
      from(EAST, [[-2768.3, -264.4], [-2731.8, -269.7], [-2726.8, -265.9], [-2717.5, -260.9], [-2675.5, -266.5], [-2684.2, -256.9], [-2723.8, -217.2], [-2778.9, -209.1], [-2783.2, -249.6], [-2779.6, -249.4]]),
      from(EAST, [[-2778.9, -209.1], [-2723.8, -217.2], [-2738, -203], [-2763, -199.5], [-2769, -200]]), 4, [-20, 30]) },
];

/** `mid`, `heart`: points from which the whole outline and the whole white roof can be seen. The first `outer` corners of that roof end its free edges. */
function hall(p, f, drop, H, mid, ring, roof, outer, heart, lantern) {
  const foot = -drop - 0.5;
  for (const e of edges(ring)) {
    if (e.n[0] + e.n[1] < 0.95 || e.n[1] < -0.1) { wall(f, e, foot, H, SIDE); continue; }
    const g = Math.max(p.ground(...e.a), p.ground(...e.b)) + 0.3; // towards the car park
    wall(f, e, foot, g, BASE);
    curtain(f, e, g, H - 0.9, 4, 2.4, [UNLIT, SHOW], TRIM, { lit: 0.75, solid: 0.02, seed: Math.round(H * 10) });
    wall(f, e, H - 0.9, H, SIDE);
  }
  lid(f, ring, mid, H - 0.05, FELT);
  f.band(ring, H - 0.3, H + 0.15, 0.08, TRIM);
  const top = H - 0.25, low = top - 0.55;
  lid(f, roof, heart, top, WHITE);
  roof.forEach((a, i) => { const b = roof[(i + 1) % roof.length]; f.tri(UNDER, [a[0], low, a[1]], [b[0], low, b[1]], [heart[0], low, heart[1]], [0, -1, 0]); });
  for (const e of edges(roof)) wall(f, e, low, top, TRIM);
  // Posts just inside the free edges.
  for (let i = 0; i < outer; i++) {
    const a = roof[i], b = roof[i + 1] ?? roof[0], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 8));
    for (let k = i ? 0 : 1; k < n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n, d = Math.hypot(heart[0] - x, heart[1] - z), q = 0.8 / d;
      const px = x + (heart[0] - x) * q, pz = z + (heart[1] - z) * q, g = p.ground(px, pz) - 0.3;
      p.cyl(0.13, 0.13, low - g, 10, POST, px, (low + g) / 2, pz);
    }
  }
  if (!lantern) return;
  const [lx, lz] = lantern, oval = (w, l) => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [lx + w * Math.cos(t), lz + l * Math.sin(t)]; });
  for (const e of edges(oval(3.4, 22.4))) wall(f, e, H - 0.1, H + 1.1, TRIM);
  lid(f, oval(3.4, 22.4), lantern, H + 1.1, TRIM);
  lid(f, oval(2.2, 20.5), lantern, H + 1.14, LANTERN);
}
