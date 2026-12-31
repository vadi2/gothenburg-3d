// Where a cycle path goes on wider or narrower, its edges run over to the new width along a slope, and so do its lines where the part to walk on is of another width:
// measured widths belong to whole pieces of a path, and would meet in a square step. The narrower piece gives way: wedges lie beside it. Asphalt (roads.js) and lines (street-index.js) ask here. No three.js.
import { miter } from './ribbons.js';
import { KERBED, dividedPath, linesOf, roadWidth } from './road-width.js';

const PER_METRE = 5, LEAST = 2, MOST = 8, SHARE = 0.45; // m along the path for each metre sideways; m; and at most this part of the path at each end
const STEP = 0.15, STRAIGHT = 0.9;       // m sideways: less is left as it is; cosine up to which the next path goes straight on
const PIECE = 0.5, UNDERLAP = 0.06;      // m between two sections of a wedge; m that it reaches under the path, and under the next one
const cache = new WeakMap();

/** Which cycle paths slope towards an end: Map of segment → [the end that it meets at its first end, at its last], each { o: segment, turned: is that one drawn the other way?, on: [x, z], a unit vector along it, as this path is drawn } or null. */
export function pathJoints(segments) {
  if (cache.has(segments)) return cache.get(segments);
  const nodes = new Map(), out = new Map();
  for (const s of segments) if (s.t === 'road' && !s.tu && (s.c === 'cycleway' || KERBED.has(s.c) || s.c === 'service')) for (const end of [0, 1]) {
    const k = end ? `${s.p.at(-2)},${s.p.at(-1)}` : `${s.p[0]},${s.p[1]}`;
    if (nodes.has(k)) nodes.get(k).push({ s, end }); else nodes.set(k, [{ s, end }]);
  }
  for (const arms of nodes.values()) {
    if (arms.length !== 2 || arms[0].s === arms[1].s || arms.some(({ s }) => s.c !== 'cycleway' || s.br)) continue;
    const [[x, y], [u, v]] = arms.map(away);
    if (x * u + y * v > -STRAIGHT) continue;
    const [slim, wide] = arms.sort((a, b) => roadWidth(a.s) - roadWidth(b.s)), turned = slim.end === wide.end;
    if (roadWidth(wide.s) - roadWidth(slim.s) < 2 * STEP && !moved(slim.s, wide.s, turned)) continue;
    if (!out.has(slim.s)) out.set(slim.s, [null, null]);
    const [ox, oy] = away(wide), way = slim.end ? 1 : -1;
    out.get(slim.s)[slim.end] = { o: wide.s, turned, on: [ox * way, -oy * way] };
  }
  cache.set(segments, out);
  return out;
}
function away({ s: { p }, end }) {
  const [x, y, u, v] = end ? [p.at(-2), p.at(-1), p.at(-4), p.at(-3)] : p, l = Math.hypot(u - x, v - y) || 1;
  return [(u - x) / l, (v - y) / l];
}
/** The line of path o that goes on where line l of path s ends: m to the right of s. Its own place if there is none, or if the surface changes at the line. */
function goesTo(l, s, o, turned) {
  const next = s.s || o.s || !dividedPath(s) || !dividedPath(o) ? null : linesOf(o).find((q) => !q.gap === !l.gap), off = next && (turned ? -next.off : next.off);
  return next && walkSide(s) === walkSide(o) * (turned ? -1 : 1) ? off : l.off;
}
const walkSide = (s) => Math.sign(dividedPath(s).walk.off);
const moved = (s, o, turned) => linesOf(s).some((l) => Math.abs(goesTo(l, s, o, turned) - l.off) > STEP);

/**
 * Path s along its line xz: { xz: with points where a slope begins, lines: per piece, as linesOf() gives them, with `to`: the offset at the end of the piece,
 * wedges: [{ xz, width, halves, slants: as packRibbons() has them, side: 1 on the right, -1 on the left }] beside it }. ends: as pathJoints() has them.
 */
export function slopedPath(s, xz, ends) {
  const half = roadWidth(s) / 2, n = xz.length / 2, cum = [0], mine = linesOf(s);
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(xz[2 * i] - xz[2 * i - 2], xz[2 * i + 1] - xz[2 * i - 1]));
  const all = cum[n - 1], slopes = ends.map((e) => {
    if (!e) return null;
    const by = roadWidth(e.o) / 2 - half, to = mine.map((l) => goesTo(l, s, e.o, e.turned)), most = Math.max(by, ...to.map((o, k) => Math.abs(o - mine[k].off)));
    return { by, to, long: Math.min(all * SHARE, Math.max(LEAST, Math.min(MOST, most * PER_METRE))) };
  });
  const cuts = (list) => { const out = [...cum]; for (const d of list) if (out.every((c) => Math.abs(c - d) > 0.1)) out.push(d); return out.sort((a, b) => a - b); };
  const point = (d) => {
    let i = 0;
    while (i < n - 2 && cum[i + 1] < d) i++;
    const f = Math.max(0, Math.min(1, (d - cum[i]) / (cum[i + 1] - cum[i] || 1)));
    return [xz[2 * i] + (xz[2 * i + 2] - xz[2 * i]) * f, xz[2 * i + 1] + (xz[2 * i + 3] - xz[2 * i + 1]) * f];
  };
  const far = (d, end) => 1 - (end ? all - d : d) / slopes[end].long; // of the slope: 1 at the end of the path, 0 where it begins
  const at = cuts(slopes.flatMap((q, end) => (q ? [end ? all - q.long : q.long] : []))), off = (k, d) => slopes.reduce((o, q, end) => o + (q ? Math.max(0, far(d, end)) * (q.to[k] - mine[k].off) : 0), mine[k].off);
  const wedges = slopes.flatMap((q, end) => {
    if (!q || q.by < STEP) return [];
    const [a, b] = end ? [all - q.long, all] : [0, q.long], steps = Math.ceil(q.long / PIECE);
    const along = cuts(Array.from({ length: steps + 1 }, (_, k) => a + (q.long * k) / steps)).filter((d) => d > a - 0.01 && d < b + 0.01), mid = Float64Array.from(along.flatMap(point));
    // It ends on the first section of the next path, from that one's middle to its edge: in a bend nothing stays open between the two.
    const last = end ? along.length - 1 : 0, next = last || 1, [ux, uz] = ends[end].on, reach = (half + q.by) / 2;
    return [-1, 1].map((side) => {
      const halves = along.map((d) => (q.by * Math.max(0, far(d, end)) + UNDERLAP) / 2), line = new Float64Array(mid.length), slants = along.map(() => 0);
      halves.forEach((h, k) => { const [nx, nz] = k === last ? [-uz, ux] : miter(mid, k), o = side * (k === last ? reach : half - UNDERLAP + h), on = k === last ? (end ? UNDERLAP : -UNDERLAP) : 0; line[2 * k] = mid[2 * k] + nx * o + ux * on; line[2 * k + 1] = mid[2 * k + 1] + nz * o + uz * on; });
      const dx = line[2 * next] - line[2 * next - 2], dz = line[2 * next + 1] - line[2 * next - 1], l = Math.hypot(dx, dz), cos = (dx * ux + dz * uz) / l, sin = (dz * ux - dx * uz) / l;
      halves[last] = reach * cos; slants[last] = sin / cos;
      return { xz: line, width: 2 * Math.max(...halves), halves, slants, side };
    });
  });
  return { xz: Float64Array.from(at.flatMap(point)), lines: at.slice(1).map((d, i) => mine.map((l, k) => ({ ...l, off: off(k, at[i]), to: off(k, d) }))), wedges };
}
