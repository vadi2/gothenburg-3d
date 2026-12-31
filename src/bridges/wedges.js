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

const paving = (s) => (s.c === 'cycleway' ? 'cycle' : s.c === 'pedestrian' ? 'plaza' : STREETS.test(s.c) ? 'asphalt' : 'paving');
/** The same between two decks on land, ramps mostly, of one kind of paving: [{ tip, a, b, colour, open }], each of the first three [x, y, z]. tip is where both middles meet, a and b are the corners
 *  of the two, as they are drawn, in the order in which the triangle looks up. Not where another deck lies there. open: both have a free edge on that side and nothing goes on beyond it, so it needs an edge and a railing.
 *  deckAt(x, z, y): see plan.js; goesOn(x, z, y): is there anything else at that height, like the asphalt in a hole between decks? */
export function openBends(decks, deckAt, goesOn) {
  const met = new Map(), out = [];
  for (const d of decks) if (d.land && !d.rail && !d.major && d.pts.length > 1) for (const [p, q, e] of ((l) => [[d.pts[0], d.pts[1], l[0]], [d.pts.at(-1), d.pts.at(-2), l.at(-1)]])(d.drawn ?? d.pts)) {
    const k = `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`, on = way(p.x - q.x, p.z - q.z);
    if (!met.has(k)) met.set(k, []);
    for (const o of met.get(k)) if (o.d !== d && paving(o.d.s) === paving(d.s) && Math.abs(o.p.y - p.y) < 0.15) {
      const turn = Math.atan2(on[1] * o.on[0] - on[0] * o.on[1], -on[0] * o.on[0] - on[1] * o.on[1]), side = turn > 0 ? 1 : -1; // from d on into o
      const a = corner(d, e, on, side), b = corner(o.d, o.e, o.on, -side), ax = a[0] - p.x, az = a[2] - p.z, bx = b[0] - p.x, bz = b[2] - p.z, wide = Math.hypot(a[0] - b[0], a[2] - b[2]);
      if (Math.abs(turn) > MOST || wide < LEAST || (bz * ax - bx * az) * side <= 0) continue;
      const at = (t) => [p.x + (ax + bx) / 2 * t, p.z + (az + bz) / 2 * t], past = BEYOND.map((m) => at(1 + m / Math.hypot((ax + bx) / 2, (az + bz) / 2)));
      if (deckAt(...at(0.8), p.y + 0.5)?.drawn) continue;
      const motorway = (deck) => paving(d.s) === 'cycle' && /^(motorway|trunk)$/.test(deck?.piece.d.s.c); // nobody rides on from a cycle path onto one: there the railing stays
      const empty = (x, z) => { const deck = deckAt(x, z, p.y + 1); return motorway(deck) || (!deck?.drawn && !goesOn(x, z, p.y)); }, before = (c, way, s) => [c[0] - way[0] + way[1] * BEYOND[0] * s, c[2] - way[1] - way[0] * BEYOND[0] * s]; // 1 m back from corner c, beside the edge
      const open = Math.min(p.h, q.h, o.p.h, o.q.h) > 0.6 && wide > 0.2 && past.every((c) => empty(...c)) && empty(...before(a, on, side)) && empty(...before(b, o.on, -side));
      out.push({ tip: [p.x, p.y, p.z], ...(side > 0 ? { a, b } : { a: b, b: a }), colour: paving(d.s), open });
    }
    met.get(k).push({ d, p, q, on, e });
  }
  return out;
}
const BEYOND = [0.6, 1.6]; // m: a path beside a roadway may lie a little way off, with its asphalt between them
/** The corner of deck d at its end e, on the left (1) or the right (-1) of the way `on` out of it. */
function corner(d, e, on, side) {
  const w = d.hw * Math.sign((e.nx * on[1] - e.nz * on[0]) * side);
  return [e.x + e.nx * w, e.y + w * (e.tilt ?? 0), e.z + e.nz * w];
}
