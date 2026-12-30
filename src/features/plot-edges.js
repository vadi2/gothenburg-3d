// Picket fences and low granite walls round the plots of villas, walls of smooth blocks, iron railings, fences of steel mesh and of planks. Where: src/yards/plots.js and surveyed-edges.js, placed together with the hedges by
// yards.js, and the steps of stairs in gardens (garden-steps.js). It hands over its rows in ctx.plotEdges. One instanced mesh per kind holds what is near the camera.
import { onGrid } from '../core/height-field.js';
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { brickWall, farPicketFence, farRailing, farStoneWall, picketFence, plainWall, plankFence, railing, smoothWall, steelFence, stoneStep, stoneWall, terraceWall, PAINT, STEEL, TERRACE } from '../yards/plot-models.js';
import { plotLook } from '../yards/plot-look.js';
import { cornersOf } from '../yards/wall-corners.js';

const REACH = { standard: 120, cinematic: 260 }, ROOM = { standard: 1500, cinematic: 4800 }; // m; pieces of each kind at once, twice as many of the simple ones. Round Överåsgatan (1800, 800), where most walls stand, that is as far as 100 m in Standard
const STEP = 6, MAX_ABOVE = 60; // m
const REST = 7.5; // m: half of the longest row (14.4 m), and a little
const WALL = 0.51, TALL = 0.7; // m: how high stoneWall() is, and from where on a wall is a plain one
const CLOSE = { standard: 35, cinematic: 90 }; // m: further off simpler shapes will do
const RENDER = [[0.6, 0.59, 0.56], [0.33, 0.32, 0.3], [0.4, 0.38, 0.34], [0.25, 0.25, 0.24]]; // of plain walls. Linear.
const shapeOf = (r) => (r.planks ? 'planks' : r.rough === 'brick' ? 'brick' : r.tall > TALL && r.kind === 'wall' ? { terrace: 'terrace', stretched: 'wall' }[r.rough] ?? 'plain' : r.kind);
const scaleOf = { plain: 1, brick: 1, planks: 1, terrace: 1 / TERRACE }; // of a wall one metre high
const PALETTE = { plain: RENDER, brick: [[0.24, 0.146, 0.112]], railing: [[1, 1, 1]], fence: PAINT, steel: STEEL }; // of what is not of grey stone
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const pick = (list, luck) => list[Math.floor(luck * 0.999 * list.length)];

export default {
  name: 'plot-edges',
  order: 98.5,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, reach = REACH[ctx.quality] ?? REACH.standard, close = CLOSE[ctx.quality] ?? CLOSE.standard;
    const material = plotLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true })), meshes = {};
    for (const [kind, shape] of [['fence', picketFence], ['wall', stoneWall], ['blocks', smoothWall], ['railing', railing], ['plain', plainWall], ['brick', brickWall], ['far-fence', farPicketFence], ['far-railing', farRailing], ['far-wall', farStoneWall], ['steel', steelFence], ['step', stoneStep], ['far-steel', (T) => steelFence(T, true)], ['terrace', terraceWall], ['far-terrace', (T) => terraceWall(T, true)], ['planks', plankFence], ['far-planks', (T) => plankFence(T, true)]]) {
      const far = kind.startsWith('far-'), room = (far ? 2 : 1) * (ROOM[ctx.quality] ?? ROOM.standard);
      const mesh = meshes[kind] = new THREE.InstancedMesh(shape(THREE), material, room);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name: `plot-${kind}`, count: 0, visible: false, frustumCulled: false, castShadow: !far, receiveShadow: true });
      mesh.userData.noTile = true;
      scene.add(mesh);
    }
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    const m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    let grid = null; // of ctx.plotEdges, by their middles
    function piecesOf(r) {
      const dx = Math.sin(r.rot), dz = Math.cos(r.rot), shape = shapeOf(r), many = Math.max(1, Math.round(r.len / (shape === 'steel' ? 2 : 1))), l = r.len / many, list = [], T = ctx.terrain, high = (x, z) => (T?.drawnAt && !onGrid(T, x, z) ? T.drawnAt : ctx.heightAt)(x, z), ground = (x, z) => high(x, z) - (ctx.sunkAt?.(x, z) ?? 0); // beyond the height grid heightAt() is up to 0.9 m off the ground one sees
      const [atStart, atEnd] = cornersOf(r, grid.near(r.x, r.z, r.len / 2 + REST), shapeOf), bent = atStart + atEnd ? 0.004 * hash(r.x, r.z) : 0; // m: at a corner one top lies a little over the other
      for (let i = 0; i < many; i++) {
        // At a corner the piece reaches further, on the same slope.
        const before = i ? 0 : atStart, after = i < many - 1 ? 0 : atEnd, long = l + before + after, a = (i + 0.5) * l - r.len / 2 + (after - before) / 2, x = r.x + dx * a, z = r.z + dz * a;
        const y0 = ground(x - (dx * long) / 2, z - (dz * long) / 2), y1 = ground(x + (dx * long) / 2, z + (dz * long) / 2);
        const turn = r.kind === 'wall' && !r.planks && hash(x, z) < 0.5 ? -1 : 1, k = 0.9 + 0.2 * hash(z, x); // half the pieces of a wall stand the other way round
        // Where the ground sags between its ends, a piece goes down with it.
        m.makeBasis(X.set(dz * turn, 0, -dx * turn), Y.set(0, (r.tall ?? WALL) * (scaleOf[shape] ?? 1 / WALL), 0), Z.set(dx * long * turn, (y1 - y0) * turn, dz * long * turn)).setPosition(x, Math.min((y0 + y1) / 2, ground(x, z)) + (r.up ?? 0) + bent, z);
        list.push({ x, z, d: 0, place: Float32Array.from(m.elements), tint: r.planks || (PALETTE[shape] ? pick(PALETTE[shape], r.luck) : [0.7 * k, 0.695 * k, 0.685 * k]) });
      }
      return list;
    }

    let atX = Infinity, atZ = 0;
    ctx.onUpdate(() => {
      if (!ctx.plotEdges) return;
      if (!grid) { grid = new Grid(32); for (const r of ctx.plotEdges) grid.insert(r, r.x, r.z, r.x, r.z); }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const k in meshes) meshes[k].visible = false; atX = Infinity; return; }
      if (Math.hypot(x - atX, z - atZ) < STEP) return;
      atX = x; atZ = z;
      const near = Object.fromEntries(Object.keys(meshes).map((k) => [k, []]));
      for (const r of grid.near(x, z, reach + 5)) {
        const shape = shapeOf(r);
        for (const p of r.pieces ??= piecesOf(r)) if ((p.d = Math.hypot(p.x - x, p.z - z)) < reach) near[p.d < close || !meshes[`far-${shape}`] ? shape : `far-${shape}`].push(p);
      }
      for (const k in near) {
        const list = near[k], mesh = meshes[k], room = mesh.instanceMatrix.count;
        list.sort((a, b) => a.d - b.d); // near ones first: they hide the others
        if (list.length > room) list.length = room;
        list.forEach((p, i) => { mesh.instanceMatrix.array.set(p.place, 16 * i); mesh.instanceColor.array.set(p.tint, 3 * i); });
        mesh.count = list.length;
        mesh.visible = list.length > 0;
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
    });
  },
};
