// The cars in the yards of the works in Slätta Damm and by Tuvevägen (T73): they stand where the photo has them, some between the lines of pipeline/traced_bays.py, most on bare ground. The lists: src/yards/slatta-damm-works-yard.js, tuve-works-yard.js and tuvevagen-works-yard.js.
// And those along the railway east of there (T65), on bare ground: src/yards/railway-works.js and railway-works-north.js. And those before the terrace and the slabs on Nansensgatan, on asphalt: src/yards/slatta-damm-slabs.js. And those of two more yards, on asphalt, with a workshop's white vans: src/yards/slatta-damm-last-yards.js. And in Krokslätt (T65), on asphalt: src/yards/krokslatt-yards.js.
import { rng } from '../core/geo.js';
import { fillBays } from '../traffic/car-park.js';
import { CARS as KROKSLATT_CARS, VANS as KROKSLATT_VANS } from '../yards/krokslatt-yards.js';
import { CARS as OLD_RIVER_CARS } from '../yards/old-river-yards.js'; // Torpa (T67), on gravel
import { CARS as RAILWAY_CARS } from '../yards/railway-works.js';
import { CARS as NORTH_RAILWAY_CARS } from '../yards/railway-works-north.js';
import { CARS as LAST_CARS, VANS } from '../yards/slatta-damm-last-yards.js';
import { CARS as SLAB_CARS } from '../yards/slatta-damm-slabs.js';
import { CARS } from '../yards/slatta-damm-works-yard.js';
import { CARS as TUVE_CARS } from '../yards/tuve-works-yard.js';
import { CARS as TUVEVAGEN_CARS } from '../yards/tuvevagen-works-yard.js';

const PARKED = 0.08; // m: what parked.js adds to the height of every car, for the asphalt of its bays
const ON_ASPHALT = [SLAB_CARS, LAST_CARS, VANS, KROKSLATT_CARS, KROKSLATT_VANS], WHITE_VANS = [VANS, KROKSLATT_VANS];

export default {
  name: 'slatta-damm-yard',
  order: 61, // after the traffic
  init(ctx) {
    const white = new ctx.THREE.Color('#eceeed');
    ctx.parking?.push(function* (cars, pick, found) {
      const stats = { bays: 0, cars: 0 };
      for (const yard of [CARS, TUVE_CARS, TUVEVAGEN_CARS, RAILWAY_CARS, NORTH_RAILWAY_CARS, SLAB_CARS, LAST_CARS, VANS, OLD_RIVER_CARS, KROKSLATT_CARS, KROKSLATT_VANS]) { // each with a draw of its own: a car more or less in one changes no other
        const bays = yard.map(([x, z, turn, long, wide]) => ({ x, z, ax: Math.cos((turn * Math.PI) / 180), az: -Math.sin((turn * Math.PI) / 180), long, wide, painted: true }));
        const made = fillBays(ctx, { bays, full: 1, on: () => false, floor: ON_ASPHALT.includes(yard) ? 0 : -PARKED }, cars, WHITE_VANS.includes(yard) ? (random) => ({ ...pick(random, 'van'), paint: white }) : pick, found, rng(73));
        stats.bays += made.bays;
        stats.cars += made.cars;
      }
      ctx.stats.slattaDammYard = stats;
      yield;
    });
  },
};
