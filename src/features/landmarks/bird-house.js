// The bird house by the seal pond in Slottsskogen: a six-sided hall under orange tiles with a lantern of copper, and round it a low ring of glass
// whose roof leans on the hall. Outline and eaves from the city's base map, roofs from its aerial photos of 2023 and 2025, see
// docs/reference/slottsskogen-houses.md. Guesses: every wall, the height of the lantern, the doors.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';

const TILES = paint('#b9714a', 'tile'), COPPER = paint('#7fa295', 'copper'), GLASS = paint('#5f7f92', 'pane'), BAR = paint('#c9d3d2', 0), WOOD = paint('#5a4634', 'wood'), BOARD = paint('#7a5c40', 'wood'), FOOT = paint('#8d8a83', 'step'), PAVE = paint('#a59a90', 'paving');
const EAVE = 2.4, DRUM = 4, APEX = 7.4; // the ring's eaves, where its roof meets the tiles, and where the tiles would meet
const R = 8.6;
/** The hall, a corner to the east. */
const HALL = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + 0.03; return [Math.cos(a) * R, Math.sin(a) * R]; });
/** The ring, clockwise from the west side of the forecourt: five long glass sides with small bays at the corners. */
const RING = [[-2, -10.8], [-7.1, -11.2], [-11.1, -5], [-9.9, -4.3], [-10.9, -2.8], [-12.3, -2.8], [-13.8, -0.8], [-12.7, 1.3], [-11.3, 1.4], [-7.6, 8.9], [-8.3, 10.1], [-7.4, 12.1], [-4.7, 12.3], [-3.9, 11.2], [4, 11.6], [4.8, 13.1], [7.2, 13.1], [8.7, 11.2], [8.2, 9.5], [12.5, 3], [14, 3.1], [15.2, 1], [14.2, -1.1], [12.7, -1.2], [11.9, -2.8], [13.3, -3.5], [10, -10.1], [4.9, -10.4]];

export default [{ name: 'Bird house, Slottsskogen', at: [-1808.4, 2488.6], origin: [-1808.8, 2488], heading: 0, door: [1.4, -11.5], build, solids: [[...RING, foot([4.9, -10.4]), foot([-2, -10.8])]] }];

/** The point of the hall's wall nearest to `v`. */
function foot(v) {
  let best = null, least = Infinity;
  for (const e of edges(HALL)) {
    const t = Math.max(0, Math.min(e.len, ((v[0] - e.a[0]) * (e.b[0] - e.a[0]) + (v[1] - e.a[1]) * (e.b[1] - e.a[1])) / e.len)), q = at(e, t), d = Math.hypot(q[0] - v[0], q[1] - v[1]);
    if (d < least) { least = d; best = q; }
  }
  return best;
}

function build(p, f, drop, ground) {
  const up = (v, y) => [v[0], y, v[1]], mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  p.prism(HALL, -1.2, DRUM, BOARD, BOARD);
  p.roof(p.grow(HALL, 0.35), DRUM - 0.05, APEX, TILES, 0.22);
  // The lantern: six panes under a pointed hood.
  const lantern = HALL.map(([x, z]) => [x * 0.24, z * 0.24]);
  p.walls(lantern, APEX - 0.35, APEX + 0.5, COPPER); p.roof(p.grow(lantern, 0.2), APEX + 0.5, APEX + 1.5, COPPER);
  for (const e of edges(lantern)) f.window(...at(e, e.len / 2), ...e.n, APEX, e.len * 0.7, 0.4, { fw: 0.05, out: 0.03, bars: [1, 0], frame: COPPER, lit: 0 });

  const sides = edges(RING).slice(0, -1); // the last one crosses the forecourt
  for (const e of sides) {
    const A = up(e.a, EAVE), B = up(e.b, EAVE), C = up(foot(e.b), DRUM), D = up(foot(e.a), DRUM), N = [e.n[0] * 0.4, 0.9, e.n[1] * 0.4];
    const long = e.len > 6, wall = [e.n[0], 0, e.n[1]];
    f.quad(FOOT, up(e.a, -1.2), up(e.b, -1.2), up(e.b, 0.45), up(e.a, 0.45), wall);
    if (long) {
      const n = Math.round(e.len / 0.75), q = (i) => mix(A, B, i / n), r = (i) => mix(D, C, i / n);
      // Copper at both ends of a side, glass with pale bars between them.
      f.quad(COPPER, q(0), q(1), r(1), r(0), N); f.quad(COPPER, q(n - 1), q(n), r(n), r(n - 1), N);
      f.quad(GLASS, q(1), q(n - 1), r(n - 1), r(1), N);
      for (let i = 1; i < n; i++) p.limb(mix(q(i), [q(i)[0], EAVE + 1, q(i)[2]], 0.03), mix(r(i), [r(i)[0], DRUM + 1, r(i)[2]], 0.03), 0.04, 0.04, BAR, 4);
      for (let i = 0; i < n; i++) f.window(...at(e, ((i + 0.5) * e.len) / n), ...e.n, 0.5, e.len / n - 0.06, EAVE - 0.6, { fw: 0.05, out: 0.03, bars: [0, 0], frame: BAR, lit: 0.3 });
    } else {
      f.quad(COPPER, A, B, C, D, N);
    }
    f.quad(BOARD, up(e.a, 0.45), up(e.b, 0.45), B, A, wall);
    p.limb(A, B, 0.07, 0.07, COPPER, 5); // gutter
  }
  // The forecourt, laid on the ground from the path to the hall.
  p.bare([-3.4, -16.8], [8.2, -16.8], [5.6, -7.2], [-2.4, -7.2]);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    const q = (u, v) => { const x = (-3.4 + 11.6 * u) * (1 - v) + (-2.4 + 8 * u) * v, z = -16.8 + 9.6 * v; return [x, ground(x, z) + 0.05, z]; };
    f.quad(PAVE, q(i / 4, k / 4), q((i + 1) / 4, k / 4), q((i + 1) / 4, (k + 1) / 4), q(i / 4, (k + 1) / 4), [0, 1, 0]);
  }
  // Both ends of the ring towards the forecourt, and the way in between them.
  for (const [v, s] of [[RING[0], 1], [RING.at(-1), -1]]) {
    const q = foot(v), l = Math.hypot(q[0] - v[0], q[1] - v[1]), n = [((v[1] - q[1]) / l) * -s, 0, ((q[0] - v[0]) / l) * -s];
    f.quad(BOARD, up(v, -1.2), up(q, -1.2), up(q, DRUM), up(v, EAVE), n);
  }
  const north = edges(HALL).reduce((a, b) => (a.n[1] < b.n[1] ? a : b));
  f.window(...at(north, north.len / 2), ...north.n, 0.05, 1.9, 2.2, { fw: 0.1, out: 0.05, bars: [1, 1], frame: WOOD, lit: 0 });
}
