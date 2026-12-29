// Paths, letterboxes, tables, trampolines, flagpoles, sheds and greenhouses in the gardens of villas, and the beds of the allotment gardens. Where:
// src/yards/gardens.js and allotments.js, worked out together with
// the hedges by yards.js, which hands them over in ctx.gardenThings. What they look like: src/yards/garden-models.js.
import { Grid } from '../core/spatial.js';
import { boardLook } from '../core/board-look.js';
import { likeMesh } from '../core/warm-programs.js';
import { waiting } from '../core/spare-time.js';
import { slabs, tracks, gate, letterbox, table, trampoline, flagpole, toolShed, shedTrim, greenhouse, panes, collars, dryer } from '../yards/garden-models.js';
import { leafMaterial, soil, greens, potatoes, beans, blooms, humps, AFAR, compost, barrel, border, roses, borderAfar } from '../yards/crop-models.js';
import { CROPS } from '../yards/allotments.js';
import { plotGround } from '../yards/plot-ground.js';
import { farByPlace } from '../yards/far.js';
import { PLOT_ROWS, placeFarAllotments } from '../yards/kortedala-allotments.js';
import { PLOT_ROWS as JARNBROTT_ROWS } from '../yards/jarnbrott-allotments.js';
import { PAINT } from '../yards/plot-models.js';

const AREA = 120, SEEN = 900; // m: the ground of the allotments is one mesh for each square of this size, shown from this far
const LEAVES = [...CROPS, 'border', 'roses']; // drawn with leaves of one face, and simpler from afar
const STEP = 6, MAX_ABOVE = 160; // m
const FAR_SOIL = 0.03; // m that the soil of plots beyond the city's terrain lies above the ground
const GATE = [[-0.62, 0, -0.62, 0, 0.06], [0.62, 0, 0.62, 0, 0.06]]; // its posts; the leaf gives way
const LUSH = [[1, 1, 1], [0.86, 0.9, 0.8], [1.08, 1.04, 0.9], [0.94, 1, 1]], CLOSE = 27; // m to which a bed has its single plants
const bed = (shape, r) => [shape, CLOSE, 45, LUSH, [[-1.2, 0, 1.2, 0, r]]], afar = (kind) => [(T) => humps(T, AFAR[kind]), 120, 150, LUSH, null, CLOSE];
// shape, reach in m, most at once, colours (linear), what the bike bumps into, and from how many m on it is drawn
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
  greenhouse: [greenhouse, 130, 24, [[1, 1, 1]], [[0, -0.5, 0, 0.5, 0.9]]],
  panes: [panes, 160, 24, [[1, 1, 1]]],
  collars: [collars, 90, 30, [[1, 1, 1]], [[-1.15, 0, 1.15, 0, 0.55]]],
  dryer: [dryer, 90, 30, [[1, 1, 1]], [[0, 0, 0, 0, 0.12]]],
  soil: [soil, 100, 400, [[1, 1, 1], [0.85, 0.85, 0.85], [1.15, 1.1, 1.05]]],
  greens: bed(greens, 0.4), potatoes: bed(potatoes, 0.4), beans: bed(beans, 0.45), blooms: bed(blooms, 0.4),
  greensAfar: afar('greens'), potatoesAfar: afar('potatoes'), beansAfar: afar('beans'), bloomsAfar: afar('blooms'),
  bedding: [(T) => soil(T, 1.6, 0.64), 80, 160, [[1, 1, 1], [0.85, 0.85, 0.85]]],
  border: [border, CLOSE, 45, LUSH], roses: [roses, CLOSE, 45, LUSH],
  borderAfar: [(T) => borderAfar(T, false), 120, 150, LUSH, null, CLOSE], rosesAfar: [(T) => borderAfar(T, true), 120, 110, LUSH, null, CLOSE],
  compost: [compost, 110, 60, [[0.33, 0.27, 0.2], [0.22, 0.2, 0.17], [0.4, 0.29, 0.18]], [[-0.3, 0, 0.3, 0, 0.4]]],
  barrel: [barrel, 100, 60, [[0.03, 0.09, 0.05], [0.025, 0.028, 0.03], [0.03, 0.1, 0.3], [0.05, 0.13, 0.08]], [[0, 0, 0, 0, 0.3]]],
};

export default {
  name: 'gardens',
  order: 98.6,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx, scale = ctx.quality === 'cinematic' ? 1.8 : 1;
    if (!terrain) return;
    const material = boardLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true }));
    const glass = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#cfe0e2', transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
    const leaves = leafMaterial(THREE);
    const ground = new THREE.Group();
    ground.renderOrder = 2.55; // after the parks, before the grass
    scene.add(ground);
    const earth = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 'soil'), areas = [];
    for (const m of [material, glass, leaves, earth]) ctx.prepare(likeMesh(m));
    ctx.sky?.onChange?.((sky) => { for (const m of [material, leaves, earth]) m.color.setScalar(sky.rain ? 0.72 : 1); });

    const groups = [], m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), nor = [0, 1, 0];
    function* prepare() {
      const { gate: gates } = ctx.gardenThings, gardens = ctx.outskirtsBuilding !== undefined ? [PLOT_ROWS, JARNBROTT_ROWS, ...farByPlace('PLOTS')].map((rows) => placeFarAllotments(ctx.gardenThings, rows)) : []; // each place a mesh of its own: it shows by its distance
      Object.assign(ctx.gardenThings, { gate: gates.filter((g) => !g.ajar), ajar: gates.filter((g) => g.ajar), trim: ctx.gardenThings.shed, panes: ctx.gardenThings.greenhouse, soil: [] });
      ctx.gardenThings.bedding = [...ctx.gardenThings.border, ...ctx.gardenThings.roses];
      const squares = new Map();
      for (const p of ctx.gardenThings.dug) { const k = `${Math.floor(p.x / AREA)},${Math.floor(p.z / AREA)}`; squares.get(k)?.push(p) ?? squares.set(k, [p]); }
      for (const plots of squares.values()) {
        const { x, z } = plots[0], y = ctx.heightAt(x, z), height = (a, b) => ctx.heightAt(a, b) - Math.max((ctx.sunkAt?.(a, b) ?? 0) - 0.03, 0);
        const mesh = new THREE.Mesh(yield* plotGround(THREE, plots, height, x, y, z), earth);
        mesh.position.set(x, y, z);
        Object.assign(mesh, { name: 'tree-beds', receiveShadow: true, visible: false });
        mesh.userData.noTile = true;
        ground.add(mesh); areas.push(mesh);
        yield;
      }
      for (const beyond of gardens) { // beyond the city's own terrain, once the hills there have come
        while (ctx.outskirtsBuilding) { waiting(); yield; }
        const { x, z } = beyond[0], high = terrain.drawnAt;
        if (high) {
          const y = high(x, z), mesh = new THREE.Mesh(yield* plotGround(THREE, beyond, (a, b) => high(a, b) + FAR_SOIL, x, y, z), earth);
          mesh.position.set(x, y, z);
          Object.assign(mesh, { name: 'tree-beds', receiveShadow: true, visible: false });
          mesh.userData.noTile = true;
          ground.add(mesh); areas.push(mesh);
        }
        yield;
      }
      for (const k of CROPS) ctx.gardenThings.soil.push(...ctx.gardenThings[k]);
      for (const k of LEAVES) { ctx.gardenThings[`${k}Afar`] = ctx.gardenThings[k]; }
      for (const sort in SORTS) {
        const [shape, reach, most, paints, parts, from = 0] = SORTS[sort], items = ctx.gardenThings[sort];
        if (!items.length) continue;
        const crop = LEAVES.includes(sort.replace('Afar', '')), flat = sort === 'path' || sort === 'drive' || sort === 'soil' || sort === 'bedding'; // the name tells terrain-grass.js that no grass grows there
        const room = Math.min(items.length, Math.ceil(most * scale ** 2)), mesh = new THREE.InstancedMesh(shape(THREE), sort === 'panes' ? glass : crop ? leaves : material, room), grid = new Grid(32);
        mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
        for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
        Object.assign(mesh, { name: flat ? 'tree-beds' : `garden-${sort}`, count: 0, visible: false, frustumCulled: false, castShadow: !flat && sort !== 'panes' && (!crop || sort === 'beans'), receiveShadow: true });
        mesh.userData.noTile = true;
        (flat ? ground : scene).add(mesh);
        for (const it of items) grid.insert(it, it.x, it.z, it.x, it.z);
        groups.push({ mesh, grid, reach: reach * scale, from: from * scale, tilt: flat || crop, paints });
        if (parts) ctx.posts.push({ kind: `garden-${sort}`, items, parts });
        yield;
      }
      ctx.stats.gardens = Object.fromEntries(Object.entries(ctx.gardenThings).map(([k, v]) => [k, v.length]));
    }
    /** The same beyond the city's own terrain, whose heights, slope and sunkAt end at its edge: on the ground as it is drawn there, what lies flat on the soil of its plot. */
    function placeFar(it, flat) {
      const s = Math.sin(it.rot), c = Math.cos(it.rot), high = terrain.drawnAt ?? ctx.heightAt, slope = (a, b) => (flat ? (high(it.x + a, it.z + b) - high(it.x - a, it.z - b)) / 2 : 0);
      return Float32Array.from(m.makeBasis(X.set(c, slope(c, -s), -s), Y.set(0, 1, 0), Z.set(s, slope(s, c), c)).setPosition(it.x, high(it.x, it.z) + (flat ? FAR_SOIL + 0.012 : 0), it.z).elements);
    }
    function placeOf(it, flat) { // flat: lies on the slope
      if (it.far) return placeFar(it, flat);
      const s = Math.sin(it.rot), c = Math.cos(it.rot), sunk = ctx.sunkAt?.(it.x, it.z) ?? 0, y = ctx.heightAt(it.x, it.z) - (flat ? Math.max(sunk - 0.03, 0) : sunk), long = it.len ?? 1;
      let slope = () => 0;
      if (flat) { terrain.normalAt(it.x, it.z, nor, 0); slope = (a, b) => -(nor[0] * a + nor[2] * b) / nor[1]; }
      return Float32Array.from(m.makeBasis(X.set(c, slope(c, -s), -s), Y.set(0, 1, 0), Z.set(s * long, slope(s, c) * long, c * long)).setPosition(it.x, y + (flat ? 0.008 : 0) + (it.up ?? 0), it.z).elements);
    }

    let job = null, ready = false, atX = Infinity, atZ = 0;
    ctx.onUpdate(() => {
      if (!ready) { if (ctx.gardenThings) { job ??= prepare(); ready = ctx.spare(() => job.next().done); if (ready) job = null; } return; }
      const { x, y, z } = camera.position;
      for (const a of areas) a.visible = Math.hypot(a.position.x - x, a.position.z - z) < SEEN;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const g of groups) g.mesh.visible = false; atX = Infinity; return; }
      if (Math.hypot(x - atX, z - atZ) < STEP) return;
      if (!ctx.turn()) return;
      atX = x; atZ = z;
      for (const { mesh, grid, reach, from, tilt, paints } of groups) {
        const near = grid.near(x, z, reach).filter((it) => (it.d = Math.hypot(it.x - x, it.z - z)) < reach && it.d >= from), room = mesh.instanceMatrix.count;
        if (near.length > room) near.sort((a, b) => a.d - b.d).length = room;
        near.forEach((it, i) => {
          mesh.instanceMatrix.array.set(it.place ??= placeOf(it, tilt), 16 * i);
          mesh.instanceColor.array.set(paints[Math.floor(it.luck * 0.999 * paints.length)], 3 * i);
        });
        mesh.count = near.length;
        mesh.visible = near.length > 0;
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
    });
  },
};
