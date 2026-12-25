// What the trees and hedges just beyond the edge of the map (outskirts.js) must keep off. The map of those places knows little of the streets,
// drives and car parks that the game draws there, and of the walls, fences and hedges that the city has surveyed.
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { carParks } from '../traffic/car-park-ground.js';
import { pavedGardens } from './paving.js';

const BESIDE = 2.5, ALONG = 0.85; // m between a hedge and a surveyed line that stand for the same edge of a garden, and the cosine of the angle between them at least
const DOOR = 2.2;                 // m from the middle of a door to a hedge

/**
 * ways: [{ line: [[x, z], ...], half }] the streets and paths that outskirts.js draws; near(x, z): is that where a rider comes close?
 * Gives { onWay(x, z, more), onPark(x, z), paved(x, z), taken(x, z, ux, uz) }: on such a street or within `more` m of it; on a car park; on that or a drive; has a line along
 * (ux, uz) been surveyed there, or is there a door? What can't be loaded is not kept off.
 */
export async function outerClear(ctx, ways, near, pause) {
  const get = (name) => ctx.load(name).catch(() => null);
  const [paving, districts, landuse] = await Promise.all([get('garden-paving'), get('plot-edges'), get('landuse')]);
  const doors = ctx.buildings?.entrances; // the city has been built by now, or boot has given it up
  const parks = landuse && await (ctx.carParks ??= carParks(landuse.landuse)).catch(() => null);
  await pause();
  const streets = new Grid(24), edges = new Grid(8), entrances = new Grid(8);
  for (const [n, { line, half }] of ways.entries()) {
    for (let i = 1; i < line.length; i++) {
      const [[ax, az], [bx, bz]] = [line[i - 1], line[i]];
      if (near(ax, az) || near(bx, bz)) streets.insert([ax, az, bx, bz, half], Math.min(ax, bx) - half - 1, Math.min(az, bz) - half - 1, Math.max(ax, bx) + half + 1, Math.max(az, bz) + half + 1);
    }
    if (n % 500 === 499) await pause();
  }
  for (const d of Object.values(districts ?? {})) {
    for (const [kind, tall] of [['wall', 1], ['blocks', 1], ['fence', 0], ['steel', 0], ['railing', 0], ['hedge', 0]]) for (const row of d[kind] ?? []) {
      const p = flatToXZArray(tall ? row.slice(1) : row); // a wall begins with its height
      for (let i = 2; i < p.length; i += 2) {
        const [ax, az, bx, bz] = [p[i - 2], p[i - 1], p[i], p[i + 1]], l = Math.hypot(bx - ax, bz - az);
        if (l > 0.2 && (near(ax, az) || near(bx, bz))) edges.insert([ax, az, bx, bz, (bx - ax) / l, (bz - az) / l], Math.min(ax, bx) - BESIDE, Math.min(az, bz) - BESIDE, Math.max(ax, bx) + BESIDE, Math.max(az, bz) + BESIDE);
      }
    }
    await pause();
  }
  for (let i = 0; i < (doors?.length ?? 0); i += 2) if (near(doors[i], doors[i + 1])) entrances.insert([doors[i], doors[i + 1]], doors[i] - DOOR, doors[i + 1] - DOOR, doors[i] + DOOR, doors[i + 1] + DOOR);
  const drives = paving && pavedGardens(paving);
  return {
    onWay: (x, z, more) => streets.at(x, z).some(([ax, az, bx, bz, half]) => distSqToSegment(x, z, ax, az, bx, bz) < (half + more) ** 2),
    onPark: (x, z) => !!parks?.on(x, z),
    paved: (x, z) => !!(drives?.on(x, z) || parks?.on(x, z)),
    taken: (x, z, ux, uz) => edges.at(x, z).some(([ax, az, bx, bz, vx, vz]) => Math.abs(ux * vx + uz * vz) > ALONG && distSqToSegment(x, z, ax, az, bx, bz) < BESIDE ** 2)
      || entrances.at(x, z).some(([a, b]) => Math.hypot(a - x, b - z) < DOOR),
  };
}
