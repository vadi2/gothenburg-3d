// The chimney of the old wire works at Fixfabriken in Majorna (T39) stands beside the house, so buildings.js does not make it solid.
import { CHIMNEY } from '../buildings/districts/fixfabriken.js';

export default {
  name: 'fixfabriken',
  order: 11, // before what looks for free ground
  init(ctx) {
    const { x, z, r } = CHIMNEY;
    ctx.addCollider(Float64Array.from({ length: 24 }, (_, i) => { const a = ((i >> 1) * Math.PI) / 6; return i % 2 ? z + (r + 0.1) * Math.sin(a) : x + (r + 0.1) * Math.cos(a); }), 'landmark');
  },
};
