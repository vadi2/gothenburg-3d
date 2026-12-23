// Gateways: streets that run through buildings (portals, arcades, Nordstan's indoor streets) and courtyards.
//
// findPassages() works out where each street is inside a footprint. buildings.js cuts the walls open there,
// this feature draws the inside of the passage and lets the bike through. Courtyards are open ground.
import { flatToXZArray, pointInRing, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { findPassages, outlineKey, solidAt, unflatten, unpackPassages } from '../core/passage-search.js';

const only = new URLSearchParams(location.search).get('only')?.split(',');
const worker = typeof document === 'undefined'; // worker-buildings.js only wants wallOpenings
const early = worker || only && !only.includes('buildings') && !only.includes('passages') ? null : download();
early?.catch(() => {}); // reported by load

/** The search takes ~140 ms, so `npm run build` does it (vite.config.js) and the page downloads the answer. */
async function download() {
  if (import.meta.env.DEV) throw new Error('not built');
  const r = await fetch(`${import.meta.env.BASE_URL}data/passages.bin`);
  if (!r.ok) throw new Error(`data/passages.bin: ${r.status}`);
  return unpackPassages(await r.arrayBuffer());
}

let cached = null;
/** Memoised for the page: {byBuilding: Map(b -> {pieces, runs})}. */
export function loadPassages(ctx) { return (cached ??= load(ctx)); }

async function load(ctx) {
  const { buildings } = await ctx.load('buildings');
  const t = performance.now();
  let result;
  try {
    result = { byBuilding: match(buildings, await early) };
  } catch (err) {
    if (!import.meta.env.DEV) console.warn(`passages: ${err.message}; searching for them now`);
    result = findPassages(buildings, (await ctx.load('roads')).segments);
  }
  ctx.stats.passageMs = Math.round(performance.now() - t); // waiting for the download included
  return result;
}

/** Landmarks have taken buildings out of the list since, so the built answers are matched by outline, not by index. */
function match(buildings, found) {
  const { keys } = found, at = new Map(), owner = new Array(keys.length);
  keys.forEach((key, i) => { const l = at.get(key); if (l) l.push(i); else at.set(key, [i]); });
  for (const b of buildings) { const l = at.get(outlineKey(b)); if (l?.length) owner[l.shift()] = b; }
  const byBuilding = new Map();
  unflatten(found, (i, e) => { if (owner[i]) byBuilding.set(owner[i], e); });
  return byBuilding;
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
      if (!e) return false;
      const q = e.pieces;
      for (let i = 0; i < q.length; i += 5) if (distSqToSegment(x, z, q[i], q[i + 1], q[i + 2], q[i + 3]) < q[i + 4]) return true;
      return false;
    });

    const mesh = buildInteriors(ctx, byBuilding);
    ctx.scene.add(mesh);
    ctx.passages = { byBuilding, mesh };

    // The camera keeps below the ceilings, and landings keep out of the houses above.
    const roofs = new Grid(20);
    for (const [b, { runs }] of byBuilding) for (const { p, r, h } of runs) for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
      roofs.insert({ ax, az, bx, bz, r2: r * r, h: passageHeight(h, b.h / 10), top: b.h / 10 },
        Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
    ctx.addRoof((x, z) => {
      for (const q of roofs.at(x, z)) if (distSqToSegment(x, z, q.ax, q.az, q.bx, q.bz) < q.r2) { const y = ctx.heightAt(x, z); return { under: y + q.h, top: y + q.top }; }
      return null;
    });
  },
};

/** Side walls and ceiling of every passage, facing inwards. */
function buildInteriors(ctx, byBuilding) {
  const { THREE } = ctx;
  let pos = new Float32Array(1 << 20), nrm = new Int8Array(1 << 20), col = new Uint8Array(1 << 20), n3 = 0;
  const grow = (a) => { const o = new a.constructor(a.length * 2); o.set(a); return o; };
  const bytes = (hex) => new THREE.Color(hex).toArray().map((v) => Math.round(v * 255));
  const wall = bytes('#b9ab90'), dado = bytes('#7d7363'), ceil = bytes('#d8d0bd');
  let count = 0;
  // Corners a, b along the way and c above b, d above a; seen from the side the normal points to.
  const quad = (a, b, c, d, n, k) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    if (n3 + 18 > pos.length) { pos = grow(pos); nrm = grow(nrm); col = grow(col); }
    const v = f > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++, n3++) { pos[n3] = v[i][j]; nrm[n3] = Math.round(n[j] * 127); col[n3] = k[j]; }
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
  g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm.slice(0, n3), 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, n3), 3, true));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#2a2419' }));
  mesh.name = 'passages';
  ctx.stats.passages = count;
  ctx.stats.passageTriangles = n3 / 9;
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
