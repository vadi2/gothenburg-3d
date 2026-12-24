// Slottsskogen's animal park: the ground behind its fences, where no visitor comes (T46). The fences and the animals: animal-park.js.
// Its own feature, as people.js picks the spots for its picnics long before the fences are built.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';

const SHUT = { kind: 'pen' };

export default {
  name: 'animal-pens',
  order: 0.5,
  init(ctx) {
    ctx.load('animal-park').then(({ closed }) => { // not waited for: nobody sits down before the trees have come
      const rings = closed.map(flatToXZArray).map((r) => ({ r, ...ringBounds(r) }));
      /** Is x,z ground that only the animals and their keepers walk on? */
      ctx.penAt = (x, z) => (rings.some((p) => x > p.minx && x < p.maxx && z > p.minz && z < p.maxz && pointInRing(x, z, p.r)) ? SHUT : null);
    }, () => {}); // without the file the park has no fences either
  },
};
