// The graves of the cemeteries. Where: src/yards/graves.js. What they look like: src/yards/grave-models.js. Placed once, a little per frame.
// Close to the camera every kind of stone has its own shape, with writing, flowers and lanterns; further off all of them are one plain box.
import { Grid } from '../core/spatial.js';
import { baked } from '../core/baked.js';
import { likeMesh } from '../core/warm-programs.js';
import { placeGraves, stoneParts, hedgeParts } from '../yards/graves.js';
import { STONES, writing, frame, frameAfar, bed, flowers, lantern } from '../yards/grave-models.js';

// m: to where stones are boxes, are drawn at all (as one flat face), have their own shape, have small things on them; stones at once
const LEVELS = { standard: { reach: 150, afar: 330, fine: 38, small: 26, room: 6000 }, cinematic: { reach: 260, afar: 600, fine: 80, small: 50, room: 16000 } };
const STEP = 6, LEAP = 30, MAX_ABOVE = 160; // m
const MANY = 64; // graves per step
// Grey, dark and black granite, the red of Bohuslän, a pale grey. Linear.
const GRANITE = [[0.33, 0.325, 0.315], [0.27, 0.268, 0.265], [0.4, 0.39, 0.37], [0.085, 0.087, 0.092], [0.028, 0.029, 0.031], [0.2, 0.115, 0.095], [0.27, 0.195, 0.165], [0.47, 0.46, 0.44]];
// The gravel in a frame: reddish, grey, dark slate, nearly white, and green plants instead. Linear.
const INSIDE = [[0.36, 0.27, 0.21], [0.4, 0.31, 0.25], [0.34, 0.27, 0.22], [0.32, 0.29, 0.26], [0.29, 0.28, 0.27], [0.24, 0.24, 0.24], [0.12, 0.125, 0.135], [0.56, 0.52, 0.46], [0.13, 0.17, 0.06]];
const PETALS = [[0.75, 0.08, 0.06], [0.85, 0.82, 0.78], [0.8, 0.28, 0.42], [0.85, 0.55, 0.06], [0.3, 0.16, 0.55], [0.75, 0.05, 0.16]];

export default {
  name: 'cemeteries',
  order: 98.8,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx, level = LEVELS[ctx.quality] ?? LEVELS.standard;
    if (!terrain) return;
    const stone = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.5 }), plain = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const ink = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const lying = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    ctx.sky?.onChange?.((sky) => { for (const m of [stone, plain, lying]) m.color.setScalar(sky.rain ? 0.72 : 1); });
    for (const m of [stone, plain, ink, lying]) ctx.prepare(likeMesh(m));

    const meshes = {};
    const make = (name, geometry, material, room, shadow) => {
      const mesh = new THREE.InstancedMesh(geometry, material, room);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room).fill(1), 3);
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name: `grave-${name}`, count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: true });
      mesh.userData.noTile = true;
      scene.add(mesh);
      meshes[name] = mesh;
    };
    let grid = null, job = null, atX = Infinity, atZ = 0, farX = Infinity, farZ = 0;
    function build({ graves, hedges }) {
      const near = Math.ceil(level.fine ** 2 * 0.35);
      for (const kind in STONES) make(kind, STONES[kind].make(THREE), stone, near, true);
      const far = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0).toNonIndexed(), p = far.attributes.position.array, up = [];
      for (let i = 0; i < p.length; i += 9) if (p[i + 1] + p[i + 4] + p[i + 7] > 0) up.push(i); // no underside
      const pick = (a) => new THREE.Float32BufferAttribute(up.flatMap((i) => [...a.array.slice(i, i + 9)]), 3), g = new THREE.BufferGeometry();
      g.setAttribute('position', pick(far.attributes.position)); g.setAttribute('normal', pick(far.attributes.normal));
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(9 * up.length).fill(1), 3));
      make('far', g, stone, level.room, false);
      const face = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0).toNonIndexed();
      face.deleteAttribute('uv');
      face.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(18).fill(1), 3));
      face.attributes.normal.array.set(Array(6).fill([0, 0.5, 0.86]).flat());
      make('afar', face, plain, 4 * level.room, false);
      make('frame', frame(THREE), lying, near, false); make('frame-far', frameAfar(THREE), lying, level.room, false); make('frame-afar', frameAfar(THREE, true), lying, 4 * level.room, false);
      const small = Math.ceil(level.small ** 2 * 0.35);
      make('writing', writing(THREE), ink, small, false);
      make('bed', bed(THREE), plain, small, false); make('flowers', flowers(THREE), plain, small, false); make('lantern', lantern(THREE), plain, small, false);
      if (ctx.hedgeLook) make('hedge', ctx.hedgeLook.geometry, ctx.hedgeLook.material, ctx.quality === 'cinematic' ? 3000 : 900, true);
      grid = new Grid(48);
      for (const it of graves) grid.insert(it, it.x, it.z, it.x, it.z);
      for (const it of hedges) { it.hedge = true; grid.insert(it, it.x, it.z, it.x, it.z); }
      ctx.posts.push({ kind: 'grave', items: graves, shade: [], parts: stoneParts });
      if (ctx.hedgeLook) ctx.posts.push({ kind: 'planting', items: hedges, shade: [], parts: hedgeParts });
      ctx.stats.graves = { graves: graves.length, frames: graves.filter((g) => g.frame).length, hedges: hedges.length };
    }

    const m = new THREE.Matrix4(), q = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    /** Worked out when first seen: the places of the stone, near and far, and its colour. */
    function look(it) {
      const s = Math.sin(it.rot), c = Math.cos(it.rot), ground = (x, z) => (terrain.surfaceAt ?? ctx.heightAt)(x, z) - (ctx.sunkAt?.(x, z) ?? 0), h = (a) => ground(it.x + c * a, it.z - s * a);
      if (it.hedge) {
        const y0 = ground(it.x - (s * it.len) / 2, it.z - (c * it.len) / 2), y1 = ground(it.x + (s * it.len) / 2, it.z + (c * it.len) / 2);
        it.place = Float32Array.from(m.makeBasis(X.set(c * 0.42, 0, -s * 0.42), Y.set(0, 0.62, 0), Z.set(s * it.len, y1 - y0, c * it.len)).setPosition(it.x, (y0 + y1) / 2 - 0.03, it.z).elements);
        it.tint = [0.14 + 0.05 * it.luck, 0.255, 0.085];
        return;
      }
      const { size: [w, high, d] } = STONES[it.kind], k = it.big, tall = it.kind === 'low' ? 0.8 + 0.5 * it.luck : k, y = Math.min(h(-0.3), h(0.3), h(0)) - 0.015, pick = (it.luck * 7919) % 1;
      it.place = Float32Array.from(m.makeBasis(X.set(c * k, 0, -s * k), Y.set(0, tall, 0), Z.set(s * k, 0, c * k)).setPosition(it.x, y, it.z).elements);
      it.box = Float32Array.from(m.makeBasis(X.set(c * k * w, 0, -s * k * w), Y.set(0, tall * high, 0), Z.set(s * k * d, 0, c * k * d)).setPosition(it.x, y, it.z).elements);
      const g = GRANITE[Math.floor(pick * 0.999 * (it.kind === 'rough' ? 3 : GRANITE.length))], v = 0.88 + 0.24 * ((it.luck * 331) % 1);
      it.tint = g.map((a) => a * v);
      if (!it.frame) return;
      const [long, wide] = it.frame, at = (a, b) => ground(it.x + c * a + s * b, it.z - s * a + c * b), y0 = at(0, -it.back), y1 = at(0, long - it.back), across = at(wide / 2, long / 2 - it.back) - at(-wide / 2, long / 2 - it.back);
      it.framePlace = Float32Array.from(m.makeBasis(X.set(c * wide, across, -s * wide), Y.set(0, 1, 0), Z.set(s * long, y1 - y0, c * long)).setPosition(it.x - s * it.back, y0, it.z - c * it.back).elements);
      it.frameTint = INSIDE[Math.floor(((it.luck * 613) % 1) * INSIDE.length)].map((a) => a * v);
    }
    /** The small things of a grave: a list of [mesh, place, colour]. */
    function smallOf(it) {
      const [y, z, lean, wide] = STONES[it.kind].face, l = it.luck, list = [], base = m.fromArray(it.place).clone(), dark = it.tint[1] < 0.15;
      const put = (name, x, up, front, scale, tint, tilt = 0) => list.push([name, Float32Array.from(q.makeRotationX(tilt).scale(X.set(scale, scale, scale)).setPosition(x, up, front).premultiply(base).elements), tint]);
      put('writing', 0, y, z + 0.004, wide, dark ? [0.62, 0.5, 0.26] : it.tint.map((v) => v * 0.28), lean);
      if (it.kind === 'slab' || (l * 53) % 1 > 0.72) return list; // the grave of nobody's near ones: only grass
      const front = STONES[it.kind].size[2] / 2 + 0.32;
      put('bed', 0, 0.015, front, 1, [1, 1, 1]);
      if ((l * 97) % 1 < 0.75) put('flowers', 0, 0.015, front, 1, PETALS[Math.floor(((l * 211) % 1) * PETALS.length)]);
      if ((l * 149) % 1 < 0.22) put('lantern', 0.4, 0.015, front - 0.05, 1, [1, 1, 1]);
      return list;
    }

    ctx.onUpdate(() => {
      if (!grid) { // after the trees, the lamps and the benches
        if (!ctx.trees || !ctx.lampHeads || !(ctx.stats.yards || ctx.lost('yards')) || ctx.wallsComing || ctx.farWallsComing || ctx.outskirtsBuilding || (!job && !ctx.postsIndexed)) return;
        job ??= baked(ctx, 'graves', () => placeGraves(ctx));
        let step;
        if (ctx.spare(() => (step = job.next()).done)) { build(step.value.result); job = null; }
        return;
      }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const k in meshes) meshes[k].visible = false; atX = farX = Infinity; job = null; return; }
      if (!job && Math.hypot(x - atX, z - atZ) < STEP) return;
      job ??= lookAround(x, z);
      if (ctx.spare(() => job.next().done)) job = null;
    });

    /** Chooses what is drawn round x, z, a few graves at a time: near a large cemetery there are thousands. The last choice stays until all is done: the shadow rays of
     *  WebGPU (webgpu/scene/casters.js) read these lists at any time, so nothing is written before that. */
    function* lookAround(x, z) {
      const chosen = Object.fromEntries(Object.keys(meshes).map((k) => [k, []])), add = (name, ...looks) => { if (chosen[name].length < meshes[name].instanceMatrix.count) chosen[name].push(looks); };
      let n = 0;
      for (const it of grid.near(x, z, level.reach)) {
        if (!(++n % MANY)) yield;
        const d = Math.hypot(it.x - x, it.z - z);
        if (d > level.reach) continue;
        if (!it.place) look(it);
        if (it.hedge) { if (d < 125) add('hedge', it.place, it.tint); continue; }
        if (it.frame) add(d > level.fine ? 'frame-far' : 'frame', it.framePlace, it.frameTint);
        if (d > level.fine) { add('far', it.box, it.tint); continue; }
        add(it.kind, it.place, it.tint);
        if (d < level.small) for (const part of it.small ??= smallOf(it)) add(...part);
      }
      const leap = Math.hypot(x - farX, z - farZ) > LEAP;
      if (leap) {
        for (const it of grid.near(x, z, level.afar)) {
          if (!(++n % MANY)) yield;
          const d = Math.hypot(it.x - x, it.z - z);
          if (it.hedge || d < level.reach - LEAP || d > level.afar) continue;
          if (!it.place) look(it);
          add('afar', it.box, it.tint);
          if (it.frame) add('frame-afar', it.framePlace, it.frameTint);
        }
        farX = x; farZ = z;
      }
      for (const k in meshes) {
        if (k.endsWith('afar') && !leap) continue;
        const mesh = meshes[k];
        chosen[k].forEach(([place, tint], i) => { mesh.instanceMatrix.array.set(place, 16 * i); mesh.instanceColor.array.set(tint, 3 * i); });
        mesh.count = chosen[k].length;
        mesh.visible = mesh.count > 0;
        if (mesh.visible) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
      atX = x; atZ = z;
    }
  },
};
