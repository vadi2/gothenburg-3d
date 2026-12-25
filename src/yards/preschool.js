// The fence round the yard of a preschool, with gates where a path comes in. The city asks for at least 1.6 m, all the way round and with no gap
// to crawl through (docs/reference/suburbs.md). It follows the outline on the map, moved in where that lies on a street or a pavement.
import { KERBED } from '../core/road-width.js';
import { nearKerb } from '../core/near-kerb.js';

const BAY = 2.5;       // m from post to post
const SHORT = 5;       // m, a side that just follows the one before it
const HIGH = 1.63;     // m
const TRY = 1.2;       // m between the points where a line is tried out
const FINE = 0.35;     // m between the points where it is cut
const MOST = 3.6;      // m a side may be moved in
const GATE = [1, 5.5]; // m, a gap that gets a gate: narrower ones are chance, wider ones the way in for lorries
const AIR = 0.12;      // m between the fence and a trunk, a lamp or a bike it is cut for
const LEAF = 1.25;     // m, the widest leaf
const PAVED_WAYS = new Set([...KERBED, 'living_street']); // with a pavement, from street-details.js
const PAVED = 2.5;     // m beside such a street
/** Powder-coated moss green and grey, and bare galvanised steel. */
const COATS = ['#2c4334', '#2c4334', '#83898a', '#3a3e40'];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. ring: [x0, z0, x1, z1, ...]; inDoorway from elbow-room.js. Returns { colour, bays: [[x0, z0, x1, z1]], leaves: the same, from the hinge } or null. */
export function* fenceRound(ctx, ring, inDoorway) {
  const p = []; // without doubled and needless corners
  for (let i = 0; i < ring.length; i += 2) if (!p.length || Math.hypot(ring[i] - p.at(-1)[0], ring[i + 1] - p.at(-1)[1]) > 0.6) p.push([ring[i], ring[i + 1]]);
  if (p.length > 2 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 0.6) p.pop();
  if (p.length < 3) return null;
  const n = p.length, turns = Math.sign(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * a[1], 0));
  const wall = (x, z) => ctx.blockedAt(x, z);
  const way = (x, z) => {
    const near = ctx.nearestRoad(x, z, 5, (s) => s.level === 0), big = nearKerb(ctx, x, z, 14, (s) => s.level === 0 && PAVED_WAYS.has(s.cls));
    return (near && near.dist < (near.seg.width || 2) / 2 + 0.45) || (big && big.dist < big.seg.width / 2 + PAVED);
  };
  /** Something that was there first, or the way to a door. */
  const taken = (x, z) => ctx.postAt?.(x, z, 0.04 + AIR) || inDoorway([x, z, x, z, 0.04]);
  // Each side, moved in as far as it takes.
  const sides = [];
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, inx = -dz * turns, inz = dx * turns, many = Math.max(2, Math.round(l / TRY));
    let best = l < SHORT && i ? { off: sides[i - 1].off } : null;
    for (let off = 0; !(l < SHORT && best) && off <= MOST; off += 0.6) {
      let free = 0;
      for (let k = 0; k < many; k++) { const t = ((k + 0.5) / many) * l, x = a[0] + dx * t + inx * off, z = a[1] + dz * t + inz * off; if (!wall(x, z) && !way(x, z)) free++; }
      const score = free / many - off * 0.04;
      if (!best || score > best.score) best = { score, off };
      if (free > 0.9 * many) break;
      yield;
    }
    sides.push({ x: a[0] + inx * best.off, z: a[1] + inz * best.off, ex: b[0] + inx * best.off, ez: b[1] + inz * best.off, dx, dz, off: best.off });
    yield;
  }
  // Where two sides meet now.
  const corners = sides.map((s, i) => {
    const q = sides[(i + n - 1) % n], cross = q.dx * s.dz - q.dz * s.dx;
    if (Math.abs(cross) > 0.17) {
      const t = ((s.x - q.x) * s.dz - (s.z - q.z) * s.dx) / cross, x = q.x + q.dx * t, z = q.z + q.dz * t;
      if (Math.hypot(x - p[i][0], z - p[i][1]) < 1.6 * Math.max(s.off, q.off) + 0.5) return [x, z];
    }
    return [(q.ex + s.x) / 2, (q.ez + s.z) / 2];
  });
  // Along it: where a fence can stand, and why not.
  const runs = [], gaps = [];
  let fenced = 0, open = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = corners[i], [bx, bz] = corners[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.round(l / FINE));
    if (l < 0.5) continue;
    const at = (t) => [ax + ((bx - ax) * t) / l, az + ((bz - az) * t) / l];
    const sx = (-(bz - az) / l) * 0.7, sz = ((bx - ax) / l) * 0.7, beside = (x, z) => wall(x, z) || wall(x + sx, z + sz) || wall(x - sx, z - sz); // nobody fences in a wall
    let from = null, gap = null;
    for (let k = 0; k <= many; k++) {
      const t = (k / many) * l, [x, z] = at(t), shut = k < many && beside(x, z), road = k < many && !shut && way(x, z), end = k === many || shut || road;
      if (!end && from === null) { from = t; if (gap) { if (!gap.wall) gaps.push([...at(gap.from), x, z]); gap = null; } }
      if (end && from !== null) { if (t - from > 1.2) { runs.push([...at(from), ...at(t)]); fenced += t - from; } from = null; }
      if (k < many && end) { gap ??= { from: Math.max(0, t - l / many), wall: false }; if (shut) gap.wall = true; else open += l / many; }
      if (k % 24 === 23) yield;
    }
  }
  if (fenced < 18 || fenced < 0.55 * (fenced + open)) return null; // the outline has little to do with a yard
  const bays = [], leaves = [];
  for (const [x0, z0, x1, z1] of runs) {
    const l = Math.hypot(x1 - x0, z1 - z0), many = Math.max(1, Math.round(l / BAY));
    for (let k = 0; k < many; k++) bays.push([x0 + ((x1 - x0) * k) / many, z0 + ((z1 - z0) * k) / many, x0 + ((x1 - x0) * (k + 1)) / many, z0 + ((z1 - z0) * (k + 1)) / many]);
  }
  // A tree or a lamp in the line stays, with the fence up to it on both sides.
  for (let i = bays.length - 1; i >= 0; i--) {
    const [x0, z0, x1, z1] = bays[i], l = Math.hypot(x1 - x0, z1 - z0), many = Math.ceil(l / 0.1), parts = [], at = (k) => [x0 + ((x1 - x0) * k) / many, z0 + ((z1 - z0) * k) / many];
    let from = null, whole = true;
    for (let k = 0; k <= many + 1; k++) {
      const free = k <= many && !taken(...at(k));
      if (free) from ??= k;
      else {
        if (k <= many) whole = false;
        if (from !== null && ((k - 1 - from) * l) / many > 0.3) parts.push([...at(from), ...at(k - 1)]);
        from = null;
      }
    }
    if (!whole) bays.splice(i, 1, ...parts);
    if (i % 4 === 3) yield;
  }
  const ways = gaps.filter(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0); return l > GATE[0] && l < GATE[1]; });
  if (!ways.length) { // nobody has mapped the way in: it is in the bay nearest to a street or a path
    let best = null;
    for (const [i, [x0, z0, x1, z1]] of bays.entries()) {
      if (i % 8 === 7) yield;
      const l = Math.hypot(x1 - x0, z1 - z0), r = l > 1.8 && ctx.nearestRoad((x0 + x1) / 2, (z0 + z1) / 2, 25, (s) => s.level === 0);
      if (r && (!best || r.dist < best.dist)) best = { i, dist: r.dist };
    }
    if (best) ways.push(...bays.splice(best.i, 1));
  }
  // Two leaves, open into the yard: whoever rides past can go in.
  for (const [x0, z0, x1, z1] of ways) {
    const l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l, inx = -dz * turns, inz = dx * turns, w = Math.min(LEAF, l / 2 - 0.05);
    for (const [x, z, s, k] of [[x0, z0, 1, 0], [x1, z1, -1, 1]]) {
      const a = 1.45 + 0.35 * hash(x0, z0, k), c = Math.cos(a) * s, d = Math.sin(a), ex = x + (dx * c + inx * d) * w, ez = z + (dz * c + inz * d) * w;
      if ([0.3, 0.65, 1].every((t) => { const px = x + (ex - x) * t, pz = z + (ez - z) * t; return !wall(px, pz) && !way(px, pz) && !taken(px, pz); })) leaves.push([x, z, ex, ez]);
    }
  }
  return { colour: COATS[Math.floor(hash(p[0][0], p[0][1], 5) * 0.999 * COATS.length)], bays, leaves };
}

/** The straight fence from (x0, z0) to (x1, z1) in bays, [x0, z0, x1, z1] each. */
export const baysOf = ([[x0, z0], [x1, z1]]) => {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / BAY), at = (i) => [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
  return Array.from({ length: n }, (_, i) => [...at(i), ...at(i + 1)]);
};

/** What a bike runs into, for ctx.posts. */
export const fenceBars = (fence) => [...fence.bays, ...fence.leaves].map(([x0, z0, x1, z1]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(x1 - x0, z1 - z0), len: Math.hypot(x1 - x0, z1 - z0) }));

/** Posts, rails and mesh round (x0, z0), at h(x, z) above y0: { solid: positions, normals and colours, mesh: positions, normals, colours and uv }. high: m, if not HIGH. */
export function fenceShape(T, { colour, bays, leaves, high: top = HIGH }, h, x0, z0, y0) {
  const solid = { p: [], n: [], c: [] }, mesh = { p: [], n: [], c: [], uv: [] }, col = new T.Color(colour), seen = new Set();
  const quad = (to, a, b, c, d, n, uv, k = 1) => [a, b, c, a, c, d].forEach((q, i) => { to.p.push(...q); to.n.push(...n); to.c.push(col.r * k, col.g * k, col.b * k); if (uv) to.uv.push(...uv[[0, 1, 2, 0, 2, 3][i]]); });
  /** An upright of w x d m, its width along (dx, dz). */
  const post = (x, z, dx, dz, w, d, low, high) => {
    const X = x - x0, Z = z - z0, corner = (s, t, y) => [X + (dx * s * w - dz * t * d) / 2, y - y0, Z + (dz * s * w + dx * t * d) / 2];
    for (const [s0, t0, s1, t1, nx, nz] of [[-1, 1, 1, 1, -dz, dx], [1, 1, 1, -1, dx, dz], [1, -1, -1, -1, dz, -dx], [-1, -1, -1, 1, -dx, -dz]]) quad(solid, corner(s0, t0, low), corner(s1, t1, low), corner(s1, t1, high), corner(s0, t0, high), [nx, 0, nz]);
    quad(solid, corner(-1, 1, high), corner(1, 1, high), corner(1, -1, high), corner(-1, -1, high), [0, 1, 0]);
  };
  const once = (x, z, dx, dz, thick) => {
    const key = `${Math.round(x * 5)},${Math.round(z * 5)}`;
    if (seen.has(key)) return;
    seen.add(key);
    const y = h(x, z);
    post(x, z, dx, dz, thick, 0.04, y - 0.4, y + top + 0.05);
  };
  for (const [list, gate] of [[leaves, true], [bays, false]]) for (const [ax, az, bx, bz] of list) {
    const l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, ya = h(ax, az), yb = gate ? ya : h(bx, bz), low = gate ? 0.1 : 0.03;
    const P = (t, y) => [ax + (bx - ax) * t - x0, ya + (yb - ya) * t + y - y0, az + (bz - az) * t - z0];
    quad(mesh, P(0, low), P(1, low), P(1, top), P(0, top), [-dz, 0, dx], [[0, 0], [l / 0.4, 0], [l / 0.4, (top - low) / 0.4], [0, (top - low) / 0.4]]);
    if (gate) { // a frame of tube round the leaf
      for (const t of [0.04, 0.98]) { const [x, , z] = P(t, 0); post(x + x0, z + z0, dx, dz, 0.045, 0.045, ya + low, ya + top); }
      for (const y of [low, top - 0.045]) for (const s of [-1, 1]) { const o = s * 0.022, q = (t, up) => { const v = P(t, y + up); return [v[0] - dz * o, v[1], v[2] + dx * o]; }; quad(solid, ...(s > 0 ? [q(0, 0), q(1, 0), q(1, 0.045), q(0, 0.045)] : [q(1, 0), q(0, 0), q(0, 0.045), q(1, 0.045)]), [-dz * s, 0, dx * s]); }
      seen.delete(`${Math.round(ax * 5)},${Math.round(az * 5)}`);
      once(ax, az, dx, dz, 0.09);
    } else { once(ax, az, dx, dz, 0.06); once(bx, bz, dx, dz, 0.06); }
  }
  return { solid, mesh };
}

/** Welded steel mesh, 0.4 x 0.4 m: an upright wire every 5 cm, two lying ones every 20. The finer copies for far away keep the share of wire, so it thins out to a veil. */
export function wireTexture(THREE) {
  const N = 128, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = N;
  g.fillStyle = '#fff';
  for (let i = 0; i < 8; i++) g.fillRect(i * 16 + 7, 0, 2, N);
  for (let i = 0; i < 2; i++) g.fillRect(0, i * 64 + 30, N, 4);
  // The empty part has to be white as well, or the edges of the wires darken.
  const d = g.getImageData(0, 0, N, N);
  for (let i = 0; i < d.data.length; i += 4) d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
  const t = new THREE.DataTexture(new Uint8Array(d.data.buffer), N, N);
  Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return t;
}
