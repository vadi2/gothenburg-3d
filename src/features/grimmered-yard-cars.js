// The cars in the yards of the works at (-4215, 4845) and between the long garages at (-4365, 3990) and (-4335, 4040), as they stand on the city's aerial photo of 2025 (T70).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** The middle of the first and the last place, x and z in metres, how many, which way the cars point in degrees from east to north, and the share of places taken. */
const ROWS = [
  [-4356.4, 4513.3, -4356.4, 4559.7, 20, 0, 0.55], [-4369.7, 4547.9, -4369.7, 4561.4, 6, 0, 0.7], // by the garage of the black rows
  [-4438.6, 4670.3, -4422.7, 4664.1, 8, 108, 0.4], [-4410.1, 4691.3, -4404.8, 4689.4, 3, 108, 1], // round the garages of Grimmereds by
  [-4285, 4803.7, -4280, 4817.5, 6, 18, 0.7], [-4279.4, 4803.7, -4274.4, 4816.9, 6, 18, 0.7], [-4267.5, 4802.5, -4263.5, 4813.5, 5, 18, 1], [-4262, 4800.6, -4257.6, 4812.4, 5, 18, 0.6], [-4252, 4796.9, -4247.9, 4808.3, 5, 18, 0.7], // north-west of the white hall
  [-4176.9, 4808.4, -4174.3, 4815.9, 4, 18, 1], // by its loading end
  [-4256, 4868.5, -4176.9, 4837.7, 32, 111, 0.5], [-4149.2, 4836, -4149.4, 4859.4, 10, 0, 0.75], [-4269.6, 4879, -4263.4, 4896.3, 7, 15, 0.85], // round the grey one
  [-4203.5, 4908.5, -4168.5, 4896.5, 14, 112, 1], [-4180.3, 4909.3, -4170.5, 4904.7, 4, 112, 1], // the inner yard: along its southern side, and behind that row
  [-4176, 4882, -4174.2, 4887.5, 3, 18, 1], [-4170.3, 4880, -4168.6, 4885.3, 3, 18, 1], [-4181, 4887, -4180, 4889.7, 2, 18, 1], [-4180.8, 4896.2, -4169, 4892.3, 3, 18, 1], // in its middle
  [-4193.4, 4873.9, -4192.5, 4876.6, 2, 15, 1], [-4195.3, 4884.8, -4193.3, 4886.6, 2, 50, 1], // by the wall in the north
  [-4367.6, 4000.7, -4367.6, 4011.7, 5, 0, 0.8], [-4332, 4034, -4332, 4047, 5, 0, 0.5], // garages
];
const LONG = 5, WIDEST = 2.6; // m

export default {
  name: 'grimmered-yard-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      let count = 0;
      for (const [i, [x0, z0, x1, z1, n, turn, full]] of ROWS.entries()) {
        const a = (turn * Math.PI) / 180, dx = (x1 - x0) / (n - 1), dz = (z1 - z0) / (n - 1), wide = Math.min(WIDEST, Math.hypot(dx, dz));
        const bays = Array.from({ length: n }, (_, k) => ({ x: x0 + dx * k, z: z0 + dz * k, ax: Math.cos(a), az: -Math.sin(a), long: LONG, wide, painted: true }));
        count += fillBays(ctx, { bays, full, on: () => true }, cars, pick, found, rng(7000 + i)).cars;
        yield;
      }
      ctx.stats.grimmeredYardCars = count;
    });
  },
};
