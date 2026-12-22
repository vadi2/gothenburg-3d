// Gateways: streets that run through buildings (portals, arcades, Nordstan's indoor streets) and courtyards.
//
// findPassages() works out where each street is inside a footprint. buildings.js cuts the walls open there,
// this feature draws the inside of the passage and lets the bike through. Courtyards are open ground.
import { flatToXZArray, pointInRing, distSqToSegment } from '../core/geo.js';
import { ROAD_WIDTH } from './roads.js';

const NOT_RIDEABLE = new Set(['steps', 'motorway', 'trunk']);
const NEAR = 1.1;        // a wall closer than this to a centreline would stop the bike on the street
const NEAR_R = 1;        // ... so the bike may use this much on both sides of the centreline
const MIN_DEPTH = 0.6;   // shallower overlaps are sloppy outlines, not gateways
const CELL = 25;

let cached = null;
/** Memoised for the page: {byBuilding: Map(b -> {pieces, runs})}. */
export async function loadPassages(ctx) {
  if (!cached) {
    const [{ buildings }, { segments }] = await Promise.all([ctx.load('buildings'), ctx.load('roads')]);
    const t = performance.now();
    cached = findPassages(buildings, segments);
    ctx.stats.passageMs = Math.round(performance.now() - t);
  }
  return cached;
}

/**
 * pieces: [ax, az, bx, bz, r²]: strips the bike may use although they touch the building.
 * runs: {p: [x, z, ...], r, h, open0, open1}: the parts of streets inside it; openN = that end is a wall crossing.
 */
export function findPassages(buildings, segments) {
  // Uniform grid as linked lists in typed arrays: 24,000 buildings are filed without allocating.
  const N = 512, head = new Int32Array(N * N).fill(-1);
  let next = new Int32Array(buildings.length * 4), item = new Int32Array(buildings.length * 4), used = 0;
  const box = new Float64Array(buildings.length * 4);
  const key = (i, k) => ((i + N / 2) & (N - 1)) * N + ((k + N / 2) & (N - 1));
  buildings.forEach((b, bi) => {
    if (b.open) return; // a roof on posts, see canopies.js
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

  const rings = new Map();
  const ringsOf = (bi) => rings.get(bi) || rings.set(bi, buildings[bi].r.map(flatToXZArray)).get(bi);
  const byBuilding = new Map();
  const touching = new Map(); // building index -> polyline edges near it
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || NOT_RIDEABLE.has(s.c)) continue;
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
    const r = Math.max(1.2, Math.min(2.5, (ROAD_WIDTH[s.c] ?? 4) / 2));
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
      for (let q = 0; q < cuts.length - 1; q++) {
        const t0 = cuts[q], t1 = cuts[q + 1], tm = (t0 + t1) / 2;
        if (t1 - t0 < 1e-9) continue;
        if (!solidAt(ax + (bx - ax) * tm, az + (bz - az) * tm, rs)) { run = null; continue; }
        inside = true;
        if (!run) runs.push(run = { p: [ax + (bx - ax) * t0, az + (bz - az) * t0], r, h: r < 1.6 ? 3 : 3.8, open0: t0 > 0, open1: false });
        run.p.push(ax + (bx - ax) * t1, az + (bz - az) * t1);
        run.open1 = t1 < 1;
      }
      if (close || inside) near.push([ax, az, bx, bz]);
    }
    if (!near.length) return;
    const gates = runs.filter((q) => depth(q.p, rs) >= MIN_DEPTH);
    const rr = gates.length ? r : NEAR_R;
    let e = byBuilding.get(buildings[bi]);
    if (!e) byBuilding.set(buildings[bi], (e = { pieces: [], runs: [] }));
    for (const q of near) e.pieces.push([...q, rr * rr]);
    e.runs.push(...gates);
  }
}

/** Inside the outline but not in a courtyard. */
function solidAt(x, z, rs) {
  if (!pointInRing(x, z, rs[0])) return false;
  for (let i = 1; i < rs.length; i++) if (pointInRing(x, z, rs[i])) return false;
  return true;
}

/** How far the deepest sampled point of a run is from any wall. */
function depth(p, rs) {
  let best = 0;
  for (let i = 0; i + 3 < p.length; i += 2) for (const t of [0.25, 0.5, 0.75, 1]) {
    const x = p[i] + (p[i + 2] - p[i]) * t, z = p[i + 1] + (p[i + 3] - p[i + 1]) * t;
    let d = Infinity;
    for (const ring of rs) for (let k = 0, n = ring.length; k < n; k += 2) d = Math.min(d, distSqToSegment(x, z, ring[k], ring[k + 1], ring[(k + 2) % n], ring[(k + 3) % n]));
    best = Math.max(best, Math.sqrt(d));
  }
  return best;
}

function nearRun(x, z, run, r = run.r) {
  const p = run.p;
  for (let i = 0; i + 3 < p.length; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
  return false;
}

/** Openings in the wall (ax,az)-(bx,bz): sorted, disjoint [s0, s1, height] with s in 0..1. */
export function wallOpenings(runs, ax, az, bx, bz) {
  const L = Math.hypot(bx - ax, bz - az), out = [];
  if (!runs || L < 0.3) return out;
  for (const run of runs) {
    // The strip is convex around each straight piece, so a coarse walk plus the ends is enough.
    const n = Math.max(2, Math.ceil(L / 0.25));
    let from = -1;
    for (let i = 0; i <= n + 1; i++) {
      const s = i / n, hit = i <= n && nearRun(ax + (bx - ax) * s, az + (bz - az) * s, run, run.r - 0.1);
      if (hit && from < 0) from = s;
      else if (!hit && from >= 0) { if ((s - from) * L > 0.6) out.push([from, Math.min(1, (i - 1) / n), run.h]); from = -1; }
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const o of out) {
    const l = merged[merged.length - 1];
    if (l && o[0] <= l[1]) { l[1] = Math.max(l[1], o[1]); l[2] = Math.max(l[2], o[2]); } else merged.push(o);
  }
  return merged;
}

export default {
  name: 'passages',
  order: 21, // after the streets
  async init(ctx) {
    const { byBuilding } = await loadPassages(ctx);
    const holes = new Map();
    ctx.addPassRule((x, z, c) => {
      if (c.kind !== 'building' || !c.data) return false;
      const b = c.data;
      if (b.r.length > 1) {
        let hs = holes.get(b);
        if (!hs) holes.set(b, (hs = b.r.slice(1).map(flatToXZArray)));
        for (const h of hs) if (pointInRing(x, z, h)) return true;
      }
      const e = byBuilding.get(b);
      if (e) for (const q of e.pieces) if (distSqToSegment(x, z, q[0], q[1], q[2], q[3]) < q[4]) return true;
      return false;
    });

    const mesh = buildInteriors(ctx, byBuilding);
    ctx.scene.add(mesh);
    ctx.passages = { byBuilding, mesh };
  },
};

/** Side walls and ceiling of every passage, facing inwards. */
function buildInteriors(ctx, byBuilding) {
  const { THREE } = ctx;
  const pos = [], nrm = [], col = [];
  const wall = new THREE.Color('#b9ab90'), dado = new THREE.Color('#7d7363'), ceil = new THREE.Color('#d8d0bd');
  let count = 0;
  // Corners a, b along the way and c above b, d above a; seen from the side the normal points to.
  const quad = (a, b, c, d, n, k) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    for (const v of f > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) { pos.push(v[0], v[1], v[2]); nrm.push(n[0], n[1], n[2]); col.push(k.r, k.g, k.b); }
  };
  const side = (x0, z0, y0, x1, z1, y1, h, n) => {
    quad([x0, y0 - 0.3, z0], [x1, y1 - 0.3, z1], [x1, y1 + 1.1, z1], [x0, y0 + 1.1, z0], n, dado);
    quad([x0, y0 + 1.1, z0], [x1, y1 + 1.1, z1], [x1, y1 + h, z1], [x0, y0 + h, z0], n, wall);
  };
  for (const [b, { runs }] of byBuilding) {
    let rings = null;
    for (const run of runs) {
      count++;
      const pts = resample(run.p, 2), m = pts.length;
      const h = passageHeight(run.h, b.h / 10), r = run.r;
      const at = pts.map(([x, z], i) => {
        const a = pts[Math.max(0, i - 1)], c = pts[Math.min(m - 1, i + 1)];
        const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
        return { x, z, y: ctx.heightAt(x, z), nx: -(c[1] - a[1]) / l, nz: (c[0] - a[0]) / l };
      });
      const others = runs.filter((q) => q !== run);
      // Side corners. Where a street meets the wall at an angle, one side starts later than the other.
      const ends = new Map();
      const edge = (i, s) => {
        const e = at[i], x = e.x + e.nx * r * s, z = e.z + e.nz * r * s;
        const dir = i === 0 && run.open0 ? -1 : i === m - 1 && run.open1 ? 1 : 0;
        if (!dir) return [x, z];
        const k = i * 2 + (s > 0 ? 1 : 0);
        if (!ends.has(k)) ends.set(k, toWall(x, z, e.nz * dir, -e.nx * dir, r * 2.5, rings ||= b.r.map(flatToXZArray)));
        return ends.get(k);
      };
      for (let i = 0; i < m - 1; i++) {
        const p = at[i], q = at[i + 1];
        for (const s of [1, -1]) {
          const [x0, z0] = edge(i, s), [x1, z1] = edge(i + 1, s);
          // No wall where another passage joins.
          if (others.some((o) => nearRun((x0 + x1) / 2, (z0 + z1) / 2, o, o.r - 0.05))) continue;
          side(x0, z0, p.y, x1, z1, q.y, h, [-p.nx * s, 0, -p.nz * s]);
        }
        const [ax, az] = edge(i, 1), [bx, bz] = edge(i + 1, 1), [cx, cz] = edge(i + 1, -1), [dx, dz] = edge(i, -1);
        quad([ax, p.y + h, az], [bx, q.y + h, bz], [cx, q.y + h, cz], [dx, p.y + h, dz], [0, -1, 0], ceil);
      }
      // Streets that stop inside the building end at a wall.
      for (const [e, open, dir] of [[at[0], run.open0, 1], [at[m - 1], run.open1, -1]]) {
        if (open || others.some((o) => nearRun(e.x, e.z, o, o.r))) continue;
        const fx = e.nz * dir, fz = -e.nx * dir;
        side(e.x + e.nx * r, e.z + e.nz * r, e.y, e.x - e.nx * r, e.z - e.nz * r, e.y, h, [fx, 0, fz]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#2a2419' }));
  mesh.name = 'passages';
  ctx.stats.passages = count;
  ctx.stats.passageTriangles = pos.length / 9;
  return mesh;
}

/** Move (x, z) along (fx, fz), forwards if it is inside the building and backwards if outside, until it is on the wall. */
function toWall(x, z, fx, fz, max, rings) {
  const inside = solidAt(x, z, rings), d = inside ? 0.1 : -0.1;
  for (let t = d; Math.abs(t) <= max; t += d) {
    if (solidAt(x + fx * t, z + fz * t, rings) === inside) continue;
    const u = inside ? t - d : t; // the last point inside, so nothing sticks out of the facade
    return [x + fx * u, z + fz * u];
  }
  return [x, z];
}

/** Height of the opening in a building of height h: always some wall left above it. */
export const passageHeight = (want, h) => Math.max(2.2, Math.min(want, h - 0.4));

function resample(p, step) {
  const out = [[p[0], p[1]]];
  for (let i = 0; i + 3 < p.length; i += 2) {
    const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.max(1, Math.ceil(L / step));
    if (L < 0.01) continue;
    for (let k = 1; k <= n; k++) out.push([p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n]);
  }
  return out;
}
