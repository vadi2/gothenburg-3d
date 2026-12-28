// The cars in the yards of the works at (-4215, 4845), along the long halls west of them at (-4350, 4940) and between the long garages at (-4365, 3990) and (-4335, 4040) (T70), and in front of Nasirmoskén (T69), as they stand on the city's aerial photo of 2025.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { OVER_WAYS } from '../yards/grimmered-grounds.js';

const LAID = OVER_WAYS / 10 - 0.08; // m: the ground laid at the mosque is higher than the asphalt of a car park, 8 cm, which every parked car stands on (LIFT in traffic/parked.js)

/** The middle of the first and the last place, x and z in metres, how many, which way the cars point in degrees from east to north, and the share of places taken; for ground laid by hand, how far it lies above the usual asphalt. */
const ROWS = [
  [-4356.4, 4513.3, -4356.4, 4559.7, 20, 0, 0.55], [-4369.7, 4547.9, -4369.7, 4561.4, 6, 0, 0.7], // by the garage of the black rows
  [-4438.6, 4670.3, -4422.7, 4664.1, 8, 108, 0.4], [-4410.1, 4691.3, -4404.8, 4689.4, 3, 108, 1], // round the garages of Grimmereds by
  [-4285, 4803.7, -4280, 4817.5, 6, 18, 0.7], [-4279.4, 4803.7, -4274.4, 4816.9, 6, 18, 0.7], [-4267.5, 4802.5, -4263.5, 4813.5, 5, 18, 1], [-4262, 4800.6, -4257.6, 4812.4, 5, 18, 0.6], [-4252, 4796.9, -4247.9, 4808.3, 5, 18, 0.7], // north-west of the white hall
  [-4176.9, 4808.4, -4174.3, 4815.9, 4, 18, 1], // by its loading end
  [-4256, 4868.5, -4176.9, 4837.7, 32, 111, 0.5], [-4149.2, 4836, -4149.4, 4859.4, 10, 0, 0.75], [-4269.6, 4879, -4263.4, 4896.3, 7, 15, 0.85], // round the grey one
  [-4203.5, 4908.5, -4168.5, 4896.5, 14, 112, 1], [-4180.3, 4909.3, -4170.5, 4904.7, 4, 112, 1], // the inner yard: along its southern side, and behind that row
  [-4176, 4882, -4174.2, 4887.5, 3, 18, 1], [-4170.3, 4880, -4168.6, 4885.3, 3, 18, 1], [-4181, 4887, -4180, 4889.7, 2, 18, 1], [-4180.8, 4896.2, -4169, 4892.3, 3, 18, 1], // in its middle
  [-4193.4, 4873.9, -4192.5, 4876.6, 2, 15, 1], [-4195.3, 4884.8, -4193.3, 4886.6, 2, 50, 1], // by the wall in the north
  [-4459.7, 4893.8, -4451.4, 4890.5, 4, 112, 1], [-4385.0, 4864.3, -4314.0, 4836.2, 30, 112, 0.37], // south of the long white hall
  [-4416.1, 4897.8, -4304.3, 4853.4, 47, 112, 0.45],
  [-4392.9, 4924.4, -4382.6, 4920.3, 5, 112, 1], [-4386.1, 4927.4, -4370.0, 4921.0, 8, 112, 0.6], [-4368.3, 4914.6, -4355.7, 4909.6, 6, 112, 1], [-4366.4, 4919.6, -4353.6, 4914.5, 6, 112, 1], [-4348.3, 4906.7, -4339.3, 4903.1, 5, 112, 0.75], // north and south of the first grey one
  [-4386.4, 4944.6, -4371.7, 4938.8, 7, 112, 1], [-4388.9, 4939.9, -4374.0, 4934.0, 7, 112, 1], [-4361.1, 4936.7, -4328.6, 4923.8, 14, 112, 0.45], [-4311.4, 4917.2, -4300.0, 4912.7, 6, 112, 0.8], // north of the second
  [-4380.0, 4980.6, -4324.3, 4958.5, 24, 112, 0.65], [-4316.4, 4955.4, -4268.3, 4936.3, 21, 112, 0.38], // south of it
  [-4372.9, 4994.6, -4351.4, 4986.1, 10, 112, 0.75], [-4350.0, 4992.3, -4266.4, 4959.3, 36, 112, 0.45], [-4317.9, 4972.3, -4260.7, 4949.7, 25, 112, 0.25], // north of the third
  [-4379.3, 5041.4, -4247.1, 4989.1, 56, 112, 0.57], // south of it
  [-4359.0, 5055.0, -4326.4, 5042.1, 14, 112, 0.8], [-4290.0, 5027.9, -4283.1, 5025.2, 4, 112, 1], [-4259.3, 5015.6, -4247.1, 5010.8, 6, 112, 0.6], // north of the last
  [-4470.3, 4901.4, -4468.6, 4907.4, 3, 18, 1], [-4414.3, 4965.3, -4412.4, 4970.3, 3, 22, 1], [-4407.4, 4981.9, -4405.7, 4986.4, 3, 22, 1], [-4424.6, 4974.7, -4418.4, 4991.9, 8, 18, 0.85], // at their western ends
  [-4367.6, 4000.7, -4367.6, 4011.7, 5, 0, 0.8], [-4332, 4034, -4332, 4047, 5, 0, 0.5], // garages
  [-3176, 3451.4, -3157.4, 3440.2, 9, 127, 0.95, LAID], [-3183.2, 3423.6, -3183.2, 3441.8, 7, 5, 0.5, LAID], // Nasirmoskén: along the street, and in the west
];
const LONG = 5, WIDEST = 2.6; // m

export default {
  name: 'grimmered-yard-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      let count = 0;
      for (const [i, [x0, z0, x1, z1, n, turn, full, floor]] of ROWS.entries()) {
        const a = (turn * Math.PI) / 180, dx = (x1 - x0) / (n - 1), dz = (z1 - z0) / (n - 1), wide = Math.min(WIDEST, Math.hypot(dx, dz));
        const bays = Array.from({ length: n }, (_, k) => ({ x: x0 + dx * k, z: z0 + dz * k, ax: Math.cos(a), az: -Math.sin(a), long: LONG, wide, painted: true }));
        count += fillBays(ctx, { bays, full, on: () => true, floor }, cars, pick, found, rng(7000 + i)).cars;
        yield;
      }
      ctx.stats.grimmeredYardCars = count;
    });
  },
};
