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
/** The same between two decks on land, ramps mostly, of one kind of paving: [{ tip, a, b, h, colour }], each of the first three [x, y, z]. tip is where both middles meet, a and b are the corners
 *  of the two, in the order in which the triangle looks up; h: height of the joint above the ground. deckAt(x, z, y): see plan.js. Not where another deck lies there. */
export function openBends(decks, deckAt) {
  const met = new Map(), out = [];
  for (const d of decks) if (d.land && !d.rail && !d.major && d.pts.length > 1) for (const [p, q] of [[d.pts[0], d.pts[1]], [d.pts.at(-1), d.pts.at(-2)]]) {
    const k = `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`, on = way(p.x - q.x, p.z - q.z);
    if (!met.has(k)) met.set(k, []);
    for (const o of met.get(k)) if (o.d !== d && paving(o.d.s) === paving(d.s) && Math.abs(o.p.y - p.y) < 0.15) {
      const turn = Math.atan2(on[1] * o.on[0] - on[0] * o.on[1], -on[0] * o.on[0] - on[1] * o.on[1]), side = turn > 0 ? 1 : -1; // from d on into o
      const a = [p.x + on[1] * d.hw * side, p.y, p.z - on[0] * d.hw * side], b = [o.p.x - o.on[1] * o.d.hw * side, o.p.y, o.p.z + o.on[0] * o.d.hw * side];
      if (Math.abs(turn) > MOST || Math.hypot(a[0] - b[0], a[2] - b[2]) < LEAST) continue;
      const mid = (i) => p[i ? 'z' : 'x'] * 0.2 + (a[i] + b[i]) * 0.4;
      if (!deckAt(mid(0), mid(2), p.y + 0.5)?.drawn) out.push({ tip: [p.x, p.y, p.z], ...(side > 0 ? { a, b } : { a: b, b: a }), h: Math.min(p.h, o.p.h), colour: paving(d.s) });
    }
    met.get(k).push({ d, p, on });
  }
  return out;
}
