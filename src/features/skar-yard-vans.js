// The vans before the northern hall of the works yard in Skår (2170, 1800), where they stand on the city's aerial photo of 2025. A pickup and a car among them are vans here too.
// And the six cars at an angle to the street before the shops at the crossing (2155, 1443), off the same photo.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const WAY = [0.21, 0.98]; // all face the same way, square to the hall
const VANS = [[2192.1, 1793.4], [2195.2, 1792.6], [2198.7, 1793.9], [2201.7, 1793.2], [2204.4, 1791.5], [2207.3, 1791.4], [2209.5, 1789.3]];
const SHOP_WAY = [0.76, -0.65], SHOP_CARS = [[2146.7, 1438.8], [2148.2, 1441.2], [2150.8, 1445.2], [2152.1, 1447.7], [2154.6, 1452.1], [2155.7, 1454.8]];

export default {
  name: 'skar-yard-vans',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const stand = (places, [ax, az], pickOne) => {
        const bays = places.map(([x, z]) => ({ x, z, ax, az, long: 5.3, wide: 2.4, painted: true }));
        return fillBays(ctx, { bays, full: 1, on: () => false }, cars, pickOne, found, rng(55)).cars;
      };
      ctx.stats.skarYardVans = stand(VANS, WAY, (random) => pick(random, 'van'));
      ctx.stats.skarShopCars = stand(SHOP_CARS, SHOP_WAY, pick);
      yield;
    });
  },
};
