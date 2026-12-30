// The bike and the walker stop at a sheer drop in the ground, from above and from below: in the cells with steps of 1 m (pipeline/sharp_steps.py) the ground falls up to 12 m at once,
// and not every such edge has a wall in the city's survey. Streets, paths and stairs lead over it all the same.
// Registers ctx.dropAt(x, z, toX, toZ, y), which bike.js and walk.js ask at every step: does it lead from other ground onto such a face, for who is at height y?
// Whoever stands on a face already (landed there, or came down a path) may leave it in any direction.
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
    // The steepest way down counts, not the way one goes: along the edge at an angle it is less steep, and little by little one would get over it.
    const sheer = (x, z, y) => {
      if (!onSharp(T, x, z)) return false;
      const w = T.heightAt(x - 0.5, z), e = T.heightAt(x + 0.5, z), n = T.heightAt(x, z - 0.5), s = T.heightAt(x, z + 0.5);
      if (Math.hypot(e - w, s - n) < SHEER || y > Math.max(w, e, n, s) + DECK) return false;
      const near = ctx.nearestRoad(x, z, FAR);
      return !near || near.dist > near.seg.width / 2 + BESIDE;
    };
    ctx.dropAt = (x, z, toX, toZ, y) => sheer(toX, toZ, y) && !sheer(x, z, y);
  },
};
