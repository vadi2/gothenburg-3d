// Trees close to a house: a round crown would grow through the wall and out of the windows. In reality such a tree is lopsided
// or cut back: flat towards the wall, broad along it, and smaller where even that is too much.
import { Grid } from '../../core/spatial.js';
import { pointInRing } from '../../core/geo.js';

export const REACH = [3.7, 2.4, 2.4]; // m from the stem to the edge of the crown, for each species at size 1: linden, birch, spruce
const TOUCH = 0.3;             // m that leaves may reach past the face of a wall: twigs that brush against it
const FLATTEST = 0.55, SMALLEST = 0.68, SLIMMEST = 0.55; // the last: of a tree as wide as it grows by itself
const THINNEST = 0.26;         // of its width, a row that is clipped
const LOW = 30;                // dm: the crown is above a shed
const STEM = 0.5;              // m: a stem nearer to a wall than this stands in it

/** Generator: pauses often. Turns and trims trees where walls are near, and takes out those that stand inside a house built by hand (what lies in one of the map is gone already) or in a wall, the latter not if they have a depth of their own (clipped and shaped ones); data: the buildings of the map,
 * models: those built by hand, whose height on the map says little. Returns how many it trimmed. */
export function* trimByWalls(trees, data, models = []) {
  const walls = new Grid(16), far = 9;
  const own = new Set(models), inWall = new Set(), insides = new Grid(16);
  let n = 0, trimmed = 0;
  for (const b of [...data, ...models]) {
    if (!(++n % 1000)) yield;
    if ((b.h < LOW && !own.has(b)) || b.open || !b.r?.[0]) continue;
    if (own.has(b)) {
      const e = b.r[0].filter((_, i) => i % 2 === 0), n = b.r[0].filter((_, i) => i % 2);
      insides.insert(b, Math.min(...e) / 10, -Math.max(...n) / 10, Math.max(...e) / 10, -Math.min(...n) / 10);
    }
    for (const p of b.r) for (let i = 0, k = p.length - 2; i < p.length; k = i, i += 2) {
      const ax = p[k] / 10, az = -p[k + 1] / 10, bx = p[i] / 10, bz = -p[i + 1] / 10;
      if (ax !== bx || az !== bz) walls.insert([ax, az, bx, bz], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
  }
  for (const t of trees) {
    if (!(++n % 2000)) yield;
    if (insides.near(t.x, t.z, 0).some((b) => b.r.filter((ring) => pointInRing(t.x * 10, -t.z * 10, ring)).length % 2)) { inWall.add(t); continue; } // in one ring: inside, in two: in its yard
    const reach = REACH[t.sp] * t.s * t.wide, room = reach - TOUCH;
    if (t.deep) { // clipped already, but not always for the wall it stands at: the shears go nearer to the stem there
      const sx = Math.sin(t.a), sz = Math.cos(t.a);
      let d = reach * t.deep - TOUCH;
      for (const [ax, az, bx, bz] of walls.near(t.x, t.z, Math.min(reach, far))) {
        // The nearest point of this wall that lies in front of or behind the crown, not past its ends
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), steps = Math.ceil(L / 0.5);
        for (let i = 0; i <= steps; i++) {
          const x = ax + (dx * i) / steps - t.x, z = az + (dz * i) / steps - t.z;
          if (Math.abs(x * sz - z * sx) < room) d = Math.min(d, Math.abs(x * sx + z * sz));
        }
      }
      if (d < reach * t.deep - TOUCH) { t.deep = Math.max(THINNEST, (d + TOUCH) / reach); trimmed++; }
      continue;
    }
    let d = room, nx = 0, nz = 0, nearest = Infinity; // the last: also of a tree too small to reach the wall
    const near = walls.near(t.x, t.z, Math.max(STEM, Math.min(reach, far))), ways = [];
    for (const [ax, az, bx, bz] of near) {
      const dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((t.x - ax) * dx + (t.z - az) * dz) / (dx * dx + dz * dz)));
      const x = ax + f * dx - t.x, z = az + f * dz - t.z, l = Math.hypot(x, z);
      nearest = Math.min(nearest, l);
      if (l >= room || l < STEM) continue;
      ways.push(x, z, l);
      if (l < d) { d = l; nx = x / l; nz = z / l; }
    }
    if (nearest < STEM) { inWall.add(t); continue; }
    if (!ways.length) continue;
    trimmed++;
    const slimmest = Math.min(1, SLIMMEST / t.wide); // how wide a crown is depends on its neighbours already
    // A wall round the corner, too: slimmer along the first.
    let side = 1;
    for (let i = 0; i < ways.length; i += 3) {
      const along = Math.abs(ways[i] * nz - ways[i + 1] * nx);
      if (along > 0.6 * ways[i + 2]) side = Math.min(side, (ways[i + 2] + TOUCH) / reach);
    }
    const flat = (d + TOUCH) / reach, size = Math.max(SMALLEST, Math.min(1, flat / FLATTEST / Math.max(slimmest, Math.min(1, side)), side / slimmest));
    const slim = Math.max(slimmest, Math.min(1, side / size, flat / FLATTEST / size));
    t.s *= size;
    t.wide *= slim;
    t.flat = Math.max(FLATTEST, Math.min(1, flat / size / slim)); // of its width, towards the wall
    t.a = Math.atan2(nx, nz) + (t.a > Math.PI ? Math.PI : 0);
  }
  let kept = 0;
  for (const t of trees) if (!inWall.has(t)) trees[kept++] = t;
  trees.length = kept;
  return trimmed;
}
