// Houses that stand in the water get a timber platform on piles to stand on, wide enough to ride round them, and a
// gangway to the nearest jetty or quay if no jetty touches it. Boats look after themselves (landmarks/ships.js).
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { lowWater } from '../core/low-water.js';
import { Grid } from '../core/spatial.js';
import { inPool } from './harbour-pool.js';

const OUT = 2.6, ABOVE = 0.24, REACH = 40, WIDE = 1.3; // ABOVE the water, just below the jetties (plan.js: PIER), WIDE: half a gangway
const AFLOAT = new Set(['houseboat', 'shelter', 'service']);

const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2; return a; };

/** The ring moved outwards by d metres; sharp corners are cut short. */
function widen(r, d) {
  const out = [], n = r.length, s = Math.sign(areaOf(r)) || 1;
  const off = (i, j) => { const x = r[j] - r[i], z = r[j + 1] - r[i + 1], l = Math.hypot(x, z) || 1; return [(z / l) * s, (-x / l) * s]; };
  for (let i = 0; i < n; i += 2) {
    const [ax, az] = off((i + n - 2) % n, i), [bx, bz] = off(i, (i + 2) % n), k = Math.max(0.5, 1 + ax * bx + az * bz);
    out.push(r[i] + ((ax + bx) / k) * d, r[i + 1] + ((az + bz) / k) * d);
  }
  return out;
}

/** Convex outline of a ring, so that no corner of the house leaves a ragged gap in the deck. */
function hull(r) {
  const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]);
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q) => { const h = []; for (const c of q) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], c) < 0.05) h.pop(); h.push(c); } h.pop(); return h; };
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  return [...half(p), ...half(p.reverse())].flat();
}

/** Returns { list, at(x, z) }: at gives the height of the platform or pier (piers.js) there, or null. */
export function planPlatforms(buildings, shore, deckAt, ground, piers = []) {
  const list = [...piers];
  for (const b of buildings) {
    const p = b.r[0];
    if (AFLOAT.has(b.c) || inPool(p[0] / 10, -p[1] / 10) || !shore.maybeWater(p[0] / 10, -p[1] / 10)) continue;
    const ring = flatToXZArray(p);
    if (Math.abs(areaOf(ring)) < 30) continue;
    let dry = false;
    for (let i = 0; i < ring.length && !dry; i += 2) dry = !shore.inWater(ring[i], ring[i + 1]);
    if (dry) continue;
    const edge = widen(hull(ring), OUT);
    let level = -Infinity; // the small rivers lie higher than the harbour, and fall a little on their way
    for (let i = 0; i < edge.length; i += 2) if (shore.inWater(edge[i], edge[i + 1])) level = Math.max(level, ground(edge[i], edge[i + 1]));
    for (let i = 0; i < ring.length; i += 2) level = Math.max(level, ground(ring[i], ring[i + 1]));
    const y = level + ABOVE, foot = lowWater(level) - 0.4;
    list.push({ edge, y, foot, gangway: gangway(edge, y, shore, deckAt), box: null });
  }
  const grid = new Grid(40); // every ctx.heightAt asks here
  for (const p of list) {
    const all = [...p.edge, ...(p.gangway ?? [])], xs = all.filter((_, i) => !(i % 2)), zs = all.filter((_, i) => i % 2);
    p.box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    grid.insert(p, ...p.box);
  }
  const on = (p, x, z) => x >= p.box[0] && z >= p.box[1] && x <= p.box[2] && z <= p.box[3] && (pointInRing(x, z, p.edge) || (!!p.gangway && pointInRing(x, z, p.gangway)));
  return { list, at: (x, z, skip) => { for (const p of grid.at(x, z)) if (p !== skip && on(p, x, z)) return p.y; return null; } };
}

const WAYS = Array.from({ length: 24 }, (_, k) => [Math.cos((k * Math.PI) / 12), Math.sin((k * Math.PI) / 12)]);

/** Four corners of a gangway from the platform to the nearest deck or bank; null if a deck touches it or nothing is near. */
function gangway(edge, y, shore, deckAt) {
  const from = [];
  for (let i = 0, j = edge.length - 2; i < edge.length; j = i, i += 2) {
    const dx = edge[i] - edge[j], dz = edge[i + 1] - edge[j + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz)));
    for (let k = 0; k < n; k++) from.push([edge[j] + (dx * (k + 0.5)) / n, edge[j + 1] + (dz * (k + 0.5)) / n]);
  }
  const low = (x, z) => { const d = deckAt(x, z); return d && Math.abs(d.y - y) < 1; };
  if (from.some(([x, z]) => low(x, z))) return null;
  for (let r = 0.5; r <= REACH; r += 0.5) for (const [x, z] of from) for (const [ux, uz] of WAYS) {
    const tx = x + ux * r, tz = z + uz * r, d = deckAt(tx, tz);
    if (d ? Math.abs(d.y - y) >= 1 : shore.inWater(tx, tz)) continue;
    if (pointInRing(x + ux * 0.3, z + uz * 0.3, edge)) continue;
    const a = 0.6, e = r + 0.6, w = WIDE; // a little into both
    return [x - ux * a - uz * w, z - uz * a + ux * w, x + ux * e - uz * w, z + uz * e + ux * w, x + ux * e + uz * w, z + uz * e - ux * w, x - ux * a + uz * w, z - uz * a - ux * w];
  }
  return null;
}

/** Boards, fascia, piles and railing. "free" tells whether a point is open water, where a railing is needed. */
export function drawPlatforms({ list, at }, structure, posts, free) {
  for (const p of list) {
    if (p.pier) continue; // piers.js
    const { edge, gangway: g, y: Y } = p, n = edge.length;
    let cx = 0, cz = 0;
    for (let i = 0; i < n; i += 2) { cx += (2 * edge[i]) / n; cz += (2 * edge[i + 1]) / n; }
    for (let j = 0; j < n; j += 2) {
      const i = (j + 2) % n;
      // Boards run along the house on every side and meet at the corners.
      structure.quad(edge[j], Y, edge[j + 1], edge[i], Y, edge[i + 1], cx, Y, cz, cx, Y, cz, 'wood');
      side(edge[j], edge[j + 1], edge[i], edge[i + 1], p);
    }
    if (!g) continue;
    structure.quad(g[0], Y + 0.02, g[1], g[2], Y + 0.02, g[3], g[4], Y + 0.02, g[5], g[6], Y + 0.02, g[7], 'wood');
    side(g[0], g[1], g[2], g[3], p); side(g[4], g[5], g[6], g[7], p);
  }
  function side(ax, az, bx, bz, p) {
    const Y = p.y;
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 2));
    if (l < 0.05) return;
    structure.quad(ax, Y - 0.75, az, bx, Y - 0.75, bz, bx, Y + 0.02, bz, ax, Y + 0.02, az, 'wood');
    const nx = dz / l, nz = -dx / l; // to one side; the open side is where no platform is
    for (let k = 0; k < n; k++) {
      const x0 = ax + (dx * k) / n, z0 = az + (dz * k) / n, x1 = ax + (dx * (k + 1)) / n, z1 = az + (dz * (k + 1)) / n, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const o = at(mx + nx * 0.4, mz + nz * 0.4) === null ? 1 : -1;
      const open = (x, z) => free(x + nx * 0.5 * o, z + nz * 0.5 * o) && at(x + nx * 0.5 * o, z + nz * 0.5 * o) === null;
      if (!open(mx, mz) || !open(x0 + dx / l * 0.2, z0 + dz / l * 0.2) || !open(x1 - dx / l * 0.2, z1 - dz / l * 0.2)) continue;
      const ix = -nx * o * 0.12, iz = -nz * o * 0.12;
      structure.beam([x0 + ix, Y + 0.98, z0 + iz], [x1 + ix, Y + 0.98, z1 + iz], 0.045, 0.045, 'wood');
      posts.push(x0 + ix, Y - 0.03, z0 + iz, 1, x1 + ix, Y - 0.03, z1 + iz, 1);
      if (k % 2 === 0) structure.beam([x0 - ix, p.foot, z0 - iz], [x0 - ix, Y + 0.12, z0 - iz], 0.14, 0.13, 'wood');
    }
  }
}
