// The shrubs in the beds of Brunnsboskolan's yard and between the pale towers (T72), which yards.js plants.
import { BRUNNSBO_BEDS } from '../yards/brunnsbo-play.js';
import { TOWER_BEDS } from '../yards/brunnsbo-towers.js';

export default {
  name: 'brunnsbo-beds',
  order: 42,
  init(ctx) {
    (ctx.gardenHedges ??= []).push(...[...BRUNNSBO_BEDS, ...TOWER_BEDS].map(([[ax, az], [bx, bz], wide], n) => ({
      x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, kind: 'shrubs', h: 0.45 + 0.3 * ((n * 0.618) % 1), luck: (n * 0.382) % 1,
    })));
  },
};
