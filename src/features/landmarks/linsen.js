// Linsen (1998 to 2001), the house of glass across the court of the block for electrical and computer engineering: a lens in plan, six storeys of clear panes between thin dark bars from the ground to a rim with a rail, higher than the
// brick houses it pierces at both ends. Outline and height: the city's survey. Walls: a photo of the owner and the description of the block's other owner. Roof: the aerial photo of 2025.
// AT is where it stands out from the wing in the north, with the door on Maskingränd (that the glass comes down to the ground there is a guess): elsewhere the block's own outline lies round it. The map holds an older outline of it beside this one, over the paving of the court. See docs/reference/johanneberg.md.
import { pointInRing } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, wall } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const BAR = paint('#2c3236', 0), FLOOR = paint('#75868d', 0), SHEET = paint('#59646b', 'roofing'), RIM = paint('#4a545a', 0), HOOD = paint('#87918f', 0);
const AT = [705.3, 2113.3], ZERO = 59.5, TOP = 22.1, WINGS = 17.6, STOREYS = 6; // ZERO: the model's height 0 in metres above the sea; WINGS: under this height the houses round the court hide it
const local = (ring) => ring.map(([x, z]) => [x - AT[0], z - AT[1]]);
const COURT = local([[739.3, 2113.1], [680.9, 2141], [699.8, 2179.8], [757.5, 2151.7]]).flat();
/** The surveyed corners rounded to a curve, then cut into panes of one width. */
function curve(ring, pane) {
  for (let i = 0; i < 2; i++) ring = ring.flatMap((a, k) => { const b = ring[(k + 1) % ring.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
  const sides = edges(ring), whole = sides.reduce((s, e) => s + e.len, 0), n = Math.round(whole / pane), out = [];
  let k = 0, before = 0;
  for (let i = 0; i < n; i++) { const t = (whole * i) / n; while (before + sides[k].len < t) before += sides[k++].len; const e = sides[k], u = (t - before) / e.len; out.push([e.a[0] + (e.b[0] - e.a[0]) * u, e.a[1] + (e.b[1] - e.a[1]) * u]); }
  return out;
}
const RING = curve(local([[703.8, 2112.5], [707.3, 2112.1], [710.1, 2114.5], [716.9, 2124.8], [724.6, 2139.7], [731.4, 2155.1], [733.8, 2161.6], [735.2, 2166.9], [735.3, 2170.5], [732.8, 2173], [729.3, 2173.4], [726.5, 2171], [719.7, 2160.7], [712, 2145.8], [705.2, 2130.4], [702.8, 2123.9], [701.4, 2118.6], [701.3, 2115]]), 2.3);

// A place that no brick house hides: in the court, or north of the block's wall on Maskingränd.
const WALL = local([[667.6, 2133], [743.1, 2096.3]]), beyond = ([x, z]) => (WALL[1][0] - WALL[0][0]) * (z - WALL[0][1]) - (WALL[1][1] - WALL[0][1]) * (x - WALL[0][0]) < 0.3;
const open = (v) => pointInRing(...v, COURT) || beyond(v);
const TIP = edges(RING).reduce((m, e) => (e.n[0] * -0.43 + e.n[1] * -0.903 > m.n[0] * -0.43 + m.n[1] * -0.903 ? e : m)), DOOR = at(TIP, TIP.len / 2);

export default [{ name: 'Linsen', at: AT, gone: [[703, 2143]], origin: AT, heading: 0, sea: ZERO, door: DOOR, build }];

function build(p, f, drop) {
  const storey = TOP / STOREYS, M = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  edges(RING).forEach((e, i) => {
    const mid = M(e), free = [e.a, mid, e.b].some(open), out = (d) => ({ ...e, a: [e.a[0] + e.n[0] * d, e.a[1] + e.n[1] * d], b: [e.b[0] + e.n[0] * d, e.b[1] + e.n[1] * d] });
    if (free) wall(f, e, -drop - 0.5, 0, beyond(mid) ? UNLIT : FLOOR); // the street lies a metre lower than the court
    for (let k = 0; k < STOREYS; k++) {
      const y = k * storey; if (!free && y + storey < WINGS) continue;
      wall(f, e, y, y + storey, (i * 5 + k * 3) % 7 < 4 ? ROOM : UNLIT); // most of the galleries behind it have light in the evening
      if (k) wall(f, out(0.012), y - 0.42, y - 0.08, FLOOR); // the edge of the floor, seen through the pane
      for (const v of [0, 1.25, 2.45]) f.block(...mid, ...e.n, e.len, y + v - 0.03, y + v + 0.03, 0.05, BAR);
    }
    f.block(...e.a, ...e.n, 0.07, free ? 0 : WINGS - 0.5, TOP, 0.08, BAR);
  });
  p.prism(p.grow(RING, 0.12), TOP - 0.05, TOP + 0.2, RIM, SHEET);
  const rail = p.grow(RING, 0.05); rail.forEach((a, i) => { const b = rail[(i + 1) % rail.length]; p.limb([a[0], TOP + 0.75, a[1]], [b[0], TOP + 0.75, b[1]], 0.035, 0.035, RIM, 4); if (i % 2 === 0) p.limb([a[0], TOP + 0.15, a[1]], [a[0], TOP + 0.75, a[1]], 0.03, 0.03, RIM, 4); });
  slidingDoors(f, p, ...at(TIP, TIP.len / 2, -0.55), ...TIP.n, { metal: BAR, canopy: 0, out: 0.85, y: p.ground(...DOOR) + 0.03, base: -drop - 0.5 });
  // hoods over shafts, turned as the house is
  for (const [x, z, long, wide, h] of [[709, 2127.6, 2.4, 1.6, 0.9], [713, 2137.4, 2.6, 2, 1], [719.4, 2148.6, 2.6, 2.2, 1], [723.4, 2145, 1.9, 1.6, 0.8], [720.2, 2135.2, 1.8, 1.4, 0.8], [710.2, 2122.4, 1.2, 1, 0.6], [728.2, 2159.8, 1.8, 1.2, 0.7]]) {
    const [cx, cz] = local([[x, z]])[0], u = [0.43, 0.903];
    p.prism([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [cx + (u[0] * i * long - u[1] * j * wide) / 2, cz + (u[1] * i * long + u[0] * j * wide) / 2]), TOP + 0.1, TOP + 0.2 + h, HOOD, SHEET);
  }
}
