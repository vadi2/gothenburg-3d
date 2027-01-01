// What lies and grows between the trees of the mapped woods: boulders the ice left behind, fallen trunks and stumps
// with moss on top, and ferns in groups; and the rough stones along the water at Röda Sten. All of it is invented, but always in the same places.
// The solid things are placed once, a little per frame, as the bike bumps into them (ctx.posts). Ferns are
// placed around the rider only. Each kind is one instanced mesh that holds what is near the camera.
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { withStrips } from '../core/beyond-edge.js';
import { pointInRing } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { LEAF_FLOORS } from '../yards/park-ground.js';
import { waiting } from '../core/spare-time.js';
import { likeMesh } from '../core/warm-programs.js';
import { groundNoise } from './terrain.js';
import { RODA_STEN } from './terrain-tall-grass.js';
import { TRUNK } from './posts.js';

// reach: m to which solid things and ferns are drawn; ferns: at most this many; fronds, steps: of one fern
const LEVELS = {
  standard: { reach: 90, fernReach: 42, ferns: 350, fronds: 8, steps: 8 },
  cinematic: { reach: 160, fernReach: 85, ferns: 1400, fronds: 11, steps: 11 },
};
const ROOM = 260;     // at most this many of each solid kind
const SPOT = 9;       // m; at most one solid thing in each square of this size
const BLOCK = 16;     // m, ferns are placed one square of this size at a time
const FERN_STEP = 1.25; // m between places for a fern
const STEP = 5;       // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 45; // m above the ground at which they are too small to matter
const CLEAR = 2.6;    // m from the middle of a path or street that stays free
const WIDE = [3, 5, 7, 9, 11, 13]; // m, widths of streets: from the edge of each at least a metre stays free as well
// share: of all squares; size: smallest and largest; parts: footprint for the bike, for size 1
const KINDS = {
  boulder: { share: 0.1, size: [0.35, 1.25], parts: ({ s }) => [[-0.25 * s, 0, 0.25 * s, 0, 0.62 * s]] },
  log: { share: 0.035, size: [0.7, 1.2], parts: ({ s }) => [[0, -2.7 * s, 0, 2.7 * s, 0.17 * s]] },
  stump: { share: 0.045, size: [0.7, 1.3], parts: ({ s }) => [[0, 0, 0, 0, 0.27 * s]] },
};

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'terrain-undergrowth',
  order: 96,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard;
    const wet = [];
    const make = (name, geometry, material, room, shadow) => {
      const mesh = new THREE.InstancedMesh(geometry, material, room);
      Object.assign(mesh, { name, count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: true });
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.userData.noTile = true;
      scene.add(mesh);
      return mesh;
    };
    const solid = solidMaterial(ctx, level.reach), leafy = fernMaterial(THREE, level.fernReach);
    wet.push(solid, leafy);
    for (const m of wet) ctx.prepare(likeMesh(m));
    const shapes = { boulder: boulder(THREE), log: log(THREE), stump: stump(THREE) };
    const meshes = Object.fromEntries(Object.keys(KINDS).map((k) => [k, make(k, shapes[k], solid, ROOM, true)]));
    const ferns = make('fern', fern(THREE, level), leafy, level.ferns, false);
    ctx.sky?.onChange?.((sky) => wet.forEach((m) => m.color.setScalar(sky.rain ? 0.72 : 1)));

    const swept = LEAF_FLOORS.map((ring) => ring.flat()); // leaves under a town's trees: no ferns
    const inStreet = (x, z, gap) => WIDE.some((w) => ctx.nearestRoad(x, z, w / 2 + 2 + gap, (s) => s.width >= w));
    const free = (x, z, gap) => terrain.woodAt(x, z) > 0.9 && !swept.some((ring) => pointInRing(x, z, ring)) && !terrain.rockAt(x, z) && !ctx.pitchAt?.(x, z) && !ctx.nearestRoad(x, z, CLEAR + gap) && !inStreet(x, z, gap) && !ctx.blockedAt(x, z);
    const post = (x, z) => ctx.postAt?.(x, z, 0.5); // lamps, benches, the trees beside the wood
    const garden = (x, z) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => ctx.blockedAt(x + 9 * Math.cos(k * 0.785), z + 9 * Math.sin(k * 0.785)));
    let job = null, placed = null, due = [], lost = false; // lost: it broke, or what it needs did
    ctx.deadwoodComing = true; // playgrounds.js waits, and yards.js for that one: no fence or hedge goes through a stump
    const giveUp = () => { lost = true; ctx.deadwoodComing = false; };
    terrain.woodsMapped.then(() => { if (!terrain.woodAt) giveUp(); });
    const blocks = new Map();
    const fernsIn = (bx, bz) => {
      const out = [], n = Math.round(BLOCK / FERN_STEP);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = bx * n + i, b = bz * n + j, x = (a + hash(a, b, 1)) * BLOCK / n, z = (b + hash(a, b, 2)) * BLOCK / n;
        const group = Math.sin(x * 0.19 + 2 * Math.sin(z * 0.11)) * Math.sin(z * 0.23 + 2 * Math.sin(x * 0.13)); // where it is damp
        if (hash(a, b, 3) < (group - 0.3) * 1.1 && free(x, z, -1)) out.push({ x, z, s: 0.55 + 0.6 * hash(a, b, 4), rot: 6.283 * hash(a, b, 5) });
      }
      return out;
    };

    const at = new THREE.Vector2(Infinity, 0), m = new THREE.Matrix4(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), pos = new THREE.Vector3(), size = new THREE.Vector3(), n = [0, 1, 0];
    const show = (mesh, near, room, lean) => {
      if (near.length > room) near.sort((a, b) => a[0] - b[0]).length = room;
      near.forEach(([, t], i) => {
        terrain.normalAt(t.x, t.z, n, 0);
        turn.setFromUnitVectors(Y, up.set(n[0] * lean, 1 + (n[1] - 1) * lean, n[2] * lean).normalize()).multiply(spin.setFromAxisAngle(Y, t.rot));
        mesh.setMatrixAt(i, m.compose(pos.set(t.x, t.y ?? ctx.heightAt(t.x, t.z) - (ctx.sunkAt?.(t.x, t.z) ?? 0) - 0.05, t.z), turn, size.setScalar(t.s)));
      });
      mesh.count = near.length;
      mesh.visible = near.length > 0;
      mesh.instanceMatrix.needsUpdate = true;
    };

    ctx.onUpdate((dt) => {
      if (!ctx.trees && !ctx.treesComing) giveUp();
      if (lost || !terrain.woodAt || !ctx.trees) return;
      if (!placed) {
        if (!job && ctx.furniture && !ctx.furniture.done) return;
        if (!job && ctx.postAt && ctx.streetDetails && (!ctx.streetDetails.done || ctx.wallsComing)) return; // the bins and the fences in the parks come with these
        if (!job && ctx.postAt && (ctx.carsComing || ctx.motorcyclesComing || !ctx.postsIndexed)) return; // the parked cars and motorcycles were there first, too; and posts.js knows them all
        job ??= place(ctx, free, garden, post);
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        if (!step.value) return giveUp(); // it has failed in an earlier turn
        job = null;
        placed = {};
        terrain.boulders = step.value.boulder;
        ctx.materials.near('rock', (x, z) => { for (const t of placed.boulder.near(x, z, level.reach)) if (Math.hypot(t.x - x, t.z - z) < level.reach) return true; return false; });
        for (const [kind, items] of Object.entries(step.value)) {
          placed[kind] = new Grid(32);
          for (const t of items) placed[kind].insert(t, t.x, t.z, t.x, t.z);
          // sky-contact.js lifts its shade towards the eye, onto the round side of a rock: terrain-tree-beds.js shades those.
          ctx.posts.push({ kind, items, parts: KINDS[kind].parts, ...(kind === 'boulder' && { shade: [] }) });
          ctx.stats[`${kind}s`] = items.length;
        }
        ctx.deadwoodComing = false;
        for (const t of shoreStones()) placed.boulder.insert(t, t.x, t.z, t.x, t.z);
        // For the bike the heap is one low wall, not two hundred stones.
        const [[x, z], [bx, bz], [cx, cz]] = RODA_STEN.line.slice(1), [px, pz] = RODA_STEN.pier, l = Math.hypot(bx - x, bz - z);
        const gx = (bx - x) / l * 2.6, gz = (bz - z) / l * 2.6, bars = [[x, z, px - gx, pz - gz], [px + gx, pz + gz, bx, bz], [bx, bz, cx, cz]]; // open where the pier begins
        ctx.posts.push({ kind: 'shore-stones', items: [{ x, z, rot: 0 }], parts: bars.map(([a, b, c, d]) => [a - x, b - z + 0.8, c - x, d - z + 0.8, 0.7]), shade: [] });
      }
      const { x, y, z } = camera.position, low = y - ctx.heightAt(x, z) < MAX_ABOVE;
      if (!low) { for (const k in meshes) meshes[k].visible = false; ferns.visible = false; at.x = Infinity; return; }
      if (due.length) { // one kind per frame, after the ferns
        const kind = due.pop(), close = [], far = level.reach + STEP;
        for (const t of placed[kind].near(x, z, far)) { const d = Math.hypot(t.x - x, t.z - z); if (d < far) close.push([d, t]); }
        return show(meshes[kind], close, ROOM, kind === 'stump' ? 0.3 : 1);
      }
      if (Math.hypot(x - at.x, z - at.y) < STEP) return;

      // New ground first: a few blocks per frame.
      const to = level.fernReach + STEP, near = [], end = performance.now() + (ctx.loading.active ? 50 : Math.max(1, dt * 60));
      for (let bz = Math.floor((z - to) / BLOCK); bz <= (z + to) / BLOCK; bz++) for (let bx = Math.floor((x - to) / BLOCK); bx <= (x + to) / BLOCK; bx++) {
        const key = `${bx},${bz}`;
        let list = blocks.get(key);
        if (!list) {
          if (performance.now() > end) { ctx.loading.more(); return; }
          blocks.set(key, list = fernsIn(bx, bz));
        }
        for (const t of list) { const d = Math.hypot(t.x - x, t.z - z); if (d < to) near.push([d, t]); }
      }
      if (blocks.size > 2000) blocks.clear();
      at.set(x, z);
      show(ferns, near, level.ferns, 0.6);
      due = Object.keys(meshes);
    });
  },
};

/** Chooses a place for every boulder, log and stump, not in the garden of a house; no dead wood in the pens of the animal park. Pauses after each row. */
function* place(ctx, free, garden, post) {
  const out = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]));
  const [x0, south, x1, north] = withStrips((yield* wait(ctx.load('meta'))).extent_m), z0 = -north, z1 = -south;
  const trees = new Grid(8);
  const fenced = (x, z) => ctx.penAt && [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([u, v]) => ctx.penAt(x + u, z + v)); // the fences step aside for paths, this far
  let count = 0;
  for (const t of ctx.trees.list) { if (ctx.terrain.woodAt(t.x, t.z) > 0) trees.insert(t, t.x, t.z, t.x, t.z); if (!(++count % 500)) yield; }
  for (let j = Math.floor(z0 / SPOT); j < z1 / SPOT; j++) {
    for (let i = Math.floor(x0 / SPOT); i < x1 / SPOT; i++) {
      let luck = hash(i, j, 11);
      for (const [kind, { share, size: [from, to] }] of Object.entries(KINDS)) {
        if ((luck -= share) > 0) continue;
        const x = (i + 0.15 + 0.7 * hash(i, j, 12)) * SPOT, z = (j + 0.15 + 0.7 * hash(i, j, 13)) * SPOT;
        const s = from + (to - from) * hash(i, j, 14) ** 2.2, rot = 6.283 * hash(i, j, 15), long = kind === 'log' ? 2.7 * s : 0;
        const ends = long ? [-1, -0.5, 0, 0.5, 1].map((k) => [x + Math.sin(rot) * long * k, z + Math.cos(rot) * long * k]) : [[x, z]];
        if (!garden(x, z) && ends.every(([a, b]) => (kind === 'boulder' || !fenced(a, b)) && free(a, b, 0.5) && !post(a, b) && ![...trees.near(a, b, 2)].some((t) => Math.hypot(t.x - a, t.z - b) < Math.max(0.5, TRUNK[t.sp] * t.s + 0.2) + s * 0.6)) && !(kind === 'boulder' && [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => post(x + a, z + b)))) out[kind].push({ x, z, s, rot });
        break;
      }
    }
    yield;
  }
  return out;
}
/** Rough stones heaped along the shore at Röda Sten, from below the water up to the gravel. */
function shoreStones() {
  const out = [], { line } = RODA_STEN;
  for (let i = 1; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l;
    // Rows: m towards the land, height, size.
    for (const [k, [off, y, size]] of [[-1.7, -1.75, 1.25], [-0.75, -0.95, 1.15], [0.2, -0.12, 0.95], [1.2, -0.05, 0.6]].entries()) for (let d = 0; d < l; d += size * 1.15) {
      const j = Math.round(d * 10) + 1000 * i, u = d + (hash(j, k, 21) - 0.5) * 0.5, v = off + (hash(j, k, 22) - 0.5) * 0.7;
      if (k === 3 && hash(j, k, 23) < 0.4) continue;
      if (k && Math.hypot(ax + dx * u - RODA_STEN.pier[0], az + dz * u - RODA_STEN.pier[1]) < 1.2 + size * 0.8) continue; // the pier begins here
      out.push({ x: ax + dx * u + dz * v, z: az + dz * u - dx * v, y: y + 0.25 * (hash(j, k, 24) - 0.5), s: size * (0.75 + 0.5 * hash(j, k, 25)), rot: 6.283 * hash(j, k, 26) });
    }
  }
  return out;
}
function* wait(promise) {
  let value;
  promise.then((v) => { value = v; });
  while (!value) { waiting(); yield; }
  return value;
}

// ---------- Models: plain geometry with a colour per corner ----------

const bump = (x, y, z) => Math.sin(x * 2.3 + 1.7 * Math.sin(y * 1.9 + 0.6)) * Math.sin(y * 2.7 + 1.3 * Math.sin(z * 2.1)) + Math.sin(z * 2.5 + 1.1 * Math.sin(x * 3.1 + 2));

function paint(THREE, g, fn) {
  const { position: p, normal: n } = g.attributes, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(fn(p.getX(i), p.getY(i), p.getZ(i), n?.getY(i)), 3 * i);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

/** What each corner is made of, and where it lies on that in metres: around the trunk and along it (only for bark). */
const ROCK = 0, BARK = 1, CUT = 2;
function made(THREE, g, of, around = 0, along = 0) {
  const { position: p, uv } = g.attributes, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) a.set([uv ? uv.getX(i) * around : 0, uv ? uv.getY(i) * along : 0, typeof of === 'function' ? of(i) : of], 3 * i);
  g.setAttribute('aMade', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}

/** About 1.6 x 1 x 1.3 m, a third of it in the ground, with a few flat broken sides. */
function boulder(THREE) {
  const raw = new THREE.IcosahedronGeometry(1, 3);
  raw.deleteAttribute('uv'); raw.deleteAttribute('normal');
  const g = mergeVertices(raw), p = g.attributes.position;
  const cuts = [[0.8, 0.25, 0.55, 0.72], [-0.6, 0.5, 0.62, 0.74], [-0.35, 0.3, -0.89, 0.7], [0.55, 0.75, -0.37, 0.76], [0.1, 0.99, 0.1, 0.8]];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + 0.09 * bump(v.x * 1.3, v.y * 1.3, v.z * 1.3));
    for (const [x, y, z, d] of cuts) { const over = v.x * x + v.y * y + v.z * z - d; if (over > 0) v.addScaledVector(new THREE.Vector3(x, y, z), -over * 0.85); }
    p.setXYZ(i, v.x * 0.95, v.y * 0.72 + 0.16, v.z * 0.8);
  }
  g.computeVertexNormals();
  made(THREE, g, ROCK);
  return paint(THREE, g, (x, y, z) => { const k = (0.85 + 0.12 * bump(x * 3, y * 3, z * 3)) * Math.min(1, 0.55 + Math.max(y, 0) * 1.6); return [0.29 * k, 0.28 * k, 0.262 * k]; });
}

/** A trunk of 5.4 m along z, a little bent, thinner at one end, with the stubs of a few branches. */
function log(THREE) {
  const wood = [0.3, 0.215, 0.125];
  const tube = (from, to, r0, r1, sides, rings, bend, open) => {
    const g = new THREE.CylinderGeometry(r1, r0, 1, sides, rings, open), p = g.attributes.position, v = new THREE.Vector3();
    const axis = new THREE.Vector3().subVectors(to, from), turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
    const cap = Array.from({ length: p.count }, (_, i) => Math.abs(g.attributes.normal.getY(i)) > 0.9);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const t = v.y + 0.5, knob = 1 + 0.07 * bump(v.x * 9, t * 11, v.z * 9);
      v.set(v.x * knob, 0, v.z * knob).applyQuaternion(turn).add(from).addScaledVector(axis, t);
      v.x += bend * Math.sin(t * 3.1);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    let i = 0;
    paint(THREE, g, (x, y, z) => { const c = cap[i++]; const k = 0.8 + 0.2 * bump(x * 7, y * 7, z * 3); return c ? wood : [0.125 * k, 0.098 * k, 0.074 * k]; });
    return made(THREE, g, (i) => (cap[i] ? CUT : BARK), 6.283 * r0, from.distanceTo(to));
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return mergeGeometries([tube(V(0, 0.16, -2.7), V(0, 0.13, 2.7), 0.2, 0.12, 10, 9, 0.16, false),
    tube(V(0.1, 0.2, 0.5), V(0.42, 0.62, 0.8), 0.05, 0.02, 5, 1, 0, false), tube(V(0.1, 0.2, 1.5), V(-0.3, 0.45, 1.85), 0.04, 0.016, 5, 1, 0, false),
    tube(V(0.12, 0.2, -0.6), V(0.0, 0.52, -0.42), 0.045, 0.03, 5, 1, 0, false)]);
}

/** A sawn stump, wider at its foot where the roots leave it. */
function stump(THREE) {
  const side = new THREE.CylinderGeometry(0.21, 0.3, 0.42, 14, 4, true), p = side.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), low = (0.21 - p.getY(i)) / 0.42;
    const k = 1 + 0.05 * Math.sin(a * 7) + low * low * (0.22 + 0.3 * Math.max(0, Math.sin(a * 4 + 1)));
    p.setXYZ(i, x * k, p.getY(i) + 0.19, z * k);
  }
  side.computeVertexNormals();
  paint(THREE, side, (x, y, z) => { const k = 0.8 + 0.25 * Math.sin(Math.atan2(z, x) * 14) ** 2; return [0.13 * k, 0.1 * k, 0.075 * k]; });
  const top = new THREE.RingGeometry(0, 0.212, 14, 4).rotateX(-Math.PI / 2).translate(0, 0.4, 0);
  paint(THREE, top, (x, y, z) => { const r = Math.hypot(x, z), k = 0.8 + 0.2 * Math.cos(r * 120); return r > 0.2 ? [0.12, 0.09, 0.06] : [0.3 * k, 0.22 * k, 0.135 * k]; });
  return mergeGeometries([made(THREE, side, BARK, 1.6, 0.42), made(THREE, top, CUT)]);
}

/** Fronds of about 0.8 m that arch outwards, each a stalk with leaflets that get shorter towards the tip. */
function fern(THREE, { fronds, steps }) {
  const pos = [], col = [], nor = [];
  for (let f = 0; f < fronds; f++) {
    const a = (f + 0.35 * hash(f, 1, 1)) / fronds * 6.283, long = 0.65 + 0.3 * hash(f, 2, 1), rise = 0.95 + 0.4 * hash(f, 3, 1);
    const ox = Math.cos(a), oz = Math.sin(a), sx = -oz, sz = ox;
    const at = (t) => { const r = long * (0.06 + 0.94 * t ** 1.15); return [ox * r, long * rise * (t * 0.98 - 0.62 * t * t * t), oz * r]; };
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.6) / (steps + 0.3), w = long * 0.3 * Math.sin(Math.min(1, t * 2.4 + 0.12) * 1.571) * (1 - t) ** 0.75, half = 0.47 / steps;
      const b0 = at(Math.max(0, t - half)), b1 = at(Math.min(1, t + half)), tip = at(Math.min(1, t + half * 1.4));
      for (const side of [-1, 1]) {
        const p = [tip[0] + sx * w * side, tip[1] - w * 0.22, tip[2] + sz * w * side];
        pos.push(...(side > 0 ? [...b0, ...b1, ...p] : [...b1, ...b0, ...p]));
        const k = 0.75 + 0.5 * t;
        for (const e of [0.6, 0.6, 1.1]) { col.push(0.18 * k * e, 0.25 * k * e, 0.075 * k * e); nor.push(ox * 0.35 + sx * side * 0.3, 0.85, oz * 0.35 + sz * side * 0.3); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}

// ---------- Materials ----------

/** Over the last fifth of their reach things sink into the ground. */
const shrink = `
  vec4 undergrowthAt = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  transformed *= 1.0 - smoothstep(undergrowthReach * 0.8, undergrowthReach, distance(undergrowthAt.xz, cameraPosition.xz));`;

/**
 * Rock, bark and wood, with moss where a side looks up. The drawn grain and the photo are laid on the thing itself, so they
 * turn with it: on rock from the side that each face looks at (blended where two sides meet), on bark around the trunk.
 */
export function solidMaterial(ctx, reach) {
  const { THREE } = ctx, m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const photo = ctx.materials.use(['rock', 'bark'], { pick: 'solid' });
  m.name = 'mossy';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms, { groundNoise: { value: groundNoise(THREE) }, undergrowthReach: { value: reach } });
    const varyings = 'varying vec3 vOwn, vFace, vMade; varying vec2 vShift; varying float vUp;';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 aMade; uniform float undergrowthReach; ${varyings}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        ${shrink}
        float size = length(instanceMatrix[1].xyz);
        vOwn = position * size; vFace = normal; vMade = vec3(aMade.xy * size, aMade.z);
        vShift = fract(instanceMatrix[3].xz * 0.37) * 3.0; // every one shows another part of the photo
        vUp = normalize(mat3(instanceMatrix) * normal).y;
        if (aMade.z == 0.0) vUp -= vMade.x; // yard-rocks.js: large ones are barer
        if (instanceMatrix[3].y < 0.12) vUp -= 1.2; // no moss down by the salt water
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${varyings} uniform sampler2D groundNoise;\n${photo.glsl}
        struct Side { vec3 grain; vec3 wide; Photo photo; vec3 normal; };
        /** One side of the thing: at, px, py in metres. */
        void lay(inout Side sum, float share, int i, vec2 at, vec2 px, vec2 py, float on, vec3 normal, vec3 seen) {
          if (share <= 0.0) return;
          float lod = 0.5 * log2(max(max(dot(px, px), dot(py, py)), 1e-12)) + ${Math.log2(0.8 * groundNoise(THREE).image.width).toFixed(3)};
          sum.wide += share * (textureLod(groundNoise, at * 0.17, lod - 2.24).rgb - 0.5);
          vec3 grain = on < 1.0 ? textureLod(groundNoise, at * 0.8, lod).rgb - 0.5 : vec3(0.0);
          if (on <= 0.0) { sum.grain += share * grain; sum.normal += share * normal; return; }
          Photo p = solidFixed(i, at, px, py);
          sum.grain += share * mix(grain, vec3(clamp(p.tint.g - 1.0, -0.4, 0.4) * 0.5), on); // the photo has its own
          sum.photo.tint += share * p.tint; sum.photo.occlusion += share * p.occlusion;
          sum.normal += share * photoBend(normal, seen, px, py, p.tilt * on);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Side all = Side(vec3(0.0), vec3(0.0), Photo(vec3(0.0), vec2(0.0), 0.0, 0.85), vec3(0.0));
        vec3 ownX = dFdx(vOwn), ownY = dFdy(vOwn), upright = normalize(vNormal);
        vec2 madeX = dFdx(vMade.xy), madeY = dFdy(vMade.xy);
        int made = int(vMade.z + 0.5);
        float photoHere = made == 2 ? 0.0 : photoOn * solidReady(made);
        if (made == 0) {
          vec3 share = pow(abs(normalize(vFace)), vec3(8.0)); share = max(share / (share.x + share.y + share.z) - 0.2, 0.0); share /= share.x + share.y + share.z;
          lay(all, share.y, 0, vOwn.xz + vShift, ownX.xz, ownY.xz, photoHere, upright, -vViewPosition);
          lay(all, share.x, 0, vOwn.zy + vShift, ownX.zy, ownY.zy, photoHere, upright, -vViewPosition);
          lay(all, share.z, 0, vOwn.xy + vShift, ownX.xy, ownY.xy, photoHere, upright, -vViewPosition);
        } else if (made == 1) lay(all, 1.0, 1, vMade.xy + vShift, madeX, madeY, photoHere, upright, -vViewPosition);
        else lay(all, 1.0, 1, vOwn.xz + vOwn.yy + vShift, ownX.xz + ownX.yy, ownY.xz + ownY.yy, 0.0, upright, -vViewPosition);
        if (photoHere <= 0.0) all.photo = PHOTO_NONE;
        vec3 grain = all.grain, patch3 = all.wide;
        if (made == 0) all.photo.tint = mix(all.photo.tint, vec3(dot(all.photo.tint, vec3(0.333))), 0.45); // the photo is bluer than the granite here
        diffuseColor.rgb *= mix(vec3(1.0 + grain.r * 0.9 + grain.g * 0.5), all.photo.tint, photoHere);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.3, 0.3, 0.26), smoothstep(0.16, 0.26, grain.g - patch3.g * 0.4) * 0.4); // lichen
        float moss = smoothstep(0.35, 0.75, vUp * (made == 2 ? 0.55 : 1.0) + patch3.g * 1.5 + grain.g * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.1, 0.13, 0.036) * (1.0 + grain.r * 1.4), moss * 0.9);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(all.normal, upright, moss * 0.6));')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, all.photo.occlusion, photoHere);');
  };
  return m;
}

/** Leaves let the light through: both sides are lit as if they look up. */
function fernMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.name = 'fern';
  m.onBeforeCompile = (s) => {
    s.uniforms.undergrowthReach = { value: reach };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float undergrowthReach;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      ${shrink}
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}
