// Opens the ground above the cuttings of tunnel-mouths.js and the low stone of Götaplatsen (ctx.groundHoles): the terrain, parks and streets lie across them like a lid.
// Waits for the workers that make those meshes; the scene is cut into tiles after that.
import { cutHoles } from '../core/trenches.js';
import { sink } from '../core/tram-courts.js';

const GROUND = ['landuse', 'roads', 'paths'];

export default {
  name: 'terrain-trenches',
  order: 97, // after everything that lies on the ground has been asked for
  init(ctx) {
    const holes = [...(ctx.trenches?.holes ?? []), ...(ctx.groundHoles ?? [])]; // the second: stone that lies below our smooth ground
    const courts = ctx.tramCourts ?? []; // the ground in front of the trams' tunnel, which lies lower than the hill
    if (!holes.length && !courts.length) return;
    const { THREE, scene } = ctx, before = ctx._background.map(([, work]) => work.catch(() => {}));
    ctx.background('terrain-trenches', Promise.all(before).then(() => {
      const t0 = performance.now(), box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const h of holes) for (let i = 0; i < 8; i += 2) { box[0] = Math.min(box[0], h[i]); box[1] = Math.min(box[1], h[i + 1]); box[2] = Math.max(box[2], h[i]); box[3] = Math.max(box[3], h[i + 1]); }
      const open = (mesh) => {
        const g = mesh.geometry, names = Object.keys(g.attributes), pos = g.attributes.position;
        if (!pos?.count) return;
        const { tiles } = g.userData;
        const lists = tiles ? tiles.lists : [g.index ? g.index.array : new Uint32Array(pos.count).map((_, i) => i)];
        names.sort((a, b) => (b === 'position') - (a === 'position'));
        const made = !holes.length ? null : cutHoles(holes, names.map((n) => ({ array: g.attributes[n].array, size: g.attributes[n].itemSize })), lists, tiles);
        if (!made) return;
        const cut = new THREE.BufferGeometry();
        names.forEach((n, i) => cut.setAttribute(n, new THREE.BufferAttribute(made.attrs[i], g.attributes[n].itemSize, g.attributes[n].normalized)));
        if (tiles) cut.userData.tiles = { ...tiles, lists: made.lists };
        const total = made.lists.reduce((n, l) => n + l.length, 0), index = new Uint32Array(total);
        let o = 0;
        for (const l of made.lists) { index.set(l, o); o += l.length; }
        cut.setIndex(new THREE.BufferAttribute(index, 1));
        g.dispose();
        mesh.geometry = cut;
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
        for (const name in g.attributes) attrs[name] = { array: g.attributes[name].array, size: g.attributes[name].itemSize };
        const bounds = tiles ?? { lo: g.boundingBox.min.toArray(), hi: g.boundingBox.max.toArray() };
        const lists = tiles ? tiles.lists : [g.index ? g.index.array : new Uint32Array(g.attributes.position.count).map((_, i) => i)], made = sink(court, ctx.hillAt, attrs, lists, bounds);
        if (!made) continue;
        const low = new THREE.BufferGeometry();
        for (const name in made.attrs) low.setAttribute(name, new THREE.BufferAttribute(made.attrs[name], attrs[name].size, g.attributes[name].normalized));
        if (tiles) low.userData.tiles = { ...tiles, lists: made.lists };
        const index = new Uint32Array(made.lists.reduce((n, l) => n + l.length, 0));
        made.lists.reduce((o, l) => { index.set(l, o); return o + l.length; }, 0);
        low.setIndex(new THREE.BufferAttribute(index, 1));
        g.dispose();
        mesh.geometry = low;
      }
      ctx.stats.trenchesMs = Math.round(performance.now() - t0);
    }));
  },
};
