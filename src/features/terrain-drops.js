// The bike and the walker stop at a sheer drop in the ground, as at the wall that holds it back: in the cells with steps of 1 m (pipeline/sharp_steps.py) the ground falls up to 12 m at once,
// and not every such edge has a wall in the city's survey. Streets, paths and stairs lead over it all the same.
import { onSharp } from '../core/height-field.js';

const SHEER = 1.1; // m of height over 1 m, from which on it is a drop
const BESIDE = 0.5; // m past the edge of a street or path that one may still use
const FAR = 12; // m: half of the widest street, and a little

export default {
  name: 'terrain-drops',
  order: 46, // after all houses, walls and water: where one of those stands on the edge, ctx.blockedAt() names that
  init(ctx) {
    const T = ctx.terrain;
    if (!T?.fine) return;
    const high = (x, z) => T.heightAt(x, z), sheer = (x, z) => Math.hypot(high(x + 0.5, z) - high(x - 0.5, z), high(x, z + 0.5) - high(x, z - 0.5)) > SHEER;
    const led = (x, z) => { const near = ctx.nearestRoad(x, z, FAR); return !!near && near.dist < near.seg.width / 2 + BESIDE; };
    let cells = 0;
    for (let r = 0; r < T.rows - 1; r++) for (let c = 0; c < T.cols - 1; c++) {
      const x = T.x0 + c * T.cell, z = T.z0 + r * T.cell, to = T.cell;
      if (!onSharp(T, x + to / 2, z + to / 2)) continue;
      let any = false;
      for (let i = 0.5; i < to && !any; i++) for (let k = 0.5; k < to && !any; k++) any = sheer(x + i, z + k);
      if (!any) continue;
      ctx.addCollider(Float64Array.of(x, z, x + to, z, x + to, z + to, x, z + to), 'drop');
      cells++;
    }
    ctx.addPassRule((x, z, c) => c.kind === 'drop' && (!sheer(x, z) || led(x, z)));
    ctx.stats.drops = cells;
  },
};
