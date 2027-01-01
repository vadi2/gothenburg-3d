// What stands where, so that the next thing is not put inside it: benches in lamps, bike racks in a row of hire bikes.
// Used in a fixed order (hire bikes, the pillars of open roofs, lamps, benches, café tables, then the rest of the street furniture), never by whoever comes first,
// so the city is the same every time. Footprints are the `parts` of ctx.posts, see posts.js.
import { Grid, Table } from '../core/spatial.js';
import { distSqToSegment } from '../core/geo.js';
import { dockRows } from './posts.js';
import { KERBED } from '../core/road-width.js';
import { nearKerb } from '../core/near-kerb.js';

const GAP = 0.1; // m of air between two things
export const MAST = [[0, 0, 0, 0, 0.2]]; // footprint of a tram mast
const DOORWAY = 1.3; // m round the middle of a door that stay free
const LATER = ['tree', 'mast'];

const BROAD = new Set([...KERBED, 'motorway', 'trunk', 'living_street']);
const EDGE = 0.25, BEHIND = 0.5; // m from the kerb: nearer than EDGE a post stands on it, at BEHIND it belongs
/** The street on whose kerb, or up to `into` m inside it, x,z lies: { r: as from nearestRoad, half: its half width there }, or null. */
function onKerb(ctx, x, z, into) {
  const r = nearKerb(ctx, x, z, 9, (s) => BROAD.has(s.cls) && s.level === 0 && !s.bridge);
  const half = r && (r.seg.halfAt?.(x, z) ?? r.seg.width / 2);
  return r && r.dist < half + EDGE && r.dist > half - into ? { r, half } : null;
}
/**
 * The place for a post that the map has on the kerb or just inside it (streets are not drawn exactly as wide as they were surveyed):
 * straight behind it, or a little along it. Null: it stands well, or there is no room. ok(x, z): what else has to be right there.
 * far: more places, m behind the kerb, for what may stand on the far side of a wide cycle path.
 */
export function behindKerb(ctx, x, z, ok, far = []) {
  const at = onKerb(ctx, x, z, 0.6);
  if (!at || at.r.dist < 0.5) return null;
  const { r, half } = at, nx = (x - r.x) / r.dist, nz = (z - r.z) / r.dist;
  for (const back of [BEHIND, 0.35, 1.2, 2, 2.8, 3.6, ...far]) for (const u of [0, 0.7, -0.7, 1.4, -1.4]) { // the last ones: on the far side of a cycle path
    const px = r.x + nx * (half + back) - nz * u, pz = r.z + nz * (half + back) + nx * u;
    if (!onKerb(ctx, px, pz, 9) && !ctx.blockedAt(px + nx * 0.2, pz + nz * 0.2) && !ctx.blockedAt(px, pz) && ok(px, pz)) return { x: px, z: pz };
  }
  return null;
}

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

const doorTables = new WeakMap(); // the list of doors: its table, one for all who ask
/** Waits for the doors of the houses and returns inDoorway(ax, az, bx, bz, r): does a bar stand right in front of one? */
export function* doorways(ctx) {
  let lost = !ctx.buildings;
  if (!lost && !ctx.buildings.entrances) ctx.buildings.ready.catch(() => { lost = true; }); // the houses broke: no doors
  while (!lost && !ctx.buildings.entrances) yield true;
  const e = ctx.buildings?.entrances ?? [];
  let doors = doorTables.get(e);
  if (!doors) {
    doorTables.set(e, (doors = new Table(4, 2)));
    for (let i = 0; i < e.length; i += 2) doors.add(e[i], e[i + 1]);
  }
  const { data } = doors;
  return ([ax, az, bx, bz, r]) => {
    const far = DOORWAY + r;
    return doors.near((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) / 2 + far).some((o) => distSqToSegment(data[o], data[o + 1], ax, az, bx, bz) < far * far);
  };
}

/** Waits until the trees and the masts of the trams stand and ctx.postAt knows them, or it is certain that they won't come. */
export function* planted(ctx) {
  while (ctx.treesComing || (ctx.catenary && !ctx.catenary.masts) || ctx.postsIndexed === false) yield true;
}

export function elbowRoom(ctx, inDoorway = () => false) {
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
      yield* planted(ctx);
      grown = !!ctx.postAt;
    },
    add(it, parts) {
      for (const b of barsOf(it, parts)) grid.insert([b[0], b[1], b[2], b[3], b[4], room.count++] /* push() would leave room for 20 more */, Math.min(b[0], b[2]) - b[4], Math.min(b[1], b[3]) - b[4], Math.max(b[0], b[2]) + b[4], Math.max(b[1], b[3]) + b[4]);
    },
    /** Does it stand free? Of the first `among` bars only, for those who don't wait until everything is in. */
    fits: (it, parts, among = Infinity) => barsOf(it, parts).every((b) => {
      if (inDoorway(b)) return false;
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
  const FIXED = ['pillar', 'square-bollard', 'square-bin']; // canopies.js, kaggeledstorget.js
  for (const { kind, items, parts, onDeck } of ctx.posts) if (FIXED.includes(kind) && !onDeck) for (const it of items) room.add(it, parts);
  return room;
}
