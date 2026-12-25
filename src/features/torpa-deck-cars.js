// The cars on the lower level of the parking deck in Torpa (landmarks/torpa-deck.js), where they stand on the city's aerial photo of 2025. The upper one was empty.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const FLOOR = -0.08; // m: the deck itself, not the asphalt that parked.js lays elsewhere
// The middle of a row (x at z -1860 and how far it moves to the east for a metre south), which way one drives in, and the cars (z).
const ROWS = [[4549.8, -0.08, -1, -1868.4, -1865.7, -1857, -1851.6, -1848.9], [4560.9, -0.08, 1, -1871.4, -1868.7, -1866, -1863.3, -1860.2, -1857.5]];

export default {
  name: 'torpa-deck-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      if (!ctx.terraceAt?.(4555, -1860)) return; // no deck: the data changed, or ?only=
      const bays = ROWS.flatMap(([x, lean, way, ...zs]) => zs.map((z) => ({ x: x + (z + 1860) * lean, z, ax: way, az: 0.08 * way, long: 4.8, wide: 2.6 })));
      ctx.stats.torpaDeck = fillBays(ctx, { bays, full: 1, on: ctx.terraceAt, floor: FLOOR }, cars, pick, found, rng(56));
      yield;
    });
  },
};
