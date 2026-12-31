// Cars on the car park by Gustaf Dalénsgatan where the map has no bays, as they stand on the city's aerial photo of 2025 (T36). Its ground: yards/fjardings-play.js.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** The middle of the first and the last place, x and z in metres, how many, and the share of places taken. They stand north and south. */
const ROWS = [[-1945.6, -1848.5, -1931, -1848.5, 7, 1], [-1945.9, -1842.9, -1931, -1842.9, 7, 0.7]];

export default {
  name: 'kvillebacken-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      for (const [i, [x0, z0, x1, z1, n, full]] of ROWS.entries()) {
        const bays = Array.from({ length: n }, (_, k) => ({ x: x0 + ((x1 - x0) * k) / (n - 1), z: z0 + ((z1 - z0) * k) / (n - 1), ax: 0, az: i ? 1 : -1, long: 5, wide: 2.4, painted: true }));
        fillBays(ctx, { bays, full, on: () => true }, cars, pick, found, rng(3600 + i));
        yield;
      }
    });
  },
};
