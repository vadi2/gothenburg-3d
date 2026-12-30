// Traffic islands: refuges at crossings, wedges between lanes and the middle of small roundabouts, where the city's survey has them: public/data/traffic-islands.json, from pipeline/traffic_islands.py.
// street-details.js lays them with its kerbs and pavements, so people and the bike stand on them too.
import { ShapeUtils, Vector2 } from 'three';
import { pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { streetY, underStreet } from '../core/street-height.js';

const KERB = 0.18;               // m, the kerbstones
const HIGH = 0.12, DIP = 0.01;   // m: the kerb above the asphalt, the setts below the kerb
const STEP = 1.5;                // m between two points of a kerb, so that it follows the ground
const GRANITE = [0.7, 0.69, 0.66], SETTS = [0.74, 0.73, 0.7], LAWN = [0.092, 0.124, 0.032];
const UP = [0, 1, 0];

const BESIDE = 3, INSIDE = [0.4, 0.3, 0.2]; // m: a post that stands so close to an island moves onto it, so far from its edge if there is room

/** Islands from the data as { ring: x, z pairs in m, x, z: their middle, lawn: the outline of the grass on it, or null }; at(x, z): which of them lies there; near(x, z, r): or no further away than r, at most BESIDE; onto(x, z): the point on the island beside a post, if there is one. */
export function trafficIslands({ islands }) {
  const metres = (r) => r.map((v, i) => (i & 1 ? -v : v) / 100);
  const grid = new Grid(20), list = islands.map(({ r, g }) => {
    const ring = metres(r), b = ringBounds(ring), o = { ring, lawn: g ? metres(g) : null, x: (b.minx + b.maxx) / 2, z: (b.minz + b.maxz) / 2 };
    grid.insert(o, b.minx - BESIDE, b.minz - BESIDE, b.maxx + BESIDE, b.maxz + BESIDE);
    return o;
  });
  const at = (x, z) => grid.at(x, z).find((o) => pointInRing(x, z, o.ring)) ?? null;
  const near = (x, z, r) => at(x, z) ?? grid.at(x, z).find((o) => edge(o.ring, x, z).d < r) ?? null;
  const onto = (x, z) => {
    if (at(x, z)) return [x, z];
    const [first] = grid.at(x, z).map((o) => ({ ring: o.ring, ...edge(o.ring, x, z) })).sort((a, b) => a.d - b.d);
    if (!first || first.d > BESIDE || first.d < 0.01) return null;
    return INSIDE.map((into) => [x, z].map((v, i) => v + ((first.at[i] - v) * (first.d + into)) / first.d)).find(([u, w]) => pointInRing(u, w, first.ring) && edge(first.ring, u, w).d > 0.19) ?? null;
  };
  return { list, at, near, onto };
}

/** How high the top of an island lies above ctx.heightAt at x, z. up: the top of the asphalt above the ground. */
export const islandTop = (ctx, x, z, up) => underStreet(ctx, x, z, up) + up + HIGH - DIP - streetY(ctx, x, z);

/** Adds the kerb and the top of an island to `out`, a lawn to `green`. PAVE: where the stones are in the picture of the pavement (street-wear.js); quad: as in street-details.js. */
export function layIsland(ctx, { ring, lawn }, up, out, green, PAVE, quad) {
  const pts = [], kerb = PAVE.kerb.map((v) => v / PAVE.size), side = Math.sign(ShapeUtils.area(vectors(ring)));
  for (let i = 0; i < ring.length; i += 2) {
    const [x, z, u, w] = [ring[i], ring[i + 1], ring[(i + 2) % ring.length], ring[(i + 3) % ring.length]], n = Math.ceil(Math.hypot(u - x, w - z) / STEP);
    for (let k = 0; k < n; k++) pts.push([x + ((u - x) * k) / n, z + ((w - z) * k) / n]);
  }
  const ways = pts.map(([x, z], i) => inwards(pts.at(i - 1), [x, z], pts[(i + 1) % pts.length], side));
  const at = (i, d) => [pts[i][0] + ways[i][0] * d, pts[i][1] + ways[i][1] * d], high = ([x, z], y) => [x, underStreet(ctx, x, z, up) + up + y, z];
  let along = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length, [a, b, c, d] = [at(i, 0), at(j, 0), at(j, KERB), at(i, KERB)], next = along + Math.hypot(b[0] - a[0], b[1] - a[1]) / PAVE.size;
    const uv = [kerb[0], along, kerb[0], next, kerb[1], next, kerb[1], along];
    quad(out, high(a, -HIGH), high(b, -HIGH), high(b, HIGH), high(a, HIGH), [-ways[i][0], 0, -ways[i][1]], GRANITE, uv);
    quad(out, high(a, HIGH), high(b, HIGH), high(c, HIGH), high(d, HIGH), UP, GRANITE, uv);
    along = next;
  }
  const inner = pts.map((_, i) => at(i, KERB)), bed = lawn && Array.from({ length: lawn.length / 2 }, (_, i) => [lawn[2 * i], lawn[2 * i + 1]]);
  const all = bed ? [...inner, ...bed] : inner, top = (q) => high(q, HIGH - DIP);
  const [ux, uz] = longest(ring);
  for (const t of ShapeUtils.triangulateShape(inner.map(vector), bed ? [bed.map(vector)] : [])) strips(t.map((k) => all[k]), ux, uz, PAVE, (piece, uv) => {
    for (let k = 1; k + 1 < piece.length; k++) quad(out, top(piece[0]), top(piece[k]), top(piece[k + 1]), top(piece[k + 1]), UP, SETTS, [uv[0], uv[k], uv[k + 1], uv[k + 1]].flat());
  });
  if (bed) for (const [a, b, c] of ShapeUtils.triangulateShape(bed.map(vector), [])) quad(green, top(bed[a]), top(bed[b]), top(bed[c]), top(bed[c]), UP, LAWN, [0, 0, 0, 0, 0, 0, 0, 0]);
}

/** The point on the edge of a ring closest to x, z, and how far away it is: { d, at }. */
function edge(ring, x, z) {
  let best = null;
  for (let i = 0; i < ring.length; i += 2) {
    const ax = ring[i], az = ring[i + 1], dx = ring[(i + 2) % ring.length] - ax, dz = ring[(i + 3) % ring.length] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), at = [ax + dx * t, az + dz * t], d = Math.hypot(at[0] - x, at[1] - z);
    if (!best || d < best.d) best = { d, at };
  }
  return best;
}
const vector = ([x, z]) => new Vector2(x, z);
const vectors = (ring) => Array.from({ length: ring.length / 2 }, (_, i) => new Vector2(ring[2 * i], ring[2 * i + 1]));

/** The way from corner b of a ring into it, so long that a kerb along both its sides is 1 wide. side: 1 or -1, which way round the ring goes. */
function inwards(a, b, c, side) {
  const n = [[a, b], [b, c]].map(([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(-side * (q[1] - p[1])) / l, (side * (q[0] - p[0])) / l]; });
  const x = n[0][0] + n[1][0], z = n[0][1] + n[1][1], l = Math.max(0.8, (x * x + z * z) / 2); // a sharp corner is not drawn out
  return [x / l, z / l];
}

/** The direction of a ring's longest side. */
function longest(ring) {
  let best = [1, 0], most = 0;
  for (let i = 0; i < ring.length; i += 2) {
    const dx = ring[(i + 2) % ring.length] - ring[i], dz = ring[(i + 3) % ring.length] - ring[i + 1], l = Math.hypot(dx, dz);
    if (l > most) { most = l; best = [dx / l, dz / l]; }
  }
  return best;
}

/** Cuts a triangle into strips as wide as the picture of setts: each begins again at its left edge. Calls add(corners, uv of each). */
function strips(triangle, ux, uz, { setts: [from, to], size }, add) {
  const wide = to - from, across = ([x, z]) => (x * uz - z * ux) / wide, d = triangle.map(across);
  for (let k = Math.floor(Math.min(...d)); k < Math.max(...d); k++) {
    const piece = cut(cut(triangle, (q) => across(q) - k), (q) => k + 1 - across(q));
    if (piece.length > 2) add(piece, piece.map((q) => [k + (from + Math.min(1, Math.max(0, across(q) - k)) * wide) / size, (q[0] * ux + q[1] * uz) / size]));
  }
}
/** The part of a convex shape where f is positive. */
function cut(shape, f) {
  const out = [];
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length], u = f(a), v = f(b);
    if (u >= 0) out.push(a);
    if (u * v < 0) out.push([a[0] + ((b[0] - a[0]) * u) / (u - v), a[1] + ((b[1] - a[1]) * u) / (u - v)]);
  });
  return out;
}
