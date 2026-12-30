// Cars that stand in yards on Högsbohöjd and round Axel Dahlströms torg where no bays are painted, as they stand on the city's aerial photo of 2025 (T57).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** The middle of the car, x and z in metres, and which way it points in degrees from east to north. */
const CARS = [
  [-1889, 3612.3, 104], [-1887.2, 3618, 104], [-1884.5, 3625, 104], [-1872, 3607, 115], // round the shop at -1868, 3628
  [-2105, 3781, 92], [-2106, 3788.5, 88], [-2107, 3795, 80], [-2116.5, 3814, 65], [-2128, 3835, 65], [-2131.5, 3841, 65], // along the lane in front of the long house at -2108, 3790
  [-2014, 3482, 90], // by the garden plots
];

export default {
  name: 'hogsbo-yard-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = CARS.map(([x, z, turn]) => { const a = (turn * Math.PI) / 180; return { x, z, ax: Math.cos(a), az: -Math.sin(a), long: 5, wide: 2.5, painted: true }; });
      ctx.stats.hogsboYardCars = fillBays(ctx, { bays, full: 1, on: () => true }, cars, pick, found, rng(57)).cars;
      yield;
    });
  },
};
