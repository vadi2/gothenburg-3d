// The rims and the soil of the beds in paved yards. Where: src/yards/planters.js, worked out together with the hedges by yards.js, which
// draws their shrubs and hands them over in ctx.planters. Every piece is the same box, stretched: one draw call.
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { RIMS } from '../yards/planters.js';
import { BED, SUNK, bedLook } from '../yards/bed-look.js';

const REACH = { standard: 130, cinematic: 280 }, ROOM = { standard: 1200, cinematic: 4000 }; // m; pieces at once
const STEP = 6, MAX_ABOVE = 90; // m
const PIECE = { granite: 1, concrete: 1.6, timber: 2.4, steel: 9 }; // m long
const EARTH = [0.075, 0.055, 0.038];

export default {
  name: 'planters',
  order: 98.7,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, reach = REACH[ctx.quality] ?? REACH.standard, room = ROOM[ctx.quality] ?? ROOM.standard;
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), n = box.attributes.normal, shade = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) shade.fill(n.getY(i) > 0.5 ? 1 : box.attributes.position.getY(i) > 0.5 ? 0.92 : 0.62, 3 * i, 3 * i + 3); // dirt and shade at the foot
    box.setAttribute('color', new THREE.BufferAttribute(shade, 3));
    const material = bedLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true })), mesh = new THREE.InstancedMesh(box, material, room);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
    const bed = new THREE.InstancedBufferAttribute(new Float32Array(2 * room), 2); // what each piece is: see bed-look.js
    box.setAttribute('bed', bed);
    for (const a of [mesh.instanceMatrix, mesh.instanceColor, bed]) a.setUsage(THREE.DynamicDrawUsage);
    Object.assign(mesh, { name: 'planters', count: 0, visible: false, frustumCulled: false, castShadow: true, receiveShadow: true });
    mesh.userData.noTile = true;
    scene.add(mesh);
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    /** The pieces of one bed: 16 numbers for the place and 3 for the colour of each. */
    function piecesOf(p) {
      const { high, thick } = RIMS[p.kind], s = Math.sin(p.rot), c = Math.cos(p.rot), pieces = [], lean = p.lean ?? 0, foot = p.y - SUNK;
      const put = (u, v, w, l, top, tint, what = p.kind) => pieces.push({ bed: [BED[what], Math.abs(Math.sin((p.luck + pieces.length) * 57.3) * 291.3) % 1], place: [c * w, 0, -s * w, 0, 0, top - foot, 0, 0, s * l, lean * l, c * l, 0, p.x + c * u + s * v, foot + lean * v, p.z - s * u + c * v, 1], tint });
      const side = (length, at) => {
        const many = Math.max(1, Math.round(length / PIECE[p.kind])), l = length / many;
        for (let i = 0; i < many; i++) {
          const luck = Math.abs(Math.sin((p.luck + pieces.length) * 91.7) * 437.5) % 1, k = 0.88 + 0.24 * luck;
          at((i + 0.5) * l - length / 2, l - (many > 1 ? 0.012 : 0), p.y + high + (p.kind === 'granite' ? 0.012 * luck : 0), p.paint.map((v) => v * k));
        }
      };
      for (const o of [-1, 1]) {
        side(p.len, (v, l, top, tint) => put((o * (p.wide - thick)) / 2, v, thick, l, top, tint));
        side(p.wide - 2 * thick, (u, w, top, tint) => put(u, (o * (p.len - thick)) / 2, w, thick, top, tint));
      }
      put(0, 0, p.wide - 1.9 * thick, p.len - 1.9 * thick, p.y + high - 0.05, EARTH, 'soil');
      return pieces;
    }

    let grid = null, atX = Infinity, atZ = 0;
    ctx.onUpdate(() => {
      if (!ctx.planters) return;
      if (!grid) { grid = new Grid(32); for (const p of ctx.planters) grid.insert(p, p.x, p.z, p.x, p.z); }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { mesh.visible = false; atX = Infinity; return; }
      if (Math.hypot(x - atX, z - atZ) < STEP) return;
      if (!ctx.turn()) return;
      atX = x; atZ = z;
      const near = grid.near(x, z, reach).filter((p) => (p.d = Math.hypot(p.x - x, p.z - z)) < reach).sort((a, b) => a.d - b.d);
      let i = 0;
      for (const p of near) {
        p.pieces ??= piecesOf(p);
        if (i + p.pieces.length > room) break;
        for (const { place, tint, bed: what } of p.pieces) { bed.array.set(what, 2 * i); mesh.instanceMatrix.array.set(place, 16 * i); mesh.instanceColor.array.set(tint, 3 * i++); }
      }
      mesh.count = i;
      mesh.visible = i > 0;
      bed.needsUpdate = mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    });
  },
};
