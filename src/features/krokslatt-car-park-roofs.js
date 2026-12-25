// One can ride through the ground floors of the two car parks in Krokslätt (landmarks/krokslatt-car-parks.js): the camera keeps below the ceilings, and landings keep out. No street lamps stand in there either: the model has lamps under its ceilings.
import { pointInRing, ringBounds } from '../core/geo.js';
import { A, B, RIM, SLAB } from '../landmarks/krokslatt-car-parks.js';

export default {
  name: 'krokslatt-car-park-roofs',
  order: 22.5, // after nordstan-inside.js, whose `indoors` it adds to
  init(ctx) {
    if (!ctx.addRoof) return;
    for (const { origin: [x0, z0], heading, door, ring, storey, floors } of [A, B]) {
      const h = (heading * Math.PI) / 180, c = Math.cos(h), s = Math.sin(h), world = ([x, z]) => [x0 + x * c + z * s, z0 - x * s + z * c];
      const edge = ring.flatMap(world), { minx, minz, maxx, maxz } = ringBounds(edge), y = ctx.heightAt(...world(door)), roof = { under: y + storey - SLAB, top: y + floors * storey + RIM };
      const inside = (x, z) => x > minx && x < maxx && z > minz && z < maxz && pointInRing(x, z, edge), others = ctx.indoors;
      ctx.addRoof((x, z) => (inside(x, z) ? roof : null));
      ctx.indoors = (x, z) => inside(x, z) || !!others?.(x, z);
    }
  },
};
