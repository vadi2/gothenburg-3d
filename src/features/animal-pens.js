// Slottsskogen's animal park: the ground behind its fences, where no visitor comes (T46), and the planted beds of Kaggeledstorget (T67). The fences and the animals: animal-park.js.
// Its own feature, as people.js picks the spots for its picnics long before the fences are built.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { KERBS } from '../yards/kaggeledstorget.js';

const SHUT = { kind: 'pen' };

export default {
  name: 'animal-pens',
  order: 0.5,
  init(ctx) {
    ctx.load('animal-park').then(({ closed }) => { // not waited for: nobody sits down before the trees have come
      const rings = [...closed.map(flatToXZArray), ...KERBS.map(([ring]) => ring.flat())].map((r) => ({ r, ...ringBounds(r) }));
      /** Is x,z ground that only animals, keepers and gardeners walk on? */
      ctx.penAt = (x, z) => (rings.some((p) => x > p.minx && x < p.maxx && z > p.minz && z < p.maxz && pointInRing(x, z, p.r)) ? SHUT : null);
    }, () => {}); // without the file the park has no fences either
  },
};
