// Slottsskogen's animal park: the ground behind its fences, where no visitor comes (T46). The fences and the animals: animal-park.js.
// Its own feature, as people.js picks the spots for its picnics long before the fences are built.
import { flatToXZArray, pointInRing } from '../core/geo.js';

const SHUT = { kind: 'pen' };

export default {
  name: 'animal-pens',
  order: 0.5,
  init(ctx) {
    ctx.load('animal-park').then(({ closed }) => { // not waited for: nobody sits down before the trees have come
      const rings = closed.map((flat) => {
        const r = flatToXZArray(flat), xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2);
        return { r, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
      });
      /** Is x,z ground that only the animals and their keepers walk on? */
      ctx.penAt = (x, z) => (rings.some((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && pointInRing(x, z, p.r)) ? SHUT : null);
    }, () => {}); // without the file the park has no fences either
  },
};
