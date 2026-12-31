// Opens the ground above the cuttings of tunnel-mouths.js, the low stone of Götaplatsen and the pit of the turntable in Sävenäs (ctx.groundHoles): the terrain, parks and streets lie across them like a lid.
// Waits for the workers that make those meshes; the scene is cut into tiles after that.
import { cutHoles } from '../core/trenches.js';
import { FULL, fromAttribute, packed, spread, toAttribute } from '../core/pack-geometry.js';
import { sink } from '../core/tram-courts.js';

const GROUND = ['landuse', 'roads', 'paths'];

export default {
  name: 'terrain-trenches',
  order: 97, // after everything that lies on the ground has been asked for
  init(ctx) {
    const holes = [...(ctx.trenches?.holes ?? []), ...(ctx.groundHoles ?? [])]; // the second: stone or a pit that lies below our smooth ground
    const courts = ctx.tramCourts ?? []; // the ground in front of the trams' tunnel, which lies lower than the hill
    if (!holes.length && !courts.length) return;
    const { THREE, scene } = ctx, before = ctx._background.map(([, work]) => work.catch(() => {}));
    ctx.background('terrain-trenches', Promise.all(before).then(() => {
      const t0 = performance.now(), box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const h of holes) for (let i = 0; i < 8; i += 2) { box[0] = Math.min(box[0], h[i]); box[1] = Math.min(box[1], h[i + 1]); box[2] = Math.max(box[2], h[i]); box[3] = Math.max(box[3], h[i + 1]); }
      const listsOf = (g) => g.userData.tiles?.lists ?? [g.index ? g.index.array : new Uint32Array(g.attributes.position.count).map((_, i) => i)];
      /** All its numbers, also those that perf.js has packed: size = how many there are for a corner, full = what stands for 1. */
      const numbers = (a) => { const { array, stride, normalized } = spread(fromAttribute(a)); return { array, size: stride, full: normalized ? FULL.get(array.constructor) : 1 }; };
      /** Gives a mesh new corners and triangles. attrs: { name: array } */
      const replace = (mesh, attrs, lists) => {
        const g = mesh.geometry, { tiles } = g.userData, next = new THREE.BufferGeometry();
        for (const name in attrs) {
          const old = fromAttribute(g.attributes[name]), as = { ...spread({ ...old, array: old.array.slice(0, old.stride) }), array: attrs[name] };
          next.setAttribute(name, toAttribute(THREE, (as.stride !== old.stride && packed(name, as)) || as));
        }
        if (tiles) next.userData.tiles = { ...tiles, lists };
        const index = new Uint32Array(lists.reduce((n, l) => n + l.length, 0));
        let o = 0;
        for (const l of lists) { index.set(l, o); o += l.length; }
        next.setIndex(new THREE.BufferAttribute(index, 1));
        g.dispose();
        mesh.geometry = next;
      };
      const open = (mesh) => {
        const g = mesh.geometry, names = Object.keys(g.attributes), pos = g.attributes.position;
        if (!pos?.count) return;
        names.sort((a, b) => (b === 'position') - (a === 'position'));
        const made = !holes.length ? null : cutHoles(holes, names.map((n) => numbers(g.attributes[n])), listsOf(g), g.userData.tiles);
        if (made) replace(mesh, Object.fromEntries(names.map((n, i) => [n, made.attrs[i]])), made.lists);
      };
      const terrain = scene.getObjectByName('terrain');
      for (const m of terrain?.children ?? []) {
        const g = m.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const { min, max } = g.boundingBox;
        if (holes.some((h) => h[0] > min.x - 40 && h[0] < max.x + 40 && h[1] > min.z - 40 && h[1] < max.z + 40)) open(m);
      }
      for (const name of GROUND) { const m = scene.getObjectByName(name); if (m) open(m); }
      for (const court of courts) for (const mesh of [...(terrain?.children ?? []), ...[...GROUND, 'rails'].map((name) => scene.getObjectByName(name))]) if (mesh?.geometry.attributes.position?.count) {
        const g = mesh.geometry, { tiles } = g.userData, attrs = {};
        if (!tiles && !g.boundingBox) g.computeBoundingBox();
        for (const name in g.attributes) attrs[name] = numbers(g.attributes[name]);
        const bounds = tiles ?? { lo: g.boundingBox.min.toArray(), hi: g.boundingBox.max.toArray() };
        const made = sink(court, ctx.hillAt, attrs, listsOf(g), bounds, mesh.parent === terrain);
        if (made) replace(mesh, made.attrs, made.lists);
      }
      ctx.stats.trenchesMs = Math.round(performance.now() - t0);
    }));
  },
};
