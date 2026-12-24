// What pedestrians stand on. ctx.heightAt gives the terrain; streets, paths and pavements lie a little above it.
import { distSqToSegment } from '../core/geo.js';
import { groundSink } from '../core/terrain-mesh.js';

const LAWN_Y = -0.02;    // squares and lawns, as terrain-drape.js lays them
const CROSSING = 0.03;   // on a road: halfway up the paint of the zebra stripes
const CELL = 4, REACH = 70; // m: grid over the slabs, how near a tile must be to count

export function createFloor(ctx, isWalk) {
  let sink = null; // of ground with no lawn, square or street on it; made when first needed, as the terrain comes later
  const tiles = new Map(); // mesh of street-details.js -> { x0, z0, x1, z1, cells }
  let details = null, job = null, complete = null; // complete: { x, z }, all slabs within REACH of there are in `tiles`
  const key = (ix, iz) => (ix + 5000) * 10000 + iz + 5000;

  /** Kerbs and slabs of one tile, sorted into a grid. */
  function* index(mesh) {
    const { position, normal, color } = mesh.geometry.attributes, p = position.array, n = normal.array, c = color.array;
    const cells = new Map();
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < p.length; i += 9) {
      if (i % 9000 === 8991) yield;
      if (n[i + 1] < 0.9 || c[i] > 0.8) continue; // sides, and paint on the road
      const ax = Math.min(p[i], p[i + 3], p[i + 6]), bx = Math.max(p[i], p[i + 3], p[i + 6]), az = Math.min(p[i + 2], p[i + 5], p[i + 8]), bz = Math.max(p[i + 2], p[i + 5], p[i + 8]);
      x0 = Math.min(x0, ax); x1 = Math.max(x1, bx); z0 = Math.min(z0, az); z1 = Math.max(z1, bz);
      for (let ix = Math.floor(ax / CELL); ix <= Math.floor(bx / CELL); ix++) for (let iz = Math.floor(az / CELL); iz <= Math.floor(bz / CELL); iz++) {
        const k = key(ix, iz), a = cells.get(k);
        if (a) a.push(i); else cells.set(k, [i]);
      }
    }
    tiles.set(mesh, { x0, z0, x1, z1, cells, p });
  }

  /** Height of the pavement at x,z, -Infinity where there is none, `unknown` as long as no tile here is indexed. */
  function slabAt(x, z, unknown = -Infinity) {
    let best = unknown;
    for (const t of tiles.values()) {
      if (x < t.x0 || x > t.x1 || z < t.z0 || z > t.z1) continue;
      best ??= -Infinity;
      const p = t.p, found = t.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
      if (found) for (const i of found) {
        const ux = p[i + 3] - p[i], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vz = p[i + 8] - p[i + 2], det = ux * vz - uz * vx;
        if (Math.abs(det) < 1e-6) continue;
        const dx = x - p[i], dz = z - p[i + 2], s = (dx * vz - dz * vx) / det, r = (ux * dz - uz * dx) / det;
        if (s < 0 || r < 0 || s + r > 1) continue;
        best = Math.max(best, p[i + 1] + s * (p[i + 4] - p[i + 1]) + r * (p[i + 7] - p[i + 1]));
      }
    }
    return best;
  }

  let px = 0, pz = 0, street = 0;
  /** Paths are drawn with square ends (streets are filled up where they bend, see `bends` in roads.js). */
  function beyondEnd(p, i) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], t = (px - p[i]) * dx + (pz - p[i + 1]) * dz;
    return (i === 0 && t < 0) || (i === p.length - 4 && t > dx * dx + dz * dz);
  }

  function covers(s) { // looks at every street near the point and never picks one
    if (s.level < 0) return false;
    const y = s.top + (isWalk(s) || s.cls === 'cycleway' ? 0 : CROSSING);
    if (y <= street) return false;
    const r = (s.width / 2) ** 2;
    for (const p of s.drawn) for (let i = 0; i < p.length - 2; i += 2) {
      if (distSqToSegment(px, pz, p[i], p[i + 1], p[i + 2], p[i + 3]) >= r || (isWalk(s) && beyondEnd(p, i))) continue;
      street = y;
      return false;
    }
    return false;
  }

  return {
    /** Height in the world of the kerb or slab drawn at x,z; -Infinity: none; null: not known (yet, or too far from the camera). For the bike's wheels. */
    slab: (x, z) => slabAt(x, z, complete && Math.hypot(complete.x - x, complete.z - z) < REACH ? -Infinity : null),
    /** Are all kerbs and slabs around x,z in here? Until then `slab` can miss one that a neighbouring tile draws. */
    knows: (x, z) => !!complete && Math.hypot(complete.x - x, complete.z - z) < REACH,
    /** Keep up with the tiles around x,z; at most about a millisecond. */
    update(x, z) {
      details ||= ctx.scene.getObjectByName('street-details');
      if (!details) return;
      if (!job) {
        const laid = details.userData.laid; // where the camera was; it may have jumped since
        complete = laid && Math.hypot(laid.x - x, laid.z - z) < 100 ? { x, z } : null;
        for (const m of tiles.keys()) if (m.parent?.parent !== details) tiles.delete(m);
        search: for (const tile of details.children) for (const m of tile.children) { // a group per tile: wear on the asphalt (named materials), kerbs and slabs
          if (m.isInstancedMesh || !m.isMesh || tiles.has(m) || m.material.name || !m.geometry.attributes.color || !m.geometry.attributes.normal || m.geometry.index) continue;
          if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
          const b = m.geometry.boundingSphere;
          if (Math.hypot(b.center.x - x, b.center.z - z) - b.radius < REACH) { job = index(m); complete = null; break search; }
        }
      }
      const until = performance.now() + 1;
      while (job && performance.now() < until) if (job.next().done) job = null;
    },
    /** How far the surface at x,z lies above ctx.heightAt(x, z) = h. */
    above(x, z, h) {
      if (ctx.groundAt && h > ctx.groundAt(x, z) + 0.01) return 0; // on the deck of a bridge
      const platform = ctx.platformAt?.(x, z); // tram-platforms.js
      if (platform) return platform;
      px = x; pz = z; street = -Infinity;
      ctx.nearestRoad(x, z, 10, covers);
      street = Math.max(street, ctx.trackBedAt?.(x, z) || -Infinity); // track-beds.js
      if (street === -Infinity) street = !ctx.lawnAt || !ctx.terrain || ctx.lawnAt(x, z) ? LAWN_Y : -(sink ??= groundSink(ctx.terrain))(x, z);
      const slab = slabAt(x, z) - h;
      return slab > street && slab < 0.6 ? slab : street;
    },
  };
}
