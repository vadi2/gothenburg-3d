// A bridge ends square to its own line, and the street that goes on square to its own: where the two make an angle, a wedge stays open on the outer side of the joint,
// above the water where the joint lies out from the quay. Here those wedges are found; ramps on land have asphalt under their joints (APRON in features/bridges.js). No three.js or ctx.
import { roadWidth } from '../core/road-width.js';
import { STREETS } from './holes.js';

const LEAST = 0.03;          // m, across its mouth: narrower than that nobody sees it
const MOST = Math.PI / 3;    // rad: at a sharper angle it is a crossing, whose surface other streets make

/** [{ tip, deck, street, y, side }]: three places [x, z], the point where both middles meet, the corner of the deck, that of the street, the height of the deck there, and 1 if the wedge is on the left of the bridge, -1 on its right, seen towards the street.
 *  segments: of roads.json. */
export function openWedges(decks, segments) {
  const ends = new Map(); // of each point where a street on the ground ends: [the street, the point beside it]
  const put = (s, i, j) => { const k = `${s.p[i]},${s.p[i + 1]}`; if (!ends.has(k)) ends.set(k, []); ends.get(k).push([s, s.p[j], s.p[j + 1]]); };
  for (const s of segments) if (s.t === 'road' && STREETS.test(s.c) && !s.tu && !s.br) { const n = s.p.length; put(s, 0, 2); put(s, n - 2, n - 4); }
  const out = [];
  for (const d of decks) if (!d.land && !d.major && !d.rail && STREETS.test(d.s.c)) {
    const { p } = d.s, n = p.length;
    for (const [i, j, at, by] of [[0, 2, d.pts[0], d.pts[1]], [n - 2, n - 4, d.pts.at(-1), d.pts.at(-2)]]) {
      const tip = [p[i] / 10, -p[i + 1] / 10], on = ends.get(`${p[i]},${p[i + 1]}`);
      if (on?.length !== 1 || Math.hypot(at.x - tip[0], at.z - tip[1]) > 0.1) continue;
      const [s, x, y] = on[0], a = way(at.x - by.x, at.z - by.z), b = way(x - p[i], p[i + 1] - y), turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
      const side = turn > 0 ? 1 : -1, corner = ([ux, uz], half) => [tip[0] + uz * half * side, tip[1] - ux * half * side]; // on the outer side of the bend
      const deck = corner(a, d.hw), street = corner(b, roadWidth(s) / 2);
      if (Math.abs(turn) < MOST && Math.abs(turn) * d.hw > LEAST) out.push({ tip, deck, street, y: at.y, side });
    }
  }
  return out;
}
const way = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
