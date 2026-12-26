// Where the water is and how far off its shore. No three.js or ctx here: the build runs this too.
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { E6 } from '../core/beyond-edge.js';
import { isLow } from '../core/low-water.js';

export function buildShore(water, extent, ground) {
  const ROW = 5, rows = new Map(), polys = [];
  for (const w of water) {
    if (!w.r) continue;
    const id = polys.length, rings = w.r.map(flatToXZArray);
    let area = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    rings.forEach((r, ri) => {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const e = [r[j], r[j + 1], r[i], r[i + 1], id];
        if (ri === 0) { area += (e[0] * e[3] - e[2] * e[1]) / 2; x0 = Math.min(x0, e[0]); x1 = Math.max(x1, e[0]); z0 = Math.min(z0, e[1]); z1 = Math.max(z1, e[1]); }
        for (let k = Math.floor(Math.min(e[1], e[3]) / ROW); k <= Math.floor(Math.max(e[1], e[3]) / ROW); k++) {
          let a = rows.get(k); if (!a) rows.set(k, (a = [])); a.push(e);
        }
      }
    });
    area = Math.abs(area);
    const flowing = w.c === 'river' || w.c === 'canal';
    polys.push({ rings, big: area > 5000, // what the ramps of river bridges are measured from
      // The harbour, the moat and the inner canal have stone quays; Säveån and Mölndalsån have natural banks.
      quay: w.c === 'canal' || (w.c === 'river' && (area > 1e6 || Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) < 700)),
      harbour: area > 1e6, low: isLow(w) });
  }
  const odd = new Uint8Array(polys.length), hit = [];
  /** Point in any water polygon, islands excluded. */
  function inWater(x, z) {
    const row = rows.get(Math.floor(z / ROW));
    if (!row) return false;
    let n = 0, any = false;
    for (let i = 0; i < row.length; i++) {
      const e = row[i];
      if ((e[1] > z) !== (e[3] > z) && x < ((e[2] - e[0]) * (z - e[1])) / (e[3] - e[1]) + e[0]) { odd[e[4]] ^= 1; hit[n++] = e[4]; }
    }
    while (n) { const id = hit[--n]; if (odd[id]) any = true; odd[id] = 0; }
    return any;
  }

  // Real shoreline only: not the seams between adjoining water polygons. What lies beyond the edge of the map is kept apart,
  // but for Mölndalsån where the city's streets go on over it.
  const [minx, miny, maxx, maxy] = extent, [x0, z0, x1, z1] = E6, south = Math.max(-miny, z1);
  const edges = [], beyond = [], grid = new Grid(30);
  for (const p of polys) for (const r of p.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], l = Math.hypot(dx, dz);
    if (l < 0.05) continue;
    const n = Math.ceil(l / 12);
    for (let k = 0; k < n; k++) {
      const ax = r[j] + (dx * k) / n, az = r[j + 1] + (dz * k) / n, bx = r[j] + (dx * (k + 1)) / n, bz = r[j + 1] + (dz * (k + 1)) / n;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const outside = mx < minx + 1.5 || mx > maxx - 1.5 || (-mz < miny + 1.5 && !(mx > x0 && mx < x1 && mz > z0 - 2 && mz < z1)) || -mz > maxy - 1.5;
      let nx = -dz / l, nz = dx / l; // towards land
      const wa = inWater(mx + nx * 0.4, mz + nz * 0.4), wb = inWater(mx - nx * 0.4, mz - nz * 0.4);
      if (wa === wb) continue;
      if (wa) { nx = -nx; nz = -nz; }
      const e = { ax, az, bx, bz, mx, mz, nx, nz, p, g: Math.max(0, ground(mx + nx, mz + nz)) };
      if (outside) { beyond.push(e); continue; }
      edges.push(e);
      grid.insert(e, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
  }
  // Coarse memo (one cell per shore grid cell) so that the city's 36,000 segments are sorted out cheaply.
  const CELL = grid.cell, W = Math.ceil((maxx - minx) / CELL) + 3, H = Math.ceil((maxy + south) / CELL) + 3;
  const ox = Math.floor(minx / CELL) - 1, oz = Math.floor(-maxy / CELL) - 1, memo = new Uint8Array(W * H);
  /** False only where there is certainly no water: no shore in this cell and its centre is dry. */
  const maybeWater = (x, z) => wetCell(Math.floor(x / CELL), Math.floor(z / CELL));
  function wetCell(cx, cz) {
    const i = (cz - oz) * W + cx - ox, x = (cx + 0.5) * CELL, z = (cz + 0.5) * CELL;
    if (!memo[i]) memo[i] = grid.at(x, z).length || inWater(x, z) ? 2 : 1;
    return memo[i] === 2;
  }
  /** True if no cell touched by the box can hold water. */
  function allDry(x0, z0, x1, z1) {
    const cx1 = Math.floor(x1 / CELL), cz1 = Math.floor(z1 / CELL);
    for (let cx = Math.floor(x0 / CELL); cx <= cx1; cx++) for (let cz = Math.floor(z0 / CELL); cz <= cz1; cz++) if (wetCell(cx, cz)) return false;
    return true;
  }
  /** Distance to the shore (<= reach) and the bank height there, blended between banks. */
  function near(x, z, reach, bigOnly) {
    let best = Infinity, gw = 0, w = 0;
    // Widen the search ring by ring; most queries are close to a bank.
    for (let r = Math.min(30, reach); ; r = Math.min(r * 2, reach)) {
      best = Infinity; gw = w = 0;
      const cx1 = Math.floor((x + r) / CELL), cz1 = Math.floor((z + r) / CELL);
      for (let cx = Math.floor((x - r) / CELL); cx <= cx1; cx++) for (let cz = Math.floor((z - r) / CELL); cz <= cz1; cz++) {
        const cell = grid.map.get(grid.key(cx, cz));
        if (cell) for (let i = 0; i < cell.length; i++) {
          const e = cell[i];
          if (bigOnly && !e.p.big) continue;
          const d2 = distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz), k = 1 / (d2 * d2 + 0.01);
          if (d2 < best) best = d2;
          gw += e.g * k; w += k;
        }
      }
      if (best <= r * r || r >= reach) break;
    }
    return { dist: Math.min(Math.sqrt(best), reach), bank: w ? gw / w : 0 };
  }
  return { rings: polys.reduce((n, p) => n + p.rings.length, 0), inWater, maybeWater, allDry, near, edges, beyond, edgesNear: (x, z, r) => grid.near(x, z, r) };
}
