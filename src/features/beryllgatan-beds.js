// The shrubs in the beds round the yards of Beryllgatan (T70), which yards.js plants.
import { SHRUBS } from '../yards/beryllgatan-blocks.js';

export default {
  name: 'beryllgatan-beds',
  order: 42,
  init(ctx) {
    (ctx.gardenHedges ??= []).push(...SHRUBS.map(([[ax, az], [bx, bz], wide, h], n) => ({
      x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind: 'shrubs', luck: (n * 0.382) % 1,
    })));
  },
};
