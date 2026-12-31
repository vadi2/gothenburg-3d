// The two sides of the moat, after photos (docs/reference/moat-sides.md): towards the parks a low slope of rough stone under a strip
// of grass, with no wall and no railing; towards the town a dark wall of fitted boulders with flat pale slabs on top, level with the street.
import { pointInRing } from '../core/geo.js';

export const SLABS = 0.02, SLAB_WIDTH = 0.7, SLAB = 0.24; // m: how far the flat slabs stand above the street, how deep they are, and how thick
const INLAND = 3, PIECE = 1.6; // m: where a shore is asked what lies behind it; length of a piece of the slope
/** The moat proper: Stora Hamnkanalen, Fattighusån and the canal at Rosenlund have dressed granite. World metres. */
const inMoat = (x, z) => x > -332 && (z > 180 || (x > 330 && z > -20));

/** Gives each piece of shore along the moat its side: e.side = 'bank' or 'wall'. After planEdges(): beside a street there is always a wall. */
export function planMoat(shore, landuse) {
  const parks = landuse.filter((l) => l.c === 'park').map((l) => l.r[0]);
  for (const e of shore.edges) {
    if (!e.p.quay || e.p.harbour || !e.p.low || !inMoat(e.mx, e.mz)) continue;
    const x = (e.mx + e.nx * INLAND) * 10, y = -(e.mz + e.nz * INLAND) * 10, park = parks.some((r) => pointInRing(x, y, r));
    if (park && !e.edge) e.side = 'bank'; else if (!park) e.side = 'wall';
  }
}

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** The slope across at one place, from the water up to the lawn and in under it: [x, y, z] five times. The same place always gives the same, so that pieces meet. */
function across(x, z, p, q, foot, lawn) {
  const a = Math.round(x * 10), b = Math.round(z * 10), r = (k) => hash(a, b, k) - 0.5;
  const at = (out, y) => [x - p * out, y, z - q * out], top = lawn - 0.24 + 0.14 * r(1), low = foot + 0.1;
  return [at(2 + 0.4 * r(2), low), at(1.2 + 0.24 * r(3), low + (top - low) * (0.5 + 0.16 * r(4))), at(0.42 + 0.26 * r(5), top), at(-0.03, lawn + 0.02), at(-0.9, lawn - 0.07)]; // the lawn is drawn a little higher or lower than the ground: no gap opens beside it; the bare ground lies 0.1 below
}

/** a, b: the ends [x, z]; na, nb: towards land there; walls: whether a wall begins at a and at b, against which the slope ends. */
export function drawBank(structure, a, b, na, nb, foot, ground, walls) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / PIECE));
  const at = (k) => { const t = k / n, m = (i, j) => i + (j - i) * t, x = m(a[0], b[0]), z = m(a[1], b[1]); return across(x, z, m(na[0], nb[0]), m(na[1], nb[1]), foot, ground(x, z)); };
  let last = at(0);
  const close = ([p, q, r, s], [x, z]) => { structure.quad(...p, ...q, x, q[1], z, x, p[1], z, 'riprap'); structure.quad(...q, ...r, x, r[1], z, x, q[1], z, 'riprap'); structure.quad(...r, ...s, ...s, x, r[1], z, 'riprap'); };
  if (walls[0]) close(last, a);
  for (let k = 1; k <= n; k++) {
    const next = at(k);
    for (let i = 0; i < 2; i++) structure.quad(...last[i], ...next[i], ...next[i + 1], ...last[i + 1], 'riprap');
    for (const i of [2, 3]) {
      structure.quad(...last[i], ...next[i], ...next[i + 1], ...last[i + 1], 'turf');
      structure.slope(i === 2 ? 0.24 : -0.3, i === 2 ? 0 : -0.3); // under the lawn: no bare soil
    }
    last = next;
  }
  if (walls[1]) close(last, b);
}

export const TOWN_FACE = 0.08; // m that its face stands out over the water
/** One piece of the wall towards the town. ai, bi: the foot of its face; na, nb: towards land. */
export function drawTownWall(structure, a, b, na, nb, foot, g) {
  const top = g + SLABS, low = top - SLAB, at = ([x, z], [p, q], d) => [x + p * d, z + q * d];
  const face = -TOWN_FACE, lip = -0.14, [ax, az] = at(a, na, face), [bx, bz] = at(b, nb, face), [lx, lz] = at(a, na, lip), [mx, mz] = at(b, nb, lip), [ix, iz] = at(a, na, SLAB_WIDTH + lip), [jx, jz] = at(b, nb, SLAB_WIDTH + lip);
  structure.quad(ax, foot, az, bx, foot, bz, bx, low, bz, ax, low, az, 'rubble');
  structure.quad(lx, low, lz, mx, low, mz, bx, low, bz, ax, low, az, 'shade');
  structure.quad(lx, low, lz, mx, low, mz, mx, top, mz, lx, top, lz, 'dressed');
  structure.quad(lx, top, lz, mx, top, mz, jx, top, jz, ix, top, iz, 'granite');
  structure.quad(ix, g - 0.1, iz, jx, g - 0.1, jz, jx, top, jz, ix, top, iz, 'granite');
}
