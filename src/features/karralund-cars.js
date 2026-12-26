// Cars and campers of the camping ground in Kärralund and cars by the park, where they stand on the city's aerial photo of 2025, and the white lines of the camping ground's car park. Places: yards/karralund-camp.js.
import { rng } from '../core/geo.js';
import { fillBays, paintLine } from '../traffic/car-park.js';
import { ACROSS, ALONG, CARS, LINES, VANS, VANS_ON_GRASS, VANS_WEST } from '../yards/karralund-camp.js';

const BY_PARK = [[2993.9, 819.6], [2998.7, 828.7], [3001.7, 835.2]], TO_PARK = [0.93, -0.37]; // in the bays of the drive by the stepped blocks
const GRASS = -0.25; // m: a lawn is drawn 17 cm below the ground of the terrain, and parked.js adds 8
const ROWS = [[CARS, ALONG, 5, 2.4], [VANS, ALONG, 6, 2.6, 'van'], [VANS_ON_GRASS, ALONG, 6, 2.6, 'van', GRASS], [VANS_WEST, ACROSS, 6, 2.6, 'van'], [BY_PARK, TO_PARK, 5, 2.4]]; // m: how long and wide the place of each is; what it stands on, if not asphalt

export default {
  name: 'karralund-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const line of LINES) paintLine(ctx, found, ...line);
      ctx.stats.karralundCars = 0;
      for (const [i, [places, [ax, az], long, wide, name, floor = 0]] of ROWS.entries()) {
        const bays = places.map(([x, z]) => ({ x, z, ax, az, long, wide, painted: true }));
        ctx.stats.karralundCars += fillBays(ctx, { bays, full: 1, on: () => false, floor }, cars, (random) => pick(random, name), found, rng(661 + i)).cars;
        yield;
      }
    });
  },
};
