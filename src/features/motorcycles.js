// Motorcycles, scooters and mopeds in the city's motorcycle bays: about three places in four taken, each bike leaning on its stand.
// Where: src/traffic/motorcycle-rows.js. What they look like: src/traffic/motorcycle-models.js. Around the camera they have all their parts, further
// away a simple shape; src/core/perf.js leaves out what is too small to see.
import { hash01 } from '../core/geo.js';
import { clearLens } from '../core/lens-fade.js';
import { likeMesh } from '../core/warm-programs.js';
import { bikeMaterials } from '../bike/materials.js';
import { surface } from '../bike/ground.js';
import { HALF, KINDS, motorcycle } from '../traffic/motorcycle-models.js';
import { ROWS } from '../traffic/motorcycle-rows.js';
import { barsOf, doorways } from './elbow-room.js';

const LEVELS = { standard: { fine: 30, reach: 260 }, cinematic: { fine: 80, reach: 500 } }; // m with all details, m to the furthest
const PATIENCE = 900; // frames to wait for the parked cars and the street furniture, which may have been left out
const STEP = 4;       // m the camera may move before the nearest are chosen again
const APART = 1.05;   // m from bike to bike
const TAKEN = 0.75;   // of the places
const SHARE = [0.4, 0.62, 0.92, 1]; // of KINDS, added up
const PAINTS = ['#101113', '#17181b', '#141518', '#1b1d20', '#2b2e33', '#3b3f45', '#7d1013', '#a31a16', '#12305e', '#1f4f7a', '#c9ccce', '#8e9296', '#d9d5c8', '#24402f', '#b8541a'];
const PASTELS = ['#d9d5c8', '#7fa7a0', '#a31a16', '#17181b', '#c9ccce', '#5a7f9e', '#d8c48a', '#2b2e33'];
const COVERS = ['#5d6265', '#3a3d41', '#7b8084', '#33475c'];
const LEAN = { roadster: 0.17, tourer: 0.13, scooter: 0, covered: 0.13 }; // to the left, on the side stand; a scooter has a centre stand
const FOOTPRINT = [[0, HALF.wide - HALF.long, 0, HALF.long - HALF.wide, HALF.wide]];

/** Everybody who could stand there: { x, z, rot, lean, kind, paint }. */
function parked() {
  const out = [];
  ROWS.forEach(([x, z, dir, n], row) => {
    const a = (dir * Math.PI) / 180, ux = Math.cos(a), uz = Math.sin(a), way = hash01(`way ${row}`) < 0.5 ? 0 : Math.PI;
    for (let i = 0; i < n; i++) {
      const luck = (what) => hash01(`motorcycle ${row}:${i} ${what}`);
      if (luck('here') > TAKEN) continue;
      const kind = KINDS[SHARE.findIndex((s) => luck('kind') < s)], paints = kind === 'covered' ? COVERS : kind === 'scooter' ? PASTELS : PAINTS;
      const along = (i - (n - 1) / 2) * APART + (luck('along') - 0.5) * 0.16, out1 = (luck('out') - 0.5) * 0.3;
      out.push({
        x: x + ux * along - uz * out1, z: z + uz * along + ux * out1, kind, paint: paints[Math.floor(luck('paint') * paints.length)],
        rot: -a + way + (luck('turned') < 0.18 ? Math.PI : 0) + (luck('skew') - 0.5) * 0.16, lean: LEAN[kind] * (0.85 + 0.3 * luck('lean')),
      });
    }
  });
  return out;
}

export default {
  name: 'motorcycles',
  order: 98, // after all that stands in the street
  init(ctx) {
    const { THREE, scene, camera } = ctx;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard, simple = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'motorcycle' });
    ctx.prepare(likeMesh(simple));
    const o = new THREE.Object3D();
    o.rotation.order = 'YXZ';
    let shown = [], bikes = [], groups = null, job = null, quiet = 0, waited = 0, wait = 0;
    const at = new THREE.Vector3(Infinity, 0, 0);
    ctx.waitFor('motorcycles', () => !groups);

    function mesh(geometry, material, room, tinted) {
      const m = new THREE.InstancedMesh(geometry, material, room);
      if (tinted) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3).setUsage(THREE.DynamicDrawUsage);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      Object.assign(m, { name: 'motorcycles', count: 0, visible: false, frustumCulled: false, castShadow: true, receiveShadow: true });
      return m;
    }

    function* build() {
      const inDoorway = yield* doorways(ctx);
      bikes = parked().filter((b) => { // not in what stands there already: a car, a lamp, a tree, a bench
        const [bar] = barsOf(b, FOOTPRINT);
        if (inDoorway(bar)) return false;
        for (let t = 0; t <= 4; t++) {
          const x = bar[0] + ((bar[2] - bar[0]) * t) / 4, z = bar[1] + ((bar[3] - bar[1]) * t) / 4;
          if (ctx.blockedAt(x, z) || ctx.postAt?.(x, z, HALF.wide + 0.05)) return false;
        }
        return true;
      });
      yield;
      const color = new THREE.Color(), materials = bikeMaterials(ctx.quality, ctx.materials), made = [];
      for (const m of new Set(Object.values(materials))) clearLens(m, { gone: 0.8, half: [HALF.wide, HALF.long] }); // the chase camera goes through what is in ctx.posts
      ctx.sky?.reflect?.(Object.values(materials));
      for (const kind of KINDS) {
        const own = bikes.filter((b) => b.kind === kind);
        if (!own.length) continue;
        for (const b of own) b.tint = color.set(b.paint).toArray();
        const { paint, rest } = motorcycle(kind, true);
        const near = [mesh(...paint.build(materials), own.length, true), mesh(...rest.build(materials), own.length, false)];
        yield;
        const low = motorcycle(kind, false);
        const all = Object.fromEntries(Object.keys(materials).map((name) => [name, simple]));
        const far = [low.paint, low.rest].map((k, i) => mesh(k.build(all)[0], simple, own.length, i === 0));
        made.push({ own, near, far });
        for (const m of [...near, ...far]) { ctx.prepare(m, true); scene.add(m); }
        yield;
      }
      ctx.posts.push({ kind: 'motorcycle', items: bikes, parts: FOOTPRINT });
      ctx.motorcycles = bikes; // for tests/closed-streets.mjs
      ctx.stats.motorcycles = bikes.length;
      return made;
    }

    /** Where it stands: 16 numbers. Once more when the pavement is laid, as the rider comes near. */
    function place(b) {
      const firm = !!ctx.floor?.knows(b.x, b.z);
      if (b.place && (b.firm || !firm)) return;
      const s = Math.sin(b.rot), c = Math.cos(b.rot), ground = (d) => { const x = b.x + s * d, z = b.z + c * d, y = ctx.heightAt(x, z); return y + surface(ctx, x, y, z); };
      const front = ground(0.7), back = ground(-0.7);
      o.position.set(b.x, (front + back) / 2 - 0.004, b.z);
      o.rotation.set(-Math.atan((front - back) / 1.4), b.rot, -b.lean);
      o.updateMatrix();
      b.place = Float32Array.from(o.matrix.elements);
      b.firm = firm;
    }
    function fill(m, list) {
      list.forEach((b, i) => { m.instanceMatrix.array.set(b.place, 16 * i); m.instanceColor?.array.set(b.tint, 3 * i); });
      m.count = list.length;
      m.visible = list.length > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    ctx.onUpdate((dt) => {
      if (!groups) {
        if (!job) { // after the parked cars and the street furniture; posts.js sees new things a frame later
          // The trees come with a download of their own, so however long that takes: 900 frames are over in 9 s while the city loads.
          const there = !ctx.treesComing && (((ctx.stats.parked || !ctx.traffic) && (ctx.stats.streetProps || !ctx.streetDetails)) || ++waited > PATIENCE);
          quiet = there && ctx.postsIndexed !== false ? quiet + 1 : 0;
          if (quiet < 3) return;
          job = build();
        }
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        groups = step.value ?? []; // nothing, if it failed
      }
      const p = camera.position;
      if (p.distanceToSquared(at) < STEP * STEP) {
        if ((wait -= dt) > 0) return;
        wait = 0.25;
        if (!shown.some((b) => !b.firm && ctx.floor?.knows(b.x, b.z))) return; // the pavement under one of them has been laid
      }
      shown = [];
      at.copy(p);
      for (const { own, near, far } of groups) {
        const close = [], away = [];
        for (const b of own) {
          const d = Math.hypot(b.x - p.x, p.y - ctx.heightAt(b.x, b.z), b.z - p.z);
          if (d > level.reach) continue;
          place(b);
          shown.push(b);
          (d < level.fine ? close : away).push(b);
        }
        for (const m of near) fill(m, close);
        for (const m of far) fill(m, away);
      }
    });
  },
};
