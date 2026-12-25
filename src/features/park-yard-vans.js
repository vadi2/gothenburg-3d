// The vans in the park's work yard by Vedbacken in Slottsskogen (landmarks/park-yard.js), where they stand on the city's aerial photo of 2025. Most there are pickups; the game has vans.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

const EAST = [0.95, -0.31], DOWN = [0.35, 0.94];
const VANS = [[-1927.2, 2714.8, EAST], [-1926, 2718.2, EAST], [-1931.8, 2720.4, EAST], [-1928, 2723.4, EAST], [-1934.2, 2725.8, EAST], [-1914.2, 2711.2, EAST], [-1903.6, 2708.4, DOWN], [-1907, 2729.8, [0.98, -0.2]], [-1920.2, 2735.8, [0.92, -0.39]]];

export default {
  name: 'park-yard-vans',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const van = (random) => { let car = pick(random); for (let i = 0; i < 60 && car.type.name !== 'van'; i++) car = pick(random); return car; };
      const bays = VANS.map(([x, z, [ax, az]]) => ({ x, z, ax, az, long: 5.3, wide: 2.4, painted: true }));
      ctx.stats.parkYardVans = fillBays(ctx, { bays, full: 1, on: () => false }, cars, van, found, rng(604)).cars;
      yield;
    });
  },
};
