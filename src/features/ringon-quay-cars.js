// The cars and vans in the car park by the harbour basin on Ringön and in the yard for hire, as they stand on the city's aerial photo of 2025 (T36). Where: yards/ringon-quays.js.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { CARS, VANS } from '../yards/ringon-quays.js';

const bays = (list, long, wide) => list.flatMap(([[ax, az], places]) => places.map(([x, z]) => ({ x, z, ax, az, long, wide, painted: true })));

export default {
  name: 'ringon-quay-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const random = rng(3650);
      fillBays(ctx, { bays: bays(VANS, 6.2, 2.7), full: 1, on: () => true }, cars, (r) => pick(r, 'van'), found, random);
      yield;
      fillBays(ctx, { bays: bays(CARS, 4.7, 2.3), full: 1, on: () => true }, cars, pick, found, random);
    });
  },
};
