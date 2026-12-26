// Finds where streets run through buildings. Used by src/features/passages.js, normally while building the site (vite.config.js).
import { isLisebergBridge } from '../landmarks/liseberg-bridge-plan.js';
import { flatToXZArray, pointInRing, distSqToSegment } from './geo.js';
import { fromPlanes, toPlanes } from './planes.js';
import { roadWidth } from './road-width.js';

/** Building classes that stand on posts (canopies.js): the bike rides under them, so they have no gateways. */
export const OPEN_CLASSES = new Set(['roof', 'carport', 'shelter']);
const NOT_RIDEABLE = new Set(['steps', 'motorway', 'trunk']);
const NEAR = 1.1;        // a wall closer than this to a centreline would stop the bike on the street
const NEAR_R = 1;        // ... so the bike may use this much on both sides of the centreline
const MIN_DEPTH = 0.6;   // shallower overlaps are sloppy outlines, not gateways
const DRIVE = 2.5;       // m: a street that ends no deeper than this in a house ends at its door
const GARAGES = new Set(['garage', 'garages']); // in these at any depth
const ON_WALL = 0.15;    // m: the map gives streets and walls to a decimetre, so a point on a wall may lie this far from it
const MOUTH = 0.6;       // m: ... and where another street goes on from its end, that one leads out
const CELL = 25;

/**
 * pieces: flat [ax, az, bx, bz, r², ...]: strips the bike may use although they touch the building.
 * runs: {p: [x, z, ...], r, h, open0, open1}: the parts of streets inside it; openN = that end is a wall crossing.
 */
export function findPassages(buildings, segments) {
  // Uniform grid as linked lists in typed arrays: 24,000 buildings are filed without allocating.
  const N = 512, head = new Int32Array(N * N).fill(-1);
  let next = new Int32Array(buildings.length * 4), item = new Int32Array(buildings.length * 4), used = 0;
  const box = new Float64Array(buildings.length * 4);
  const key = (i, k) => ((i + N / 2) & (N - 1)) * N + ((k + N / 2) & (N - 1));
  buildings.forEach((b, bi) => {
    if (OPEN_CLASSES.has(b.c)) return;
    const p = b.r[0];
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i] / 10, z = -p[i + 1] / 10;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    x0 -= NEAR; z0 -= NEAR; x1 += NEAR; z1 += NEAR;
    const q = bi * 4;
    box[q] = x0; box[q + 1] = z0; box[q + 2] = x1; box[q + 3] = z1;
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let k = Math.floor(z0 / CELL); k <= Math.floor(z1 / CELL); k++) {
        if (used === next.length) { const g = (a) => { const o = new Int32Array(a.length * 2); o.set(a); return o; }; next = g(next); item = g(item); }
        const c = key(i, k);
        item[used] = bi; next[used] = head[c]; head[c] = used++;
      }
  });

  const ends = new Set(), goesOn = new Set(), dot = (p, i) => p[i] * 1e6 + p[i + 1]; // points of streets, and those that two of them share
  for (const { t, p } of segments) if (t === 'road') for (let i = 0; i < p.length; i += 2) { const k = dot(p, i); if (ends.has(k)) goesOn.add(k); else ends.add(k); }

  const rings = new Map();
  const ringsOf = (bi) => rings.get(bi) || rings.set(bi, buildings[bi].r.map(flatToXZArray)).get(bi);
  const byBuilding = new Map();
  const touching = new Map(); // building index -> polyline edges near it
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || NOT_RIDEABLE.has(s.c) || isLisebergBridge(s)) continue; // the last: runs in above the ground floor
    const p = s.p;
    touching.clear();
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10;
      const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz);
      for (let ci = Math.floor(x0 / CELL); ci <= Math.floor(x1 / CELL); ci++)
        for (let ck = Math.floor(z0 / CELL); ck <= Math.floor(z1 / CELL); ck++)
          for (let e = head[key(ci, ck)]; e >= 0; e = next[e]) {
            const bi = item[e], q = bi * 4;
            if (x1 < box[q] || x0 > box[q + 2] || z1 < box[q + 1] || z0 > box[q + 3]) continue;
            const l = touching.get(bi);
            if (!l) touching.set(bi, [i]); else if (l[l.length - 1] !== i) l.push(i);
          }
    }
    for (const [bi, edges] of touching) addStreet(s, bi, edges);
  }
  return { byBuilding };

  function addStreet(s, bi, edges) {
    const rs = ringsOf(bi), p = s.p;
    const r = Math.max(1.2, Math.min(2.5, roadWidth(s) / 2));
    const runs = [], near = [];
    let run = null, last = -2;
    for (const i of edges) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10;
      const x0 = Math.min(ax, bx) - NEAR, x1 = Math.max(ax, bx) + NEAR, z0 = Math.min(az, bz) - NEAR, z1 = Math.max(az, bz) + NEAR;
      const cuts = [0];
      let close = false;
      for (const ring of rs) for (let k = 0, n = ring.length; k < n; k += 2) {
        const m = k + 2 < n ? k + 2 : 0, cx = ring[k], cz = ring[k + 1], dx = ring[m], dz = ring[m + 1];
        if ((cx < x0 && dx < x0) || (cx > x1 && dx > x1) || (cz < z0 && dz < z0) || (cz > z1 && dz > z1)) continue;
        const den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx);
        if (den) {
          const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den;
          if (t > 0 && t < 1 && u >= 0 && u <= 1) { cuts.push(t); close = true; }
        }
        close ||= distSqToSegment(cx, cz, ax, az, bx, bz) < NEAR * NEAR || distSqToSegment(ax, az, cx, cz, dx, dz) < NEAR * NEAR
          || distSqToSegment(bx, bz, cx, cz, dx, dz) < NEAR * NEAR;
      }
      cuts.sort((a, b) => a - b); cuts.push(1);
      if (last !== i - 2) run = null; // the edges between were clear of the building
      last = i;
      let inside = false;
      const at = near.length; // where this edge goes in near
      for (let q = 0; q < cuts.length - 1; q++) {
        const t0 = cuts[q], t1 = cuts[q + 1], tm = (t0 + t1) / 2;
        if (t1 - t0 < 1e-9) continue;
        if (!solidAt(ax + (bx - ax) * tm, az + (bz - az) * tm, rs)) { run = null; continue; }
        inside = true;
        if (!run) runs.push(run = { p: [ax + (bx - ax) * t0, az + (bz - az) * t0], r, h: r < 1.6 ? 3 : 3.8, open0: t0 > 0, open1: false, on: [] });
        run.p.push(ax + (bx - ax) * t1, az + (bz - az) * t1);
        run.open1 = t1 < 1;
        run.on.push([at, t0, t1]);
      }
      if (close || inside) near.push([ax, az, bx, bz]);
    }
    if (!near.length) return;
    const deep = runs.filter((q) => depth(q.p, rs) >= MIN_DEPTH);
    const { length } = p, on0 = goesOn.has(dot(p, 0)), on1 = goesOn.has(dot(p, length - 2)); // does another street go on from its ends?
    for (const g of deep) { // a street with a point right on the wall has no crossing to find there
      const same = (i, k) => Math.abs(g.p[i] * 10 - p[k]) < 0.6 && Math.abs(g.p[i + 1] * 10 + p[k + 1]) < 0.6, n = g.p.length;
      g.open0 ||= toWall(g.p[0], g.p[1], rs) < (on0 && same(0, 0) ? MOUTH : ON_WALL);
      g.open1 ||= toWall(g.p[n - 2], g.p[n - 1], rs) < (on1 && same(n - 2, length - 2) ? MOUTH : ON_WALL);
    }
    const blind = (q) => (!q.open0 && !on0) || (!q.open1 && !on1);
    const gates = deep.filter((q) => !blind(q) || (!GARAGES.has(buildings[bi].c) && long(q.p) >= DRIVE));
    const rr = gates.length ? r : NEAR_R;
    let e = byBuilding.get(buildings[bi]);
    if (!e) byBuilding.set(buildings[bi], (e = { pieces: [], runs: [] }));
    const shut = deep.filter((q) => !gates.includes(q)).flatMap((q) => q.on); // no gateway there: the bike stops at the wall
    near.forEach(([ax, az, bx, bz], k) => {
      const l = Math.hypot(bx - ax, bz - az), end = (NEAR_R + 0.1) / l, dm = (v) => Math.round(v * 10) / 10; // packPassages keeps whole dm
      let from = 0;
      const piece = (t0, t1) => { if (t1 > t0) e.pieces.push(dm(ax + (bx - ax) * t0), dm(az + (bz - az) * t0), dm(ax + (bx - ax) * t1), dm(az + (bz - az) * t1), rr * rr); };
      for (const [, t0, t1] of shut.filter((q) => q[0] === k)) { piece(from, t0 - end); from = t1 + end; }
      piece(from, 1);
    });
    for (const q of deep) delete q.on;
    e.runs.push(...gates);
  }
}

/** Inside the outline but not in a courtyard. */
export function solidAt(x, z, rs) {
  if (!pointInRing(x, z, rs[0])) return false;
  for (let i = 1; i < rs.length; i++) if (pointInRing(x, z, rs[i])) return false;
  return true;
}

/** The length of a line of x, z, ... */
function long(p) {
  let l = 0;
  for (let i = 0; i + 3 < p.length; i += 2) l += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
  return l;
}

/** How far the deepest sampled point of a run is from any wall. */
function depth(p, rs) {
  let best = 0;
  for (let i = 0; i + 3 < p.length; i += 2) for (const t of [0.25, 0.5, 0.75, 1]) {
    const x = p[i] + (p[i + 2] - p[i]) * t, z = p[i + 1] + (p[i + 3] - p[i + 1]) * t;
    best = Math.max(best, toWall(x, z, rs));
  }
  return best;
}

/** Distance from (x, z) to the nearest wall. */
function toWall(x, z, rs) {
  let d = Infinity;
  for (const ring of rs) for (let k = 0, n = ring.length; k < n; k += 2) d = Math.min(d, distSqToSegment(x, z, ring[k], ring[k + 1], ring[(k + 2) % n], ring[(k + 3) % n]));
  return Math.sqrt(d);
}

/** A number that tells buildings apart by their first two corners (terraced houses often share the first). */
export function outlineKey({ r: [p] }) {
  const second = (Math.imul(p[2], 73856093) ^ Math.imul(p[3], 19349663)) >>> 20; // 12 bits
  return joinKey(p[0], p[1], second);
}
const joinKey = (x, y, second) => ((x + 1e5) * 2e5 + y + 1e5) * 4096 + second;
const splitKey = (key) => { const second = key % 4096, xy = (key - second) / 4096; return [Math.floor(xy / 2e5) - 1e5, xy % 2e5 - 1e5, second]; };

/** byBuilding as three typed arrays: see packPassages. */
export function flatten(byBuilding) {
  const keys = [], counts = [], data = [];
  for (const [b, { pieces, runs }] of byBuilding) {
    keys.push(outlineKey(b)); counts.push(pieces.length, runs.length);
    for (const v of pieces) data.push(v);
    for (const { p, r, h, open0, open1 } of runs) { counts.push(p.length); data.push(r, h, +open0, +open1, ...p); }
  }
  return { keys: Float64Array.from(keys), counts: Int32Array.from(counts), data: Float32Array.from(data) };
}

/** Undo flatten(): calls each(index, {pieces, runs}) in the same order. */
export function unflatten({ keys, counts, data }, each) {
  let c = 0, d = 0;
  for (let i = 0; i < keys.length; i++) {
    const n = counts[c++], runs = new Array(counts[c++]), pieces = data.subarray(d, d += n);
    for (let k = 0; k < runs.length; k++) {
      const [r, h, open0, open1] = data.subarray(d, d += 4);
      runs[k] = { p: data.subarray(d, d += counts[c++]), r, h, open0: !!open0, open1: !!open1 };
    }
    each(i, { pieces, runs });
  }
}

const PIECE = 5; // numbers per street piece: ax, az, bx, bz in metres, then the reach squared

/**
 * All passages as one file (planes.js). Whole numbers: how many keys, counts, street pieces and numbers about runs; the keys as x, y
 * and hash, column by column; the counts; the street pieces column by column, in dm, from the piece before (b: from a); the runs as
 * the bits of their floats, like the reach.
 */
export function packPassages(buildings, segments) {
  const { keys, counts, data } = flatten(findPassages(buildings, segments).byBuilding);
  const pieces = [], runs = [];
  for (let i = 0, c = 0, d = 0; i < keys.length; i++) {
    const n = counts[c++];
    let left = counts[c++];
    for (const v of data.subarray(d, d += n)) pieces.push(v);
    while (left--) { const l = 4 + counts[c++]; for (const v of data.subarray(d, d += l)) runs.push(v); }
  }
  const n = pieces.length / PIECE, cols = [[], [], [], [], []], bits = (list) => new Int32Array(Float32Array.from(list).buffer);
  for (let i = 0; i < pieces.length; i++) {
    const c = i % PIECE, dm = (at) => (at < 0 ? 0 : Math.round(pieces[at] * 10));
    if (c === 4) { cols[c].push(pieces[i]); continue; }
    if (Math.fround(dm(i) / 10) !== pieces[i]) throw new Error('passages: a street that is not in whole dm');
    cols[c].push(dm(i) - dm(i - (c < 2 ? PIECE : 2)));
  }
  const step = (list) => list.map((v, i) => v - (i ? list[i - 1] : 0)), parts = Array.from(keys, splitKey);
  return toPlanes(Int32Array.from([
    keys.length, counts.length, n, runs.length,
    ...step(parts.map((k) => k[0])), ...step(parts.map((k) => k[1])), ...parts.map((k) => k[2]),
    ...counts, ...cols.slice(0, 4).flat(), ...bits(cols[4]), ...bits(runs),
  ]));
}

/** The file -> what flatten() gave. */
export function unpackPassages(buffer) {
  const a = fromPlanes(buffer), [k, c, n, r] = a, floats = new Float32Array(a.buffer);
  const keys = new Float64Array(k), X = 4, Y = X + k, S = Y + k, C = S + k, P = C + c;
  for (let i = 0, x = 0, y = 0; i < k; i++) keys[i] = joinKey(x += a[X + i], y += a[Y + i], a[S + i]);
  const counts = a.slice(C, P), data = new Float32Array(n * PIECE + r);
  let at = 0, piece = P, run = P + n * PIECE, ax = 0, az = 0;
  for (let i = 0, q = 0; i < k; i++) {
    const end = at + counts[q++];
    let left = counts[q++];
    for (; at < end; piece++) {
      ax += a[piece]; az += a[piece + n];
      data[at++] = ax / 10; data[at++] = az / 10;
      data[at++] = (ax + a[piece + 2 * n]) / 10; data[at++] = (az + a[piece + 3 * n]) / 10;
      data[at++] = floats[piece + 4 * n];
    }
    while (left--) for (let l = 4 + counts[q++]; l > 0; l--) data[at++] = floats[run++];
  }
  return { keys, counts, data };
}
