// The cars in the yards of the works in Slätta Damm and by Tuvevägen (T73): they stand where the photo has them, some between the lines of pipeline/traced_bays.py, most on bare ground. The lists: src/yards/slatta-damm-works-yard.js, tuve-works-yard.js and tuvevagen-works-yard.js.
// And those along the railway east of there (T65), on bare ground: src/yards/railway-works.js and railway-works-north.js.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { CARS as RAILWAY_CARS } from '../yards/railway-works.js';
import { CARS as NORTH_RAILWAY_CARS } from '../yards/railway-works-north.js';
import { CARS } from '../yards/slatta-damm-works-yard.js';
import { CARS as TUVE_CARS } from '../yards/tuve-works-yard.js';
import { CARS as TUVEVAGEN_CARS } from '../yards/tuvevagen-works-yard.js';

const PARKED = 0.08; // m: what parked.js adds to the height of every car, for the asphalt of its bays

export default {
  name: 'slatta-damm-yard',
  order: 61, // after the traffic
  init(ctx) {
    ctx.parking?.push(function* (cars, pick, found) {
      const bays = [...CARS, ...TUVE_CARS, ...TUVEVAGEN_CARS, ...RAILWAY_CARS, ...NORTH_RAILWAY_CARS].map(([x, z, turn, long, wide]) => ({ x, z, ax: Math.cos((turn * Math.PI) / 180), az: -Math.sin((turn * Math.PI) / 180), long, wide, painted: true }));
      ctx.stats.slattaDammYard = fillBays(ctx, { bays, full: 1, on: () => false, floor: -PARKED }, cars, pick, found, rng(73));
      yield;
    });
  },
};
