// Where on a street the bike starts: on the right, like everybody else in Sweden, and with the traffic.
import { dividedPath } from '../core/road-width.js';

const KERB = 1;         // m between the bike and the edge of the carriageway
const ROW = [-6, -4, -2, 0, 2, 4, 6], BESIDE = 0.5; // m along the way that have to be free of parked cars, as the camera comes down behind the bike; and how far to stay from them
const CARS = new Set(['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']);

/** Where the middle of the way to ride is, m to the right of the drawn line: cycle paths have a side to walk on. */
const rideOff = (seg) => (seg.way && dividedPath(seg.way)?.ride.off) || 0;
/** A cycle path where everybody rides the way it is drawn. */
const oneWay = (seg) => (seg.cls === 'cycleway' || seg.cls === 'path') && !!seg.way?.ow;
/** Metres right of there. Squares, footpaths and narrow lanes: the middle. */
const outBy = ({ cls, width, way }) => (cls === 'cycleway' ? (way?.ow ? 0 : (way && dividedPath(way)?.ride.w || width) / 4) : CARS.has(cls) ? width / 2 - KERB : 0);

/** The other half of a divided street. The data has no one-way tags, but both halves are drawn in driving
 *  direction (traffic.js relies on it too): the other one runs the opposite way, on the left, within 30 m. */
function otherHalf(ctx, r) {
  if (!r.seg.name || !CARS.has(r.seg.cls)) return null;
  const x = r.x + Math.cos(r.dir) * 17, z = r.z - Math.sin(r.dir) * 17;
  const o = ctx.nearestRoad(x, z, 13, (s) => s !== r.seg && s.name === r.seg.name && s.level === r.seg.level && CARS.has(s.cls));
  return o && Math.cos(o.dir - r.dir) < -0.9 ? o : null;
}

/** Where a slip road runs into a wider street, its last metres lie on that street's asphalt: there the wide one counts. */
function mergedInto(ctx, r, free) {
  if (!CARS.has(r.seg.cls)) return r;
  const o = ctx.nearestRoad(r.x, r.z, 4, (s) => s !== r.seg && s.name === r.seg.name && s.level === r.seg.level && CARS.has(s.cls) && s.width > r.seg.width + 2);
  if (!o || o.dist > o.seg.width / 2 - KERB || !free(o.x, o.z, r.dir)) return r;
  const same = Math.cos(o.dir - r.dir);
  if (same < -0.9 && !o.seg.way?.ow) return { ...o, dir: o.dir + Math.PI }; // two-way, and only drawn the other way
  return same > 0.9 ? o : r;
}

/**
 * r: a point on a street, from ctx.nearestRoad. facing: the way you would like to go, or null.
 * free(x, z, heading): is there room? parked(x, z, m): does a car stand there, or less than m from it? Returns { x, z, heading }.
 */
export function keepRight(ctx, r, facing, free, parked = () => null) {
  r = mergedInto(ctx, r, free);
  let heading = r.dir;
  if (facing !== null && Math.cos(facing - r.dir) < 0 && !oneWay(r.seg)) {
    const o = otherHalf(ctx, r);
    // Not against the traffic: over to the half that goes your way.
    if (o && free(o.x, o.z, o.dir)) { r = o; heading = o.dir; } else heading += Math.PI;
  }
  const middle = rideOff(r.seg) * Math.sign(Math.cos(heading - r.dir));
  for (let out = outBy(r.seg); out > 0.3 || (!out && oneWay(r.seg)); out -= 0.5) {
    const x = r.x - Math.cos(heading) * (middle + out), z = r.z + Math.sin(heading) * (middle + out);
    if (ROW.some((d) => parked(x + Math.sin(heading) * d, z + Math.cos(heading) * d, BESIDE))) continue; // beside the row, not in a gap of it
    // Room to set off, too: not right behind a post or a corner.
    if ([0, 2, 4].every((d) => free(x + Math.sin(heading) * d, z + Math.cos(heading) * d, heading))) return { x, z, heading, seg: r.seg };
  }
  return { x: r.x, z: r.z, heading, seg: r.seg };
}

/** Metres you can ride along the street from `at` ({ x, z, heading }) before something is in the way; `most` if nothing is. */
export function roomAhead(ctx, { x, z, heading: h }, most) {
  for (let d = 0; d < most; d++) {
    const r = ctx.nearestRoad(x + Math.sin(h) * 2, z + Math.cos(h) * 2, 3, (s) => s.level === 0);
    const off = r ? Math.atan2(r.x - x, r.z - z) - h : 0, turn = Math.atan2(Math.sin(off), Math.cos(off));
    if (Math.abs(turn) < 1.2) h += Math.max(-0.3, Math.min(0.3, turn)); // follow its bends
    x += Math.sin(h); z += Math.cos(h);
    if (ctx.blockedAt(x, z)) return d;
  }
  return most;
}
