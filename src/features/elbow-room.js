// What stands where, so that the next thing is not put inside it: benches in lamps, bike racks in a row of hire bikes.
// Used in a fixed order (hire bikes, lamps, benches, café tables, then the rest of the street furniture), never by whoever comes first,
// so the city is the same every time. Footprints are the `parts` of ctx.posts, see posts.js.
import { Grid } from '../core/spatial.js';
import { distSqToSegment } from '../core/geo.js';
import { dockRows } from './posts.js';

const GAP = 0.1; // m of air between two things
export const MAST = [[0, 0, 0, 0, 0.2]]; // footprint of a tram mast
const LATER = ['tree', 'mast'], PATIENCE = 900; // frames

/** The bars of a thing on the map: [ax, az, bx, bz, r]. */
export function barsOf(it, parts) {
  const s = Math.sin(it.rot || 0), c = Math.cos(it.rot || 0);
  return (typeof parts === 'function' ? parts(it) : parts).map(([ax, az, bx, bz, r]) => [it.x + ax * c + az * s, it.z - ax * s + az * c, it.x + bx * c + bz * s, it.z - bx * s + bz * c, r]);
}

/** Metres between the surfaces of two bars, less than 0 when they are inside each other. */
export function between(a, b) {
  const side = (p, x, z) => Math.sign((p[2] - p[0]) * (z - p[1]) - (p[3] - p[1]) * (x - p[0]));
  const crossed = side(a, b[0], b[1]) * side(a, b[2], b[3]) < 0 && side(b, a[0], a[1]) * side(b, a[2], a[3]) < 0;
  const d = crossed ? 0 : Math.min(distSqToSegment(a[0], a[1], b[0], b[1], b[2], b[3]), distSqToSegment(a[2], a[3], b[0], b[1], b[2], b[3]),
    distSqToSegment(b[0], b[1], a[0], a[1], a[2], a[3]), distSqToSegment(b[2], b[3], a[0], a[1], a[2], a[3]));
  return Math.sqrt(d) - a[4] - b[4];
}

export function elbowRoom(ctx) {
  const grid = new Grid(6);
  let grown = false;
  /** Does a bar touch a trunk or a tram mast? A step of 0.5 m along the bar will do, they are thicker than the rest with the air round it. */
  const inTrunk = ([ax, az, bx, bz, r]) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
    for (let i = 0; i <= n; i++) for (const s of [1, -1]) {
      if (LATER.includes(ctx.postAt(ax + (bx - ax) * i / (n || 1), az + (bz - az) * i / (n || 1), Math.min(0.5, r + GAP), s, 0.01 * s)?.kind)) return true;
    }
    return false;
  };
  const room = {
    count: 0, // of the bars so far
    /** Waits for the trees and the masts of the trams, which are not in here. From then on everything keeps clear of those too. */
    * grow() {
      const there = (kind) => ctx.stats.postsMs?.[kind] !== undefined; // posts.js has them once it has timed them
      for (let n = 0; n < PATIENCE && !LATER.every(there); n++) yield true; // not for ever: ?only=... may leave them out
      grown = !!ctx.postAt;
    },
    add(it, parts) {
      for (const b of barsOf(it, parts)) b.push(room.count++), grid.insert(b, Math.min(b[0], b[2]) - b[4], Math.min(b[1], b[3]) - b[4], Math.max(b[0], b[2]) + b[4], Math.max(b[1], b[3]) + b[4]);
    },
    /** Does it stand free? Of the first `among` bars only, for those who don't wait until everything is in. */
    fits: (it, parts, among = Infinity) => barsOf(it, parts).every((b) => {
      if (grown && among === Infinity && inTrunk(b)) return false;
      const x = (b[0] + b[2]) / 2, z = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + b[4] + GAP;
      return grid.near(x, z, r).every((o) => o[5] >= among || between(b, o) > GAP);
    }),
    /**
     * Moves a thing sideways, along the kerb or path it faces, until it stands free; `open(x, z)` says where it may go.
     * Remembers it there. False if there is no room within `reach` metres: leave it out.
     */
    settle(it, parts, open, reach = 3) {
      const { x, z } = it, c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0);
      for (let a = 0; a <= reach; a += 0.4) for (const d of a ? [a, -a] : [0]) {
        it.x = x + c * d; it.z = z - s * d;
        if ((d && !open(it.x, it.z, it.rot || 0)) || !room.fits(it, parts)) continue;
        room.add(it, parts);
        return true;
      }
      it.x = x; it.z = z;
      return false;
    },
  };
  if (ctx.bikeShare) { const { items, parts } = dockRows(ctx.bikeShare); for (const it of items) room.add(it, parts); }
  return room;
}
