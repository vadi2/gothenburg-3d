// The tower of Backa kyrka stops a bike: a look's tower is drawn only, and this one stands outside the outline of the church on the map (buildings/districts/sagengatan.js).
import { TOWER } from '../buildings/districts/sagengatan.js';

export default {
  name: 'backa-church',
  order: 62, // after the ground there
  init(ctx) {
    if (ctx.outskirtsBuilding) ctx.addCollider(Float64Array.from(TOWER, (v, i) => (i % 2 ? -v : v)), 'building');
  },
};
