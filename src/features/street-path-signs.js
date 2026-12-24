// The round blue signs where cycle paths begin at a street (Swedish signs D4, D6 and D7): for bikes, for everybody, or each on its own side.
// For street-details.js, which draws them. On the right for those who come in, 40 cm clear of the asphalt as the city's handbook asks.
import { distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { BIKE } from '../core/bike-lanes.js';
import { along, CARS, M_ALL } from './street-index.js';
import { model, box, cyl } from './street-models.js';
import { pole, weathered } from './street-models-fine.js';
import { walkers } from './street-walks.js';

const CLEAR = 0.45, AGAIN = 40; // m from the path's edge to the pole, and to the next sign for those who ride the same way

/** Generator: { ride, shared, walkLeft, walkRight }, lists of { x, z, rot }. fits(q): is there room for a pole? */
export function* placePathSigns(ctx, streets, fits) {
  const out = { ride: [], shared: [], walkLeft: [], walkRight: [] }, taken = new Grid(AGAIN), lines = new Map();
  for (const p of streets.paths) { const l = lines.get(p.xz); if (l) l.push(p); else lines.set(p.xz, [p]); }
  let count = 0;
  for (const pieces of lines.values()) {
    if (++count % 40 === 0) yield;
    const { parts, shared, oneWay, run } = pieces[0].path;
    if (run.len < 15) continue;
    for (const dir of oneWay ? [1] : [1, -1]) {
      const first = dir > 0 ? pieces[0] : pieces.at(-1), ex = dir > 0 ? first.ax : first.bx, ez = dir > 0 ? first.az : first.bz;
      const street = streets.nearest(ex, ez, 12, CARS);
      if (!street) continue;
      const t = along(street, ex, ez);
      if (Math.hypot(street.ax + street.ux * t - ex, street.az + street.uz * t - ez) > street.hw + 3) continue;
      const q = place(pieces, dir);
      if (!q || [...taken.near(q.x, q.z, AGAIN)].some((o) => { const d = Math.hypot(o.x - q.x, o.z - q.z); return d < 4 || (d < AGAIN && o.ux * q.ux + o.uz * q.uz > 0.5); })) continue;
      taken.insert(q, q.x, q.z, q.x, q.z);
      q.path = true; // for tests
      out[parts ? (parts.walk.off * dir > 0 ? 'walkRight' : 'walkLeft') : shared ? 'shared' : 'ride'].push(q);
    }
  }
  return out;

  /** The first good place beside the path, from its end inwards. */
  function place(pieces, dir) {
    const { run } = pieces[0].path;
    for (let s = 2; s < Math.min(14, run.len / 2); s += 1.5) {
      const d = dir > 0 ? s : run.len - s, p = pieces.find((o) => d >= o.from && d < o.from + o.len);
      if (!p) continue;
      const ux = p.ux * dir, uz = p.uz * dir, x = p.ax + p.ux * (d - p.from), z = p.az + p.uz * (d - p.from);
      if (streets.covering(x, z, CARS, -1)) continue; // still on the street
      for (const more of [0, 0.4]) {
        const off = p.hw + CLEAR + more, q = { x: x - uz * off, z: z + ux * off, rot: Math.atan2(-ux, -uz), ux, uz };
        if (!streets.covering(q.x, q.z, M_ALL, -0.35) && !ctx.nearestRoad(q.x, q.z, 9, (r) => onIt(r, q)) && fits(q)) return q;
      }
    }
    return null;
  }
}

/** Is q on street or path r? Streets for walking are wide: a sign may stand in one only where it stands clear of its middle. */
const onIt = (r, q) => r.level === 0 && !r.bridge && r.drawn.some((p) => {
  for (let i = 0; i + 3 < p.length; i += 2) if (distSqToSegment(q.x, q.z, p[i], p[i + 1], p[i + 2], p[i + 3]) < (r.width / 2 + (PAVED.has(r.cls) ? -0.3 : 0.1)) ** 2) return true;
  return false;
});
const PAVED = new Set(['footway', 'path', 'steps']);

// ---------- Models. Fronts face +z, origin on the ground.
const BLUE = '#00549a', WHITE = '#f1f2ef', Y = 2.45, R = 0.3;
const disc = (T, r, z, c, n) => [new T.CircleGeometry(r, n).translate(0, Y, z), c];
/** A bike as on the sign, riding to the left. */
function bike(T, x, y, z, size, w) {
  return BIKE.map(([[x0, y0], [x1, y1]]) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) * size;
    return [new T.PlaneGeometry(l + w * 0.6, w).rotateZ(Math.atan2(dy, -dx)).translate(x - ((x0 + x1) / 2) * size, y + ((y0 + y1) / 2) * size, z), WHITE];
  });
}
const picture = (T, z, what) => {
  const people = (x, y, s) => walkers(T, 0, 0).map(([g, c]) => [g.scale(s, s, 1).translate(x, y, z), c]);
  if (what === 'ride') return bike(T, 0, Y, z, 0.36, 0.021);
  if (what === 'shared') return [...people(0, Y + 0.105, 0.52), ...bike(T, 0, Y - 0.12, z, 0.17, 0.012)];
  const side = what === 'walkLeft' ? 1 : -1;
  return [[new T.PlaneGeometry(0.016, 2 * R - 0.02).translate(0, Y, z), WHITE], ...people(-0.135 * side, Y, 0.52), ...bike(T, 0.145 * side, Y, z, 0.17, 0.012)];
};
export const pathSign = (what) => (T) => model(T, [
  [cyl(T, 0.03, 0.03, 2.75, 5, 0, 1.375, 0), '#8b9196'], [new T.CylinderGeometry(R, R, 0.02, 14).rotateX(Math.PI / 2).translate(0, Y, 0.035), '#8b9196'],
  disc(T, R, 0.047, WHITE, 14), disc(T, R - 0.018, 0.05, BLUE, 14), ...picture(T, 0.054, what),
]);
export const pathSignFine = (what) => (T) => weathered(model(T, [
  ...pole(T, 0.03, 0.03, 2.8, '#9aa1a6'),
  [new T.CylinderGeometry(R, R, 0.012, 40).rotateX(Math.PI / 2).translate(0, Y, 0.038), '#9aa1a6'],
  [box(T, 0.1, 0.03, 0.05, 0, Y + 0.16, 0.005), '#5d6368'], [box(T, 0.1, 0.03, 0.05, 0, Y - 0.16, 0.005), '#5d6368'],
  disc(T, R, 0.0455, WHITE, 40), disc(T, R - 0.014, 0.047, BLUE, 40), ...picture(T, 0.049, what),
]), 2.7);
