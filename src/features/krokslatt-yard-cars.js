// Cars in yards of Krokslätt that the map has no bays for, about where they stand on the city's aerial photo of 2025, and of 2021 at (1708, 3663) (T53).
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';

/** Each: which way the cars point, east and south, whether lines are painted (1), and the middles of the cars, x and z in metres. */
const ROWS = [
  // the gravel below the wood, (1020, 2712), and the asphalt south of it
  [[1, -0.03], 0, [1035.2, 2704.6], [1035.2, 2713.2], [1035.2, 2716.2], [1035.4, 2719.4], [1036.6, 2724], [1036.6, 2727.2], [1037.2, 2730.2], [1037.6, 2733.2], [1038, 2736.2]],
  [[0.95, -0.3], 0, [1020.2, 2714.2], [1016.4, 2719.2], [1017.4, 2722.2], [1022.4, 2720.6], [1023.4, 2723.4], [1023.8, 2726.4], [1018.2, 2728]],
  [[0.95, -0.3], 0, [1028.3, 2776], [1029.3, 2778.6], [1030.5, 2781.1], [1031.6, 2783.6], [1032.8, 2786.1], [1034, 2788.6]],
  [[1, -0.03], 0, [1043.3, 2776.2], [1043.4, 2779.2], [1043.4, 2783.6]],
  // before the garages on Ormgatan
  [[0.99, 0.15], 1, [1731.7, 3078.7], [1730.3, 3088.5], [1728.9, 3097.6]],
  // at the corner of Landshövdingegatan
  [[0.35, -0.94], 0, [1697.4, 3661.6]],
  [[0.15, -0.99], 0, [1713, 3663.4], [1723.6, 3663.8]],
];
const LONG = 5, WIDE = 2.6; // m

export default {
  name: 'krokslatt-yard-cars',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      let count = 0;
      for (const [i, [[ax, az], lines, ...at]] of ROWS.entries()) {
        const bays = at.map(([x, z]) => ({ x, z, ax, az, long: LONG, wide: WIDE, painted: !lines }));
        count += fillBays(ctx, { bays, full: 1, on: () => true }, cars, pick, found, rng(5300 + i)).cars;
        yield;
      }
      ctx.stats.krokslattYardCars = count;
    });
  },
};
