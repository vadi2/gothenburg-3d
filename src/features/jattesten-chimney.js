// The tall chimney of Jättesten's boiler house stands beside the house, so buildings.js does not make it solid.
import { LOOKS } from '../buildings/districts/jattesten.js';

export default {
  name: 'jattesten-chimney',
  order: 42,
  init(ctx) {
    ctx.addCollider(Float64Array.from(LOOKS.jattClubSouth.tower[0].ring, (v, i) => (i % 2 ? -v : v)), 'building');
  },
};
