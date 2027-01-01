// Outside the doors of the post-war blocks in the suburbs: bicycles in their stands, benches, bins, frames for beating carpets, bin sheds,
// tables, barbecues and pergolas.
// Where: src/yards/doors.js. What they look like: src/yards/door-models.js. Each kind is one instanced mesh that holds what is near.
import { Grid } from '../core/spatial.js';
import { clearLens } from '../core/lens-fade.js';
import { boardLook } from '../core/board-look.js';
import { likeMesh } from '../core/warm-programs.js';
import { bikeGeo } from './street-details.js';
import { bikeFine, lowBikeFine } from './street-models-fine.js';
import { placeDoorThings } from '../yards/doors.js';
import { KVILLERED_PERGOLAS } from '../yards/kvillered-courts.js';
import { PARK_PICNICS, PARK_PERGOLAS, PARK_SETTINGS } from '../yards/park-tables.js';
import { stand, bench, bin, carpets, shed, slab, picnic, setting, grill, pergola, SHEDS } from '../yards/door-models.js';

const LEVELS = { standard: { fine: 24, scale: 1 }, cinematic: { fine: 70, scale: 1.8 } }; // m with all details, and how much further everything is seen
const STEP = 6;         // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 160;  // m above the ground at which they are too small to matter
// reach in m, and how many at once at most.
const SORTS = { stand: [90, 60], bench: [110, 60], bin: [100, 60], carpets: [130, 24], shed: [260, 24], slab: [90, 400], bike: [110, 160], picnic: [130, 24], setting: [110, 12], grill: [80, 20], pergola: [220, 24] };
const WOOD = ['#ffffff', '#c9d0d4', '#a08a78', '#d9d6c4', '#8f9296']; // new, weathered grey, stained brown; times the colour of the timber
const SOAKED = { slab: 0.56, picnic: 0.66, pergola: 0.66 }; // how much of their colour is left in rain
const SHED = [[-1.95, -1.35, 1.95, -1.35, 0.08], [-1.95, 1.35, 1.95, 1.35, 0.08], [-1.95, -1.35, -1.95, 1.35, 0.08], [1.95, -1.35, 1.95, 1.35, 0.08], [0, -0.7, 0, 0.7, 0.7], [-1.2, 0, 1.2, 0, 0.9]];
const BARS = {
  stand: ({ free }) => [[-1, 0.1, 1, 0.1, 0.04], ...free.map((u) => [u, 0.15, u, 0.5, 0.06])], bench: [[-0.7, 0.05, 0.7, 0.05, 0.25]], bin: [[0, 0, 0, 0, 0.17]],
  carpets: [[-1.25, -0.42, -1.25, 0.42, 0.04], [1.25, -0.42, 1.25, 0.42, 0.04], [-1.25, 0, 1.25, 0, 0.42]], shed: SHED, bike: [[0, -0.7, 0, 0.7, 0.08]],
  picnic: [[-0.8, -0.65, 0.8, -0.65, 0.14], [-0.8, 0.65, 0.8, 0.65, 0.14], [-0.6, 0, 0.6, 0, 0.36]], setting: [[0, 0, 0, 0, 0.8]], grill: [[0, 0, 0, 0, 0.36]],
  pergola: [[-1.5, -1.2, 1.5, -1.2, 0.06], [-1.5, 1.2, -1.5, 1.2, 0.07], [1.5, 1.2, 1.5, 1.2, 0.07]],
};

export default {
  name: 'doorsteps',
  order: 97.5, // yards.js waits for these
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain || !ctx.buildings) return;
    const cinematic = ctx.quality === 'cinematic', level = LEVELS[ctx.quality] ?? LEVELS.standard;
    const material = boardLook(ctx, clearLens(cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.08 }) : new THREE.MeshLambertMaterial({ vertexColors: true })));
    if (cinematic) ctx.sky?.reflect?.(material);
    const ground = new THREE.Group();
    ground.renderOrder = 2.55; // after the parks, before the grass
    scene.add(ground);
    const make = (geometry, room, { color = false, name = 'doorstep', shadow = true, parent = scene } = {}) => {
      const mesh = new THREE.InstancedMesh(geometry, material, room);
      if (color) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3).setUsage(THREE.DynamicDrawUsage);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name, count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: true });
      mesh.userData.noTile = true;
      parent.add(mesh);
      return mesh;
    };
    ctx.prepare(likeMesh(material));

    const all = new THREE.Object3D(), up = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), nor = [0, 1, 0];
    const groups = []; // { items: Grid, reach, near, far, room }, near and far being meshes
    function kind(sort, items, near, far, options) {
      if (!items.length) return;
      const [reach, most] = SORTS[sort], room = Math.min(items.length, Math.ceil(most * level.scale ** 2)), grid = new Grid(32);
      for (const it of items) grid.insert(it, it.x, it.z, it.x, it.z);
      groups.push({ sort, grid, reach: reach * level.scale, near: near && make(near, room, options), far: make(far, room, options) });
    }
    /** 16 numbers for where it stands, worked out when first seen. Slabs lie in the slope; the rest stands upright. */
    function placeOf(sort, it) {
      const y = ctx.heightAt(it.x, it.z) - Math.max((ctx.sunkAt?.(it.x, it.z) ?? 0) - 0.03, 0); // on its slabs
      if (sort === 'slab') {
        terrain.normalAt(it.x, it.z, nor, 0);
        const s = Math.sin(it.rot), c = Math.cos(it.rot), slope = (a, b) => -(nor[0] * a + nor[2] * b) / nor[1];
        return Float32Array.from(up.makeBasis(X.set(c, slope(c, -s), -s), Y.set(0, 1, 0), Z.set(s, slope(s, c), c)).setPosition(it.x, y + 0.012, it.z).elements);
      }
      all.position.set(it.x, y + (it.up ?? (sort === 'bike' || sort === 'stand' ? 0.03 : 0)), it.z); // up: on a floor that is laid over a path
      all.rotation.set(0, it.rot, it.lean || 0);
      all.scale.setScalar(it.size || 1);
      all.updateMatrix();
      return Float32Array.from(all.matrix.elements);
    }
    function fill(mesh, list, dim) {
      if (!mesh) return;
      list.length = Math.min(list.length, mesh.instanceMatrix.count);
      list.forEach((it, i) => { mesh.instanceMatrix.array.set(it.place, 16 * i); if (mesh.instanceColor) for (let k = 0; k < 3; k++) mesh.instanceColor.array[3 * i + k] = it.tint[k] * dim; });
      mesh.count = list.length;
      mesh.visible = list.length > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    let job = null, listed = 0, ready = false, high = false, wet = !!ctx.sky?.rain;
    const at = { x: Infinity, z: 0 };
    ctx.sky?.onChange((sky) => { if (wet !== !!sky.rain) { wet = !!sky.rain; at.x = Infinity; } });
    function* prepare() {
      const things = yield* placeDoorThings(ctx), c = new THREE.Color();
      things.pergola.push(...KVILLERED_PERGOLAS.map((p, i) => ({ ...p, wood: (Math.floor(i / 4) * 0.4 + 0.1) % 1 })), ...PARK_PERGOLAS);
      things.picnic.push(...PARK_PICNICS);
      things.setting = PARK_SETTINGS;
      for (const b of things.bike) { b.tint = c.set(b.paint).toArray(); }
      for (const b of [...things.picnic, ...things.pergola]) b.tint = c.set(b.paint ?? WOOD[Math.floor(b.wood * 0.999 * WOOD.length)]).toArray();
      for (const b of things.slab) { const k = 0.94 + 0.1 * b.luck; b.tint = [k, k, 0.99 * k]; }
      yield;
      for (const [sort, shape] of [['stand', stand], ['bench', bench], ['bin', bin], ['carpets', carpets], ['picnic', picnic], ['setting', setting], ['grill', grill], ['pergola', pergola]]) { kind(sort, things[sort], shape(THREE, true), shape(THREE, false), { color: sort === 'picnic' || sort === 'pergola' }); yield; }
      for (const [i, paint] of SHEDS.entries()) { kind('shed', things.shed.filter((s) => Math.floor(s.luck * 0.999 * SHEDS.length) === i), shed(THREE, true, paint), shed(THREE, false, paint)); yield; }
      kind('slab', things.slab, null, slab(THREE), { color: true, name: 'tree-beds', shadow: false, parent: ground }); // the name tells terrain-grass.js that no grass grows there
      yield;
      kind('bike', things.bike.filter((b) => !b.low), bikeFine(THREE), bikeGeo(THREE), { color: true });
      yield;
      kind('bike', things.bike.filter((b) => b.low), lowBikeFine(THREE), bikeGeo(THREE), { color: true });
      for (const sort in BARS) if (things[sort].length) ctx.posts.push({ kind: sort === 'bike' ? 'bike' : `door-${sort}`, items: things[sort], parts: BARS[sort] });
      ctx.sitting = things.pad; // yards.js puts shrubs round them
      ctx.stats.doorThings = Object.fromEntries(Object.entries(things).map(([k, l]) => [k, l.length]));
    }
    ctx.onUpdate(() => {
      if (!ready) { // after what the map puts there itself (streetProps, which come after the shops), the parked cars, the bike racks, the playgrounds, and the hedges and walls of the parks
        if (!job) {
          listed = ctx.trees && ctx.lampHeads && terrain.yards && ctx.buildings.entrances && (ctx.stats.parked || ctx.carsComing === false || ctx.lost('traffic')) && (ctx.stats.streetProps || ctx.streetDetails?.failed || ctx.lost('street-details')) && (ctx.stats.playgrounds || ctx.lost('playgrounds')) && !ctx.hedgesComing && !ctx.wallsComing ? listed + 1 : 0;
          if (listed < 3 || !ctx.postsIndexed) return; // posts.js sees new things one frame later
        }
        job ??= prepare();
        if (!ctx.spare(() => job.next().done)) return;
        job = null;
        ready = true;
      }
      const { x, y, z } = camera.position, above = y - ctx.heightAt(x, z) > MAX_ABOVE;
      if (above) { if (!high) for (const g of groups) for (const m of [g.near, g.far]) if (m) m.visible = false; high = true; at.x = Infinity; return; }
      high = false;
      if (Math.hypot(x - at.x, z - at.z) < STEP) return;
      at.x = x; at.z = z;
      for (const g of groups) {
        const near = [], far = [];
        for (const it of g.grid.near(x, z, g.reach)) {
          it.d = Math.hypot(it.x - x, it.z - z);
          if (it.d > g.reach) continue;
          it.place ??= placeOf(g.sort, it);
          (g.near && it.d < level.fine ? near : far).push(it);
        }
        far.sort((a, b) => a.d - b.d);
        const dim = wet ? SOAKED[g.sort] ?? 1 : 1;
        fill(g.near, near, dim); fill(g.far, far, dim);
      }
    });
  },
};
