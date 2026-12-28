// Cars that stand in yards on Högsbohöjd and round Axel Dahlströms torg where no bays are painted, as they stand on the city's aerial photo of 2025 (T57).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** The middle of the car, x and z in metres, and which way it points in degrees from east to north. */
const CARS = [
  [-1889.5, 3605, 104], [-1887, 3613, 104], [-1884.5, 3625, 104], [-1874, 3609.5, 104], [-1871.5, 3603, 104], // round the shop at -1868, 3628
  [-2113, 3768, 100], [-2116, 3814, 58], [-2128, 3834, 58], [-2131, 3840, 58], // in front of the long house at -2108, 3790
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
