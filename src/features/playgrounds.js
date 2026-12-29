// The playgrounds that the map knows, 283 of them, and the yards of the kindergartens: swings, towers with a slide, sandpits, rockers.
// Round the preschools a fence, under what stands on a lawn sand. Which and where: src/yards/play.js. What they look like: src/yards/play-models.js. Each playground is one mesh, made when the
// camera comes near and thrown away again far off.
import { clearLens } from '../core/lens-fade.js';
import { boardLook } from '../core/board-look.js';
import { likeMesh } from '../core/warm-programs.js';
import { placePlay } from '../yards/play.js';
import { SORTS, build, timbers } from '../yards/play-models.js';
import { fenceShape, wireTexture } from '../yards/preschool.js';
import { softShape } from '../yards/soft-ground.js';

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

    const sand = clearLens(ctx.materials.cover(fine ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }) : new THREE.MeshLambertMaterial({ vertexColors: true }), 'gravel'));
    const wire = clearLens(new THREE.MeshLambertMaterial({ map: wireTexture(THREE), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })), bars = clearLens(new THREE.MeshLambertMaterial({ vertexColors: true }));
    ctx.sky?.onChange((sky) => sand.color.setScalar(sky.rain ? 0.62 : 1));
    for (const m of [sand, wire, bars]) ctx.prepare(likeMesh(m));
    const shape = (list) => { const g = new THREE.BufferGeometry(); for (const [name, key, size] of [['position', 'p', 3], ['normal', 'n', 3], ['color', 'c', 3], ['uv', 'uv', 2]]) if (list[key]) g.setAttribute(name, new THREE.Float32BufferAttribute(list[key], size)); return g; };

    /** Everything on one playground in a single geometry, around its middle. */
    function* meshOf(place) {
      const parts = [], o = new THREE.Object3D(), y = ctx.heightAt(place.x, place.z), sunk = (x, z) => (place.laid ? -place.laid : ctx.sunkAt?.(x, z) ?? 0), h = (x, z) => ctx.heightAt(x, z) - sunk(x, z); // the grass is drawn lower than heightAt, what a yard has `laid` that many metres higher
      for (const t of place.things) {
        o.position.set(t.x - place.x, t.y - sunk(t.x, t.z) - y, t.z - place.z); o.rotation.y = t.rot; o.updateMatrix();
        parts.push(build(THREE, t.sort, t.paint, t.luck, t.soft).applyMatrix4(o.matrix));
        yield;
      }
      if (place.soft) parts.push(timbers(THREE, place.soft.edge.map(([x0, z0, x1, z1]) => [[x0 - place.x, h(x0, z0) - y, z0 - place.z], [x1 - place.x, h(x1, z1) - y, z1 - place.z]]), 0.12));
      if (place.edge.length) parts.push(timbers(THREE, place.edge.map(([x0, z0, x1, z1]) => [[x0 - place.x, h(x0, z0) - y, z0 - place.z], [x1 - place.x, h(x1, z1) - y, z1 - place.z]]), place.up));
      yield;
      const geometry = new THREE.BufferGeometry();
      if (parts.length) for (const name of ['position', 'normal', 'color', 'grain']) {
        const all = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].array.length, 0));
        let at = 0;
        for (const g of parts) { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
        geometry.setAttribute(name, new THREE.BufferAttribute(all, 3));
      }
      const mesh = parts.length ? new THREE.Mesh(geometry, material) : new THREE.Group();
      mesh.name = 'playground';
      mesh.position.set(place.x, y, place.z);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      if (place.soft && !place.ground) {
        yield;
        const flat = place.ground = new THREE.Mesh(softShape(THREE, place.soft, (x, z) => ctx.heightAt(x, z) - Math.max(sunk(x, z) - 0.04, 0), place.x, place.z, y), sand);
        flat.name = 'tree-beds'; // no grass there, see below
        flat.position.copy(mesh.position); flat.receiveShadow = true; flat.userData.noTile = true;
        ground.add(flat);
      }
      if (place.fence) {
        yield;
        const made = fenceShape(THREE, place.fence, h, place.x, place.z, y);
        for (const [list, look, name] of [[made.solid, bars, 'preschool-posts'], [made.mesh, wire, 'preschool-mesh']]) {
          const m = new THREE.Mesh(shape(list), look);
          m.name = name; m.castShadow = look === bars; m.receiveShadow = true;
          mesh.add(m); m.updateMatrixWorld();
          yield;
        }
      }
      if (place.floor && !place.ground) {
        yield;
        const flat = place.ground = new THREE.Mesh(place.floor(THREE, (x, z) => ctx.heightAt(x, z) - Math.max(sunk(x, z) - 0.03, 0), place.x, place.z, y), floors);
        flat.name = 'tree-beds'; // tells terrain-grass.js that no grass grows there
        flat.position.copy(mesh.position); flat.receiveShadow = true; flat.userData.noTile = true;
        ground.add(flat);
      }
      return mesh;
    }

    function drop(place) {
      scene.remove(place.mesh); place.mesh.traverse((o) => o.geometry?.dispose()); place.mesh = null;
      if (place.soft && place.ground) { ground.remove(place.ground); place.ground.geometry.dispose(); place.ground = null; }
    }

    let places = null, job = null, listed = 0, waited = 0, late = 0, making = null, next = [], last = { x: Infinity, z: 0 };
    ctx.onUpdate(() => {
      if (!places) { // after what the map puts there itself: trees, lamps, benches, bins, bike racks, parked cars, then boulders and stumps (not for ever: ?only=... may leave those out)
        const there = ctx.trees && ctx.lampHeads && (ctx.stats.parked || ++waited > 900) && (!ctx.deadwoodComing || ++late > 900);
        if (!job && (!there || !ctx.postsIndexed || listed < 2)) { listed = there ? listed + 1 : 0; return; } // posts.js sees the trees one frame later
        job ??= placePlay(ctx, landuse);
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        places = step.value;
        job = null;
        const items = places.flatMap((p) => p.things);
        ctx.posts.push({ kind: 'play', items, parts: ({ sort }) => SORTS[sort].bars });
        ctx.posts.push({ kind: 'fence', items: places.flatMap((p) => p.posts ?? []), shade: [], parts: ({ len }) => [[0, -len / 2, 0, len / 2, 0.04]] });
        ctx.stats.playgrounds = { places: places.length, things: items.length, soft: places.filter((p) => p.soft).length, fences: places.filter((p) => p.fence).length };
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
          if (p.mesh && d > 1.4 * reach) { drop(p); }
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
