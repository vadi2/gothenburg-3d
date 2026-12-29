// The hedges between the gardens of Flatås' ground floors (T60), which yards.js plants. Where: src/yards/flatas-yards.js.
import { HEDGES } from '../yards/flatas-yards.js';

const PIECE = 4; // m: the ground slopes

export default {
  name: 'flatas-gardens',
  order: 42,
  init(ctx) {
    const items = HEDGES.flatMap(([[ax, az], [bx, bz]], n) => {
      const long = Math.hypot(bx - ax, bz - az), many = Math.ceil(long / PIECE), rot = Math.atan2(bx - ax, bz - az);
      return Array.from({ length: many }, (_, i) => {
        const t = (i + 0.5) / many;
        return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, rot, len: long / many, wide: 0.7, kind: 'hedge', h: 0.95 + 0.4 * ((n * 0.618) % 1), luck: (n * 0.382) % 1 };
      });
    });
    (ctx.gardenHedges ??= []).push(...items);
    ctx.posts?.push({ kind: 'planting', items, shade: [], parts: ({ len }) => [[0, 0.3 - len / 2, 0, len / 2 - 0.3, 0.3]] });
  },
};
