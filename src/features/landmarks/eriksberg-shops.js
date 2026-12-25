// The two shop halls at Eriksberg, north of the railway: low roofs of grey sheet, closed pale walls towards the streets (but for the one shop the map has on the eastern hall's north side), glass towards the car park and
// wide white roofs before it, and one long oval lantern on the western hall. Outlines from the map, the white roofs and the lantern after the
// city's aerial photos of 2017 and 2021 (looked at only), heights as measured. Guesses: every wall, as no photo shows them, the posts, and how
// thick and high the white roofs are. Two paved drives end at the walls of the eastern hall (the photo of 2025), where the map lets a street run through it: a closed goods door stands there, how it looks is a guess too. Local frames: x = east, z = south, y = 0 at the front.
import { paint } from '../../core/landmark-kit.js';
import { at as along, curtain, edges, lid, rect, UNLIT, wall } from './facade.js';

const SIDE = paint('#c9ccca', 'copper'), ROOF = paint('#5a6062', 'copper'), TRIM = paint('#d6d8d6', 0), WHITE = paint('#d9dbd9', 'copper'), UNDER = paint('#c3c5c3', 0);
const SHOW = paint('#3a4850', 'paneLit'), POST = paint('#b9bcbb', 0), BASE = paint('#77797a', 'step'), LANTERN = paint('#8fa3ad', 'paneLit');
const DOOR = paint('#8b9396', 'copper'), DOOR_WIDE = 5; // m

const from = ([ox, oz], list) => list.map(([x, z]) => [x - ox, z - oz]);
const WEST = [-2840, -160], EAST = [-2735, -238];
// The white roofs: the first five corners end their free edges. `HEART`: a point from which the whole roof can be seen.
const WEST_ROOF = from(WEST, [[-2776.5, -199], [-2776.5, -185], [-2800, -154.5], [-2800, -140], [-2813.3, -122], [-2812.9, -160.5]]), WEST_HEART = [34, -2];
const EAST_ROOF = from(EAST, [[-2723.8, -217.2], [-2738, -203], [-2763, -199.5], [-2769, -200], [-2778.9, -209.1]]), EAST_HEART = [-20, 30];

/** Posts just inside the free edges, about 8 m apart. */
const postsOf = (roof, heart) => [0, 1, 2, 3].flatMap((i) => {
  const a = roof[i], b = roof[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8));
  return Array.from({ length: n }, (_, k) => k / n).slice(i ? 0 : 1).map((t) => {
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, q = 0.8 / Math.hypot(heart[0] - x, heart[1] - z);
    return [x + (heart[0] - x) * q, z + (heart[1] - z) * q];
  });
});
const WEST_POSTS = postsOf(WEST_ROOF, WEST_HEART), EAST_POSTS = postsOf(EAST_ROOF, EAST_HEART);
const solid = ([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15);

export default [
  { name: 'Shop hall, Eriksberg west', at: WEST, origin: WEST, heading: 0, door: [4, 62], keep: 48, solids: WEST_POSTS.map(solid),
    build: (p, f, drop) => hall(p, f, drop, 4.8, [2, 12],
      from(WEST, [[-2856.6, -126.2], [-2869.6, -139.1], [-2868.4, -203.2], [-2854.3, -215], [-2854.4, -237.3], [-2822.5, -242.8], [-2776.5, -199], [-2812.9, -160.5], [-2813.3, -122], [-2858.4, -77.2]]),
      WEST_ROOF, WEST_HEART, WEST_POSTS, [0.3, -27.7]) },
  { name: 'Shop hall, Eriksberg east', at: EAST, origin: EAST, heading: 0, door: [24, 14], keep: 58, solids: EAST_POSTS.map(solid),
    build: (p, f, drop) => hall(p, f, drop, 5.8, [5, 3],
      from(EAST, [[-2768.3, -264.4], [-2731.8, -269.7], [-2726.8, -265.9], [-2717.5, -260.9], [-2675.5, -266.5], [-2684.2, -256.9], [-2723.8, -217.2], [-2778.9, -209.1], [-2783.2, -249.6], [-2779.6, -249.4]]),
      EAST_ROOF, EAST_HEART, EAST_POSTS, null, [[2, 0.3], [9, 10.8]]) },
];

/** `mid`: a point from which the whole outline can be seen. `doors`: the wall each goods door is in, and how many metres along it starts. */
function hall(p, f, drop, H, mid, ring, roof, heart, posts, lantern, doors = []) {
  const foot = -drop - 0.5, walls = edges(ring);
  for (const [i, start] of doors) {
    const e = walls[i], end = start + DOOR_WIDE, ground = p.ground(...along(e, start + DOOR_WIDE / 2, 1));
    const piece = (t0, t1, d) => ({ ...e, a: along(e, t0, d), b: along(e, t1, d) });
    wall(f, piece(start - 0.2, end + 0.2, 0.05), foot, ground + 4.4, TRIM);
    for (let y = 0; y < 4.2; y += 0.6) wall(f, piece(start, end, 0.08), y ? ground + y : foot, ground + y + 0.56, DOOR); // slats, the frame shows between them
  }
  for (const e of walls) {
    if (e.n[0] + e.n[1] < 0.95 || e.n[1] < -0.1) { wall(f, e, foot, H, SIDE); continue; }
    // Towards the car park: glass, in pieces that each stand on their own ground.
    const n = Math.max(1, Math.round(e.len / 8)), at = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
    for (let i = 0; i < n; i++) {
      const a = at(i / n), b = at((i + 1) / n), piece = { ...e, a, b, len: e.len / n }, g = Math.max(p.ground(...a), p.ground(...b)) + 0.3;
      wall(f, piece, foot, g, BASE);
      curtain(f, piece, g, H - 0.9, 4, 2.4, [UNLIT, SHOW], TRIM, { lit: 0.75, solid: 0.02, seed: Math.round(H * 10) + i });
    }
    wall(f, e, H - 0.9, H, SIDE);
  }
  lid(f, ring, mid, H - 0.05, ROOF);
  f.band(ring, H - 0.3, H + 0.15, 0.08, TRIM);
  for (const e of walls) wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, H - 0.05, H + 0.15, TRIM); // the edge from within
  const top = H - 0.25, low = top - 0.55;
  lid(f, roof, heart, top, WHITE);
  roof.forEach((a, i) => { const b = roof[(i + 1) % roof.length]; f.tri(UNDER, [a[0], low, a[1]], [b[0], low, b[1]], [heart[0], low, heart[1]], [0, -1, 0]); });
  for (const e of edges(roof)) wall(f, e, low, top, TRIM);
  for (const [x, z] of posts) { const g = p.ground(x, z) - 0.3; p.cyl(0.13, 0.13, low - g, 10, POST, x, (low + g) / 2, z); }
  if (!lantern) return;
  const [lx, lz] = lantern, oval = (w, l) => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [lx + w * Math.cos(t), lz + l * Math.sin(t)]; });
  for (const e of edges(oval(3.4, 22.4))) wall(f, e, H - 0.1, H + 1.1, TRIM);
  lid(f, oval(3.4, 22.4), lantern, H + 1.1, TRIM);
  lid(f, oval(2.2, 20.5), lantern, H + 1.14, LANTERN);
}
