// Rows of garages on a slope: under one floor the gates at the lower end hang metres above the ground. In truth such a row goes down in steps. So here it is cut into pieces of one or
// more garages, each with its floor level with the ground before its own gates. Only for the houses of far-houses.json, see features/eastern-estates.js.
import { facing, shedDoors } from './openings.js';
import { wallsAhead } from './party.js';
import { orient, signedArea } from './shapes.js';
import { LOOKS } from './suburbs.js';

const GARAGE = 2.7;      // m along the row, at least, for one car
const FALLS = 0.8;       // m that the ground falls along the gates from where on a row is cut
const STEP = 0.5;        // m, about: from one piece to the next
const SHOWS = 1.2;       // m of wall over the ground at its highest corner, as clearTheSlope() in uphill.js leaves a garage
const KINDS = new Set(['garage', 'garages']);

/** The part of a ring on the side of the line through (x, y) where the way (dx, dy) leads. */
function beyond(ring, x, y, dx, dy) {
  const out = [], n = ring.length, side = (i) => (ring[i] - x) * dx + (ring[i + 1] - y) * dy;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, a = side(i), b = side(k);
    if (a >= 0) out.push(ring[i], ring[i + 1]);
    if (a >= 0 !== b >= 0) { const s = a / (a - b); out.push(ring[i] + (ring[k] - ring[i]) * s, ring[i + 1] + (ring[k + 1] - ring[i + 1]) * s); }
  }
  return out;
}

/** `houses` with each row of garages whose gates look down on a slope in pieces, which have `of`: the row they are from. After garageLanes() and clearTheSlope(). */
export function stepRows(houses, heightAt) {
  const ahead = wallsAhead(houses);
  return houses.flatMap((b) => {
    const look = LOOKS[b.look];
    if (!KINDS.has(b.c) || b.r.length > 1 || b.open || b.mh || look?.doors || look?.dug || b.h >= 60) return [b];
    const r = orient(b.r[0], true), n = r.length, area = signedArea(r);
    const clear = (i) => { // as in extrude.js: nothing right before the wall, nor within 2 m
      const k = (i + 2) % n, x = (r[i] + r[k]) / 2, y = (r[i + 1] + r[k + 1]) / 2, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l = Math.hypot(dx, dy), [u, v] = [dy / l, -dx / l];
      return !ahead(x, y, u, v) && !ahead(x + u * 2, y + v * 2, u, v);
    };
    const walls = look?.gates ? [facing(r, look.gates)] : shedDoors(r, { garage: true, row: b.c === 'garages', area, rnd: 0, lane: b.lane, clear });
    const long = walls.map((i) => { const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l = Math.hypot(dx, dy); return { x: r[i], y: r[i + 1], u: dx / l, v: dy / l, l }; });
    const w = long[0];
    if (!w || w.l < 2 * GARAGE) return [b];
    /** The ground 0.5 m before gates, from s to t metres along the first of the walls; the others stand opposite to it. */
    const before = (s, t) => long.flatMap((o) => [0.15, 0.5, 0.85].map((f) => {
      const at = s + (t - s) * f, along = o === w ? at : (w.x + w.u * at - o.x) * o.u + (w.y + w.v * at - o.y) * o.v;
      return heightAt(o.x + o.u * along + o.v * 0.5, -(o.y + o.v * along - o.u * 0.5));
    }));
    const garages = Math.floor(w.l / GARAGE), each = Array.from({ length: garages }, (_, i) => before((w.l * i) / garages, (w.l * (i + 1)) / garages).reduce((sum, h) => sum + h, 0) / (3 * long.length));
    const falls = Math.max(...each) - Math.min(...each);
    if (falls < FALLS) return [b];
    const count = Math.min(garages, Math.ceil(falls / STEP)), cuts = Array.from({ length: count + 1 }, (_, i) => (w.l * Math.round((garages * i) / count)) / garages);
    const at = (s) => [w.x + w.u * s, w.y + w.v * s];
    return cuts.slice(1).map((to, i) => {
      let ring = r;
      if (i) ring = beyond(ring, ...at(cuts[i]), w.u, w.v);
      if (i < count - 1) ring = beyond(ring, ...at(to), -w.u, -w.v);
      const ground = before(cuts[i], to), top = ring.reduce((most, _, k) => (k % 2 ? most : Math.max(most, heightAt(ring[k], -ring[k + 1]))), -Infinity);
      const floor = Math.max(ground.reduce((sum, h) => sum + h, 0) / ground.length, top + SHOWS - b.h / 10);
      return { ...b, r: [ring.map((q) => q * 10)], floor, exact: true, gates: long.map(({ u, v }) => [v, -u]), way: [w.u, w.v], of: b };
    });
  });
}
