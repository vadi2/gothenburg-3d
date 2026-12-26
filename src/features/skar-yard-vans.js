// The vans before the northern hall of the works yard in Skår (2170, 1800), where they stand on the city's aerial photo of 2025. A pickup and a car among them are vans here too.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const WAY = [0.21, 0.98]; // all face the same way, square to the hall
const VANS = [[2192.1, 1793.4], [2195.2, 1792.6], [2198.7, 1793.9], [2201.7, 1793.2], [2204.4, 1791.5], [2207.3, 1791.4], [2209.5, 1789.3]];

export default {
  name: 'skar-yard-vans',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = VANS.map(([x, z]) => ({ x, z, ax: WAY[0], az: WAY[1], long: 5.3, wide: 2.4, painted: true }));
      ctx.stats.skarYardVans = fillBays(ctx, { bays, full: 1, on: () => false }, cars, (random) => pick(random, 'van'), found, rng(55)).cars;
      yield;
    });
  },
};
