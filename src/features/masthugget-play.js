// The maze, hedges and bushes of the playgrounds in Masthugget and of two school yards (T39), which yards.js plants. What else is there: src/yards/masthugget-play.js, majorna-school-yards.js.
import { MASTHUGGET_PLAY_HEDGES } from '../yards/masthugget-play.js';
import { SCHOOL_YARD_HEDGES } from '../yards/majorna-school-yards.js';

export default {
  name: 'masthugget-play',
  order: 42,
  init(ctx) {
    const rows = [...MASTHUGGET_PLAY_HEDGES, ...SCHOOL_YARD_HEDGES].map(({ a: [ax, az], b: [bx, bz], wide, h, kind }, n) => ({
      x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (n * 0.382) % 1,
    }));
    (ctx.gardenHedges ??= []).push(...rows);
    ctx.posts?.push({ kind: 'planting', items: rows.filter((row) => row.kind === 'hedge'), shade: [], parts: ({ len }) => [[0, 0.3 - len / 2, 0, len / 2 - 0.3, 0.3]] }); // solid for the bike
  },
};
