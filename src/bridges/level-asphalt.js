// Where the roadways of two decks on land run into each other they are one surface: the lower one comes up to the higher one before
// they touch. Each had been raised by itself, so that one came through the other in patches, or stood beside it as a step. No three.js.
import { Grid } from '../core/spatial.js';

const APART = 1.8;     // m: with more between them, one passes over the other
const SLOPE = 0.05;    // that a deck may climb more than it did, to be there in time
const STEEPEST = 0.2;  // and by which none gets steeper than this
const TRACK = { slope: 0.02, steepest: 0.1 }; // the same for tram tracks, and the roadway that they lie in
const JOINT = 0.6;     // m: ends this close are one joint, as in level-paths.js
const GENTLE = 0.03;   // slope at which it comes down again where it need not follow what it was
const ROOM = 4.7;      // m that a deck keeps under the next one above
const TOUCH = 0.5;     // m: up to this gap between them two roadways are one
const SAME = 0.05;     // m: a smaller step is none
const BESIDE = 4.5;    // m: up to this gap the asphalt goes over from one deck to the next (gapL and gapR in plan.js)
const EVEN = 0.3;      // m: such neighbours, and paths, if they were as level as this, stay so
const ROUNDS = 12;     // a deck that came up may take the next one with it

const nodeOf = (p) => Math.round(p.x * 10) * 1e6 + Math.round(-p.z * 10);

/**
 * decks: with finished samples (see plan.js); isCar(d): which are part of a roadway, also the tram tracks in it; held(p): does the sample p stay as high as it is, because a
 * street on the ground goes on from there? Raises h and y of the samples of decks on land.
 */
export function levelAsphalt(decks, isCar, held) {
  const cars = new Set(decks.filter(isCar)), moving = decks.filter((d) => d.land && (!d.rail || cars.has(d))), grid = new Grid(20);
  for (const d of decks) for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i], r = d.hw + 8;
    grid.insert({ d, a, b }, Math.min(a.x, b.x) - r, Math.min(a.z, b.z) - r, Math.max(a.x, b.x) + r, Math.max(a.z, b.z) + r);
  }

  const track = new Set(moving.filter((d) => d.rail).flatMap((d) => d.pts));
  /** By how much q, `long` m from p, may come up more than p does; at a joint it may come up to it. */
  const steeper = (p, q, long) => { if (!long) return Math.max(0, p.y - q.y); const [slope, steepest] = track.has(p) && track.has(q) ? [TRACK.slope, TRACK.steepest] : [SLOPE, STEEPEST]; return Math.max(0, Math.min(slope * long, p.y + steepest * long - q.y)); };

  // The samples as a net: those of one deck are joined by its length, the ends of two decks by lying in the same place.
  const nodes = new Map(), links = new Map();
  const link = (p, q, long) => { for (const [a, b] of [[p, q], [q, p]]) { const l = links.get(a); if (l) l.push([b, long]); else links.set(a, [[b, long]]); } };
  for (const { pts } of moving) {
    for (let i = 1; i < pts.length; i++) link(pts[i - 1], pts[i], pts[i].s - pts[i - 1].s);
    for (const p of pts) if (p.keep) { const k = nodeOf(p), first = nodes.get(k); if (!first) nodes.set(k, p); else if (Math.abs(first.y - p.y) < JOINT) link(first, p, 0); }
  }

  // How far each may rise: not at all where it goes on as a street or has a railway on it, which would stay below, and never into the deck above.
  const most = new Map();
  for (const d of moving) for (const p of d.pts) {
    let up = APART;
    for (const q of grid.at(p.x, p.z)) if (q.d !== d) {
      const o = over(p, d, q, 0);
      if (o && o.y - p.y > APART) up = Math.min(up, Math.max(0, o.y - p.y - ROOM)); else if (o && q.d.rail && !cars.has(q.d) && o.y > p.y - APART) up = 0;
    }
    most.set(p, held(p) ? 0 : up);
  }

  // Which lie on which, or beside them; a foot or cycle path comes up with the roadway that it was level with.
  const pairs = [];
  for (const d of moving) for (const p of d.pts) for (const q of grid.at(p.x, p.z)) if (q.d !== d) {
    if (!cars.has(q.d)) continue;
    const one = cars.has(d) ? over(p, d, q) : null, o = one ?? over(p, d, q, BESIDE);
    if (o && Math.abs(o.y - p.y) < (one ? APART : EVEN)) pairs.push({ p, q, t: o.t });
  }
  const level = () => spread(most, links, (p, q, long) => most.get(p) + steeper(p, q, long), (v, w) => v < w);
  level();
  // A roadway rises by no more than the tracks in it can, nor they by more than it.
  const least = (p, v) => { if (v < most.get(p)) most.set(p, v); };
  for (const { p, q: { d, a, b }, t } of pairs) if (d.land && d.rail !== track.has(p)) {
    if (d.rail) least(p, most.get(a) * (1 - t) + most.get(b) * t); else { least(a, most.get(p)); least(b, most.get(p)); }
  }
  level();

  const up = new Map([...most.keys()].map((p) => [p, 0])), high = (p) => p.y + (up.get(p) ?? 0);
  for (let round = 0; round < ROUNDS; round++) {
    let more = false;
    for (const { p, q: { a, b }, t } of pairs) {
      const need = Math.min(most.get(p), high(a) * (1 - t) + high(b) * t - p.y);
      if (need > up.get(p) + SAME) { up.set(p, need); more = true; }
    }
    if (!more) break;
    // The next sample comes up as well, by a little less, unless it is high enough for a gentle way down from here.
    spread(up, links, (p, q, long) => Math.min(up.get(p) - steeper(q, p, long), high(p) - GENTLE * long - q.y, most.get(q)), (v, w) => v > w);
  }
  for (const [p, v] of up) if (v > 0) { p.h += v; p.y += v; p.up = p.h > 0.05; }
}

/** Where on the piece q sample p of deck d lies, and how high that is, if their edges are no more than `gap` apart there. */
function over(p, d, { d: e, a, b }, gap = TOUCH) {
  const dx = b.x - a.x, dz = b.z - a.z, t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1);
  if (t < 0 || t > 1 || Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t) > d.hw + e.hw + gap) return null;
  return { t, y: a.y + (b.y - a.y) * t };
}

/** Hands every value on to the neighbours: way(from, to, distance) is what is left of it there, taken where it is better(than what they have). */
function spread(values, links, way, better) {
  let from = [...values.keys()];
  while (from.length) {
    const next = new Set();
    for (const p of from) for (const [q, long] of links.get(p) ?? []) {
      const v = way(p, q, long);
      if (better(v, values.get(q))) { values.set(q, v); next.add(q); }
    }
    from = [...next];
  }
}
