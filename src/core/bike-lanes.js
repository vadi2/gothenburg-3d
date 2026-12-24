// Bike lanes painted on streets, and the bikes painted on the ground. Lanes: pipeline/bike_lanes.py. In the city's aerial photo of 2025
// a lane is 1.4 to 1.7 m wide, with an unbroken line towards the cars where the paint has not worn off.
import { Grid } from './spatial.js';
import { flatToXZArray, hash01 } from './geo.js';
import LANES from './bike-lanes.json';

export const BIKE_LANE = 1.5; // m
const LINE = { w: 0.12, dash: 4, gap: 0 }, OWN = 1;
const EVERY = 45, AFTER = 9;  // m between two painted bikes, and from the start of a piece to the first

let grid = null;
function around(x, z) {
  if (!grid) {
    grid = new Grid(40);
    for (const lane of LANES) {
      const p = flatToXZArray(lane.p);
      for (let i = 0; i + 3 < p.length; i += 2) {
        const [ax, az, bx, bz] = p.slice(i, i + 4), len = Math.hypot(bx - ax, bz - az);
        if (len > 0.1) grid.insert({ ax, az, ux: (bx - ax) / len, uz: (bz - az) / len, len, lane }, Math.min(ax, bx) - 3, Math.min(az, bz) - 3, Math.max(ax, bx) + 3, Math.max(az, bz) + 3);
      }
    }
  }
  return grid.at(x, z);
}

/** What is painted for bikes on a straight piece of street: [{ side: 1 right | -1 left, own: a lane of its own, way: 1 along the piece | -1 against it }], or null. */
export function bikeLanesOn({ ax, az, ux, uz, len }) {
  const x = ax + (ux * len) / 2, z = az + (uz * len) / 2;
  let best = null, bd = 2.5;
  for (const o of around(x, z)) {
    const t = (x - o.ax) * o.ux + (z - o.az) * o.uz, d = Math.abs((x - o.ax) * o.uz - (z - o.az) * o.ux);
    if (t < 0 || t > o.len || d > bd || Math.abs(o.ux * ux + o.uz * uz) < 0.9) continue;
    bd = d; best = o;
  }
  if (!best) return null;
  const same = best.ux * ux + best.uz * uz > 0 ? 1 : -1;
  return ['r', 'l'].flatMap((k) => (best.lane[k] ? [{ side: (k === 'r' ? 1 : -1) * same, own: best.lane[k][0] === OWN, way: best.lane[k][1] * same }] : []));
}

/** The lines of piece p with those of its bike lanes. A street for one direction has no line in the middle then. */
export function withBikeLanes(lines, bikes, half, oneWay) {
  const own = bikes.filter((b) => b.own);
  if (!own.length) return lines;
  return [...lines.filter((l) => !(oneWay && l.off === 0)), ...own.map((b) => ({ ...LINE, off: b.side * (half - BIKE_LANE) }))];
}

// A bike seen from its side, 1 wide and 1.7 long as painted on the ground: strokes [from, to] in m, x along the street's width.
const R = 0.24, AXLES = [-0.36, 0.36], LOW = -0.35;
const ring = (cx) => Array.from({ length: 10 }, (_, i) => [0, 1].map((k) => { const a = ((i + k) * Math.PI) / 5; return [cx + R * Math.cos(a), LOW + 1.7 * R * Math.sin(a)]; }));
const FRAME = [
  [[-0.36, LOW], [-0.18, 0.2]], [[-0.18, 0.2], [0.24, 0.2]], [[0.24, 0.2], [-0.04, LOW]], [[-0.04, LOW], [-0.36, LOW]], [[-0.04, LOW], [-0.21, 0.36]],
  [[-0.31, 0.38], [-0.11, 0.38]], [[0.36, LOW], [0.21, 0.42]], [[0.21, 0.42], [0.37, 0.42]],
];
const STROKES = [...AXLES.flatMap(ring), ...FRAME];

/** Paints a bike at x,z for those who ride along ux,uz. y: above the ground. */
export function paintBike(ctx, wear, flat, x, z, ux, uz, y, w = 0.09) {
  const pt = (a, b) => { const px = x - uz * a + ux * b, pz = z + ux * a + uz * b; return [px, ctx.heightAt(px, pz) + y, pz]; };
  STROKES.forEach(([[a0, b0], [a1, b1]], i) => {
    const l = Math.hypot(a1 - a0, b1 - b0), na = ((b1 - b0) / l) * w / 2, nb = (-(a1 - a0) / l) * w / 2;
    wear.paint(flat, pt(a0 - na, b0 - nb), pt(a1 - na, b1 - nb), pt(a1 + na, b1 + nb), pt(a0 + na, b0 + nb), l, hash01(x + i));
  });
}

/** The painted bikes of piece p of a street. */
export function paintLaneBikes(ctx, streets, crossings, p, wear, flat, y) {
  for (const { side, own, way } of p.bikes) {
    const off = side * (own ? p.hw - BIKE_LANE / 2 : p.hw * 0.45);
    for (let k = Math.ceil((p.from - AFTER) / EVERY); k * EVERY + AFTER < p.from + p.len; k++) {
      const t = k * EVERY + AFTER - p.from;
      if (t < 0) continue;
      const mx = p.ax + p.ux * t, mz = p.az + p.uz * t, x = mx - p.uz * off, z = mz + p.ux * off;
      if (crossings.near(mx, mz, 5, true) || streets.unpainted(p, x, z)) continue;
      paintBike(ctx, wear, flat, x, z, p.ux * way, p.uz * way, y);
    }
  }
}
