// Where people walk along a street. Many footpaths of the map lie a metre or three from where the pavement is drawn, so that whoever
// follows them walks in the carriageway. Those points move out to the pavement of that street, on the side where they are.
import { pavementWidth } from '../../core/near-kerb.js';

const STREETS = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']); // those with a pavement
const REACH = 9;    // m from the middle of a street to a path that may lie in it
const EDGE = 0.6;   // m beside the kerb: still too near, people have shoulders
const PAVED = [1.3, 0.7, 0, -0.6]; // m from the kerb to where they walk, at most ACROSS of the pavement's width; nearer where a house or another street leaves no room
const ACROSS = 0.62;
const ALONG = 0.85; // cosine of the angle between a path along the street and the street; what crosses it stays
const STEP = 5;     // m between the points put into a long line
const street = (s) => STREETS.has(s.cls) && s.level === 0, layBy = (s) => s.cls === 'layby';
const DEEP = 4.2;   // m: the deepest lay-by, see pipeline/lay_bys.py

/** Half the width of the street that nearestRoad found, there: some get narrower along a slope. */
const halfOf = ({ seg, x, z }) => seg.halfAt?.(x, z) ?? seg.width / 2;

/** key(p, i): the name of point i of a path, the same for all paths that meet there. */
export function createPavements(ctx, key) {
  const moved = new Map(); // key -> [x, z]

  /** The street that x,z lies in, if a path in direction dx,dz goes along it there. off: how far it is to the side, seen that way. */
  function beside(x, z, dx, dz) {
    const r = ctx.nearestRoad(x, z, REACH, street);
    if (!r || r.dist > r.seg.width / 2 + DEEP + EDGE) return null;
    let ux = Math.sin(r.dir), uz = Math.cos(r.dir); // streets are drawn in either direction
    const along = dx * ux + dz * uz;
    if (Math.abs(along) < ALONG * Math.hypot(dx, dz)) return null;
    if (along < 0) { ux = -ux; uz = -uz; }
    const q = { seg: r.seg, x: r.x, z: r.z, ux, uz, half: halfOf(r), off: (x - r.x) * uz - (z - r.z) * ux };
    return r.dist > kerb(q, q.off < 0 ? -1 : 1) + EDGE ? null : q;
  }
  /** From the middle of the street to its kerb on that side, m: further out where there is a lay-by. */
  function kerb({ x, z, ux, uz, half }, side) {
    const nx = uz * side, nz = -ux * side, bay = ctx.nearestRoad(x + nx * (half + 0.3), z + nz * (half + 0.3), DEEP, layBy);
    return bay && bay.dist < bay.seg.width / 2 ? Math.max(half, (bay.x - x) * nx + (bay.z - z) * nz + bay.seg.width / 2) : half;
  }
  function room(q, side) {
    const half = kerb(q, side), width = pavementWidth(q, q.x + q.uz * side * half, q.z - q.ux * side * half), most = width ? width * ACROSS : PAVED[0];
    for (const far of PAVED) {
      const paved = Math.min(far, most);
      const at = (d) => [q.x + q.uz * side * (half + d), q.z - q.ux * side * (half + d)], to = at(paved);
      if (ctx.blockedAt(...to) || ctx.blockedAt(...at(paved + 0.4))) continue;
      const r = paved > 0 && ctx.nearestRoad(...to, REACH, street);
      if (!r || r.dist > halfOf(r)) return to;
    }
    return null;
  }
  const beyond = (q, side) => room(q, side) ?? room(q, -side);

  function settle(run) { // a stretch along a street goes to one side of it
    const side = run.reduce((sum, [q]) => sum + q.off, 0) < 0 ? -1 : 1;
    for (const [q, k] of run) {
      const to = !moved.has(k) && beyond(q, side);
      if (to) moved.set(k, to);
    }
  }

  return {
    /** Look at a path of the map (all that lie on the ground, before the first line()). */
    add(p) {
      let run = [];
      for (let i = 0; i < p.length; i += 2) {
        const a = Math.max(0, i - 2), b = Math.min(p.length - 2, i + 2), q = beside(p[i] / 10, -p[i + 1] / 10, p[b] - p[a], p[a + 1] - p[b + 1]);
        if (q) run.push([q, key(p, i)]); else if (run.length) { settle(run); run = []; }
      }
      if (run.length) settle(run);
    },
    /** The ends of a bridge, after every add(): a metre or two to the side is on or over its parapet. They go back to where the bridge is, but for
     *  those that would lie well inside a carriageway and have a free way from the pavement. */
    keep(p) {
      const n = p.length - 2, raw = (i) => [p[i] / 10, -p[i + 1] / 10], at = (i) => moved.get(key(p, i)) ?? raw(i);
      for (const [i, next] of [[0, 2], [n, n - 2]]) {
        if (!moved.has(key(p, i))) continue;
        const r = ctx.nearestRoad(...raw(i), REACH, street), [x, z] = at(i), [ex, ez] = at(next), steps = Math.ceil(Math.hypot(ex - x, ez - z));
        let free = r && r.dist < r.seg.width / 2 - 1;
        for (let k = 0; free && k <= steps; k++) free = !ctx.blockedAt(x + (ex - x) * k / steps, z + (ez - z) * k / steps);
        if (!free) moved.delete(key(p, i));
      }
    },
    /** The line to walk from point `from` to point `to` of a path, as x, z, x, z… Whoever has to change
     *  sides crosses at the end. straight: over a crossing or a bridge. */
    line(p, from, to, straight) {
      const out = [];
      for (let i = from, last = 0; i <= to; i += 2) {
        const [x, z] = moved.get(key(p, i)) ?? [p[i] / 10, -p[i + 1] / 10];
        if (i > from && !straight) {
          const ax = out[out.length - 2], az = out[out.length - 1], dx = x - ax, dz = z - az, n = Math.ceil(Math.hypot(dx, dz) / STEP);
          for (let k = 1; k < n; k++) {
            const q = beside(ax + dx * k / n, az + dz * k / n, dx, dz);
            if (!q) { last = 0; continue; }
            if (!last) { // the side where this piece begins
              const s = beside(ax, az, dx, dz) ?? q, off = (ax - s.x) * s.uz - (az - s.z) * s.ux;
              last = off < 0 ? -1 : 1;
            }
            const to = beyond(q, last);
            if (to) out.push(...to);
          }
          last = 0;
        }
        out.push(x, z);
      }
      return out;
    },
  };
}
