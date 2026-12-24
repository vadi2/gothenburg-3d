// The playgrounds that the map knows, 283 of them, and the yards of the kindergartens: swings, towers with a slide, sandpits, rockers.
// Which and where: src/yards/play.js. What they look like: src/yards/play-models.js. Each playground is one mesh, made when the
// camera comes near and thrown away again far off.
import { clearLens } from '../core/lens-fade.js';
import { boardLook } from '../core/board-look.js';
import { likeMesh } from '../core/warm-programs.js';
import { placePlay } from '../yards/play.js';
import { SORTS, build, timbers } from '../yards/play-models.js';

const REACH = { standard: 230, cinematic: 420 }; // m
const STEP = 8;         // m the camera may move before it is asked again what is near
const MAX_ABOVE = 160;  // m above the ground at which they are too small to matter

export default {
  name: 'playgrounds',
  order: 97, // yards.js waits for these
  async init(ctx) {
    const { THREE, camera, scene } = ctx, reach = REACH[ctx.quality] ?? REACH.standard, fine = ctx.quality === 'cinematic';
    const { landuse } = await ctx.load('landuse');
    const material = boardLook(ctx, clearLens(fine ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.1 }) : new THREE.MeshLambertMaterial({ vertexColors: true })));
    if (fine) ctx.sky?.reflect?.(material);
    ctx.prepare(likeMesh(material));

    const ground = new THREE.Group(); // ground of rubber lies over the parks, under the grass
    ground.renderOrder = 2.55;
    scene.add(ground);
    let wet = false;
    const floors = clearLens(boardLook(ctx, fine ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }) : new THREE.MeshLambertMaterial({ vertexColors: true })));
    ctx.sky?.onChange((sky) => { if (wet !== !!sky.rain) { wet = !!sky.rain; floors.color.setScalar(wet ? 0.68 : 1); } });

    /** Everything on one playground in a single geometry, around its middle. */
    function* meshOf(place) {
      const parts = [], o = new THREE.Object3D(), y = ctx.heightAt(place.x, place.z), sunk = (x, z) => ctx.sunkAt?.(x, z) ?? 0, h = (x, z) => ctx.heightAt(x, z) - sunk(x, z); // the grass is drawn lower than heightAt
      for (const t of place.things) {
        o.position.set(t.x - place.x, t.y - sunk(t.x, t.z) - y, t.z - place.z); o.rotation.y = t.rot; o.updateMatrix();
        parts.push(build(THREE, t.sort, t.paint, t.luck).applyMatrix4(o.matrix));
        yield;
      }
      if (place.edge.length) parts.push(timbers(THREE, place.edge.map(([x0, z0, x1, z1]) => [[x0 - place.x, h(x0, z0) - y, z0 - place.z], [x1 - place.x, h(x1, z1) - y, z1 - place.z]])));
      yield;
      const geometry = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color', 'grain']) {
        const all = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].array.length, 0));
        let at = 0;
        for (const g of parts) { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
        geometry.setAttribute(name, new THREE.BufferAttribute(all, 3));
      }
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = 'playground';
      mesh.position.set(place.x, y, place.z);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      if (place.floor && !place.ground) {
        yield;
        const flat = place.ground = new THREE.Mesh(place.floor(THREE, (x, z) => ctx.heightAt(x, z) - Math.max(sunk(x, z) - 0.03, 0), place.x, place.z, y), floors);
        flat.name = 'tree-beds'; // tells terrain-grass.js that no grass grows there
        flat.position.copy(mesh.position); flat.receiveShadow = true; flat.userData.noTile = true;
        ground.add(flat);
      }
      return mesh;
    }

    let places = null, job = null, listed = 0, making = null, next = [], last = { x: Infinity, z: 0 };
    ctx.onUpdate(() => {
      if (!places) { // after what the map puts there itself: trees, lamps, benches, bins, bike racks
        if (!job && (!ctx.trees || !ctx.lampHeads || !ctx.postsIndexed || listed < 2)) { listed = ctx.trees && ctx.lampHeads ? listed + 1 : 0; return; } // posts.js sees the trees one frame later
        job ??= placePlay(ctx, landuse);
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        places = step.value;
        const items = places.flatMap((p) => p.things);
        ctx.posts.push({ kind: 'play', items, parts: ({ sort }) => SORTS[sort].bars });
        ctx.stats.playgrounds = { places: places.length, things: items.length };
      }
      if (making) {
        let step;
        if (!ctx.spare(() => (step = making.job.next()).done)) return;
        scene.add(making.place.mesh = step.value);
        making = null;
      }
      const { x, y, z } = camera.position;
      if (Math.hypot(x - last.x, z - last.z) > STEP) {
        last = { x, z };
        const high = y - ctx.heightAt(x, z) > MAX_ABOVE;
        next = [];
        for (const p of places) {
          const d = Math.hypot(p.x - x, p.z - z) - p.r;
          if (p.mesh && d > 1.4 * reach) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh = null; }
          if (p.mesh) p.mesh.visible = d < reach && !high;
          else if (d < reach && !high) next.push({ p, d });
        }
        next.sort((a, b) => b.d - a.d);
      }
      const { p } = next.pop() ?? {};
      if (p && !p.mesh) making = { place: p, job: meshOf(p) };
    });
  },
};
