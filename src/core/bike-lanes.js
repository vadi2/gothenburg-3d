// Bike lanes painted on streets, and the bikes painted on the ground. Lanes: pipeline/bike_lanes.py. In the city's aerial photo of 2025
// a lane is 1.4 to 1.7 m wide, with an unbroken line towards the cars where the paint has not worn off.
import { Grid } from './spatial.js';
import { flatToXZArray, hash01 } from './geo.js';
import LANES from './bike-lanes.json';
import { underStreet } from './street-height.js';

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
/** Strokes of a bike, [[x, y], [x, y]] in m: 1.2 wide and 0.8 high before it is stretched for the ground. */
export const BIKE = [...AXLES.flatMap(ring), ...FRAME];
/** Somebody walking, seen from the front, 0.6 wide and 1.6 long as painted. A third number: how thick, m. */
export const WALKER = [[[0, 0.62], [0, 0.78], 0.18], [[0, -0.05], [0, 0.5], 0.27], [[-0.1, 0.45], [-0.24, 0.02], 0.08], [[0.1, 0.45], [0.24, 0.02], 0.08], [[-0.07, 0], [-0.13, -0.75], 0.11], [[0.07, 0], [0.15, -0.72], 0.11]];
const ARROW = [[[0, -0.7], [0, 0.45], 0.1], [[-0.22, 0.2], [0.02, 0.72], 0.1], [[0.22, 0.2], [-0.02, 0.72], 0.1]];

/** The corners [x, y] of the bar that a stroke is, w wide, in order round it. */
export function strokeCorners([[x0, y0], [x1, y1]], w) {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = ((y1 - y0) / l) * w / 2, ny = (-(x1 - x0) / l) * w / 2;
  return [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]];
}

/** Paints strokes at x,z for those who come along ux,uz. up(x, z): m above the ground. */
function paintStrokes(ctx, wear, flat, strokes, x, z, ux, uz, up) {
  const pt = ([a, b]) => { const px = x - uz * a + ux * b, pz = z + ux * a + uz * b; const y = up(px, pz); return [px, underStreet(ctx, px, pz, y) + y, pz]; };
  strokes.forEach((stroke, i) => {
    const [[a0, b0], [a1, b1], w = 0.09] = stroke;
    wear.paint(flat, ...strokeCorners(stroke, w).map(pt), Math.hypot(a1 - a0, b1 - b0), hash01(x + i));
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
      paintStrokes(ctx, wear, flat, BIKE, x, z, p.ux * way, p.uz * way, () => y);
    }
  }
}

const HALF = 0.6; // m from the middle of a painted bike to its sides
const IN = 5, LONG = 90; // m from where a path begins to its first symbols, and between those further on
/**
 * What is painted on piece p of a cycle path: bikes, and people walking beside them where a line divides it. The city's handbook wants them where
 * paths meet and begin. A side of slabs or reddish asphalt has no walker: it shows by itself who goes there. Paths that everybody shares have none, only a sign (features/street-path-signs.js). up(x, z): m above the ground.
 */
export function paintPathSymbols(ctx, streets, crossings, p, wear, flat, up) {
  const { parts, oneWay, laid, run } = p.path, ride = parts?.ride ?? { off: 0, w: 2 * p.hw };
  const paint = (strokes, t, off, way) => {
    const mx = p.ax + p.ux * t, mz = p.az + p.uz * t, x = mx - p.uz * off, z = mz + p.ux * off;
    const covered = [-HALF, 0, HALF].some((e) => streets.unpainted(p, x - p.uz * e, z + p.ux * e)); // by a street beside it, or half of it by the kerb
    if (!crossings.near(mx, mz, 3, true) && !covered) paintStrokes(ctx, wear, flat, strokes, x, z, p.ux * way, p.uz * way, up);
  };
  const begins = (k) => { // or does it merely go on in the next part of the map?
    const i = k ? p.xz.length - 2 : 0, arms = streets.armsAt(p.xz[i], p.xz[i + 1]);
    return !(arms.length === 2 && arms.every((a) => a.p.path) && arms[0].ux * arms[1].ux + arms[0].uz * arms[1].uz < -0.8 && !arms[0].p.path.parts === !arms[1].p.path.parts);
  };
  const at = []; // [m along the whole path, direction]
  if (run.len > 2.5 * IN) { if (begins(0)) at.push([IN, 1]); if (!oneWay && begins(1)) at.push([run.len - IN, -1]); }
  for (let s = LONG / 2; s < run.len - LONG / 3; s += LONG) { at.push([s, 1]); if (!oneWay) at.push([s + 4, -1]); }
  for (const [s, way] of at) {
    const t = s - p.from;
    if (t < 0 || t >= p.len) continue;
    paint(BIKE, t, ride.off + (oneWay || ride.w < 2.1 ? 0 : (way * ride.w) / 4), way);
    if (oneWay) paint(ARROW, Math.min(p.len, t + 1.9), ride.off, 1);
    if (parts && !laid) paint(WALKER, t, parts.walk.off, way);
  }
}
