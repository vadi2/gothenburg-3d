// The bushes round the playground on Lindholmstorget (T46), which yards.js plants. What else is there: src/yards/lindholmstorget.js.
import { LINDHOLMSTORGET_BUSHES } from '../yards/lindholmstorget.js';

export default {
  name: 'lindholmstorget',
  order: 42,
  init(ctx) {
    (ctx.gardenHedges ??= []).push(...LINDHOLMSTORGET_BUSHES.map(([[ax, az], [bx, bz], wide, h], n) => ({
      x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind: 'shrubs', luck: (n * 0.382) % 1,
    })));
  },
};
