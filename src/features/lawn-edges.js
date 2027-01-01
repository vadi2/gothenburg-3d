// A low edge of granite where a lawn in the suburbs meets paving, so that it does not end like cut paper. Worked out for a square
// of ground when the camera first comes near; stones within reach are one instanced mesh.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { likeMesh } from '../core/warm-programs.js';
import { indexGreen } from './terrain-tree-beds.js';
import { model, box } from './street-models.js';
import { KERBED } from '../core/road-width.js';
import { nearKerb } from '../core/near-kerb.js';
import { streetY } from '../core/street-height.js';
import { SEEN_GROUND } from '../yards/seen-yards.js';

const LAWNS = new Set(['grass', 'garden', 'village_green', 'park', 'recreation_ground']);
const REACH = { standard: 85, cinematic: 170 }; // m
const ROOM = { standard: 1400, cinematic: 5000 }; // stones at once
const CELL = 32, STEP = 6;      // m; how far the camera may move before the nearest are chosen again
const MAX_ABOVE = 40;           // m above the ground at which they are too small to matter
const TOWN = 1500;              // m from Gustaf Adolfs torg: the squares and parks further in have edges of their own
const OTHERS = [[-500, 1400, 1000, 3000], [-4000, 2700, -1200, 4200]]; // Chalmers and Guldheden, Högsbo: laid out elsewhere. [x0, z0, x1, z1]
const STONE = 1;                // m long
const PAVED_WAYS = new Set([...KERBED, 'living_street']); // have kerbs from street-details.js
const PAVED = 2.4;              // m beside such a street

// Paths and paving read off the aerial photo lie on top of the map's lawns: no edge runs across them.
const LAID = new Grid(16);
for (const [, ring] of SEEN_GROUND) { const p = ring.flat(), xs = p.filter((_, i) => i % 2 === 0), zs = p.filter((_, i) => i % 2); LAID.insert(p, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); }
const laid = (x, z) => LAID.at(x, z).some((p) => pointInRing(x, z, p));

const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'lawn-edges',
  order: 99,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain?.pavedAt) return;
    const { landuse } = await ctx.load('landuse'), reach = REACH[ctx.quality] ?? REACH.standard, room = ROOM[ctx.quality] ?? ROOM.standard;
    const material = new THREE.MeshLambertMaterial({ vertexColors: true });
    // They reach 40 cm down: the paving beside a lawn is drawn that much lower in places.
    const mesh = new THREE.InstancedMesh(model(THREE, [[box(THREE, 0.11, 0.455, 0.985, 0, -0.1725, 0), '#ffffff']]), material, room);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
    for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
    Object.assign(mesh, { name: 'lawn-edges', count: 0, visible: false, frustumCulled: false, receiveShadow: true });
    mesh.userData.noTile = true;
    const ground = new THREE.Group();
    ground.renderOrder = 2.56; // after the parks, before the grass
    ground.add(mesh);
    scene.add(ground);
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.66 : 1));

    const sides = new Grid(CELL), known = new Map(); // the squares worked out, with their stones
    let onGreen = null;
    const indexing = (function* () {
      let n = 0;
      for (const a of landuse) {
        if (!LAWNS.has(a.c) || a.yard === 4 || a.yard === 24) continue; // scrub on a building site or in a railway yard, pipeline/building_sites.py and rail_yards.py
        for (const flat of a.r) {
          const p = flatToXZArray(flat);
          if (Math.hypot(p[0], p[1]) < TOWN - 200) continue;
          for (let i = 0; i < p.length; i += 2) {
            const k = (i + 2) % p.length;
            if (Math.hypot(p[k] - p[i], p[k + 1] - p[i + 1]) > 0.5) sides.insert([p[i], p[i + 1], p[k], p[k + 1]], Math.min(p[i], p[k]), Math.min(p[i + 1], p[k + 1]), Math.max(p[i], p[k]), Math.max(p[i + 1], p[k + 1]));
            if (++n % 1500 === 0) yield;
          }
        }
      }
      yield;
      onGreen = indexGreen(landuse);
    })();

    const paved = (x, z) => !onGreen(x, z) && !ctx.blockedAt(x, z) && terrain.pavedAt(x, z) > 0.6;
    /** May a stone lie here? Not across a path, on a street or in its pavement, and not along a wall. */
    const open = (x, z) => {
      if (ctx.blockedAt(x, z) || laid(x, z)) return false;
      const way = ctx.nearestRoad(x, z, 5), big = nearKerb(ctx, x, z, 16, (s) => PAVED_WAYS.has(s.cls));
      return !(way && way.dist < (way.seg.width || 2) / 2 - 0.15) && !(big && big.dist < big.seg.width / 2 + PAVED);
    };
    const m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
    /** The stones whose middle lies in square i, j. */
    function* stonesIn(i, j) {
      const list = [], x0 = i * CELL, z0 = j * CELL;
      if (Math.hypot(x0 + CELL / 2, z0 + CELL / 2) < TOWN || OTHERS.some(([a, b, c, d]) => x0 >= a && x0 < c && z0 >= b && z0 < d)) return list;
      for (const [ax, az, bx, bz] of sides.at(x0 + 1, z0 + 1)) {
        const L = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.round(L / STONE)), l = L / many, dx = (bx - ax) / L, dz = (bz - az) / L;
        for (let s = 0; s < many; s++) {
          const x = ax + dx * (s + 0.5) * l, z = az + dz * (s + 0.5) * l;
          if (x < x0 || x >= x0 + CELL || z < z0 || z >= z0 + CELL) continue;
          if (s % 8 === 7) yield;
          const one = onGreen(x - dz * 0.4, z + dx * 0.4), two = onGreen(x + dz * 0.4, z - dx * 0.4);
          if (one === two || !(one ? paved(x + dz * 0.5, z - dx * 0.5) : paved(x - dz * 0.5, z + dx * 0.5))) continue;
          if (![-0.5, 0, 0.5].every((f) => open(x + dx * l * f, z + dz * l * f))) continue;
          const y0 = streetY(ctx, x - (dx * l) / 2, z - (dz * l) / 2), y1 = streetY(ctx, x + (dx * l) / 2, z + (dz * l) / 2), luck = hash(Math.round(x * 10), Math.round(z * 10));
          m.makeBasis(X.set(dz, 0, -dx), Y.set(0, 1, 0), Z.set(dx * l, y1 - y0, dz * l)).setPosition(x, (y0 + y1) / 2 + 0.012 * luck, z);
          const k = 0.24 + 0.1 * hash(z, x), warm = 0.02 * luck;
          list.push({ x, z, place: Float32Array.from(m.elements), tint: [k + warm, k, k - warm] });
        }
        yield;
      }
      return list;
    }

    let job = null;
    const at = { x: Infinity, z: 0 }, queue = [];
    ctx.onUpdate(() => {
      if (!onGreen) { if (terrain.yards || ctx.lost('terrain-yards')) ctx.spare(() => indexing.next().done); return; }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { mesh.visible = false; at.x = Infinity; return; }
      if (!job && queue.length) { const [i, j] = queue.pop(), id = `${i},${j}`; if (!known.has(id)) job = { id, work: stonesIn(i, j) }; }
      if (job) {
        let step;
        if (ctx.spare(() => (step = job.work.next()).done)) { known.set(job.id, step.value); if (step.value.length) at.x = Infinity; job = null; }
      }
      if (Math.hypot(x - at.x, z - at.z) < STEP) return;
      at.x = x; at.z = z;
      const near = [], wanted = [];
      for (let j = Math.floor((z - reach) / CELL); j <= (z + reach) / CELL; j++) for (let i = Math.floor((x - reach) / CELL); i <= (x + reach) / CELL; i++) {
        const id = `${i},${j}`, stones = known.get(id);
        if (!stones) { wanted.push([i, j, Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z)]); continue; }
        for (const s of stones) if ((s.d = Math.hypot(s.x - x, s.z - z)) < reach) near.push(s);
      }
      queue.length = 0;
      queue.push(...wanted.sort((a, b) => b[2] - a[2]));
      if (near.length > room) near.sort((a, b) => a.d - b.d).length = room;
      near.forEach((s, i) => { mesh.instanceMatrix.array.set(s.place, 16 * i); mesh.instanceColor.array.set(s.tint, 3 * i); });
      mesh.count = near.length;
      mesh.visible = near.length > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      ctx.stats.lawnEdges = { stones: near.length, squares: known.size };
    });
  },
};
