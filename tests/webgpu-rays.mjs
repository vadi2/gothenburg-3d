// The rays of the WebGPU renderer (src/webgpu/rays/) without a graphics card: createRays on a device that only keeps bytes, and the walk of rays.wgsl in JavaScript
// (pick.js) over those bytes, against trying every triangle. What the shader itself makes of them is checked in the workbench.
// Usage: node tests/webgpu-rays.mjs
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({ // `?raw`, as Vite reads it
  resolve: (name, context, next) => (name.endsWith('?raw') ? { url: new URL(name, context.parentURL).href, shortCircuit: true } : next(name, context)),
  load: (url, context, next) => (url.endsWith('?raw') ? { format: 'module', source: `export default ${JSON.stringify(readFileSync(new URL(url.slice(0, -4)), 'utf8'))}`, shortCircuit: true } : next(url, context)),
});
const { createRays } = await import('../src/webgpu/rays/index.js');
const { chance, pick } = await import('../src/webgpu/rays/pick.js');
const { Room } = await import('../src/webgpu/rays/alloc.js');
const { INSTANCE_WORDS, NODE_WORDS, TRI_WORDS } = await import('../src/webgpu/rays/bvh.js');

let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.error(`FAIL ${what}`); } };
let state = 7;
const random = () => ((state = (state * 48271) % 2147483647) / 2147483647);
const between = (a, b) => a + (b - a) * random();

// ---------- A device that keeps bytes
globalThis.GPUBufferUsage = { STORAGE: 1, COPY_DST: 2, COPY_SRC: 4 };
globalThis.GPUShaderStage = { COMPUTE: 4, FRAGMENT: 2 };
function fakeDevice(binding = 128 * 2 ** 20) {
  const alive = (b) => { if (b.dead) throw new Error(`${b.label} used after destroy`); return b; };
  return {
    limits: { maxStorageBufferBindingSize: binding, maxBufferSize: binding },
    createBuffer: ({ label, size }) => ({ label, size, bytes: new Uint8Array(size), dead: false, destroy() { this.dead = true; } }),
    createBindGroupLayout: () => ({}),
    createBindGroup: ({ entries }) => ({ buffers: entries.map((e) => e.resource.buffer) }),
    createCommandEncoder() {
      const copies = [];
      return { copyBufferToBuffer: (...c) => copies.push(c), finish: () => copies };
    },
    queue: {
      writeBuffer(buffer, offset, data, from = 0, size) {
        const unit = ArrayBuffer.isView(data) ? data.BYTES_PER_ELEMENT : 1, raw = ArrayBuffer.isView(data) ? data.buffer : data, start = (ArrayBuffer.isView(data) ? data.byteOffset : 0) + from * unit;
        const length = size === undefined ? (ArrayBuffer.isView(data) ? data.byteLength - from * unit : raw.byteLength - from) : size * unit;
        if (offset % 4 || length % 4 || offset + length > buffer.size) throw new Error(`bad write of ${length} at ${offset} into ${alive(buffer).label} (${buffer.size})`);
        alive(buffer).bytes.set(new Uint8Array(raw, start, length), offset);
      },
      submit(lists) {
        for (const copies of lists) for (const [a, ao, b, bo, n] of copies) {
          if (ao + n > a.size || bo + n > b.size) throw new Error('bad copy');
          b.bytes.set(a.bytes.subarray(ao, ao + n), bo); // `a` may already be destroyed: that is after the submit
        }
      },
    },
  };
}
async function settle(rays) {
  for (let i = 0; rays.busy; i++) {
    rays.update();
    await new Promise((ok) => setTimeout(ok, i < 3000 ? 0 : 5));
    if (i > 20000) throw new Error('rays never settled');
  }
}
/** What the card sees: the same walk, over the buffers of the bind group. */
function cardWorld(rays) {
  const [table, instances, top, nodes, tris] = rays.bindGroup.buffers.map((b) => new Uint32Array(b.bytes.buffer));
  return {
    tops: [table[0], table[1]].map((root) => ({ nodes: top, records: instances, root })),
    mesh: (word) => {
      const e = 4 + 8 * (word & 0xfffff);
      return table[e + 2] === word >>> 20 ? { nodes: nodes.subarray(table[e] * NODE_WORDS), tris: tris.subarray(table[e + 1] * TRI_WORDS), glow: [] } : null;
    },
  };
}

// ---------- Trying every triangle
function soupOf({ positions, stride = 3, offset = 0, index, scale = 1, normalized }) {
  const n = Math.floor((index ? index.length : (positions.length - offset + stride - 3) / stride) / 3), out = [];
  for (let i = 0; i < n * 3; i++) for (let k = 0; k < 3; k++) out.push(positions[offset + (index ? index[i] : i) * stride + k] * (normalized ? 1 / 32767 : 1) * scale);
  return out;
}
// wide: by how much a triangle is wider than it is, as in the shader (so that nothing slips between two). Hits in that hair's breadth may be found or not.
function brute(scene, origin, direction, most = 1e30, seed = -1, any = false, wide = 1e-5) {
  let best = most, found = null;
  scene.instances.forEach((inst, number) => {
    if (!inst || (any && inst.flags & 1)) return;
    const mesh = scene.meshes.get(inst.mesh);
    if (!mesh) return;
    const [a, b, c, x, d, e, f, y, g, h, k, z] = inst.m;
    const det = a * (e * k - f * h) - b * (d * k - f * g) + c * (d * h - e * g);
    if (!det) return;
    const inv = [(e * k - f * h) / det, (c * h - b * k) / det, (b * f - c * e) / det, (f * g - d * k) / det, (a * k - c * g) / det, (c * d - a * f) / det, (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det];
    const turn = (v) => [0, 1, 2].map((r) => inv[r * 3] * v[0] + inv[r * 3 + 1] * v[1] + inv[r * 3 + 2] * v[2]);
    const o = turn([origin[0] - x, origin[1] - y, origin[2] - z]), dir = turn(direction), s = mesh.soup;
    mesh.box ??= [0, 1, 2].map((k) => { let lo = Infinity, hi = -Infinity; for (let i = k; i < s.length; i += 3) { if (s[i] < lo) lo = s[i]; if (s[i] > hi) hi = s[i]; } return [lo - 0.05, hi + 0.05]; });
    let t0 = 0, t1 = best; // past its box, past the mesh
    for (let k = 0; k < 3; k++) { const p = (mesh.box[k][0] - o[k]) / (dir[k] || 1e-12), q = (mesh.box[k][1] - o[k]) / (dir[k] || 1e-12); t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); }
    if (t0 > t1) return;
    for (let t = 0; t < s.length / 9; t++) {
      const q = t * 9, e1 = [s[q + 3] - s[q], s[q + 4] - s[q + 1], s[q + 5] - s[q + 2]], e2 = [s[q + 6] - s[q], s[q + 7] - s[q + 1], s[q + 8] - s[q + 2]];
      const p = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]], dd = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
      if (!dd) continue;
      const w = [o[0] - s[q], o[1] - s[q + 1], o[2] - s[q + 2]], u = (w[0] * p[0] + w[1] * p[1] + w[2] * p[2]) / dd;
      const qq = [w[1] * e1[2] - w[2] * e1[1], w[2] * e1[0] - w[0] * e1[2], w[0] * e1[1] - w[1] * e1[0]], v = (dir[0] * qq[0] + dir[1] * qq[1] + dir[2] * qq[2]) / dd, hit = (e2[0] * qq[0] + e2[1] * qq[1] + e2[2] * qq[2]) / dd;
      if (!(u >= -wide && v >= -wide && u + v <= 1 + wide && hit > 0 && hit < best)) continue;
      if (dd < 0) { // from behind: a ray that began less than 0.1 m under the face came from inside, and goes on; under the ground 0.8 m, but for what is steep
        const [A, B, C] = [0, 3, 6].map((i) => [0, 4, 8].map((r) => inst.m[r] * s[q + i] + inst.m[r + 1] * s[q + i + 1] + inst.m[r + 2] * s[q + i + 2] + inst.m[r + 3]));
        const U = B.map((v, i) => v - A[i]), V = C.map((v, i) => v - A[i]), N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]].map((v, _, all) => v / Math.hypot(...all));
        const under = Math.abs(N.reduce((sum, v, i) => sum + v * (A[i] - origin[i]), 0));
        if (under < 0.1 || (inst.flags & 4 && N[1] * Math.sign(N.reduce((sum, v, i) => sum + v * direction[i], 0)) > Math.sqrt(0.1) && under < 0.8)) continue;
      }
      const through = (mesh.colours?.[t] ?? 0) >>> 24;
      if (seed >= 0 && through && chance(seed, number, t) < through / 255) continue;
      best = hit; found = { instance: number, triangle: t };
    }
  });
  return found ? { t: best, ...found } : { t: -1 };
}
/** Rays through the box lo..hi; how many differ between the card's bytes, the copy here and trying everything. */
function compare(rays, scene, n, lo, hi, what) {
  const card = cardWorld(rays);
  let wrong = 0, hits = 0;
  for (let i = 0; i < n; i++) {
    const o = [0, 1, 2].map((k) => between(lo[k], hi[k])), aim = [0, 1, 2].map((k) => between(lo[k], hi[k]));
    let d = aim.map((v, k) => v - o[k]);
    if (i % 9 === 0) d = [0, i % 2 ? 1 : -1, 0];
    const l = Math.hypot(...d);
    d = d.map((v) => v / l);
    const most = i % 7 ? 1e30 : (hi[0] - lo[0]) / 3, seed = i % 3 ? random() : -1, any = i % 4 === 0;
    const want = brute(scene, o, d, most, seed, any), got = pick(card, o, d, most, seed, any), here = rays.pick(o, d, most, seed, any);
    const same = (a, w = want) => (a.t < 0) === (w.t < 0) && (w.t < 0 || any || (Math.abs(a.t - w.t) < 1e-3 * Math.max(1, w.t / 10) && (a.instance === w.instance || Math.abs(a.t - w.t) < 1e-4)));
    if (want.t >= 0) hits++;
    let strict = null;
    const right = (a) => same(a) || same(a, strict ??= brute(scene, o, d, most, seed, any, 0));
    if (!right(got) || !right(here)) { if (!wrong) console.error(what, { o, d, want, got: [got.t, got.instance, got.triangle], here: [here.t, here.instance] }); wrong++; }
  }
  check(wrong === 0, `${what}: ${wrong} of ${n} rays differ (${hits} hit)`);
  check(hits > n / 50, `${what}: only ${hits} of ${n} rays hit, the test tests little`);
}

// ---------- Meshes and instances
const soup = (n, place) => { const p = new Float32Array(n * 9); for (let t = 0; t < n; t++) place(t).forEach((v, k) => { p[t * 9 + k] = v; }); return p; };
const scatter = (n, reach, size) => soup(n, () => { const c = [between(-reach, reach), between(-reach, reach), between(-reach, reach)]; return [0, 1, 2].flatMap(() => c.map((v) => v + between(-size, size))); });
const flat = soup(200, () => { const x = between(-20, 20), z = between(-20, 20); return [x, 0, z, x + between(1, 4), 0, z, x, 0, z + between(1, 4)]; });
const slivers = soup(150, () => { const x = between(-10, 10), y = between(-10, 10), z = between(-10, 10); return [x, y, z, x + 15, y + 0.001, z, x + 15, y, z + 0.002]; });
const hugeAndTiny = soup(120, (t) => (t < 2 ? [-600, -1 - t, -600, 600, -1 - t, -600, 0, -1 - t, 600] : [0, 0, 0, 0.002, 0, 0, 0, 0.002, 0.001].map((v, k) => v + [(t % 10) * 0.004, 0, (t % 7) * 0.004][k % 3])));
const colours = (n, through = 0) => Uint32Array.from({ length: n }, () => ((random() * 0xffffff | 0) | through << 24) >>> 0);
function transform(spread, mirror = false) {
  const q = [between(-1, 1), between(-1, 1), between(-1, 1), between(-1, 1)], l = Math.hypot(...q), [x, y, z, w] = q.map((v) => v / l);
  const R = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
  const s = [between(0.3, 2), between(0.3, 2), between(0.3, 2) * (mirror ? -1 : 1)], t = [between(-spread, spread), between(-spread, spread), between(-spread, spread)];
  return [0, 1, 2].flatMap((r) => [R[r * 3] * s[0], R[r * 3 + 1] * s[1], R[r * 3 + 2] * s[2], t[r]]);
}
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function place(rays, scene, still = 0) {
  const n = scene.instances.length;
  const all = { count: n, transforms: new Float32Array(n * 12), meshes: new Int32Array(n), tints: new Uint32Array(n).fill(0xffffff), flags: new Uint32Array(n), still };
  scene.instances.forEach((inst, i) => {
    if (!inst) { all.meshes[i] = -1; return; }
    inst.m = [...Float32Array.from(inst.m)]; // as the module has them
    all.transforms.set(inst.m, i * 12); all.meshes[i] = inst.mesh; all.flags[i] = inst.flags ?? 0;
  });
  rays.setInstances(all);
}
async function add(rays, scene, id, spec) {
  const ok = await (async () => { const p = rays.setMesh(id, spec); await settle(rays); return p; })();
  if (ok) scene.meshes.set(id, { soup: soupOf(spec), colours: spec.colours });
  return ok;
}

// ---------- 1. Awkward meshes, instances turned, mirrored, stretched
{
  const rays = createRays(fakeDevice(), { pick: true }), scene = { meshes: new Map(), instances: [] };
  const grid = new Float32Array(2 + 9 * 9 * 5), index = [];
  for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) grid.set([x * 2 - 8, Math.sin(x + z), z * 2 - 8], 2 + (z * 9 + x) * 5);
  for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) { const a = z * 9 + x; index.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
  const short = Int16Array.from(scatter(100, 20000, 4000));
  check(await add(rays, scene, 1, { positions: scatter(3000, 8, 0.8), colours: colours(3000) }), 'random triangles');
  check(await add(rays, scene, 2, { positions: flat }), 'flat mesh');
  check(await add(rays, scene, 3, { positions: slivers }), 'slivers');
  check(await add(rays, scene, 4, { positions: new Float32Array([-5, 0, -5, 5, 0, -5, 0, 5, 5]) }), 'one triangle');
  check(!(await add(rays, scene, 5, { positions: new Float32Array([1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 2, 0, 0, NaN, 0, 0, 1, 0, 0, 0, 1, 0]) })), 'no area: not usable');
  check(!rays.has(5), 'no area: not there');
  check(await add(rays, scene, 6, { positions: hugeAndTiny }), 'huge next to tiny');
  check(await add(rays, scene, 7, { positions: grid, stride: 5, offset: 2, index: Uint16Array.from(index) }), 'indexed, stride and offset');
  check(await add(rays, scene, 8, { positions: short, normalized: true, scale: 12, colours: colours(100, 110) }), 'short integers, leaves');
  for (let i = 0; i < 300; i++) scene.instances.push({ mesh: 1 + (i % 8), m: transform(60, i % 4 === 0), flags: (i % 11 === 0 ? 1 : 0) | (i >= 260 ? 2 : 0) | (i % 2 ? 4 : 0) });
  scene.instances.push({ mesh: 4, m: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1] }, { mesh: 99, m: IDENTITY, flags: 0 });
  place(rays, scene); await settle(rays);
  check(rays.stats.instances === scene.instances.filter((i) => i.mesh !== 5 && i.mesh !== 99 && i.m.some((v, k) => k % 4 !== 3 && v)).length, `instances in the trees: ${rays.stats.instances}`);
  compare(rays, scene, 6000, [-70, -70, -70], [70, 70, 70], 'mixed');
  // Near the tiny ones.
  scene.instances = [{ mesh: 6, m: IDENTITY }]; place(rays, scene); await settle(rays);
  compare(rays, scene, 1500, [-0.02, -0.02, -0.02], [0.06, 0.02, 0.05], 'tiny beside huge');

  // Those that move, move; the still ones are said to be still.
  scene.instances = Array.from({ length: 900 }, (_, i) => ({ mesh: 1 + (i % 4), m: transform(80), flags: (i < 700 ? 0 : 2) | (i % 2 ? 4 : 0) }));
  place(rays, scene); await settle(rays);
  for (let round = 0; round < 3; round++) {
    for (let i = 700; i < 900; i++) scene.instances[i] = { mesh: 1 + ((i + round) % 4), m: transform(80), flags: 2 };
    place(rays, scene, 700); await settle(rays);
    compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], `moving, round ${round}`);
  }
  // One of the still ones changes, goes, comes back.
  scene.instances[5] = { mesh: 1, m: transform(5), flags: 0 }; scene.instances.length = 800;
  place(rays, scene, 5); await settle(rays);
  compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], 'fewer and changed');
  check(rays.removeMesh(1), 'remove'); scene.meshes.delete(1);
  rays.update(); // one picture later: the trees are still the old ones, the mesh is passed over
  compare(rays, scene, 300, [-90, -90, -90], [90, 90, 90], 'removed, first picture after');
  await settle(rays);
  compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], 'removed');
  await add(rays, scene, 1, { positions: scatter(500, 8, 1) });
  compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], 'set again');
  await add(rays, scene, 2, { positions: scatter(800, 6, 1) });
  compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], 'replaced');
  // A shape that changes.
  const cloth = scatter(400, 5, 1);
  await add(rays, scene, 9, { positions: cloth, dynamic: true });
  scene.instances = [{ mesh: 9, m: IDENTITY }, { mesh: 9, m: transform(20), flags: 2 }]; place(rays, scene); await settle(rays);
  const waved = cloth.map((v, i) => v + Math.sin(i) * 3 + (i % 3 === 1 ? 4 : 0));
  check(rays.updateMesh(9, waved), 'updateMesh');
  scene.meshes.set(9, { soup: [...waved] }); await settle(rays);
  compare(rays, scene, 2000, [-25, -25, -25], [25, 25, 25], 'refit');
  rays.destroy();
}

// What moves: as many things as before, but others. Their tree is made anew at once, not fitted round things that lie elsewhere.
{
  const rays = createRays(fakeDevice(), { pick: true }), scene = { meshes: new Map(), instances: [] }, things = () => Array.from({ length: 300 }, (_, i) => ({ mesh: 1, m: transform(90), flags: 2 }));
  await add(rays, scene, 1, { positions: scatter(20, 1, 1) });
  scene.instances = things(); place(rays, scene); await settle(rays);
  const { surface, age } = rays.now;
  place(rays, scene); await settle(rays);
  check(rays.now.age === age + 1, `the same things: their tree is ${rays.now.age} pictures old, not ${age + 1}`);
  scene.instances = things(); place(rays, scene); await settle(rays);
  check(rays.now.age === 0 && rays.now.surface < 1.3 * surface, `as many others: age ${rays.now.age}, surface ${rays.now.surface} after ${surface}`);
  compare(rays, scene, 700, [-90, -90, -90], [90, 90, 90], 'others that move');
  rays.destroy();
}

// ---------- 2. Far from the middle of the city: no hit from 1 cm above, no gap between neighbours
{
  const rays = createRays(fakeDevice(), { pick: true }), n = 64, at = [2400, 30, -2450];
  const corner = (i, j) => [at[0] + i * 1.37, at[1] + Math.sin(i * 0.7) * Math.cos(j * 0.9), at[2] + j * 1.37];
  const ground = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ground.push(...corner(i, j), ...corner(i, j + 1), ...corner(i + 1, j), ...corner(i + 1, j), ...corner(i, j + 1), ...corner(i + 1, j + 1));
  await (async () => { const p = rays.setMesh(1, { positions: new Float32Array(ground) }); await settle(rays); await p; })();
  place(rays, { instances: [{ mesh: 1, m: IDENTITY }] }); await settle(rays);
  const p32 = new Float32Array(ground);
  let self = 0, leaks = 0;
  for (let k = 0; k < 3000; k++) {
    const t = (random() * p32.length / 9) | 0, q = t * 9, u = random(), v = random() * (1 - u);
    const on = [0, 1, 2].map((c) => p32[q + c] * (1 - u - v) + p32[q + 3 + c] * u + p32[q + 6 + c] * v);
    const up = [between(-0.2, 0.2), 1, between(-0.2, 0.2)], above = [on[0], on[1] + 0.01, on[2]];
    const hit = rays.pick(above, up);
    if (hit.t >= 0 && hit.t < 0.009) self++;
    // Straight at a point on a shared edge, from above.
    const e = random(), a = k % 3, b = (k + 1) % 3, edge = [0, 1, 2].map((c) => p32[q + a * 3 + c] * e + p32[q + b * 3 + c] * (1 - e));
    const inner = edge[0] > at[0] + 1 && edge[0] < at[0] + n * 1.37 - 1 && edge[2] > at[2] + 1 && edge[2] < at[2] + n * 1.37 - 1;
    const from = [edge[0] + between(-3, 3), edge[1] + 20, edge[2] + between(-3, 3)];
    if (inner && rays.pick(from, edge.map((c, i) => c - from[i])).t < 0) leaks++;
  }
  check(self === 0, `${self} rays from 1 cm above the ground hit it`);
  check(leaks === 0, `${leaks} rays slipped between two triangles`);
  rays.destroy();
}

// ---------- People: closed boxes that face outward; a ray from inside comes out, one from outside is stopped
{
  const THREE = await import('three'), { createBodies } = await import('../src/webgpu/scene/casters/bodies.js'), rays = createRays(fakeDevice(), { pick: true });
  const { protos } = createBodies(THREE, () => 0xffffff);
  let inward = 0;
  for (const { build } of Object.values(protos)) {
    const p = build().positions, at = (i) => new THREE.Vector3().fromArray(p, 3 * i);
    for (let box = 0; box < p.length / 3; box += 36) {
      const middle = new THREE.Vector3(); for (let i = 0; i < 36; i++) middle.addScaledVector(at(box + i), 1 / 36);
      for (let i = box; i < box + 36; i += 3) { const a = at(i), n = at(i + 1).sub(a).cross(at(i + 2).sub(a)); if (n.dot(a.sub(middle)) <= 0) inward++; }
    }
  }
  check(inward === 0, `${inward} triangles of the figures face inward`);
  const sent = rays.setMesh(1, { positions: protos.stand.build().positions }); await settle(rays); await sent;
  const both = (flags) => { place(rays, { instances: [{ mesh: 1, m: IDENTITY, flags }] }); return [rays.pick([0.02, 1.2, -0.06], [0, 0.1, 1]).t, rays.pick([0.02, 1.2, 3], [0, 0, -1]).t]; };
  const [inside, before] = both(2 | 8), [plain] = both(2);
  check(inside < 0, 'a ray from inside a figure does not come out');
  check(Math.abs(before - 2.9) < 0.03, `a ray at a figure from outside: ${before}`);
  check(plain > 0, 'without the flag it should be stopped');
  rays.destroy();
}

<<<<<<< HEAD
// ---------- What is drawn a little inside what the rays see: out of a hedge, and out of the ground through a layer over it
{
  const rays = createRays(fakeDevice(), { pick: true }), DEG = Math.PI / 180;
  const sheet = rays.setMesh(1, { positions: new Float32Array([-9, 0, -9, -9, 0, 9, 9, 0, -9, 9, 0, -9, -9, 0, 9, 9, 0, 9]) }); await settle(rays); await sheet; // it faces up
  const from = async (tilt, under, flags) => { // turned by `tilt` round x; how far a ray gets that starts `under` metres below it and goes straight at it
    const c = Math.cos(tilt * DEG), s = Math.sin(tilt * DEG), up = [0, c, s];
    place(rays, { instances: [{ mesh: 1, m: [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0], flags }] }); await settle(rays);
    return rays.pick(up.map((v) => -v * under), up.map((v) => v * Math.sign(under))).t;
  };
  for (const [what, tilt, under, flags, out] of [['a hedge, 3 cm in', 90, 0.03, 0, true], ['20 cm in', 90, 0.2, 0, false], ['from outside, 3 cm before it', 90, -0.03, 0, false], ['level ground', 0, 0.3, 4, true], ['a rock under grass', 60, 0.6, 4, true],
    ['too deep under it', 60, 0.9, 4, false], ['no ground', 60, 0.4, 0, false], ['a quay', 85, 0.3, 4, false], ['down through ground that faces down', 180, 0.3, 4, false]]) { const t = await from(tilt, under, flags); check(out ? t < 0 : Math.abs(t - Math.abs(under)) < 1e-3, `out of what lies over it: ${what}: ${t}`); }
  rays.destroy();
}

=======
>>>>>>> origin/main
// ---------- Trees: from inside a trunk a ray comes out, from outside it is stopped; clumps of leaves stop it from both sides
{
  const THREE = await import('three'), { createTrees } = await import('../src/webgpu/scene/casters/trees.js'), rays = createRays(fakeDevice(), { pick: true });
  const { protos } = createTrees(THREE), { positions, colours } = protos[0].build(), shell = colours.findIndex((c) => c >>> 24 !== 1); // the trunk comes first
  check(shell === 12, `the trunk of a tree near by has ${shell} triangles`);
  const sent = rays.setMesh(1, { positions, colours }); await settle(rays); await sent;
  place(rays, { instances: [{ mesh: 1, m: IDENTITY, flags: 0 }] }); await settle(rays);
  check(rays.pick([0.05, 1, 0.02], [1, 0, 0.1]).t < 0 && rays.pick([0.05, 1, 0.02], [-1, 0, 0.1]).t < 0, 'a ray from inside a trunk does not come out');
  const before = rays.pick([3, 1, 0.02], [-1, 0, 0]).t;
  check(Math.abs(before - 2.78) < 0.05, `a ray at a trunk from outside: ${before}`);
  check(rays.pick([0, 6.3, 0], [1, 0, 0.1]).t > 0 && rays.pick([9, 6.3, 0], [-1, 0, 0]).t > 0, 'the crown stops rays from inside and from outside');
  rays.destroy();
}

// ---------- 3. Room in the buffers
{
  const room = new Room(100000), held = new Map();
  let id = 0, packs = 0;
  for (let step = 0; step < 20000; step++) {
    if (random() < 0.52) {
      const n = 1 + ((random() ** 3 * 3000) | 0);
      let at = room.take(n);
      if (at < 0 && room.used + n <= room.size) { room.pack([...held.values()], room.size); at = room.take(n); packs++; check(at >= 0, 'no room after packing'); }
      if (at >= 0) held.set(id++, { at, n });
    } else if (held.size) { const key = [...held.keys()][(random() * held.size) | 0], b = held.get(key); held.delete(key); room.give(b.at, b.n); }
    if (step % 500 === 499) {
      const all = [...held.values(), ...room.free].sort((a, b) => a.at - b.at);
      let next = 0, whole = true;
      for (const b of all) { if (b.at !== next) whole = false; next = b.at + b.n; }
      check(whole && next === room.size, `step ${step}: blocks and holes overlap or leave a gap`);
      check(room.free.every((f, i) => !i || room.free[i - 1].at + room.free[i - 1].n < f.at), `step ${step}: holes not joined`);
      check(room.used === [...held.values()].reduce((s, b) => s + b.n, 0), `step ${step}: used is wrong`);
    }
  }
  check(packs > 0, 'packing was never needed');
  for (const b of held.values()) room.give(b.at, b.n);
  check(room.used === 0 && room.free.length === 1 && room.free[0].n === room.size, 'not all given back');
}

// ---------- 4. Meshes come and go 2,000 times, in little room
{
  const most = 220000, rays = createRays(fakeDevice(), { pick: true, room: 1 << 15, maxTriangles: most, uploadBytes: 300000, onEvict: (id) => scene.meshes.delete(id) }), scene = { meshes: new Map(), instances: [] };
  const shapes = [scatter(4000, 5, 0.5), scatter(700, 5, 1), scatter(60, 5, 3), scatter(1, 1, 2), scatter(9000, 5, 0.3), scatter(1500, 5, 0.8)];
  let buffers = new Set(), turns = 0, refused = 0;
  for (let i = 0; i < 90; i++) scene.instances.push({ mesh: i, m: transform(50), flags: i < 80 ? 0 : 2 });
  place(rays, scene);
  while (turns < 2000) {
    for (let k = 0; k < 8; k++, turns++) {
      const id = (random() * 150) | 0;
      if (rays.has(id) && random() < 0.6) { rays.removeMesh(id); scene.meshes.delete(id); }
      else {
        const s = shapes[(random() * shapes.length) | 0], spec = { positions: s, importance: (random() * 3) | 0 };
        rays.setMesh(id, spec).then((ok) => { if (ok) scene.meshes.set(id, { soup: [...s] }); else refused++; });
      }
    }
    rays.update();
    await new Promise((ok) => setTimeout(ok, 0));
    buffers.add(rays.bindGroup);
    if (turns % 400 === 0) {
      await settle(rays);
      for (const id of [...scene.meshes.keys()]) if (!rays.has(id)) scene.meshes.delete(id);
      await new Promise((ok) => setTimeout(ok, 0)); // the promises' turn
      const stats = rays.stats;
      check(stats.triangles <= most, `${stats.triangles} triangles, ${most} allowed`);
      check(stats.triangles === [...scene.meshes.values()].reduce((s, m) => s + m.soup.length / 9, 0), 'triangles counted wrongly');
      compare(rays, scene, 80, [-55, -55, -55], [55, 55, 55], `after ${turns} comings and goings`);
    }
  }
  await settle(rays);
  check(buffers.size > 1, 'the buffers never grew or were packed');
  console.log(`churn: ${turns} steps, ${refused} refused, ${buffers.size} bind groups, ${rays.stats.triangles} triangles at the end, card ${(rays.stats.cardBytes / 2 ** 20).toFixed(0)} MB`);
  for (const id of [...scene.meshes.keys()]) rays.removeMesh(id);
  check(rays.stats.triangles === 0 && rays.stats.nodes === 0 && rays.stats.meshes === 0, 'something is left after removing all');
  const p = rays.setMesh(1000, { positions: scatter(most, 5, 0.1) });
  await settle(rays);
  check(await p, 'one mesh as large as all the room: the old pieces did not leak');
  rays.destroy();
}

// ---------- 5. Full: the more important stay
{
  const gone = [], rays = createRays(fakeDevice(), { maxTriangles: 1000, onEvict: (id) => gone.push(id) });
  const some = (n) => scatter(n, 3, 0.5);
  const a = rays.setMesh(1, { positions: some(400), importance: 1 }), b = rays.setMesh(2, { positions: some(400), importance: 5 });
  await settle(rays);
  check(await a && await b, 'both fit');
  check(!(await rays.setMesh(3, { positions: some(400), importance: 1 })), 'no room for one as important as the least');
  const d = rays.setMesh(4, { positions: some(400), importance: 3 });
  await settle(rays);
  check(await d && gone.join() === '1' && !rays.has(1) && rays.has(2) && rays.has(4), `the least important made room (${gone})`);
  check(!(await rays.setMesh(5, { positions: some(2000), importance: 9 })) && rays.has(2) && rays.has(4), 'more than all the room: nobody leaves');
  let threw = false; try { rays.pick([0, 0, 0], [1, 0, 0]); } catch { threw = true; }
  check(threw, 'pick without a copy says so');
  const e = rays.setMesh(6, { positions: some(10), importance: 9 });
  rays.destroy();
  check(!(await e), 'destroy settles what was on its way');
}

// What stops moving goes from the tree of what moves into that of what stands (scene/casters.js), and is in one of them in every picture, however late the new tree comes:
// also when it is still being sent (16 bytes a picture) while the next walk ends.
for (const bytes of [undefined, 16]) {
  const THREE = await import('three'), { createCasters } = await import('../src/webgpu/scene/casters.js'), rays = createRays(fakeDevice(), { pick: true }), casters = createCasters(THREE, rays);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), boat = new THREE.InstancedMesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshLambertMaterial(), 1);
  boat.castShadow = true; boat.instanceMatrix.setUsage(THREE.DynamicDrawUsage); boat.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, 0, -50)); scene.add(boat);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(400, 1, 400), new THREE.MeshLambertMaterial()); ground.position.y = -20; ground.receiveShadow = true; scene.add(ground); scene.updateMatrixWorld();
  const there = () => Math.abs(rays.pick([0, 0, 0], [0, 0, -1]).t - 45) < 0.01, next = async (moves) => { if (moves) boat.instanceMatrix.needsUpdate = true; casters.update(scene, camera, 1, 1000); rays.update(moves ? undefined : bytes); await new Promise((f) => { setTimeout(f, 0); }); };
  for (let i = 0; i < 60; i++) await next(true);
  check(there() && rays.now.moving === 1, `a boat under way: ${rays.now.moving} moving`);
  let gone = 0;
  for (let i = 0; i < 60; i++) { await next(false); gone += +!there(); }
  check(rays.now.moving === 0 && rays.now.still === 2, `it has stopped: ${rays.now.moving} moving, ${rays.now.still} still`);
  check(gone === 0, `it was in neither tree in ${gone} pictures${bytes ? `, at ${bytes} bytes a picture` : ''}`);
  rays.destroy();
}

// Large meshes are cut by place (scene/casters/places.js): every triangle once, no piece too large, and anew when the mesh or the part of it that is drawn changes.
{
  const { createPlaces } = await import('../src/webgpu/scene/casters/places.js'), places = createPlaces();
  const all = (work) => { let s; do s = work.next(); while (!s.done); return s.value; };
  for (const [n, wide, indexed] of [[0, 9, false], [1, 9, false], [9000, 0, false], [30000, 700, false], [30000, 700, true], [200, 5000, true]]) {
    const a = new Float32Array(9 * n);
    for (let t = 0; t < n; t++) { const c = [between(0, wide), between(0, 20), between(0, wide)]; for (let k = 0; k < 9; k++) a[9 * t + k] = c[k % 3] + (wide ? random() : 0); }
    const position = { array: a, itemSize: 3, count: 3 * n, version: 0, getX: (i) => a[3 * i], getY: (i) => a[3 * i + 1], getZ: (i) => a[3 * i + 2] };
    const index = indexed ? { array: Uint32Array.from({ length: 3 * n }, (_, i) => 3 * n - 1 - i) } : null, g = { attributes: { position }, index };
    const whole = all(places.get(g, 0, 3 * n)), seen = new Set(), what = `${n} triangles over ${wide} m${indexed ? ', with an index' : ''}`;
    let named = 0, far = 0, large = 0;
    for (const { list, centre, radius } of whole.pieces) {
      named += list.length; large = Math.max(large, list.length);
      for (const at of list) { seen.add(at); for (let k = 0; k < 3; k++) { const v = 3 * (index ? index.array[at + k] : at + k); if (Math.hypot(a[v] - centre[0], a[v + 1] - centre[1], a[v + 2] - centre[2]) > radius + 1e-3) far++; } }
    }
    check(seen.size === n && named === n && !far && large <= 4000, `${what}: ${seen.size} in ${whole.pieces.length} pieces, ${named - seen.size} twice, ${far} corners outside, at most ${large}`);
    check(whole.pieces.every((c) => c.list.length <= 24 || c.radius < 56), `${what}: no piece reaches far`);
    check(all(places.get(g, 0, 3 * n)) === whole, `${what}: not cut again`);
    if (n > 3) check(all(places.get(g, 9, 21)).pieces.reduce((m, c) => m + c.list.length, 0) === 4, `${what}: only the part that is drawn`);
    position.version++; const again = all(places.get(g, 0, 3 * n));
    check(again !== whole && again.version === 1, `${what}: cut again when its corners have changed`);
  }
}

check(INSTANCE_WORDS === 16 && NODE_WORDS === 20 && TRI_WORDS === 11, 'the sizes rays.wgsl counts on');
console.log(failed ? `${failed} checks failed` : 'webgpu rays: all checks passed');
process.exit(failed ? 1 : 0);
