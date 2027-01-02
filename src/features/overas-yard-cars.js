// The cars in the yards of Överås, about as they stand on the city's aerial photos of 2023 and 2025: round Ekmanska (2500, 720), in the wood at 2388, 771, beside the red-roofed house at 1782, 588 and before the school at Lilla Danska Vägen (2300, -95). Their asphalt: pipeline/asphalt_yards.py.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** Those north of Ekmanska, traffic/parked.js puts there: the map has their aisle.
 * The middle of the first and the last place, x and z in metres, how many, which way the cars point in degrees from east to north, the share of places taken, and whether lines are painted. */
const ROWS = [
  [2489.6, 721, 2489.6, 735.5, 6, 0, 0.8, 0], [2510.1, 725, 2510.1, 725, 1, 92, 1, 0], // along its western wall, and in the yard east of it
  [2371.4, 766.1, 2396.8, 764.5, 10, 92, 0.35, 1], [2372.3, 777.2, 2380.1, 777.2, 4, 90, 0.9, 1], [2388.5, 777, 2403.3, 777, 6, 90, 0.4, 1], // in the wood
  [1767.3, 583.8, 1770.8, 583.3, 2, 98, 1, 0], [1766, 571.9, 1766, 571.9, 1, 98, 1, 0], // beside the red-roofed house
  [2366.9, -96.8, 2366.4, -91.4, 3, -4, 1, 0], [2369, -102.4, 2374.4, -105.4, 3, 120, 0.7, 1], // before the school, 2 to 4 m east or south-east of where they stand: behind them the game's ground rises like a slope, not like a step
];
const LONG = 5, WIDEST = 2.6; // m

export default {
  name: 'overas-yard-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      let count = 0;
      for (const [i, [x0, z0, x1, z1, n, turn, full, lines]] of ROWS.entries()) {
        const a = (turn * Math.PI) / 180, step = 1 / Math.max(1, n - 1), dx = (x1 - x0) * step, dz = (z1 - z0) * step, wide = n > 1 ? Math.min(WIDEST, Math.hypot(dx, dz)) : WIDEST;
        const bays = Array.from({ length: n }, (_, k) => ({ x: x0 + dx * k, z: z0 + dz * k, ax: Math.cos(a), az: -Math.sin(a), long: LONG, wide, painted: !lines }));
        count += fillBays(ctx, { bays, full, on: () => true }, cars, pick, found, rng(5500 + i)).cars;
        yield;
      }
      ctx.stats.overasYardCars = count;
    });
  },
};
