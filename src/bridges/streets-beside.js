// Where the edge of a low deck lies in a street on the ground, and one runs into the other without a kerb (features/bridges.js draws the edges).
import { PATHS } from './plan.js';
import { distSqToSegment } from '../core/geo.js';
<<<<<<< HEAD
import { KERBED, noPavement, roadWidth } from '../core/road-width.js';
import { Grid } from '../core/spatial.js';
import { USUAL } from '../core/near-kerb.js';
=======
import { roadWidth } from '../core/road-width.js';
import { Grid } from '../core/spatial.js';
>>>>>>> origin/main

export const LEVEL = 0.5; // m: a deck lower than this is still part of the street beside it
const RIM = 0.3;   // m that an edge must lie inside a street to lie across its lanes
const ALONG = 0.8; // cosine: an edge closer than this to the street's own direction is the kerb between the two

/**
 * Does the asphalt of a street on the ground cover (x, z)? Knows only the surroundings of low decks and of the ends of river bridges.
<<<<<<< HEAD
 * across: a direction, [x, z] of length 1. Then only streets count that it crosses, RIM inside their edges; with `walks` their pavements too.
=======
 * across: a direction, [x, z] of length 1. Then only streets count that it crosses, RIM inside their edges.
>>>>>>> origin/main
 */
export function streetsBeside(segments, owned, decks) {
  const near = new Set(), grid = new Grid(20), cell = (x, z) => Math.floor(x / 20) * 10007 + Math.floor(z / 20);
  for (const d of decks) for (const p of d.pts) if (p.h < LEVEL || (d.major && !p.wet && p.h < 3)) for (const u of [-15, 0, 15]) for (const v of [-15, 0, 15]) near.add(cell(p.x + u, p.z + v));
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || s.br || s.lv < 0 || owned.has(s) || PATHS.has(s.c)) continue;
<<<<<<< HEAD
    const { p } = s, walk = KERBED.has(s.c) && s.c !== 'layby' ? Math.max(...(s.pv ?? [0]).map((v) => v / 10 || USUAL), USUAL) : 0;
    let from = 0;
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2] / 10, az = -p[i - 1] / 10, bx = p[i] / 10, bz = -p[i + 1] / 10, l = Math.hypot(bx - ax, bz - az) || 1, n = Math.ceil(l / 15);
      const start = from;
      let found = false;
      from += l;
      for (let k = 0; k <= n && !found; k++) found = near.has(cell(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n));
      if (!found) continue;
      const w = roadWidth(s) / 2, r = w + walk;
      grid.insert({ ax, az, bx, bz, w, ux: (bx - ax) / l, uz: (bz - az) / l, s, start, walk }, Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  }
  return (x, z, across = null, walks = false) => {
    for (const e of grid.at(x, z)) {
      if (across && Math.abs(e.ux * across[0] + e.uz * across[1]) > ALONG) continue;
      const w = e.w - (across ? RIM : 0) + (walks ? pavementAt(e, x, z) : 0);
=======
    const { p } = s;
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2] / 10, az = -p[i - 1] / 10, bx = p[i] / 10, bz = -p[i + 1] / 10, l = Math.hypot(bx - ax, bz - az) || 1, n = Math.ceil(l / 15);
      let found = false;
      for (let k = 0; k <= n && !found; k++) found = near.has(cell(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n));
      if (!found) continue;
      const w = roadWidth(s) / 2;
      grid.insert({ ax, az, bx, bz, w, ux: (bx - ax) / l, uz: (bz - az) / l }, Math.min(ax, bx) - w, Math.min(az, bz) - w, Math.max(ax, bx) + w, Math.max(az, bz) + w);
    }
  }
  return (x, z, across = null) => {
    for (const e of grid.at(x, z)) {
      if (across && Math.abs(e.ux * across[0] + e.uz * across[1]) > ALONG) continue;
      const w = e.w - (across ? RIM : 0);
>>>>>>> origin/main
      if (distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < w * w) return true;
    }
    return false;
  };
}

<<<<<<< HEAD
/** m of pavement, RIM included, on the side of (x, z) of a piece of street; 0 where there is none. */
function pavementAt({ s, start, walk, ax, az, ux, uz }, x, z) {
  if (!walk) return 0;
  const along = (x - ax) * ux + (z - az) * uz, side = (z - az) * ux - (x - ax) * uz > 0 ? 2 : 1;
  return noPavement(s.np, start + Math.max(0, along)) & side ? 0 : (s.pv?.[side - 1] / 10 || USUAL) + RIM;
}

const isWay = (d) => d.rail || PATHS.has(d.s.c) || d.s.c === 'cycleway';

/** Does the edge of the deck d from a to b, o to the side of its middle, lie across the lanes of a street that is as high? A path, a track or a short bridge at street level: a kerb there would lie loose in the street. A path or track has none on the pavements either; a street has a kerb of its own round the corner. */
export function crossesStreet(d, a, b, o, inStreet, ground) {
  if (Math.max(a.h, b.h) >= LEVEL || a.wet || b.wet) return false;
  const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = (a.x + b.x) / 2 + a.nx * o, z = (a.z + b.z) / 2 + a.nz * o;
  return inStreet(x, z, [(b.x - a.x) / l, (b.z - a.z) / l], isWay(d)) && Math.abs(ground(x, z) - (a.y + b.y + o * ((a.tilt || 0) + (b.tilt || 0))) / 2) < LEVEL;
=======
/** Does the edge of a deck from a to b, o to the side of its middle, lie across the lanes of a street that is as high? A path, a track or a short bridge at street level: a kerb there would lie loose in the street. */
export function crossesStreet(a, b, o, inStreet, ground) {
  if (Math.max(a.h, b.h) >= LEVEL || a.wet || b.wet) return false;
  const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, x = (a.x + b.x) / 2 + a.nx * o, z = (a.z + b.z) / 2 + a.nz * o;
  return inStreet(x, z, [(b.x - a.x) / l, (b.z - a.z) / l]) && Math.abs(ground(x, z) - (a.y + b.y + o * ((a.tilt || 0) + (b.tilt || 0))) / 2) < LEVEL;
>>>>>>> origin/main
}
