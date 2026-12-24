// The small lights for those who cross: a walker, a bike, or both side by side, at every crossing with traffic lights.
// For street-details.js. On the far side of the street, turned to whoever comes; on the pole of the traffic light if one stands there.
import { Grid } from '../core/spatial.js';
import { BIKE, WALKER, strokeCorners } from '../core/bike-lanes.js';
import { model, box, cyl } from './street-models.js';
import { plate, pole, weathered } from './street-models-fine.js';
import { onBikeWay } from '../core/bike-ways.js';

const Y = 2.12, LENS = 0.1, APART = 0.13, FRONT = 0.165; // m: the middle of the box, half a light, from the middle to each of two boxes, to the glass
const ROUND = 24, FROM = 12.5, TO = 19;    // s: as the traffic lights, which are red for cars from 11 to 23
const ALONG = 4;                           // m to either side of its middle that belong to a crossing

/** Lights for the crossings in `list`, from the traffic lights `signals`: [{ x, z, rot, what, own, phase }]. own: with a pole. fits(q): is there room for one?
 *  Every crossing gets its c.phase. */
export function* placeCrossSignals(ctx, list, signals, fits) {
  const poles = new Grid(10), taken = new Grid(10), out = [];
  for (const s of signals) poles.insert(s, s.x, s.z, s.x, s.z);
  let count = 0;
  for (const c of list) {
    if (++count % 100 === 0) yield;
    if (!c.signal || c.plain) continue;
    c.phase = streetPhase(c);
    const { p } = c, what = c.zebra && c.bikes ? 'both' : c.bikes ? 'ride' : 'walk';
    for (const side of [1, -1]) {
      const nx = -p.uz * side, nz = p.ux * side, x = c.x + nx * p.hw, z = c.z + nz * p.hw;
      const q = onPole(x, z) ?? beside(x, z, nx, nz, p);
      if (!q) continue;
      Object.assign(q, { rot: Math.atan2(-nx, -nz), what, phase: c.phase });
      if ([...taken.near(q.x, q.z, 3)].some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 3 && Math.cos(o.rot - q.rot) > 0.7)) continue;
      taken.insert(q, q.x, q.z, q.x, q.z);
      out.push(q);
    }
  }
  return out;

  /** The turn of the traffic lights for the same street: where that bends, their direction is not the crossing's. */
  function streetPhase({ x, z, p }) {
    let phase = phaseOf(p), d = 20;
    for (const s of poles.near(x, z, d)) {
      const e = Math.hypot(s.x - x, s.z - z);
      if (e < d && Math.abs(s.ux * p.ux + s.uz * p.uz) > 0.7) { d = e; phase = s.phase; }
    }
    return phase;
  }
  function onPole(x, z) {
    let best = null, d = 3.5;
    for (const s of poles.near(x, z, d)) { const e = Math.hypot(s.x - x, s.z - z); if (e < d) { d = e; best = s; } }
    return best && { x: best.x, z: best.z, own: false };
  }
  function beside(x, z, nx, nz, p) {
    for (const out of [0.6, 1.1]) for (const b of [2.3, -2.3, 3.2, -3.2]) {
      const q = { x: x + nx * out + p.ux * b, z: z + nz * out + p.uz * b, own: true };
      if (fits(q) && !onBikeWay(ctx, q.x, q.z)) return q;
    }
    return null;
  }
}

/** s by which the lights of a street, or of a piece of one, run ahead: cross streets take turns. */
export const phaseOf = ({ ux, uz }) => (Math.abs(ux) > Math.abs(uz) ? 0 : ROUND / 2);
/** Is it green for those who cross at `clock`? */
export const mayCross = (clock, phase) => { const t = (clock + phase) % ROUND; return t > FROM && t < TO; };

/** What says how the light is for those on a crossing at (x, z) who go towards (dx, dz): { green, phase }, or null where
 *  there is none, or for who rides along the street and not across it. */
export function crossingLights(list) {
  const grid = new Grid(20);
  for (const c of list) if (c.signal && !c.plain) grid.insert(c, c.x, c.z, c.x, c.z);
  return (x, z, clock, ux, uz) => {
    for (const { x: cx, z: cz, p, phase } of grid.near(x, z, 12)) {
      const dx = x - cx, dz = z - cz;
      if (Math.abs(dx * p.ux + dz * p.uz) < ALONG && Math.abs(dz * p.ux - dx * p.uz) < p.hw && Math.abs(ux * p.ux + uz * p.uz) < 0.8) return { green: mayCross(clock, phase), phase };
    }
    return null;
  };
}

// ---------- Models. Fronts face +z, origin on the ground.
const middles = (what) => (what === 'both' ? [['walk', -APART], ['ride', APART]] : [[what, 0]]);
export const crossSignal = (what, own) => (T) => {
  const parts = own ? [...pole(T, 0.045, 0.05, Y + 0.4, '#8d9498'), [plate(T, 0.115, 0.2, 0.09, 0.02, 0, 1.12, 0.05, 0.008), '#e3b41f']] : [];
  for (const [, x] of middles(what)) {
    parts.push([plate(T, 0.24, 0.5, 0.1, 0.03, x, Y, 0.06, 0.01), '#1c1f21']);
    for (const y of [Y + 0.115, Y - 0.115]) parts.push([new T.CircleGeometry(LENS, 16).translate(x, y, FRONT - 0.002), '#15181a'], [box(T, 0.21, 0.012, 0.09, x, y + LENS + 0.004, FRONT + 0.04), '#101213']);
  }
  parts.push([cyl(T, 0.02, 0.02, 0.1, 6, 0, 0, 0).rotateX(Math.PI / 2).translate(0, Y, 0.05), '#5d6368']);
  return weathered(model(T, parts), Y);
};

/** The figure that shines, upright around the origin. */
export function lampFigure(T, what) {
  const [strokes, sx, sy] = what === 'ride' ? [BIKE, 0.17, 0.1] : [WALKER, 0.115, 0.1], pos = [];
  for (const stroke of strokes) {
    const [a, b, c, d] = strokeCorners(stroke, stroke[2] ?? 0.1).map(([x, y]) => [x * sx, y * sy, 0]);
    pos.push(...a, ...d, ...c, ...a, ...c, ...b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** Where its lights hang: calls hang(what, x, y, z) for each one that shines. */
export function lampsOf(s, green, hang) {
  const fx = Math.sin(s.rot), fz = Math.cos(s.rot), y = Y + (green ? -0.115 : 0.115);
  for (const [what, a] of middles(s.what)) hang(what, s.x + fx * FRONT + fz * a, y, s.z + fz * FRONT - fx * a);
}
