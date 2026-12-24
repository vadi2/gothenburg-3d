// Bushes and young birches on the banks of the highways, in thickets with mown grass between them (docs/reference/bridges-and-highways.md).
// A bush is a small linden that stands so deep in the ground that only its crown looks out.
import { isRamp, roadWidth } from '../../core/road-width.js';
import { distSqToSegment, rng } from '../../core/geo.js';
import { Grid } from '../../core/spatial.js';

const HIGHWAY = new Set(['motorway', 'trunk']);
const STEP = 1.8;                // m along the road between two places that are tried
const FROM = 5.5, TO = 17;      // m from the edge of the asphalt: mown up to there, and how far the thickets reach
const THICK = 0.53;             // of the noise (0..1): where a thicket begins
/** How deep a bush stands, for a linden of size 1, m. Its crown is widest at 6.3 m. */
const SUNK = 4.7;
const APART = 1.4;              // m, at least, between two stems
const BAYS = 9.4;               // m from the middle of a car park's aisle to behind its bays (traffic/parked.js), with room for a bush

/** Calls add(x, z, birch, size, sunk) for each plant. free(x, z): nothing else is there. noise(u, v): smooth, 0..1. */
export function* plantVerges({ segments, ctx, free, noise, add }) {
  const rand = rng(1967), highway = (s) => HIGHWAY.has(s.cls); // the year Tingstadstunneln was dug
  const cells = new Map(), key = (x, z) => Math.floor(x / APART) * 65536 + Math.floor(z / APART);
  const apart = (x, z) => {
    for (let i = -APART; i <= APART; i += APART) for (let j = -APART; j <= APART; j += APART) {
      if (cells.get(key(x + i, z + j))?.some((o) => Math.hypot(o[0] - x, o[1] - z) < APART)) return false;
    }
    return true;
  };
  const aisles = new Grid(20);
  for (const { sc, tu, p } of segments) if (sc === 'parking_aisle' && !tu) for (let i = 2; i < p.length; i += 2) {
    const q = [p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10];
    aisles.insert(q, Math.min(q[0], q[2]) - BAYS, Math.min(q[1], q[3]) - BAYS, Math.max(q[0], q[2]) + BAYS, Math.max(q[1], q[3]) + BAYS);
  }
  const parked = (x, z) => aisles.at(x, z).some((q) => distSqToSegment(x, z, ...q) < BAYS * BAYS); // asked last: all other plants stay as they are
  const put = (x, z, ...how) => { const k = key(x, z), l = cells.get(k); if (l) l.push([x, z]); else cells.set(k, [[x, z]]); if (!parked(x, z)) add(x, z, ...how); };
  let n = 0;
  for (const s of segments) {
    if (s.t !== 'road' || !HIGHWAY.has(s.c) || s.tu || s.br || (s.lv || 0) !== 0) continue;
    const p = s.p, edge = roadWidth(s) / 2, reach = isRamp(s) ? TO - 4 : TO;
    let next = rand() * STEP, from = 0;
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2] / 10, az = -p[i - 1] / 10, dx = p[i] / 10 - ax, dz = -p[i + 1] / 10 - az, l = Math.hypot(dx, dz) || 0.1;
      for (; next < from + l; next += STEP) for (const side of [-1, 1]) {
        if (++n % 60 === 0) yield;
        const t = (next - from) / l, off = (edge + FROM + rand() * (reach - FROM)) * side, kind = rand(), size = rand();
        const x = ax + dx * t - (dz / l) * off, z = az + dz * t + (dx / l) * off;
        const thick = noise(x / 23 + 90, z / 23 + 40) * 0.6 + noise(x / 85, z / 85 + 200) * 0.4 - THICK;
        if (thick < 0 || rand() > 0.35 + thick * 8) continue; // thinner towards the rim of a thicket
        const clear = (u, v) => {
          if (!free(u, v) || !apart(u, v)) return false;
          const r = ctx.nearestRoad(u, v, 14, highway);
          return !r || r.dist > r.seg.width / 2 + FROM - 0.5;
        };
        if (!clear(x, z)) continue;
        if (kind < 0.14) { put(x, z, true, 0.5 + size * 0.4, 0); continue; }
        // A bush seldom stands alone; the tallest are in the middle of a thicket.
        const tall = 0.3 + Math.min(0.2, thick * 1.5) + size * 0.12;
        put(x, z, false, tall, tall * SUNK);
        for (let k = 0, a = kind * 40; k < 2; k++, a += 1.9 + size) {
          const d = tall * (3 + size), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, low = tall * (0.65 + 0.3 * rand());
          if (clear(u, v)) put(u, v, false, low, low * SUNK);
        }
      }
      from += l;
    }
  }
}
