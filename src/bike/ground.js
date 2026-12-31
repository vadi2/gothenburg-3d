// How high the ground is drawn: for whatever has to stand on it, the bike and the bike-share stations.
import { distSqToSegment } from '../core/geo.js';
import { KERBED } from '../core/road-width.js';

// How far above ctx.heightAt the ground is drawn: street-details.js for pavements, terrain-drape.js for lawns and plazas,
// terrain.js for the rest. Streets and paths say it themselves (roads.js), and the deck of a bridge is ctx.heightAt.
export const STREET = 0.14;
const PAVEMENT = 0.22, PAVEMENT_REACH = 2.1;
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

/** How far the surface drawn at x,z lies above ctx.heightAt there. y: the height of who asks, for bridges.
 *  now: as it is drawn at this moment. Without it, a pavement that is still to be laid counts too. */
export function surface(ctx, x, y, z, now = false) {
  if (ctx.ferry?.deckAt(x, z)) return 0; // ferry-ride.js
  const platform = ctx.platformAt?.(x, z, y) || ctx.islandAt?.(x, z, y); // tram-platforms.js, ramp-islands.js
  if (platform) return platform;
  if ((ctx.bridges?.poolAt(x, z, y) ?? null) !== null) return 0; // boards: harbour-pool.js
  const down = ctx.bridges?.sunkUnder?.(x, z, y); // tunnel-mouths.js
  if (down !== undefined) return down;
  let street = -1, path = -1, pavement = false;
  // The filter hook visits every road around; the topmost one that covers this spot counts.
  ctx.nearestRoad(x, z, 12, (s) => {
    let d = Infinity, piece = null;
    for (const p of s.drawn) for (let i = 0; i < p.length - 2; i += 2) {
      const q = distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]);
      if (q < d) { d = q; piece = [p[i], p[i + 1], p[i + 2], p[i + 3]]; }
    }
    const over = Math.sqrt(d) - (s.halfAt?.(x, z) ?? s.width / 2);
    const top = over < 0 && s.top + (s.climbs ? ctx.pathRise?.(x, z, ...piece, s.width / 2) ?? 0 : 0); // by a kerb a path for bikes lies higher: core/path-rise.js
    if (PATHS.has(s.cls)) { if (over < 0) path = Math.max(path, top); }
    else if (over < 0) street = Math.max(street, top);
    else if (over < PAVEMENT_REACH && KERBED.has(s.cls)) pavement = true;
    return false;
  });
  path = Math.max(path, ctx.trackBedAt?.(x, z) || -1, ctx.baysAt?.(x, z) || -1, ctx.laidAt?.(x, z) || -1, ctx.farStreetAt?.(x, z) || -1, ctx.stairAt?.(x, z, true) || -1, ctx.indoorFloor?.(x, z) || -1); // track-beds.js, traffic/parked.js, yards/laid-ground.js, outskirts.js, stairs.js, nordstan-inside.js
  // At its ends a bridge dips below the street on the bank; higher up there is only its deck.
  if (ctx.bridges?.deckUnder(x, z, y)) return Math.max(0, Math.max(street, path) + ctx.groundAt(x, z) - ctx.heightAt(x, z, y));
  if (street > 0) return Math.max(street, path);
  const slab = ctx.floor?.slab(x, z) ?? null; // people-floor.js reads the slabs as drawn: some reach the wall, some streets have none
  if (slab === null && now && ctx.floor && !ctx.floor.reading()) pavement = false;
  const paved = slab === null ? (pavement ? PAVEMENT : -1) : slab - ctx.heightAt(x, z);
  if (paved > 0 && paved < 0.6) return Math.max(paved, path);
  return path > 0 ? path : -(ctx.sunkAt?.(x, z) ?? 0.02);
}
