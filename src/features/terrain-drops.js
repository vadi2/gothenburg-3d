// The bike and the walker stop at a sheer drop in the ground, from above and from below: in the cells with steps of 1 m (pipeline/sharp_steps.py) the ground falls up to 12 m at once,
// and not every such edge has a wall in the city's survey. Streets, paths and stairs lead over it all the same.
// Registers ctx.dropAt(x, z, dx, dz, y), which bike.js and walk.js ask at every step: does the ground at x, z rise or fall that steeply in the direction (dx, dz), for who is at height y?
// Kept out of ctx.blockedAt, as the posts are: an edge must not pull in the camera, nor keep walls, slabs and trees from standing on it.
import { onSharp } from '../core/height-field.js';

const SHEER = 1.1; // m of height over 1 m, from which on it is a drop
const BESIDE = 0.5; // m past the edge of a street or path that one may still use
const FAR = 12; // m: half of the widest street, and a little
const DECK = 2.5; // m over the ground: who is higher rides on a bridge

export default {
  name: 'terrain-drops',
  order: 6, // after the ground
  init(ctx) {
    const T = ctx.terrain;
    if (!T?.fine) return;
    ctx.dropAt = (x, z, dx, dz, y) => {
      if (!onSharp(T, x, z)) return false;
      const from = T.heightAt(x - dx / 2, z - dz / 2), to = T.heightAt(x + dx / 2, z + dz / 2);
      if (Math.abs(to - from) < SHEER || y > Math.max(from, to) + DECK) return false;
      const near = ctx.nearestRoad(x, z, FAR);
      return !near || near.dist > near.seg.width / 2 + BESIDE;
    };
  },
};
