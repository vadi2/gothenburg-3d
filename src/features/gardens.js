// Paths, letterboxes, tables, trampolines, flagpoles, sheds and greenhouses in the gardens of villas. Where: src/yards/gardens.js, worked out together with
// the hedges by yards.js, which hands them over in ctx.gardenThings. What they look like: src/yards/garden-models.js.
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { slabs, tracks, gate, letterbox, table, trampoline, flagpole, toolShed, shedTrim, greenhouse, panes, collars, dryer } from '../yards/garden-models.js';
import { PAINT } from '../yards/plot-models.js';

const STEP = 6, MAX_ABOVE = 160; // m
const GATE = [[-0.62, 0, -0.62, 0, 0.06], [0.62, 0, 0.62, 0, 0.06]]; // its posts; the leaf gives way
// shape, reach in m, most at once, colours (linear), and what the bike bumps into
const SORTS = {
  path: [slabs, 75, 700, [[0.36, 0.35, 0.33], [0.42, 0.4, 0.36], [0.3, 0.17, 0.12], [0.27, 0.265, 0.26]]],
  drive: [tracks, 90, 400, [[0.36, 0.35, 0.33], [0.42, 0.4, 0.36], [0.3, 0.17, 0.12], [0.27, 0.265, 0.26]]],
  gate: [(T) => gate(T, false), 90, 90, PAINT, GATE],
  ajar: [(T) => gate(T, true), 90, 60, PAINT, GATE],
  letterbox: [letterbox, 70, 60, [[0.7, 0.7, 0.68], [0.03, 0.035, 0.04], [0.25, 0.03, 0.02], [0.05, 0.12, 0.08], [0.45, 0.47, 0.48]], [[0, 0, 0, 0, 0.12]]],
  table: [table, 110, 50, [[0.33, 0.2, 0.11], [0.26, 0.23, 0.19], [0.75, 0.75, 0.72], [0.12, 0.08, 0.055]], [[-0.4, 0, 0.4, 0, 0.75]]],
  trampoline: [trampoline, 160, 30, [[0.03, 0.12, 0.42], [0.04, 0.24, 0.1], [0.03, 0.12, 0.42]], [[0, 0, 0, 0, 1.8]]],
  flagpole: [flagpole, 420, 40, [[1, 1, 1]], [[0, 0, 0, 0, 0.12]]],
  shed: [toolShed, 190, 50, [[0.24, 0.035, 0.025], [0.24, 0.035, 0.025], [0.24, 0.035, 0.025], [0.34, 0.31, 0.25], [0.12, 0.13, 0.13], [0.42, 0.36, 0.2]], [[-0.6, 0, 0.6, 0, 0.8]]],
  trim: [shedTrim, 190, 50, [[1, 1, 1]]],
  greenhouse: [greenhouse, 130, 20, [[1, 1, 1]], [[0, -0.5, 0, 0.5, 0.9]]],
  panes: [panes, 160, 20, [[1, 1, 1]]],
  collars: [collars, 90, 30, [[1, 1, 1]], [[-1.15, 0, 1.15, 0, 0.55]]],
  dryer: [dryer, 90, 30, [[1, 1, 1]], [[0, 0, 0, 0, 0.12]]],
};

export default {
  name: 'gardens',
  order: 98.6,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx, scale = ctx.quality === 'cinematic' ? 1.8 : 1;
    if (!terrain) return;
    const material = new THREE.MeshLambertMaterial({ vertexColors: true });
    const glass = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#cfe0e2', transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
    const ground = new THREE.Group();
    ground.renderOrder = 2.55; // after the parks, before the grass
    scene.add(ground);
    for (const m of [material, glass]) ctx.prepare(likeMesh(m));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    const groups = [], m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), nor = [0, 1, 0];
    function* prepare() {
      const { gate: gates } = ctx.gardenThings;
      Object.assign(ctx.gardenThings, { gate: gates.filter((g) => !g.ajar), ajar: gates.filter((g) => g.ajar), trim: ctx.gardenThings.shed, panes: ctx.gardenThings.greenhouse });
      for (const sort in SORTS) {
        const [shape, reach, most, paints, parts] = SORTS[sort], items = ctx.gardenThings[sort];
        if (!items.length) continue;
        const room = Math.min(items.length, Math.ceil(most * scale ** 2)), mesh = new THREE.InstancedMesh(shape(THREE), sort === 'panes' ? glass : material, room), grid = new Grid(32);
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
        for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
        const flat = sort === 'path' || sort === 'drive'; // the name tells terrain-grass.js that no grass grows there
        Object.assign(mesh, { name: flat ? 'tree-beds' : `garden-${sort}`, count: 0, visible: false, frustumCulled: false, castShadow: !flat && sort !== 'panes', receiveShadow: true });
        mesh.userData.noTile = true;
        (flat ? ground : scene).add(mesh);
        for (const it of items) grid.insert(it, it.x, it.z, it.x, it.z);
        groups.push({ mesh, grid, reach: reach * scale, flat, paints });
        if (parts) ctx.posts.push({ kind: `garden-${sort}`, items, parts });
        yield;
      }
      ctx.stats.gardens = Object.fromEntries(Object.entries(ctx.gardenThings).map(([k, v]) => [k, v.length]));
    }
    function placeOf(it, flat) {
      const s = Math.sin(it.rot), c = Math.cos(it.rot), y = ctx.heightAt(it.x, it.z), long = it.len ?? 1;
      let slope = () => 0;
      if (flat) { terrain.normalAt(it.x, it.z, nor, 0); slope = (a, b) => -(nor[0] * a + nor[2] * b) / nor[1]; }
      return Float32Array.from(m.makeBasis(X.set(c, slope(c, -s), -s), Y.set(0, 1, 0), Z.set(s * long, slope(s, c) * long, c * long)).setPosition(it.x, y + (flat ? 0.008 : it.up ?? 0), it.z).elements);
    }

    let job = null, ready = false, atX = Infinity, atZ = 0;
    ctx.onUpdate(() => {
      if (!ready) { if (ctx.gardenThings) { job ??= prepare(); ready = ctx.spare(() => job.next().done); } return; }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const g of groups) g.mesh.visible = false; atX = Infinity; return; }
      if (Math.hypot(x - atX, z - atZ) < STEP) return;
      atX = x; atZ = z;
      for (const { mesh, grid, reach, flat, paints } of groups) {
        const near = grid.near(x, z, reach).filter((it) => (it.d = Math.hypot(it.x - x, it.z - z)) < reach), room = mesh.instanceMatrix.count;
        if (near.length > room) near.sort((a, b) => a.d - b.d).length = room;
        near.forEach((it, i) => {
          mesh.instanceMatrix.array.set(it.place ??= placeOf(it, flat), 16 * i);
          mesh.instanceColor.array.set(paints[Math.floor(it.luck * 0.999 * paints.length)], 3 * i);
        });
        mesh.count = near.length;
        mesh.visible = near.length > 0;
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
    });
  },
};
