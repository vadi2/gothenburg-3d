// The vans in the yard behind the halls west of Skälltorp (-975, -3265), where they stand on the city's aerial photo of 2025 (T72). Two lorries and a car among them are vans here too.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const FENCE = [0.36, 0.93], ASLANT = [0.86, 0.5], ROW = [0.42, -0.91]; // which way they point: along the fence, before the hall, and in the middle of the yard
const VANS = [
  [-974.4, -3286.6, FENCE], [-971.4, -3279.2, FENCE], [-972.8, -3272.2, [0.5, -0.87]], [-981.6, -3274, ASLANT],
  [-989.6, -3265.6, ASLANT], [-993, -3258.8, ASLANT], [-996.6, -3254.6, ASLANT], [-998.6, -3249, ASLANT], [-1000.4, -3245.6, ASLANT],
  [-977.4, -3262.4, ROW], [-980.4, -3257.6, ROW], [-984, -3252, ROW],
];

export default {
  name: 'skalltorp-yard-vans',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = VANS.map(([x, z, [ax, az]]) => ({ x, z, ax, az, long: 5.3, wide: 2.4, painted: true }));
      ctx.stats.skalltorpYardVans = fillBays(ctx, { bays, full: 1, on: () => false, floor: 0.04 }, cars, (random) => pick(random, 'van'), found, rng(3265)).cars;
      yield;
    });
  },
};
