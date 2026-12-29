// What grows in the raised beds and tubs of Kortedala torg (T68); yards.js draws it.
import { PLANTS } from '../yards/kortedala-beds.js';

export default {
  name: 'kortedala-beds',
  order: 44, // after the ground, before yards.js
  init(ctx) {
    // The ground out here is only known when outskirts.js has built it, long after this: yards.js asks for `top` when somebody is near.
    (ctx.gardenHedges ??= []).push(...PLANTS.map(({ lift, ...row }) => ({ ...row, get top() { return ctx.heightAt(row.x, row.z) + lift - 0.1; } })));
  },
};
