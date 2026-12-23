// Picket fences and low granite walls round the plots of villas. Where: src/yards/plots.js, placed together with the hedges by
// yards.js, which hands over its rows in ctx.plotEdges. One instanced mesh per kind holds what is near the camera.
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { picketFence, stoneWall } from '../yards/plot-models.js';
import { plotLook } from '../yards/plot-look.js';

const REACH = { standard: 120, cinematic: 260 }, ROOM = { standard: 900, cinematic: 3000 }; // m; pieces of each kind at once
const STEP = 6, MAX_ABOVE = 60; // m
const PAINT = [[0.8, 0.8, 0.77], [0.8, 0.8, 0.77], [0.74, 0.73, 0.68], [0.24, 0.035, 0.025], [0.33, 0.31, 0.28], [0.1, 0.075, 0.055]]; // white, red, bare wood, tarred. Linear.
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'plot-edges',
  order: 98.5,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, reach = REACH[ctx.quality] ?? REACH.standard, room = ROOM[ctx.quality] ?? ROOM.standard;
    const material = plotLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true })), meshes = {};
    for (const [kind, shape] of [['fence', picketFence], ['wall', stoneWall]]) {
      const mesh = meshes[kind] = new THREE.InstancedMesh(shape(THREE), material, room);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name: `plot-${kind}`, count: 0, visible: false, frustumCulled: false, castShadow: true, receiveShadow: true });
      mesh.userData.noTile = true;
      scene.add(mesh);
    }
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    const m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    function piecesOf(r) {
      const dx = Math.sin(r.rot), dz = Math.cos(r.rot), many = Math.max(1, Math.round(r.len)), l = r.len / many, list = [];
      for (let i = 0; i < many; i++) {
        const a = (i + 0.5) * l - r.len / 2, x = r.x + dx * a, z = r.z + dz * a, y0 = ctx.heightAt(x - (dx * l) / 2, z - (dz * l) / 2), y1 = ctx.heightAt(x + (dx * l) / 2, z + (dz * l) / 2);
        const turn = r.kind === 'wall' && hash(x, z) < 0.5 ? -1 : 1, k = 0.9 + 0.2 * hash(z, x); // half the pieces of a wall stand the other way round
        m.makeBasis(X.set(dz * turn, 0, -dx * turn), Y.set(0, 1, 0), Z.set(dx * l * turn, (y1 - y0) * turn, dz * l * turn)).setPosition(x, (y0 + y1) / 2, z);
        list.push({ x, z, d: 0, place: Float32Array.from(m.elements), tint: r.kind === 'wall' ? [0.7 * k, 0.695 * k, 0.685 * k] : PAINT[Math.floor(r.luck * 0.999 * PAINT.length)] });
      }
      return list;
    }

    let grid = null, atX = Infinity, atZ = 0;
    ctx.onUpdate(() => {
      if (!ctx.plotEdges) return;
      if (!grid) { grid = new Grid(32); for (const r of ctx.plotEdges) grid.insert(r, r.x, r.z, r.x, r.z); }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const k in meshes) meshes[k].visible = false; atX = Infinity; return; }
      if (Math.hypot(x - atX, z - atZ) < STEP) return;
      atX = x; atZ = z;
      const near = { fence: [], wall: [] };
      for (const r of grid.near(x, z, reach + 5)) for (const p of r.pieces ??= piecesOf(r)) if ((p.d = Math.hypot(p.x - x, p.z - z)) < reach) near[r.kind].push(p);
      for (const k in near) {
        const list = near[k], mesh = meshes[k];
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
