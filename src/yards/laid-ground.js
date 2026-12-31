// Where a footpath of the map runs over ground laid by hand (BESIDE in features/pitches.js): the floor of a playground or a square. Such a floor is one surface,
// so a path about which the map knows neither surface nor width ends at its edge. A path that does have one of them is seen as such, and goes on.
import { Grid } from '../core/spatial.js';
import { pointInRing, ringBounds } from '../core/geo.js';
import { BESIDE, LIFT } from '../features/pitches.js';
import { near } from './near.js';

const FLOORS = new Set(['concrete', 'slab', 'stone', 'asphalt', 'pale', 'greygravel', 'redgravel']); // not sand: paths run along it
const WHOLE = new Set(['yardgrey', 'yardstone', 'museumgravel', 'museumwalk', 'museumslab', 'loopslab']); // seen as one surface from edge to edge: there every path ends
const GROWS = new Set(['grass', 'roughgrass', 'scrub', 'scrubgreen', 'mud', 'museumlawn']); // lawns and beds: a hedge may stand there
for (const [name, [, , sort]] of near('COLOURS').flatMap(Object.entries)) if (sort) ({ floor: FLOORS, whole: WHOLE, grows: GROWS })[sort].add(name);
const LEAST = 40;                 // m2: smaller ones are spots on a floor, or pieces of a path themselves
const STEP = 0.5, INTO = 0.3;     // m: how close the edge is looked for, and how far a path reaches over it
const SHORT = 1;                  // m: no piece of a path is shorter

const area = (r) => Math.abs(r.reduce((sum, [x, z], i) => { const [u, w] = r[(i + 1) % r.length]; return sum + x * w - u * z; }, 0)) / 2;
let grid = null;
function floors(x, z) {
  if (!grid) {
    grid = new Grid(32);
    for (const [surface, ring, , above = LIFT * 10] of BESIDE) {
      const flat = ring.flat(), b = ringBounds(flat);
      grid.insert({ flat, top: above / 10, whole: WHOLE.has(surface), ends: (FLOORS.has(surface) || WHOLE.has(surface)) && area(ring) >= LEAST, bare: !GROWS.has(surface) }, b.minx, b.minz, b.maxx, b.maxz);
    }
  }
  return grid.at(x, z).filter(({ flat }) => pointInRing(x, z, flat));
}
const onFloor = (x, z) => floors(x, z).some((f) => f.ends);
const onWhole = (x, z) => floors(x, z).some((f) => f.whole);
/** How far ground laid by hand lies above ctx.heightAt at x, z in m; 0 where there is none. */
export const laidAt = (x, z) => floors(x, z).reduce((top, f) => Math.max(top, f.top), 0);
/** Has a floor been laid there on which nothing grows: sand, a court, paving? */
export const bareAt = (x, z) => floors(x, z).some((f) => f.bare);

/** The pieces of footpath s along xz (x, z pairs in m) that are drawn: [xz] itself where it meets no floor. */
export function offFloors(s, xz) {
  const on = s.s || s.w ? onWhole : onFloor;
  const pieces = [];
  let piece = [], met = false, last = null;
  const put = (x, z) => piece.push(x, z), end = () => { if (length(piece) >= SHORT) pieces.push(Float64Array.from(piece)); piece = []; };
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const ax = xz[i], az = xz[i + 1], dx = xz[i + 2] - ax, dz = xz[i + 3] - az, len = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(len / STEP)), over = Math.min(1 / n, INTO / (len || 1));
    last ??= on(ax, az);
    met ||= last;
    if (!last) put(ax, az);
    for (let k = 1; k <= n; k++) {
      const here = on(ax + (dx * k) / n, az + (dz * k) / n);
      if (here === last) continue;
      met = true;
      const t = here ? Math.min(1, k / n + over) : Math.max(0, (k - 1) / n - over);
      put(ax + dx * t, az + dz * t);
      if (here) end();
      last = here;
    }
  }
  if (!met) return [xz];
  if (!last) put(xz[xz.length - 2], xz[xz.length - 1]);
  end();
  return pieces;
}

function length(p) {
  let sum = 0;
  for (let i = 2; i < p.length; i += 2) sum += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  return sum;
}
